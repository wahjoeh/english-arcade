'use strict';
/* ============================================================
   CORE: helpers, save data, sound, music, voice, microphone,
         avatars, rich text
   ============================================================ */
const JOBS = [];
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
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
function longDate(d = new Date()) { return d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear(); }

/* ---------- save ---------- */
const SAVE_KEY = 'career-quest-v1';
const DEFAULT_SETTINGS = { sound: true, music: true, voice: true, tr: false, muted: false };
/* everything that belongs to one player. Old saves simply miss the newer fields. */
const newProfileData = (settings) => ({
  name: '', look: 0, xp: 0, stars: {}, best: {}, hired: {}, words: {}, badges: {}, rushBest: 0, clearVoice: 0, unlockAll: false,
  mistakes: {}, mastered: 0, run: null, seenGuide: false,
  settings: Object.assign({}, DEFAULT_SETTINGS, settings || {}),
});
const Save = {
  data: newProfileData(),
  load() {
    try {
      const d = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
      if (d && typeof d === 'object') {
        Object.assign(this.data, d);
        this.data.settings = Object.assign({}, DEFAULT_SETTINGS, d.settings || {});
        ['stars', 'best', 'hired', 'words', 'badges', 'mistakes'].forEach((k) => { if (!this.data[k] || typeof this.data[k] !== 'object') this.data[k] = {}; });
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
    this.music = this.ctx.createGain(); this.music.gain.value = 0.14; this.music.connect(this.master);
    const len = this.ctx.sampleRate;
    this.noise = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = this.noise.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  },
  get on() { return this.ctx && Save.data.settings.sound && !Save.data.settings.muted; },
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
      case 'click': T(880, 0.05, { type: 'triangle', vol: 0.08 }); break;
      case 'pop': T(520, 0.08, { vol: 0.2, slide: 1.8 }); break;
      case 'key': H(0.035, { vol: 0.1, freq: 2600 + rand(1500), q: 3 }); break;
      case 'good': T(660, 0.12, { type: 'triangle', vol: 0.22 }); T(990, 0.22, { type: 'triangle', vol: 0.2, when: 0.09 }); break;
      case 'ok': T(587, 0.14, { type: 'triangle', vol: 0.18 }); T(740, 0.18, { type: 'triangle', vol: 0.14, when: 0.08 }); break;
      case 'bad': T(240, 0.2, { type: 'sawtooth', vol: 0.09, slide: 0.7 }); T(170, 0.26, { type: 'square', vol: 0.05, when: 0.08 }); break;
      case 'paper': H(0.25, { vol: 0.16, freq: 5000, q: 0.4, type: 'highpass' }); break;
      case 'stamp': T(80, 0.25, { vol: 0.5, slide: 0.5 }); H(0.15, { vol: 0.3, freq: 800, q: 0.6, type: 'lowpass' }); break;
      case 'whoosh': H(0.5, { vol: 0.25, freq: 900, q: 0.7 }); T(300, 0.45, { vol: 0.06, slide: 3 }); break;
      case 'ring': for (let i = 0; i < 2; i++) for (let k = 0; k < 10; k++) T(k % 2 ? 1250 : 1560, 0.045, { type: 'square', vol: 0.045, when: i * 0.7 + k * 0.045 }); break;
      case 'hangup': T(480, 0.12, { type: 'square', vol: 0.05 }); T(480, 0.12, { type: 'square', vol: 0.05, when: 0.2 }); break;
      case 'tick': T(1800, 0.02, { type: 'square', vol: 0.035 }); break;
      case 'mic': T(988, 0.08, { vol: 0.15 }); T(1319, 0.1, { vol: 0.12, when: 0.08 }); break;
      case 'level': [523, 659, 784, 1047, 1319].forEach((f, i) => T(f, 0.35, { type: 'triangle', vol: 0.18, when: i * 0.08 })); break;
      case 'fanfare': [[60, 0], [64, 0.12], [67, 0.24], [72, 0.36], [67, 0.6], [72, 0.72], [76, 0.84]].forEach(([m, w]) => { T(mtof(m + 5), 0.45, { type: 'triangle', vol: 0.2, when: w }); T(mtof(m - 7), 0.5, { type: 'sine', vol: 0.12, when: w }); }); break;
      case 'stage': [[67, 0], [72, 0.1], [76, 0.2]].forEach(([m, w]) => T(mtof(m), 0.3, { type: 'triangle', vol: 0.16, when: w })); H(0.4, { vol: 0.06, freq: 7000, type: 'highpass' }); break;
      case 'sad': [[64, 0], [62, 0.25], [57, 0.5]].forEach(([m, w]) => T(mtof(m), 0.45, { type: 'triangle', vol: 0.16, when: w })); break;
      default: break;
    }
  },
};

