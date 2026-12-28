'use strict';
/* ============================================================
   GRAMMAR ENGINE: verb forms, clause-tense detection,
   conditional analysis, glitch explanations, contraction-aware
   answer matching and the "Write your multiverse" checker.
   Pure logic (no DOM) so the validator can run it in node.
   ============================================================ */

/* ---------- irregular verbs: base past participle ---------- */
const IRREG_LIST = ('be was been|have had had|do did done|go went gone|get got got|make made made|take took taken|see saw seen|know knew known|'
  + 'eat ate eaten|drink drank drunk|give gave given|come came come|become became become|buy bought bought|bring brought brought|think thought thought|'
  + 'tell told told|say said said|find found found|leave left left|feel felt felt|keep kept kept|meet met met|pay paid paid|sell sold sold|send sent sent|'
  + 'spend spent spent|stand stood stood|understand understood understood|win won won|lose lost lost|forget forgot forgotten|write wrote written|'
  + 'drive drove driven|ride rode ridden|fly flew flown|grow grew grown|throw threw thrown|wear wore worn|wake woke woken|sleep slept slept|'
  + 'oversleep overslept overslept|swim swam swum|sing sang sung|run ran run|begin began begun|break broke broken|choose chose chosen|fall fell fallen|'
  + 'hide hid hidden|speak spoke spoken|steal stole stolen|catch caught caught|teach taught taught|fight fought fought|hear heard heard|hold held held|'
  + 'lend lent lent|put put put|cut cut cut|let let let|set set set|hit hit hit|read read read|shut shut shut|cost cost cost|hurt hurt hurt|'
  + 'build built built|learn learnt learnt|burn burnt burnt|freeze froze frozen|mean meant meant|sit sat sat|feed fed fed|light lit lit|shine shone shone|'
  + 'show showed shown|draw drew drawn|blow blew blown|forgive forgave forgiven|bite bit bitten|shake shook shaken|ring rang rung|sink sank sunk|'
  + 'lead led led|dig dug dug|hang hung hung|spread spread spread|split split split|quit quit quit|bet bet bet|upset upset upset|beat beat beaten|'
  + 'rise rose risen|mistake mistook mistaken|overhear overheard overheard|swing swung swung|stick stuck stuck|sweep swept swept|deal dealt dealt|'
  + 'bend bent bent|lie lay lain|prove proved proven|tear tore torn|wind wound wound|undo undid undone|overeat overate overeaten|rebuild rebuilt rebuilt').split('|');
const BASE = new Set(), PAST = new Map(), PP = new Map();
IRREG_LIST.forEach((row) => { const [b, p, pp] = row.split(' '); BASE.add(b); PAST.set(p, b); PP.set(pp, b); });
PAST.set('were', 'be'); PP.set('gotten', 'get');
/* words ending in -ed that are not past forms, or are normally adjectives */
const ED_NOT = new Set(['bed', 'shed', 'red', 'wed', 'hundred', 'sacred', 'naked', 'wicked', 'beloved', 'tired', 'bored', 'excited', 'interested', 'worried',
  'scared', 'surprised', 'confused', 'married', 'crowded', 'talented', 'skilled', 'used', 'advanced', 'detailed', 'experienced', 'limited', 'unlimited',
  'colored', 'coloured', 'salted', 'frightened', 'amazed', 'annoyed', 'pleased', 'satisfied', 'embarrassed', 'disappointed', 'relaxed', 'stressed',
  'sacred', 'ragged', 'rugged', 'kindred', 'speed', 'seed', 'need', 'feed', 'indeed', 'hatred', 'sled', 'shred', 'bled', 'naked', 'fried', 'tied']);
const isRegEd = (w) => /^[a-z]{2,}ed$/.test(w) && !/eed$/.test(w) && !ED_NOT.has(w) && !/^un[a-z]+ed$/.test(w);
const isPP = (w) => PP.has(w) || isRegEd(w);
const isPastV = (w) => PAST.has(w) || isRegEd(w);
const pastOnly = (w) => PAST.has(w) && !BASE.has(w) && !PP.has(w);
const ppOnly = (w) => PP.has(w) && !BASE.has(w) && !PAST.has(w);

const PRON = new Set(['i', 'you', 'he', 'she', 'it', 'we', 'they']);
const DET = new Set(['my', 'your', 'his', 'her', 'our', 'their', 'the', 'a', 'an', 'this', 'that', 'these', 'those', 'its', 'some', 'every', 'no']);
const SUBJ_START = new Set([...PRON, ...DET, 'people', 'everyone', 'everybody', 'nobody', 'someone', 'somebody', 'students', 'life', 'there', 'anyone', 'water', 'plants']);
const ADV = new Set(['not', 'never', 'always', 'probably', 'definitely', 'certainly', 'still', 'also', 'really', 'just', 'surely', 'even', 'ever', 'soon', 'already', 'only', 'all', 'both', 'so', 'easily', 'immediately', 'then', 'usually', 'often', 'happily', 'gladly', 'actually', 'quickly']);
const LINK = new Set(['am', 'is', 'are', 'was', 'were', 'be', 'been', 'feel', 'feels', 'felt', 'get', 'gets', 'got', 'look', 'looks', 'seem', 'seems', 'become', 'becomes', 'very', 'so', 'too', 'a', 'an', 'the', 'more', 'most', 'really', 'quite']);
const IMP = new Set(['call', 'tell', 'contact', 'report', 'ask', 'take', 'bring', 'send', 'wait', 'come', 'go', 'let', 'check', 'visit', 'text', 'try', 'use', 'remember',
  'keep', 'stay', 'wear', 'drink', 'turn', 'press', 'put', 'close', 'open', 'give', 'help', 'follow', 'pay', 'sit', 'listen', 'read', 'write', 'look', 'please',
  'switch', 'charge', 'save', 'leave', 'buy', 'return', 'show', 'inform', 'join', 'stop', 'be', 'eat', 'do', 'don\'t', 'never', 'find', 'meet', 'clean']);
