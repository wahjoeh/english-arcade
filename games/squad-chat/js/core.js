'use strict';
/* ============================================================
   SQUAD CHAT · CORE
   helpers, save data, procedural sound + lo-fi music,
   text-to-speech voices, rich text (pictures live in art.js)
   ============================================================ */
const EPISODES = [];
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const rand = (n) => Math.floor(Math.random() * n);
const pick = (a) => a[rand(a.length)];
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/* AUTO = self-test mode used by the developer smoke test (never on for players) */
const AUTO = { on: false };
const wait = (ms) => new Promise((r) => setTimeout(r, AUTO.on ? 0 : ms));
const strHash = (s) => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(36); };
const words = (t) => String(t).trim().split(/\s+/).filter(Boolean);
function clock(d = new Date()) { return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); }
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
function longDate(d = new Date()) { return DAYS[d.getDay()] + ', ' + d.getDate() + ' ' + MONTHS[d.getMonth()]; }

/* ---------- save ---------- */
const SAVE_KEY = 'squad-chat-v1';
const DEFAULT_SETTINGS = { sound: true, music: true, voice: true, tr: false, relaxed: false };
function freshData(settings) {
  return {
    name: '', look: 0, xp: 0, stars: {}, best: {}, words: {}, badges: {}, meters: {}, stories: {}, storyRead: {},
    hotBest: 0, played: 0, typedPerfect: 0, settings: Object.assign({}, DEFAULT_SETTINGS, settings || {}), unlockAll: false,
    /* seen: mechanics explained once · miss: mistakes to practise {key: {ok, n, at}} · mastered: count · run: unfinished episode · guide: intro shown */
    seen: {}, miss: {}, mastered: 0, run: null, guide: false,
  };
}
const Save = {
  data: freshData(),
  load() {
    try {
      const d = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
      if (!d || typeof d !== 'object') return;
      const base = freshData(d.settings);
      // a broken or half-written field falls back to its default instead of crashing a screen
      Object.keys(base).forEach((k) => {
        if (k === 'settings' || k === 'run') return;
        const want = base[k], got = d[k];
        if (got == null || typeof got !== typeof want || Array.isArray(got)) d[k] = want;
        if (typeof d[k] === 'number' && !isFinite(d[k])) d[k] = want;
      });
      d.settings = base.settings;
      if (!d.run || typeof d.run !== 'object') d.run = null;
      if (d.played > 0) d.guide = true;
      this.data = d;
    } catch (e) { /* ignore broken saves */ }
  },
  save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(this.data)); } catch (e) { /* ignore */ } },
};

