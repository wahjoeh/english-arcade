'use strict';
/* ============================================================
   DATA: stations, tiers, ranks, badges, the language lexicon
         (imperative verbs, connectors, adverbs, measurements),
         the caption checker, glossary and the handbook
   ============================================================ */
const PASS = 55;

const STATIONS = {
  order: { icon: '🛎️', name: 'Order in', title: 'A new order!', skills: 'Listening · Goal', hb: 'structure', tip: 'Dengarkan pesanannya, jawab satu pertanyaan, lalu pilih judul tujuan (goal).' },
  prep: { icon: '🧺', name: 'Prep', title: 'Prep station', skills: 'Vocabulary · Materials & measurements', hb: 'measure', tip: 'Ketuk benda, lalu ketuk nampannya. Yang tidak dibutuhkan tinggalkan di rak.' },
  cook: { icon: '🔥', name: 'Cook line', title: 'Cook line', skills: 'Reading · Steps & action verbs', hb: 'verbs', tip: 'Ketuk tiket langkah yang dikerjakan BERIKUTNYA, lalu pilih kata kerjanya.' },
  combo: { icon: '🔗', name: 'Combo', title: 'Connector combo', skills: 'Grammar · Connectors & adverbs', hb: 'features', tip: 'Isi kotak yang menyala dengan chip di bawah. Ketuk kotak lain untuk menggantinya.' },
  fix: { icon: '🩹', name: 'Fix it', title: 'Fix the recipe', skills: 'Grammar · Error hunting', hb: 'mistakes', tip: 'Ketuk baris yang salah, lalu pilih perbaikannya.' },
  film: { icon: '🎬', name: 'Film it', title: 'Film the tutorial', skills: 'Writing · Your own steps', hb: 'features', tip: 'Tulis 2–3 kalimat perintah sendiri, lalu cek.' },
};
const SKILLS = {
  listening: { icon: '🎧', name: 'Listening', id: 'Menyimak pesanan' },
  vocab: { icon: '🧺', name: 'Vocabulary', id: 'Bahan, alat, takaran & kata kerja' },
  reading: { icon: '📖', name: 'Reading', id: 'Urutan langkah & struktur teks' },
  grammar: { icon: '🔧', name: 'Grammar', id: 'Imperative, connector, adverb' },
  writing: { icon: '✍️', name: 'Writing', id: 'Menulis langkah sendiri' },
};
const TIERS = {
  1: { name: 'Warung Kitchen', icon: '🍳', sub: 'Easy Indonesian food & drinks', lock: '', color: '#ff5a5f' },
  2: { name: 'DIY & Life Hacks', icon: '🛠️', sub: 'Make it, grow it, use it', lock: 'Serve any Warung Kitchen order to unlock', color: '#4cc9f0' },
  3: { name: 'Lab & Safety', icon: '🧪', sub: 'Experiments, first aid & digital safety', lock: 'Serve any DIY order to unlock', color: '#3ddc97' },
};
const TWISTS = {
  rush: { icon: '⚡', name: 'Rush hour', d: 'The pan heats up 60% faster. Double combo bonus!', id: 'Wajan lebih cepat panas. Bonus combo dua kali lipat!' },
  blackout: { icon: '🌑', name: 'Blackout', d: 'The lights go out on the cook line — the step tickets are read aloud only!', id: 'Lampu padam! Tiket langkah hanya dibacakan (listening).' },
};

