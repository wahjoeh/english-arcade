'use strict';
/* ============================================================
   CORE: helpers, save data, sound, music, voice, avatars,
         rich text (tappable vocabulary)
   ============================================================ */
const RECIPES = [];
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
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const cap1 = (s) => String(s).charAt(0).toUpperCase() + String(s).slice(1);
const fmtNum = (n) => (n >= 1e6 ? (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M' : n >= 1e3 ? (n / 1e3).toFixed(1).replace(/\.0$/, '') + 'K' : String(Math.round(n)));

/* ---------- save ---------- */
const SAVE_KEY = 'recipe-rush-v1';
const DEFAULT_SETTINGS = { sound: true, music: true, voice: true, tr: false, relaxed: false };
function freshData(settings) {
  return { name: '', look: 0, xp: 0, stars: {}, best: {}, done: {}, words: {}, badges: {}, endlessBest: 0, posts: 0, likes: 0, views: 0, misses: [], mastered: 0, guided: false, settings: Object.assign({}, DEFAULT_SETTINGS, settings || {}), unlockAll: false };
}
const Save = {
  data: freshData(),
  load() {
    try {
      const d = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
      if (d && typeof d === 'object') {
        Object.assign(this.data, d);
        this.data.settings = Object.assign({}, DEFAULT_SETTINGS, d.settings || {});
        ['stars', 'best', 'done', 'words', 'badges'].forEach((k) => { if (!this.data[k] || typeof this.data[k] !== 'object') this.data[k] = {}; });
        if (!Array.isArray(this.data.misses)) this.data.misses = [];
        this.data.name = String(this.data.name || '');
      }
    } catch (e) { /* ignore */ }
  },
  save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(this.data)); } catch (e) { /* ignore */ } },
};

