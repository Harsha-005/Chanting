import { useEffect, useState, useRef } from "react";
import { motion } from "motion/react";
import { Sparkles } from "lucide-react";
import { Language } from "../translations";

interface Flower {
  id: number;
  x: number; // percentage across the screen (0 - 100)
  y: number; // percentage down the screen (0 - 100)
  size: number; // in pixels
  rotation: number;
  rotationSpeed: number;
  speed: number;
  horizontalDrift: number;
  type: "rose" | "marigold" | "jasmine";
  opacity: number;
}

interface DivineShrineProps {
  isCounting: boolean; // whether the timer is currently running
  beadCount: number; // triggers a burst when this changes
  language: Language;
}

export default function DivineShrine({ isCounting, beadCount, language }: DivineShrineProps) {
  const [flowers, setFlowers] = useState<Flower[]>([]);
  const nextId = useRef(0);
  const prevBeadCount = useRef(beadCount);

  // Helper to spawn a flower with randomized physics
  const spawnFlower = (fromTop = true, customX?: number) => {
    const types: ("rose" | "marigold" | "jasmine")[] = ["rose", "marigold", "jasmine"];
    const type = types[Math.floor(Math.random() * types.length)];
    
    const id = nextId.current++;
    const size = Math.random() * 14 + 10; // 10px to 24px
    const x = customX !== undefined ? customX : Math.random() * 100;
    const y = fromTop ? -10 : Math.random() * 30; // spawn slightly above viewport or top region
    
    return {
      id,
      x,
      y,
      size,
      rotation: Math.random() * 360,
      rotationSpeed: (Math.random() * 4 + 1) * (Math.random() > 0.5 ? 1 : -1),
      speed: Math.random() * 1.5 + 1.2, // falling speed
      horizontalDrift: Math.random() * 0.6 - 0.3, // side to side sway
      type,
      opacity: Math.random() * 0.4 + 0.6, // 0.6 to 1.0
    };
  };

  // 1. Gentle continuous shower when chanting session is active
  useEffect(() => {
    if (!isCounting) return;

    const interval = setInterval(() => {
      // Limit total flowers in viewport to prevent performance issues
      setFlowers((prev) => {
        if (prev.length > 60) return prev;
        return [...prev, spawnFlower(true)];
      });
    }, 350); // faster, more immersive shower!

    return () => clearInterval(interval);
  }, [isCounting]);

  // 2. Beautiful celebratory burst of flowers when user increments the chanting count!
  useEffect(() => {
    if (beadCount !== prevBeadCount.current) {
      prevBeadCount.current = beadCount;
      
      // Spawn a burst of 8 - 12 beautiful mixed flowers falling around the deities!
      const burstSize = Math.floor(Math.random() * 4) + 8;
      const burstFlowers: Flower[] = [];
      
      for (let i = 0; i < burstSize; i++) {
        const randomizedX = Math.random() * 80 + 10;
        burstFlowers.push(spawnFlower(true, randomizedX));
      }

      setFlowers((prev) => [...prev, ...burstFlowers]);
    }
  }, [beadCount]);

  // 3. Flower Physics Loop: Updates position and filters out fallen flowers
  useEffect(() => {
    const animationFrame = requestAnimationFrame(function update() {
      setFlowers((prev) => {
        return prev
          .map((flower) => ({
            ...flower,
            y: flower.y + flower.speed,
            x: flower.x + flower.horizontalDrift,
            rotation: flower.rotation + flower.rotationSpeed,
          }))
          .filter((flower) => flower.y < 110 && flower.x > -10 && flower.x < 110);
      });
      requestAnimationFrame(update);
    });

    return () => cancelAnimationFrame(animationFrame);
  }, []);

  // Helper to render flower petal SVGs
  const renderPetalSVG = (type: "rose" | "marigold" | "jasmine") => {
    switch (type) {
      case "rose":
        return (
          <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-[0_1.5px_1.5px_rgba(220,38,38,0.15)]">
            <path
              d="M12 2C6.5 2 3 7.5 3 13C3 18.5 7.5 21 12 21C16.5 21 21 18.5 21 13C21 7.5 17.5 2 12 2Z"
              fill="url(#roseGradient)"
            />
            <path
              d="M12 2C9.5 5 8 9 9.5 13"
              stroke="#fca5a5"
              strokeWidth="0.5"
              strokeLinecap="round"
              opacity="0.4"
            />
            <defs>
              <linearGradient id="roseGradient" x1="12" y1="2" x2="12" y2="21" gradientUnits="userSpaceOnUse">
                <stop stopColor="#f43f5e" />
                <stop offset="0.6" stopColor="#e11d48" />
                <stop offset="1" stopColor="#be123c" />
              </linearGradient>
            </defs>
          </svg>
        );
      case "marigold":
        return (
          <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-[0_1.5px_1.5px_rgba(245,158,11,0.2)]">
            <circle cx="12" cy="12" r="9" fill="url(#mariGoldBase)" />
            <path
              d="M12 2.5C11.5 4.5 12.5 5.5 12 7.5M12 16.5C12.5 18.5 11.5 19.5 12 21.5M2.5 12C4.5 11.5 5.5 12.5 7.5 12M16.5 12C18.5 12.5 19.5 11.5 21.5 12"
              stroke="#b45309"
              strokeWidth="0.75"
              opacity="0.3"
            />
            <circle cx="12" cy="12" r="6" fill="url(#mariGoldCore)" />
            <circle cx="12" cy="12" r="3" fill="#f59e0b" />
            <defs>
              <linearGradient id="mariGoldBase" x1="3" y1="3" x2="21" y2="21" gradientUnits="userSpaceOnUse">
                <stop stopColor="#ea580c" />
                <stop offset="1" stopColor="#d97706" />
              </linearGradient>
              <linearGradient id="mariGoldCore" x1="6" y1="6" x2="18" y2="18" gradientUnits="userSpaceOnUse">
                <stop stopColor="#fb923c" />
                <stop offset="1" stopColor="#f59e0b" />
              </linearGradient>
            </defs>
          </svg>
        );
      case "jasmine":
        return (
          <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-[0_1.5px_1.5px_rgba(254,243,199,0.4)]">
            <path
              d="M12 12C11.5 8 9.5 4 12 4C14.5 4 12.5 8 12 12ZM12 12C15.5 10.5 19.5 9 19.5 11.5C19.5 14 15.5 12.5 12 12ZM12 12C14 15 16.5 19 14.5 20C12.5 21 13 16.5 12 12ZM12 12C10 15 7.5 19 5.5 20C3.5 21 5 16.5 12 12ZM12 12C8.5 10.5 4.5 9 4.5 11.5C4.5 14 8.5 12.5 12 12Z"
              fill="url(#jasmineGrad)"
            />
            <circle cx="12" cy="12" r="1.5" fill="#fef08a" />
            <defs>
              <linearGradient id="jasmineGrad" x1="4.5" y1="4" x2="19.5" y2="20" gradientUnits="userSpaceOnUse">
                <stop stopColor="#ffffff" />
                <stop offset="0.75" stopColor="#fffbeb" />
                <stop offset="1" stopColor="#fef3c7" />
              </linearGradient>
            </defs>
          </svg>
        );
    }
  };

  // Beautiful localized Mahamantra text lines
  const getMahamantraLines = () => {
    if (language === "te") {
      return [
        "హరే కృష్ణ హరే కృష్ణ",
        "కృష్ణ కృష్ణ హరే హరే",
        "హరే రామ హరే రామ",
        "రామ రామ హరే హరే"
      ];
    }
    return [
      "Hare Krishna Hare Krishna",
      "Krishna Krishna Hare Hare",
      "Hare Rama Hare Rama",
      "Rama Rama Hare Hare"
    ];
  };

  return (
    <div className="relative w-full rounded-3xl border border-amber-200/70 bg-gradient-to-b from-amber-50 via-orange-50/30 to-amber-100/50 p-4 sm:p-6 shadow-xl overflow-hidden flex flex-col items-center" id="shrine-container">
      
      {/* 1. Falling Petals Layer (Freespace particle stream) */}
      <div className="absolute inset-0 pointer-events-none z-30" id="flower-rain-canvas">
        {flowers.map((flower) => (
          <div
            key={flower.id}
            style={{
              position: "absolute",
              left: `${flower.x}%`,
              top: `${flower.y}%`,
              width: `${flower.size}px`,
              height: `${flower.size}px`,
              transform: `rotate(${flower.rotation}deg)`,
              opacity: flower.opacity,
              transition: "transform 0.05s linear",
            }}
          >
            {renderPetalSVG(flower.type)}
          </div>
        ))}
      </div>

      {/* 2. Combined Divine Altar (Krishna Flute & Rama Bow + Mahamantra Poster Collage) */}
      <div className="relative w-full max-w-lg rounded-2xl bg-gradient-to-br from-teal-950 via-slate-900 to-amber-950 border-2 border-amber-400/60 p-4 sm:p-5 shadow-inner flex flex-col space-y-4" id="deities-combined-altar">
        
        {/* Divine radiant backlights */}
        <div className="absolute inset-0 bg-radial from-amber-500/10 via-transparent to-transparent opacity-60 pointer-events-none animate-pulse"></div>

        {/* Decorative Corner Peacock Feathers on Altar */}
        <div className="absolute top-2 left-2 w-8 h-8 opacity-40 transform rotate-45 pointer-events-none">
          <svg viewBox="0 0 30 30" fill="none" xmlns="http://www.w3.org/2000/svg">
            <ellipse cx="15" cy="15" rx="8" ry="11" fill="url(#peacockEyeOuter)" />
            <circle cx="15" cy="15" r="4" fill="#f59e0b" />
          </svg>
        </div>
        <div className="absolute top-2 right-2 w-8 h-8 opacity-40 transform -rotate-45 pointer-events-none">
          <svg viewBox="0 0 30 30" fill="none" xmlns="http://www.w3.org/2000/svg">
            <ellipse cx="15" cy="15" rx="8" ry="11" fill="url(#peacockEyeOuter)" />
            <circle cx="15" cy="15" r="4" fill="#f59e0b" />
          </svg>
        </div>

        {/* TOP ROW: Dual Deities Side-by-Side Artworks */}
        <div className="grid grid-cols-2 gap-4 relative z-10">
          
          {/* LEFT PANEL: Lord Shree Ram (Saffron Sun, Golden Bow & Arrow) */}
          <div className="relative bg-gradient-to-b from-orange-900/40 to-amber-950/60 rounded-xl p-3 border border-orange-500/20 flex flex-col items-center justify-center text-center overflow-hidden h-40">
            {/* Pulsing Sun Halo */}
            <div className="absolute w-20 h-20 rounded-full bg-orange-500/10 animate-ping" style={{ animationDuration: "3s" }}></div>
            <div className="absolute w-16 h-16 rounded-full bg-gradient-to-tr from-amber-500 to-orange-500 opacity-25"></div>

            {/* Sacred Bow & Arrow SVG */}
            <svg viewBox="0 0 100 100" className="w-20 h-20 drop-shadow-[0_0_8px_rgba(245,158,11,0.5)]">
              {/* Bow (Kodanda) */}
              <path d="M 30,15 Q 75,50 30,85" stroke="url(#altarGold)" strokeWidth="3" strokeLinecap="round" fill="none" />
              <line x1="30" y1="15" x2="30" y2="85" stroke="#fed7aa" strokeWidth="0.5" strokeDasharray="2 2" opacity="0.5" />
              {/* Arrow */}
              <line x1="20" y1="50" x2="80" y2="50" stroke="#38bdf8" strokeWidth="2" strokeLinecap="round" />
              <path d="M 20,47 L 12,50 L 20,53 Z" fill="#ea580c" />
              <polygon points="80,50 74,46 76,50 74,54" fill="#fef08a" />
              <circle cx="80" cy="50" r="3" fill="#fff" opacity="0.8" className="animate-pulse" />
            </svg>

            {/* Title Badge */}
            <span className="mt-2 px-2.5 py-0.5 bg-orange-500/20 border border-orange-500/30 text-orange-300 rounded-md text-[10px] font-bold tracking-wider font-serif">
              {language === "te" ? "శ్రీరామ కోదండం" : "Shree Rama"}
            </span>
          </div>

          {/* RIGHT PANEL: Lord Krishna (Peacock Aura, Golden Flute) */}
          <div className="relative bg-gradient-to-b from-teal-900/40 to-amber-950/60 rounded-xl p-3 border border-teal-500/20 flex flex-col items-center justify-center text-center overflow-hidden h-40">
            {/* Pulsing Lotus/Teal Halo */}
            <div className="absolute w-20 h-20 rounded-full bg-teal-500/10 animate-ping" style={{ animationDuration: "4.5s" }}></div>
            <div className="absolute w-16 h-16 rounded-full bg-gradient-to-tr from-teal-500 to-cyan-500 opacity-25"></div>

            {/* Sacred Flute & Peacock Feather SVG */}
            <svg viewBox="0 0 100 100" className="w-20 h-20 drop-shadow-[0_0_8px_rgba(20,184,166,0.5)]">
              {/* Peacock Feather */}
              <g transform="translate(42, 28) rotate(-15) scale(0.9)">
                <path d="M 0,0 Q -4,15 -10,30" stroke="#16a34a" strokeWidth="1" fill="none" />
                <path d="M 0,0 C 5,-8 12,2 5,16 C 1,24 -8,22 -9,10 C -10,1 -5,-8 0,0 Z" fill="url(#peacockFeatherGrad)" />
                <ellipse cx="0" cy="6" rx="5" ry="7" fill="url(#peacockEyeOuter)" />
                <circle cx="0" cy="6" r="2.5" fill="#f59e0b" />
              </g>
              {/* Golden Flute */}
              <g transform="translate(15, 58) rotate(-22)">
                <rect x="0" y="0" width="70" height="4" fill="url(#fluteGold)" rx="1" />
                <circle cx="10" cy="2" r="0.6" fill="#111827" />
                <circle cx="20" cy="2" r="0.6" fill="#111827" />
                <circle cx="30" cy="2" r="0.6" fill="#111827" />
                <circle cx="40" cy="2" r="0.6" fill="#111827" />
                <circle cx="50" cy="2" r="0.6" fill="#111827" />
                <circle cx="60" cy="2" r="0.6" fill="#111827" />
              </g>
            </svg>

            {/* Title Badge */}
            <span className="mt-2 px-2.5 py-0.5 bg-teal-500/20 border border-teal-500/30 text-teal-300 rounded-md text-[10px] font-bold tracking-wider font-serif">
              {language === "te" ? "శ్రీకృష్ణ మురళి" : "Lord Krishna"}
            </span>
          </div>

        </div>

        {/* BOTTOM PANEL: Beautiful Parchment Mahamantra Poster (Recreating Image 2!) */}
        <div className="relative bg-amber-50 rounded-xl p-4 sm:p-5 border-2 border-amber-200/80 shadow-md flex flex-col items-center justify-center text-center overflow-hidden z-20" id="mahamantra-scroll">
          
          {/* Elegant floral border line decoration */}
          <div className="absolute inset-1.5 border border-dashed border-amber-800/20 rounded-lg pointer-events-none"></div>

          {/* Symmetrical Corner Peacock Feathers */}
          <div className="absolute top-1 left-1 w-5 h-5 opacity-80 pointer-events-none transform rotate-45">
            <svg viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
              <ellipse cx="10" cy="10" rx="5" ry="7" fill="url(#peacockEyeOuter)" />
              <circle cx="10" cy="10" r="2" fill="#ea580c" />
            </svg>
          </div>
          <div className="absolute top-1 right-1 w-5 h-5 opacity-80 pointer-events-none transform -rotate-45">
            <svg viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
              <ellipse cx="10" cy="10" rx="5" ry="7" fill="url(#peacockEyeOuter)" />
              <circle cx="10" cy="10" r="2" fill="#ea580c" />
            </svg>
          </div>
          <div className="absolute bottom-1 left-1 w-5 h-5 opacity-80 pointer-events-none transform rotate-[135deg]">
            <svg viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
              <ellipse cx="10" cy="10" rx="5" ry="7" fill="url(#peacockEyeOuter)" />
              <circle cx="10" cy="10" r="2" fill="#ea580c" />
            </svg>
          </div>
          <div className="absolute bottom-1 right-1 w-5 h-5 opacity-80 pointer-events-none transform -rotate-[135deg]">
            <svg viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
              <ellipse cx="10" cy="10" rx="5" ry="7" fill="url(#peacockEyeOuter)" />
              <circle cx="10" cy="10" r="2" fill="#ea580c" />
            </svg>
          </div>

          {/* Side Floral vines (Image 2 style) */}
          <div className="absolute left-1 top-6 bottom-6 w-3 bg-radial from-amber-600/5 to-transparent pointer-events-none flex flex-col justify-between items-center py-2 text-amber-700/30 text-[9px]">
            <span>❀</span><span>❊</span><span>❀</span><span>❊</span>
          </div>
          <div className="absolute right-1 top-6 bottom-6 w-3 bg-radial from-amber-600/5 to-transparent pointer-events-none flex flex-col justify-between items-center py-2 text-amber-700/30 text-[9px]">
            <span>❀</span><span>❊</span><span>❀</span><span>❊</span>
          </div>

          {/* Mahamantra Headline */}
          <h3 className="text-[10px] font-extrabold uppercase tracking-widest text-amber-800/80 font-mono mb-2 flex items-center justify-center gap-1">
            <span>⚜</span> {language === "te" ? "శ్రీ మహా మంత్రం" : "Maha Mantra"} <span>⚜</span>
          </h3>

          {/* localizable chanting lines */}
          <div className="space-y-1 sm:space-y-1.5 px-3">
            {getMahamantraLines().map((line, index) => (
              <motion.p
                key={index}
                className="text-base sm:text-lg font-bold text-amber-950 font-serif leading-tight tracking-wide drop-shadow-xs"
                style={{ wordSpacing: "0.08em" }}
                animate={isCounting ? { scale: [1, 1.015, 1] } : {}}
                transition={{ duration: 1.5, repeat: Infinity, delay: index * 0.1 }}
              >
                {line}
              </motion.p>
            ))}
          </div>

          {/* Shimmer overlay */}
          <div className="absolute inset-0 bg-linear-to-r from-transparent via-white/10 to-transparent -translate-x-full animate-shimmer pointer-events-none"></div>
        </div>

      </div>

      {/* Global SVG definitions */}
      <svg className="hidden">
        <defs>
          <linearGradient id="altarGold" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="50%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#b45309" />
          </linearGradient>
          <linearGradient id="fluteGold" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#fbbf24" />
            <stop offset="50%" stopColor="#fef3c7" />
            <stop offset="100%" stopColor="#d97706" />
          </linearGradient>
          <linearGradient id="peacockFeatherGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#22c55e" />
            <stop offset="50%" stopColor="#15803d" />
            <stop offset="100%" stopColor="#14532d" />
          </linearGradient>
          <linearGradient id="peacockEyeOuter" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0ea5e9" />
            <stop offset="50%" stopColor="#0284c7" />
            <stop offset="100%" stopColor="#1e3a8a" />
          </linearGradient>
        </defs>
      </svg>

      {/* 3. Title text overlay under the deities */}
      <div className="text-center mt-3 z-10" id="shrine-header-row">
        <h2 className="text-xs font-bold text-amber-900 tracking-wide font-serif uppercase flex items-center justify-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-amber-600 fill-amber-600/30" />
          <span>{language === "te" ? "శ్రీ రామ కృష్ణ యుగళ దర్భార్" : "Yugala Darshan Altar"}</span>
          <Sparkles className="w-3.5 h-3.5 text-amber-600 fill-amber-600/30" />
        </h2>
        <p className="text-[10px] text-amber-800/70 font-sans italic mt-0.5 max-w-sm">
          {language === "te" 
            ? "రామ కృష్ణులు నివసించే చోట శాంతి, ఆనందం శాశ్వతంగా ఉంటాయి." 
            : "\"Where Ram and Krishna reside, peace and bliss dwell eternally.\""}
        </p>
      </div>
    </div>
  );
}
