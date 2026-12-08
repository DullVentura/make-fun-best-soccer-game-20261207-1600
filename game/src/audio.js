// Synthesised sound only: kicks, whistles, drums and a crowd that swells.
let ctx = null, crowdGain = null, muted = false;
export function unlockAudio() {
  if (ctx) { if (ctx.state === "suspended") ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    const len = ctx.sampleRate * 2, buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0); let last = 0;
    for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.04 * w) / 1.04; d[i] = last * 3.2; }
    const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
    const filter = ctx.createBiquadFilter(); filter.type = "bandpass"; filter.frequency.value = 900; filter.Q.value = 0.6;
    crowdGain = ctx.createGain(); crowdGain.gain.value = 0.035;
    src.connect(filter).connect(crowdGain).connect(ctx.destination); src.start();
  } catch { ctx = null; }
}
export function setCrowd(level) {
  if (!ctx || !crowdGain) return;
  crowdGain.gain.setTargetAtTime(muted ? 0 : 0.03 + level * 0.16, ctx.currentTime, 0.25);
}
function tone(freq, dur, type = "sine", vol = 0.12, slide = 0) {
  if (!ctx || muted) return;
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur);
}
export const kickSound = (power = 0.5) => tone(95 + power * 60, 0.13, "sine", 0.10 + power * 0.14, -55);
export const whistleSound = (long = false) => { tone(2350, long ? 0.7 : 0.22, "square", 0.035); if (long) setTimeout(() => tone(2350, 0.5, "square", 0.035), 260); };
export const goalSound = () => { [392, 523, 659, 784].forEach((f, i) => setTimeout(() => tone(f, 0.5, "triangle", 0.14), i * 110)); };
export const postSound = () => tone(1180, 0.35, "triangle", 0.10, -300);
export function toggleMute() { muted = !muted; if (crowdGain && ctx) crowdGain.gain.value = muted ? 0 : 0.04; return muted; }
