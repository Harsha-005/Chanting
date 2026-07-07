import { useState, useEffect, useRef } from "react";
import { motion, useAnimation } from "motion/react";
import { RotateCcw, Volume2, VolumeX, Notebook, Save, CheckCircle2, Play, Pause, Sparkles } from "lucide-react";
import { Language, translations } from "../translations";
import { ChantType, JapaRecord } from "../types";
import { playChantSound } from "../utils/audio";
import DivineShrine from "./DivineShrine";

interface JapaViewProps {
  language: Language;
  activeChant: ChantType;
  onChangeChant: (chant: ChantType) => void;
  soundStyle: "tibetan" | "temple" | "none";
  onSoundStyleChange: (style: "tibetan" | "temple" | "none") => void;
  dailyGoal: { countGoal: number; malasGoal: number };
  onSaveSession: (record: Omit<JapaRecord, "id" | "date">) => Promise<void>;
  totalJapa: number;
}

export default function JapaView({
  language,
  activeChant,
  onChangeChant,
  soundStyle,
  onSoundStyleChange,
  dailyGoal,
  onSaveSession,
  totalJapa
}: JapaViewProps) {
  const t = translations[language];

  // Counter States
  const [beadCount, setBeadCount] = useState<number>(0);
  const [malaNumber, setMalaNumber] = useState<number>(1);
  const [tempNotes, setTempNotes] = useState<string>("");

  // Timer States
  const [secondsElapsed, setSecondsElapsed] = useState<number>(0);
  const [isActive, setIsActive] = useState<boolean>(true); // Active by default to start counting immediately!

  // UI States
  const [isNotesOpen, setIsNotesOpen] = useState<boolean>(false);
  const [isSavedSuccessfully, setIsSavedSuccessfully] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(soundStyle === "none");

  // Animation controllers for the Japa wheel
  const wheelControls = useAnimation();
  const beadDotControls = useAnimation();

  // Timer effect
  useEffect(() => {
    let interval: any = null;
    if (isActive) {
      interval = setInterval(() => {
        setSecondsElapsed((prev) => prev + 1);
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isActive]);

  const handleMuteToggle = () => {
    if (isMuted) {
      setIsMuted(false);
      onSoundStyleChange(soundStyle === "none" ? "tibetan" : soundStyle);
    } else {
      setIsMuted(true);
      onSoundStyleChange("none");
    }
  };

  // Main interaction: Tap the wheel to chant!
  const handleChantTap = async () => {
    // Start context if was paused
    if (!isActive) {
      setIsActive(true);
    }

    // Trigger visual feedback animations
    wheelControls.start({
      scale: [1, 0.96, 1],
      rotate: (beadCount + 1) * 3.33, // Slightly rotates to show progress!
      transition: { duration: 0.12, ease: "easeOut" }
    });

    beadDotControls.start({
      scale: [1, 1.4, 1],
      opacity: [0.5, 1, 0.5],
      transition: { duration: 0.15 }
    });

    // Play dynamic synthesizer click sound
    if (!isMuted) {
      playChantSound(soundStyle);
    }

    // Increment count
    setBeadCount((prev) => {
      const nextCount = prev + 1;
      if (nextCount >= 108) {
        // Complete a full Mala!
        setMalaNumber((m) => m + 1);
        // Play an extra loud rewarding double ring for completing a Mala!
        setTimeout(() => {
          if (!isMuted) playChantSound("tibetan");
        }, 150);
        return 0;
      }
      return nextCount;
    });
  };

  const handleReset = () => {
    if (window.confirm(language === "te" ? "మీ ప్రస్తుత సెషన్ కౌంటర్ను రీసెట్ చేయాలనుకుంటున్నారా?" : "Reset current session counts?")) {
      setBeadCount(0);
      setMalaNumber(1);
      setSecondsElapsed(0);
      setTempNotes("");
    }
  };

  const handleSaveAndComplete = async () => {
    const totalSessionBeads = (malaNumber - 1) * 108 + beadCount;
    if (totalSessionBeads === 0) {
      alert(language === "te" ? "దయచేసి సేవ చేయడానికి ముందే జపం ప్రారంభించండి." : "Please chant before saving.");
      return;
    }

    try {
      setIsActive(false);
      await onSaveSession({
        chantType: activeChant,
        count: totalSessionBeads,
        malas: malaNumber - 1,
        durationSeconds: secondsElapsed,
        note: tempNotes
      });

      setIsSavedSuccessfully(true);
      setTimeout(() => {
        setIsSavedSuccessfully(false);
        setBeadCount(0);
        setMalaNumber(1);
        setSecondsElapsed(0);
        setTempNotes("");
      }, 2000);
    } catch (error) {
      console.error("Save session failed:", error);
    }
  };

  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins}m ${secs}s`;
  };

  const activeMalaPercent = Math.min(100, Math.round((beadCount / 108) * 100));

  return (
    <div className="space-y-6 max-w-2xl mx-auto px-1 py-2 pb-14" id="japa-view-container">
      {/* 1. Chant selection capsule row */}
      <div className="flex justify-center gap-2 overflow-x-auto py-1 scrollbar-none" id="chant-selector-row">
        {([
          { id: "Hare Krishna", icon: "✵" },
          { id: "Shree Rama", icon: "✦" },
          { id: "Om Namo Bhagavate", icon: "☸" }
        ] as const).map((item) => (
          <button
            key={item.id}
            onClick={() => onChangeChant(item.id)}
            className={`flex items-center space-x-1.5 px-4 py-2.5 rounded-full border text-xs font-semibold whitespace-nowrap transition-all cursor-pointer shadow-2xs ${
              activeChant === item.id
                ? "bg-gradient-to-r from-amber-500 to-orange-500 text-white border-amber-500 font-bold scale-[1.03]"
                : "bg-white text-amber-900 border-amber-100 hover:bg-amber-50/50"
            }`}
            id={`chant-btn-${item.id.replace(/\s+/g, "-")}`}
          >
            <span className="text-sm opacity-90">{item.icon}</span>
            <span>{item.id}</span>
          </button>
        ))}
      </div>

      {/* 2. Daily Goal Tracker Progress Card */}
      <div className="bg-white/40 p-4 rounded-3xl border border-amber-100/40" id="japa-goal-tracker">
        <div className="flex justify-between text-xs font-bold text-amber-900 mb-1.5 px-1">
          <span>{t.japa.dailyGoal}</span>
          <span>{beadCount + (malaNumber - 1) * 108} / {dailyGoal.countGoal}</span>
        </div>
        <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden shadow-inner">
          <div
            className="bg-amber-600 h-full rounded-full transition-all duration-300"
            style={{ width: `${Math.min(100, Math.round(((beadCount + (malaNumber - 1) * 108) / dailyGoal.countGoal) * 100))}%` }}
          ></div>
        </div>
      </div>

      {/* Divine Darshan Combined Lord Krishna and Lord Shree Ram Shrine with Falling Flowers */}
      <DivineShrine isCounting={isActive} beadCount={beadCount + (malaNumber - 1) * 108} language={language} />

      {/* 3. Central Interactive Japa Wheel */}
      <div className="flex flex-col items-center justify-center py-4" id="central-wheel-section">
        <motion.button
          onClick={handleChantTap}
          animate={wheelControls}
          className="relative w-76 h-76 rounded-full bg-linear-to-b from-amber-50 to-orange-50/50 border-[10px] border-amber-100/70 shadow-xl shadow-amber-900/5 hover:shadow-amber-900/10 active:shadow-inner flex flex-col items-center justify-center p-6 outline-none transition-shadow cursor-pointer select-none group"
          id="japa-wheel-btn"
        >
          {/* Outer Dashed Bead Circle Rim */}
          <div className="absolute inset-2 border-2 border-dashed border-amber-400/40 rounded-full animate-spin" style={{ animationDuration: "120s" }}></div>
          <div className="absolute inset-5 border border-dashed border-amber-600/15 rounded-full"></div>

          {/* Navigational Tick Triangular Marks on Dial */}
          <div className="absolute top-1.5 w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[8px] border-t-amber-600/40"></div>
          <div className="absolute bottom-1.5 w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-b-[8px] border-b-amber-600/40"></div>
          <div className="absolute left-1.5 w-0 h-0 border-t-[6px] border-t-transparent border-b-[6px] border-b-transparent border-l-[8px] border-l-amber-600/40"></div>
          <div className="absolute right-1.5 w-0 h-0 border-t-[6px] border-t-transparent border-b-[6px] border-b-transparent border-r-[8px] border-r-amber-600/40"></div>

          {/* Inner Floating Pure-White Display Disk */}
          <div className="w-58 h-58 rounded-full bg-white border border-amber-100 shadow-md flex flex-col items-center justify-center p-4">
            
            {/* Flower icon */}
            <span className="text-amber-500 text-lg opacity-80 mb-1 group-hover:scale-110 transition-transform">❀</span>
            
            <span className="text-[10px] font-bold text-amber-800 uppercase tracking-widest font-mono">
              {t.japa.malaCount}
            </span>

            {/* Huge numeric bead count */}
            <motion.span
              key={beadCount}
              initial={{ scale: 0.85, opacity: 0.6 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-6xl font-bold text-amber-900/90 font-sans tracking-tight leading-none my-1"
              id="wheel-bead-number"
            >
              {beadCount}
            </motion.span>

            {/* Mala Pill Badge */}
            <span className="px-3 py-1 bg-amber-50 border border-amber-100/50 text-amber-900 rounded-full text-xs font-bold font-sans shadow-2xs">
              {language === "te" ? `మాలా ${malaNumber}` : `Mala ${malaNumber}`}
            </span>

            {/* Active glowing bead position dot helper */}
            <motion.div
              animate={beadDotControls}
              className="w-1.5 h-1.5 bg-orange-500 rounded-full my-1.5 shadow-xs"
            />

            <span className="text-xs font-medium text-amber-800/60 font-sans italic tracking-wide group-hover:text-amber-800 transition-colors">
              {t.japa.tapToChant}
            </span>
          </div>
        </motion.button>
      </div>

      {/* 4. Action buttons: Reset, Sound, Notes */}
      <div className="grid grid-cols-3 gap-6 max-w-sm mx-auto" id="japa-actions-bar">
        {/* Reset button */}
        <div className="flex flex-col items-center space-y-1">
          <button
            onClick={handleReset}
            className="p-3 bg-white border border-amber-100 hover:bg-amber-50 text-amber-800 rounded-full transition-all active:scale-90 cursor-pointer shadow-xs"
            title="Reset Counter"
            id="action-reset-btn"
          >
            <RotateCcw className="w-5 h-5 text-amber-700" />
          </button>
          <span className="text-xs text-gray-500 font-semibold font-sans">{t.japa.reset}</span>
        </div>

        {/* Sound toggle button */}
        <div className="flex flex-col items-center space-y-1">
          <button
            onClick={handleMuteToggle}
            className="p-3 bg-white border border-amber-100 hover:bg-amber-50 text-amber-800 rounded-full transition-all active:scale-90 cursor-pointer shadow-xs"
            title="Toggle Sound"
            id="action-sound-btn"
          >
            {isMuted ? (
              <VolumeX className="w-5 h-5 text-gray-400" />
            ) : (
              <Volume2 className="w-5 h-5 text-amber-700 animate-pulse" />
            )}
          </button>
          <span className="text-xs text-gray-500 font-semibold font-sans">
            {isMuted ? (language === "te" ? "మ్యూట్" : "Muted") : t.japa.sound}
          </span>
        </div>

        {/* Notes sheet toggle button */}
        <div className="flex flex-col items-center space-y-1">
          <button
            onClick={() => setIsNotesOpen(true)}
            className={`p-3 border rounded-full transition-all active:scale-90 cursor-pointer shadow-xs ${
              tempNotes.trim()
                ? "bg-amber-100 border-amber-300 text-amber-800"
                : "bg-white border-amber-100 hover:bg-amber-50 text-amber-800"
            }`}
            title="Session Notes"
            id="action-notes-btn"
          >
            <Notebook className="w-5 h-5 text-amber-700" />
          </button>
          <span className="text-xs text-gray-500 font-semibold font-sans">
            {tempNotes.trim() ? (language === "te" ? "రాశారు" : "Written") : t.japa.notes}
          </span>
        </div>
      </div>

      {/* 5. Bottom statistics row (Session Time & Total Japa) */}
      <div className="grid grid-cols-2 gap-4 pt-2" id="japa-stats-cards">
        <div className="bg-amber-50/40 p-4 rounded-3xl border border-amber-100/40 space-y-0.5">
          <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">
            {t.japa.sessionTime}
          </span>
          <div className="flex items-center justify-between">
            <span className="text-lg font-bold text-amber-950 font-mono">
              {formatTime(secondsElapsed)}
            </span>
            <button
              onClick={() => setIsActive(!isActive)}
              className="p-1 hover:bg-amber-100/50 rounded-md text-amber-700 transition-colors"
              id="timer-play-pause"
            >
              {isActive ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <div className="bg-amber-50/40 p-4 rounded-3xl border border-amber-100/40 space-y-0.5">
          <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">
            {t.japa.totalJapa}
          </span>
          <span className="text-lg font-bold text-amber-950 font-mono">
            {(totalJapa + beadCount + (malaNumber - 1) * 108).toLocaleString()}
          </span>
        </div>
      </div>

      {/* 6. Save Session Action Button */}
      <div className="pt-2" id="save-session-action">
        <button
          onClick={handleSaveAndComplete}
          disabled={beadCount + (malaNumber - 1) * 108 === 0 || isSavedSuccessfully}
          className="w-full flex items-center justify-center space-x-2 py-3 bg-amber-800 hover:bg-amber-900 disabled:opacity-40 disabled:hover:bg-amber-800 text-white rounded-2xl font-bold text-sm transition-all shadow-md active:scale-98 cursor-pointer"
          id="save-japa-btn"
        >
          <Save className="w-4.5 h-4.5" />
          <span>{t.japa.saveSession}</span>
        </button>
      </div>

      {/* Notes Sheet Modal */}
      {isNotesOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-end sm:items-center justify-center p-4 z-50 animate-fade-in" id="notes-modal">
          <div className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl border border-amber-100 overflow-hidden shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-amber-50 pb-3">
              <h3 className="text-base font-bold text-amber-950 flex items-center gap-1.5">
                <Notebook className="w-5 h-5 text-amber-700" />
                {t.japa.notes}
              </h3>
              <button
                onClick={() => setIsNotesOpen(false)}
                className="text-xs font-semibold text-amber-800 hover:bg-amber-50 px-2.5 py-1 rounded-md transition-colors"
                id="close-notes-modal"
              >
                {t.japa.close}
              </button>
            </div>

            <textarea
              value={tempNotes}
              onChange={(e) => setTempNotes(e.target.value)}
              placeholder={t.japa.writeNotePlaceholder}
              rows={4}
              maxLength={200}
              className="w-full p-3.5 bg-amber-50/20 hover:bg-amber-50/40 border border-amber-100 rounded-2xl text-xs text-gray-800 focus:bg-white focus:border-amber-600 focus:ring-1 focus:ring-amber-600 outline-none transition-all resize-none"
              id="notes-textarea"
            />

            <button
              onClick={() => setIsNotesOpen(false)}
              className="w-full py-2.5 bg-amber-700 hover:bg-amber-800 text-white rounded-xl text-xs font-bold transition-all shadow-2xs cursor-pointer active:scale-98"
              id="save-notes-modal-btn"
            >
              {t.japa.addNote}
            </button>
          </div>
        </div>
      )}

      {/* Success Save Banner Overlay */}
      {isSavedSuccessfully && (
        <div className="fixed inset-x-4 bottom-24 flex justify-center z-50 pointer-events-none" id="save-success-banner">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 30 }}
            className="bg-amber-900 border border-amber-700 text-amber-50 px-6 py-3 rounded-2xl shadow-xl flex items-center space-x-2 text-xs font-semibold pointer-events-auto"
          >
            <CheckCircle2 className="w-4.5 h-4.5 text-amber-400 fill-amber-900 animate-bounce" />
            <span>{t.japa.sessionSaved}</span>
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          </motion.div>
        </div>
      )}
    </div>
  );
}
