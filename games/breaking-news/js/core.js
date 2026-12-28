'use strict';
/* ============================================================
   CORE: helpers, save data, sound, music, voice, avatars, text
   ============================================================ */
const STORIES = [];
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
function clock(min) { min = Math.round(min); const h = Math.floor(min / 60) % 24, m = min % 60; return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0'); }
function dur(min) { min = Math.max(0, Math.round(min)); const h = Math.floor(min / 60), m = min % 60; return (h ? h + 'h ' : '') + m + 'm'; }
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/* ---------- save ---------- */
const SAVE_KEY = 'breaking-news-v1';
const Save = {
  data: { name: '', xp: 0, stars: {}, best: {}, words: {}, badges: {}, rushBest: 0, settings: { sound: true, music: true, voice: true, tr: false }, unlockAll: false,
    review: {}, mastered: 0, guided: false },
  load() {
    try {
      const d = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
      if (d) { Object.assign(this.data, d); this.data.settings = Object.assign({ sound: true, music: true, voice: true, tr: false }, d.settings || {}); }
    } catch (e) { /* ignore */ }
  },
  save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(this.data)); } catch (e) { /* ignore */ } },
};

/* ---------- sound ---------- */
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
    this.music = this.ctx.createGain(); this.music.gain.value = 0.16; this.music.connect(this.master);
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
      case 'click': T(900, 0.05, { type: 'square', vol: 0.06 }); break;
      case 'key': H(0.04, { vol: 0.12, freq: 2500 + rand(1500), q: 3 }); T(140 + rand(40), 0.03, { type: 'square', vol: 0.03 }); break;
      case 'good': T(660, 0.12, { type: 'triangle', vol: 0.22 }); T(990, 0.2, { type: 'triangle', vol: 0.2, when: 0.09 }); break;
      case 'bad': T(220, 0.22, { type: 'sawtooth', vol: 0.1, slide: 0.7 }); T(160, 0.28, { type: 'square', vol: 0.06, when: 0.08 }); break;
      case 'clue': [784, 988, 1175, 1568].forEach((f, i) => T(f, 0.25, { type: 'triangle', vol: 0.14, when: i * 0.06 })); break;
      case 'stamp': T(80, 0.25, { vol: 0.5, slide: 0.5 }); H(0.15, { vol: 0.35, freq: 800, q: 0.6, type: 'lowpass' }); break;
      case 'shutter': H(0.05, { vol: 0.5, freq: 4000, q: 1 }); H(0.08, { vol: 0.3, freq: 2000, when: 0.07 }); T(1800, 0.03, { type: 'square', vol: 0.05, when: 0.02 }); break;
      case 'paper': H(0.25, { vol: 0.18, freq: 5000, q: 0.4, type: 'highpass' }); break;
      case 'pin': T(1400, 0.06, { type: 'square', vol: 0.06 }); T(500, 0.08, { vol: 0.2, when: 0.02 }); break;
      case 'car': T(90, 0.6, { type: 'sawtooth', vol: 0.06, slide: 1.6 }); H(0.6, { vol: 0.05, freq: 400, type: 'lowpass' }); break;
      case 'ring': for (let i = 0; i < 2; i++) for (let k = 0; k < 8; k++) T(k % 2 ? 1300 : 1600, 0.05, { type: 'square', vol: 0.05, when: i * 0.6 + k * 0.05 }); break;
      case 'tick': T(2000, 0.02, { type: 'square', vol: 0.04 }); break;
      case 'level': [523, 659, 784, 1047, 1319].forEach((f, i) => T(f, 0.35, { type: 'triangle', vol: 0.18, when: i * 0.08 })); break;
      case 'sting': { // breaking news sting
        const seq = [[62, 0], [62, 0.12], [69, 0.24], [67, 0.48], [74, 0.6]];
        seq.forEach(([m, w]) => { T(mtof(m), 0.45, { type: 'sawtooth', vol: 0.12, when: w }); T(mtof(m - 12), 0.5, { type: 'square', vol: 0.08, when: w }); });
        T(mtof(38), 1.4, { type: 'sine', vol: 0.4, when: 0.6 }); H(1.2, { vol: 0.12, freq: 6000, type: 'highpass', when: 0.6 });
        break;
      }
      case 'press': for (let i = 0; i < 6; i++) { T(70, 0.12, { vol: 0.3, when: i * 0.18, slide: 0.6 }); H(0.08, { vol: 0.2, freq: 1200, when: i * 0.18 + 0.02 }); } break;
      case 'fanfare': [[60, 0], [64, 0.12], [67, 0.24], [72, 0.36], [67, 0.6], [72, 0.72]].forEach(([m, w]) => T(mtof(m + 7), 0.4, { type: 'triangle', vol: 0.2, when: w })); break;
      default: break;
    }
  },
};
const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

