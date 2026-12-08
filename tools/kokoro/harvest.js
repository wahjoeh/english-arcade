#!/usr/bin/env node
'use strict';
/* ============================================================
   Collect the English lines each game speaks, for Kokoro TTS.

   The JS of every game is tokenized; each string literal knows the
   object path it sits in (e.g. "steps.t"), the call it is passed to
   and the nearest `g: 'm' | 'f'` around it. games.json says, per game,
   which paths are spoken and with which voice.

   Writes jobs/<slug>.json = [{ v, h, text }]   (v = 'f' | 'm')

   node harvest.js                     all games
   node harvest.js recipe-rush         one game
   node harvest.js --report <slug>     English strings grouped by path (to write rules)
   node harvest.js --dump <slug>       every chosen line
   ============================================================ */
const fs = require('fs');
const path = require('path');
const KV = require('./kvoice.js');

const ROOT = path.resolve(__dirname, '../../..');
const CONF = JSON.parse(fs.readFileSync(path.join(__dirname, 'games.json'), 'utf8'));
// Per-game rules live in rules/<slug>.json: { "rules": [...], "vocabOwners": [...] }
for (const slug of Object.keys(CONF)) {
  const f = path.join(__dirname, 'rules', slug + '.json');
  if (fs.existsSync(f)) Object.assign(CONF[slug], JSON.parse(fs.readFileSync(f, 'utf8')));
}

