'use strict';
/* ============================================================
   MESSAGE CHECKER — rule-based checker for the "Type it"
   mechanic. Finds suggestion / offering expressions, checks the
   verb form that follows, punctuation, tone vs recipient, topic,
   spelling and completeness, and returns colour highlights.
   Test sentences live in tools/check-writing.js.
   ============================================================ */
const wordSet = (s) => new Set(s.trim().split(/\s+/));
const BASE_VERBS = wordSet(`be have do go take make ask study try join bring buy call check eat drink sleep rest watch read write open sell start
  practise practice learn tell talk speak meet visit use wear cook clean help play see get finish prepare send sign register choose pick look find
  borrow lend share order record design post sit stay follow invite decorate plan rehearse apologise apologize wash pack carry fix print
  collect review revise put leave come give keep turn walk run sing dance listen drop save wait stop text email message upload
  promote film edit list count lift move set bake rent hire book cancel postpone change break relax breathe calm cut tidy
  divide split vote explain show teach remind lead copy paste charge download update search google pray hug thank welcome greet introduce
  reply answer offer suggest sort drive ride deliver phone ring mix fry boil wrap cover clear fill hang lay sweep mop
  iron fold feed water arrange let lie hold pay spend fly need want like love hate think believe hope wish care mind worry
  focus concentrate memorise memorize note underline highlight nap skip miss attend contact inform report submit return close
  smile laugh imagine grab scan forward type solve discuss chat repeat trust stretch vacuum dust wipe scrub polish photocopy photograph
  draw paint cheer support encourage comfort create build organise organize manage handle hand pass add remove reduce lower raise
  advertise deliver buy warm heat order cool hum meditate exercise jog swim climb cycle travel move enter win lose guess quiz test
  consult recommend describe translate summarise summarize shout whisper perform act pretend remember forget feel admit agree allow
  accept accompany assist replace repair charge connect continue distract calm drink enjoy face free gather hurry ignore improve include
  join knock label last light mark match name notice park photo pour prefer prevent protect push pull reach relax reschedule rush seek serve
  shake shine shower slow stand stick store stress surprise swap sweep touch treat tune turn unpack value waste weigh work wrap yell
  become begin bend blow catch cost cry deal die dig fall fight grow hear hide hit hurt know lean mean say sew spell steal throw understand wake`);
const ING_EXCEPT = wordSet('bring sing ring swing sting thing king spring string nothing something anything everything morning evening during wing cling fling ceiling pudding wedding');
const IRREG_PAST = wordSet('went took made ate drank slept bought brought came gave told wrote saw got did had was were sent spent left met sang ran sat kept thought found felt paid chose wore forgot began taught sold drove rode flew held lent built spoke drew threw understood knew stood');
const SKIP_ADV = wordSet('not just also really maybe perhaps first all both actually simply quickly still never definitely probably kindly please immediately gently always now then even guys ma\'am sir kak only');
/* words that can never be the verb right after should / shall I / why don't you … */
const NOT_VERB = wordSet('i you he she it we they me him us them my your our their his can could will would should must may might shall am is are was were been a an the some any for with of about and or because very more too so no');
const ADJ = wordSet('careful patient confident brave happy nervous quiet honest polite strong ready healthy sick tired afraid sad angry kind nice positive creative serious diligent friendly proud busy');
/* after “would you like / do you want” these can only be verbs (so they need “to”) */
const ONLY_VERB = wordSet('eat go come join buy take bring borrow use see get have do make learn send sit be watch read write sing carry clean cook meet visit speak listen study practise know find choose tell ask play give talk');
const INDO = wordSet('bawa bawakan bantu bantuin membantu kamu aku saya mau tolong yang untuk dengan tidak bisa makanan minuman buku tugas kotak bunga beli belikan punya gimana bagaimana apakah boleh ayo jangan nanti sekarang besok kerja belajar rumah kenapa kalau kalo supaya biar karena sama kakak ingin akan sudah belum banget latihan berlatih semangat sakit istirahat uang teman gugup tenang bernapas nafas dan atau ini itu');
const TYPOS = { woud: 'would', wold: 'would', wuld: 'would', whould: 'would', shoud: 'should', shold: 'should', shuold: 'should', sould: 'should', shal: 'shall', sugest: 'suggest', suggets: 'suggest', suggesst: 'suggest', abot: 'about', abaut: 'about', abuot: 'about', tommorow: 'tomorrow', tomorow: 'tomorrow', tommorrow: 'tomorrow', togheter: 'together', togeter: 'together', toghether: 'together', becouse: 'because', becuase: 'because', assigment: 'assignment', asignment: 'assignment', assigments: 'assignments', studing: 'studying', writting: 'writing', freind: 'friend', freinds: 'friends', definately: 'definitely', recieve: 'receive', colect: 'collect', practis: 'practise', practic: 'practise', pratice: 'practise', practiss: 'practise', yuo: 'you', hepl: 'help', halp: 'help', flowes: 'flowers', flowrs: 'flowers', foto: 'photo', fotos: 'photos', livingroom: 'living room', formulir: 'forms', idee: 'idea', confortable: 'comfortable', nervos: 'nervous' };
const NO_APOS = { dont: 'don’t', cant: 'can’t', wont: 'won’t', didnt: 'didn’t', doesnt: 'doesn’t', isnt: 'isn’t', shouldnt: 'shouldn’t', wouldnt: 'wouldn’t', couldnt: 'couldn’t', youd: 'you’d', youll: 'you’ll', youre: 'you’re', im: 'I’m', ive: 'I’ve', thats: 'that’s', lets: 'let’s' };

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

