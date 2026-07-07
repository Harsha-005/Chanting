import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Send, MessageSquare, Compass, Sparkles, HelpCircle, Heart, User, Sparkle } from "lucide-react";
import { Language, translations } from "../translations";
import { ChantType } from "../types";

interface SatsangViewProps {
  language: Language;
  activeChant: ChantType;
}

export default function SatsangView({ language, activeChant }: SatsangViewProps) {
  const t = translations[language];
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [breathStage, setBreathStage] = useState<"inhale" | "hold" | "exhale" | "hold-empty">("inhale");
  const answerRef = useRef<HTMLDivElement | null>(null);

  // Gentle breathing timer for the loading screen
  useEffect(() => {
    if (!isLoading) return;

    const interval = setInterval(() => {
      setBreathStage((prev) => {
        if (prev === "inhale") return "hold";
        if (prev === "hold") return "exhale";
        if (prev === "exhale") return "hold-empty";
        return "inhale";
      });
    }, 2000);

    return () => clearInterval(interval);
  }, [isLoading]);

  const handleAsk = async (queryText: string) => {
    if (!queryText || queryText.trim() === "") return;
    setIsLoading(true);
    setError(null);
    setAnswer(null);

    try {
      const response = await fetch("/api/satsang/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: queryText,
          lang: language,
          chantType: activeChant,
        }),
      });

      const data = await response.json();
      if (data.success && data.answer) {
        setAnswer(data.answer);
        setTimeout(() => {
          answerRef.current?.scrollIntoView({ behavior: "smooth" });
        }, 150);
      } else {
        throw new Error(data.error || "Failed to fetch answer");
      }
    } catch (err) {
      console.error("Satsang API error:", err);
      setError(t.satsang.errorText);
    } finally {
      setIsLoading(false);
    }
  };

  const getBreathText = () => {
    if (language === "te") {
      switch (breathStage) {
        case "inhale": return "శ్వాస తీసుకోండి (Inhale)";
        case "hold": return "శ్వాస నిలపండి (Hold)";
        case "exhale": return "శ్వాస వదలండి (Exhale)";
        case "hold-empty": return "నిశ్శబ్దం (Silence)";
      }
    } else {
      switch (breathStage) {
        case "inhale": return "Inhale Light...";
        case "hold": return "Hold Peace...";
        case "exhale": return "Exhale Restlessness...";
        case "hold-empty": return "Rest in Silence...";
      }
    }
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto px-1 py-2 pb-12" id="satsang-view-container">
      {/* Title Header */}
      <div className="text-center space-y-1.5" id="satsang-header">
        <h1 className="text-2xl font-bold tracking-tight text-amber-950 flex items-center justify-center gap-2">
          <Sparkle className="w-6 h-6 text-amber-600 fill-amber-100" />
          {t.satsang.title}
        </h1>
        <p className="text-xs text-gray-500 max-w-md mx-auto">
          {t.satsang.subtitle}
        </p>
      </div>

      {/* Main Q&A Form */}
      <div className="bg-white rounded-3xl p-6 border border-amber-100/80 shadow-md shadow-amber-50/40 space-y-4" id="satsang-card">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAsk(question);
          }}
          className="space-y-3"
          id="satsang-form"
        >
          <div className="relative">
            <textarea
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder={t.satsang.askPlaceholder}
              disabled={isLoading}
              rows={3}
              maxLength={400}
              className="w-full pl-4 pr-12 py-3 bg-amber-50/20 hover:bg-amber-50/40 focus:bg-white border border-amber-100 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 rounded-2xl text-sm placeholder-gray-400 text-gray-800 transition-all resize-none outline-none"
              id="satsang-textarea"
            />
            <div className="absolute bottom-3 right-3 text-[10px] font-mono text-gray-400">
              {question.length}/400
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading || !question.trim()}
            className="w-full flex items-center justify-center space-x-2 py-3 bg-amber-700 hover:bg-amber-800 text-white rounded-2xl font-medium text-sm transition-all shadow-xs cursor-pointer active:scale-98 disabled:opacity-50 disabled:scale-100"
            id="satsang-submit-btn"
          >
            <Send className="w-4 h-4" />
            <span>{t.satsang.askButton}</span>
          </button>
        </form>

        {/* Preset Questions list */}
        <div className="space-y-2 pt-2" id="satsang-presets">
          <h3 className="text-xs font-bold text-amber-900 uppercase tracking-wider flex items-center gap-1">
            <HelpCircle className="w-3.5 h-3.5" />
            {t.satsang.presetHeading}
          </h3>
          <div className="grid grid-cols-1 gap-2">
            {t.satsang.presets.map((preset, index) => (
              <button
                key={index}
                onClick={() => {
                  setQuestion(preset);
                  handleAsk(preset);
                }}
                disabled={isLoading}
                className="text-left p-3 text-xs bg-amber-50/20 hover:bg-amber-50/80 border border-amber-100/30 hover:border-amber-100 rounded-xl text-amber-950 leading-relaxed cursor-pointer transition-all active:scale-98"
                id={`preset-btn-${index}`}
              >
                {preset}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Answer / Response Block */}
      <AnimatePresence mode="wait">
        {isLoading && (
          <motion.div
            key="loading"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-radial from-amber-50/50 to-orange-50/10 border border-amber-100 p-8 rounded-3xl text-center space-y-6 shadow-xs flex flex-col items-center justify-center"
            id="satsang-loader"
          >
            {/* Meditative Breathing Circle Loader */}
            <div className="relative w-28 h-28 flex items-center justify-center">
              <motion.div
                animate={{
                  scale: breathStage === "inhale" || breathStage === "hold" ? 1.3 : 0.85,
                  borderColor: breathStage === "inhale" || breathStage === "hold" ? "rgba(217, 119, 6, 0.4)" : "rgba(217, 119, 6, 0.15)",
                }}
                transition={{ duration: 2.0, ease: "easeInOut" }}
                className="absolute w-20 h-20 border-4 rounded-full"
              />
              <motion.div
                animate={{
                  scale: breathStage === "inhale" ? 1.15 : breathStage === "hold" ? 1.2 : breathStage === "exhale" ? 0.95 : 0.9,
                  opacity: [0.6, 1, 0.6],
                }}
                transition={{ duration: 2.0, ease: "easeInOut", repeat: Infinity }}
                className="absolute w-14 h-14 bg-amber-100 text-amber-800 rounded-full flex items-center justify-center shadow-inner"
              >
                <Compass className="w-6 h-6 animate-spin" style={{ animationDuration: "12s" }} />
              </motion.div>
            </div>

            <div className="space-y-1.5 max-w-sm">
              <h4 className="text-amber-900 font-bold text-sm tracking-wide uppercase font-mono">
                {getBreathText()}
              </h4>
              <p className="text-xs text-amber-800 leading-relaxed">
                {t.satsang.waiting}
              </p>
            </div>
          </motion.div>
        )}

        {error && !isLoading && (
          <motion.div
            key="error"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="p-4 bg-red-50 border border-red-100 text-red-800 text-xs rounded-2xl text-center"
            id="satsang-error"
          >
            {error}
          </motion.div>
        )}

        {answer && !isLoading && (
          <motion.div
            key="answer"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="bg-amber-50/25 border border-amber-100/50 rounded-3xl overflow-hidden shadow-sm"
            ref={answerRef}
            id="satsang-answer-box"
          >
            {/* Guruji Top Header Row */}
            <div className="bg-amber-700/5 px-6 py-4 border-b border-amber-100/30 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <span className="p-1.5 bg-amber-100 text-amber-700 rounded-lg">
                  <User className="w-4 h-4 fill-current text-amber-600" />
                </span>
                <span className="text-sm font-semibold text-amber-950 font-sans">
                  {t.satsang.gurujiSpeaking}
                </span>
              </div>
              <Sparkles className="w-4 h-4 text-amber-600 fill-amber-100" />
            </div>

            {/* Answer text */}
            <div className="p-6 prose prose-amber max-w-none">
              <div className="text-sm text-gray-800 leading-relaxed space-y-4 font-sans text-justify">
                {answer.split("\n\n").map((para, i) => {
                  if (!para.trim()) return null;
                  return (
                    <p key={i} className="first-letter:text-lg first-letter:font-bold first-letter:text-amber-700">
                      {para}
                    </p>
                  );
                })}
              </div>
            </div>

            {/* Lotus emblem footer decoration */}
            <div className="pb-6 flex justify-center text-amber-300">
              <span className="text-2xl opacity-60">❀</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Scripture Disclaimer */}
      <p className="text-[10px] text-gray-400 text-center leading-normal px-4">
        {t.satsang.disclaimer}
      </p>
    </div>
  );
}