/* ---------- tokenizer ---------- */
function literals(src) {
  const out = [];
  const keys = []; // { s, owner }  object keys (vocab words)
  let i = 0;
  const n = src.length;
  let prev = '';
  let lastId = '';
  const stack = [{ t: 'top' }];
  const top = () => stack[stack.length - 1];
  const snap = () => {
    const chain = [], calls = [];
    for (const f of stack) {
      if (f.owner) chain.push(f.owner);
      if (f.call) calls.push(f.call);
    }
    if (top().t === '{' && top().prop) chain.push(top().prop);
    return { chain: chain.join('.'), calls: calls.join(' '), frames: stack.slice() };
  };
  const esc = (c) => (c === 'n' ? '\n' : c === 't' ? '\t' : c);
  const ws = (j) => { while (j < n && /\s/.test(src[j])) j++; return j; };
  function readQuoted(q) {
    let s = '';
    i++;
    while (i < n && src[i] !== q) {
      if (src[i] === '\\') { s += esc(src[i + 1]); i += 2; continue; }
      if (src[i] === '\n') break;
      s += src[i++];
    }
    i++;
    return s;
  }
  function readTemplate() {
    i++;
    const parts = [];
    let s = '', hasExpr = false;
    const where = snap();
    while (i < n && src[i] !== '`') {
      if (src[i] === '\\') { s += esc(src[i + 1]); i += 2; continue; }
      if (src[i] === '$' && src[i + 1] === '{') { hasExpr = true; parts.push(s); s = ''; i += 2; code(true); continue; }
      s += src[i++];
    }
    i++;
    parts.push(s);
    if (hasExpr) parts.forEach((p) => out.push(Object.assign({ s: p, tpl: true }, where)));
    else out.push(Object.assign({ s: parts[0], tpl: false }, where));
  }
  // A key in an object literal: `name:` or `'name':` right after { or ,
  function keyHere(name) {
    const f = top();
    if (f.t !== '{' || !(prev === '{' || prev === ',')) return false;
    const j = ws(i);
    if (src[j] !== ':' || src[j + 1] === ':') return false;
    f.prop = name;
    if (f.owner) keys.push({ s: name, owner: f.owner });
    // g: 'm' / gender: 'f'
    if (name === 'g' || name === 'gender') {
      const k = ws(j + 1);
      if (src[k] === "'" || src[k] === '"') { const v = src[k + 1]; if (v === 'm' || v === 'f') f.g = v; }
    }
    return true;
  }
  function code(inExpr) {
    let depth = 0;
    while (i < n) {
      const c = src[i];
      if (c === '/' && src[i + 1] === '/') { while (i < n && src[i] !== '\n') i++; continue; }
      if (c === '/' && src[i + 1] === '*') { i = src.indexOf('*/', i + 2); i = i < 0 ? n : i + 2; continue; }
      if (c === "'" || c === '"') {
        const at = i;
        const lit = readQuoted(c);
        const save = i; i = at; // keyHere checks the char after the literal
        i = save;
        if (keyHere(lit)) { prev = 'id'; continue; }
        out.push(Object.assign({ s: lit, tpl: false }, snap()));
        prev = 'str';
        continue;
      }
      if (c === '`') { readTemplate(); prev = 'str'; continue; }
      if (c === '/' && (prev === '' || /^[(,=:[!&|?{};+\-*%<>~^]$/.test(prev) || prev === 'return' || prev === 'typeof')) {
        i++;
        let cls = false;
        while (i < n) {
          if (src[i] === '\\') { i += 2; continue; }
          if (src[i] === '[') cls = true; else if (src[i] === ']') cls = false;
          else if ((src[i] === '/' && !cls) || src[i] === '\n') break;
          i++;
        }
        i++;
        while (i < n && /[a-z]/.test(src[i])) i++;
        prev = 'regex';
        continue;
      }
      if (/[\w$]/.test(c)) {
        let w = '';
        while (i < n && /[\w$]/.test(src[i])) w += src[i++];
        if (keyHere(w)) { prev = 'id'; continue; }
        lastId = w;
        prev = w === 'return' || w === 'typeof' ? w : 'id';
        continue;
      }
      if (c === '{' || c === '[' || c === '(') {
        if (inExpr && c === '{') depth++;
        const f = { t: c };
        const p = top();
        if (c === '(') { if (prev === 'id') f.call = lastId; }
        else if (prev === '=' && lastId) f.owner = lastId; // NAME = { … }
        else if (prev === ':' && p.t === '{' && p.prop) f.owner = p.prop; // prop: { … } / prop: [ … ]
        else if (p.t === '(' && p.call === 'push' && c === '{') f.owner = null;
        stack.push(f);
      } else if (c === '}' || c === ']' || c === ')') {
        if (inExpr && c === '}') { if (depth === 0) { i++; return; } depth--; }
        if (stack.length > 1) stack.pop();
      } else if (c === ',' && top().t === '{') top().prop = null;
      if (!/\s/.test(c)) prev = c;
      i++;
    }
  }
  code(false);
  return { out, keys };
}

/* ---------- English filter ---------- */
const ID_WORDS = new Set(('yang dan di ke dari untuk dengan ini itu adalah kamu tidak pakai kata kalimat jadi karena bisa sudah akan atau pada juga ' +
  'lebih harus ada dalam seperti saat kalau apa bukan mau lagi belum artinya benar salah contoh kita aku saya dia mereka sebuah satu dua tiga ' +
  'pilih tulis baca dengar jawab soal coba tekan klik main mulai selesai lanjut kembali simpan hapus tutup buka bintang suara musik pengaturan ' +
  'sebelum sesudah setelah agar supaya tapi tetapi namun sangat banyak sedikit semua setiap masih hanya sama baru lama besar kecil cerita teks ' +
  'berita surat lamaran kerja pertanyaan jawaban kunci nilai skor hari besok kemarin waktu jam menit detik nama kosong ' +
  'dulu nanti terus biar dong sih nih kok yuk ya ayo gak nggak udah aja banget kayak buat menjadi membuat memakai menulis membaca ' +
  'mendengar melihat memilih menjawab bagian tanda baris kartu langkah resep masak tugas misi petunjuk bukti saksi pelaku kasus pesan balas ' +
  'kirim antar teman guru siswa murid kelas sekolah').split(/\s+/));
function english(t) {
  if (t.length < 2 || !/[a-z]/i.test(t)) return false;
  if (/[{}<>]|=>|\(\)|\d(px|rem|ms|deg)\b|#[0-9a-f]{3,6}\b|^https?:|\.(js|css|png|mp3|json)$/i.test(t)) return false;
  const lw = t.split(/\s+/).map((w) => w.toLowerCase().replace(/[^a-z']/g, '')).filter(Boolean);
  if (!lw.length) return false;
  const id = lw.filter((w) => ID_WORDS.has(w)).length;
  if (id >= 2 || id / lw.length >= 0.2) return false;
  if (lw.length === 1 && !/^[A-Za-z][A-Za-z'’ -]*[a-z.!?]?$/.test(t)) return false;
  return true;
}

function files(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? files(path.join(dir, e.name)) : e.name.endsWith('.js') ? [path.join(dir, e.name)] : []);
}
// Gender of the nearest frame that says g: 'm'/'f' (read after the whole file is parsed).
const genderOf = (frames) => { for (let k = frames.length - 1; k >= 0; k--) if (frames[k].g) return frames[k].g; return null; };

function scan(slug) {
  const g = CONF[slug];
  const dir = path.join(ROOT, g.src);
  const lits = [], keys = [];
  for (const f of files(path.join(dir, 'js'))) {
    if (/kvoice\.js$/.test(f)) continue;
    const r = literals(fs.readFileSync(f, 'utf8'));
    const rel = path.relative(dir, f).split(path.sep).join('/');
    r.out.forEach((x) => { x.file = rel; x.g = genderOf(x.frames); delete x.frames; lits.push(x); });
    r.keys.forEach((x) => { x.file = rel; keys.push(x); });
  }
  return { g, dir, lits, keys };
}

// rule: { path: "steps.t" (suffix of the chain, * = any), file: "recipes/", call: "say", voice: "auto|f|m|both" }
function matches(rule, x) {
  if (rule.file && !x.file.includes(rule.file)) return false;
  if (rule.call && !(' ' + x.calls + ' ').includes(' ' + rule.call + ' ')) return false;
  if (rule.path) {
    const want = rule.path.split('.');
    const have = x.chain ? x.chain.split('.') : [];
    if (want.length > have.length) return false;
    const tail = have.slice(have.length - want.length);
    if (!want.every((w, k) => w === '*' || w === tail[k])) return false;
  }
  return true;
}

function harvest(slug, dump) {
  const { g, dir, lits, keys } = scan(slug);
  const jobs = new Map(); // v:h -> job
  const add = (raw, v, force) => {
    const text = KV.clean(raw);
    if (!force && !english(text)) return;
    const k = KV.key(text);
    if (!k) return;
    for (const voice of v === 'both' ? ['f', 'm'] : [v]) {
      const id = voice + ':' + KV.hash(k);
      if (!jobs.has(id)) jobs.set(id, { v: voice, h: KV.hash(k), text });
    }
  };
  const fallback = g.gendered ? 'both' : 'f';
  for (const x of lits) {
    if (x.tpl) continue;
    const rule = (g.rules || []).find((r) => matches(r, x));
    if (!rule) continue;
    let v = rule.voice || 'auto';
    if (v === 'auto') v = g.gendered ? (x.g || fallback) : 'f';
    add(x.s, v);
  }
  // Vocabulary words: keys of GLOSSARY / vocab objects and [[word|key]] markup (word-bank 🔊 uses the default voice).
  const owners = new Set(g.vocabOwners || ['GLOSSARY', 'vocab']);
  const notWords = new Set(['icon', 'name', 'id', 'd', 'ex', 'pos', 'def', 'tr', 'w']); // field names, not vocabulary
  keys.filter((k) => owners.has(k.owner) && !notWords.has(k.s)).forEach((k) => add(k.s, 'f'));
  for (const x of lits) for (const m of x.s.matchAll(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g)) { add(m[1], 'f'); if (m[2]) add(m[2], 'f'); }
  // Extra lines
  const extra = path.join(__dirname, 'extra', slug + '.txt');
  if (fs.existsSync(extra)) {
    for (const l of fs.readFileSync(extra, 'utf8').split(/\r?\n/)) {
      if (!l.trim() || l.startsWith('#')) continue;
      const m = l.match(/^\[(f|m|both)\]\s*(.*)$/);
      add(m ? m[2] : l, m ? m[1] : (g.gendered ? "both" : "f"), true);
    }
  }
  const list = [...jobs.values()];
  if (dump) list.forEach((j) => console.log(j.v, j.text));
  fs.mkdirSync(path.join(__dirname, 'jobs'), { recursive: true });
  fs.writeFileSync(path.join(__dirname, 'jobs', slug + '.json'), JSON.stringify(list));
  const chars = list.reduce((t, s) => t + s.text.length, 0);
  const m = list.filter((j) => j.v === 'm').length;
  console.log(`${slug.padEnd(16)} ${String(list.length).padStart(5)} clips (${m} male)  ${String(Math.round(chars / 1000)).padStart(4)}k chars`);
  return { n: list.length, chars };
}

function report(slug) {
  const { lits } = scan(slug);
  const groups = new Map();
  for (const x of lits) {
    if (x.tpl) continue;
    const t = KV.clean(x.s);
    if (!english(t)) continue;
    const k = `${x.file}  ${x.chain || '-'}${x.calls ? '  @' + x.calls : ''}${x.g ? '  g=' + x.g : ''}`;
    if (!groups.has(k)) groups.set(k, { n: 0, c: 0, ex: [] });
    const gr = groups.get(k); gr.n++; gr.c += t.length; if (gr.ex.length < 2) gr.ex.push(t.slice(0, 50));
  }
  console.log('### ' + slug);
  [...groups].sort((a, b) => b[1].c - a[1].c).forEach(([k, v]) => console.log(String(v.n).padStart(4), String(v.c).padStart(6), k.slice(0, 70).padEnd(70), '|', v.ex.join(' || ')));
}

if (require.main === module) {
  const a = process.argv.slice(2);
  if (a[0] === '--report') a.slice(1).forEach(report);
  else if (a[0] === '--dump') a.slice(1).forEach((s) => harvest(s, true));
  else {
    let n = 0, c = 0;
    for (const slug of Object.keys(CONF)) if (!a.length || a.includes(slug)) { const r = harvest(slug); n += r.n; c += r.chars; }
    console.log(`total: ${n} clips, ${Math.round(c / 1000)}k chars`);
  }
}
module.exports = { CONF };