/* ---------- music: soft lo-fi "office" groove ---------- */
const Music = {
  timer: null, step: 0, next: 0, mood: 'calm',
  start(mood) {
    this.mood = mood || 'calm';
    if (!Sound.ctx || !Save.data.settings.music || Save.data.settings.muted || document.hidden) return;
    if (this.timer) return;
    this.next = Sound.ctx.currentTime + 0.1; this.step = 0;
    this.timer = setInterval(() => this.tick(), 50);
  },
  stop() { clearInterval(this.timer); this.timer = null; },
  setMood(m) { this.mood = m; },
  tick() {
    const ctx = Sound.ctx; if (!ctx) return;
    const spb = 60 / (this.mood === 'tense' ? 84 : 92) / 2;
    if (this.next < ctx.currentTime - 0.3) this.next = ctx.currentTime + 0.05; // after a sleeping phone: no burst of old notes
    while (this.next < ctx.currentTime + 0.2) { this.note(this.step, this.next - ctx.currentTime); this.step++; this.next += spb; }
  },
  note(s, when) {
    const out = Sound.music;
    const prog = this.mood === 'tense'
      ? [[45, [60, 64, 67]], [41, [60, 65, 69]], [43, [59, 62, 67]], [40, [59, 64, 67]]]
      : [[48, [64, 67, 71, 74]], [45, [64, 67, 72, 76]], [41, [64, 69, 72, 76]], [43, [62, 65, 71, 74]]];
    const bar = Math.floor(s / 8) % prog.length, b = s % 8;
    const [root, ch] = prog[bar];
    if (b === 0 || b === 5) Sound.tone(mtof(root), 0.4, { type: 'triangle', vol: 0.45, when, out });
    if (b === 2 || b === 6) Sound.hiss(0.05, { vol: 0.05, freq: 9000, type: 'highpass', when, out });
    if (b === 4) Sound.hiss(0.1, { vol: 0.08, freq: 1800, q: 0.8, when, out });
    if (b === 0) ch.forEach((n, i) => Sound.tone(mtof(n), 1.1, { type: 'sine', vol: 0.05, when: when + i * 0.03, out, attack: 0.05 }));
    if (this.mood === 'calm' && (b === 3 || b === 7) && Math.random() < 0.55) Sound.tone(mtof(pick(ch) + 12), 0.3, { type: 'sine', vol: 0.045, when, out });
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
  say(text, { rate = 0.95, gender = 'f', onend = null } = {}) {
    const tts = 'speechSynthesis' in window;
    if ((!tts && !window.KVoice) || !this.enabled) { if (onend) onend(); return false; }
    if (tts) speechSynthesis.cancel();
    if (window.KVoice) { KVoice.stop(); if (KVoice.play(text, { gender, rate, onend })) return true; }
    if (!tts) { if (onend) onend(); return false; }
    const u = new SpeechSynthesisUtterance(Rich.plain(text).replace(/<[^>]+>/g, ''));
    const v = this.find(gender);
    if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'en-GB';
    u.rate = rate; u.pitch = gender === 'm' ? 0.9 : 1.05;
    if (onend) { u.onend = onend; u.onerror = onend; }
    speechSynthesis.speak(u);
    return true;
  },
  stop() { if ('speechSynthesis' in window) speechSynthesis.cancel(); if (window.KVoice) KVoice.stop(); },
  get enabled() { return Save.data.settings.voice && !Save.data.settings.muted; },
  get ok() { return ('speechSynthesis' in window || !!window.KVoice) && this.enabled; },
};
if ('speechSynthesis' in window) { Voice.load(); speechSynthesis.onvoiceschanged = () => Voice.load(); }

/* ---------- microphone (speech recognition for speaking practice) ---------- */
const Mic = {
  get supported() { return !!(window.SpeechRecognition || window.webkitSpeechRecognition); },
  rec: null, blocked: false, // blocked = permission denied / no service: fall back to self-check
  /* listen once; onUpdate(text, final) is called as words arrive */
  listen(onUpdate, onDone) {
    const R = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!R) { onDone(null, 'unsupported'); return; }
    this.abort();
    const r = new R(); this.rec = r;
    r.lang = 'en-US'; r.interimResults = true; r.maxAlternatives = 1; r.continuous = false;
    let text = '', finished = false, stopT = null, killT = null;
    const done = (err) => {
      if (finished) return;
      finished = true; clearTimeout(stopT); clearTimeout(killT);
      if (this.rec === r) this.rec = null;
      onDone(text, err || null);
    };
    r.onresult = (e) => {
      text = Array.from(e.results).map((x) => x[0].transcript).join(' ');
      onUpdate(text, e.results[e.results.length - 1].isFinal);
    };
    r.onerror = (e) => done(e.error || 'error');
    r.onend = () => done(null);
    stopT = setTimeout(() => { try { r.stop(); } catch (e) { /* ignore */ } }, 12000);
    killT = setTimeout(() => done(text ? null : 'no-speech'), 14000);
    try { r.start(); } catch (e) { done('error'); }
  },
  abort() { if (this.rec) { const r = this.rec; this.rec = null; r.onresult = null; r.onerror = null; r.onend = null; try { r.abort(); } catch (e) { /* ignore */ } } },
  stop() { if (this.rec) { try { this.rec.stop(); } catch (e) { /* ignore */ } } },
};
/* Compare what was said with the target sentence (word order matters).
   score = share of target words heard (0..1); hits[i] = was the i-th word of the target heard */
