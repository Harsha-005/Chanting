import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Home as HomeIcon, MessageSquare, Flame, History, Settings as SettingsIcon, Heart } from "lucide-react";
import { ActiveTab, ChantType, JapaRecord } from "./types";
import { Language, translations } from "./translations";

// Sub-views
import HomeView from "./components/HomeView";
import JapaView from "./components/JapaView";
import SatsangView from "./components/SatsangView";
import HistoryView from "./components/HistoryView";
import SettingsView from "./components/SettingsView";

export default function App() {
  // Global States (synchronized with localStorage for instant UX)
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem("divine_darshan_lang");
    return (saved === "te" || saved === "en") ? saved : "en";
  });

  const [activeTab, setActiveTab] = useState<ActiveTab>("japa"); // Launch directly into Japa tab to match mock!

  const [activeChant, setActiveChant] = useState<ChantType>(() => {
    const saved = localStorage.getItem("divine_darshan_chant");
    return (saved === "Hare Krishna" || saved === "Shree Rama" || saved === "Om Namo Bhagavate") 
      ? saved as ChantType 
      : "Hare Krishna";
  });

  const [soundStyle, setSoundStyle] = useState<"tibetan" | "temple" | "none">(() => {
    const saved = localStorage.getItem("divine_darshan_sound");
    return (saved === "tibetan" || saved === "temple" || saved === "none") ? saved as any : "tibetan";
  });

  const [countGoal, setCountGoal] = useState<number>(() => {
    const saved = localStorage.getItem("divine_darshan_goal");
    return saved ? Number(saved) : 108; // 108 as default
  });

  const [historyList, setHistoryList] = useState<JapaRecord[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState<boolean>(true);

  // Sync state changes with local storage
  useEffect(() => {
    localStorage.setItem("divine_darshan_lang", language);
  }, [language]);

  useEffect(() => {
    localStorage.setItem("divine_darshan_chant", activeChant);
  }, [activeChant]);

  useEffect(() => {
    localStorage.setItem("divine_darshan_sound", soundStyle);
  }, [soundStyle]);

  useEffect(() => {
    localStorage.setItem("divine_darshan_goal", String(countGoal));
  }, [countGoal]);

  // Fetch Japa history from durable Express backend on mount
  const fetchHistory = async () => {
    try {
      setIsLoadingHistory(true);
      const res = await fetch("/api/history");
      const data = await res.json();
      if (Array.isArray(data)) {
        setHistoryList(data);
      }
    } catch (err) {
      console.error("Failed to load Japa history:", err);
    } finally {
      setIsLoadingHistory(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  // Save chanting session to server
  const handleSaveSession = async (sessionData: Omit<JapaRecord, "id" | "date">) => {
    try {
      const res = await fetch("/api/history", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(sessionData)
      });
      if (res.ok) {
        await fetchHistory(); // Reload history logs
      }
    } catch (err) {
      console.error("Failed to save session:", err);
    }
  };

  // Clear chanting history
  const handleClearHistory = async () => {
    try {
      const res = await fetch("/api/history/clear", {
        method: "POST"
      });
      if (res.ok) {
        setHistoryList([]);
      }
    } catch (err) {
      console.error("Failed to clear Japa history:", err);
    }
  };

  // Calculate today's beads chanted total
  const getTodayChantCount = () => {
    const todayStr = new Date().toISOString().split("T")[0];
    return historyList
      .filter((item) => item.date === todayStr)
      .reduce((sum, item) => sum + item.count, 0);
  };

  const todayCount = getTodayChantCount();
  const t = translations[language];

  // Quick navigation from Home View launcher
  const handleQuickLaunchJapa = (chant: ChantType) => {
    setActiveChant(chant);
    setActiveTab("japa");
  };

  return (
    <div className="min-h-screen bg-linear-to-b from-amber-50/20 via-orange-50/10 to-amber-50/20 text-gray-800 flex flex-col antialiased select-none pb-24" id="app-viewport">
      
      {/* 1. Header Navigation Bar (Matches mockup layout exactly) */}
      <header className="sticky top-0 bg-white/90 backdrop-blur-md border-b border-amber-100/50 py-3.5 px-5 z-40 shadow-xs flex items-center justify-between" id="app-header">
        <div className="flex items-center space-x-2.5">
          {/* Glowing Divine Avatar emblem */}
          <div className="relative w-10 h-10 rounded-full bg-gradient-to-tr from-amber-500 to-orange-500 p-0.5 shadow-md flex items-center justify-center border border-amber-200">
            <div className="w-full h-full rounded-full bg-white flex items-center justify-center font-serif text-amber-700 font-extrabold text-lg select-none shadow-inner">
              {language === "te" ? "ఓం" : "ॐ"}
            </div>
            {/* Peacock feather glowing aura accent */}
            <span className="absolute -top-1 -right-1 text-xs animate-bounce" style={{ animationDuration: "3s" }}>🪶</span>
          </div>

          <div className="space-y-0.5">
            <h1 className="text-lg font-black tracking-tight text-amber-950 font-serif leading-none" id="header-app-name">
              {t.appName}
            </h1>
            <span className="text-[9px] font-bold text-amber-800/60 font-sans block tracking-wider uppercase leading-none">
              {t.appSubtitle}
            </span>
          </div>
        </div>

        {/* Settings button shortcut (matches mockup settings gear) */}
        <button
          onClick={() => setActiveTab("settings")}
          className={`p-2.5 rounded-full border transition-all cursor-pointer ${
            activeTab === "settings"
              ? "bg-amber-100 border-amber-300 text-amber-950 scale-105"
              : "bg-amber-50/30 border-amber-100 hover:bg-amber-50 text-amber-800"
          }`}
          title={t.tabs.settings}
          id="header-settings-btn"
        >
          <SettingsIcon className="w-4.5 h-4.5 animate-spin" style={{ animationDuration: "12s" }} />
        </button>
      </header>

      {/* 2. Main Page Render viewport container */}
      <main className="flex-1 max-w-3xl w-full mx-auto p-4 md:p-6" id="app-content-viewport">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="w-full"
          >
            {activeTab === "home" && (
              <HomeView
                language={language}
                onNavigateToJapa={handleQuickLaunchJapa}
                dailyGoal={{ countGoal, malasGoal: Math.ceil(countGoal / 108) }}
                todayCount={todayCount}
              />
            )}

            {activeTab === "satsang" && (
              <SatsangView
                language={language}
                activeChant={activeChant}
              />
            )}

            {activeTab === "japa" && (
              <JapaView
                language={language}
                activeChant={activeChant}
                onChangeChant={setActiveChant}
                soundStyle={soundStyle}
                onSoundStyleChange={setSoundStyle}
                dailyGoal={{ countGoal, malasGoal: Math.ceil(countGoal / 108) }}
                onSaveSession={handleSaveSession}
                totalJapa={historyList.reduce((sum, item) => sum + item.count, 0)}
              />
            )}

            {activeTab === "history" && (
              <HistoryView
                language={language}
                historyList={historyList}
                onClearHistory={handleClearHistory}
              />
            )}

            {activeTab === "settings" && (
              <SettingsView
                language={language}
                onLanguageChange={setLanguage}
                countGoal={countGoal}
                onGoalChange={setCountGoal}
                soundStyle={soundStyle}
                onSoundStyleChange={setSoundStyle}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* 3. Bottom Navigation Bar (Matches mockup layout exactly, Japa central highlighted bubble!) */}
      <nav className="fixed bottom-0 inset-x-0 bg-white border-t border-amber-100 py-2.5 px-3 sm:px-6 z-40 shadow-xl shadow-amber-900/10 flex items-center justify-around" id="app-footer-nav">
        
        {/* Home Tab */}
        <button
          onClick={() => setActiveTab("home")}
          className={`flex flex-col items-center justify-center space-y-1 py-1 cursor-pointer transition-all ${
            activeTab === "home" ? "text-amber-700 font-extrabold scale-105" : "text-gray-400 hover:text-amber-800"
          }`}
          id="nav-home-btn"
        >
          <HomeIcon className={`w-5 h-5 ${activeTab === "home" ? "stroke-[2.5px]" : "stroke-2"}`} />
          <span className="text-[10px] font-bold tracking-wide font-sans">{t.tabs.home}</span>
        </button>

        {/* Satsang Tab */}
        <button
          onClick={() => setActiveTab("satsang")}
          className={`flex flex-col items-center justify-center space-y-1 py-1 cursor-pointer transition-all ${
            activeTab === "satsang" ? "text-amber-700 font-extrabold scale-105" : "text-gray-400 hover:text-amber-800"
          }`}
          id="nav-satsang-btn"
        >
          <MessageSquare className={`w-5 h-5 ${activeTab === "satsang" ? "stroke-[2.5px]" : "stroke-2"}`} />
          <span className="text-[10px] font-bold tracking-wide font-sans">{t.tabs.satsang}</span>
        </button>

        {/* Central Glowing Japa Tab (Highlighted orange pill inside circle ring) */}
        <div className="relative -top-3.5" id="nav-japa-highlight">
          <div className="absolute inset-0 bg-amber-500/15 rounded-full scale-130 animate-ping" style={{ animationDuration: "3s" }}></div>
          <button
            onClick={() => setActiveTab("japa")}
            className={`w-14 h-14 rounded-full flex flex-col items-center justify-center transition-all cursor-pointer shadow-lg hover:shadow-orange-500/30 active:scale-90 border-[4px] bg-linear-to-tr ${
              activeTab === "japa"
                ? "from-amber-500 to-orange-500 border-amber-100 text-white font-extrabold"
                : "from-amber-50 to-orange-50 border-white text-amber-700"
            }`}
            id="nav-japa-btn"
          >
            <Flame className={`w-5 h-5 ${activeTab === "japa" ? "fill-white stroke-white animate-pulse" : "stroke-amber-700"}`} />
            <span className="text-[10px] font-bold leading-none mt-1 uppercase tracking-wide font-sans">{t.tabs.japa}</span>
          </button>
        </div>

        {/* History Tab */}
        <button
          onClick={() => setActiveTab("history")}
          className={`flex flex-col items-center justify-center space-y-1 py-1 cursor-pointer transition-all ${
            activeTab === "history" ? "text-amber-700 font-extrabold scale-105" : "text-gray-400 hover:text-amber-800"
          }`}
          id="nav-history-btn"
        >
          <History className={`w-5 h-5 ${activeTab === "history" ? "stroke-[2.5px]" : "stroke-2"}`} />
          <span className="text-[10px] font-bold tracking-wide font-sans">{t.tabs.history}</span>
        </button>

        {/* Settings Tab */}
        <button
          onClick={() => setActiveTab("settings")}
          className={`flex flex-col items-center justify-center space-y-1 py-1 cursor-pointer transition-all ${
            activeTab === "settings" ? "text-amber-700 font-extrabold scale-105" : "text-gray-400 hover:text-amber-800"
          }`}
          id="nav-settings-btn"
        >
          <SettingsIcon className={`w-5 h-5 ${activeTab === "settings" ? "stroke-[2.5px]" : "stroke-2"}`} />
          <span className="text-[10px] font-bold tracking-wide font-sans">{t.tabs.settings}</span>
        </button>

      </nav>
    </div>
  );
}
