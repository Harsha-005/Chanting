import { useState } from "react";
import { motion } from "motion/react";
import { Calendar, Clock, Award, Trash2, BookOpen, BarChart2, Flame, AlertTriangle } from "lucide-react";
import { Language, translations } from "../translations";
import { JapaRecord } from "../types";

interface HistoryViewProps {
  language: Language;
  historyList: JapaRecord[];
  onClearHistory: () => Promise<void>;
}

export default function HistoryView({ language, historyList, onClearHistory }: HistoryViewProps) {
  const t = translations[language];
  const [isConfirmClearOpen, setIsConfirmClearOpen] = useState(false);

  // Calculate statistics
  const totalBeads = historyList.reduce((sum, item) => sum + item.count, 0);
  const totalMalas = historyList.reduce((sum, item) => sum + item.malas, 0);
  
  const uniqueDates = Array.from(new Set(historyList.map((item) => item.date)));
  const activeDaysCount = uniqueDates.length;

  const totalSeconds = historyList.reduce((sum, item) => sum + item.durationSeconds, 0);
  const averageSeconds = historyList.length > 0 ? Math.round(totalSeconds / historyList.length) : 0;

  const formatAvgTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = secs % 60;
    if (mins === 0) return `${remainingSecs}${t.history.seconds}`;
    return `${mins}${t.history.minutes} ${remainingSecs}${t.history.seconds}`;
  };

  // Prepare last 7 days data for the custom SVG bar chart
  const getLast7DaysData = () => {
    const data = [];
    const weekdaysEn = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const weekdaysTe = ["ఆది", "సోమ", "మంగళ", "బుధ", "గురు", "శుక్ర", "శని"];
    const days = language === "te" ? weekdaysTe : weekdaysEn;

    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateString = d.toISOString().split("T")[0];
      const dayName = days[d.getDay()];

      // Sum beads for this date
      const daySumBeads = historyList
        .filter((item) => item.date === dateString)
        .reduce((sum, item) => sum + item.count, 0);

      data.push({
        label: dayName,
        date: dateString,
        beads: daySumBeads,
      });
    }
    return data;
  };

  const chartData = getLast7DaysData();
  const maxBeadsInChart = Math.max(...chartData.map((d) => d.beads), 108); // Ensure we have at least 108 as scaling ceiling

  return (
    <div className="space-y-6 max-w-2xl mx-auto px-1 py-2 pb-12" id="history-view-container">
      {/* Title Header */}
      <div className="text-center space-y-1" id="history-header">
        <h1 className="text-2xl font-bold tracking-tight text-amber-950 flex items-center justify-center gap-2">
          <Calendar className="w-6 h-6 text-amber-600" />
          {t.history.title}
        </h1>
        <p className="text-xs text-gray-500">
          {t.history.subtitle}
        </p>
      </div>

      {/* Stats Cards Dashboard */}
      <div className="grid grid-cols-3 gap-3" id="history-stats-dashboard">
        {/* Active Days card */}
        <div className="bg-white p-3.5 rounded-2xl border border-amber-100/60 shadow-2xs flex flex-col items-center text-center">
          <span className="p-2 bg-orange-50 text-orange-600 rounded-full mb-1">
            <Flame className="w-4 h-4 fill-orange-500 stroke-orange-600" />
          </span>
          <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">
            {t.history.totalActiveDays}
          </span>
          <span className="text-sm font-extrabold text-amber-950 mt-0.5">
            {activeDaysCount} {language === "te" ? "రోజులు" : "Days"}
          </span>
        </div>

        {/* Avg Session Card */}
        <div className="bg-white p-3.5 rounded-2xl border border-amber-100/60 shadow-2xs flex flex-col items-center text-center">
          <span className="p-2 bg-amber-50 text-amber-600 rounded-full mb-1">
            <Clock className="w-4 h-4" />
          </span>
          <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">
            {t.history.avgSessionTime}
          </span>
          <span className="text-sm font-extrabold text-amber-950 mt-0.5">
            {formatAvgTime(averageSeconds)}
          </span>
        </div>

        {/* Total Malas Card */}
        <div className="bg-white p-3.5 rounded-2xl border border-amber-100/60 shadow-2xs flex flex-col items-center text-center">
          <span className="p-2 bg-yellow-50 text-yellow-600 rounded-full mb-1">
            <Award className="w-4 h-4 fill-yellow-100" />
          </span>
          <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">
            {language === "te" ? "మొత్తం మాలలు" : "Total Malas"}
          </span>
          <span className="text-sm font-extrabold text-amber-950 mt-0.5">
            {totalMalas} {t.history.malas}
          </span>
        </div>
      </div>

      {/* Custom SVG Weekly Progress Chart */}
      <div className="bg-white rounded-3xl p-5 border border-amber-100/80 shadow-md shadow-amber-50/50 space-y-4" id="weekly-chart-card">
        <h3 className="text-xs font-bold text-amber-900 uppercase tracking-wider flex items-center gap-1.5 border-b border-amber-50 pb-2">
          <BarChart2 className="w-4 h-4 text-amber-600" />
          {t.history.weeklyProgress}
        </h3>

        {/* Chart Stage */}
        <div className="h-44 w-full flex items-end justify-between px-2 pt-4" id="svg-chart-container">
          {chartData.map((day, i) => {
            const barHeightPercent = Math.max(8, Math.round((day.beads / maxBeadsInChart) * 100));
            const isToday = day.date === new Date().toISOString().split("T")[0];

            return (
              <div key={i} className="flex flex-col items-center flex-1 space-y-2 group" id={`chart-column-${i}`}>
                {/* Tooltip on Hover */}
                <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute -translate-y-12 bg-amber-950 text-white text-[10px] px-2.5 py-1 rounded-md shadow-lg pointer-events-none z-10 font-bold font-mono">
                  {day.beads} {t.history.beads}
                </div>

                {/* Vertical Bar */}
                <div className="w-6 md:w-8 bg-gray-50 h-32 rounded-full flex items-end overflow-hidden shadow-inner border border-gray-100">
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${barHeightPercent}%` }}
                    transition={{ duration: 0.8, delay: i * 0.05 }}
                    className={`w-full rounded-full transition-colors ${
                      day.beads === 0
                        ? "bg-gray-200/50"
                        : isToday
                        ? "bg-gradient-to-t from-orange-500 to-amber-500"
                        : "bg-gradient-to-t from-amber-600 to-amber-400 group-hover:from-amber-500 group-hover:to-amber-300"
                    }`}
                  />
                </div>

                {/* X-Axis Label */}
                <span className={`text-[10px] font-bold ${isToday ? "text-amber-600 font-extrabold" : "text-gray-400"}`}>
                  {day.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Activity Logs List */}
      <div className="space-y-3" id="history-logs-section">
        <h3 className="text-xs font-bold text-amber-900 uppercase tracking-wider px-1">
          {t.history.logsTitle}
        </h3>

        {historyList.length === 0 ? (
          <div className="bg-white p-8 rounded-3xl border border-amber-100 text-center text-xs text-gray-400 space-y-1.5" id="history-logs-empty">
            <BookOpen className="w-8 h-8 text-amber-100 mx-auto" />
            <p>{t.history.noHistory}</p>
          </div>
        ) : (
          <div className="space-y-3.5" id="history-logs-list">
            {historyList.map((log) => {
              const formattedTime = Math.floor(log.durationSeconds / 60) > 0 
                ? `${Math.floor(log.durationSeconds / 60)}${t.history.minutes} ${log.durationSeconds % 60}${t.history.seconds}`
                : `${log.durationSeconds % 60}${t.history.seconds}`;

              return (
                <div
                  key={log.id}
                  className="bg-white rounded-2xl p-4 border border-amber-100/50 hover:border-amber-200 shadow-3xs transition-all flex flex-col space-y-2.5"
                  id={`log-item-${log.id}`}
                >
                  <div className="flex items-center justify-between">
                    {/* Chant Type Badging */}
                    <span className="px-2.5 py-1 bg-amber-50 border border-amber-100 text-amber-950 rounded-lg text-xs font-bold flex items-center gap-1.5">
                      <span className="text-xs text-amber-600">✵</span>
                      <span>{log.chantType}</span>
                    </span>
                    <span className="text-[10px] text-gray-400 font-mono font-bold">
                      {log.date}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-xs font-sans text-gray-600 bg-gray-50/50 p-2 rounded-xl border border-gray-100/50">
                    <div>
                      <span className="block text-[9px] uppercase text-gray-400 font-bold tracking-wider">{language === "te" ? "మొత్తం పూసలు" : "Beads"}</span>
                      <span className="font-bold text-amber-950 font-mono">{log.count}</span>
                    </div>
                    <div>
                      <span className="block text-[9px] uppercase text-gray-400 font-bold tracking-wider">{t.history.malas}</span>
                      <span className="font-bold text-amber-950 font-mono">{log.malas}</span>
                    </div>
                    <div>
                      <span className="block text-[9px] uppercase text-gray-400 font-bold tracking-wider">{language === "te" ? "సమయం" : "Duration"}</span>
                      <span className="font-bold text-amber-950 font-mono">{formattedTime}</span>
                    </div>
                  </div>

                  {log.note && log.note.trim() && (
                    <div className="bg-amber-50/20 p-2.5 rounded-xl border border-dashed border-amber-100 text-xs text-gray-600 leading-relaxed italic relative">
                      <span className="absolute -top-1.5 left-3 text-[10px] bg-white px-1.5 text-amber-800 font-bold tracking-wider rounded-sm border border-amber-100/40">
                        {t.japa.notes}
                      </span>
                      "{log.note}"
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Clear History Trigger */}
      {historyList.length > 0 && (
        <div className="pt-2" id="clear-history-container">
          <button
            onClick={() => setIsConfirmClearOpen(true)}
            className="w-full flex items-center justify-center space-x-1.5 py-2.5 border border-red-100 hover:bg-red-50 text-red-700 hover:text-red-800 rounded-xl text-xs font-bold transition-all cursor-pointer"
            id="clear-logs-trigger"
          >
            <Trash2 className="w-4 h-4" />
            <span>{t.history.clearHistoryBtn}</span>
          </button>
        </div>
      )}

      {/* Confirm Clear Modal */}
      {isConfirmClearOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in" id="confirm-clear-modal">
          <div className="bg-white w-full max-w-sm rounded-3xl border border-red-100 overflow-hidden shadow-2xl p-6 space-y-5 text-center">
            <div className="flex justify-center">
              <span className="p-3.5 bg-red-50 text-red-600 rounded-full inline-flex">
                <AlertTriangle className="w-8 h-8 animate-bounce" />
              </span>
            </div>

            <div className="space-y-1.5">
              <h3 className="text-base font-bold text-gray-900">
                {t.history.clearHistoryBtn}
              </h3>
              <p className="text-xs text-gray-500 leading-relaxed px-2">
                {t.history.confirmClear}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                onClick={() => setIsConfirmClearOpen(false)}
                className="py-2.5 bg-gray-50 hover:bg-gray-100 text-gray-700 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                id="cancel-clear"
              >
                {t.history.cancel}
              </button>
              <button
                onClick={async () => {
                  await onClearHistory();
                  setIsConfirmClearOpen(false);
                }}
                className="py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
                id="confirm-clear"
              >
                {language === "te" ? "అవును, తుడిచివేయి" : "Yes, Clear Logs"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