function speechAlign(target, said) {
  const NUM = { zero: '0', one: '1', two: '2', three: '3', four: '4', five: '5', six: '6', seven: '7', eight: '8', nine: '9', ten: '10', fifteen: '15', twenty: '20' };
  const norm = (s) => String(s).toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').split(' ').filter(Boolean).map((w) => NUM[w] || w);
  const words = String(target).split(/\s+/).filter(Boolean);
  const a = [], owner = [];
  words.forEach((w, i) => norm(w).forEach((t) => { a.push(t); owner.push(i); }));
  const b = norm(said);
  const hits = words.map(() => false);
  if (!a.length || !b.length) return { score: 0, hits };
  const dp = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) dp[i][j] = a[i - 1] === b[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
  const got = words.map(() => 0), need = words.map(() => 0);
  owner.forEach((w) => need[w]++);
  for (let i = a.length, j = b.length; i && j;) {
    if (a[i - 1] === b[j - 1] && dp[i][j] === dp[i - 1][j - 1] + 1) { got[owner[i - 1]]++; i--; j--; } else if (dp[i - 1][j] >= dp[i][j - 1]) i--; else j--;
  }
  return { score: dp[a.length][b.length] / a.length, hits: words.map((w, i) => got[i] >= need[i]) };
}

/* ---------- checks for the student's own letter sentence ---------- */
const CONTRACTIONS = /\b(i'm|you're|we're|they're|it's|that's|there's|what's|don't|doesn't|didn't|can't|won't|isn't|aren't|wasn't|weren't|i've|you've|we've|i'll|you'll|we'll|i'd|wouldn't|couldn't|shouldn't|haven't|hasn't|hadn't|let's|gonna|wanna|gotta)\b/i;
function checkSentence(text, job) {
  const raw = String(text).trim();
  const t = raw.toLowerCase().replace(/[’]/g, "'");
  const words = raw.split(/\s+/).filter(Boolean);
  const toks = t.replace(/[^a-z0-9'\s-]/g, ' ').split(/\s+/).filter(Boolean);
  const informal = INFORMAL_WORDS.filter((w) => toks.includes(w));
  const has = (k) => (k.includes(' ') ? t.includes(k) : toks.includes(k));
  const kw = job.letter.keywords.filter(has);
  const link = FORMAL_LINKERS.filter(has);
  return [
    { ok: words.length >= 10 && words.length <= 40, t: `10–40 words <small>(${words.length})</small>`, id: 'Kalimat lamaran sebaiknya 10–40 kata: cukup lengkap, tidak bertele-tele.' },
    { ok: /^[A-Z]/.test(raw) && /\.$/.test(raw) && !/(^|\s)i(\s|'|’)/.test(raw), t: 'Capital letter first (and for “I”), full stop at the end', id: 'Awali dengan huruf kapital, tulis "I" dengan huruf besar, dan akhiri dengan titik.' },
    { ok: raw.length > 0 && !CONTRACTIONS.test(t), t: 'No short forms (I am, not I’m)', id: 'Surat resmi tidak memakai singkatan seperti I’m atau don’t.' },
    { ok: raw.length > 0 && !informal.length, t: 'No informal words' + (informal.length ? ` <small>(${esc(informal.join(', '))})</small>` : ''), id: 'Hindari kata gaul seperti guys, super, ASAP.' },
    { ok: kw.length > 0, t: 'Mentions something the job needs' + (kw.length ? ` <small>(${esc(kw.slice(0, 3).join(', '))})</small>` : ''), id: 'Sebutkan hal yang diminta iklan (keterampilan, tugas, atau sifat).' },
    { ok: link.length > 0, t: 'Uses a linking word (because, as, which…)', id: 'Pakai kata penghubung: because, as, during, which, therefore.' },
  ];
}

/* ---------- choosing which answers to show ----------
   one best answer + wrong ones (preferably a "so-so" among them), shuffled.
   Length must not give it away: the best answer is the longest only about as often as chance. */
function offerMixed(pool, n = 3, len = (t) => fill(t).length) {
  const best = pick(pool.filter((o) => o.s === 2));
  const rest = shuffle(pool.filter((o) => o.s < 2));
  const out = [];
  [1, 0].forEach((s) => { const x = rest.find((o) => o.s === s); if (x) out.push(x); });
  rest.forEach((o) => { if (out.length < n - 1 && !out.includes(o)) out.push(o); });
  const L = len(best.t);
  const longer = (o) => len(o.t) >= L;
  const swapIn = (want) => {
    const x = rest.find((o) => !out.includes(o) && want(o));
    if (!x) return false;
    let i = out.findIndex((o) => o.s === x.s && !want(o));
    if (i < 0) i = out.findIndex((o) => !want(o));
    if (i < 0) return false;
    out[i] = x;
    return true;
  };
  if (Math.random() >= 1 / n) {
    if (!out.some(longer)) swapIn(longer);
  } else {
    // sometimes the best one IS the longest, so "never pick the longest" does not work either
    for (let k = 0; k < n && out.some(longer); k++) if (!swapIn((o) => !longer(o))) break;
  }
  return shuffle([best, ...out]);
}
/* body of the letter: two suitable sentences and two unsuitable ones */
function offerBody(pool) {
  return shuffle([...shuffle(pool.filter((o) => o.ok)).slice(0, 2), ...shuffle(pool.filter((o) => !o.ok)).slice(0, 2)]);
}

/* ---------- avatars (flat SVG portraits with moods) ---------- */
const SKIN = ['#f6d7b8', '#e8b98f', '#c98f62', '#a86f45', '#7a4d2c'];
function shadeHex(hex, amt) {
  let n = parseInt(hex.slice(1).length === 3 ? hex.slice(1).replace(/./g, '$&$&') : hex.slice(1), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  if (amt >= 0) { r += (255 - r) * amt; g += (255 - g) * amt; b += (255 - b) * amt; } else { r *= 1 + amt; g *= 1 + amt; b *= 1 + amt; }
  return '#' + ((1 << 24) | (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(b)).toString(16).slice(1);
}
function avatar(L, opts = {}) {
  L = Object.assign({ skin: 1, hair: 'short', hairC: '#222', top: '#4a6fa5', outfit: 'shirt' }, L || {});
  const mood = opts.mood || 'smile';
  const sk = SKIN[clamp(L.skin, 0, 4)], skD = shadeHex(sk, -0.18);
  const hc = L.old ? '#b9b9b9' : L.hairC, hcD = shadeHex(hc, -0.25);
  const top = L.top, topD = shadeHex(top, -0.25);
  let s = `<svg viewBox="0 0 120 120" class="avatar mood-${mood}" xmlns="http://www.w3.org/2000/svg">`;
  if (opts.bg) s += `<rect width="120" height="120" fill="${opts.bg}"/>`;
  if (L.hair === 'long') s += `<path d="M30 52 Q28 98 40 104 L80 104 Q92 98 90 52 Z" fill="${hcD}"/>`;
  if (L.hair === 'ponytail') s += `<path d="M84 44 Q102 60 92 86 Q88 70 80 60Z" fill="${hcD}"/>`;
  if (L.hair === 'hijab') s += `<path d="M26 56 Q24 30 60 22 Q96 30 94 56 L98 100 L22 100 Z" fill="${shadeHex(hc, -0.12)}"/>`;
  s += `<path d="M18 120 Q20 92 44 86 L76 86 Q100 92 102 120 Z" fill="${top}"/>`;
  s += `<rect x="52" y="74" width="16" height="16" rx="4" fill="${skD}"/>`;
  if (L.outfit === 'shirt' || L.outfit === 'suit' || L.outfit === 'blazer') s += `<path d="M48 86 L60 100 L72 86 L66 84 L60 92 L54 84Z" fill="${L.outfit === 'shirt' ? shadeHex(top, 0.3) : '#fff'}"/>`;
  if (L.outfit === 'suit') s += `<path d="M58 92 L62 92 L64 112 L60 118 L56 112Z" fill="${L.tie || '#b3261e'}"/>`;
  if (L.outfit === 'suit' || L.outfit === 'blazer') s += `<path d="M44 86 L58 120 L18 120 Q20 92 44 86Z M76 86 L62 120 L102 120 Q100 92 76 86Z" fill="${topD}"/>`;
  if (L.outfit === 'apron') s += `<path d="M44 92 L76 92 L80 120 L40 120Z" fill="${L.apron || '#6b4226'}"/><path d="M48 92 L44 86 M72 92 L76 86" stroke="${L.apron || '#6b4226'}" stroke-width="3"/>`;
  if (L.outfit === 'batik') s += `<g fill="${shadeHex(top, 0.45)}" opacity=".7"><circle cx="34" cy="106" r="4"/><circle cx="48" cy="114" r="3"/><circle cx="72" cy="112" r="4"/><circle cx="88" cy="104" r="3"/><circle cx="60" cy="108" r="3"/></g><path d="M50 86 L60 96 L70 86" fill="none" stroke="${topD}" stroke-width="3"/>`;
  if (L.outfit === 'tshirt') s += `<path d="M50 86 Q60 94 70 86" fill="none" stroke="${topD}" stroke-width="3"/>`;
  if (L.badge) s += `<rect x="74" y="98" width="13" height="8" rx="1.5" fill="#fff" stroke="${topD}"/>`;
  // head
  s += `<ellipse cx="60" cy="54" rx="24" ry="27" fill="${sk}"/>`;
  s += `<ellipse cx="36" cy="57" rx="4" ry="6" fill="${skD}"/><ellipse cx="84" cy="57" rx="4" ry="6" fill="${skD}"/>`;
  if (L.hair === 'hijab') s += `<path d="M34 50 Q36 24 60 24 Q84 24 86 50 Q86 36 60 32 Q34 36 34 50Z" fill="${hc}"/><path d="M33 52 Q30 80 44 88 L36 100 L26 70Z M87 52 Q90 80 76 88 L84 100 L94 70Z" fill="${hc}"/>`;
  // face by mood
  const ey = 54, brow = L.hair === 'hijab' ? '#3a2a20' : hcD;
  if (mood === 'happy') {
    s += `<path d="M46 ${ey + 1} Q50 ${ey - 4} 54 ${ey + 1}" stroke="#231b16" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M66 ${ey + 1} Q70 ${ey - 4} 74 ${ey + 1}" stroke="#231b16" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
  } else {
    const ry = mood === 'wow' ? 4.4 : 3.6;
    s += `<ellipse class="eye" cx="50" cy="${ey}" rx="3" ry="${ry}" fill="#231b16"/><ellipse class="eye" cx="70" cy="${ey}" rx="3" ry="${ry}" fill="#231b16"/>`;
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
  if (L.beard) s += `<path d="M38 60 Q40 86 60 88 Q80 86 82 60 Q78 78 60 80 Q42 78 38 60Z" fill="${hc}" opacity=".9"/>`;
  if (L.mustache || L.beard) s += `<path d="M50 67 Q60 62 70 67 Q60 66 50 67Z" fill="${hc}" stroke="${hc}" stroke-width="2.5" stroke-linejoin="round"/>`;
  if (L.glasses) s += `<g fill="rgba(200,230,255,.25)" stroke="#2b2b2b" stroke-width="2"><rect x="41" y="${ey - 7}" width="16" height="13" rx="4"/><rect x="63" y="${ey - 7}" width="16" height="13" rx="4"/></g><path d="M57 ${ey - 2} L63 ${ey - 2}" stroke="#2b2b2b" stroke-width="2"/>`;
  if (L.hair === 'short') s += `<path d="M35 52 Q32 24 60 24 Q88 24 85 52 Q82 36 70 34 Q60 40 46 36 Q38 40 35 52Z" fill="${hc}"/>`;
  if (L.hair === 'side') s += `<path d="M35 52 Q32 22 62 23 Q88 25 85 50 Q80 34 66 32 Q50 40 35 52Z" fill="${hc}"/>`;
  if (L.hair === 'spiky') s += `<path d="M35 50 L36 30 L44 36 L48 22 L56 32 L62 20 L68 32 L76 24 L78 36 L86 32 L85 50 Q80 36 60 36 Q40 36 35 50Z" fill="${hc}"/>`;
  if (L.hair === 'curly') s += `<g fill="${hc}">${[[40, 34], [50, 27], [61, 25], [72, 28], [81, 36], [35, 45], [86, 46], [45, 30], [77, 31]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8"/>`).join('')}</g>`;
  if (L.hair === 'long' || L.hair === 'ponytail') s += `<path d="M34 56 Q30 24 60 24 Q90 24 86 56 Q84 38 72 34 Q60 42 42 38 Q36 44 34 56Z" fill="${hc}"/>`;
  if (L.hair === 'bun') s += `<circle cx="60" cy="22" r="10" fill="${hc}"/><path d="M35 52 Q32 26 60 27 Q88 26 85 52 Q82 36 60 34 Q38 36 35 52Z" fill="${hc}"/>`;
  if (L.hair === 'bald') s += `<path d="M35 56 Q33 46 38 44 L38 56Z M85 56 Q87 46 82 44 L82 56Z" fill="${hc}"/>`;
  if (L.hat === 'peci') s += `<path d="M38 36 L40 18 Q60 12 80 18 L82 36 Q60 31 38 36Z" fill="#1c1c1c"/>`;
  if (L.hat === 'cap') s += `<path d="M36 40 Q36 20 60 20 Q84 20 84 40Z" fill="${shadeHex(top, -0.1)}"/><path d="M36 40 Q60 34 98 42 Q84 46 36 42Z" fill="${shadeHex(top, -0.35)}"/>`;
  s += `</svg>`;
  return s;
}

/* player looks for the profile card */
const LOOKS = [
  { skin: 1, hair: 'side', hairC: '#1d1a17', top: '#2f4f7f', outfit: 'blazer' },
  { skin: 2, hair: 'hijab', hairC: '#1f4e5f', top: '#f3efe6', outfit: 'shirt', fem: true },
  { skin: 3, hair: 'curly', hairC: '#20140c', top: '#3c3c46', outfit: 'suit', tie: '#2f6fb0' },
  { skin: 0, hair: 'ponytail', hairC: '#5a3418', top: '#2b4a3c', outfit: 'blazer', fem: true },
  { skin: 2, hair: 'short', hairC: '#111', top: '#22314f', outfit: 'suit', glasses: true },
  { skin: 1, hair: 'long', hairC: '#2a1a12', top: '#7b3f61', outfit: 'blazer', fem: true, glasses: true },
  { skin: 4, hair: 'spiky', hairC: '#0d0b0a', top: '#e9e4d8', outfit: 'shirt' },
  { skin: 2, hair: 'hijab', hairC: '#6b2c3a', top: '#2f3a4f', outfit: 'blazer', fem: true, glasses: true },
];
const myLook = () => LOOKS[(Save.data.look || 0) % LOOKS.length];

/* ---------- rich text: [[word]] or [[shown|key]] vocab marks ---------- */
const Rich = {
  job: null,
  vocabFor(key) { key = String(key).toLowerCase(); return (this.job && this.job.vocab && this.job.vocab[key]) || GLOSSARY[key] || null; },
  html(text) {
    return esc(text).replace(/\[\[([^\]]+)\]\]/g, (m, inner) => {
      const [shown, key0] = inner.includes('|') ? inner.split('|') : [inner, inner];
      const key = key0.trim().toLowerCase();
      const seen = Save.data.words[key] ? ' seen' : '';
      return `<span class="vw${seen}" data-vw="${esc(key)}" tabindex="0" role="button">${shown}</span>`;
    }).replace(/\n/g, '<br>');
  },
  plain(text) { return String(text).replace(/\[\[([^\]|]+)(\|[^\]]+)?\]\]/g, '$1'); },
};

/* ---------- template fill for job data ---------- */
function fill(str, extra = {}) {
  if (str == null) return '';
  const j = (typeof G !== 'undefined' && G && G.job) || Rich.job || {};
  const c = j.contact || {}, h = j.hr || {}, call = j.call || {};
  const name = Save.data.name || 'Alex';
  const map = Object.assign({
    name, first: name.split(' ')[0], job: j.title, company: j.company, source: j.ad && j.ad.source,
    contact: `${c.honor} ${c.last}`, contactFull: `${c.honor} ${c.first} ${c.last}`, contactTitle: c.title,
    hr: `${h.first} ${h.last}`, hrFirst: h.first, hrFormal: `${h.honor} ${h.last}`,
    day: call.day, date: call.date, time: call.time, timeShort: call.timeShort, place: call.place, bring: call.bring,
    field: j.field, exp: j.interview && j.interview.exp, type: j.type, firstContact: c.first,
    email: (name.toLowerCase().normalize('NFD').replace(/[^a-z]+/g, '.').replace(/^\.|\.$/g, '') || 'applicant') + '@mail.com',
  }, extra);
  return String(str).replace(/\{(\w+)\}/g, (m, k) => (map[k] != null ? map[k] : m));
}