const MODAL_W = new Set(['will', 'can', 'may', 'must', 'shall']);
const MODAL_D = new Set(['would', 'could', 'might']);
const NOT_BASE_ING = new Set(['bring', 'sing', 'ring', 'swing', 'sting', 'cling', 'fling', 'string', 'spring', 'king', 'thing']);

const NOUNISH = new Set(('fun time money breakfast lunch dinner homework enough more less fewer lots plenty nothing everything something anything many much any no some to two three free '
  + 'extra better great peace power food courage friends work plan plans dream dreams help rest hope practice access love trouble need water sleep talent faith fear class exam exams test tests').split(' '));
/* common regular verbs (base form): used to tell "had study" / "she go" / "will happy" apart from correct forms */
const REGV = new Set(('accept achieve act add admire admit advise agree allow annoy answer apologise apologize appear apply appreciate argue arrive ask attend avoid bake beg behave believe belong boil book borrow brush burn bury call camp cancel care carry '
  + 'celebrate change charge chase chat check choke clap clean climb close collect compete complain complete concentrate confess connect contact continue contribute cook copy correct cough count cover crash create cry cycle dance decide decorate '
  + 'delay delete deliver depend deserve destroy develop die disagree disappear disappoint discover discuss dislike donate download drag dream dress drop dry earn encourage end enjoy enter escape exercise expand explain explore express fail faint fill '
  + 'finish fix float follow forgive freeze fry gain graduate greet guess handle happen hate heat help hope hug hurry hunt ignore imagine improve include increase inform install invent invite join joke jump kick kill kiss knock laugh learn lie like '
  + 'listen live lock look love manage march marry melt mention mess miss mix move need notice obey offer open order organise organize own pack paint park participate pass perform phone pick plan plant play please post practise practice pray '
  + 'prefer prepare press print promise protect provide pull punish push rain raise reach realise realize receive recommend record recycle reduce refuse regret relax remember remind remove rent repair repeat replace reply report rescue respect rest '
  + 'return review ruin rush save score scream search seem share shop shout sign skip slip smell smile snow solve sound sprint stay stop stream struggle study submit succeed suffer suggest support surprise switch talk taste thank tidy tie touch train '
  + 'translate travel treat trust try turn type upload use visit vote wait walk want warn wash waste watch water weigh win wipe wish wonder work worry').split(' '));
/* words that are nouns as often as verbs: only a verb straight after a pronoun or a plural noun */
const NOUNV = new Set(('phone water plant plants play work rain snow help test train park cook travel sleep drink drinks need plan dream book ride order call text score heat light show watch match change end start fall look talk walk run post charge cost care '
  + 'record report review shop stream surprise taste touch type use visit vote wish rest exercise dance hope love like dress kick kiss laugh lie march order pack paint pick print promise return share sign smell smile sound step stop support switch trust '
  + 'turn wait wash waste own open close clean dry free set cut hit put bet cry fish catch throw win lead fight break hurt bite blow deal hold practice study exam works plays shows rains').split(' '));
const ADJ = new Set(('happy sad rich poor late tired hungry thirsty angry sick ill famous proud healthy smart clever strong weak sleepy bored busy lazy brave shy confused afraid scared sorry ready able absent lucky unhappy tall short beautiful handsome '
  + 'successful careful careless diligent excited worried disappointed bad good safe popular nervous dizzy fat thin hot cold wet lonely calm honest jealous surprised embarrassed stressed active invisible okay ok').split(' '));