/* ---------- sound (procedural, no files) ---------- */
const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
const Sound = {
  ctx: null, master: null, music: null,
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain(); this.master.gain.value = 0.55;
    const comp = this.ctx.createDynamicsCompressor();
    this.master.connect(comp); comp.connect(this.ctx.destination);
    this.music = this.ctx.createGain(); this.music.gain.value = 0.13; this.music.connect(this.master);
    const len = this.ctx.sampleRate;
    this.noise = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = this.noise.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  },
  get on() { return this.ctx && Save.data.settings.sound; },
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
  hiss(dur, { vol = 0.2, when = 0, freq = 3000, q = 1, type = 'bandpass', out = null, sweep = 0 } = {}) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + when;
    const s = this.ctx.createBufferSource(); s.buffer = this.noise; s.loop = true;
    const f = this.ctx.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
    if (sweep) f.frequency.exponentialRampToValueAtTime(Math.max(40, freq * sweep), t + dur);
    const g = this.ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(out || this.master); s.start(t); s.stop(t + dur + 0.05);
  },
  play(name, arg = 0) {
    if (!this.on) return;
    const T = this.tone.bind(this), H = this.hiss.bind(this);
    switch (name) {
      case 'click': T(900, 0.05, { type: 'triangle', vol: 0.08 }); break;
      case 'pop': T(480, 0.09, { vol: 0.22, slide: 2 }); break;
      case 'boing': T(220, 0.25, { type: 'sine', vol: 0.22, slide: 2.6 }); break;
      case 'key': H(0.03, { vol: 0.08, freq: 2600 + rand(1500), q: 3 }); break;
      case 'good': T(784, 0.1, { type: 'triangle', vol: 0.22 }); T(1175, 0.2, { type: 'triangle', vol: 0.2, when: 0.08 }); break;
      case 'ok': T(587, 0.14, { type: 'triangle', vol: 0.18 }); T(740, 0.18, { type: 'triangle', vol: 0.14, when: 0.08 }); break;
      case 'bad': T(260, 0.18, { type: 'square', vol: 0.07, slide: 0.6 }); T(180, 0.22, { type: 'square', vol: 0.05, when: 0.09 }); break;
      case 'bell': T(1568, 0.9, { vol: 0.2 }); T(2093, 0.7, { vol: 0.1, when: 0.01 }); T(3136, 0.4, { vol: 0.05 }); break;
      case 'ding': T(1319, 0.5, { vol: 0.2 }); T(1760, 0.6, { vol: 0.16, when: 0.12 }); break;
      case 'sizzle': H(0.9, { vol: 0.16, freq: 6000, q: 0.5, type: 'highpass' }); for (let i = 0; i < 10; i++) H(0.02, { vol: 0.12, freq: 4000 + rand(3000), q: 5, when: Math.random() * 0.8 }); break;
      case 'chop': for (let i = 0; i < 3; i++) { H(0.05, { vol: 0.35, freq: 1800, q: 1.4, when: i * 0.13 }); T(160, 0.05, { vol: 0.25, when: i * 0.13 }); } break;
      case 'pour': H(0.8, { vol: 0.18, freq: 500, q: 2, sweep: 3 }); break;
      case 'stir': for (let i = 0; i < 4; i++) T(1500 + i * 120, 0.05, { type: 'triangle', vol: 0.06, when: i * 0.12 }); H(0.5, { vol: 0.06, freq: 900, q: 1 }); break;
      case 'tap': T(1200, 0.04, { type: 'square', vol: 0.05 }); T(1600, 0.05, { type: 'square', vol: 0.04, when: 0.06 }); break;
      case 'squish': T(300, 0.15, { vol: 0.2, slide: 0.5 }); H(0.15, { vol: 0.1, freq: 700 }); break;
      case 'combo': { const n = Math.min(arg, 10); [0, 4, 7, 12].forEach((s, i) => T(mtof(67 + n + s), 0.14, { type: 'square', vol: 0.06, when: i * 0.05 })); break; }
      case 'burnt': T(90, 0.6, { type: 'sawtooth', vol: 0.12, slide: 0.6 }); H(1.2, { vol: 0.25, freq: 400, q: 0.6, type: 'lowpass' }); T(523, 0.18, { type: 'square', vol: 0.05, when: 0.2 }); T(392, 0.3, { type: 'square', vol: 0.05, when: 0.4 }); break;
      case 'alarm': for (let i = 0; i < 3; i++) T(i % 2 ? 880 : 1100, 0.1, { type: 'square', vol: 0.05, when: i * 0.12 }); break;
      case 'snap': H(0.06, { vol: 0.4, freq: 3000, q: 0.7 }); T(1800, 0.04, { type: 'square', vol: 0.06, when: 0.05 }); H(0.12, { vol: 0.2, freq: 1500, q: 0.7, when: 0.08 }); break;
      case 'heart': T(1046, 0.08, { vol: 0.12, slide: 1.5 }); break;
      case 'cash': T(1568, 0.08, { type: 'square', vol: 0.06 }); T(2093, 0.3, { type: 'triangle', vol: 0.12, when: 0.08 }); H(0.2, { vol: 0.1, freq: 6000, when: 0.02, type: 'highpass' }); break;
      case 'whoosh': H(0.45, { vol: 0.22, freq: 600, q: 0.7, sweep: 5 }); break;
      case 'tick': T(1800, 0.02, { type: 'square', vol: 0.035 }); break;
      case 'level': [523, 659, 784, 1047, 1319].forEach((f, i) => T(f, 0.35, { type: 'triangle', vol: 0.18, when: i * 0.08 })); break;
      case 'fanfare': [[60, 0], [64, 0.12], [67, 0.24], [72, 0.36], [67, 0.6], [72, 0.72], [76, 0.84]].forEach(([m, w]) => { T(mtof(m + 7), 0.45, { type: 'triangle', vol: 0.2, when: w }); T(mtof(m - 5), 0.5, { type: 'sine', vol: 0.12, when: w }); }); break;
      case 'station': [[72, 0], [76, 0.09], [79, 0.18], [84, 0.27]].forEach(([m, w]) => T(mtof(m), 0.22, { type: 'square', vol: 0.06, when: w })); break;
      case 'lightsoff': T(400, 0.5, { type: 'sawtooth', vol: 0.06, slide: 0.2 }); H(0.1, { vol: 0.3, freq: 2000 }); break;
      case 'sad': [[64, 0], [62, 0.25], [57, 0.5]].forEach(([m, w]) => T(mtof(m), 0.45, { type: 'triangle', vol: 0.16, when: w })); break;
      default: break;
    }
  },
};

