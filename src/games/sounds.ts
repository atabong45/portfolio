// Tiny synthesized sound effects (WebAudio, no asset files).
const MUTE_KEY = "games-muted";

let ctx: AudioContext | null = null;
let muted = localStorage.getItem(MUTE_KEY) === "1";

export const isMuted = () => muted;
export const setMuted = (m: boolean) => {
  muted = m;
  localStorage.setItem(MUTE_KEY, m ? "1" : "0");
};

const getCtx = () => {
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
};

type Note = { f: number; t: number; d: number; type?: OscillatorType; v?: number; slideTo?: number };

const play = (notes: Note[]) => {
  if (muted) return;
  const c = getCtx();
  if (!c) return;
  const now = c.currentTime;
  for (const n of notes) {
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = n.type ?? "sine";
    osc.frequency.setValueAtTime(n.f, now + n.t);
    if (n.slideTo) osc.frequency.exponentialRampToValueAtTime(n.slideTo, now + n.t + n.d);
    const v = n.v ?? 0.15;
    gain.gain.setValueAtTime(0.0001, now + n.t);
    gain.gain.exponentialRampToValueAtTime(v, now + n.t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + n.t + n.d);
    osc.connect(gain).connect(c.destination);
    osc.start(now + n.t);
    osc.stop(now + n.t + n.d + 0.02);
  }
};

export const sfx = {
  /** Snake eats: quick rising "blip-bloop". */
  eat: () =>
    play([
      { f: 520, t: 0, d: 0.08, type: "square", v: 0.08 },
      { f: 780, t: 0.07, d: 0.12, type: "square", v: 0.08 },
    ]),
  /** Word typed correctly: bright two-note chime. */
  word: () =>
    play([
      { f: 880, t: 0, d: 0.12, type: "triangle", v: 0.18 },
      { f: 1320, t: 0.08, d: 0.2, type: "triangle", v: 0.18 },
    ]),
  /** Lost a life / word missed: low buzz. */
  miss: () => play([{ f: 220, t: 0, d: 0.18, type: "sawtooth", v: 0.1, slideTo: 140 }]),
  /** Game over: descending sad notes. */
  lose: () =>
    play([
      { f: 440, t: 0, d: 0.18, type: "square", v: 0.1 },
      { f: 349, t: 0.18, d: 0.18, type: "square", v: 0.1 },
      { f: 262, t: 0.36, d: 0.18, type: "square", v: 0.1 },
      { f: 196, t: 0.54, d: 0.45, type: "sawtooth", v: 0.1, slideTo: 110 },
    ]),
};
