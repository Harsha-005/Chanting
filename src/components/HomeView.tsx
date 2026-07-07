import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { BookOpen, Compass, Sparkles, RefreshCw, Play, Flame, Heart } from "lucide-react";
import { Language, translations } from "../translations";
import { ChantType, Sloka } from "../types";

interface HomeViewProps {
  language: Language;
  onNavigateToJapa: (chant: ChantType) => void;
  dailyGoal: { countGoal: number; malasGoal: number };
  todayCount: number;
}

export default function HomeView({ language, onNavigateToJapa, dailyGoal, todayCount }: HomeViewProps) {
  const t = translations[language];
  const [sloka, setSloka] = useState<Sloka | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [selectedCategory, setSelectedCategory] = useState<ChantType | "any">("any");

  const fetchSloka = async (category: ChantType | "any", isRefresh = false) => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/sloka?chant=${category}${isRefresh ? "&refresh=true" : ""}`);
      const data = await response.json();
      if (data.success && data.sloka) {
        setSloka(data.sloka);
      }
    } catch (error) {
      console.error("Error fetching sloka:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSloka(selectedCategory, false);
  }, [selectedCategory]);

  const activeTranslation = language === "te" ? sloka?.telugu : sloka?.english;
  const progressPercent = Math.min(100, Math.round((todayCount / dailyGoal.countGoal) * 100));

  return (
    <div className="space-y-6 max-w-2xl mx-auto px-1 py-2 pb-10" id="home-view-container">
      {/* Welcome Banner */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center bg-radial from-amber-50 to-orange-50/20 p-6 rounded-3xl border border-amber-100 shadow-xs"
        id="home-banner"
      >
        <div className="flex justify-center mb-3">
          <span className="p-3 bg-amber-100 text-amber-700 rounded-full inline-flex items-center justify-center animate-pulse shadow-inner">
            <Heart className="w-6 h-6 fill-amber-500 stroke-amber-700" />
          </span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-amber-900 font-sans" id="home-welcome-title">
          {t.home.welcome}
        </h1>
        <p className="mt-2 text-sm text-amber-800 max-w-md mx-auto leading-relaxed">
          {t.home.greetings}
        </p>
      </motion.div>

      {/* Daily Sloka Card */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="bg-white rounded-3xl border border-amber-100/80 shadow-md shadow-amber-50/50 overflow-hidden"
        id="sloka-card"
      >
        <div className="bg-amber-50/60 px-6 py-4 flex items-center justify-between border-b border-amber-100/50">
          <div className="flex items-center space-x-2 text-amber-900 font-semibold text-base">
            <BookOpen className="w-5 h-5 text-amber-600" />
            <span>{t.home.slokaOfTheDay}</span>
          </div>
          <button
            onClick={() => fetchSloka(selectedCategory, true)}
            disabled={isLoading}
            className="p-1.5 hover:bg-amber-100 rounded-lg text-amber-700 transition-all active:scale-95 disabled:opacity-50"
            title="Refresh Sloka"
            id="refresh-sloka-btn"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Quick Chant selector for sloka */}
          <div className="flex flex-wrap gap-2 text-xs">
            {(["any", "Hare Krishna", "Shree Rama", "Om Namo Bhagavate"] as const).map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-full border transition-all cursor-pointer ${
                  selectedCategory === cat
                    ? "bg-amber-600 text-white border-amber-600 font-medium"
                    : "bg-amber-50 text-amber-800 border-amber-100 hover:bg-amber-100/60"
                }`}
                id={`sloka-filter-${cat.replace(/\s+/g, "-")}`}
              >
                {cat === "any" ? (language === "te" ? "అన్నీ" : "All") : cat}
              </button>
            ))}
          </div>

          {isLoading ? (
            <div className="py-12 flex flex-col items-center justify-center space-y-3" id="sloka-loading">
              <div className="w-8 h-8 border-4 border-amber-600 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-xs text-amber-800 font-mono italic">
                {language === "te" ? "శ్లోకం శోధిస్తోంది..." : "Retrieving sacred sloka..."}
              </p>
            </div>
          ) : sloka ? (
            <div className="space-y-4" id="sloka-content">
              {/* Sanskrit Verse */}
              <div className="text-center p-4 bg-amber-50/30 rounded-2xl border border-amber-100/30">
                <p className="text-lg font-semibold text-amber-950 font-serif whitespace-pre-line leading-relaxed tracking-wide">
                  {language === "te" 
                    ? (sloka.verseTelugu || sloka.verse) 
                    : (sloka.verseEnglish || sloka.transliteration || sloka.verse)}
                </p>
                {language === "te" && sloka.transliteration && (
                  <p className="mt-3 text-xs text-amber-800 font-mono italic max-w-lg mx-auto leading-relaxed">
                    {sloka.transliteration}
                  </p>
                )}
                {language === "en" && sloka.verse && sloka.verse !== (sloka.verseEnglish || sloka.transliteration) && (
                  <p className="mt-3 text-xs text-amber-800 font-serif italic max-w-lg mx-auto leading-relaxed opacity-60">
                    {sloka.verse}
                  </p>
                )}
                <span className="mt-2 inline-block px-2.5 py-0.5 bg-amber-100 text-amber-900 rounded-md text-[10px] font-semibold tracking-wider font-mono shadow-2xs">
                  {sloka.reference}
                </span>
              </div>

              {/* Translation & Realization */}
              <div className="space-y-3 pt-1">
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-amber-800 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                    {t.home.translation}
                  </h4>
                  <p className="mt-1 text-sm text-gray-700 leading-relaxed">
                    {activeTranslation?.translation}
                  </p>
                </div>

                <div className="pt-2 border-t border-amber-50">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-amber-800 flex items-center gap-1.5">
                    <Compass className="w-3.5 h-3.5 text-amber-600" />
                    {t.home.explanation}
                  </h4>
                  <p className="mt-1 text-sm text-gray-600 italic leading-relaxed">
                    {activeTranslation?.explanation}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-center text-sm text-amber-800 py-6">
              {language === "te" ? "మరొక శ్లోకాన్ని లోడ్ చేయడానికి రీఫ్రెష్ నొక్కండి." : "Click refresh to retrieve a Sloka."}
            </p>
          )}
        </div>
      </motion.div>

      {/* Goal Status row */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="bg-white p-5 rounded-3xl border border-amber-100/80 shadow-md shadow-amber-50/50 flex flex-col md:flex-row md:items-center justify-between gap-4"
        id="home-goal-card"
      >
        <div className="space-y-1">
          <span className="text-[10px] font-bold text-amber-800 uppercase tracking-wider flex items-center gap-1">
            <Flame className="w-3.5 h-3.5 text-orange-500 fill-orange-500 animate-bounce" />
            {t.home.activeGoal}
          </span>
          <h3 className="text-lg font-bold text-amber-950">
            {todayCount} / {dailyGoal.countGoal} {t.history.beads} ({Math.floor(todayCount / 108)} / {dailyGoal.malasGoal} {t.history.malas})
          </h3>
          <p className="text-xs text-gray-500">
            {language === "te"
              ? "ఈ రోజువారీ లక్ష్యం జప సాధన ఏకాగ్రతకు దోహదం చేస్తుంది."
              : "This daily goal assists in maintaining a focused chanting discipline."}
          </p>
        </div>

        <div className="w-full md:w-48 space-y-1.5">
          <div className="flex justify-between text-xs font-bold font-mono text-amber-900">
            <span>{progressPercent}%</span>
            <span>{dailyGoal.countGoal} {t.history.beads}</span>
          </div>
          <div className="w-full bg-gray-100 h-2.5 rounded-full overflow-hidden shadow-inner">
            <div
              className="bg-gradient-to-r from-amber-500 to-orange-500 h-full rounded-full transition-all duration-1000 ease-out"
              style={{ width: `${progressPercent}%` }}
            ></div>
          </div>
        </div>
      </motion.div>

      {/* Quick Start Selection */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="space-y-3"
        id="quick-start-launcher"
      >
        <h3 className="text-sm font-semibold uppercase tracking-wider text-amber-900">
          {t.home.quickStart}
        </h3>
        <p className="text-xs text-gray-500 leading-relaxed">
          {t.home.readyPrompt}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {(["Hare Krishna", "Shree Rama", "Om Namo Bhagavate"] as ChantType[]).map((chant) => (
            <button
              key={chant}
              onClick={() => onNavigateToJapa(chant)}
              className="flex items-center justify-between p-4 bg-amber-50/40 hover:bg-amber-50 border border-amber-100/50 hover:border-amber-200 rounded-2xl text-left transition-all hover:scale-[1.01] active:scale-95 group cursor-pointer shadow-2xs"
              id={`quick-launch-${chant.replace(/\s+/g, "-")}`}
            >
              <div className="space-y-0.5">
                <span className="text-xs text-amber-800 font-mono uppercase tracking-wider">
                  {t.japa.chantLabel}
                </span>
                <p className="text-sm font-bold text-amber-950 font-sans">
                  {chant}
                </p>
              </div>
              <span className="p-2 bg-amber-100 group-hover:bg-amber-600 group-hover:text-white rounded-xl text-amber-800 transition-all">
                <Play className="w-4.5 h-4.5 fill-current group-hover:fill-current" />
              </span>
            </button>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
