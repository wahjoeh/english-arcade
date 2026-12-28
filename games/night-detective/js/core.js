'use strict';
/* ============================================================
   CORE: helpers, save data, sound effects, noir jazz music, voice
   ============================================================ */

const $ = (id) => document.getElementById(id);
const TAU = Math.PI * 2;
const rand = (n) => Math.floor(Math.random() * n);
const pick = (arr) => arr[rand(arr.length)];
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
function el(tag, cls, html) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html != null) e.innerHTML = html;
  return e;
}
function makeCanvas(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; }
function stripTags(s) { return String(s).replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&[a-z]+;/g, ''); }
function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
// "a red", "an orange": the article for the word that follows
function an(word) { return (/^[aeiou]/i.test(word) ? 'an ' : 'a ') + word; }
const REDUCED = !!(typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
function fmtTime(s) { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
function hashN(x, y, k = 0) {
  let h = (x * 374761393 + y * 668265263 + k * 2147483647) | 0;
  h = (h ^ (h >>> 13)) * 1274126177 | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}
function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  if (amt >= 0) { r += (255 - r) * amt; g += (255 - g) * amt; b += (255 - b) * amt; }
  else { r *= 1 + amt; g *= 1 + amt; b *= 1 + amt; }
  return '#' + ((1 << 24) | (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(b)).toString(16).slice(1);
}
function rgba(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}
function rr(c, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
const IS_TOUCH = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;

/* ---------- save data ---------- */
const SAVE_KEY = 'night-detective-v1';
const Save = {
  data: {
    stars: {},             // caseId -> 0..3
    best: {},              // caseId -> best score
    topics: {},            // topicId -> { ok, total }
    settings: { sound: true, music: true, voice: true, translate: false },
    name: '',
    missed: {},            // practice list: key -> { k, s (correct in a row), at, ... }
  },
  load() {
    try {
      const d = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
      if (d) {
        Object.assign(this.data, d);
        for (const k of ['stars', 'best', 'topics', 'missed']) if (!this.data[k] || typeof this.data[k] !== 'object') this.data[k] = {};
        if (typeof this.data.name !== 'string') this.data.name = '';
        this.data.settings = Object.assign({ sound: true, music: true, voice: true, translate: false }, d.settings || {});
      }
    } catch (e) { /* ignore */ }
  },
  save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(this.data)); } catch (e) { /* ignore */ } },
  answer(topic, ok) {
    if (!topic) return;
    const t = this.data.topics[topic] || (this.data.topics[topic] = { ok: 0, total: 0 });
    t.total++; if (ok) t.ok++;
    this.save();
  },
  stars(id) { return this.data.stars[id] || 0; },
};
Save.load();