/* ---------- music: bouncy kitchen groove / rush-hour funk ---------- */
const Music = {
  timer: null, step: 0, next: 0, mood: 'calm',
  start(mood) {
    if (mood) this.mood = mood;
    if (!Sound.ctx || !Save.data.settings.music) return;
    if (this.timer) return;
    this.next = Sound.ctx.currentTime + 0.1; this.step = 0;
    this.timer = setInterval(() => this.tick(), 50);
  },
  stop() { clearInterval(this.timer); this.timer = null; },
  setMood(m) { this.mood = m; },
  tick() {
    const ctx = Sound.ctx; if (!ctx) return;
    const bpm = this.mood === 'rush' ? 132 : this.mood === 'dark' ? 84 : 104;
    const spb = 60 / bpm / 2;
    while (this.next < ctx.currentTime + 0.2) { this.note(this.step, this.next - ctx.currentTime); this.step++; this.next += spb; }
  },
  note(s, when) {
    const out = Sound.music, m = this.mood;
    const prog = m === 'dark'
      ? [[45, [57, 60, 64]], [41, [57, 60, 65]], [43, [55, 59, 62]], [40, [56, 59, 64]]]
      : [[48, [64, 67, 72]], [45, [64, 69, 72]], [41, [65, 69, 72]], [43, [62, 67, 71]]];
    const bar = Math.floor(s / 8) % prog.length, b = s % 8;
    const [root, ch] = prog[bar];
    // bass: bouncy octave pattern
    if (b === 0 || b === 3 || b === 6) Sound.tone(mtof(root + (b === 3 ? 12 : 0)), 0.22, { type: 'triangle', vol: 0.5, when, out });
    // kick + clap
    if (b === 0 || b === 4) Sound.tone(110, 0.12, { vol: 0.5, slide: 0.4, when, out });
    if (b === 2 || b === 6) Sound.hiss(0.09, { vol: 0.12, freq: 1800, q: 0.8, when, out });
    if (m === 'rush' && b % 2 === 1) Sound.hiss(0.03, { vol: 0.07, freq: 9000, type: 'highpass', when, out });
    // marimba-like chords / melody
    if (m !== 'dark' && (b === 1 || b === 5)) ch.forEach((n, i) => Sound.tone(mtof(n + 12), 0.16, { type: 'sine', vol: 0.06, when: when + i * 0.015, out }));
    if (m === 'dark' && b === 0) ch.forEach((n) => Sound.tone(mtof(n), 1.2, { type: 'sine', vol: 0.05, when, out, attack: 0.2 }));
    if ((b === 3 || b === 7) && Math.random() < 0.6) Sound.tone(mtof(pick(ch) + 24), 0.12, { type: 'triangle', vol: 0.05, when, out });
  },
};