/* ---------- sound (procedural WebAudio, no files) ---------- */
const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
const Sound = {
  ctx: null, master: null, music: null, noise: null,
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain(); this.master.gain.value = 0.5;
    const comp = this.ctx.createDynamicsCompressor();
    this.master.connect(comp); comp.connect(this.ctx.destination);
    this.music = this.ctx.createGain(); this.music.gain.value = 0.13; this.music.connect(this.master);
    const len = this.ctx.sampleRate;
    this.noise = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = this.noise.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  },
  get on() { return !!this.ctx && Save.data.settings.sound; },
  tone(f, dur, { type = 'sine', vol = 0.3, when = 0, slide = 0, out = null, attack = 0.005 } = {}) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + when;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, f * slide), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(out || this.master); o.start(t); o.stop(t + dur + 0.05);
  },
  hiss(dur, { vol = 0.2, when = 0, freq = 3000, q = 1, type = 'bandpass', out = null } = {}) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + when;
    const s = this.ctx.createBufferSource(); s.buffer = this.noise;
    const f = this.ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = this.ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(out || this.master); s.start(t); s.stop(t + dur + 0.05);
  },
  play(name) {
    if (!this.on) return;
    const T = this.tone.bind(this), H = this.hiss.bind(this);
    switch (name) {
      case 'click': T(1200, 0.03, { type: 'triangle', vol: 0.06 }); break;
      case 'key': H(0.03, { vol: 0.08, freq: 3000 + rand(1800), q: 4 }); break;
      case 'in': T(880, 0.08, { vol: 0.16 }); T(1320, 0.12, { vol: 0.13, when: 0.07 }); break; // message received
      case 'out': H(0.18, { vol: 0.12, freq: 1800, q: 0.8 }); T(600, 0.14, { vol: 0.1, slide: 2 }); break; // message sent
      case 'notif': [[84, 0], [88, 0.09], [91, 0.18]].forEach(([m, w]) => T(mtof(m), 0.18, { type: 'sine', vol: 0.13, when: w })); break;
      case 'typing': T(1500, 0.02, { type: 'square', vol: 0.025 }); break;
      case 'good': T(660, 0.1, { type: 'triangle', vol: 0.2 }); T(990, 0.2, { type: 'triangle', vol: 0.18, when: 0.08 }); break;
      case 'ok': T(587, 0.12, { type: 'triangle', vol: 0.16 }); T(698, 0.16, { type: 'triangle', vol: 0.12, when: 0.08 }); break;
      case 'bad': T(300, 0.16, { type: 'sawtooth', vol: 0.08, slide: 0.6 }); T(200, 0.22, { type: 'square', vol: 0.05, when: 0.08 }); break;
      case 'heart': [76, 81, 85].forEach((m, i) => T(mtof(m), 0.16, { vol: 0.14, when: i * 0.06 })); break;
      case 'heartdown': [72, 67].forEach((m, i) => T(mtof(m), 0.2, { type: 'triangle', vol: 0.12, when: i * 0.1 })); break;
      case 'swipeR': H(0.22, { vol: 0.16, freq: 2400, q: 0.7 }); T(700, 0.15, { vol: 0.08, slide: 1.6 }); break;
      case 'swipeL': H(0.22, { vol: 0.16, freq: 1200, q: 0.7 }); T(500, 0.15, { vol: 0.08, slide: 0.6 }); break;
      case 'combo': [79, 83, 86, 91].forEach((m, i) => T(mtof(m), 0.12, { type: 'square', vol: 0.06, when: i * 0.05 })); break;
      case 'tick': T(1800, 0.02, { type: 'square', vol: 0.035 }); break;
      case 'star': T(mtof(84), 0.18, { type: 'triangle', vol: 0.16 }); T(mtof(91), 0.3, { type: 'sine', vol: 0.12, when: 0.06 }); break;
      case 'vn': T(1046, 0.06, { vol: 0.12 }); T(1318, 0.08, { vol: 0.1, when: 0.06 }); break;
      case 'unlock': H(0.12, { vol: 0.1, freq: 4000, q: 1 }); T(523, 0.12, { type: 'triangle', vol: 0.14, when: 0.05 }); T(1046, 0.2, { type: 'triangle', vol: 0.14, when: 0.12 }); break;
      case 'level': [523, 659, 784, 1047, 1319].forEach((f, i) => T(f, 0.32, { type: 'triangle', vol: 0.16, when: i * 0.08 })); break;
      case 'fanfare': [[60, 0], [64, 0.12], [67, 0.24], [72, 0.36], [67, 0.6], [72, 0.72], [76, 0.84]].forEach(([m, w]) => { T(mtof(m + 5), 0.42, { type: 'triangle', vol: 0.18, when: w }); T(mtof(m - 7), 0.5, { vol: 0.11, when: w }); }); break;
      case 'sad': [[67, 0], [66, 0.28], [65, 0.56], [64, 0.84]].forEach(([m, w]) => T(mtof(m - 12), 0.4, { type: 'sawtooth', vol: 0.05, when: w })); break;
      case 'ring': for (let k = 0; k < 8; k++) T(k % 2 ? 1250 : 1560, 0.05, { type: 'square', vol: 0.04, when: k * 0.05 }); break;
      default: break;
    }
  },
};

/* ---------- lo-fi music: dusty chords, lazy beat ---------- */
const Music = {
  timer: null, step: 0, next: 0, mood: 'chill',
  start(mood) {
    if (mood) this.mood = mood;
    if (!Sound.ctx || !Save.data.settings.music || !Save.data.settings.sound) return;
    if (this.timer) return;
    this.next = Sound.ctx.currentTime + 0.1; this.step = 0;
    this.timer = setInterval(() => this.tick(), 60);
  },
  stop() { clearInterval(this.timer); this.timer = null; },
  setMood(m) { this.mood = m; },
  tick() {
    const ctx = Sound.ctx; if (!ctx) return;
    const bpm = this.mood === 'hype' ? 104 : 80;
    const spb = 60 / bpm / 2;
    while (this.next < ctx.currentTime + 0.25) {
      const swing = this.step % 2 ? spb * 0.18 : 0;
      this.note(this.step, this.next - ctx.currentTime + swing); this.step++; this.next += spb;
    }
  },
  note(s, when) {
    const out = Sound.music;
    const prog = this.mood === 'hype'
      ? [[45, [64, 67, 72, 76]], [41, [65, 69, 72, 76]], [43, [62, 67, 71, 74]], [40, [64, 67, 71, 74]]]
      : [[41, [64, 69, 72, 76]], [43, [62, 65, 71, 74]], [40, [62, 67, 71, 74]], [45, [64, 67, 72, 76]]];
    const bar = Math.floor(s / 8) % prog.length, b = s % 8;
    const [root, ch] = prog[bar];
    if (b === 0 || (b === 5 && this.mood === 'hype')) Sound.tone(60, 0.22, { vol: 0.45, slide: 0.45, when, out });
    if (b === 4) Sound.hiss(0.12, { vol: 0.1, freq: 1700, q: 0.7, when, out });
    if (b % 2 === 1 || this.mood === 'hype') Sound.hiss(0.04, { vol: 0.04, freq: 8500, type: 'highpass', when, out });
    if (b === 0 || b === 3) Sound.tone(mtof(root), 0.5, { type: 'triangle', vol: 0.32, when, out });
    if (b === 0) ch.forEach((n, i) => Sound.tone(mtof(n), 1.5, { type: 'sine', vol: 0.045, when: when + i * 0.04, out, attack: 0.08 }));
    if ((b === 2 || b === 6) && Math.random() < 0.5) Sound.tone(mtof(pick(ch) + 12), 0.35, { type: 'sine', vol: 0.04, when, out });
    if (Math.random() < 0.08) Sound.hiss(0.02, { vol: 0.03, freq: 6000, q: 6, when, out }); // vinyl crackle
  },
};