/* ---------- sound effects ---------- */
const Sound = {
  ctx: null, master: null, sfx: null, music: null, noiseBuf: null, rainGain: null,
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended' && !document.hidden) this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.9;
    const comp = this.ctx.createDynamicsCompressor();
    comp.threshold.value = -18; comp.ratio.value = 4;
    this.master.connect(comp); comp.connect(this.ctx.destination);
    this.sfx = this.ctx.createGain(); this.sfx.connect(this.master);
    this.music = this.ctx.createGain(); this.music.connect(this.master);
    this.applySettings();
    const len = this.ctx.sampleRate * 2;
    this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = this.noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    this.startRain();
  },
  applySettings() {
    if (!Save.data.settings.voice) Voice.stop();
    if (!this.ctx) return;
    const s = Save.data.settings;
    this.sfx.gain.value = s.sound ? 1 : 0;
    this.music.gain.value = s.music ? 0.55 : 0;
    if (this.rainGain) this.rainGain.gain.value = s.sound ? this.rainLevel : 0;
  },
  get t() { return this.ctx ? this.ctx.currentTime : 0; },
  tone(freq, dur, type = 'sine', vol = 0.08, when = 0, slideTo = 0, out) {
    if (!this.ctx) return;
    const t = this.t + when;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(out || this.sfx);
    o.start(t); o.stop(t + dur + 0.05);
  },
  noise(dur, ftype = 'bandpass', freq = 1000, vol = 0.1, when = 0, q = 1, attack = 0.004, out) {
    if (!this.ctx) return;
    const t = this.t + when;
    const s = this.ctx.createBufferSource(); s.buffer = this.noiseBuf;
    s.playbackRate.value = 0.7 + Math.random() * 0.6;
    const f = this.ctx.createBiquadFilter(); f.type = ftype; f.frequency.value = freq; f.Q.value = q;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(out || this.sfx);
    s.start(t, Math.random() * 1.5); s.stop(t + dur + 0.05);
  },
  rainLevel: 0.05,
  startRain() {
    const s = this.ctx.createBufferSource(); s.buffer = this.noiseBuf; s.loop = true;
    const f = this.ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1400;
    const f2 = this.ctx.createBiquadFilter(); f2.type = 'highpass'; f2.frequency.value = 300;
    this.rainGain = this.ctx.createGain(); this.rainGain.gain.value = 0;
    s.connect(f); f.connect(f2); f2.connect(this.rainGain); this.rainGain.connect(this.master);
    s.start();
    this.rainFilter = f;
  },
  setRain(outside) {
    if (!this.ctx) return;
    this.rainLevel = outside ? 0.16 : 0.035;
    if (this.rainFilter) this.rainFilter.frequency.setTargetAtTime(outside ? 4200 : 1100, this.t, 0.5);
    if (this.rainGain) this.rainGain.gain.setTargetAtTime(Save.data.settings.sound ? this.rainLevel : 0, this.t, 0.6);
  },
  click() { this.tone(900, 0.05, 'square', 0.025); },
  hover() { this.tone(1400, 0.03, 'sine', 0.015); },
  step(alt) { this.noise(0.05, 'bandpass', alt ? 2200 : 1800, 0.035, 0, 3); },
  ok() { [659, 880, 1319].forEach((f, i) => this.tone(f, 0.28, 'triangle', 0.07, i * 0.07)); },
  bad() { this.tone(220, 0.22, 'sawtooth', 0.05); this.tone(160, 0.32, 'sawtooth', 0.05, 0.12); },
  clue() {
    for (let i = 0; i < 5; i++) this.noise(0.03, 'highpass', 3000, 0.06, i * 0.055, 1);
    this.tone(1760, 0.6, 'sine', 0.06, 0.32); this.tone(2637, 0.5, 'sine', 0.03, 0.34);
  },
  type() { this.noise(0.02, 'highpass', 2600 + Math.random() * 800, 0.025, 0, 1); },
  beep() { this.tone(1200, 0.08, 'square', 0.03); },
  unlock() { this.tone(600, 0.08, 'square', 0.04); this.tone(900, 0.1, 'square', 0.04, 0.09); this.noise(0.25, 'lowpass', 600, 0.15, 0.2); },
  denied() { this.tone(180, 0.35, 'square', 0.04); },
  shutter() { this.noise(0.04, 'highpass', 2000, 0.15); this.noise(0.06, 'highpass', 1500, 0.12, 0.08); },
  page() { this.noise(0.22, 'bandpass', 2400, 0.06, 0, 0.6, 0.06); },
  uv(on) { this.tone(on ? 300 : 500, 0.15, 'sine', 0.04, 0, on ? 700 : 200); },
  thunder(near) {
    this.noise(near ? 2.6 : 3.6, 'lowpass', near ? 260 : 140, near ? 0.6 : 0.3, 0, 0.5, near ? 0.01 : 0.4);
    this.noise(1.2, 'lowpass', 900, near ? 0.25 : 0.08, 0, 0.7, 0.005);
  },
  powerDown() { this.tone(260, 1.1, 'sawtooth', 0.05, 0, 40); this.noise(0.4, 'lowpass', 400, 0.3); },
  powerUp() { this.tone(80, 0.9, 'sawtooth', 0.04, 0, 400); this.tone(1200, 0.12, 'sine', 0.05, 0.85); },
  alarm() { for (let i = 0; i < 4; i++) { this.tone(880, 0.22, 'square', 0.035, i * 0.5, 660); } },
  sting(win) {
    const notes = win ? [62, 66, 69, 74, 78] : [62, 61, 58, 55];
    notes.forEach((m, i) => this.tone(440 * Math.pow(2, (m - 69) / 12), win ? 0.6 : 0.8, 'triangle', 0.07, i * (win ? 0.11 : 0.22)));
  },
  stamp() { this.noise(0.18, 'lowpass', 300, 0.5, 0, 0.8, 0.002); this.tone(90, 0.2, 'sine', 0.2); },
};

