// Opt-in soundscape, synthesised live with the Web Audio API — no audio files, nothing to license.
// Off by default. Turned on only by a tap (browsers require that anyway).
// Each page section can declare data-sound="dawn|road|rain|night"; the most visible one plays, crossfading.

const LAYERS = ['dawn', 'road', 'rain', 'night'];
let ctx, master, layers = {}, active = null, io, birdTimer, enabled = false;
const listeners = new Set();

function noiseBuffer(c, type = 'white', seconds = 4) {
  const len = c.sampleRate * seconds; const buf = c.createBuffer(1, len, c.sampleRate); const d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const w = Math.random() * 2 - 1;
    if (type === 'brown') { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; } else d[i] = w;
  }
  return buf;
}
function loopNoise(type) { const s = ctx.createBufferSource(); s.buffer = noiseBuffer(ctx, type); s.loop = true; s.start(); return s; }

function build() {
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
  for (const n of LAYERS) { const g = ctx.createGain(); g.gain.value = 0; g.connect(master); layers[n] = g; }

  // dawn: soft breeze (birds are scheduled separately)
  { const s = loopNoise('white'); const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 500; bp.Q.value = 0.4;
    const g = ctx.createGain(); g.gain.value = 0.05; s.connect(bp).connect(g).connect(layers.dawn); }
  // road: low tyre rumble + gentle engine hum
  { const s = loopNoise('brown'); const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 260;
    const g = ctx.createGain(); g.gain.value = 0.5; s.connect(lp).connect(g).connect(layers.road);
    const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 52; const og = ctx.createGain(); og.gain.value = 0.012;
    const olp = ctx.createBiquadFilter(); olp.type = 'lowpass'; olp.frequency.value = 180; o.connect(olp).connect(og).connect(layers.road); o.start(); }
  // rain: filtered hiss
  { const s = loopNoise('white'); const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 900;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 7000; const g = ctx.createGain(); g.gain.value = 0.09;
    s.connect(hp).connect(lp).connect(g).connect(layers.rain); }
  // night: crickets — a high tone gated quickly, in slow bursts
  { const o = ctx.createOscillator(); o.frequency.value = 4700; const gate = ctx.createGain(); gate.gain.value = 0;
    const fast = ctx.createOscillator(); fast.type = 'square'; fast.frequency.value = 28; const fastAmt = ctx.createGain(); fastAmt.gain.value = 0.5;
    const slow = ctx.createOscillator(); slow.type = 'square'; slow.frequency.value = 0.9; const slowAmt = ctx.createGain(); slowAmt.gain.value = 0.5;
    fast.connect(fastAmt).connect(gate.gain); slow.connect(slowAmt).connect(gate.gain);
    const g = ctx.createGain(); g.gain.value = 0.018; o.connect(gate).connect(g).connect(layers.night);
    o.start(); fast.start(); slow.start();
    const s = loopNoise('brown'); const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 400; const ng = ctx.createGain(); ng.gain.value = 0.12;
    s.connect(lp).connect(ng).connect(layers.night); }

  birdTimer = setInterval(() => { if (active === 'dawn' && Math.random() < 0.55) chirp(); }, 900);
}

function chirp() {
  const t = ctx.currentTime; const base = 2200 + Math.random() * 1800; const n = 2 + Math.floor(Math.random() * 3);
  for (let i = 0; i < n; i++) {
    const o = ctx.createOscillator(); const g = ctx.createGain(); const s = t + i * 0.11;
    o.frequency.setValueAtTime(base, s); o.frequency.exponentialRampToValueAtTime(base * 1.6, s + 0.07);
    g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(0.05, s + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, s + 0.09);
    o.connect(g).connect(layers.dawn); o.start(s); o.stop(s + 0.1);
  }
}

function setLayer(name) {
  if (!ctx || name === active) return;
  active = name;
  const t = ctx.currentTime;
  for (const n of LAYERS) { const g = layers[n].gain; g.cancelScheduledValues(t); g.setTargetAtTime(n === name ? 1 : 0, t, 0.6); }
}

function watch() {
  const ratios = new Map();
  io = new IntersectionObserver((entries) => {
    entries.forEach((e) => ratios.set(e.target, e.intersectionRatio));
    let best = null, r = 0;
    ratios.forEach((v, el) => { if (v > r) { r = v; best = el; } });
    if (best) setLayer(best.dataset.sound);
  }, { threshold: [0, 0.15, 0.3, 0.5, 0.75, 1] });
  rescan();
}
export function rescan() { if (!io) return; io.disconnect(); document.querySelectorAll('[data-sound]').forEach((el) => io.observe(el)); }

const vis = () => { if (!ctx) return; if (document.hidden) ctx.suspend(); else if (enabled) ctx.resume(); };

export function setSound(on) {
  enabled = on;
  if (on) {
    if (!ctx) { build(); watch(); document.addEventListener('visibilitychange', vis); }
    ctx.resume();
    master.gain.setTargetAtTime(0.35, ctx.currentTime, 0.4);
    rescan();
  } else if (ctx) {
    master.gain.setTargetAtTime(0, ctx.currentTime, 0.2);
    setTimeout(() => { if (!enabled) ctx.suspend(); }, 600);
  }
  listeners.forEach((f) => f(on));
}
export const soundOn = () => enabled;
export function onSound(f) { listeners.add(f); return () => listeners.delete(f); }

// Small UI sounds — silent unless the soundscape is on.
export function sfx(kind) {
  if (!enabled || !ctx) return;
  const t = ctx.currentTime;
  if (kind === 'click') {
    const o = ctx.createOscillator(); const g = ctx.createGain(); o.frequency.value = 1400;
    g.gain.setValueAtTime(0.06, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05); o.connect(g).connect(master); o.start(t); o.stop(t + 0.06);
  } else if (kind === 'ding') {
    [880, 1320].forEach((f, i) => { const o = ctx.createOscillator(); const g = ctx.createGain(); o.frequency.value = f; const s = t + i * 0.12;
      g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(0.08, s + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, s + 0.6);
      o.connect(g).connect(master); o.start(s); o.stop(s + 0.65); });
  } else if (kind === 'horn') {
    [370, 466].forEach((f) => { const o = ctx.createOscillator(); const g = ctx.createGain(); const lp = ctx.createBiquadFilter();
      o.type = 'sawtooth'; o.frequency.value = f; lp.type = 'lowpass'; lp.frequency.value = 1400;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.25, t + 0.03); g.gain.setValueAtTime(0.25, t + 0.18); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
      o.connect(lp).connect(g).connect(master); o.start(t); o.stop(t + 0.55); });
  }
}

// Dev-only inspection hook (stripped from production builds).
if (import.meta.env?.DEV && typeof window !== 'undefined') {
  window.__sound = () => ({ state: ctx?.state, enabled, active, master: master?.gain.value, layers: Object.fromEntries(Object.entries(layers).map(([k, g]) => [k, +g.gain.value.toFixed(2)])) });
}