/* ---------- voice (text-to-speech, graceful fallback) ---------- */
const Voice = {
  voices: [],
  load() { if ('speechSynthesis' in window) this.voices = speechSynthesis.getVoices().filter((v) => /^en/i.test(v.lang)); },
  find(gender) {
    if (!this.voices.length) this.load();
    const vs = this.voices;
    const fem = /female|libby|sonia|hazel|zira|aria|jenny|samantha|susan|natasha|google uk english female|google us english/i;
    const mal = /male|ryan|george|david|guy|mark|daniel|thomas|google uk english male/i;
    const want = gender === 'm' ? mal : fem;
    return vs.find((v) => want.test(v.name) && !(gender === 'm' && /female/i.test(v.name)))
      || vs.find((v) => /en-GB/i.test(v.lang)) || vs[0] || null;
  },
  get ok() { return ('speechSynthesis' in window || !!window.KVoice) && !!Save.data.settings.voice; },
  // onend of the Kokoro clip still playing: fired on stop / next line, as speechSynthesis.cancel() does
  _kend: null,
  _endClip() { const f = this._kend; this._kend = null; if (window.KVoice) KVoice.stop(); if (f) f(); },
  say(text, { rate = 0.95, gender = 'f', pitch = 1, onend = null } = {}) {
    if (!this.ok || AUTO.on) { if (onend) onend(); return false; }
    this._endClip();
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    const clean = Rich.plain(text).replace(/<[^>]+>/g, '').replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '');
    let fired = false;
    const end = () => { if (fired) return; fired = true; if (this._kend === end) this._kend = null; if (onend) onend(); };
    if (window.KVoice && KVoice.play(clean, { gender, rate, onend: end })) { this._kend = end; return true; }
    if (!('speechSynthesis' in window)) { if (onend) onend(); return false; }
    const u = new SpeechSynthesisUtterance(clean);
    const v = this.find(gender);
    if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'en-GB';
    u.rate = rate; u.pitch = pitch;
    if (onend) { u.onend = onend; u.onerror = onend; }
    speechSynthesis.speak(u);
    return true;
  },
  stop() { this._endClip(); if ('speechSynthesis' in window) speechSynthesis.cancel(); },
};
if (typeof window !== 'undefined' && 'speechSynthesis' in window) { Voice.load(); speechSynthesis.onvoiceschanged = () => Voice.load(); }

/* ---------- colour helper ---------- */
function shadeHex(hex, amt) {
  let n = parseInt(hex.slice(1).length === 3 ? hex.slice(1).replace(/./g, '$&$&') : hex.slice(1), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  if (amt >= 0) { r += (255 - r) * amt; g += (255 - g) * amt; b += (255 - b) * amt; } else { r *= 1 + amt; g *= 1 + amt; b *= 1 + amt; }
  return '#' + ((1 << 24) | (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(b)).toString(16).slice(1);
}

/* ---------- rich text: [[word]] or [[shown|key]] tappable vocab ---------- */
const Rich = {
  ep: null,
  vocabFor(key) {
    key = String(key).toLowerCase();
    if (this.ep && this.ep.vocab && this.ep.vocab[key]) return this.ep.vocab[key];
    if (typeof GLOSSARY !== 'undefined' && GLOSSARY[key]) return GLOSSARY[key];
    for (const e of EPISODES) if (e.vocab && e.vocab[key]) return e.vocab[key];
    return null;
  },
  html(text) {
    return esc(text).replace(/\[\[([^\]]+)\]\]/g, (m, inner) => {
      const [shown, key0] = inner.includes('|') ? inner.split('|') : [inner, inner];
      const key = key0.trim().toLowerCase();
      const seen = Save.data.words[key] ? ' seen' : '';
      return `<span class="vw${seen}" role="button" tabindex="0" data-vw="${esc(key)}">${shown}</span>`;
    }).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>');
  },
  plain(text) { return String(text == null ? '' : text).replace(/\[\[([^\]|]+)(\|[^\]]+)?\]\]/g, '$1').replace(/\*\*/g, ''); },
};
