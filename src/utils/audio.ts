// Web Audio API Synthesizer for high-fidelity, zero-latency spiritual chanting sounds.

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }
  return audioCtx;
}

/**
 * Synthesizes a beautiful, organic Tibetan Singing Bowl sound.
 * Combining low frequency base wave with detuned harmonics for a rich, relaxing resonance.
 */
function playTibetanBowl(ctx: AudioContext) {
  const now = ctx.currentTime;
  
  // Base frequency and harmonics
  const frequencies = [140, 281, 423, 564, 705];
  const gains = [0.4, 0.25, 0.15, 0.08, 0.04];
  const decayTime = 3.5; // Long, rich decay

  // Master output node with a gentle lowpass filter to warm the tone
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(800, now);
  filter.connect(ctx.destination);

  frequencies.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc.type = "sine";
    // Add subtle detuning for warble/resonance effect
    osc.frequency.setValueAtTime(freq + (Math.random() * 1.5 - 0.75), now);

    // Fade in slightly to prevent click, then decay slowly
    gainNode.gain.setValueAtTime(0, now);
    gainNode.gain.linearRampToValueAtTime(gains[idx], now + 0.05);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, now + decayTime);

    osc.connect(gainNode);
    gainNode.connect(filter);

    osc.start(now);
    osc.stop(now + decayTime + 0.1);
  });
}

/**
 * Synthesizes a beautiful, crisp Sacred Temple Bell sound.
 * Crisp attack with bright harmonics mimicking a golden handbell.
 */
function playTempleBell(ctx: AudioContext) {
  const now = ctx.currentTime;
  
  // High bright frequencies with fast attack
  const frequencies = [440, 554, 659, 880, 1200, 1760];
  const gains = [0.25, 0.15, 0.1, 0.15, 0.08, 0.05];
  const decayTime = 2.0;

  // Highpass filter for crispness
  const filter = ctx.createBiquadFilter();
  filter.type = "peaking";
  filter.frequency.setValueAtTime(1000, now);
  filter.Q.setValueAtTime(1, now);
  filter.gain.setValueAtTime(3, now);
  filter.connect(ctx.destination);

  frequencies.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();

    // Use triangle or sine for a pure bell sound
    osc.type = idx === 0 ? "sine" : "triangle";
    osc.frequency.setValueAtTime(freq, now);

    gainNode.gain.setValueAtTime(0, now);
    // Sharp attack
    gainNode.gain.linearRampToValueAtTime(gains[idx], now + 0.01);
    // Natural decay
    gainNode.gain.exponentialRampToValueAtTime(0.0001, now + decayTime);

    osc.connect(gainNode);
    gainNode.connect(filter);

    osc.start(now);
    osc.stop(now + decayTime + 0.1);
  });
}

export function playChantSound(style: "tibetan" | "temple" | "none") {
  if (style === "none") return;
  try {
    const ctx = getAudioContext();
    if (style === "tibetan") {
      playTibetanBowl(ctx);
    } else if (style === "temple") {
      playTempleBell(ctx);
    }
  } catch (error) {
    console.warn("Web Audio playback failed:", error);
  }
}