/* ---------- voice (text-to-speech) ---------- */
const Voice = {
  voices: [],
  load() { if ('speechSynthesis' in window) this.voices = speechSynthesis.getVoices().filter((v) => /^en/i.test(v.lang)); },
  find(gender) {
    if (!this.voices.length) this.load();
    const vs = this.voices;
    const fem = /female|libby|sonia|hazel|zira|aria|jenny|samantha|susan|natasha|google uk english female|google us english/i;
    const mal = /male|ryan|george|david|guy|mark|daniel|thomas|google uk english male/i;
    const want = gender === 'm' ? mal : fem;
    return vs.find((v) => want.test(v.name) && !(gender === 'm' ? /female/i.test(v.name) : false))
      || vs.find((v) => /en-GB/i.test(v.lang)) || vs[0] || null;
  },
  get ok() { return typeof window !== 'undefined' && ('speechSynthesis' in window || !!window.KVoice) && Save.data.settings.voice; },
  say(text, { rate = 0.95, gender = 'f', onend = null } = {}) {
    if (!this.ok) { if (onend) onend(); return false; }
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    // Pre-made Kokoro voice clips first; the browser voice only for lines without a clip.
    if (window.KVoice && KVoice.play(text, { gender, rate, onend })) return true;
    if (window.KVoice) KVoice.stop();
    if (!('speechSynthesis' in window)) { if (onend) onend(); return false; }
    const u = new SpeechSynthesisUtterance(Rich.plain(text).replace(/<[^>]+>/g, ''));
    const v = this.find(gender);
    if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'en-GB';
    u.rate = rate; u.pitch = gender === 'm' ? 0.9 : 1.08;
    if (onend) { u.onend = onend; u.onerror = onend; }
    speechSynthesis.speak(u);
    return true;
  },
  stop() {
    if (typeof window !== 'undefined' && window.KVoice) KVoice.stop();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) speechSynthesis.cancel();
  },
};
if (typeof window !== 'undefined' && 'speechSynthesis' in window) { Voice.load(); speechSynthesis.onvoiceschanged = () => Voice.load(); }