const RANKS = [
  [0, 'Rookie Cook', '🥄'], [150, 'Home Cook', '🍳'], [400, 'Kitchen Creator', '📱'], [800, 'Rising Creator', '🌶️'],
  [1300, 'Trending Chef', '🔥'], [1900, 'Viral Chef', '🚀'], [2700, 'Verified Creator', '✅'], [3700, 'Master Chef Creator', '👑'],
];
const BADGES = {
  first: { icon: '🍽️', name: 'Order Up!', d: 'Post your first tutorial.' },
  three: { icon: '⭐', name: 'Chef’s Kiss', d: 'Get 3 stars on any order.' },
  noburn: { icon: '🧯', name: 'Cool Hands', d: 'Finish a cook line without burning anything.' },
  combo8: { icon: '🔥', name: 'Combo King', d: '8 correct answers in a row on one cook line.' },
  fixer: { icon: '🩹', name: 'Recipe Doctor', d: 'Fix every error in a viewer’s recipe with no wrong taps.' },
  caption: { icon: '🎬', name: 'Caption Pro', d: 'Write a tutorial caption that passes every check.' },
  ears: { icon: '🎧', name: 'Sharp Ears', d: 'Answer an order without opening the text.' },
  rush: { icon: '⚡', name: 'Rush Survivor', d: 'Clear a Rush hour order.' },
  dark: { icon: '🌑', name: 'Lights Out', d: 'Clear a Blackout order.' },
  t1: { icon: '🍳', name: 'Warung Star', d: 'Serve every Warung Kitchen order.' },
  t2: { icon: '🛠️', name: 'Life Hacker', d: 'Serve every DIY & Life Hacks order.' },
  t3: { icon: '🧪', name: 'Safety Scientist', d: 'Serve every Lab & Safety order.' },
  endless: { icon: '♾️', name: 'Endless Energy', d: 'Serve 15 dishes in Endless Service.' },
  words: { icon: '📚', name: 'Word Collector', d: 'Collect 25 words in your Word Bank.' },
  doctor: { icon: '💗', name: 'Second Helping', d: 'Master 10 old mistakes in Practice.' },
  legend: { icon: '👑', name: 'Viral Legend', d: 'Get 3 stars on every order.' },
};

/* ---------- language lexicon ---------- */
const VERBS = new Set(('add apply ask avoid back bake beat bend blend boil break bring brush burst buy call change check choose chop clean close combine compare connect '
  + 'cook cool copy cover crack cut decorate dip do download drain draw drink drizzle drop dry enter fill find finish fold follow fry garnish get give glue go grate '
  + 'grill hang heat hold insert install keep knead leave let lift look make mark mash match measure melt mix move observe open order paste pay peel pick place plant protect record rest run '
  + 'poke pour prepare press pull push put rate read remove repeat rinse roll save scramble season see select send serve set shake share show sign slice soak spoon '
  + 'spread sprinkle squeeze stand start stick stir stir-fry store strain take tap taste tell think tie trim try turn type upload use visit wait wash watch water '
  + 'wear whisk wipe wrap write arrange attach blow chill crush double-check feel flip forget freeze grab knead lower measure microwave paint rub sand scoop scroll search separate shape sift simmer steam stack swipe switch tear toast transfer whip click confirm create lay scrub dry chop clip').split(' '));
const CONN_PHRASES = ['first of all', 'to begin with', 'to begin', 'to start', 'after that', 'after this', 'at last', 'first', 'firstly', 'second', 'secondly',
  'third', 'thirdly', 'then', 'next', 'afterwards', 'finally', 'lastly', 'meanwhile', 'now'];
const SUBORD = new Set(['when', 'while', 'once', 'if', 'before', 'after', 'as', 'until']);
const ADVERBS = new Set(['carefully', 'gently', 'slowly', 'quickly', 'well', 'thoroughly', 'finely', 'immediately', 'firmly', 'evenly', 'lightly', 'loosely',
  'properly', 'regularly', 'safely', 'completely', 'softly', 'neatly', 'tightly', 'briefly', 'constantly', 'occasionally', 'together', 'right', 'away',
  'straight', 'again', 'twice', 'daily', 'cold', 'warm', 'hot', 'until']);
const NUMWORDS = new Set(['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'fifteen', 'twenty', 'thirty',
  'half', 'quarter', 'dozen', 'hundred', 'few', 'pinch']);
const MEASURES = new Set(['cup', 'cups', 'glass', 'glasses', 'teaspoon', 'teaspoons', 'tablespoon', 'tablespoons', 'spoonful', 'ml', 'millilitres', 'milliliters',
  'litre', 'litres', 'liter', 'liters', 'gram', 'grams', 'g', 'kg', 'kilogram', 'kilograms', 'cm', 'centimetres', 'centimeters', 'mm', 'minute', 'minutes',
  'second', 'seconds', 'hour', 'hours', 'day', 'days', 'week', 'weeks', 'slice', 'slices', 'clove', 'cloves', 'piece', 'pieces', 'drop', 'drops', 'layer',
  'layers', 'bowl', 'bowls', 'plate', 'plates', 'sheet', 'sheets', 'strip', 'strips', 'handful', 'sachet', 'sachets', 'bottle', 'bottles', 'characters', 'times', 'metres', 'meters']);