/* ---------- procedural noir jazz ---------- */
const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
const Music = {
  playing: false, nextTime: 0, step: 0, bar: 0, timer: null, mood: 'calm',
  bpm: 84,
  // [bass root midi, piano voicing]
  chords: [
    [38, [65, 69, 72, 76]],        // Dm9
    [43, [58, 62, 65, 69]],        // Gm9
    [40, [62, 67, 70, 74]],        // Em7b5
    [45, [61, 67, 70, 73]],        // A7b9
    [38, [65, 69, 72, 76]],        // Dm9
    [46, [57, 62, 65, 69]],        // Bbmaj7
    [43, [58, 62, 65, 70]],        // Gm7
    [45, [61, 64, 67, 70]],        // A7
  ],
  start() {
    if (!Sound.ctx || this.playing) return;
    this.playing = true;
    this.nextTime = Sound.t + 0.1; this.step = 0; this.bar = 0;
    this.timer = setInterval(() => this.schedule(), 25);
  },
  stop() { this.playing = false; clearInterval(this.timer); },
  setMood(m) { this.mood = m; },
  schedule() {
    if (!this.playing) return;
    const beat = 60 / this.bpm;
    while (this.nextTime < Sound.t + 0.12) {
      // 8 eighth-steps per bar, swung
      const s = this.step % 8;
      const swing = s % 2 === 1 ? beat * 0.16 : 0;
      this.play(s, this.nextTime + swing);
      this.nextTime += beat / 2;
      this.step++;
      if (this.step % 8 === 0) this.bar++;
    }
  },
  play(s, t) {
    const out = Sound.music, ctx = Sound.ctx;
    const [root, voicing] = this.chords[this.bar % this.chords.length];
    const nextRoot = this.chords[(this.bar + 1) % this.chords.length][0];
    const tense = this.mood === 'tense';
    // walking bass on quarters
    if (s % 2 === 0) {
      const q = s / 2;
      const third = (voicing[0] - root) % 12 === 3 || (voicing[0] - root) % 12 === 8 ? 3 : 4;
      const line = [root, root + (q === 1 ? (Math.random() < 0.5 ? third : 7) : 0), root + 7, nextRoot + (Math.random() < 0.5 ? -1 : 1)];
      let m = line[q];
      if (q === 1) m = root + (Math.random() < 0.5 ? 3 : 5);
      if (q === 2) m = root + 7;
      this.bass(mtof(m), t, out);
    }
    // ride cymbal: 1, 2, 2&, 3, 4, 4&
    if (s === 0 || s === 2 || s === 3 || s === 4 || s === 6 || s === 7) {
      Sound.noise(s % 2 ? 0.12 : 0.22, 'highpass', 7000, s % 2 ? 0.012 : 0.02, t - Sound.t, 0.7, 0.002, out);
    }
    // brush on 2 and 4
    if (s === 2 || s === 6) Sound.noise(0.18, 'bandpass', 2500, tense ? 0.03 : 0.018, t - Sound.t, 0.5, 0.03, out);
    // tense: low heartbeat kick
    if (tense && (s === 0 || s === 1)) Sound.tone(55, 0.25, 'sine', 0.12, t - Sound.t, 40, out);
    // piano comping (Charleston-ish), sparse
    if ((s === 0 && this.bar % 2 === 0) || (s === 3 && Math.random() < 0.65) || (s === 7 && Math.random() < 0.3)) {
      this.chord(voicing, t, s === 0 ? 1.6 : 0.6, out);
    }
    // occasional melody note
    if (!tense && s === 5 && Math.random() < 0.35) {
      const n = pick(voicing) + 12;
      this.keys(mtof(n), t, 0.9, 0.03, out);
    }
    void ctx;
  },
  bass(f, t, out) {
    const ctx = Sound.ctx;
    const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), lp = ctx.createBiquadFilter();
    o.type = 'triangle'; o2.type = 'sine'; o.frequency.value = f; o2.frequency.value = f;
    lp.type = 'lowpass'; lp.frequency.value = 700;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
    o.connect(lp); o2.connect(lp); lp.connect(g); g.connect(out);
    o.start(t); o2.start(t); o.stop(t + 0.6); o2.stop(t + 0.6);
  },
  keys(f, t, dur, vol, out) {
    const ctx = Sound.ctx;
    const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), lp = ctx.createBiquadFilter();
    o.type = 'sine'; o2.type = 'triangle'; o.frequency.value = f; o2.frequency.value = f * 1.003;
    lp.type = 'lowpass'; lp.frequency.value = this.mood === 'tense' ? 900 : 2200;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(lp); o2.connect(lp); lp.connect(g); g.connect(out);
    o.start(t); o2.start(t); o.stop(t + dur + 0.05); o2.stop(t + dur + 0.05);
  },
  chord(v, t, dur, out) { v.forEach((m, i) => this.keys(mtof(m), t + i * 0.012, dur, 0.022, out)); },
};

