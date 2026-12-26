// Alle Töne entstehen live mit der Web Audio API.
let ctx;
function tone(freq, dur, { at = 0, type = 'sine', gain = 0.15, to } = {}) {
  try {
    ctx ??= new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    const t = ctx.currentTime + at;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(ctx.destination);
    o.start(t);
    o.stop(t + dur);
  } catch {
    /* ohne Ton weiterspielen */
  }
}
const melody = (notes, step, opts) => notes.forEach((f, i) => tone(f, step * 2, { ...opts, at: i * step }));

export const sound = {
  tap: () => tone(520, 0.08, { type: 'triangle' }),
  hacke: () => tone(320, 0.12, { type: 'square', gain: 0.08, to: 110 }),
  hammer: () => { tone(130, 0.3, { type: 'sawtooth', gain: 0.18, to: 40 }); tone(70, 0.35, { gain: 0.25 }); },
  item: () => melody([660, 880, 1100], 0.07, { type: 'triangle' }),
  win: () => melody([523, 659, 784, 1047, 784, 1047], 0.11, { type: 'triangle' }),
  fail: () => melody([392, 330, 262], 0.18),
  hatch: () => melody([392, 523, 659, 784], 0.1, { type: 'square', gain: 0.07 }),
  glitter: () => melody([1319, 1568, 2093, 1760, 2349, 2637, 3136], 0.08),
  evolve: () => melody([262, 330, 392, 523, 659, 784, 1047, 1319], 0.16, { type: 'triangle' }),
};
