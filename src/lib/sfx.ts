// Tiny synthesized sound effects — WebAudio, no libraries, no assets.
// A tick when you commit, a yoink when the rug pulls, a liftoff sweep
// when it moons. Everything is best-effort: if audio is unavailable or
// blocked, the game stays silent and nothing breaks.

let ctx: AudioContext | null = null;

function ac(): AudioContext | null {
  try {
    if (!ctx) {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(
  from: number,
  to: number,
  seconds: number,
  type: OscillatorType,
  gainPeak = 0.12,
  delay = 0,
) {
  const a = ac();
  if (!a) return;
  try {
    const t0 = a.currentTime + delay;
    const osc = a.createOscillator();
    const gain = a.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, to), t0 + seconds);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(gainPeak, t0 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
    osc.connect(gain).connect(a.destination);
    osc.start(t0);
    osc.stop(t0 + seconds + 0.05);
  } catch {
    // Silence is an acceptable outcome.
  }
}

export const sfx = {
  /** Short click when the player commits to MOON or RUG. */
  tick() {
    tone(1400, 900, 0.07, "square", 0.05);
  },
  /** The rug gets yanked: fast downward sweep + a little thud. */
  yoink() {
    tone(700, 120, 0.28, "sawtooth", 0.09);
    tone(160, 60, 0.22, "sine", 0.14, 0.16);
  },
  /** Liftoff: rising sweep with a happy second harmonic. */
  liftoff() {
    tone(220, 880, 0.45, "triangle", 0.12);
    tone(440, 1320, 0.45, "sine", 0.05, 0.05);
  },
};