/* after: 'base' (V1) · 'ing' (V-ing or noun) · 'to+base' · 'like' (noun or to + V1) · 'free' · 'ifwere' · 'try'
   tone:  'polite' (fine for a teacher) · 'ok' (fine, a little casual) · 'direct' (too direct for a teacher)
          'blunt' (bossy: warning tone) · 'casual' (friends only)
   err:   the pattern itself is a typical mistake; the text is the tip */
const S = ['suggest'], O = ['offer'], SO = ['suggest', 'offer'];
const EXPRS = [
  // --- typical mistakes (they still count as "tried a suggestion / an offer") ---
  { id: 'x_whyyou', kinds: S, re: /\bwhy you (?:don'?t|not|didn'?t)\b/g, q: true, name: 'Why don’t you + V1…?', err: 'Urutan katanya terbalik. ✗ Why you don’t … → ✓ **Why don’t you** + V1 …?' },
  { id: 'x_whydidnt', kinds: S, re: /\bwhy (?:didn'?t|doesn'?t) you\b/g, q: true, name: 'Why don’t you + V1…?', err: '“Why didn’t you …” menanyakan masa lalu (seperti menyalahkan). Untuk saran: **Why don’t you** + V1 …?' },
  { id: 'x_howif', kinds: S, re: /\bhow if\b/g, q: true, name: 'How about + V-ing…?', err: '“How if” adalah terjemahan harfiah “bagaimana kalau”. Yang benar: **How about** + V-ing …? atau **What if** we …?' },
  { id: 'x_dolike', kinds: O, re: /\b(?:do|are|did) you like (?:me|i) (?:to )?/g, q: true, name: 'Would you like me to + V1…?', err: 'Untuk menawarkan gunakan **Would** you like me to + V1 …? (bukan “Do you like me to”).' },
  { id: 'x_arewant', kinds: O, re: /\bare you want\b/g, q: true, name: 'Do you want me to + V1…?', err: 'Pakai **Do**, bukan “are”: **Do** you want me to + V1 …? / **Do** you want some …?' },
  { id: 'x_likei', kinds: O, re: /\bwould you like (?:if )?i\b/g, q: true, name: 'Would you like me to + V1…?', err: 'Setelah “would you like” gunakan **me to** + V1, bukan “I”. ✓ Would you like **me to** help you?' },
  { id: 'x_liketome', kinds: O, re: /\bwould you like to me\b/g, q: true, name: 'Would you like me to + V1…?', err: 'Urutannya: Would you like **me to** + V1 …? (bukan “to me”).' },
  { id: 'x_wanti', kinds: O, re: /\b(?:do|would) you want i\b/g, q: true, tone: 'casual', name: 'Do you want me to + V1…?', err: 'Setelah “do you want” gunakan **me to** + V1, bukan “I”. ✓ Do you want **me to** help?' },
  { id: 'x_leti', kinds: O, re: /\blet i\b/g, name: 'Let me + V1', err: 'Gunakan **Let me** + V1, bukan “Let I”.' },
  { id: 'x_youbetter', kinds: S, re: /\b(?:you|u) better (?!than|at|now|person)|\byou(?:'re| are) better to\b/g, tone: 'blunt', name: 'You’d better + V1', err: 'Tulis **You’d better** (= You had better) + V1. ✗ You better go → ✓ You’d better go.' },
  { id: 'x_betteryou', kinds: S, re: /(?:^|[.!?,] *)better you\b/g, name: 'You’d better + V1', err: '“Better you …” adalah terjemahan harfiah. Yang benar: **You’d better** + V1 atau **You should** + V1.' },
  { id: 'x_amsuggest', kinds: S, re: /\b(?:i'm|i am) suggest\b|\bi suggestion\b/g, name: 'I suggest + V-ing', err: 'Cukup **I suggest** + V-ing, tanpa “am”.' },
  { id: 'x_advice', kinds: S, re: /\bi advice\b/g, name: 'I advise you to + V1', err: '“Advice” adalah kata benda. Kata kerjanya **advise**: I advise you to + V1.' },
  { id: 'x_ideanoa', kinds: S, re: /\b(?:be|is|it's) (?:very )?(?:good|great|nice) idea\b/g, tone: 'polite', name: 'It might be a good idea to + V1', err: 'Kurang “a”: It might be **a** good idea to + V1.' },
  { id: 'x_ideanoto', kinds: S, re: /\b(?:might|would|may|could) be a (?:very )?(?:good|great|nice|better) idea (?=[a-z])(?!to\b|if\b|for\b|and\b|because\b|too\b)/g, tone: 'polite', name: 'It might be a good idea to + V1', err: 'Kurang “to”: It might be a good idea **to** + V1.' },
  { id: 'x_likehelp', kinds: O, re: /\bi(?:'d| would) (?:like|love) help(?:ing)? you\b/g, name: 'I’d love to help', err: 'Kurang “to”: I’d like **to help** you.' },
  { id: 'x_youwantme', kinds: O, re: /(?:^|[.!?,] *)you want me to\b/g, q: true, tone: 'casual', name: 'Do you want me to + V1…?', err: 'Kalimat tanya perlu “Do”: **Do** you want me to + V1 …?' },
  // --- offers ---
  { id: 'wyl_me', kinds: O, re: /\bwould you (?:like|want|prefer) me\b/g, after: 'to+base', q: true, tone: 'polite', name: 'Would you like me to + V1…?' },
  { id: 'wyl_if', kinds: O, re: /\bwould you like it if\b|\bwould it help if i\b|\bwould you mind if i\b/g, after: 'free', q: true, tone: 'polite', name: 'Would it help if I…?' },
  { id: 'wyl', kinds: O, re: /\bwould you like\b/g, after: 'like', q: true, tone: 'polite', name: 'Would you like…?' },
  { id: 'dyw_me', kinds: O, re: /\bdo you (?:want|need) me\b/g, after: 'to+base', q: true, tone: 'casual', name: 'Do you want me to + V1…?' },
  { id: 'dyw', kinds: O, re: /\bdo you want\b/g, after: 'like', q: true, tone: 'casual', name: 'Do you want…?' },
  { id: 'need', kinds: O, re: /\bdo you need\b/g, after: 'like', q: true, tone: 'ok', name: 'Do you need…?' },
  { id: 'needhelp', kinds: O, re: /\bneed (?:a hand|some help|any help|help)\b(?=[^.!]*\?)/g, after: 'free', q: true, tone: 'casual', name: 'Need a hand…?' },
  { id: 'want_me', kinds: O, re: /\bwant me to\b/g, after: 'base', q: true, tone: 'casual', name: 'Want me to + V1…?' },
  { id: 'may_suggest', kinds: S, re: /\b(?:may|can|could) i suggest\b/g, after: 'ing', q: true, tone: 'polite', name: 'May I suggest + V-ing…?' },
  { id: 'anything', kinds: O, re: /\banything (?:else )?(?:that )?i can (?:do|help|bring|get)\b/g, after: 'free', q: true, tone: 'polite', name: 'Is there anything I can do…?' },
  { id: 'shall_i', kinds: O, re: /\bshall i\b/g, after: 'base', q: true, tone: 'polite', name: 'Shall I + V1…?' },
  { id: 'should_i', kinds: O, re: /\bshould i\b/g, after: 'base', q: true, tone: 'ok', name: 'Should I + V1…?' },
  { id: 'shall_we', kinds: S, re: /\bshall we\b/g, after: 'base', q: true, tone: 'polite', name: 'Shall we + V1…?' },
  { id: 'can_i', kinds: O, re: /\b(?:can|could|may) i\b/g, after: 'base', q: true, tone: 'polite', name: 'Can I / May I + V1…?' },
  { id: 'can_we', kinds: SO, re: /\b(?:can|could|may) we\b/g, after: 'base', q: true, tone: 'polite', name: 'Can we + V1…?' },
  { id: 'let_me', kinds: O, re: /\blet me\b/g, after: 'base', tone: 'ok', name: 'Let me + V1' },
  { id: 'allow_me', kinds: O, re: /\ballow me to\b/g, after: 'base', tone: 'polite', name: 'Allow me to + V1' },
  { id: 'happy', kinds: O, re: /\bi(?:'d| would|'m| am|'ll| will) (?:be )?(?:very |so |really )?(?:happy|glad|ready|willing) to\b|\bi(?:'d| would) (?:really )?(?:love|like) to(?= (?:help|bring|carry|buy|get|give|lend|share|study with|teach|explain|assist|collect|clean)\b)/g, after: 'base', tone: 'polite', name: 'I’d be happy to + V1' },
  { id: 'why_i', kinds: O, re: /\bwhy don'?t i\b/g, after: 'base', q: true, tone: 'ok', name: 'Why don’t I + V1…?' },
  { id: 'how_i', kinds: O, re: /\b(?:how|what) (?:about|if) i\b/g, after: 'free', q: true, tone: 'ok', name: 'What if I…?' },
  { id: 'hab_some', kinds: SO, re: /\b(?:how|what) about (?:some|a cup|a glass|a bottle|a slice|a piece|a bowl|an extra|a little|a plate|a pack)\b/g, after: 'free', q: true, tone: 'ok', name: 'How about some…?' },
  { id: 'ican', kinds: O, re: /\bi(?: can| could|'ll| will)\b(?!')(?! (?:see|understand|feel|know|imagine|relate|sleep|eat|not|never|be there|miss|always be)\b)/g, after: 'base', tone: 'ok', name: 'I can / I’ll + V1' },
  // --- suggestions ---
  { id: 'wdy', kinds: S, re: /\bwhy don'?t (?:you|we)\b/g, after: 'base', q: true, tone: 'direct', name: 'Why don’t you + V1…?' },
  { id: 'why_not', kinds: S, re: /\bwhy not\b/g, after: 'base', q: true, tone: 'direct', name: 'Why not + V1…?' },
  { id: 'what_if', kinds: S, re: /\bwhat if (?:you|we)\b|\bhow about if (?:you|we)\b|\b(?:how|what) about you and (?:i|me)\b/g, after: 'free', q: true, tone: 'ok', name: 'What if we…?' },
  { id: 'hab_we', kinds: S, re: /\b(?:how|what) about (?:we|you)\b(?= +[a-z])(?! (?:and|guys)\b)/g, after: 'base', q: true, tone: 'ok', name: 'How about we + V1…?' },
  { id: 'hab', kinds: S, re: /\b(?:how|what) about\b(?! (?:you|me|him|her|them|it)\b)/g, after: 'ing', q: true, tone: 'ok', name: 'How about + V-ing…?' },
  { id: 'ydb', kinds: S, re: /\b(?:you|we)(?:'d| had|d) better\b/g, after: 'base', tone: 'blunt', name: 'You’d better + V1' },
  { id: 'ys', kinds: S, re: /\byou (?:should|shouldn'?t|ought to)\b/g, after: 'base', tone: 'direct', name: 'You should + V1' },
  { id: 'isy', kinds: S, re: /\bi(?:'d| would)? (?:suggest|recommend) (?:that )?(?:you|we)\b/g, after: 'base', tone: 'polite', name: 'I suggest (that) you + V1' },
  { id: 'is', kinds: S, re: /\bi(?:'d| would)? (?:suggest|recommend)\b/g, after: 'ing', tone: 'polite', name: 'I suggest + V-ing' },
  { id: 'advise', kinds: S, re: /\bi(?:'d| would)? advise you\b/g, after: 'to+base', tone: 'direct', name: 'I advise you to + V1' },
  { id: 'mysug', kinds: S, re: /\bmy (?:suggestion|advice) is to\b/g, after: 'base', tone: 'ok', name: 'My suggestion is to + V1' },
  { id: 'iiwy', kinds: S, re: /\bif i (?:were|was|am|is|be) (?:you|in your (?:shoes|place|position))\b/g, after: 'ifwere', tone: 'ok', name: 'If I were you, I would + V1' },
  { id: 'lets', kinds: S, re: /\b(?:let'?s|let us)\b/g, after: 'base', tone: 'ok', name: 'Let’s + V1' },
  { id: 'idea', kinds: S, re: /\b(?:might|would|may|could) be a (?:very |really )?(?:good|great|nice|smart|better) idea to\b|\b(?:it'?s|it is) a (?:very |really )?(?:good|great|nice|smart) idea to\b/g, after: 'base', tone: 'polite', name: 'It might be a good idea to + V1' },
  { id: 'idea_if', kinds: S, re: /\b(?:might|would|may|could) be (?:a (?:good|great|nice|better) idea|better|good|great|nice) if (?:you|we)\b/g, after: 'free', tone: 'polite', name: 'It might be a good idea if you…' },
  { id: 'better_to', kinds: S, re: /\bit(?:'s| is| might be| would be| may be) (?:better|best|good|important) to\b/g, after: 'base', tone: 'polite', name: 'It might be better to + V1' },
  { id: 'we_should', kinds: S, re: /\bwe (?:should|could|might)\b/g, after: 'base', tone: 'polite', name: 'We should / We could + V1' },
  { id: 'we_can', kinds: SO, re: /\bwe can\b(?!')/g, after: 'base', tone: 'ok', name: 'We can + V1' },
  { id: 'you_could', kinds: S, re: /\byou (?:could|might)\b/g, after: 'base', tone: 'polite', name: 'You could + V1' },
  { id: 'you_can', kinds: S, re: /\byou can\b(?!')(?! (?:do (?:it|this|that)|always|count|manage|make it|trust me)\b)/g, after: 'base', tone: 'direct', name: 'You can + V1' },
  { id: 'hyt', kinds: S, re: /\bhave you (?:ever )?(?:tried|considered|thought about|thought of)\b/g, after: 'ing', q: true, tone: 'ok', name: 'Have you tried + V-ing…?' },
  { id: 'try', kinds: S, re: /(?:^|[.!?,;:] *|\b(?:just|please|maybe|perhaps|then|so|and) )try\b/g, after: 'try', tone: 'direct', name: 'Try + V-ing / to + V1' },
];

const SLANG = /\b(gonna|wanna|gotta|lol|lmao|bro|sis|dude|u|ur|ya|yeah|yep|nope|btw|gimme|wk(wk)+|anjay|guys|hey|yo|bestie|bruh|omg|pls|plz|thx|cuy|gan|sob|k|okay|ok|nah|ga|gak|dong|sih|deh)\b/gi;
const RUDE = /\b(stupid|lazy|idiot|dumb|shut up|bodoh|useless|loser|not my problem|(?:that's|it's|is) your problem|so slow|annoying|go away)\b|(?:^|[.!?] *)whatever\b/gi;
const ADDRESS_FORMAL = /\b(ma'?am|madam|sir|mrs\.?|mr\.?|ms\.?|miss|bu|pak|bapak|ibu)\b/gi;
const ADDRESS_FAMILY = /\b(mom|mum|mama|dad|papa|tante|aunt|auntie|om|uncle|kak|grandma|nenek|kakek)\b/gi;

const KIND_LIST = {
  suggest: 'Why don’t you + V1…? · How about + V-ing…? · You should + V1 · If I were you, I would + V1 · I suggest + V-ing · Let’s + V1',
  offer: 'Would you like me to + V1…? · Shall I + V1…? · Can I + V1…? · Let me + V1 · Do you want some…? · Would you like…?',
};

function tokensFrom(low, start) {
  const out = []; const re = /[a-z']+|[.!?]/g; re.lastIndex = start; let m;
  while ((m = re.exec(low)) && out.length < 9) { if (/[.!?]/.test(m[0])) break; out.push({ w: m[0].replace(/^'+|'+$/g, ''), i: m.index, e: m.index + m[0].length }); }
  return out;
}
const skipAdv = (arr, k) => {
  while (arr[k] && (SKIP_ADV.has(arr[k].w) || (arr[k].w === 'at' && arr[k + 1] && arr[k + 1].w === 'least'))) k += arr[k].w === 'at' ? 2 : 1;
  return k;
};
const lead = (nm) => nm.replace(/ \+.*$/, '').replace(/…\??$/, '');

/* check what follows one matched expression. returns { ok, tip, v: token|null } */
function checkAfter(ex, low, end, start, mt) {
  if (ex.err) return { ok: false, tip: ex.err, v: { i: start, e: end } };
  const tk = tokensFrom(low, end), nm = ex.name;
  if (ex.after === 'free') return { ok: true };
  if (ex.after === 'ifwere') {
    if (/\bif i (was|am|is|be)\b/.test(mt)) return { ok: false, tip: 'Gunakan “If I **were** you, …” (bukan was/am). Ini pengandaian, jadi selalu “were”.', v: { i: start, e: end } };
    const would = /\bi(?:'d| would(?:n't)?| could| might)\b/;
    let base = end, m2 = would.exec(low.slice(end));
    if (!m2) { base = 0; m2 = would.exec(low.slice(0, start)); }
    if (!m2) return { ok: false, tip: 'Lengkapi: “If I were you, **I would** + V1 …” (contoh: If I were you, I would talk to her).', v: null };
    const t2 = tokensFrom(low, base + m2.index + m2[0].length);
    return judgeBase(t2[skipAdv(t2, 0)], 'If I were you, I would');
  }
  if (ex.after === 'to+base') {
    const k = skipAdv(tk, 0), ld = lead(nm).replace(/ to$/, '');
    if (!tk[k] || tk[k].w !== 'to') return { ok: false, tip: `Setelah “${ld}” harus ada **to** + V1. Contoh: “${ld} **to help** you?”`, v: tk[k] || null };
    return judgeBase(tk[skipAdv(tk, k + 1)], ld + ' to');
  }
  const k = skipAdv(tk, 0), t = tk[k];
  if (ex.after === 'base') {
    if (ex.id === 'lets' && /^lets$/.test(mt.trim())) return { ok: false, tip: 'Tulis **Let’s** (dengan apostrof). “Lets” artinya “membiarkan”, bukan ajakan.', v: { i: start, e: end } };
    return judgeBase(t, lead(nm), ex.id);
  }
  if (ex.after === 'like') {
    const ld = lead(nm);
    if (!t) return { ok: false, tip: `Lengkapi kalimatnya: “${ld} **some food**?” atau “${ld} **to join** us?”`, v: null };
    if (t.w === 'to') return judgeBase(tk[skipAdv(tk, k + 1)], ld + ' to');
    if (ONLY_VERB.has(t.w) || verbForm(t.w) === 'ing') return { ok: false, v: t, tip: `Setelah “${ld}” gunakan **to + V1** atau kata benda: “${ld} **to ${baseOf(t.w)}** …?”` };
    return { ok: true, v: t };
  }
  if (ex.after === 'try') {
    if (!t) return { ok: true };
    if (t.w === 'to') return judgeBase(tk[skipAdv(tk, k + 1)], 'try to');
    if (ONLY_VERB.has(t.w) || t.w === 'relax' || t.w === 'breathe') return { ok: false, v: t, tip: `Setelah “try” gunakan **V-ing** atau **to + V1**: “Try ${ingOf(t.w)} …” / “Try to ${t.w} …”.` };
    return { ok: true, v: t };
  }
  if (ex.after === 'ing') {
    if (!t) return { ok: false, tip: `Lengkapi kalimatnya setelah “${lead(nm)}”.`, v: null };
    if (ex.id === 'is' && t.w === 'that') return { ok: true, v: t };
    if (ex.id === 'is' && t.w === 'for') return { ok: false, v: t, tip: 'Bukan “I suggest **for** you …”. Pakai “I suggest (that) **you** + V1” atau “I suggest + V-ing”.' };
    const f = verbForm(t.w);
    if (f === 'ing') return { ok: true, v: t };
    if (f === 'to') {
      if (ex.id === 'hyt') return judgeBase(tk[skipAdv(tk, k + 1)], 'tried to');
      return { ok: false, v: t, tip: ex.id === 'is' ? 'Bukan “I suggest **to** …”. Pakai “I suggest + V-ing” (I suggest taking…) atau “I suggest (that) you + V1”.' : `Setelah “${lead(nm)}” jangan pakai “to”. Gunakan V-ing: “How about **taking** a break?”` };
    }
    const noun = /^(water|text|rest|sleep|music|help|work|exercise|drink|chat|call|photo|book|test|dance|cheer)$/.test(t.w) && (!tk[k + 1] || /^(for|with|on|in|at|and|or|after|before|tomorrow|tonight|together|first)$/.test(tk[k + 1].w));
    if (!noun && (f === 'base' || f === 'past' || f === 'third')) return { ok: false, v: t, tip: `Setelah “${lead(nm)}” gunakan **V-ing**, bukan “${t.w}”. Contoh: “${lead(nm)} **${ingOf(t.w)}** …”.` };
    return { ok: true, v: t }; // a noun phrase: "How about pizza?"
  }
  return { ok: true };
}
function ingOf(w) {
  w = baseOf(w);
  if (/ie$/.test(w)) return w.slice(0, -2) + 'ying';
  if (/[^aeiouy]e$/.test(w) && w !== 'be') return w.slice(0, -1) + 'ing';
  if (/^(stop|plan|shop|run|sit|swim|get|put|cut|set|jog|chat|grab|hug|win)$/.test(w)) return w + w.slice(-1) + 'ing';
  return w + 'ing';
}
/* a second verb straight after the first one: "should be practise", "why don’t you try practise" */
function afterVerb(low, v) {
  const w = low.slice(v.i, v.e); if (w !== 'be' && w !== 'try') return null;
  const tk = tokensFrom(low, v.e), t = tk[skipAdv(tk, 0)];
  if (!t || !ONLY_VERB.has(t.w) || /^(clean|find)$/.test(t.w)) return null;
  return { i: t.i, e: t.e, tip: w === 'be' ? `Pilih salah satu kata kerja: cukup “**${t.w}**”, tanpa “be”.` : `Setelah “try” gunakan **V-ing** atau **to + V1**: “try **${ingOf(t.w)}**” / “try **to ${t.w}**”.` };
}
const TO_TIPS = {
  ydb: 'Ingat: **You’d better + V1**, TANPA “to”. ✗ You’d better to go → ✓ You’d better go.',
  isy: 'Ingat: **I suggest (that) you + V1**, TANPA “to”. ✗ I suggest you to rest → ✓ I suggest you rest.',
  lets: 'Ingat: **Let’s + V1**, TANPA “to”. ✗ Let’s to go → ✓ Let’s go.',
  let_me: 'Ingat: **Let me + V1**, TANPA “to”. ✗ Let me to help → ✓ Let me help.',
  ys: 'Ingat: **should + V1**, TANPA “to”. ✗ You should to sleep → ✓ You should sleep.',
};
function judgeBase(t, ld, id) {
  if (!t) return { ok: false, v: null, tip: `Tambahkan kata kerja (V1) setelah “${ld}”.` };
  const f = verbForm(t.w);
  if (f === 'to') return { ok: false, v: t, tip: TO_TIPS[id] || `Setelah “${ld}” langsung V1, tanpa “to”.` };
  if (f === 'ing') return { ok: false, v: t, tip: `Setelah “${ld}” gunakan **V1** (bentuk dasar), bukan V-ing: “${t.w}” → “**${baseOf(t.w)}**”.` };
  if (f === 'past') return { ok: false, v: t, tip: `Setelah “${ld}” gunakan **V1**, bukan bentuk lampau: “${t.w}” → “**${baseOf(t.w)}**”.` };
  if (f === 'third') return { ok: false, v: t, tip: `Setelah “${ld}” gunakan **V1** tanpa -s/-es: “${t.w}” → “**${baseOf(t.w)}**”.` };
  if (ADJ.has(t.w)) return { ok: false, v: t, tip: `“${t.w}” adalah kata sifat, jadi perlu **be**: “${ld} **be ${t.w}**”.` };
  if (NOT_VERB.has(t.w)) return { ok: false, v: t, tip: `Setelah “${ld}” harus ada kata kerja (V1), bukan “${t.w}”.` };
  return { ok: true, v: t };
}
const PAST_BASE = { went: 'go', took: 'take', made: 'make', ate: 'eat', drank: 'drink', slept: 'sleep', bought: 'buy', brought: 'bring', came: 'come', gave: 'give', told: 'tell', wrote: 'write', saw: 'see', got: 'get', did: 'do', had: 'have', was: 'be', were: 'be', sent: 'send', spent: 'spend', left: 'leave', met: 'meet', sang: 'sing', ran: 'run', sat: 'sit', kept: 'keep', thought: 'think', found: 'find', felt: 'feel', paid: 'pay', chose: 'choose', wore: 'wear', forgot: 'forget', began: 'begin', taught: 'teach', sold: 'sell', drove: 'drive', rode: 'ride', flew: 'fly', held: 'hold', lent: 'lend', built: 'build', spoke: 'speak', drew: 'draw', threw: 'throw', understood: 'understand', knew: 'know', stood: 'stand' };
function baseOf(w) {
  w = w.toLowerCase();
  if (BASE_VERBS.has(w)) return w;
  if (PAST_BASE[w]) return PAST_BASE[w];
  if (/ing$/.test(w)) {
    const s = w.slice(0, -3);
    if (BASE_VERBS.has(s)) return s;
    if (BASE_VERBS.has(s + 'e')) return s + 'e';
    if (/(.)\1$/.test(s) && BASE_VERBS.has(s.slice(0, -1))) return s.slice(0, -1);
    if (/y$/.test(s) && BASE_VERBS.has(s.slice(0, -1) + 'ie')) return s.slice(0, -1) + 'ie';
    return s;
  }
  if (/ie[sd]$/.test(w)) return w.slice(0, -3) + 'y';
  for (const cut of [1, 2, 3]) if (/(s|es|d|ed)$/.test(w) && BASE_VERBS.has(w.slice(0, -cut))) return w.slice(0, -cut);
  return /s$/.test(w) ? w.slice(0, -1) : w;
}

/* find every expression; more specific patterns claim their position first */
function findExprs(low) {
  const found = [], taken = [];
  EXPRS.forEach((ex) => {
    ex.re.lastIndex = 0; let m;
    while ((m = ex.re.exec(low))) {
      const pad = /^[^a-z]*/.exec(m[0])[0].length, s = m.index + pad, e = m.index + m[0].length;
      if (!taken.some(([a, b]) => s < b && e > a)) { found.push({ ex, s, e, mt: m[0].slice(pad), kinds: ex.kinds }); taken.push([s, e]); }
      if (m[0].length === 0) ex.re.lastIndex++;
    }
  });
  found.forEach((f) => {
    const rest = low.slice(f.e);
    if (f.ex.id === 'you_can' && /^ (?:use|have|borrow|take|share|call|ask me|text|study with me|sit with)\b/.test(rest)) f.kinds = SO;
    if (f.ex.id === 'shall_we' && /^ (?:help|bring you|carry|assist)/.test(rest)) f.kinds = SO;
    // "Can I have / borrow …?" asks for something; it does not offer anything
    if (f.ex.id === 'can_i' && /^ (?:have|borrow|ask|go|eat|leave|copy|sleep)\b/.test(rest) && !/\b(?:for|with) you\b/.test(rest)) { f.kinds = []; f.request = true; }
  });
  return found.sort((a, b) => a.s - b.s);
}

const EMOTICON = /(?:\s*(?:\b(?:ha){2,}h?\b|\b(?:he|hi){2,}\b|:'?-?[)(DdPpOo3]|;-?\)|<3|\^_*\^|xd|[\u{1F000}-\u{1FAFF}\u{2190}-\u{2BFF}\u{FE0F}\u{200D}]))+\s*$/iu;
/* how much each check is worth (sums to 1): the target pattern matters most */
const CHECK_W = { expr: 0.25, form: 0.3, punct: 0.12, tone: 0.15, topic: 0.1, len: 0.08 };

/* task: { want: 'suggest'|'offer'|'either', formal: 0|1|2 (or from CAST), topic: [stems] } */
function checkMessage(text, task) {
  const raw = String(text || '');
  const low = raw.replace(/[’‘`´]/g, "'").toLowerCase();
  const formal = typeof task.formal === 'number' ? task.formal : task.formal ? 2 : 0;
  const want = task.want || 'either';
  const found = findExprs(low);
  const marks = [], checks = [], notes = [];
  const toks = [...low.matchAll(/[a-z']+/g)];
  const typo = toks.find((m) => Object.prototype.hasOwnProperty.call(TYPOS, m[0]));
  // 1. expression
  const kinds = [...new Set(found.flatMap((f) => f.kinds))];
  const okKind = want === 'either' ? kinds.length > 0 : kinds.includes(want);
  let tip1 = '';
  if (!okKind) {
    if (typo && !kinds.length) tip1 = `Cek ejaan dulu: “${typo[0]}” → “**${TYPOS[typo[0]]}**”.`;
    else if (found.some((f) => f.request)) tip1 = 'Kalimat itu MEMINTA sesuatu, bukan menawarkan. Coba: ' + KIND_LIST.offer;
    else if (want !== 'offer' && /\b(must|have to|need to)\b/.test(low) && !kinds.length) tip1 = '“Must / have to / need to” terdengar seperti perintah. Untuk saran pakai: ' + KIND_LIST.suggest;
    else if (want !== 'suggest' && /\bi want to\b/.test(low) && !kinds.length) tip1 = '“I want to …” hanya menyatakan keinginanmu. Untuk menawarkan pakai: ' + KIND_LIST.offer;
    else if (!kinds.length) tip1 = want === 'either' ? 'Gunakan ungkapan saran atau tawaran, misalnya: Why don’t you + V1…? · How about + V-ing…? · Would you like…? · Shall I + V1…?' : `Belum ada ungkapan ${want === 'suggest' ? 'saran' : 'tawaran'}. Coba: ${KIND_LIST[want]}`;
    else tip1 = want === 'suggest' ? 'Itu TAWARAN. Di sini temanmu butuh SARAN: Why don’t you…? / How about + V-ing…? / You should…' : 'Itu SARAN. Di sini kamu diminta MENAWARKAN sesuatu: Would you like me to…? / Shall I…? / Let me…';
  }
  checks.push({ id: 'expr', ok: okKind, label: want === 'either' ? 'Ungkapan saran / tawaran' : want === 'suggest' ? 'Ungkapan saran' : 'Ungkapan tawaran', tip: tip1 });
  // 2. verb form after each expression
  let formOk = found.length > 0, formTip = found.length ? '' : 'Belum ada ungkapan yang bisa dicek pola kata kerjanya.';
  found.forEach((f) => {
    marks.push([f.s, f.e, 'hl-ex']);
    const r = checkAfter(f.ex, low, f.e, f.s, f.mt);
    if (r.v) marks.push([r.v.i, r.v.e, r.ok ? 'hl-v' : 'hl-bad']);
    if (r.ok && r.v) { const n2 = afterVerb(low, r.v); if (n2) { r.ok = false; r.tip = n2.tip; marks.push([n2.i, n2.e, 'hl-bad']); } }
    if (!r.ok) { formOk = false; if (!formTip) formTip = r.tip; }
  });
  const toIng = /\b(?:go|want|like|need|try|help you|have|able|ready|how) to (\w+ing)\b/.exec(low);
  if (toIng && formOk && verbForm(toIng[1]) === 'ing') { formOk = false; formTip = `Setelah “to” gunakan **V1**: “to ${toIng[1]}” → “to **${baseOf(toIng[1])}**”.`; marks.push([toIng.index + toIng[0].length - toIng[1].length, toIng.index + toIng[0].length, 'hl-bad']); }
  checks.push({ id: 'form', ok: formOk, label: 'Bentuk kata kerja', tip: formTip });
  // 3. capital letters, apostrophes and end punctuation (question mark for question forms)
  const trimmed = raw.trim().replace(EMOTICON, '');
  const first = trimmed.replace(/^[^A-Za-z]+/, '').charAt(0);
  const safe = low.replace(/\b(mrs|mr|ms|dr|st)\./g, (m) => m.slice(0, -1) + '_').replace(/\b([ap])\.m\./g, '$1_m_').replace(/\be\.g\./g, 'e_g_').replace(/(\d)\.(\d)/g, '$1_$2').replace(/\.{2,}/g, (m) => '_'.repeat(m.length));
  const badQ = found.find((f) => { if (!f.ex.q) return false; const m = /[.!?]+/.exec(safe.slice(f.e)); return !m || !m[0].includes('?'); });
  const noApos = toks.find((m) => Object.prototype.hasOwnProperty.call(NO_APOS, m[0]) && m[0] !== 'lets');
  const smallI = /(^|[\s"'“(])i(?=$|[\s',.!?’])/.exec(raw);
  let pTip = '';
  if (!first || first !== first.toUpperCase()) pTip = 'Awali pesan dengan huruf kapital.';
  else if (badQ) pTip = `“${lead(badQ.ex.name)}” adalah kalimat tanya, jadi akhiri kalimat itu dengan tanda tanya (?).`;
  else if (noApos) { pTip = `Jangan lupa apostrof: “${noApos[0]}” → “**${NO_APOS[noApos[0]]}**”.`; marks.push([noApos.index, noApos.index + noApos[0].length, 'hl-bad']); }
  else if (smallI) { const p = smallI.index + smallI[1].length; pTip = 'Kata “I” (saya) selalu huruf kapital.'; marks.push([p, p + 1, 'hl-bad']); }
  else if (!/[.!?…]["'”’)]*$/.test(trimmed) && !(formal < 2 && trimmed.length < raw.trim().length)) pTip = 'Akhiri pesan dengan tanda baca (. ! atau ?).';
  checks.push({ id: 'punct', ok: !pTip, label: 'Kapital & tanda baca', tip: pTip });
  // 4. tone vs recipient
  const slang = [...low.matchAll(SLANG)];
  const rude = [...low.matchAll(RUDE)].filter((m) => !/\b(?:not|never|isn't|aren't|don't feel)(?: \w+)? *$/.test(low.slice(0, m.index)));
  const addrF = [...low.matchAll(ADDRESS_FORMAL)], addrFam = [...low.matchAll(ADDRESS_FAMILY)];
  rude.forEach((m) => marks.push([m.index, m.index + m[0].length, 'hl-bad']));
  (formal ? addrF.concat(addrFam) : []).forEach((m) => marks.push([m.index, m.index + m[0].length, 'hl-addr']));
  let tTip = '';
  if (rude.length) tTip = `“${rude[0][0].replace(/^[.!? ]+/, '')}” terdengar kasar. Saran dan tawaran harus terdengar peduli, bukan menghakimi.`;
  else if (formal === 2) {
    const bossy = found.find((f) => f.ex.tone === 'blunt' || f.ex.tone === 'direct'), casual = found.find((f) => f.ex.tone === 'casual');
    if (slang.length) { tTip = `Ke guru, hindari bahasa gaul seperti “${slang[0][0]}”.`; slang.forEach((m) => marks.push([m.index, m.index + m[0].length, 'hl-bad'])); }
    else if (!addrF.length) tTip = 'Ke guru, sapa dengan sopan: “Ma’am”, “Sir”, atau “Mrs. Ratna”.';
    else if (bossy) tTip = `“${lead(bossy.ex.name)}” terdengar menyuruh guru. Lebih sopan: “Would you like me to…?”, “Shall I…?”, “It might be a good idea to…”.`;
    else if (casual) tTip = `“${lead(casual.ex.name)}” terlalu santai untuk guru. Lebih sopan: “**Would you like** me to…?” atau “**Shall I**…?”.`;
  } else if (formal === 1) {
    const heavy = slang.filter((m) => !/^(ok|okay|yeah|hey|guys)$/.test(m[0]));
    if (heavy.length) { tTip = `Ke orang yang lebih tua, hindari bahasa gaul seperti “${heavy[0][0]}”.`; heavy.forEach((m) => marks.push([m.index, m.index + m[0].length, 'hl-bad'])); }
    else if (found.some((f) => f.ex.tone === 'blunt')) tTip = '“You’d better…” terdengar seperti menyuruh, kurang sopan untuk orang yang lebih tua. Coba “Shall I…?” atau “Would you like me to…?”.';
  } else if (slang.some((m) => /^(u|ur)$/.test(m[0]))) notes.push('“u / ur” boleh di chat santai, tetapi di tugas sekolah tulis “you / your”.');
  checks.push({ id: 'tone', ok: !tTip, label: formal === 2 ? 'Formal untuk guru' : formal === 1 ? 'Sopan ke yang lebih tua' : 'Ramah, tidak kasar', tip: tTip });
  // 5. topic
  const topic = task.topic || [];
  const hit = toks.filter((m) => topic.some((k) => m[0].startsWith(k.toLowerCase())));
  hit.forEach((m) => marks.push([m.index, m.index + m[0].length, 'hl-top']));
  const topOk = !topic.length || hit.length > 0;
  checks.push({ id: 'topic', ok: topOk, label: 'Sesuai situasi', tip: topOk ? '' : 'Pesanmu belum menjawab situasinya. Baca lagi tugasnya, lalu sebutkan hal yang berhubungan, misalnya: ' + topic.filter((x) => x.length > 3).slice(0, 4).join(', ') + '.' });
  // 6. complete English message, no obvious typos
  const n = words(raw.replace(/[^\p{L}\p{N}'’ ]/gu, ' ')).length;
  const indo = toks.find((m) => INDO.has(m[0]));
  let lTip = '';
  if (n < 4) lTip = 'Terlalu pendek. Tulis kalimat lengkap.';
  else if (n > 40) lTip = 'Terlalu panjang untuk chat. Ringkas saja.';
  else if (typo) { lTip = `Cek ejaan: “${typo[0]}” → “**${TYPOS[typo[0]]}**”.`; marks.push([typo.index, typo.index + typo[0].length, 'hl-bad']); }
  else if (indo) { lTip = `“${indo[0]}” adalah bahasa Indonesia. Tulis seluruh pesan dalam bahasa Inggris.`; marks.push([indo.index, indo.index + indo[0].length, 'hl-bad']); }
  checks.push({ id: 'len', ok: !lTip, label: 'Lengkap & ejaan', tip: lTip });
  // friendly notes that do not cost points
  const art = /\b(carry|bring|make|design|draw|take|write|use|hold|lift|join|create|have)\s+(box|card|photo|logo|video|book|bag|mirror|plan|poster|club|form|picture|break|nap|deep breath)\b(?! \w+(?:s|ing)\b)/.exec(low);
  if (art) notes.push(`Kata benda tunggal perlu a / the: “${art[1]} **${/^[aeiou]/.test(art[2]) ? 'an' : 'a'} ${art[2]}**”.`);
  const passed = checks.filter((c) => c.ok).length, total = checks.length;
  const pts = checks.reduce((v, c) => v + (c.ok ? CHECK_W[c.id] : 0), 0);
  const s = passed === total ? 2 : okKind && passed >= total - 2 ? 1 : 0;
  return { checks, passed, total, kinds, notes, pts: okKind ? pts : Math.min(pts, 0.25), found: found.map((f) => f.ex.id), html: paint(raw, marks), s };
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
