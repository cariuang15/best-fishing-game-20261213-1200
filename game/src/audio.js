// All sound synthesised in WebAudio: water, cast whoosh, bite plip, reel clicks, catch chime.
let ctx = null;
export function ensureAudio() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(ctx.destination); o.start(t0); o.stop(t0 + dur + 0.02);
}
function noise(dur, gain = 0.08, freq = 900) {
  if (!ctx) return;
  const n = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, n, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
  const g = ctx.createGain(); g.gain.value = gain;
  src.connect(f).connect(g).connect(ctx.destination); src.start();
}
export const sfx = {
  cast() { noise(0.35, 0.05, 1400); },
  splash() { noise(0.3, 0.12, 700); tone(320, 0.18, 'sine', 0.06, 140); },
  bite() { tone(880, 0.12, 'sine', 0.14, 1320); tone(1320, 0.16, 'sine', 0.12, null, 0.1); },
  reel() { tone(1900, 0.03, 'square', 0.02); },
  snap() { noise(0.15, 0.14, 2600); tone(220, 0.3, 'sawtooth', 0.07, 70); },
  caught(rarity = 0) {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.28, 'triangle', 0.11, null, i * 0.09));
    if (rarity >= 3) [1319, 1568].forEach((f, i) => tone(f, 0.4, 'sine', 0.1, null, 0.38 + i * 0.12));
  },
  buy() { tone(988, 0.12, 'triangle', 0.1); tone(1319, 0.2, 'triangle', 0.1, null, 0.09); },
  denied() { tone(196, 0.2, 'square', 0.05); },
};