/* ---------- music: light "newsroom" groove ---------- */
const Music = {
  timer: null, step: 0, next: 0, mood: 'desk',
  start(mood) {
    this.mood = mood || 'desk';
    if (!Sound.ctx || !Save.data.settings.music) return;
    if (this.timer) return;
    this.next = Sound.ctx.currentTime + 0.1; this.step = 0;
    this.timer = setInterval(() => this.tick(), 50);
  },
  stop() { clearInterval(this.timer); this.timer = null; },
  tick() {
    const ctx = Sound.ctx; if (!ctx) return;
    const spb = 60 / (this.mood === 'field' ? 112 : 96) / 2;
    while (this.next < ctx.currentTime + 0.2) { this.note(this.step, this.next - ctx.currentTime); this.step++; this.next += spb; }
  },
  note(s, when) {
    const out = Sound.music;
    const prog = this.mood === 'field' ? [[50, [62, 65, 69]], [48, [60, 64, 67]], [46, [62, 65, 70]], [45, [61, 64, 69]]]
      : [[48, [64, 67, 71]], [45, [64, 67, 72]], [41, [65, 69, 72]], [43, [62, 67, 71]]];
    const bar = Math.floor(s / 8) % prog.length, b = s % 8;
    const [root, ch] = prog[bar];
    if (b === 0 || b === 3 || b === 6) Sound.tone(mtof(root), 0.32, { type: 'triangle', vol: 0.5, when, out });
    if (b % 2 === 0) Sound.hiss(0.04, { vol: b % 4 === 0 ? 0.08 : 0.04, freq: 8000, type: 'highpass', when, out });
    if (b === 4) Sound.hiss(0.12, { vol: 0.12, freq: 1500, q: 0.8, when, out });
    if (b === 2 || b === 5) ch.forEach((n) => Sound.tone(mtof(n), 0.18, { type: 'sine', vol: 0.09, when, out }));
    if (this.mood === 'field' && b === 7 && Math.random() < 0.5) Sound.tone(mtof(pick(ch) + 12), 0.15, { type: 'square', vol: 0.03, when, out });
  },
};

/* ---------- voice ---------- */
const Voice = {
  voice: null,
  pickVoice() {
    if (!('speechSynthesis' in window)) return;
    const vs = speechSynthesis.getVoices().filter((v) => /^en/i.test(v.lang));
    this.voice = vs.find((v) => /en-GB/i.test(v.lang) && /female|libby|sonia|hazel|google uk english female/i.test(v.name))
      || vs.find((v) => /en-US/i.test(v.lang) && /google|aria|jenny|zira/i.test(v.name)) || vs[0] || null;
  },
  say(text, rate = 0.92, onend, gender = 'f') {
    const tts = 'speechSynthesis' in window;
    if ((!tts && !window.KVoice) || !Save.data.settings.voice) { if (onend) onend(); return; }
    if (tts) speechSynthesis.cancel();
    if (window.KVoice) { KVoice.stop(); if (KVoice.play(text, { gender, rate, onend })) return; }
    if (!tts) { if (onend) onend(); return; }
    if (!this.voice) this.pickVoice();
    const u = new SpeechSynthesisUtterance(String(text).replace(/\[\[([^\]|]+)(\|[^\]]+)?\]\]/g, '$1').replace(/<[^>]+>/g, ''));
    const male = gender === 'm' ? speechSynthesis.getVoices().find((x) => /^en/i.test(x.lang) && /(male|ryan|george|david|guy|mark|daniel|thomas|james|alex|fred)/i.test(x.name) && !/female/i.test(x.name)) : null;
    const v = male || this.voice;
    if (v) u.voice = v;
    u.lang = v ? v.lang : 'en-GB'; u.rate = rate;
    if (gender === 'm' && !male) u.pitch = 0.8;
    if (onend) { u.onend = onend; u.onerror = onend; }
    speechSynthesis.speak(u);
  },
  stop() { if ('speechSynthesis' in window) speechSynthesis.cancel(); if (window.KVoice) KVoice.stop(); },
  speaking() { return !!((window.KVoice && KVoice.cur) || ('speechSynthesis' in window && speechSynthesis.speaking)); },
  get ok() { return !!Save.data.settings.voice && ('speechSynthesis' in window || !!window.KVoice); },
};
if ('speechSynthesis' in window) speechSynthesis.onvoiceschanged = () => Voice.pickVoice();

