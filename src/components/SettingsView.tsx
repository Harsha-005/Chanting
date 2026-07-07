import { motion } from "motion/react";
import { Languages, ShieldAlert, Sliders, Volume2, Check, Sparkles } from "lucide-react";
import { Language, translations } from "../translations";
import { playChantSound } from "../utils/audio";

interface SettingsViewProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  countGoal: number;
  onGoalChange: (goal: number) => void;
  soundStyle: "tibetan" | "temple" | "none";
  onSoundStyleChange: (style: "tibetan" | "temple" | "none") => void;
}

export default function SettingsView({
  language,
  onLanguageChange,
  countGoal,
  onGoalChange,
  soundStyle,
  onSoundStyleChange
}: SettingsViewProps) {
  const t = translations[language];

  const handleSoundSelect = (style: "tibetan" | "temple" | "none") => {
    onSoundStyleChange(style);
    if (style !== "none") {
      // Play a quick satisfying preview ring of the selected style!
      setTimeout(() => {
        playChantSound(style);
      }, 50);
    }
  };

  const presetGoals = [54, 108, 216, 540, 1080];

  return (
    <div className="space-y-6 max-w-2xl mx-auto px-1 py-2 pb-12" id="settings-view-container">
      {/* Title Header */}
      <div className="text-center space-y-1" id="settings-header">
        <h1 className="text-2xl font-bold tracking-tight text-amber-950 flex items-center justify-center gap-2">
          <Sliders className="w-6 h-6 text-amber-600" />
          {t.settings.title}
        </h1>
        <p className="text-xs text-gray-500">
          {t.settings.subtitle}
        </p>
      </div>

      {/* 1. Language Toggle Selection */}
      <div className="bg-white rounded-3xl p-5 border border-amber-100/60 shadow-xs space-y-3.5" id="settings-lang-section">
        <h3 className="text-xs font-bold text-amber-900 uppercase tracking-wider flex items-center gap-2 border-b border-amber-50 pb-2">
          <Languages className="w-4 h-4 text-amber-600" />
          {t.settings.languageHeading}
        </h3>

        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => onLanguageChange("en")}
            className={`flex items-center justify-center space-x-2 py-3 rounded-2xl border text-sm font-semibold transition-all cursor-pointer ${
              language === "en"
                ? "bg-amber-50 border-amber-500 text-amber-950 font-bold shadow-2xs"
                : "bg-white border-amber-100 hover:bg-amber-50/30 text-gray-600"
            }`}
            id="lang-en-btn"
          >
            {language === "en" && <Check className="w-4 h-4 text-amber-600" />}
            <span>English</span>
          </button>

          <button
            onClick={() => onLanguageChange("te")}
            className={`flex items-center justify-center space-x-2 py-3 rounded-2xl border text-sm font-semibold transition-all cursor-pointer ${
              language === "te"
                ? "bg-amber-50 border-amber-500 text-amber-950 font-bold shadow-2xs"
                : "bg-white border-amber-100 hover:bg-amber-50/30 text-gray-600"
            }`}
            id="lang-te-btn"
          >
            {language === "te" && <Check className="w-4 h-4 text-amber-600" />}
            <span>తెలుగు (Telugu)</span>
          </button>
        </div>
      </div>

      {/* 2. Goal Configurations Settings */}
      <div className="bg-white rounded-3xl p-5 border border-amber-100/60 shadow-xs space-y-4" id="settings-goals-section">
        <h3 className="text-xs font-bold text-amber-900 uppercase tracking-wider flex items-center gap-2 border-b border-amber-50 pb-2">
          <Sparkles className="w-4 h-4 text-amber-600" />
          {t.settings.goalsHeading}
        </h3>

        <div className="space-y-3">
          <label className="block text-xs font-semibold text-gray-600">
            {t.settings.targetCount}
          </label>

          {/* Quick presets row */}
          <div className="flex flex-wrap gap-2">
            {presetGoals.map((g) => (
              <button
                key={g}
                onClick={() => onGoalChange(g)}
                className={`px-3 py-2 rounded-xl border text-xs font-mono font-bold transition-all cursor-pointer ${
                  countGoal === g
                    ? "bg-amber-700 text-white border-amber-700 shadow-2xs"
                    : "bg-amber-50/40 text-amber-900 border-amber-100 hover:bg-amber-100/30"
                }`}
                id={`preset-goal-${g}`}
              >
                {g} {g === 108 ? "(1 Mala)" : ""}
              </button>
            ))}
          </div>

          {/* Precision input slider */}
          <div className="space-y-1.5 pt-1">
            <input
              type="range"
              min="10"
              max="2000"
              step="10"
              value={countGoal}
              onChange={(e) => onGoalChange(Number(e.target.value))}
              className="w-full h-1.5 bg-amber-100 rounded-lg appearance-none cursor-pointer accent-amber-700"
              id="goals-slider"
            />
            <div className="flex justify-between text-[10px] text-gray-400 font-bold font-mono">
              <span>10 {t.japa.beadsLabel}</span>
              <span className="text-amber-800 font-bold">{countGoal} {t.history.beads} ({Math.round((countGoal / 108) * 10) / 10} {t.history.malas})</span>
              <span>2000 {t.japa.beadsLabel}</span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Chanting Sound Selector */}
      <div className="bg-white rounded-3xl p-5 border border-amber-100/60 shadow-xs space-y-4" id="settings-sound-section">
        <h3 className="text-xs font-bold text-amber-900 uppercase tracking-wider flex items-center gap-2 border-b border-amber-50 pb-2">
          <Volume2 className="w-4 h-4 text-amber-600" />
          {t.settings.soundHeading}
        </h3>

        <div className="grid grid-cols-1 gap-2.5">
          {([
            { id: "tibetan", name: t.settings.tibetanBowl, desc: "Deep, soothing resonance" },
            { id: "temple", name: t.settings.templeBell, desc: "Bright, crisp golden handbell" },
            { id: "none", name: t.settings.none, desc: "Silent focus meditation" }
          ] as const).map((item) => (
            <button
              key={item.id}
              onClick={() => handleSoundSelect(item.id)}
              className={`flex items-center justify-between p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                soundStyle === item.id
                  ? "bg-amber-50/50 border-amber-500 shadow-2xs"
                  : "bg-white border-amber-100/70 hover:bg-amber-50/20"
              }`}
              id={`sound-style-btn-${item.id}`}
            >
              <div className="space-y-0.5">
                <span className="text-xs font-bold text-amber-950 block">
                  {item.name}
                </span>
                <span className="text-[10px] text-gray-400 block font-medium">
                  {item.desc}
                </span>
              </div>
              {soundStyle === item.id && (
                <span className="p-1 bg-amber-600 text-white rounded-full">
                  <Check className="w-3.5 h-3.5" />
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Footer Attributions benediction */}
      <div className="text-center space-y-1 py-4 text-gray-400 border-t border-amber-50" id="settings-footer">
        <p className="text-[10px] font-semibold italic text-amber-800">
          "{t.settings.attribution}"
        </p>
        <p className="text-[9px] font-mono">
          {t.settings.devTitle} • {t.settings.version}
        </p>
      </div>
    </div>
  );
}