/* ---------- voice (text to speech) ---------- */
const Voice = {
  voice: null,
  ok: 'speechSynthesis' in window,
  pickVoice() {
    if (!this.ok) return;
    const vs = speechSynthesis.getVoices();
    const pref = ['Google US English', 'Microsoft Aria', 'Microsoft Jenny', 'Samantha', 'Google UK English Female', 'Microsoft Zira'];
    for (const p of pref) { const v = vs.find((x) => x.name.includes(p)); if (v) { this.voice = v; return; } }
    this.voice = vs.find((v) => /^en[-_]US/i.test(v.lang)) || vs.find((v) => /^en/i.test(v.lang)) || null;
  },
  // an English male system voice, if the device has one
  male() { return speechSynthesis.getVoices().find((x) => /^en/i.test(x.lang) && /(male|ryan|george|david|guy|mark|daniel|thomas|james|alex|fred)/i.test(x.name) && !/female/i.test(x.name)) || null; },
  speak(text, opts = {}) {
    if (!opts.force && !Save.data.settings.voice) return;
    // pre-generated Kokoro clips first (opts.gender: speaker's voice, default female); browser voice for lines without clips
    if (window.KVoice) {
      if (this.ok) try { speechSynthesis.cancel(); } catch (e) { /* ignore */ }
      if (KVoice.play(text, { gender: opts.gender === 'm' ? 'm' : 'f', rate: opts.rate || 0.92, onend: opts.onend })) return;
    }
    if (!this.ok) return;
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(stripTags(text).replace(/_{2,}/g, 'blank'));
      if (!this.voice) this.pickVoice();
      const v = (opts.gender === 'm' && this.male()) || this.voice;
      if (v) u.voice = v;
      u.lang = (v && v.lang) || 'en-US';
      u.rate = opts.rate || 0.92;
      u.pitch = opts.pitch || (opts.gender === 'm' && v === this.voice ? 0.8 : 1);
      if (opts.onend) u.onend = opts.onend;
      speechSynthesis.speak(u);
    } catch (e) { /* ignore */ }
  },
  stop() {
    if (window.KVoice) KVoice.stop();
    if (this.ok) try { speechSynthesis.cancel(); } catch (e) { /* ignore */ }
  },
  // can this line be heard (clip or browser voice)?
  canSpeak(text) { return this.ok || !!(window.KVoice && KVoice.has(text, 'f')); },
};
if (Voice.ok) { Voice.pickVoice(); speechSynthesis.onvoiceschanged = () => Voice.pickVoice(); }

// no music, rain or voice while the game is in a background tab
if (typeof document !== 'undefined' && document.addEventListener) {
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { Voice.stop(); if (Sound.ctx) Sound.ctx.suspend(); } else if (Sound.ctx) Sound.ctx.resume();
  });
}