/* ---------- avatars (flat SVG portraits) ---------- */
const SKIN = ['#f6d7b8', '#e8b98f', '#c98f62', '#a86f45', '#7a4d2c'];
function shadeHex(hex, amt) {
  let n = parseInt(hex.slice(1).length === 3 ? hex.slice(1).replace(/./g, '$&$&') : hex.slice(1), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  if (amt >= 0) { r += (255 - r) * amt; g += (255 - g) * amt; b += (255 - b) * amt; } else { r *= 1 + amt; g *= 1 + amt; b *= 1 + amt; }
  return '#' + ((1 << 24) | (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(b)).toString(16).slice(1);
}
function avatar(L, opts = {}) {
  L = Object.assign({ skin: 1, hair: 'short', hairC: '#222', top: '#4a6fa5', outfit: 'shirt' }, L || {});
  const sk = SKIN[clamp(L.skin, 0, 4)], skD = shadeHex(sk, -0.18);
  const hc = L.old ? '#b9b9b9' : L.hairC, hcD = shadeHex(hc, -0.25);
  const top = L.top, topD = shadeHex(top, -0.25);
  const bg = opts.bg || 'none';
  let s = `<svg viewBox="0 0 120 120" class="avatar" xmlns="http://www.w3.org/2000/svg">`;
  if (bg !== 'none') s += `<rect width="120" height="120" fill="${bg}"/>`;
  // hair behind
  if (L.hair === 'long') s += `<path d="M30 52 Q28 98 40 104 L80 104 Q92 98 90 52 Z" fill="${hcD}"/>`;
  if (L.hair === 'ponytail') s += `<path d="M84 44 Q102 60 92 86 Q88 70 80 60Z" fill="${hcD}"/>`;
  if (L.hair === 'hijab') s += `<path d="M26 56 Q24 30 60 22 Q96 30 94 56 L98 100 L22 100 Z" fill="${shadeHex(hc, -0.12)}"/>`;
  // body
  s += `<path d="M18 120 Q20 92 44 86 L76 86 Q100 92 102 120 Z" fill="${top}"/>`;
  s += `<rect x="52" y="74" width="16" height="16" rx="4" fill="${skD}"/>`;
  if (L.outfit === 'shirt' || L.outfit === 'suit') s += `<path d="M48 86 L60 100 L72 86 L66 84 L60 92 L54 84Z" fill="${L.outfit === 'suit' ? '#fff' : shadeHex(top, 0.3)}"/>`;
  if (L.outfit === 'suit') s += `<path d="M58 92 L62 92 L64 112 L60 118 L56 112Z" fill="#b3261e"/><path d="M44 86 L58 120 L18 120 Q20 92 44 86Z M76 86 L62 120 L102 120 Q100 92 76 86Z" fill="${topD}"/>`;
  if (L.outfit === 'lab') s += `<path d="M44 86 L56 120 L18 120 Q20 92 44 86Z M76 86 L64 120 L102 120 Q100 92 76 86Z" fill="#f4f6f8" stroke="#cfd6dc"/><path d="M50 86 L60 98 L70 86" fill="none" stroke="#9fb3c8" stroke-width="3"/>`;
  if (L.outfit === 'vest') s += `<path d="M38 90 L52 88 L54 120 L30 120Z M82 90 L68 88 L66 120 L90 120Z" fill="#ff8a1f"/><rect x="31" y="104" width="22" height="4" fill="#e8f0f0"/><rect x="67" y="104" width="22" height="4" fill="#e8f0f0"/>`;
  if (L.outfit === 'uniform') s += `<path d="M48 86 L60 98 L72 86" fill="none" stroke="${topD}" stroke-width="4"/><rect x="74" y="98" width="12" height="8" rx="1" fill="#e2c044"/><rect x="34" y="96" width="14" height="4" fill="${topD}"/>`;
  if (L.outfit === 'batik') s += `<g fill="${shadeHex(top, 0.45)}" opacity=".7"><circle cx="34" cy="106" r="4"/><circle cx="48" cy="114" r="3"/><circle cx="72" cy="112" r="4"/><circle cx="88" cy="104" r="3"/><circle cx="60" cy="108" r="3"/></g><path d="M50 86 L60 96 L70 86" fill="none" stroke="${topD}" stroke-width="3"/>`;
  if (L.outfit === 'tshirt') s += `<path d="M50 86 Q60 94 70 86" fill="none" stroke="${topD}" stroke-width="3"/>`;
  // head
  s += `<ellipse cx="60" cy="54" rx="24" ry="27" fill="${sk}"/>`;
  s += `<ellipse cx="36" cy="57" rx="4" ry="6" fill="${skD}"/><ellipse cx="84" cy="57" rx="4" ry="6" fill="${skD}"/>`;
  if (L.hair === 'hijab') s += `<path d="M34 50 Q36 24 60 24 Q84 24 86 50 Q86 36 60 32 Q34 36 34 50Z" fill="${hc}"/><path d="M33 52 Q30 80 44 88 L36 100 L26 70Z M87 52 Q90 80 76 88 L84 100 L94 70Z" fill="${hc}"/>`;
  // face
  const ey = 54;
  s += `<ellipse cx="50" cy="${ey}" rx="3" ry="3.6" fill="#231b16"/><ellipse cx="70" cy="${ey}" rx="3" ry="3.6" fill="#231b16"/>`;
  s += `<circle cx="51" cy="${ey - 1.2}" r="1" fill="#fff"/><circle cx="71" cy="${ey - 1.2}" r="1" fill="#fff"/>`;
  s += `<path d="M44 ${ey - 8} Q50 ${ey - 11} 55 ${ey - 8}" stroke="${L.hair === 'hijab' ? '#3a2a20' : hcD}" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M65 ${ey - 8} Q70 ${ey - 11} 76 ${ey - 8}" stroke="${L.hair === 'hijab' ? '#3a2a20' : hcD}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
  s += `<path d="M58 60 Q60 66 63 63" stroke="${skD}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  s += `<path d="M52 70 Q60 76 68 70" stroke="#8a3b2f" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
  s += `<ellipse cx="45" cy="64" rx="4" ry="2.4" fill="#e88" opacity=".25"/><ellipse cx="75" cy="64" rx="4" ry="2.4" fill="#e88" opacity=".25"/>`;
  if (L.old) s += `<path d="M42 62 Q44 65 46 63 M74 63 Q76 65 78 62" stroke="${skD}" stroke-width="1.4" fill="none"/>`;
  if (L.beard) s += `<path d="M38 60 Q40 86 60 88 Q80 86 82 60 Q78 78 60 80 Q42 78 38 60Z" fill="${hc}" opacity=".9"/><path d="M52 70 Q60 75 68 70" stroke="#5a2a20" stroke-width="2.4" fill="none"/>`;
  if (L.mustache || L.beard) s += `<path d="M50 67 Q60 62 70 67 Q60 66 50 67Z" fill="${hc}" stroke="${hc}" stroke-width="2.5" stroke-linejoin="round"/>`;
  if (L.glasses) s += `<g fill="rgba(200,230,255,.25)" stroke="#2b2b2b" stroke-width="2"><rect x="41" y="${ey - 7}" width="16" height="13" rx="4"/><rect x="63" y="${ey - 7}" width="16" height="13" rx="4"/></g><path d="M57 ${ey - 2} L63 ${ey - 2}" stroke="#2b2b2b" stroke-width="2"/>`;
  // hair on top
  if (L.hair === 'short') s += `<path d="M35 52 Q32 24 60 24 Q88 24 85 52 Q82 36 70 34 Q60 40 46 36 Q38 40 35 52Z" fill="${hc}"/>`;
  if (L.hair === 'spiky') s += `<path d="M35 50 L36 30 L44 36 L48 22 L56 32 L62 20 L68 32 L76 24 L78 36 L86 32 L85 50 Q80 36 60 36 Q40 36 35 50Z" fill="${hc}"/>`;
  if (L.hair === 'curly') s += `<g fill="${hc}">${[[40, 34], [50, 27], [61, 25], [72, 28], [81, 36], [35, 45], [86, 46], [45, 30], [77, 31]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8"/>`).join('')}</g>`;
  if (L.hair === 'long' || L.hair === 'ponytail') s += `<path d="M34 56 Q30 24 60 24 Q90 24 86 56 Q84 38 72 34 Q60 42 42 38 Q36 44 34 56Z" fill="${hc}"/>`;
  if (L.hair === 'bun') s += `<circle cx="60" cy="22" r="10" fill="${hc}"/><path d="M35 52 Q32 26 60 27 Q88 26 85 52 Q82 36 60 34 Q38 36 35 52Z" fill="${hc}"/>`;
  if (L.hair === 'bald') s += `<path d="M35 56 Q33 46 38 44 L38 56Z M85 56 Q87 46 82 44 L82 56Z" fill="${hc}"/>`;
  // hats
  if (L.hat === 'peci') s += `<path d="M38 36 L40 18 Q60 12 80 18 L82 36 Q60 31 38 36Z" fill="#1c1c1c"/>`;
  if (L.hat === 'cap') s += `<path d="M36 40 Q36 20 60 20 Q84 20 84 40Z" fill="${shadeHex(top, -0.1)}"/><path d="M36 40 Q60 34 98 42 Q84 46 36 42Z" fill="${shadeHex(top, -0.35)}"/>`;
  if (L.hat === 'police') s += `<path d="M34 38 Q34 22 60 18 Q86 22 86 38Z" fill="#3b3f2b"/><rect x="33" y="36" width="54" height="7" rx="2" fill="#23261a"/><circle cx="60" cy="28" r="5" fill="#e2c044"/>`;
  if (L.hat === 'helmet' || L.hat === 'hardhat') { const c = L.hat === 'helmet' ? '#d8352a' : '#f2c230'; s += `<path d="M32 42 Q32 16 60 16 Q88 16 88 42Z" fill="${c}"/><rect x="28" y="40" width="64" height="6" rx="3" fill="${shadeHex(c, -0.25)}"/><rect x="57" y="17" width="6" height="24" fill="${shadeHex(c, 0.25)}"/>`; }
  s += `</svg>`;
  return s;
}

/* ---------- rich text: vocab marks + newlines ---------- */
const Rich = {
  story: null,
  vocabFor(key) { return (this.story && this.story.vocab[key]) || (typeof GLOSSARY !== 'undefined' && GLOSSARY[key]) || null; },
  html(text) {
    return esc(text).replace(/\[\[([^\]]+)\]\]/g, (m, inner) => {
      const [shown, key0] = inner.includes('|') ? inner.split('|') : [inner, inner];
      const key = key0.trim();
      const seen = Save.data.words[key] ? ' seen' : '';
      return `<span class="vw${seen}" data-vw="${esc(key)}">${shown}</span>`;
    }).replace(/\n/g, '<br>');
  },
  plain(text) { return String(text).replace(/\[\[([^\]|]+)(\|[^\]]+)?\]\]/g, '$1'); },
};
