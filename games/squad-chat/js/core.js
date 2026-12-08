'use strict';
/* ============================================================
   SQUAD CHAT · CORE
   helpers, save data, procedural sound + lo-fi music,
   text-to-speech voices, SVG avatars, rich text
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
  };
}
const Save = {
  data: freshData(),
  load() {
    try {
      const d = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
      if (d) { Object.assign(this.data, d); this.data.settings = Object.assign({}, DEFAULT_SETTINGS, d.settings || {}); }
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
  let s = `<svg viewBox="0 0 120 120" class="avatar mood-${mood}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">`;
  if (opts.bg) s += `<circle cx="60" cy="60" r="60" fill="${opts.bg}"/>`;
  if (L.hair === 'long') s += `<path d="M30 52 Q28 98 40 104 L80 104 Q92 98 90 52 Z" fill="${hcD}"/>`;
  if (L.hair === 'ponytail') s += `<path d="M84 44 Q102 60 92 86 Q88 70 80 60Z" fill="${hcD}"/>`;
  if (L.hair === 'braids') s += `<path d="M34 50 Q28 80 34 104 L42 104 Q38 80 40 56Z M86 50 Q92 80 86 104 L78 104 Q82 80 80 56Z" fill="${hcD}"/>`;
  if (L.hair === 'hijab') s += `<path d="M26 56 Q24 30 60 22 Q96 30 94 56 L98 100 L22 100 Z" fill="${shadeHex(hc, -0.12)}"/>`;
  s += `<path d="M18 120 Q20 92 44 86 L76 86 Q100 92 102 120 Z" fill="${top}"/>`;
  s += `<rect x="52" y="74" width="16" height="16" rx="4" fill="${skD}"/>`;
  if (L.outfit === 'shirt' || L.outfit === 'blazer' || L.outfit === 'uniform') s += `<path d="M48 86 L60 100 L72 86 L66 84 L60 92 L54 84Z" fill="${L.outfit === 'shirt' ? shadeHex(top, 0.3) : '#fff'}"/>`;
  if (L.outfit === 'uniform') s += `<path d="M57 94 L63 94 L64 112 L60 116 L56 112Z" fill="${L.tie || '#7f8a99'}"/>`;
  if (L.outfit === 'blazer') s += `<path d="M44 86 L58 120 L18 120 Q20 92 44 86Z M76 86 L62 120 L102 120 Q100 92 76 86Z" fill="${topD}"/>`;
  if (L.outfit === 'hoodie') s += `<path d="M40 88 Q60 104 80 88" fill="none" stroke="${topD}" stroke-width="5"/><path d="M54 98 L52 112 M66 98 L68 112" stroke="#fff" stroke-width="2"/>`;
  if (L.outfit === 'batik') s += `<g fill="${shadeHex(top, 0.45)}" opacity=".7"><circle cx="34" cy="106" r="4"/><circle cx="48" cy="114" r="3"/><circle cx="72" cy="112" r="4"/><circle cx="88" cy="104" r="3"/><circle cx="60" cy="108" r="3"/></g><path d="M50 86 L60 96 L70 86" fill="none" stroke="${topD}" stroke-width="3"/>`;
  if (L.outfit === 'tshirt') s += `<path d="M50 86 Q60 94 70 86" fill="none" stroke="${topD}" stroke-width="3"/>`;
  if (L.badge) s += `<rect x="74" y="98" width="13" height="8" rx="1.5" fill="#fff" stroke="${topD}"/>`;
  s += `<ellipse cx="60" cy="54" rx="24" ry="27" fill="${sk}"/>`;
  s += `<ellipse cx="36" cy="57" rx="4" ry="6" fill="${skD}"/><ellipse cx="84" cy="57" rx="4" ry="6" fill="${skD}"/>`;
  if (L.hair === 'hijab') s += `<path d="M34 50 Q36 24 60 24 Q84 24 86 50 Q86 36 60 32 Q34 36 34 50Z" fill="${hc}"/><path d="M33 52 Q30 80 44 88 L36 100 L26 70Z M87 52 Q90 80 76 88 L84 100 L94 70Z" fill="${hc}"/>`;
  const ey = 54, brow = L.hair === 'hijab' ? '#3a2a20' : hcD;
  if (mood === 'happy') {
    s += `<path d="M46 ${ey + 1} Q50 ${ey - 4} 54 ${ey + 1}" stroke="#231b16" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M66 ${ey + 1} Q70 ${ey - 4} 74 ${ey + 1}" stroke="#231b16" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
  } else {
    const ry = mood === 'wow' ? 4.4 : 3.6;
    s += `<ellipse cx="50" cy="${ey}" rx="3" ry="${ry}" fill="#231b16"/><ellipse cx="70" cy="${ey}" rx="3" ry="${ry}" fill="#231b16"/>`;
    s += `<circle cx="51" cy="${ey - 1.2}" r="1" fill="#fff"/><circle cx="71" cy="${ey - 1.2}" r="1" fill="#fff"/>`;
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
  s += `<ellipse cx="45" cy="64" rx="4" ry="2.4" fill="#e88" opacity="${mood === 'happy' ? '.45' : '.25'}"/><ellipse cx="75" cy="64" rx="4" ry="2.4" fill="#e88" opacity="${mood === 'happy' ? '.45' : '.25'}"/>`;
  if (L.old) s += `<path d="M42 62 Q44 65 46 63 M74 63 Q76 65 78 62" stroke="${skD}" stroke-width="1.4" fill="none"/>`;
  if (L.mustache) s += `<path d="M50 67 Q60 62 70 67 Q60 66 50 67Z" fill="${hc}" stroke="${hc}" stroke-width="2.5" stroke-linejoin="round"/>`;
  if (L.glasses) s += `<g fill="rgba(200,230,255,.25)" stroke="#2b2b2b" stroke-width="2"><rect x="41" y="${ey - 7}" width="16" height="13" rx="4"/><rect x="63" y="${ey - 7}" width="16" height="13" rx="4"/></g><path d="M57 ${ey - 2} L63 ${ey - 2}" stroke="#2b2b2b" stroke-width="2"/>`;
  if (L.hair === 'short') s += `<path d="M35 52 Q32 24 60 24 Q88 24 85 52 Q82 36 70 34 Q60 40 46 36 Q38 40 35 52Z" fill="${hc}"/>`;
  if (L.hair === 'side') s += `<path d="M35 52 Q32 22 62 23 Q88 25 85 50 Q80 34 66 32 Q50 40 35 52Z" fill="${hc}"/>`;
  if (L.hair === 'spiky') s += `<path d="M35 50 L36 30 L44 36 L48 22 L56 32 L62 20 L68 32 L76 24 L78 36 L86 32 L85 50 Q80 36 60 36 Q40 36 35 50Z" fill="${hc}"/>`;
  if (L.hair === 'curly') s += `<g fill="${hc}">${[[40, 34], [50, 27], [61, 25], [72, 28], [81, 36], [35, 45], [86, 46], [45, 30], [77, 31]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8"/>`).join('')}</g>`;
  if (L.hair === 'long' || L.hair === 'ponytail' || L.hair === 'braids') s += `<path d="M34 56 Q30 24 60 24 Q90 24 86 56 Q84 38 72 34 Q60 42 42 38 Q36 44 34 56Z" fill="${hc}"/>`;
  if (L.hair === 'bob') s += `<path d="M32 66 Q26 24 60 23 Q94 24 88 66 L82 66 Q84 40 70 35 Q56 42 40 38 Q36 50 38 66Z" fill="${hc}"/>`;
  if (L.hair === 'bun') s += `<circle cx="60" cy="22" r="10" fill="${hc}"/><path d="M35 52 Q32 26 60 27 Q88 26 85 52 Q82 36 60 34 Q38 36 35 52Z" fill="${hc}"/>`;
  if (L.hair === 'bald') s += `<path d="M35 56 Q33 46 38 44 L38 56Z M85 56 Q87 46 82 44 L82 56Z" fill="${hc}"/>`;
  if (L.hat === 'peci') s += `<path d="M38 36 L40 18 Q60 12 80 18 L82 36 Q60 31 38 36Z" fill="#1c1c1c"/>`;
  if (L.hat === 'cap') s += `<path d="M36 40 Q36 20 60 20 Q84 20 84 40Z" fill="${L.capC || shadeHex(top, -0.1)}"/><path d="M36 40 Q60 34 98 42 Q84 46 36 42Z" fill="${shadeHex(L.capC || top, -0.35)}"/>`;
  if (L.hat === 'band') s += `<path d="M35 40 Q60 30 85 40 L85 45 Q60 36 35 45Z" fill="${L.capC || '#ff5d8f'}"/>`;
  if (L.flower) s += `<g transform="translate(84 38)"><circle r="5" fill="#ffd166"/>${[0, 72, 144, 216, 288].map((a) => `<circle cx="${Math.cos(a * Math.PI / 180) * 6}" cy="${Math.sin(a * Math.PI / 180) * 6}" r="4" fill="${L.flower}"/>`).join('')}<circle r="3" fill="#ffd166"/></g>`;
  if (L.sick) s += `<rect x="42" y="64" width="36" height="16" rx="6" fill="#eaf4ff" stroke="#9cc3e6"/><path d="M42 68 L34 62 M78 68 L86 62" stroke="#9cc3e6" stroke-width="1.5"/>`;
  s += `</svg>`;
  return s;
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
      return `<span class="vw${seen}" data-vw="${esc(key)}">${shown}</span>`;
    }).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>');
  },
  plain(text) { return String(text == null ? '' : text).replace(/\[\[([^\]|]+)(\|[^\]]+)?\]\]/g, '$1').replace(/\*\*/g, ''); },
};