const AUXF = new Set(['am', 'is', 'are', 'was', 'were', 'do', 'does', 'did', 'has', 'have', 'had', 'can', 'could', 'may', 'might', 'must', 'shall', 'should', 'will', 'would']);
const LEAD = new Set(['then', 'so', 'and', 'but', 'maybe', 'perhaps', 'probably', 'definitely', 'surely', 'of', 'course', 'honestly', 'because', 'well', 'actually', 'personally', 'today', 'tomorrow', 'yesterday', 'now', 'tonight', 'sometimes', 'usually', 'also', 'for', 'example', 'however', 'therefore', 'luckily', 'sadly']);
const PLURAL = new Set(['people', 'children', 'men', 'women', 'police', 'mice', 'feet', 'teeth', 'fish', 'both', 'many', 'some', 'all', 'most', 'others', 'anyone', 'team', 'family', 'class', 'data', 'staff']);
const isBaseV = (w) => (BASE.has(w) || REGV.has(w)) && w !== 'be';
/* 3rd person form (goes, studies, watches) → its base verb, or '' */
function stem3(w) {
  if (w === 'has') return 'have'; if (!/s$/.test(w) || /ss$/.test(w)) return '';
  const c = [w.slice(0, -1)]; if (/es$/.test(w)) c.push(w.slice(0, -2)); if (/ies$/.test(w)) c.push(w.slice(0, -3) + 'y');
  return c.find(isBaseV) || '';
}
/* first finite verb of a clause: { i, k } with k = aux · past · pp · amb · pres · pres3 · adj, or null */
function finite(W, s = 0) {
  while (LEAD.has(W[s])) s++;
  for (let i = s; i < W.length; i++) {
    const w = W[i];
    if (AUXF.has(w)) return { i, k: 'aux', w };
    if (i === s || ADV.has(w)) continue;
    let p = i - 1; while (p > s && ADV.has(W[p])) p--;
    const prev = W[p], pron = PRON.has(prev);
    if (pron && ADJ.has(w)) return { i, k: 'adj', w };
    if (DET.has(prev)) { if (!(pron && isBaseV(w))) continue; }
    const pluralish = pron || (/[^s]s$/.test(prev) && !/(us|is)$/.test(prev)) || SUBJ_START.has(prev) && !DET.has(prev);
    if (PAST.has(w) && BASE.has(w)) { if (NOUNV.has(w) && !pluralish) continue; return { i, k: 'amb', w }; }
    if ((PAST.has(w) || isRegEd(w)) && !LINK.has(prev)) return { i, k: 'past', w };
    if (ppOnly(w) && pron) return { i, k: 'pp', w };
    if (w === 'like' && !pron && !PLURAL.has(prev)) continue;
    if (isBaseV(w) && (!NOUNV.has(w) || pluralish)) return { i, k: 'pres', w };
    if (stem3(w) && (!NOUNV.has(w) || pluralish) && !(NOUNV.has(stem3(w)) && DET.has(W[p - 1]) && W[i + 1] && (AUXF.has(W[i + 1]) || isPastV(W[i + 1]) || stem3(W[i + 1]) || isBaseV(W[i + 1])))) return { i, k: 'pres3', w };
  }
  return null;
}
/* subject–verb agreement in the present: "she go", "they has", "my mother don't" */
function agreeBad(W, f, s = 0) {
  if (!f) return false;
  while (LEAD.has(W[s])) s++;
  let p = f.i - 1; while (p > s && ADV.has(W[p])) p--;
  if (p < s) return false;
  const subj = W[p], w = f.w;
  const baseForm = f.k === 'pres' || ['have', 'do', 'are', 'am'].includes(w), sForm = f.k === 'pres3' || ['has', 'does', 'is'].includes(w);
  if (!baseForm && !sForm) return false;
  if (p > s && PRON.has(subj)) return false; // "my sister and I"
  if (PRON.has(subj)) {
    if (['he', 'she', 'it'].includes(subj)) return baseForm;
    if (w === 'am') return subj !== 'i';
    if (w === 'are') return subj === 'i';
    return sForm;
  }
  if (['everyone', 'everybody', 'nobody', 'someone', 'somebody', 'anyone', 'water'].includes(subj) && p === s) return baseForm;
  if (PLURAL.has(subj)) return false;
  const plural = /[^su]s$/.test(subj) && !/(ss|us|is|news|maths)$/.test(subj);
  // one noun, or determiner + one noun
  if (p === s || (p === s + 1 && DET.has(W[s]) && !['some', 'these', 'those', 'no'].includes(W[s]))) {
    if (plural) return sForm && p === s + 1;
    return baseForm && (w === 'have' || w === 'do' || w === 'are' || !NOUNV.has(w));
  }
  return false;
}
/* a verb after "had" / "would have" that should have been V3 */
const wantsPP = (w) => !!w && !isPP(w) && !NOUNISH.has(w) && !DET.has(w) && !PRON.has(w) && (pastOnly(w) || isBaseV(w) || !!stem3(w));
/* a word right after a modal should be the base form (V1) */
function looksBase(w) {
  if (!w) return false;
  if (BASE.has(w)) return true;
  if (PAST.has(w) || PP.has(w) || isRegEd(w) || AUXF.has(w) || w === 'to') return false;
  if (/ing$/.test(w) && w.length > 4 && !NOT_BASE_ING.has(w)) return false;
  if (/[^su]s$/.test(w) && !/(ss|us|is)$/.test(w)) return false;
  return true;
}
/* index of the verb after a subject that starts at index s (inversion, questions) */
function verbAfterSubject(W, s) {
  let k = s;
  if (DET.has(W[k])) { k += 2; while (W[k] && W[k + 1] && k < s + 4 && !isBaseV(W[k]) && !isPP(W[k]) && !isPastV(W[k]) && !ADJ.has(W[k]) && W[k] !== 'to' && W[k] !== 'been' && !/s$/.test(W[k])) k++; } else k += 1;
  while (W[k] && ADV.has(W[k])) k++;
  return k;
}
/* flags shared by both clauses for the word(s) after an auxiliary */
const BE_V1 = new Set(('go eat study come buy agree want need know have get learn sleep win pass help play join visit travel bring make take give see write do try happen cry fail arrive become feel think say tell').split(' '));
function auxFlags(W, i, flags) {
  const w = W[i]; let j = i + 1; while (W[j] && ADV.has(W[j])) j++;
  const n = W[j];
  if (['do', 'does', 'did'].includes(w) && n && W[j - 1] === 'not' && !looksBase(n)) flags.push('baseAfterDid');
  if (['am', 'is', 'are', 'was', 'were'].includes(w) && n && (BE_V1.has(n) || ((n === 'rain' || n === 'snow') && W[i - 1] === 'it'))) flags.push('beV1');
  return j;
}

