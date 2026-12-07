'use strict';
/* ============================================================
   MESSAGE CHECKER — rule-based checker for the "Type it"
   mechanic. Detects suggestion / offering expressions, checks
   the verb form that follows, punctuation, tone vs recipient
   and topic, and returns colour highlights.
   ============================================================ */
const BASE_VERBS = new Set(('be have do go take make ask study try join bring buy call check eat drink sleep rest watch read write open sell start ' +
  'practise practice learn tell talk meet visit use wear cook clean help play see get finish prepare send sign register choose pick look find ' +
  'borrow lend share order record design post sit stay follow invite decorate plan rehearse apologise apologize wash pack carry fix print ' +
  'collect review revise put leave come give keep turn walk run sing dance join listen drop save wait stop text email message upload sell ' +
  'promote film edit list count lift move set bake decorate rent hire book cancel postpone change break relax breathe calm drink cut tidy ' +
  'divide split vote explain show teach remind lead copy paste charge download update search google pray hug thank welcome greet introduce ' +
  'reply answer offer suggest bring sort pick drive ride walk deliver phone ring tell mix fry boil wrap cover clear fill hang lay sweep mop ' +
  'iron fold feed water arrange buy go see do let lie hold pay spend fly need want like love hate think believe hope wish care mind worry ' +
  'focus concentrate memorise memorize note underline highlight sleep nap eat skip miss attend contact inform report submit return close').split(/\s+/));
const ING_EXCEPT = new Set(['bring', 'sing', 'ring', 'swing', 'sting', 'thing', 'king', 'spring', 'string', 'nothing', 'something', 'anything', 'everything', 'morning', 'evening', 'during', 'wing', 'cling', 'fling', 'ceiling', 'pudding', 'wedding']);
const IRREG_PAST = new Set(['went', 'took', 'made', 'ate', 'drank', 'slept', 'bought', 'brought', 'came', 'gave', 'told', 'wrote', 'saw', 'got', 'did', 'had', 'was', 'were', 'sent', 'spent', 'left', 'met', 'sang', 'ran', 'sat', 'kept', 'thought', 'found', 'felt', 'paid', 'chose', 'wore', 'forgot', 'began', 'taught', 'sold', 'drove', 'rode', 'flew', 'held', 'lent', 'built']);
const SKIP_ADV = new Set(['not', 'just', 'also', 'really', 'maybe', 'perhaps', 'first', 'all', 'both', 'actually', 'simply', 'quickly', 'still', 'never', 'definitely', 'probably', 'kindly', 'please', 'immediately', 'gently', 'always', 'now']);
const DETERMINERS = new Set(['a', 'an', 'the', 'some', 'your', 'my', 'our', 'this', 'that', 'these', 'those', 'his', 'her', 'their', 'it', 'them', 'us', 'me', 'him', 'we', 'you', 'any', 'more', 'another', 'one', 'two', 'three']);