const PRONOUNS = new Set(['you', 'we', 'i', 'it', 'they', 'he', 'she']);

/* Indonesian meaning of the verbs used as wrong choices, shown when one is picked */
const VERB_ID = {
  add: 'menambahkan', boil: 'merebus / mendidihkan', chill: 'mendinginkan', chop: 'mencincang', close: 'menutup (aplikasi/pintu)', crack: 'memecahkan', cut: 'memotong / menggunting',
  dip: 'mencelupkan', drain: 'meniriskan', drink: 'meminum', feel: 'merasakan / meraba', fold: 'melipat', forget: 'melupakan', freeze: 'membekukan', fry: 'menggoreng', glue: 'mengelem',
  melt: 'melelehkan', peel: 'mengupas', pick: 'memilih / memetik', pour: 'menuang', press: 'menekan', pull: 'menarik', repeat: 'mengulang', rinse: 'membilas', rub: 'menggosok',
  shake: 'mengocok / mengguncang', slice: 'mengiris', soak: 'merendam', spread: 'mengoleskan', squeeze: 'memeras', stir: 'mengaduk', tear: 'merobek', tie: 'mengikat', type: 'mengetik',
  wash: 'mencuci', call: 'menelepon', put: 'menaruh', fill: 'mengisi',
};
const verbMeaning = (v) => VERB_ID[String(v).toLowerCase()] || '';

/* -ing and -s forms, to build wrong (non-imperative) sentences */
const DOUBLE_FINAL = new Set(['chop', 'cut', 'stir', 'put', 'tap', 'dip', 'drop', 'rub', 'trim', 'wrap', 'flip', 'whip', 'grab']);
function ingForm(v) {
  v = String(v).toLowerCase();
  if (DOUBLE_FINAL.has(v)) return v + v.slice(-1) + 'ing';
  if (/ie$/.test(v)) return v.slice(0, -2) + 'ying';
  if (/[^e]e$/.test(v)) return v.slice(0, -1) + 'ing';
  return v + 'ing';
}
function sForm(v) {
  v = String(v).toLowerCase();
  if (/(s|sh|ch|x|o)$/.test(v)) return v + 'es';
  if (/[^aeiou]y$/.test(v)) return v.slice(0, -1) + 'ies';
  return v + 's';
}

/* "chopped" → "chop", "stirring" → "stir", "makes" → "make" … (null if not a known verb form) */
function baseOf(w) {
  w = String(w).toLowerCase();
  if (VERBS.has(w)) return w;
  const tries = [];
  if (w.endsWith('ing')) { const s = w.slice(0, -3); tries.push(s, s + 'e', s.slice(0, -1)); }
  if (w.endsWith('ed')) { const s = w.slice(0, -2); tries.push(s, s + 'e', s.slice(0, -1), w.slice(0, -1)); if (s.endsWith('i')) tries.push(s.slice(0, -1) + 'y'); }
  if (w.endsWith('es')) tries.push(w.slice(0, -2));
  if (w.endsWith('ies')) tries.push(w.slice(0, -3) + 'y');
  if (w.endsWith('s')) tries.push(w.slice(0, -1));
  const irr = { took: 'take', made: 'make', did: 'do', done: 'do', gave: 'give', went: 'go', got: 'get', kept: 'keep', left: 'leave', held: 'hold', wrote: 'write', chose: 'choose', drew: 'draw', shook: 'shake', broke: 'break' };
  if (irr[w]) return irr[w];
  return tries.find((t) => VERBS.has(t)) || null;
}