/* ---------- avatars (flat SVG portraits with moods) ---------- */
const SKIN = ['#f6d7b8', '#e8b98f', '#c98f62', '#a86f45', '#7a4d2c'];
function shadeHex(hex, amt) {
  let n = parseInt(hex.slice(1).length === 3 ? hex.slice(1).replace(/./g, '$&$&') : hex.slice(1), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  if (amt >= 0) { r += (255 - r) * amt; g += (255 - g) * amt; b += (255 - b) * amt; } else { r *= 1 + amt; g *= 1 + amt; b *= 1 + amt; }
  return '#' + ((1 << 24) | (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(b)).toString(16).slice(1);
}
function avatar(L, opts = {}) {
  L = Object.assign({ skin: 1, hair: 'short', hairC: '#222', top: '#4a6fa5', outfit: 'tshirt' }, L || {});
  const mood = opts.mood || 'smile';
  const sk = SKIN[clamp(L.skin, 0, 4)], skD = shadeHex(sk, -0.18);
  const hc = L.old ? '#b9b9b9' : L.hairC, hcD = shadeHex(hc, -0.25);
  const top = L.top, topD = shadeHex(top, -0.25);
  const ink = '#2b2033';
  let s = `<svg viewBox="0 0 120 120" class="avatar mood-${mood}" xmlns="http://www.w3.org/2000/svg">`;
  if (opts.bg) s += `<rect width="120" height="120" fill="${opts.bg}"/>`;
  if (L.hair === 'long') s += `<path d="M30 52 Q28 98 40 104 L80 104 Q92 98 90 52 Z" fill="${hcD}"/>`;
  if (L.hair === 'ponytail') s += `<path d="M84 44 Q102 60 92 86 Q88 70 80 60Z" fill="${hcD}"/>`;
  if (L.hair === 'hijab') s += `<path d="M26 56 Q24 30 60 22 Q96 30 94 56 L98 100 L22 100 Z" fill="${shadeHex(hc, -0.12)}"/>`;
  s += `<path d="M18 120 Q20 92 44 86 L76 86 Q100 92 102 120 Z" fill="${top}" stroke="${ink}" stroke-width="2.5"/>`;
  s += `<rect x="52" y="74" width="16" height="16" rx="4" fill="${skD}"/>`;
  if (L.outfit === 'shirt') s += `<path d="M48 86 L60 100 L72 86 L66 84 L60 92 L54 84Z" fill="${shadeHex(top, 0.3)}"/>`;
  if (L.outfit === 'apron') s += `<path d="M42 94 L78 94 L82 120 L38 120Z" fill="${L.apron || '#fff'}" stroke="${ink}" stroke-width="2"/><path d="M47 94 L44 86 M73 94 L76 86" stroke="${L.apron || '#fff'}" stroke-width="3.5"/><rect x="53" y="102" width="14" height="9" rx="2" fill="${shadeHex(L.apron || '#fff', -0.12)}"/>`;
  if (L.outfit === 'tshirt') s += `<path d="M50 86 Q60 94 70 86" fill="none" stroke="${topD}" stroke-width="3"/>`;
  if (L.outfit === 'jacket') s += `<path d="M58 88 L58 120 M62 88 L62 120" stroke="${topD}" stroke-width="2"/><rect x="66" y="98" width="12" height="6" rx="1" fill="${L.patch || '#2ec4b6'}"/>`;
  if (L.outfit === 'coat') s += `<path d="M44 86 L58 120 L18 120 Q20 92 44 86Z M76 86 L62 120 L102 120 Q100 92 76 86Z" fill="#fff" stroke="${ink}" stroke-width="2"/>`;
  // head
  s += `<ellipse cx="60" cy="54" rx="24" ry="27" fill="${sk}" stroke="${ink}" stroke-width="2.5"/>`;
  s += `<ellipse cx="36" cy="57" rx="4" ry="6" fill="${skD}"/><ellipse cx="84" cy="57" rx="4" ry="6" fill="${skD}"/>`;
  if (L.hair === 'hijab') s += `<path d="M34 50 Q36 24 60 24 Q84 24 86 50 Q86 36 60 32 Q34 36 34 50Z" fill="${hc}"/><path d="M33 52 Q30 80 44 88 L36 100 L26 70Z M87 52 Q90 80 76 88 L84 100 L94 70Z" fill="${hc}"/>`;
  const ey = 54, brow = L.hair === 'hijab' ? '#3a2a20' : hcD;
  if (mood === 'happy') {
    s += `<path d="M46 ${ey + 1} Q50 ${ey - 4} 54 ${ey + 1}" stroke="#231b16" stroke-width="2.8" fill="none" stroke-linecap="round"/><path d="M66 ${ey + 1} Q70 ${ey - 4} 74 ${ey + 1}" stroke="#231b16" stroke-width="2.8" fill="none" stroke-linecap="round"/>`;
  } else {
    const ry = mood === 'wow' ? 4.6 : 3.8;
    s += `<ellipse class="eye" cx="50" cy="${ey}" rx="3.2" ry="${ry}" fill="#231b16"/><ellipse class="eye" cx="70" cy="${ey}" rx="3.2" ry="${ry}" fill="#231b16"/>`;
    s += `<circle cx="51" cy="${ey - 1.2}" r="1.1" fill="#fff"/><circle cx="71" cy="${ey - 1.2}" r="1.1" fill="#fff"/>`;
  }
  const bl = mood === 'frown' ? [ey - 10, ey - 7] : mood === 'wow' || mood === 'happy' ? [ey - 10, ey - 13] : [ey - 8, ey - 11];
  if (mood === 'frown') s += `<path d="M44 ${bl[0]} L55 ${bl[1]}" stroke="${brow}" stroke-width="2.6" stroke-linecap="round"/><path d="M76 ${bl[0]} L65 ${bl[1]}" stroke="${brow}" stroke-width="2.6" stroke-linecap="round"/>`;
  else s += `<path d="M44 ${bl[0]} Q50 ${bl[1]} 55 ${bl[0]}" stroke="${brow}" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M65 ${bl[0]} Q70 ${bl[1]} 76 ${bl[0]}" stroke="${brow}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
  s += `<path d="M58 60 Q60 66 63 63" stroke="${skD}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  if (mood === 'frown') s += `<path d="M52 73 Q60 68 68 73" stroke="#8a3b2f" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
  else if (mood === 'neutral') s += `<path d="M53 71 L67 71" stroke="#8a3b2f" stroke-width="2.6" stroke-linecap="round"/>`;
  else if (mood === 'wow') s += `<ellipse cx="60" cy="72" rx="4" ry="5" fill="#7a2d24"/>`;
  else if (mood === 'happy') s += `<path d="M50 68 Q60 80 70 68 Z" fill="#7a2d24"/><path d="M52 69 Q60 72 68 69" stroke="#fff" stroke-width="2.4" fill="none"/>`;
  else s += `<path d="M52 70 Q60 76 68 70" stroke="#8a3b2f" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
  s += `<ellipse cx="45" cy="64" rx="4.5" ry="2.6" fill="#ff7a90" opacity="${mood === 'happy' ? '.6' : '.35'}"/><ellipse cx="75" cy="64" rx="4.5" ry="2.6" fill="#ff7a90" opacity="${mood === 'happy' ? '.6' : '.35'}"/>`;
  if (L.old) s += `<path d="M42 62 Q44 65 46 63 M74 63 Q76 65 78 62" stroke="${skD}" stroke-width="1.4" fill="none"/>`;
  if (L.mustache) s += `<path d="M50 67 Q60 62 70 67 Q60 66 50 67Z" fill="${hc}" stroke="${hc}" stroke-width="2.5" stroke-linejoin="round"/>`;
  if (L.glasses) s += `<g fill="rgba(200,230,255,.25)" stroke="${ink}" stroke-width="2"><rect x="41" y="${ey - 7}" width="16" height="13" rx="5"/><rect x="63" y="${ey - 7}" width="16" height="13" rx="5"/></g><path d="M57 ${ey - 2} L63 ${ey - 2}" stroke="${ink}" stroke-width="2"/>`;
  if (L.hair === 'short') s += `<path d="M35 52 Q32 24 60 24 Q88 24 85 52 Q82 36 70 34 Q60 40 46 36 Q38 40 35 52Z" fill="${hc}"/>`;
  if (L.hair === 'side') s += `<path d="M35 52 Q32 22 62 23 Q88 25 85 50 Q80 34 66 32 Q50 40 35 52Z" fill="${hc}"/>`;
  if (L.hair === 'spiky') s += `<path d="M35 50 L36 30 L44 36 L48 22 L56 32 L62 20 L68 32 L76 24 L78 36 L86 32 L85 50 Q80 36 60 36 Q40 36 35 50Z" fill="${hc}"/>`;
  if (L.hair === 'curly') s += `<g fill="${hc}">${[[40, 34], [50, 27], [61, 25], [72, 28], [81, 36], [35, 45], [86, 46], [45, 30], [77, 31]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8"/>`).join('')}</g>`;
  if (L.hair === 'long' || L.hair === 'ponytail') s += `<path d="M34 56 Q30 24 60 24 Q90 24 86 56 Q84 38 72 34 Q60 42 42 38 Q36 44 34 56Z" fill="${hc}"/>`;
  if (L.hair === 'bun') s += `<circle cx="60" cy="22" r="10" fill="${hc}"/><path d="M35 52 Q32 26 60 27 Q88 26 85 52 Q82 36 60 34 Q38 36 35 52Z" fill="${hc}"/>`;
  if (L.hair === 'bald') s += `<path d="M35 56 Q33 46 38 44 L38 56Z M85 56 Q87 46 82 44 L82 56Z" fill="${hc}"/>`;
  if (L.hat === 'peci') s += `<path d="M38 36 L40 18 Q60 12 80 18 L82 36 Q60 31 38 36Z" fill="#1c1c1c"/>`;
  if (L.hat === 'cap') s += `<path d="M36 40 Q36 20 60 20 Q84 20 84 40Z" fill="${L.capC || shadeHex(top, -0.1)}" stroke="${ink}" stroke-width="2"/><path d="M36 40 Q60 34 98 42 Q84 46 36 42Z" fill="${shadeHex(L.capC || top, -0.35)}"/>`;
  if (L.hat === 'chef') s += `<g stroke="${ink}" stroke-width="2.5" fill="#fff"><path d="M38 38 L40 26 L80 26 L82 38 Q60 34 38 38Z"/><circle cx="44" cy="18" r="10"/><circle cx="60" cy="12" r="12"/><circle cx="76" cy="18" r="10"/></g><rect x="40" y="20" width="40" height="10" fill="#fff"/>`;
  if (L.hat === 'band') s += `<path d="M35 40 Q60 30 85 40 L85 46 Q60 36 35 46Z" fill="${L.bandC || '#ff5a5f'}" stroke="${ink}" stroke-width="2"/>`;
  s += `</svg>`;
  return s;
}

/* player looks: rookie creators with aprons & chef hats */
const LOOKS = [
  { skin: 1, hair: 'side', hairC: '#1d1a17', top: '#ff5a5f', outfit: 'apron', apron: '#fff6e5', hat: 'chef' },
  { skin: 2, hair: 'hijab', hairC: '#ff8fab', top: '#3ddc97', outfit: 'apron', apron: '#fff', fem: true },
  { skin: 3, hair: 'curly', hairC: '#20140c', top: '#4cc9f0', outfit: 'apron', apron: '#ffc93c' },
  { skin: 0, hair: 'ponytail', hairC: '#5a3418', top: '#9b5de5', outfit: 'apron', apron: '#fff', hat: 'band', bandC: '#ffc93c', fem: true },
  { skin: 2, hair: 'short', hairC: '#111', top: '#ff9f1c', outfit: 'apron', apron: '#fff', glasses: true, hat: 'chef' },
  { skin: 1, hair: 'long', hairC: '#2a1a12', top: '#f15bb5', outfit: 'apron', apron: '#fff6e5', fem: true },
  { skin: 4, hair: 'spiky', hairC: '#0d0b0a', top: '#2ec4b6', outfit: 'apron', apron: '#ffe66d', hat: 'cap', capC: '#ff5a5f' },
  { skin: 2, hair: 'hijab', hairC: '#6b2c3a', top: '#ffc93c', outfit: 'apron', apron: '#fff', fem: true, glasses: true },
];
const myLook = () => LOOKS[(Save.data.look || 0) % LOOKS.length];
const handle = () => '@' + (Save.data.name || 'chef').toLowerCase().split(' ')[0].replace(/[^a-z0-9]/g, '') + '.cooks';

/* ---------- rich text: [[word]] marks + auto-marking of recipe vocab ---------- */
const Rich = {
  recipe: null,
  vocabFor(key) {
    key = String(key).toLowerCase();
    if (this.recipe && this.recipe.vocab && this.recipe.vocab[key]) return this.recipe.vocab[key];
    if (typeof GLOSSARY !== 'undefined' && GLOSSARY[key]) return GLOSSARY[key];
    for (const r of RECIPES) if (r.vocab && r.vocab[key]) return r.vocab[key];
    return null;
  },
  span(shown, key) {
    const seen = Save.data.words[key] ? ' seen' : '';
    return `<span class="vw${seen}" data-vw="${esc(key)}" role="button" tabindex="0">${shown}</span>`;
  },
  html(text) {
    return esc(text).replace(/\[\[([^\]]+)\]\]/g, (m, inner) => {
      const [shown, key0] = inner.includes('|') ? inner.split('|') : [inner, inner];
      return this.span(shown, key0.trim().toLowerCase());
    }).replace(/\n/g, '<br>');
  },
  /* wraps known words (recipe vocab + glossary verbs) in an already plain text */
  auto(text) {
    const keys = [];
    if (this.recipe && this.recipe.vocab) keys.push(...Object.keys(this.recipe.vocab));
    if (typeof GLOSSARY !== 'undefined') keys.push(...Object.keys(GLOSSARY));
    if (!keys.length) return esc(text);
    const uniq = [...new Set(keys)].sort((a, b) => b.length - a.length).map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    const re = new RegExp('\\b(' + uniq.join('|') + ')\\b', 'gi');
    const used = new Set();
    return esc(text).replace(re, (m) => {
      const k = m.toLowerCase();
      if (used.has(k)) return m;
      used.add(k);
      return this.span(m, k);
    });
  },
  plain(text) { return String(text).replace(/\[\[([^\]|]+)(\|[^\]]+)?\]\]/g, '$1'); },
};