/* ---------- tokenising ---------- */
function tokenize(s) {
  const parts = String(s).match(/[A-Za-z’'-]+|\d+(?:[.,]\d+)*[%°]?[A-Za-z]*|[^\sA-Za-z\d]|\s+/g) || [];
  let wi = 0;
  return parts.map((t) => {
    const isW = /^[A-Za-z’'-]+$/.test(t) || /^\d/.test(t);
    return { t, isW, wi: isW ? wi++ : -1 };
  });
}
/* expand contractions; each item keeps the index (o) of the sentence word it came from */
function expandWords(list) { // list: [{w (lower), o}]
  const out = [];
  list.forEach(({ w, o }) => {
    w = w.replace(/’/g, "'");
    const push = (...xs) => xs.forEach((x) => out.push({ w: x, o }));
    if (w === "won't") push('will', 'not');
    else if (w === "can't" || w === 'cannot') push('can', 'not');
    else if (w === "shan't") push('shall', 'not');
    else if (/n't$/.test(w)) push(w.slice(0, -3), 'not');
    else if (/'ve$/.test(w)) { const st = w.slice(0, -3); if (/'d$/.test(st)) push(st.slice(0, -2), "'d", 'have'); else push(st, 'have'); }
    else if (/'ll$/.test(w)) push(w.slice(0, -3), 'will');
    else if (/'d$/.test(w)) push(w.slice(0, -2), "'d");
    else if (/'re$/.test(w)) push(w.slice(0, -3), 'are');
    else if (/'m$/.test(w)) push(w.slice(0, -2), 'am');
    else if (/'s$/.test(w)) { const st = w.slice(0, -2); if (['he', 'she', 'it', 'that', 'there', 'what', 'who', 'here'].includes(st)) push(st, 'is'); else push(st); }
    else if (/s'$/.test(w)) push(w.slice(0, -1));
    else if (/'$/.test(w)) push(w.slice(0, -1));
    else push(w);
  });
  // resolve 'd → had (before a past participle) or would
  out.forEach((x, i) => {
    if (x.w !== "'d") return;
    let j = i + 1; while (out[j] && ADV.has(out[j].w)) j++;
    const nx = out[j] ? out[j].w : '';
    x.w = (nx === 'better' || (isPP(nx) && !BASE.has(nx) && nx !== 'have')) ? 'had' : 'would';
  });
  return out;
}

/* ---------- clause forms ---------- */
/* if-clause forms: pres · past · pp · should ;  result forms: pres · imp · will · would · wh · past · pperf */
function ifForm(ws, inv) {
  const W = ws.map((x) => x.w), flags = [], vp = [];
  if (inv) {
    const aux = W[0], k = verbAfterSubject(W, 1);
    if (aux === 'should') {
      const v = [0]; if (W[k]) { v.push(k); if (!looksBase(W[k])) flags.push('baseAfterShould'); }
      return { form: 'should', flags, vp: v };
    }
    if (aux === 'were') return { form: 'past', flags, vp: [0] };
    if (aux === 'was') { flags.push('wasInversion'); return { form: 'past', flags, vp: [0] }; }
    if (aux === 'had') {
      const v = [0];
      if (W[k] && (isPP(W[k]) || W[k] === 'been')) v.push(k);
      else if (W[k] && (pastOnly(W[k]) || isBaseV(W[k]) || stem3(W[k]))) { v.push(k); flags.push('ppAfterHad'); }
      return { form: 'pp', flags, vp: v };
    }
  }
  const f = finite(W);
  // will / would inside the if-clause
  const mi = f && (f.w === 'will' || f.w === 'would') ? f.i : -1;
  if (mi >= 0) {
    flags.push('modalInIf'); vp.push(mi); let j = mi + 1; while (W[j] && ADV.has(W[j])) j++; if (W[j]) vp.push(j);
    if (W[j] === 'have' && W[j + 1] && isPP(W[j + 1])) return { form: 'pp', flags, vp: vp.concat([j + 1]) };
    // "If it will rain" → the student meant a present-time condition; "If I would be" → past
    return { form: W[mi] === 'would' ? 'past' : 'pres', flags, vp };
  }
  if (!f) return { form: 'pres', flags, vp: [] };
  const i = f.i, w = f.w;
  if (f.k === 'aux') {
    const j = auxFlags(W, i, flags), n = W[j];
    if (w === 'had') {
      if (n && (isPP(n) || n === 'been')) return { form: 'pp', flags, vp: [i, j] };
      if (wantsPP(n)) { flags.push('ppAfterHad'); return { form: 'pp', flags, vp: [i, j] }; }
      return { form: 'past', flags, vp: [i] };
    }
    if (w === 'were') return { form: 'past', flags, vp: [i] };
    if (w === 'was') { flags.push('was'); return { form: 'past', flags, vp: [i] }; }
    if (['did', 'could', 'might'].includes(w)) return { form: 'past', flags, vp: n ? [i, j] : [i] };
    if (agreeBad(W, f)) flags.push('agree');
    const v = [i]; if (['do', 'does', 'can', 'may', 'must', 'should'].includes(w)) for (let k = i + 1; k <= j && W[k]; k++) v.push(k);
    return { form: 'pres', flags, vp: v };
  }
  if (f.k === 'adj') { flags.push('missBe'); return { form: 'amb', flags, vp: [i] }; }
  if (f.k === 'pp') { flags.push('ppAlone'); return { form: 'past', flags, vp: [i] }; }
  if (f.k === 'past') return { form: 'past', flags, vp: [i] };
  if (f.k === 'amb') return { form: 'amb', flags, vp: [i], agree: agreeBad(W, { i, w, k: 'pres' }) };
  if (agreeBad(W, f)) flags.push('agree');
  return { form: 'pres', flags, vp: [i] };
}

function resForm(ws) {
  const W = ws.map((x) => x.w), flags = [];
  const skip = (j) => { while (W[j] && ADV.has(W[j])) j++; return j; };
  let s = 0; while (LEAD.has(W[s]) || (s === 0 && ADV.has(W[s]) && W[s] !== 'never')) s++;
  // imperative (no subject): "call me", "please contact…", "don't worry"
  const w0 = W[s], w1 = W[s + 1];
  if (w0 === 'please' || (w0 === 'do' && w1 === 'not') || (w0 === 'never' && isBaseV(w1)) || (!PRON.has(w0) && !DET.has(w0) && (IMP.has(w0) || (isBaseV(w0) && (!NOUNV.has(w0) || DET.has(w1) || ['me', 'him', 'them', 'us', 'it', 'to', 'up', 'off', 'for'].includes(w1))))
    && !AUXF.has(w1) && !(stem3(w1) && !NOUNV.has(w1)))) {
    const v = w0 === 'please' || w0 === 'never' ? s + 1 : w0 === 'do' && w1 === 'not' ? s + 2 : s;
    return { form: 'imp', flags, vp: [v] };
  }
  const gi = W.findIndex((x, i) => x === 'going' && W[i + 1] === 'to');
  const m = W.findIndex((w) => MODAL_D.has(w) || MODAL_W.has(w) || w === 'should');
  if (gi >= 0 && (m < 0 || gi < m)) return { form: 'will', modal: 'will', flags, vp: [gi, gi + 1] };
  const f0 = finite(W, s);
  if (m >= 0 && (!f0 || f0.i >= m)) {
    const w = W[m], D = MODAL_D.has(w);
    let j = skip(m + 1);
    if (PRON.has(W[j]) && isBaseV(W[skip(j + 1)] || '') || (PRON.has(W[j]) && W[skip(j + 1)] === 'be')) j = skip(j + 1); // question: would you do
    else if (DET.has(W[j]) && W[j + 2] && looksBase(W[j + 2])) j = skip(j + 2);
    const n = W[j];
    if (n === 'have') {
      const k = skip(j + 1);
      if (W[k] && (isPP(W[k]) || W[k] === 'been')) {
        if (w === 'will' || w === 'shall') { flags.push('willHave'); return { form: 'will', modal: w, flags, vp: [m, j, k] }; }
        if (D || w === 'should') return { form: 'wh', modal: w, flags, vp: [m, j, k] };
      }
      // "would have more time" (have = main verb) vs "would have join" (V3 needed after would have)
      if (D && wantsPP(W[k])) { flags.push('ppAfterWouldHave'); return { form: 'wh', modal: w, flags, vp: [m, j, k] }; }
      return { form: D ? 'would' : 'will', modal: w, flags, vp: [m, j] };
    }
    if (ADJ.has(n)) flags.push('missBe');
    else if (n && !looksBase(n)) flags.push('baseAfterModal');
    else if (n === 'be') { const k = skip(j + 1); if (BE_V1.has(W[k]) || W[k] === 'rain') flags.push('beV1'); }
    return { form: D ? 'would' : 'will', modal: w, flags, vp: n ? [m, j] : [m] };
  }
  if (!f0) return { form: 'pres', flags, vp: [] };
  const i = f0.i, w = f0.w;
  if (f0.k === 'adj') { flags.push('missBe'); return { form: 'pres', flags, vp: [i] }; }
  if (f0.k === 'aux') {
    const j = auxFlags(W, i, flags);
    if (w === 'had') return isPP(W[j] || '') || W[j] === 'been' ? { form: 'pperf', flags, vp: [i, j] } : { form: 'past', flags, vp: [i] };
    if (['was', 'were', 'did'].includes(w)) return { form: 'past', flags, vp: [i] };
    if (agreeBad(W, f0, s)) flags.push('agree');
    return { form: 'pres', flags, vp: ['do', 'does'].includes(w) && W[j] ? [i, j] : [i] };
  }
  if (f0.k === 'past' || f0.k === 'pp') return { form: 'past', flags, vp: [i] };
  if (agreeBad(W, f0.k === 'amb' ? { i, w, k: 'pres' } : f0, s)) flags.push('agree');
  return { form: 'pres', flags, vp: [i] };
}

/* ---------- conditional types ---------- */
const COMBO = {
  'pres+pres': 0, 'pres+imp': 1, 'pres+will': 1, 'should+will': 1, 'should+imp': 1,
  'past+would': 2, 'pp+wh': 3, 'pp+would': 'm32', 'past+wh': 'm23',
};
const typeKey = (t) => (t === 'm32' || t === 'm23' ? 'mix' : t);
const TYPE_LABEL = { 0: 'Type 0', 1: 'Type 1', 2: 'Type 2', 3: 'Type 3', m32: 'Mixed (past → now)', m23: 'Mixed (now → past)', mix: 'Mixed' };
const IF_FORM_OF = { 0: 'pres', 1: 'pres', 2: 'past', 3: 'pp', m32: 'pp', m23: 'past' };
const RES_FORM_OF = { 0: 'pres', 1: 'will', 2: 'would', 3: 'wh', m32: 'would', m23: 'wh' };
const FORM_NAME = {
  pres: 'present simple (V1 / V-s)', past: 'past simple / were (V2)', pp: 'past perfect (had + V3)', should: 'Should + V1 (inversi Type 1)',
  will: 'will / can + V1', imp: 'kalimat perintah (V1)', would: 'would / could + V1', wh: 'would have + V3', pperf: 'past perfect (had + V3)',
};
const FORM_EN = { pres: 'present', past: 'past / were', pp: 'had + V3', should: 'Should + V1', will: 'will + V1', imp: 'command', would: 'would + V1', wh: 'would have + V3' };
function comboType(i, r) { const t = COMBO[i + '+' + r]; return t === undefined ? null : t; }

/* Indonesian explanation of why an if-form and a result-form clash */
function glitchWhy(i, r) {
  let s = `Klausa IF memakai <b>${FORM_NAME[i] || i}</b>, tetapi klausa hasil memakai <b>${FORM_NAME[r] || r}</b>. `;
  if (i === 'pres' && r === 'would') s += 'Syarat yang nyata/mungkin (present) berpasangan dengan <b>will + V1</b> (Type 1) atau present (Type 0). Kalau mau berandai-andai, if-clause harus <b>past / were</b>: <i>If I were…, I would…</i> (Type 2).';
  else if (i === 'pres' && r === 'wh') s += '<b>would have + V3</b> adalah pasangan <b>had + V3</b> (Type 3, masa lalu yang tidak terjadi). Present simple berpasangan dengan present (Type 0) atau will (Type 1).';
  else if (i === 'past' && (r === 'will' || r === 'imp')) s += 'If + past/were adalah khayalan (Type 2), jadi hasilnya <b>would + V1</b>, bukan will.';
  else if (i === 'past' && r === 'pres') s += 'Khayalan Type 2 (If + past/were) membutuhkan <b>would + V1</b> di klausa hasil.';
  else if (i === 'pp' && (r === 'will' || r === 'imp' || r === 'pres')) s += 'had + V3 membicarakan masa lalu yang <b>tidak terjadi</b> (Type 3), jadi hasilnya <b>would have + V3</b>.';
  else if (i === 'should') s += 'Inversi <b>Should + subjek + V1</b> sama dengan Type 1, jadi hasilnya <b>will + V1</b> atau kalimat perintah.';
  else if (r === 'past' || r === 'pperf') s += 'Klausa hasil kalimat pengandaian tidak memakai past simple / had + V3 biasa. Pakai present, will, would, atau would have.';
  else s += 'Pasangkan bentuk yang cocok: present → present/will · past → would · had + V3 → would have + V3.';
  return s;
}

/* ---------- full-sentence analysis ---------- */
function guessSplit(lw, from) {
  for (let i = from; i < lw.length; i++) {
    const w = lw[i];
    if (/'(ll|d)$/.test(w)) return i;
    if (MODAL_D.has(w) || MODAL_W.has(w) || /^(won't|wouldn't|couldn't|can't|mightn't)$/.test(w)) {
      if (PRON.has(lw[i - 1])) return i - 1;
      if (DET.has(lw[i - 2])) return i - 2;
      if (DET.has(lw[i - 3])) return i - 3;
      return i - 1;
    }
  }
  for (let i = from + 1; i < lw.length; i++) if (PRON.has(lw[i])) return i;
  return lw.length;
}
function analyze(sentence) {
  const raw = String(sentence || '').trim();
  const parts = tokenize(raw);
  const words = parts.filter((p) => p.isW);
  const lw = words.map((p) => p.t.toLowerCase().replace(/’/g, "'"));
  const A = { raw, parts, cond: false, flags: [] };
  if (lw.length < 3) return A;
  let kwAt = -1, inv = false, first = 'if';
  const hasLater = (from) => lw.slice(from).some((w) => MODAL_D.has(w) || MODAL_W.has(w) || /'(ll|d)$/.test(w) || /^(won't|wouldn't|couldn't|can't)$/.test(w)) || parts.some((p) => p.t === ',');
  if (lw[0] === 'if' || lw[0] === 'unless') kwAt = 0;
  else if (['had', 'were', 'should', 'was'].includes(lw[0]) && lw.length > 3 && hasLater(2)) { kwAt = 0; inv = true; }
  else {
    const i = lw.findIndex((w, k) => k > 0 && (w === 'if' || w === 'unless'));
    // a short lead-in without a verb ("Honestly, if I were…") is not the result clause
const pre = lw.slice(0, i), commaBefore = i > 0 && parts.slice(0, parts.findIndex((p) => p.wi === i)).filter((p) => p.t.trim()).pop().t === ',';
    if (i > 0 && (pre.every((w) => LEAD.has(w) || ADV.has(w)) || (commaBefore && i <= 3 && !finite(pre) && !IMP.has(pre[0]) && !isBaseV(pre[0])))) kwAt = i;
    else if (i > 0) { kwAt = i; first = 'res'; }
    else {
      const subj = (x) => PRON.has(x) || DET.has(x) || ['anyone', 'anybody', 'someone', 'somebody'].includes(x);
      const j = lw.findIndex((w, k) => k > 1 && ['had', 'were', 'should'].includes(w) && subj(lw[k + 1])
        && (w === 'should' || lw.slice(0, k).some((x) => MODAL_D.has(x) || MODAL_W.has(x) || /'(ll|d)$/.test(x) || /^(wouldn't|couldn't)$/.test(x))));
      if (j > 0) { kwAt = j; first = 'res'; inv = true; }
    }
  }
  if (kwAt < 0) return A;
  let ifR, resR, commaPresent = false, commaIdx = -1;
  if (first === 'if') {
    const from = parts.findIndex((p) => p.wi === kwAt);
    const commas = parts.map((p, k) => (p.t === ',' && k > from ? k : -1)).filter((k) => k >= 0).map((k) => ({ k, n: parts.slice(0, k).filter((p) => p.isW).length }));
    // several commas ("If I had time, money, and courage, I would…"): take the one a full clause follows
    const clauseAt = (n) => { const W = expandWords(lw.slice(n).map((w, o) => ({ w, o }))).map((x) => x.w); const f = finite(W); return !!(f && f.i <= 4) || /^(please|don't|never)$/.test(lw[n] || '') || IMP.has(lw[n]); };
    const cm = commas.find((c) => c.n >= kwAt + 3 && clauseAt(c.n)) || commas[0];
    const ci = cm ? cm.k : -1;
    if (ci >= 0) {
      const n = cm.n;
      ifR = [kwAt, n]; resR = [n, lw.length]; commaPresent = true; commaIdx = ci;
    } else {
      const sp = guessSplit(lw, kwAt + 2);
      ifR = [kwAt, sp]; resR = [sp, lw.length];
    }
  } else {
    ifR = [kwAt, lw.length]; resR = [0, kwAt];
    const pi = parts.findIndex((p) => p.wi === kwAt);
    for (let k = pi - 1; k >= 0; k--) { if (/^\s+$/.test(parts[k].t)) continue; commaPresent = parts[k].t === ','; if (commaPresent) commaIdx = k; break; }
  }
  const kw = lw[ifR[0]];
  const mk = (a, b) => expandWords(lw.slice(a, b).map((w, i) => ({ w, o: a + i })));
  const ifWs = mk(ifR[0] + (inv ? 0 : 1), ifR[1]);
  const resWs = mk(resR[0], resR[1]);
  if (ifWs.length < 2 || resWs.length < 1) return Object.assign(A, { partial: true });
  const fI = ifForm(ifWs, inv), fR = resForm(resWs);
  if (kw === 'unless' && ifWs.some((x) => x.w === 'not')) fI.flags.push('unlessNot');
  if (fI.form === 'amb') { fI.form = fR.form === 'would' || fR.form === 'wh' ? 'past' : 'pres'; if (fI.form === 'pres' && fI.agree) fI.flags.push('agree'); }
  // "If it is sunny, we might / could go out" is still a real possibility (Type 1)
  if ((fI.form === 'pres' || fI.form === 'should') && fR.form === 'would' && ['might', 'could'].includes(fR.modal)) fR.form = 'will';
  const type = comboType(fI.form, fR.form);
  const needed = first === 'if';
  return Object.assign(A, {
    cond: true, first, inv, kw, unless: kw === 'unless', kwAt: inv ? -1 : ifR[0], ifR, resR,
    ifForm: fI.form, resForm: fR.form, modal: fR.modal || '', type,
    ifVP: fI.vp.map((i) => ifWs[i] && ifWs[i].o).filter((x) => x != null),
    resVP: fR.vp.map((i) => resWs[i] && resWs[i].o).filter((x) => x != null),
    flags: fI.flags.concat(fR.flags), ifFlags: fI.flags, resFlags: fR.flags,
    comma: { needed, present: commaPresent, ok: needed === commaPresent, idx: commaIdx },
    nWords: lw.length,
  });
}

/* ---------- contraction-aware answer matching (Type the verb) ---------- */
function expandToken(t) {
  if (t === "won't") return ['will not'];
  if (t === "can't" || t === 'cannot') return ['can not'];
  if (t === "shan't") return ['shall not'];
  if (/n't$/.test(t)) return [t.slice(0, -3) + ' not'];
  if (/'ve$/.test(t)) return expandToken(t.slice(0, -3)).map((x) => x + ' have');
  if (/'ll$/.test(t)) return expandToken(t.slice(0, -3)).map((x) => x + ' will');
  if (/'d$/.test(t)) { const st = expandToken(t.slice(0, -2)); return st.map((x) => x + ' would').concat(st.map((x) => x + ' had')); }
  if (/'re$/.test(t)) return [t.slice(0, -3) + ' are'];
  if (/'m$/.test(t)) return [t.slice(0, -2) + ' am'];
  if (/^(he|she|it|that|there|what|who)'s$/.test(t)) return [t.slice(0, -2) + ' is', t.slice(0, -2) + ' has'];
  return [t];
}
function normAns(s) {
  return String(s).toLowerCase().replace(/[’`´]/g, "'").replace(/[.!?,;:"()]/g, ' ').replace(/\s+/g, ' ').trim()
    .replace(/\b(won|don|didn|wouldn|hadn|couldn|can|isn|aren|wasn|weren|doesn|haven|hasn|shouldn)t\b/g, "$1't");
}
function ansVariants(s) {
  let out = [''];
  normAns(s).split(' ').filter(Boolean).forEach((tk) => {
    const ex = expandToken(tk), next = [];
    out.forEach((o) => ex.forEach((e) => next.push((o ? o + ' ' : '') + e)));
    out = next.slice(0, 64);
  });
  return new Set(out);
}
function answerOk(input, answers) {
  const iv = ansVariants(input);
  return answers.some((a) => { for (const v of ansVariants(a)) if (iv.has(v)) return true; return false; });
}

/* typed verb (Type the Verb): the listed answers, plus other modals that keep the same conditional type
   ("will join" also accepts can / may / might join; "would have + V3" also could / might have + V3) */
function verbOk(input, answers, t) {
  const inp = String(input).trim().replace(/^['’](ll|d)\b/i, (m, x) => 'I' + "'" + x);
  const list = answers.slice(), add = (re, xs) => answers.forEach((a) => { if (re.test(a)) xs.forEach((x) => list.push(a.replace(re, x))); });
  if (t === 1) add(/\bwill\b/, ['can', 'may', 'might', 'could', 'should', 'must', 'am going to', 'is going to', 'are going to', 'shall']);
  if (t === 1) answers.forEach((a) => { if (/^will not /.test(a)) ['am', 'is', 'are'].forEach((b) => list.push(a.replace('will not', b + ' not going to'))); });
  if (t === 2 || t === 3 || t === 'm32' || t === 'm23') add(/\bwould\b/, ['could', 'might']);
  const same = { learnt: 'learned', burnt: 'burned', dreamt: 'dreamed', gotten: 'got', apologize: 'apologise', apologized: 'apologised', practice: 'practise', practiced: 'practised', organize: 'organise', organized: 'organised', realize: 'realise', realized: 'realised' };
  const canon = (x) => x.split(' ').map((w) => same[w] || w).join(' ');
  const iv = [...ansVariants(inp)].map(canon);
  const contracted = /^['’](ll|d)\b/i.test(String(input).trim());
  return list.some((a) => { for (const v of ansVariants(a)) { const c = canon(v); if (iv.includes(c) || (contracted && iv.includes('i ' + c))) return true; } return false; });
}

/* ---------- writing checker ---------- */
/* what exactly is wrong with a verb form, in Indonesian */
const FLAG_TIP = {
  baseAfterModal: 'Setelah will/would/can/could/should langsung pakai V1 tanpa to: would buy (bukan would bought / would to buy).',
  baseAfterShould: 'Setelah Should + subjek pakai V1 tanpa -s: Should you need…',
  baseAfterDid: 'Setelah do/does/did (not) pakai V1: didn’t study (bukan didn’t studied).',
  ppAfterHad: 'Setelah had pakai V3: had gone, had studied, had eaten.',
  ppAfterWouldHave: 'Setelah would have pakai V3: would have passed, would have gone.',
  ppAlone: 'V3 tidak bisa berdiri sendiri. Pakai V2 (saw) atau had + V3 (had seen).',
  willHave: 'Pasangan had + V3 adalah would have + V3, bukan will have.',
  wasInversion: 'Inversi memakai Were, bukan Was: Were I…',
  unlessNot: 'Unless sudah berarti if … not. Jangan tambah not lagi.',
  missBe: 'Kata sifat perlu be: I am rich / I will be happy / I would be happy.',
  beV1: 'Jangan gabungkan be dengan V1: I go (bukan I am go), it rains (bukan it is rain).',
  agree: 'Sesuaikan kata kerja dengan subjek: he/she/it + V-s (she studies, it doesn’t), I/you/we/they + V1 (they study).',
};
const TARGET_LABEL = (t) => t === 'mixed' ? 'a mixed conditional' : t === 'any' ? 'any conditional type' : `a ${TYPE_LABEL[t]} conditional`;
function checkWriting(text, target = 'any', opt = {}) {
  const t = String(text || '').trim().replace(/\s+/g, ' ');
  const a = analyze(t);
  const low = t.toLowerCase();
  const checks = [];
  const add = (k, label, ok, tip) => checks.push({ k, label, ok: !!ok, tip });
  add('caps', 'Starts with a capital letter and ends with . ! or ?', /^["'“‘]?[A-Z]/.test(t) && /[.!?]["'”’)]?$/.test(t) && !/(^|\s)i(?=$|[\s,.!?]|['’](d|ll|m|ve)\b)/.test(t), 'Mulai dengan huruf kapital, akhiri dengan tanda titik (.), dan tulis I (saya) selalu dengan huruf besar.');
  add('cond', 'Has a condition (if / unless / inversion) and a result clause', a.cond, 'Tulis dua klausa: klausa syarat (If…) dan klausa hasil. Contoh: If it rains, I will stay home.');
  const F = a.flags || [];
  if (a.cond) {
    add('nowill', 'No will / would inside the if-clause', !F.includes('modalInIf'), 'Klausa if tidak memakai will/would. ✗ If it will rain → ✓ If it rains');
    add('match', 'The two clauses use matching tenses', a.type != null, a.type == null ? glitchWhy(a.ifForm, a.resForm).replace(/<[^>]+>/g, '') : '');
    if (target !== 'any') {
      const mod = a.ifForm === 'pres' && a.resForm === 'will' && !['will', 'shall'].includes(a.modal); // "If I drink coffee, I can't sleep" is a Type 0 habit too
      const ok = target === 'mixed' ? (a.type === 'm32' || a.type === 'm23') : a.type === target || (target === 0 && (mod || a.resForm === 'imp') && a.type === 1);
      add('type', `It is ${TARGET_LABEL(target)}`, ok, 'Rumus yang diminta: ' + (TYPE_FORMULA[target] || '') + (a.type != null ? ` · Kalimatmu: ${TYPE_LABEL[a.type]}.` : ''));
    }
    if (opt.inv) add('inv', 'Uses inversion (Had / Were / Should … without "if")', a.inv, 'Hilangkan "if" dan balik susunannya: If I had known → Had I known · If I were → Were I · If you need → Should you need');
    add('comma', a.first === 'if' ? 'Comma after the condition clause' : 'No comma before the if-clause (if-clause second)', a.comma.ok,
      a.first === 'if' ? 'Jika klausa syarat di depan, beri koma sebelum klausa hasil: If it rains, we will…' : 'Jika klausa if di belakang, TIDAK perlu koma: We will stay home if it rains.');
    const formBad = [...new Set(F)].filter((f) => FLAG_TIP[f]);
    add('form', 'Correct verb forms (agreement, V1 after will/would, V3 after had / would have)', !formBad.length, formBad.map((f) => FLAG_TIP[f]).join(' '));
    if (F.includes('was')) add('were', 'Uses "were" for all persons in the Type 2 if-clause', false, 'Dalam Type 2, pakai WERE untuk semua subjek: If I were, If she were, If it were.');
  } else {
    add('match', 'The two clauses use matching tenses', false, 'Belum ada struktur If… , … yang lengkap.');
  }
  if (opt.must) add('need', 'Uses the word “' + opt.must + '”', low.includes(opt.must.toLowerCase()), 'Tugas ini harus memakai kata “' + opt.must + '”.');
  add('len', 'Long enough (at least 6 words)', (t.match(/[A-Za-z’'-]+/g) || []).length >= 6, 'Tulis kalimat yang lebih lengkap (minimal 6 kata).');
  const passed = checks.filter((c) => c.ok).length;
  // topic words are only a hint: a correct sentence is never marked down for them
  const offTopic = !!(opt.need && opt.need.length && !opt.need.some((k) => low.includes(k.toLowerCase())));
  return { checks, passed, total: checks.length, a, offTopic, html: highlightSentence(a) };
}
const TYPE_FORMULA = {
  0: 'If + present simple, present simple', 1: 'If + present simple, will + V1', 2: 'If + past simple / were, would + V1',
  3: 'If + had + V3, would have + V3', mixed: 'If + had + V3, would + V1 (now) · If + past, would have + V3', any: 'Type 0, 1, 2 atau 3',
};

/* colour-coded sentence: if-verbs purple, result verbs orange, comma green/red */
function highlightSentence(a) {
  const escH = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  if (!a.cond) return escH(a.raw || '');
  const ifV = new Set(a.ifVP), resV = new Set(a.resVP);
  const err = new Set();
  if (a.type == null) { a.ifVP.forEach((i) => err.add(i)); a.resVP.forEach((i) => err.add(i)); }
  (a.ifFlags || []).length && a.ifVP.forEach((i) => err.add(i));
  (a.resFlags || []).length && a.resVP.forEach((i) => err.add(i));
  const lastIfWord = a.first === 'if' ? a.ifR[1] - 1 : -1;
  let html = '';
  a.parts.forEach((p, pi) => {
    if (p.isW) {
      const cls = [];
      if (p.wi === a.kwAt || (a.inv && p.wi === a.ifR[0])) cls.push('h-kw');
      if (ifV.has(p.wi)) cls.push('h-if');
      if (resV.has(p.wi)) cls.push('h-res');
      if (err.has(p.wi)) cls.push('h-err');
      html += cls.length ? `<span class="${cls.join(' ')}">${escH(p.t)}</span>` : escH(p.t);
      if (p.wi === lastIfWord && !a.comma.present) html += '<span class="h-miss" title="missing comma">,</span>';
    } else if (pi === a.comma.idx) {
      html += `<span class="h-comma ${a.comma.ok ? 'ok' : 'bad'}">,</span>`;
    } else html += escH(p.t);
  });
  return html;
}

/* declared forms of a designed pair (cards use these at runtime; the validator cross-checks them with analyze) */
function pairForms(p) {
  return { i: /^Should\b/.test(p.if) ? 'should' : IF_FORM_OF[p.t], r: p.imp ? 'imp' : RES_FORM_OF[p.t] };
}
/* join two clause texts into a sentence: first clause capitalised, the if-word lower-cased when it comes second */
const capFirstG = (s) => s.charAt(0).toUpperCase() + s.slice(1);
function joinClauses(first, second, comma, secondIsIf) {
  const b = secondIsIf ? second.replace(/^(If|Unless|Had|Were|Should)\b/, (m) => m.toLowerCase()) : second;
  return capFirstG(first) + (comma ? ',' : '') + ' ' + b + '.';
}