const TOKRE = /[A-Za-z][A-Za-z'’-]*|\d+(?:[.,]\d+)?|\s+|[^A-Za-z\d\s]+/g;
/* analyse one sentence: is it an imperative step? which words are connectors, verbs, quantities, adverbs? */
function scanSentence(s) {
  const toks = String(s).match(TOKRE) || [];
  const words = []; toks.forEach((t, i) => { if (/^[A-Za-z]/.test(t)) words.push(i); });
  const cls = new Array(toks.length).fill('');
  const lw = (k) => (words[k] != null ? toks[words[k]].toLowerCase().replace(/’/g, "'") : '');
  let k = 0, conn = false;
  for (const p of CONN_PHRASES) {
    const ps = p.split(' ');
    if (ps.every((w, j) => lw(j) === w)) { ps.forEach((_, j) => { cls[words[j]] = 'hc'; }); k = ps.length; conn = true; break; }
  }
  if (SUBORD.has(lw(k))) {
    const start = words[k];
    const ci = toks.findIndex((t, i) => i > start && t.includes(','));
    if (ci > -1) { cls[start] = 'hc'; while (k < words.length && words[k] < ci) k++; }
  }
  if (lw(k) === 'please') k++;
  if (lw(k) === 'do' && lw(k + 1) === 'not') { cls[words[k]] = 'hv'; cls[words[k + 1]] = 'hv'; k += 2; }
  else if (lw(k) === "don't" || lw(k) === 'never' || lw(k) === 'always') { cls[words[k]] = 'hv'; k++; }
  while (k < words.length && !VERBS.has(lw(k)) && (ADVERBS.has(lw(k)) || (lw(k).endsWith('ly') && lw(k).length > 4))) { cls[words[k]] = 'ha'; k++; }
  const w = lw(k);
  let imp = 'none', verb = '';
  if (VERBS.has(w)) { imp = 'ok'; verb = w; cls[words[k]] = 'hv'; }
  else if (w && baseOf(w)) { imp = 'form'; verb = baseOf(w); cls[words[k]] = 'hx'; }
  else if (PRONOUNS.has(w)) imp = 'subject';
  // the rest of the sentence
  let youWill = false;
  for (let j = 0; j < words.length; j++) {
    const i = words[j], lo = lw(j);
    if (lo === 'you' && (/^(will|must|should)$/.test(lw(j + 1)) || (/^(have|need)$/.test(lw(j + 1)) && lw(j + 2) === 'to') || (lw(j + 1) === 'are' && lw(j + 2) === 'going'))) { youWill = true; cls[i] = 'hx'; cls[words[j + 1]] = 'hx'; if (lw(j + 2) === 'to') cls[words[j + 2]] = 'hx'; continue; }
    if (cls[i]) continue;
    if (lo === 'then' || lo === 'next' || lo === 'finally') cls[i] = 'hc';
    else if ((lw(j - 1) === 'and' || lw(j - 1) === 'then' || lw(j - 1) === 'or') && VERBS.has(lo) && j > k) cls[i] = 'hv';
    else if (NUMWORDS.has(lo) || MEASURES.has(lo)) cls[i] = 'hq';
    else if (ADVERBS.has(lo) || (/^(carefully|gently|slowly|quickly|finely|thoroughly|firmly|evenly|lightly|loosely|properly|regularly|safely|completely|softly|neatly|tightly)$/.test(lo))) cls[i] = 'ha';
  }
  toks.forEach((t, i) => { if (/^\d/.test(t) || /^°/.test(t)) cls[i] = cls[i] || 'hq'; });
  const html = toks.map((t, i) => (cls[i] ? `<span class="${cls[i]}">${esc(t)}</span>` : esc(t))).join('');
  const trimmed = String(s).trim();
  return {
    html, imp, verb, conn, youWill,
    hasQty: cls.includes('hq'), hasAdv: cls.includes('ha'),
    cap: /^[A-Z]/.test(trimmed), stop: /[.!]$/.test(trimmed),
  };
}
const splitSentences = (t) => String(t).trim().replace(/([.!?])\s+/g, '$1\n').split('\n').map((x) => x.trim()).filter(Boolean);
function highlightSteps(text) { return splitSentences(text).map((s) => scanSentence(s).html).join(' '); }

/* the "Film it" caption checker */
function checkCaption(text, r) {
  const sents = splitSentences(text);
  const scans = sents.map(scanSentence);
  const n = sents.length;
  const connCount = scans.filter((x) => x.conn).length + (String(text).match(/,\s*then\b/gi) || []).length;
  const keys = (r && r.film && r.film.keys) || [];
  const onTopic = keys.some((k) => new RegExp('\\b' + k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i').test(text));
  const badImp = scans.find((x) => x.imp !== 'ok');
  let impTip = 'Mulai setiap langkah dengan kata kerja perintah (Boil, Pour, Cut…), boleh didahului connector: “First, boil …”.';
  if (badImp && badImp.imp === 'form') impTip = `Pakai bentuk dasar (V1): “${badImp.verb}”, bukan “${badImp.verb}ed / ${badImp.verb}s / ${badImp.verb}ing”.`;
  if (badImp && badImp.imp === 'subject') impTip = 'Kalimat perintah tidak memakai subjek (You / We / I). Langsung mulai dengan kata kerja: “Pour the water.”';
  const checks = [
    { ok: n >= 2 && n <= 4, label: 'Write 2–3 steps (one sentence each, 4 at most)', tip: n < 2 ? 'Tulis minimal 2 langkah. Akhiri setiap langkah dengan titik.' : 'Cukup 2–3 langkah saja untuk caption.' },
    { ok: n > 0 && scans.every((x) => x.cap && x.stop), label: 'Capital letter at the start, full stop at the end', tip: 'Setiap kalimat diawali huruf kapital dan diakhiri titik (.).' },
    { ok: n > 0 && !badImp, label: 'Every step starts with an imperative verb', tip: impTip },
    { ok: connCount >= Math.min(2, Math.max(1, n)), label: 'Sequence connectors (First, Then, Next, Finally…)', tip: 'Pakai connector urutan: First, … Then, … Finally, …' },
    { ok: scans.some((x) => x.hasQty || x.hasAdv), label: 'A quantity or an adverb (two cups, for 5 minutes, gently…)', tip: 'Tambahkan takaran/angka (200 ml, two spoons) atau adverb (gently, carefully, until golden).' },
    { ok: !scans.some((x) => x.youWill), label: 'No “you will / you must / you should”', tip: 'Procedure text memakai imperative langsung, bukan “You will…/You must…”.' },
    { ok: onTopic, label: 'On topic (mentions this tutorial’s things)', tip: 'Sebutkan bahan/alat/benda dari tutorial ini: ' + keys.slice(0, 5).join(', ') + '.' },
  ];
  return { checks, passed: checks.filter((c) => c.ok).length, total: checks.length, html: scans.map((x) => x.html).join(' ') };
}

/* sequence connectors for the Connector Combo */
const CONN = {
  start: ['First', 'To begin'],
  mid: ['Then', 'Next', 'After that'],
  end: ['Finally', 'Lastly'],
};
const CONN_DECOYS = {
  However: 'However menunjukkan pertentangan (namun), bukan urutan langkah.',
  Because: 'Because menyatakan alasan (karena), bukan urutan langkah.',
  'In conclusion': 'In conclusion dipakai untuk menyimpulkan teks eksposisi, bukan untuk langkah resep.',
  Yesterday: 'Yesterday menunjuk masa lampau (recount). Procedure text memakai imperative / simple present.',
  'Once upon a time': 'Itu pembuka narrative (dongeng), bukan procedure text.',
};
function connKind(c) { return CONN.start.includes(c) ? 'start' : CONN.mid.includes(c) ? 'mid' : CONN.end.includes(c) ? 'end' : 'decoy'; }
function connWhy(chosen, pos, last) {
  const want = pos === 0 ? 'start' : pos === last ? 'end' : 'mid';
  const k = connKind(chosen);
  if (k === want) return '';
  if (k === 'decoy') return CONN_DECOYS[chosen] || 'Itu bukan connector urutan.';
  if (want === 'start') return 'Langkah pertama dibuka dengan First / To begin.';
  if (want === 'end') return 'Langkah terakhir paling tepat diberi Finally / Lastly.';
  if (k === 'start') return '“' + chosen + '” hanya untuk langkah pertama.';
  return '“' + chosen + '” hanya untuk langkah terakhir. Untuk langkah tengah pakai Then / Next / After that.';
}
/* 0 = wrong, 1 = acceptable but not the best, 2 = best */
function connScore(chosen, pos, last) {
  if (!connWhy(chosen, pos, last)) return 2;
  return pos === last && connKind(chosen) === 'mid' ? 1 : 0;
}
function defaultConn(i, n) { return i === 0 ? 'First' : i === n - 1 ? 'Finally' : ['Then', 'Next', 'After that'][(i - 1) % 3]; }
const lowerFirstWord = (s) => (/^[A-Z][a-z]/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s);
const withConn = (c, t) => (c ? c + ', ' + lowerFirstWord(t) : t);

/* blank the action verb of a step: returns [before, verb, after] */
function splitVerb(step) {
  const re = new RegExp('\\b' + step.v.replace(/[-]/g, '\\-') + '\\b', 'i');
  const m = re.exec(step.t);
  if (!m) return [step.t, '', ''];
  return [step.t.slice(0, m.index), step.t.slice(m.index, m.index + m[0].length), step.t.slice(m.index + m[0].length)];
}

/* ---------- glossary: action verbs & measurement words ---------- */
const GLOSSARY = {
  boil: { d: 'to heat a liquid until it bubbles', id: 'merebus / mendidihkan', ex: 'Boil the water for two minutes.' },
  stir: { d: 'to move a spoon round and round in a liquid', id: 'mengaduk', ex: 'Stir the tea gently.' },
  chop: { d: 'to cut into small pieces with a knife', id: 'mencincang / memotong kecil', ex: 'Chop the onions finely.' },
  slice: { d: 'to cut into thin flat pieces', id: 'mengiris', ex: 'Slice the cucumber.' },
  peel: { d: 'to take the skin off fruit or vegetables', id: 'mengupas', ex: 'Peel the bananas.' },
  fry: { d: 'to cook in hot oil', id: 'menggoreng', ex: 'Fry the egg until golden.' },
  pour: { d: 'to make a liquid flow from a container', id: 'menuang', ex: 'Pour the milk into a glass.' },
  drain: { d: 'to remove liquid or oil from food', id: 'meniriskan', ex: 'Drain the fritters on a paper towel.' },
  dip: { d: 'to put something into a liquid quickly and take it out', id: 'mencelupkan', ex: 'Dip the banana into the batter.' },
  fold: { d: 'to bend paper or cloth so one part covers another', id: 'melipat', ex: 'Fold the paper in half.' },
  glue: { d: 'to stick things together with glue', id: 'mengelem / merekatkan', ex: 'Glue the two ends together.' },
  soak: { d: 'to leave something in water for some time', id: 'merendam', ex: 'Soak the seeds overnight.' },
  rinse: { d: 'to wash quickly with clean water', id: 'membilas', ex: 'Rinse the rice twice.' },
  crack: { d: 'to break an egg open', id: 'memecahkan (telur)', ex: 'Crack an egg into the bowl.' },
  drizzle: { d: 'to pour a little liquid in thin lines', id: 'menyiramkan sedikit-sedikit', ex: 'Drizzle condensed milk on top.' },
  squeeze: { d: 'to press something hard to get liquid out', id: 'memeras', ex: 'Squeeze half a lime.' },
  tablespoon: { d: 'a big spoon used to measure (about 15 ml)', id: 'sendok makan', ex: 'Add two tablespoons of sugar.' },
  teaspoon: { d: 'a small spoon used to measure (about 5 ml)', id: 'sendok teh', ex: 'Add a teaspoon of salt.' },
  pinch: { d: 'a very small amount you can hold between two fingers', id: 'sejumput', ex: 'Add a pinch of salt.' },
  clove: { d: 'one small piece of garlic', id: 'siung', ex: 'Chop two cloves of garlic.' },
  imperative: { d: 'a sentence that gives an instruction, starting with a verb', id: 'kalimat perintah', ex: 'Pour the water. / Do not touch the pan.' },
  goal: { d: 'the aim of a procedure text: what you will make or do', id: 'tujuan', ex: 'Goal: How to Make Iced Sweet Tea' },
};

/* ---------- handbook (Bahasa Indonesia) ---------- */
const HANDBOOK = [
  { id: 'what', icon: '📘', title: 'Apa itu Procedure Text?', html: `
    <p><b>Procedure text</b> adalah teks yang menjelaskan <b>cara membuat, melakukan, atau menggunakan sesuatu</b> melalui langkah-langkah yang berurutan.</p>
    <p><b>Social function (tujuan komunikatif):</b> memberi petunjuk supaya pembaca bisa melakukan sesuatu dengan benar — misalnya resep masakan, cara membuat kerajinan, cara memakai aplikasi, petunjuk eksperimen, atau pertolongan pertama.</p>
    <p>Contoh di sekitar kita: resep di bungkus mi instan, tutorial TikTok/YouTube, manual HP, petunjuk P3K, langkah praktikum di lab.</p>
    <div class="hb-box">💡 Bedakan dengan <b>recount</b> (menceritakan pengalaman: <i>Yesterday I made tea…</i>), <b>report</b> (fakta umum: <i>Tea is a drink…</i>), dan <b>explanation</b> (proses alam/sosial: <i>How rain happens</i>).</div>` },
  { id: 'structure', icon: '🧱', title: 'Generic Structure', html: `
    <ol><li><b>Goal / Aim</b> — tujuan: apa yang akan dibuat atau dilakukan. Biasanya menjadi judul: <i>How to Make Iced Sweet Tea</i>.</li>
    <li><b>Materials / Ingredients</b> (dan <b>Tools / Equipment</b>) — bahan dan alat yang dibutuhkan, lengkap dengan <b>takaran</b>.</li>
    <li><b>Steps / Method</b> — langkah-langkah berurutan, biasanya bernomor atau memakai connector (First, Then, Finally).</li></ol>
    <p>Beberapa teks juga punya bagian penutup opsional (<i>Serve and enjoy!</i>) atau catatan keamanan (<i>Do not drink the filtered water.</i>).</p>` },
  { id: 'features', icon: '🔤', title: 'Language Features', html: `
    <ul><li><b>Imperative sentences</b> (kalimat perintah) — diawali kata kerja bentuk dasar (V1): <span class="hv">Boil</span> the water. Negatif: <span class="hv">Do not</span> / <span class="hv">Never</span> + V1.</li>
    <li><b>Action verbs</b> — kata kerja tindakan: chop, stir, pour, fry, fold, glue, cut, tap, soak…</li>
    <li><b>Sequence connectors</b> — <span class="hc">First</span>, <span class="hc">Then</span>, <span class="hc">Next</span>, <span class="hc">After that</span>, <span class="hc">Finally</span>.</li>
    <li><b>Adverbs</b> — cara (manner): <span class="ha">gently</span>, <span class="ha">carefully</span>, <span class="ha">slowly</span>; waktu/durasi: <span class="ha">for five minutes</span>, <span class="ha">until golden</span>, <span class="ha">immediately</span>.</li>
    <li><b>Numbers & measurements</b> — <span class="hq">two</span> <span class="hq">cups</span> of, <span class="hq">a teaspoon</span> of, <span class="hq">200 ml</span>, <span class="hq">10 cm</span>.</li>
    <li><b>Simple present</b> — untuk catatan/penjelasan: <i>The tea tastes better when it is cold.</i></li></ul>
    <p>Warna di dalam game: <span class="hv">verb</span> · <span class="hc">connector</span> · <span class="hq">quantity</span> · <span class="ha">adverb</span> · <span class="hx">kesalahan</span>.</p>` },
  { id: 'verbs', icon: '🔪', title: 'Action Verbs', html: `
    <div class="hb-grid">${[['boil', 'merebus'], ['stir', 'mengaduk'], ['chop', 'mencincang'], ['slice', 'mengiris'], ['peel', 'mengupas'], ['fry', 'menggoreng'], ['pour', 'menuang'], ['drain', 'meniriskan'], ['dip', 'mencelup'], ['crack', 'memecahkan telur'], ['mix', 'mencampur'], ['heat', 'memanaskan'], ['cut', 'memotong'], ['fold', 'melipat'], ['glue', 'mengelem'], ['draw', 'menggambar'], ['soak', 'merendam'], ['plant', 'menanam'], ['tap', 'mengetuk (layar)'], ['type', 'mengetik'], ['rinse', 'membilas'], ['cover', 'menutup']].map(([e, i]) => `<span><b>${e}</b> ${i}</span>`).join('')}</div>
    <div class="hb-box">⚠️ Fry ≠ boil: <i>fry</i> memakai minyak, <i>boil</i> memakai air mendidih. Chop (potong kecil-kecil) ≠ slice (iris tipis) ≠ peel (kupas kulit).</div>` },
  { id: 'measure', icon: '🥄', title: 'Takaran & Measurement', html: `
    <p>Benda <b>uncountable</b> (gula, air, tepung, minyak) diukur dengan wadah/satuan:</p>
    <ul><li><span class="hq">a cup of</span> water · <span class="hq">two glasses of</span> milk · <span class="hq">300 ml of</span> water</li>
    <li><span class="hq">a teaspoon of</span> salt · <span class="hq">two tablespoons of</span> sugar · <span class="hq">a pinch of</span> salt</li>
    <li><span class="hq">two cloves of</span> garlic · <span class="hq">a slice of</span> bread · <span class="hq">100 grams of</span> flour</li></ul>
    <p>Benda <b>countable</b> cukup diberi angka: <i>two eggs, three shallots, four bananas</i>.</p>
    <div class="hb-box">❌ <i>three sugars, a slice of water, two cups of eggs</i> → ✅ <i>three spoons of sugar, a glass of water, two eggs</i></div>` },
  { id: 'mistakes', icon: '🩹', title: 'Kesalahan Umum', html: `
    <table class="hb-t"><tr><th>❌ Salah</th><th>✅ Benar</th><th>Kenapa</th></tr>
    <tr><td>You must to chop the onions.</td><td>Chop the onions.</td><td>Imperative langsung dengan V1; “must to” juga salah grammar.</td></tr>
    <tr><td>Chopped the onions.</td><td>Chop the onions.</td><td>Pakai bentuk dasar, bukan V2/V3.</td></tr>
    <tr><td>Stirring the tea.</td><td>Stir the tea.</td><td>Bukan -ing.</td></tr>
    <tr><td>Don’t to touch the pan.</td><td>Don’t touch the pan.</td><td>Negatif: Don’t + V1 (tanpa to).</td></tr>
    <tr><td>Finally, boil the water. (langkah 1)</td><td>First, boil the water.</td><td>Connector harus sesuai urutan.</td></tr>
    <tr><td>Fry the bananas. (tanpa minyak di daftar bahan)</td><td>Ingredients: … cooking oil</td><td>Semua bahan di langkah harus ada di daftar.</td></tr></table>` },
  { id: 'example', icon: '📄', title: 'Contoh Teks Berlabel', html: `
    <div class="hb-ex"><p><span class="tag tag-g">Goal</span> <b>How to Make Iced Sweet Tea</b></p>
    <p><span class="tag tag-m">Ingredients</span> two tea bags · three tablespoons of sugar · 300 ml of hot water · a glass of ice cubes<br><span class="tag tag-m">Tools</span> a kettle · a tall glass · a spoon</p>
    <p><span class="tag tag-s">Steps</span><br>
    1. <span class="hc">First</span>, <span class="hv">boil</span> <span class="hq">300 ml</span> of water in a kettle.<br>
    2. <span class="hc">Then</span>, <span class="hv">pour</span> the hot water into a tall glass.<br>
    3. <span class="hc">Next</span>, <span class="hv">put</span> <span class="hq">two</span> tea bags in the water and wait <span class="ha">for three minutes</span>.<br>
    4. <span class="hc">After that</span>, <span class="hv">add</span> <span class="hq">three tablespoons</span> of sugar and stir <span class="ha">gently</span>.<br>
    5. <span class="hc">Finally</span>, <span class="hv">fill</span> the glass with ice cubes and serve <span class="ha">immediately</span>.</p></div>` },
];