function verbForm(w) {
  w = String(w || '').toLowerCase().replace(/[^a-z']/g, '');
  if (!w) return 'none';
  if (w === 'to') return 'to';
  if (BASE_VERBS.has(w)) return 'base';
  if (/ing$/.test(w) && !ING_EXCEPT.has(w) && w.length > 4) return 'ing';
  if (IRREG_PAST.has(w)) return 'past';
  if (/ied$/.test(w) && BASE_VERBS.has(w.slice(0, -3) + 'y')) return 'past';
  if (/ed$/.test(w) && (BASE_VERBS.has(w.slice(0, -2)) || BASE_VERBS.has(w.slice(0, -1)) || BASE_VERBS.has(w.slice(0, -3)))) return 'past';
  if (/ies$/.test(w) && BASE_VERBS.has(w.slice(0, -3) + 'y')) return 'third';
  if (/es$/.test(w) && BASE_VERBS.has(w.slice(0, -2))) return 'third';
  if (/s$/.test(w) && BASE_VERBS.has(w.slice(0, -1))) return 'third';
  return 'other';
}

/* after: 'base' (V1) · 'ing' (V-ing or noun) · 'to+base' · 'free' (anything) · 'ifwere'
   tone:  'polite' (fine for a teacher) · 'ok' (fine, a little casual) · 'direct' (too direct for a teacher)
          'blunt' (bossy: warning tone) · 'casual' (friends only) */
const EXPRS = [
  { id: 'wyl_me', kind: 'offer', re: /\bwould you like me\b/g, after: 'to+base', q: true, tone: 'polite', name: 'Would you like me to + V1…?' },
  { id: 'wyl', kind: 'offer', re: /\bwould you like\b/g, after: 'free', q: true, tone: 'polite', name: 'Would you like…?' },
  { id: 'dyw_me', kind: 'offer', re: /\bdo you want me\b/g, after: 'to+base', q: true, tone: 'casual', name: 'Do you want me to + V1…?' },
  { id: 'dyw', kind: 'offer', re: /\bdo you want\b/g, after: 'free', q: true, tone: 'casual', name: 'Do you want…?' },
  { id: 'shall_i', kind: 'offer', re: /\bshall i\b/g, after: 'base', q: true, tone: 'polite', name: 'Shall I + V1…?' },
  { id: 'shall_we', kind: 'suggest', re: /\bshall we\b/g, after: 'base', q: true, tone: 'polite', name: 'Shall we + V1…?' },
  { id: 'can_i', kind: 'offer', re: /\b(can|could|may) i\b/g, after: 'base', q: true, tone: 'polite', name: 'Can I / May I + V1…?' },
  { id: 'let_me', kind: 'offer', re: /\blet me\b/g, after: 'base', q: false, tone: 'ok', name: 'Let me + V1…' },
  { id: 'hab_some', kind: 'offer', re: /\b(how|what) about (some|a cup|a glass|a bottle|a slice|a piece|a bowl|an extra|my)\b/g, after: 'free', q: true, tone: 'ok', name: 'How about some…?' },
  { id: 'ican', kind: 'offer', re: /\b(i can|i could|i'll|i will) [a-z' ]{1,40}\bfor you\b/g, after: 'free', q: false, tone: 'ok', name: 'I can / I’ll … for you' },
  { id: 'wdy', kind: 'suggest', re: /\bwhy don'?t (you|we)\b/g, after: 'base', q: true, tone: 'direct', name: 'Why don’t you + V1…?' },
  { id: 'why_not', kind: 'suggest', re: /\bwhy not\b/g, after: 'base', q: true, tone: 'direct', name: 'Why not + V1…?' },
  { id: 'hab', kind: 'suggest', re: /\b(how|what) about\b/g, after: 'ing', q: true, tone: 'ok', name: 'How about / What about + V-ing…?' },
  { id: 'ydb', kind: 'suggest', re: /\byou(?:'d| had) better\b/g, after: 'base', q: false, tone: 'blunt', name: 'You’d better + V1' },
  { id: 'ys', kind: 'suggest', re: /\byou (should|ought to)\b/g, after: 'base', q: false, tone: 'direct', name: 'You should + V1' },
  { id: 'isy', kind: 'suggest', re: /\bi (would )?suggest (that )?(you|we)\b/g, after: 'base', q: false, tone: 'polite', name: 'I suggest (that) you + V1' },
  { id: 'is', kind: 'suggest', re: /\bi (would )?suggest\b/g, after: 'ing', q: false, tone: 'polite', name: 'I suggest + V-ing' },
  { id: 'iiwy', kind: 'suggest', re: /\bif i (were|was|am|is) you\b/g, after: 'ifwere', q: false, tone: 'ok', name: 'If I were you, I would + V1' },
  { id: 'lets', kind: 'suggest', re: /\b(let'?s|let us)\b/g, after: 'base', q: false, tone: 'ok', name: 'Let’s + V1' },
  { id: 'idea', kind: 'suggest', re: /\b(it )?(might|would|may) be a (good|great|nice) idea to\b|\bit'?s a (good|great) idea to\b/g, after: 'base', q: false, tone: 'polite', name: 'It might be a good idea to + V1' },
  { id: 'we_should', kind: 'suggest', re: /\bwe (should|could|might)\b/g, after: 'base', q: false, tone: 'polite', name: 'We should / We could + V1' },
  { id: 'you_could', kind: 'suggest', re: /\byou (could|might)\b/g, after: 'base', q: false, tone: 'polite', name: 'You could + V1' },
  { id: 'hyt', kind: 'suggest', re: /\bhave you (ever )?tried\b/g, after: 'ing', q: true, tone: 'ok', name: 'Have you tried + V-ing…?' },
];

const SLANG = /\b(gonna|wanna|gotta|lol|lmao|bro|sis|dude|u|ur|ya|yeah|yep|nope|btw|gimme|wk(wk)+|anjay|guys|hey|yo|bestie|bruh|omg|pls|plz|thx|cuy|gan|sob|k|okay|ok|nah|ga|gak|dong|sih|deh)\b/gi;
const RUDE = /\b(stupid|lazy|idiot|dumb|shut up|whatever|bodoh|useless|loser|not my problem|your problem|so slow|annoying)\b/gi;
const ADDRESS_FORMAL = /\b(ma'?am|madam|sir|mrs\.?|mr\.?|ms\.?|miss|bu|pak|bapak|ibu)\b/gi;
const ADDRESS_FAMILY = /\b(mom|mum|mama|dad|papa|tante|aunt|auntie|om|uncle|kak|grandma|nenek|kakek)\b/gi;

const KIND_LIST = {
  suggest: 'Why don’t you + V1…? · How about + V-ing…? · You should / You’d better + V1 · I suggest (that) you + V1 · If I were you, I would + V1 · Let’s + V1 · It might be a good idea to + V1',
  offer: 'Would you like…? · Would you like me to + V1…? · Shall I + V1…? · Can I help you…? · Let me + V1 · Do you want some…? · How about some…?',
};

function tokensFrom(low, start) {
  const out = []; const re = /[a-z']+/g; re.lastIndex = start; let m;
  while ((m = re.exec(low)) && out.length < 8) out.push({ w: m[0], i: m.index, e: m.index + m[0].length });
  return out;
}

/* check what follows one matched expression. returns { ok, tip, v: token|null } */
function checkAfter(ex, low, end, mt) {
  const tk = tokensFrom(low, end);
  const skip = (arr, k) => { while (arr[k] && SKIP_ADV.has(arr[k].w)) k++; return k; };
  const nm = ex.name;
  if (ex.after === 'free') return { ok: true };
  if (ex.after === 'ifwere') {
    if (/(was|am|is) you/.test(mt)) return { ok: false, tip: 'Gunakan “If I **were** you, …” (bukan was/am). Ini pengandaian, jadi selalu “were”.', v: null };
    const rest = low.slice(end);
    const m2 = /\bi(?:'d| would)\b/.exec(rest);
    if (!m2) return { ok: false, tip: 'Lengkapi: “If I were you, **I would** + V1 …” (contoh: If I were you, I would talk to her).', v: null };
    const t2 = tokensFrom(low, end + m2.index + m2[0].length); const k = skip(t2, 0);
    return judgeBase(t2[k], 'If I were you, I would');
  }
  if (ex.after === 'to+base') {
    const k = skip(tk, 0);
    if (!tk[k] || tk[k].w !== 'to') return { ok: false, tip: `Setelah “${nm.split(' to')[0]}” harus ada **to** + V1. Contoh: “Would you like me **to help** you?”`, v: tk[k] || null };
    const k2 = skip(tk, k + 1);
    return judgeBase(tk[k2], nm.split(' to')[0] + ' to');
  }
  const k = skip(tk, 0);
  const t = tk[k];
  if (ex.after === 'base') {
    if (ex.id === 'lets' && /^lets$/.test(mt.trim())) return { ok: false, tip: 'Tulis **Let’s** (dengan apostrof). “Lets” artinya “membiarkan”, bukan ajakan.', v: null };
    return judgeBase(t, nm.replace(/ \+ V1.*$/, '').replace(/…\?$/, ''), ex.id);
  }
  if (ex.after === 'ing') {
    if (!t) return { ok: false, tip: `Lengkapi kalimatnya setelah “${nm.split(' +')[0]}”.`, v: null };
    if (ex.id === 'is' && t.w === 'that') return { ok: true, v: t };
    const f = verbForm(t.w);
    if (f === 'ing') return { ok: true, v: t };
    if (f === 'to') return { ok: false, v: t, tip: ex.id === 'is' ? 'Bukan “I suggest **to** …”. Pakai “I suggest + V-ing” (I suggest taking…) atau “I suggest (that) you + V1”.' : `Setelah “${nm.split(' +')[0]}” jangan pakai “to”. Gunakan V-ing: “How about **taking** a break?”` };
    if (f === 'base' || f === 'past' || f === 'third') return { ok: false, v: t, tip: `Setelah “${nm.split(' +')[0]}” gunakan **V-ing**, bukan “${t.w}”. Contoh: “${ex.id === 'is' ? 'I suggest' : ex.id === 'hyt' ? 'Have you tried' : 'How about'} ${ingOf(t.w)}…”.` };
    return { ok: true, v: t }; // a noun phrase: "How about pizza?"
  }
  return { ok: true };
}
function ingOf(w) {
  w = w.toLowerCase().replace(/(ed|es|s)$/, (m) => (BASE_VERBS.has(w.slice(0, -m.length)) ? '' : m));
  if (/ie$/.test(w)) return w.slice(0, -2) + 'ying';
  if (/[^aeiou]e$/.test(w) && w !== 'be') return w.slice(0, -1) + 'ing';
  if (/^(stop|plan|shop|run|sit|swim|get|put|cut|set|jog|chat)$/.test(w)) return w + w.slice(-1) + 'ing';
  return w + 'ing';
}
function judgeBase(t, lead, id) {
  if (!t) return { ok: false, v: null, tip: `Tambahkan kata kerja (V1) setelah “${lead}”.` };
  const f = verbForm(t.w);
  if (f === 'to') {
    const tips = {
      ydb: 'Ingat: **You’d better + V1** — TANPA “to”. ✗ You’d better to go → ✓ You’d better go.',
      isy: 'Ingat: **I suggest (that) you + V1** — TANPA “to”. ✗ I suggest you to rest → ✓ I suggest you rest.',
      lets: 'Ingat: **Let’s + V1** — TANPA “to”. ✗ Let’s to go → ✓ Let’s go.',
      let_me: 'Ingat: **Let me + V1** — TANPA “to”. ✗ Let me to help → ✓ Let me help.',
      ys: 'Ingat: **should + V1** — TANPA “to”. ✗ You should to sleep → ✓ You should sleep.',
      wdy: 'Ingat: **Why don’t you + V1** — TANPA “to”.',
      shall_i: 'Ingat: **Shall I + V1** — TANPA “to”.',
      can_i: 'Ingat: **Can I + V1** — TANPA “to”.',
    };
    return { ok: false, v: t, tip: tips[id] || `Setelah “${lead}” langsung V1, tanpa “to”.` };
  }
  if (f === 'ing') return { ok: false, v: t, tip: `Setelah “${lead}” gunakan **V1** (bentuk dasar), bukan V-ing. “${t.w}” → “${baseOf(t.w)}”.` };
  if (f === 'past') return { ok: false, v: t, tip: `Setelah “${lead}” gunakan **V1**, bukan bentuk lampau “${t.w}”.` };
  if (f === 'third') return { ok: false, v: t, tip: `Setelah “${lead}” gunakan **V1** tanpa -s/-es: “${t.w}” → “${baseOf(t.w)}”.` };
  return { ok: true, v: t };
}
function baseOf(w) {
  w = w.toLowerCase();
  if (/ing$/.test(w)) {
    const s = w.slice(0, -3);
    if (BASE_VERBS.has(s)) return s;
    if (BASE_VERBS.has(s + 'e')) return s + 'e';
    if (/(.)\1$/.test(s) && BASE_VERBS.has(s.slice(0, -1))) return s.slice(0, -1);
    if (/y$/.test(s) && BASE_VERBS.has(s.slice(0, -1) + 'ie')) return s.slice(0, -1) + 'ie';
    return s;
  }
  if (/ies$/.test(w)) return w.slice(0, -3) + 'y';
  if (/es$/.test(w) && BASE_VERBS.has(w.slice(0, -2))) return w.slice(0, -2);
  if (/s$/.test(w)) return w.slice(0, -1);
  return w;
}

/* find every expression; more specific patterns claim their position first */
function findExprs(low) {
  const found = [];
  const taken = [];
  EXPRS.forEach((ex) => {
    ex.re.lastIndex = 0; let m;
    while ((m = ex.re.exec(low))) {
      const s = m.index, e = s + m[0].length;
      if (!taken.some(([a, b]) => s >= a && s < b)) {
        const endCore = ex.id === 'ican' ? s + /^(i can|i could|i'll|i will)/.exec(m[0])[0].length : e;
        found.push({ ex, s, e: endCore, mt: m[0] }); taken.push([s, e]);
      }
      if (m[0].length === 0) ex.re.lastIndex++;
    }
  });
  return found.sort((a, b) => a.s - b.s);
}

/* task: { want: 'suggest'|'offer'|'either', formal: 0|1|2 (or from CAST), topic: [stems] } */
function checkMessage(text, task) {
  const raw = String(text || '');
  const low = raw.replace(/[’‘]/g, "'").toLowerCase();
  const formal = typeof task.formal === 'number' ? task.formal : task.formal ? 2 : 0;
  const want = task.want || 'either';
  const found = findExprs(low);
  const marks = [];
  const checks = [];
  // 1. expression
  const kinds = [...new Set(found.map((f) => f.ex.kind))];
  const okKind = want === 'either' ? found.length > 0 : kinds.includes(want);
  let tip1 = '';
  if (!found.length) tip1 = want === 'either' ? 'Gunakan ungkapan saran atau tawaran, misalnya: ' + KIND_LIST.suggest.split(' · ').slice(0, 3).join(' · ') + ' · ' + KIND_LIST.offer.split(' · ').slice(0, 3).join(' · ') : `Belum ada ungkapan ${want === 'suggest' ? 'saran (suggestion)' : 'tawaran (offering)'}. Coba: ${KIND_LIST[want]}`;
  else if (!okKind) tip1 = want === 'suggest' ? 'Itu ungkapan TAWARAN (offering). Di sini temanmu butuh SARAN: Why don’t you…? / How about + V-ing…? / You should…' : 'Itu ungkapan SARAN (suggestion). Di sini kamu diminta MENAWARKAN: Would you like me to…? / Shall I…? / Let me…';
  checks.push({ id: 'expr', ok: okKind, label: want === 'either' ? 'Uses a suggestion or offering expression' : `Uses ${want === 'suggest' ? 'a suggestion' : 'an offering'} expression`, tip: tip1 });
  // 2. verb form after each expression
  let formOk = found.length > 0, formTip = found.length ? '' : 'Belum ada ungkapan yang bisa dicek pola kata kerjanya.';
  found.forEach((f) => {
    marks.push([f.s, f.e, 'hl-ex']);
    const r = checkAfter(f.ex, low, f.e, f.mt);
    if (r.v) marks.push([r.v.i, r.v.e, r.ok ? 'hl-v' : 'hl-bad']);
    if (!r.ok) { formOk = false; if (!formTip) formTip = r.tip; }
  });
  checks.push({ id: 'form', ok: formOk, label: 'Correct verb form after the expression (V1 / V-ing / to + V1)', tip: formTip });
  // 3. capital + end punctuation (question mark for question forms)
  const trimmed = raw.trim().replace(/[\s\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]+$/u, '');
  const first = trimmed.replace(/^[^A-Za-z]+/, '').charAt(0);
  // a question-form expression must close its own sentence with "?"
  const safe = low.replace(/\b(mrs|mr|ms|dr|st)\./g, (m) => m.slice(0, -1) + '_').replace(/\b([ap])\.m\./g, '$1_m_').replace(/(\d)\.(\d)/g, '$1_$2');
  const badQ = found.find((f) => { if (!f.ex.q) return false; const m = /[.!?]/.exec(safe.slice(f.e)); return !m || m[0] !== '?'; });
  const isQ = found.some((f) => f.ex.q);
  const endCh = trimmed.slice(-1);
  let pOk = first === first.toUpperCase() && first !== '', pTip = pOk ? '' : 'Awali pesan dengan huruf kapital.';
  if (pOk) {
    if (badQ) { pOk = false; pTip = `“${badQ.ex.name.split(' +')[0].replace(/…\?$/, '')}” adalah kalimat tanya, jadi akhiri kalimat itu dengan tanda tanya (?).`; }
    else if (!/[.!?]/.test(endCh)) { pOk = false; pTip = 'Akhiri pesan dengan tanda baca (. ! atau ?).'; }
  }
  checks.push({ id: 'punct', ok: pOk, label: isQ ? 'Capital letter + question mark (?) for questions' : 'Capital letter + end punctuation', tip: pTip });
  // 4. tone vs recipient
  SLANG.lastIndex = 0; RUDE.lastIndex = 0; ADDRESS_FORMAL.lastIndex = 0; ADDRESS_FAMILY.lastIndex = 0;
  const slang = [...low.matchAll(SLANG)], rude = [...low.matchAll(RUDE)];
  const addrF = [...low.matchAll(ADDRESS_FORMAL)], addrFam = [...low.matchAll(ADDRESS_FAMILY)];
  rude.forEach((m) => marks.push([m.index, m.index + m[0].length, 'hl-bad']));
  (formal ? addrF.concat(addrFam) : []).forEach((m) => marks.push([m.index, m.index + m[0].length, 'hl-addr']));
  let tOk = true, tTip = '';
  const blunt = found.filter((f) => f.ex.tone === 'blunt' || f.ex.tone === 'casual' || (formal === 2 && f.ex.tone === 'direct'));
  if (rude.length) { tOk = false; tTip = `Kata “${rude[0][0]}” terdengar kasar. Saran dan tawaran harus terdengar peduli, bukan menghakimi.`; }
  else if (formal === 2) {
    if (slang.length) { tOk = false; tTip = `Ke guru, hindari bahasa gaul seperti “${slang[0][0]}”.`; slang.forEach((m) => marks.push([m.index, m.index + m[0].length, 'hl-bad'])); }
    else if (!addrF.length) { tOk = false; tTip = 'Ke guru, sapa dengan sopan: “Ma’am”, “Sir”, atau “Mrs. Ratna”.'; }
    else if (blunt.length) { tOk = false; tTip = `“${blunt[0].ex.name.split(' +')[0]}” terlalu langsung/menyuruh untuk guru. Lebih sopan: “Would you like me to…?”, “Shall I…?”, “It might be a good idea to…”, “Perhaps we could…”.`; }
  } else if (formal === 1) {
    const heavy = slang.filter((m) => !/^(ok|okay|yeah)$/.test(m[0]));
    if (heavy.length) { tOk = false; tTip = `Ke orang yang lebih tua, hindari bahasa gaul seperti “${heavy[0][0]}”.`; heavy.forEach((m) => marks.push([m.index, m.index + m[0].length, 'hl-bad'])); }
    else if (found.some((f) => f.ex.tone === 'blunt')) { tOk = false; tTip = '“You’d better…” terdengar seperti memperingatkan/menyuruh — kurang sopan untuk orang yang lebih tua. Coba “Shall I…?” atau “Would you like me to…?”.'; }
  }
  checks.push({ id: 'tone', ok: tOk, label: formal === 2 ? 'Formal & polite for a teacher (Ma’am/Sir, no slang, not bossy)' : formal === 1 ? 'Polite for an older person (no slang, not bossy)' : 'Friendly and kind, not rude', tip: tTip });
  // 5. topic
  const topic = task.topic || [];
  const toks = [...low.matchAll(/[a-z']+/g)];
  const hit = toks.filter((m) => topic.some((k) => m[0].startsWith(k.toLowerCase())));
  hit.forEach((m) => marks.push([m.index, m.index + m[0].length, 'hl-top']));
  const topOk = !topic.length || hit.length > 0;
  checks.push({ id: 'topic', ok: topOk, label: 'On topic (answers the situation)', tip: topOk ? '' : 'Pesanmu belum menjawab masalahnya. Sebutkan hal yang berhubungan, misalnya: ' + topic.slice(0, 4).join(', ') + '.' });
  // 6. length
  const n = words(raw).length;
  const lenOk = n >= 4 && n <= 35;
  checks.push({ id: 'len', ok: lenOk, label: 'A complete message (4–35 words)', tip: lenOk ? '' : n < 4 ? 'Terlalu pendek. Tulis kalimat lengkap.' : 'Terlalu panjang untuk chat. Ringkas saja.' });
  const passed = checks.filter((c) => c.ok).length, total = checks.length;
  return { checks, passed, total, kinds, found: found.map((f) => f.ex.id), html: paint(raw, marks), s: passed === total ? 2 : passed >= total - 2 ? 1 : 0 };
}

/* colour highlights; later (more specific) marks win on overlap */
function paint(raw, marks) {
  const cls = new Array(raw.length).fill('');
  const prio = { 'hl-top': 1, 'hl-addr': 2, 'hl-ex': 3, 'hl-v': 4, 'hl-bad': 5 };
  marks.forEach(([a, b, c]) => { for (let i = a; i < b && i < raw.length; i++) if (!cls[i] || prio[c] >= prio[cls[i]]) cls[i] = c; });
  let out = '', cur = null, buf = '';
  const flush = () => { if (buf) out += cur ? `<span class="${cur}">${esc(buf)}</span>` : esc(buf); buf = ''; };
  for (let i = 0; i < raw.length; i++) { if (cls[i] !== cur) { flush(); cur = cls[i]; } buf += raw[i]; }
  flush();
  return out;
}
