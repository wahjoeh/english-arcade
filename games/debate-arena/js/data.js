'use strict';
/* ============================================================
   DATA: glossary, ranks, badges, fallacies, persuasive-language
         lexicon, writing checker, generic rebuttal pools, handbook
   ============================================================ */
const PASS = 60;

const FLOW = [
  { id: 'research', icon: 'research', name: 'Research', title: 'Collect your evidence', skills: 'Reading · Critical thinking', hb: 'evidence', goal: 'Clip strong evidence for your side', goalId: 'Ambil bukti kuat untuk pihakmu' },
  { id: 'thesis', icon: 'bulb', name: 'Thesis', title: 'Forge your thesis', skills: 'Writing · Persuasive language', hb: 'structure', goal: 'Hook the audience and state your position', goalId: 'Tarik perhatian dan nyatakan posisimu' },
  { id: 'args', icon: 'bricks', name: 'Arguments', title: 'Build your arguments', skills: 'Writing · Critical thinking', hb: 'structure', goal: 'Build 3 paragraphs: Point, Evidence, Explanation', goalId: 'Susun 3 paragraf: Point, Evidence, Explanation' },
  { id: 'reit', icon: 'loop', name: 'Reiteration', title: 'Write your reiteration', skills: 'Writing', hb: 'structure', goal: 'Restate your thesis in new words', goalId: 'Tegaskan ulang thesis dengan kata-kata baru' },
  { id: 'arena', icon: 'mic', name: 'Arena', title: 'Face the debate', skills: 'Critical thinking · Persuasive language', hb: 'fallacy', goal: 'Win the audience: rebut, deliver, catch fallacies', goalId: 'Rebut hati penonton: sanggah, sampaikan, tangkap fallacy' },
  { id: 'verdict', icon: 'scales', name: 'Verdict', title: 'The judges decide', skills: 'Your analytical exposition', hb: 'example', goal: 'See the judges’ decision and your full text', goalId: 'Lihat keputusan juri dan teks utuhmu' },
];
const SKILLS = {
  reading: { icon: '📖', name: 'Reading', id: 'Membaca & menilai sumber' },
  writing: { icon: '✍️', name: 'Writing', id: 'Menulis thesis, argumen, reiteration' },
  critical: { icon: '🧠', name: 'Critical thinking', id: 'Bukti, rebuttal, fallacy' },
  persuasive: { icon: '📣', name: 'Persuasive language', id: 'Bahasa persuasif' },
};

const TIERS = {
  1: { name: 'Rookie Cup', sub: 'Everyday school topics', lock: '' },
  2: { name: 'Regional Championship', sub: 'Society & environment', lock: 'Win any Rookie Cup motion to unlock' },
  3: { name: 'National Final', sub: 'Technology & economy', lock: 'Win any Regional motion to unlock' },
};

/* three adjudicators; each one cares about something different */
const JUDGES = [
  { name: 'Mrs. Ratna', role: 'Judges your evidence', off: -6, skill: 'reading', tip: 'bring stronger, more reliable evidence', good: 'Your evidence was relevant and reliable.', bad: 'I needed stronger, more reliable evidence.', look: { skin: 2, hair: 'hijab', hairC: '#3b2a4f', top: '#5b3f8a', outfit: 'blazer', glasses: true } },
  { name: 'Mr. Bayu', role: 'Judges your rebuttals', off: 0, skill: 'critical', tip: 'answer the claim itself with a reason or a fact', good: 'Your rebuttals answered the real issue.', bad: 'Answer the claim itself, with a reason or a fact.', look: { skin: 3, hair: 'short', hairC: '#151515', top: '#2c3e50', outfit: 'suit', tie: '#c0392b', mustache: true } },
  { name: 'Ms. Clara', role: 'Judges your language', off: 6, skill: 'persuasive', tip: 'sound more confident and stay polite', good: 'Persuasive and respectful. Well done.', bad: 'Sound more confident, and stay polite.', look: { skin: 0, hair: 'bun', hairC: '#6b3b1f', top: '#1f6f78', outfit: 'blazer' } },
];

const RANKS = [
  [0, 'Novice Speaker', 'mic'], [150, 'Club Debater', 'user'], [400, 'Varsity Speaker', 'megaphone'], [800, 'Rebuttal Specialist', 'shield'],
  [1300, 'Whip Speaker', 'bolt'], [1900, 'Best Speaker', 'medal'], [2600, 'Adjudicator', 'scales'], [3500, 'National Champion', 'trophy'], [4600, 'World Schools Legend', 'globe'],
];

const BADGES = {
  first: { icon: 'mic', name: 'First Words', d: 'Finish your first debate.' },
  win: { icon: 'trophy', name: 'Victory!', d: 'Win a debate.' },
  unani: { icon: 'scales', name: 'Unanimous', d: 'Win a debate 3–0.' },
  both: { icon: 'loop', name: 'Both Sides Now', d: 'Win the same motion as PRO and as CONTRA.' },
  fact: { icon: 'research', name: 'Fact Checker', d: 'Finish Research with no weak, irrelevant or wrong-side clips.' },
  writer: { icon: 'pencil', name: 'Wordsmith', d: 'Your own thesis and reiteration pass every check.' },
  fallacy: { icon: 'flag', name: 'Fallacy Hunter', d: 'Spot every fallacy in one debate.' },
  combo: { icon: 'flame', name: 'On Fire', d: 'Reach a 5-answer combo in the Arena.' },
  best: { icon: 'star', name: 'Best Speaker', d: 'Score 90% or more in a debate.' },
  champ: { icon: 'crown', name: 'National Champion', d: 'Win a National Final motion.' },
  rush: { icon: 'bolt', name: 'Lightning Mind', d: 'Score 20+ in the Lightning Round.' },
  words: { icon: 'words', name: 'Word Collector', d: 'Collect 25 words in your Word Bank.' },
  comeback: { icon: 'target', name: 'Comeback Kid', d: 'Master 5 of your own mistakes in Practice.' },
  legend: { icon: 'globe', name: 'Tournament Legend', d: 'Win all six motions.' },
};

/* ---------- logical fallacies ---------- */
const FALLACIES = {
  hasty: { name: 'Hasty generalisation', id: 'Generalisasi terburu-buru', d: 'A big conclusion from too few examples.', ex: '“My two friends failed, so everyone will fail.”', idd: 'Kesimpulan besar dari contoh yang terlalu sedikit.' },
  adhom: { name: 'Ad hominem', id: 'Menyerang pribadi', d: 'Attacking the person instead of the argument.', ex: '“You are too young to understand.”', idd: 'Menyerang orangnya, bukan argumennya.' },
  band: { name: 'Bandwagon', id: 'Ikut-ikutan mayoritas', d: 'Claiming something is right because many people do or believe it.', ex: '“Everyone does it, so it must be fine.”', idd: 'Menganggap benar hanya karena banyak orang melakukannya.' },
  slope: { name: 'Slippery slope', id: 'Lereng licin', d: 'Claiming one small step will lead to an extreme chain of events, without proof.', ex: '“If we allow this, soon everything will collapse.”', idd: 'Menganggap satu langkah kecil pasti berujung bencana beruntun, tanpa bukti.' },
  dilemma: { name: 'False dilemma', id: 'Dilema palsu', d: 'Pretending there are only two options when there are more.', ex: '“Either we ban it, or we destroy our future.”', idd: 'Seolah hanya ada dua pilihan, padahal ada yang lain.' },
  emotion: { name: 'Appeal to emotion', id: 'Memainkan emosi', d: 'Using feelings (fear, pity, anger) instead of reasons and evidence.', ex: '“Think of the poor crying children!”', idd: 'Memakai rasa takut, kasihan, atau marah sebagai pengganti alasan.' },
  straw: { name: 'Straw man', id: 'Memelintir argumen lawan', d: 'Twisting the opponent’s argument into a weaker one and attacking that instead.', ex: '“So you want students to never study again?”', idd: 'Memelintir pendapat lawan menjadi lebih lemah, lalu menyerangnya.' },
};

/* ---------- generic weak rebuttals (tiers 2 and 3 add one of these) ---------- */
const BAD_REBUTTALS = [
  { t: 'My opponent is clearly too young and inexperienced to understand this issue. People who have never studied it properly should not be taken seriously, so we can simply ignore what they said.', why: 'Ad hominem: it attacks the speaker, not the argument.', whyId: 'Menyerang pribadi lawan, bukan argumennya.' },
  { t: 'Their school has lost many debates before, and everybody in this room knows it. A team with such a weak record is probably wrong again, so this argument does not need an answer.', why: 'Ad hominem: who says it does not decide whether it is true.', whyId: 'Siapa yang bicara tidak menentukan benar atau salahnya argumen.' },
  { t: 'Well, that is actually a very good point, and I have to agree with it. My opponent explained it very clearly, so I do not really have anything to add about this issue.', why: 'This concedes the point and gives the round to your opponent.', whyId: 'Mengaku kalah. Sanggahan harus menantang klaim lawan.' },
  { t: 'That is simply wrong, and everybody knows that it is wrong. Any sensible person can see it immediately, so I do not think we need to waste any more time discussing it.', why: '“Everybody knows” is not a reason. A rebuttal needs logic or evidence.', whyId: '"Semua orang tahu" bukan alasan. Sanggahan butuh logika atau bukti.' },
  { t: 'I do not really need any evidence for this, because I feel very strongly that my side is right. If you listen to your heart, you will surely feel exactly the same way.', why: 'Feelings are not evidence.', whyId: 'Perasaan bukan bukti. Pakai fakta, data, atau alasan yang jelas.' },
  { t: 'That is an interesting point, but I would like to talk about something else instead. Last month my family visited Bali, and we saw many beautiful places that everyone should visit one day.', why: 'Irrelevant: it changes the subject and leaves their argument standing.', whyId: 'Tidak relevan: mengganti topik, argumen lawan tetap berdiri.' },
];

/* ---------- connectives for argument paragraphs ---------- */
const CONNECTIVES = [
  { ok: ['Firstly,', 'First of all,', 'To begin with,'], bad: ['In conclusion,', 'However,', 'Finally,', 'Secondly,'] },
  { ok: ['Secondly,', 'Moreover,', 'Furthermore,', 'In addition,'], bad: ['In conclusion,', 'On the other hand,', 'Firstly,', 'Nevertheless,'] },
  { ok: ['Finally,', 'Lastly,', 'Last but not least,'], bad: ['To begin with,', 'In conclusion,', 'However,', 'Firstly,'] },
];
const CONN_WHY = {
  'In conclusion,': ['“In conclusion” opens the Reiteration, not an argument.', '"In conclusion" untuk membuka reiteration (penutup), bukan argumen.'],
  'However,': ['“However” shows contrast, so your argument would sound like it disagrees with the one before.', '"However" menunjukkan pertentangan, padahal argumenmu saling mendukung.'],
  'On the other hand,': ['“On the other hand” introduces the opposite view, not another reason for your side.', '"On the other hand" mengenalkan pandangan lawan, bukan alasan tambahanmu.'],
  'Nevertheless,': ['“Nevertheless” shows contrast, not addition.', '"Nevertheless" menunjukkan pertentangan, bukan tambahan.'],
  'Finally,': ['“Finally” marks the LAST argument, not this one.', '"Finally" hanya untuk argumen TERAKHIR.'],
  'Firstly,': ['“Firstly” marks the FIRST argument only.', '"Firstly" hanya untuk argumen PERTAMA.'],
  'Secondly,': ['“Secondly” marks the second argument, not the first.', '"Secondly" untuk argumen kedua, bukan yang pertama.'],
  'To begin with,': ['“To begin with” marks the first argument only.', '"To begin with" hanya untuk argumen pertama.'],
};

/* ---------- why a forum post is weak ---------- */
const FLAWS = {
  band: { t: 'It uses popularity as proof: many people saying something does not make it true.', id: 'Memakai "banyak orang begitu" sebagai bukti (bandwagon).' },
  one: { t: 'It uses one person’s own experience to draw a big conclusion about everybody.', id: 'Memakai pengalaman satu-dua orang untuk menyimpulkan semuanya (generalisasi terburu-buru).' },
  emotion: { t: 'It relies on strong feelings and big exaggeration instead of any facts or data.', id: 'Mengandalkan emosi dan melebih-lebihkan, bukan fakta.' },
  opinion: { t: 'It is only a personal opinion, and no data or expert is given to support it.', id: 'Hanya opini pribadi, tanpa data atau pendapat ahli.' },
  off: { t: 'It talks about something else and has nothing at all to do with the motion.', id: 'Sama sekali tidak membahas mosi.' },
};

/* ---------- first-time guide (Indonesian) ---------- */
const GUIDE = [
  { icon: 'target', t: 'Tujuanmu', d: 'Menangkan debat di depan <b>3 juri</b>. Kamu memilih pihak <b>PRO</b> (setuju) atau <b>CONTRA</b> (tidak setuju) terhadap sebuah mosi.' },
  { icon: 'bricks', t: 'Bangun teksmu', d: '<b>Research</b> (cari bukti) → <b>Thesis</b> → <b>Arguments</b> (Point, Evidence, Explanation) → <b>Reiteration</b>. Hasilnya adalah teks <b>analytical exposition</b> buatanmu.' },
  { icon: 'mic', t: 'Hadapi lawan', d: 'Di <b>Arena</b> kamu menyanggah lawan, menyampaikan argumen, dan menangkap kesalahan logika. Pilih jawaban yang <b>paling kuat</b>, bukan yang paling galak atau paling panjang.' },
  { icon: 'help', t: 'Butuh bantuan?', d: 'Tombol <b>ID</b> menampilkan terjemahan, tombol <b>buku</b> membuka Handbook, dan kata bergaris bisa diketuk. Salah jawab? Latih lagi di <b>Practice my mistakes</b>.' },
];

/* ---------- persuasive-language lexicon ---------- */
const LEX = {
  modal: { name: 'Modal', id: 'kata modal (keharusan/saran)', words: ['must not', 'must', 'should not', 'shouldn’t', "shouldn't", 'should', 'ought to', 'need to', 'needs to', 'have to', 'has to', 'cannot', 'can’t', "can't", 'will'] },
  mental: { name: 'Mental verb', id: 'kata kerja mental (pendapat)', words: ['strongly believe', 'believe', 'believes', 'think', 'feel', 'agree', 'disagree', 'am convinced', 'convinced', 'realise', 'realize', 'am sure', 'know', 'understand'] },
  eval: { name: 'Evaluative / emotive word', id: 'kata evaluatif/emotif', words: ['essential', 'crucial', 'vital', 'valuable', 'precious', 'important', 'necessary', 'serious', 'seriously', 'significant', 'harmful', 'dangerous', 'damaging', 'damage', 'damages', 'beneficial', 'effective', 'unfair', 'unacceptable', 'alarming', 'worrying', 'positive', 'negative', 'powerful', 'meaningful', 'healthy', 'unhealthy', 'terrible', 'excellent', 'wise', 'unwise', 'urgent', 'mistake', 'threat', 'protect', 'deserve', 'deserves', 'fair', 'safe', 'safer', 'better', 'worse', 'harm', 'benefits', 'benefit', 'undeniable'] },
  intens: { name: 'Intensifier', id: 'penegas', words: ['clearly', 'certainly', 'undoubtedly', 'definitely', 'obviously', 'surely', 'absolutely', 'indeed', 'strongly', 'truly', 'extremely', 'highly', 'simply', 'without a doubt', 'there is no doubt', 'it is clear', 'it is evident', 'evident', 'far', 'of course'] },
  conn: { name: 'Connective', id: 'kata penghubung', words: ['first of all', 'firstly', 'to begin with', 'secondly', 'thirdly', 'moreover', 'furthermore', 'in addition', 'besides', 'last but not least', 'finally', 'lastly', 'therefore', 'thus', 'hence', 'consequently', 'as a result', 'in conclusion', 'to sum up', 'to conclude', 'in short', 'all in all', 'for these reasons', 'in summary', 'however', 'because', 'since', 'so that', 'for example', 'for instance'] },
};
/* find persuasive features in a sentence → [{cat, w, i}] */
function persuasionScan(text) {
  const found = [], lower = ' ' + String(text).toLowerCase().replace(/’/g, "'") + ' ';
  const taken = new Array(lower.length).fill(false);
  Object.entries(LEX).forEach(([cat, L]) => {
    L.words.slice().sort((a, b) => b.length - a.length).forEach((w0) => {
      const w = w0.replace(/’/g, "'");
      const re = new RegExp('(^|[^a-z])(' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')(?=[^a-z]|$)', 'g');
      let m;
      while ((m = re.exec(lower))) {
        const s = m.index + m[1].length, e = s + w.length;
        if (taken.slice(s, e).some(Boolean)) continue;
        for (let k = s; k < e; k++) taken[k] = true;
        found.push({ cat, w: lower.slice(s, e), i: s - 1 });
      }
    });
  });
  if (/\?\s*$/.test(String(text).trim())) found.push({ cat: 'rq', w: '?', i: String(text).length });
  return found.sort((a, b) => a.i - b.i);
}
/* wrap features in coloured spans (expects plain text) */
function highlightPersuasion(text) {
  const t = String(text), f = persuasionScan(t).filter((x) => x.cat !== 'rq');
  let out = '', last = 0;
  f.forEach((x) => { if (x.i < last) return; out += esc(t.slice(last, x.i)) + `<mark class="lx lx-${x.cat}" title="${esc(LEX[x.cat].name)}">${esc(t.slice(x.i, x.i + x.w.length))}</mark>`; last = x.i + x.w.length; });
  out += esc(t.slice(last));
  if (/\?\s*$/.test(t.trim())) out = `<mark class="lx lx-rq" title="Rhetorical question">${out}</mark>`;
  return out;
}

/* ---------- writing checker for the student's own sentences ---------- */
const INFORMAL = /\b(gonna|wanna|gotta|kinda|sorta|ain'?t|lol|btw|omg|u|ur|yeah|yep|nope|ok|okay|stuff|cuz|coz|gak|nggak|ga|sih|dong|banget|bro|guys|ugh|wow)\b/i;
const POSITION = /\b(should|must|ought to|need to|needs to|have to|has to|believe|agree|disagree|convinced|it is clear|there is no doubt|essential|necessary|important|better|harmful|beneficial|more harm|more good|more benefits|outweigh|outweighs|far greater|valuable|dangerous|unacceptable|wise|unwise|threat|serious|mistake|cannot|can't|will)\b/i;
const CONCLUDERS = /^(in conclusion|to sum up|to conclude|in summary|in short|all in all|therefore|thus|hence|for these reasons|overall|to summarise|to summarize|from the arguments above|based on the arguments above|considering these reasons)\b/i;
const words = (s) => String(s).toLowerCase().replace(/[’']/g, '').match(/[a-z]+/g) || [];
const STOP = new Set('the a an and or but of to in on for with is are be it this that these those as at by from will should must can not no so very more than because their they them its into has have do does did was were been being which who whom what when where why how our we you your i my me he she his her'.split(' '));
function overlap(a, b) {
  const A = new Set(words(a).filter((w) => !STOP.has(w))), B = new Set(words(b).filter((w) => !STOP.has(w)));
  if (!A.size || !B.size) return 0;
  let n = 0; A.forEach((w) => { if (B.has(w)) n++; });
  return n / Math.min(A.size, B.size);
}
const REASON = /\b(because|since|due to|so that|for (two|three|these|several) reasons)\b|\bas (it|they|these|this|a|an|the|phones|smartphones|social|students|tourism|homework|ai)\b/i;
/* how much of the sample answer was reused: a short sentence of your own scores low */
function copied(text, model) {
  const A = new Set(words(text).filter((w) => !STOP.has(w))), B = new Set(words(model).filter((w) => !STOP.has(w)));
  if (!B.size) return false;
  let n = 0; B.forEach((w) => { if (A.has(w)) n++; });
  return n / B.size >= 0.8;
}
/* kind: 'thesis' | 'reit'. Returns { checks:[{ok,label,tip}], passed, total }
   thesisText: the thesis a reiteration must not copy. model: the sample answer on screen. */
function checkWriting(text, kind, motion, thesisText, model) {
  const t = String(text).trim(), w = words(t), checks = [];
  const add = (ok, label, tip) => checks.push({ ok: !!ok, label, tip });
  const minW = kind === 'reit' ? 10 : 8, maxW = 50;
  add(w.length >= minW && w.length <= maxW, `Length: ${minW}–${maxW} words (you have ${w.length})`, w.length < minW ? 'Tambahkan alasanmu, misalnya dengan “because …”.' : 'Terlalu panjang: cukup satu atau dua kalimat yang jelas.');
  add(/^[A-Z]/.test(t) && /[.!]$/.test(t), 'Starts with a capital letter and ends with a full stop', /\?$/.test(t) ? 'Thesis dan reiteration berupa pernyataan, bukan pertanyaan. Akhiri dengan titik.' : 'Awali dengan huruf kapital dan akhiri dengan tanda titik.');
  if (kind === 'reit') add(CONCLUDERS.test(t), 'Opens with a concluding connective', 'Mulai dengan “In conclusion,”, “To sum up,” atau “Therefore,”.');
  add(POSITION.test(t), 'States a clear position', 'Nyatakan sikapmu: “should / must / I strongly believe / it is clear that …”.');
  const kws = motion.keywords || [];
  add(kws.some((k) => new RegExp('\\b' + k + '(s|es)?\\b', 'i').test(t)), 'Stays on the motion’s topic', `Sebutkan topiknya, misalnya “${kws[0]}”.`);
  add(!INFORMAL.test(t) && !/!!|\?\?/.test(t), 'Formal language (no slang)', 'Hapus kata tidak baku seperti “gonna, kinda, lol, ok, stuff”.');
  const feats = persuasionScan(t).filter((f) => ['modal', 'mental', 'eval', 'intens'].includes(f.cat));
  add(new Set(feats.map((f) => f.cat)).size >= 2, 'Uses 2+ kinds of persuasive language', 'Gabungkan, misalnya modal (must) + kata evaluatif (essential) atau penegas (clearly).');
  if (kind === 'reit' && thesisText) add(overlap(t, thesisText) < 0.75, 'Restates the thesis in NEW words (not a copy)', 'Parafrase: ubah kata dan pola kalimat thesis-mu.');
  if (kind === 'thesis') add(REASON.test(t), 'Gives a reason or previews the arguments', 'Tambahkan “because …” untuk memberi gambaran alasanmu.');
  if (model) add(!copied(t, model), 'Written in your own words', 'Jangan menyalin contoh. Ganti dengan kata-katamu sendiri.');
  return { checks, passed: checks.filter((c) => c.ok).length, total: checks.length };
}

/* ---------- glossary (motion files add their own) ---------- */
const GLOSSARY = {
  'motion': { d: 'The statement that two teams debate about.', id: 'mosi; topik debat', ex: 'The motion is “Homework should be abolished.”' },
  'analytical exposition': { d: 'A text that argues that something is the case, using a thesis, arguments and a reiteration.', id: 'teks eksposisi analitis', ex: 'An analytical exposition tries to persuade the reader.' },
  'thesis': { d: 'The writer’s main position or opinion, stated at the start.', id: 'tesis; pendapat utama', ex: 'My thesis is that smartphones help students learn.' },
  'argument': { d: 'A reason, supported by evidence, that defends the thesis.', id: 'argumen; alasan', ex: 'Her first argument was about health.' },
  'reiteration': { d: 'The conclusion that restates the thesis in different words.', id: 'penegasan ulang', ex: 'The reiteration repeats the main idea in new words.' },
  'evidence': { d: 'Facts, data or expert statements that prove a point.', id: 'bukti', ex: 'You need evidence, not just opinions.' },
  'rebuttal': { d: 'An answer that shows why the opponent’s argument is wrong or weak.', id: 'sanggahan', ex: 'His rebuttal used new data.' },
  'claim': { d: 'A statement that something is true.', id: 'klaim; pernyataan', ex: 'Every claim needs support.' },
  'persuade': { d: 'To make someone agree with you or do something.', id: 'membujuk; meyakinkan', ex: 'She persuaded the judges.' },
  'persuasive': { d: 'Able to make people agree or believe.', id: 'persuasif; meyakinkan', ex: 'Use persuasive language in your thesis.' },
  'adjudicator': { d: 'A judge in a debate competition.', id: 'juri debat', ex: 'The adjudicators gave us a 2–1 win.' },
  'opponent': { d: 'The person or team you are competing against.', id: 'lawan', ex: 'Listen carefully to your opponent.' },
  'stance': { d: 'Your opinion or position on an issue.', id: 'sikap; posisi', ex: 'What is your stance on the motion?' },
  'reliable': { d: 'Able to be trusted.', id: 'dapat dipercaya', ex: 'A government report is a reliable source.' },
  'biased': { d: 'Unfairly supporting one side.', id: 'bias; berat sebelah', ex: 'The advert was biased.' },
  'survey': { d: 'A study in which many people answer the same questions.', id: 'survei', ex: 'The survey asked 1,200 students.' },
  'fact': { d: 'Something that can be checked and proved true.', id: 'fakta', ex: 'It is a fact that water boils at 100 °C.' },
  'opinion': { d: 'What someone thinks or feels; it cannot be proved.', id: 'opini; pendapat', ex: 'That is just your opinion.' },
  'source': { d: 'Where information comes from.', id: 'sumber', ex: 'Always check your source.' },
  'significant': { d: 'Large or important enough to notice.', id: 'signifikan; berarti', ex: 'There was a significant increase.' },
  'generalisation': { d: 'A general statement based on some examples.', id: 'generalisasi', ex: 'That is a hasty generalisation.' },
  'consequence': { d: 'A result of an action.', id: 'akibat; konsekuensi', ex: 'Think about the consequences.' },
  'benefit': { d: 'An advantage; something good.', id: 'manfaat; keuntungan', ex: 'Exercise has many benefits.' },
  'drawback': { d: 'A disadvantage or problem.', id: 'kekurangan; kelemahan', ex: 'The main drawback is the cost.' },
  'essential': { d: 'Completely necessary; extremely important.', id: 'sangat penting; esensial', ex: 'Sleep is essential for learning.' },
  'crucial': { d: 'Extremely important, because it affects other things.', id: 'sangat penting; krusial', ex: 'Evidence is crucial in a debate.' },
  'undoubtedly': { d: 'Without any doubt; certainly.', id: 'tanpa diragukan', ex: 'This is undoubtedly the best solution.' },
  'furthermore': { d: 'In addition; also (formal).', id: 'lebih jauh lagi; selain itu', ex: 'Furthermore, it saves money.' },
  'moreover': { d: 'Also, and more importantly (formal).', id: 'terlebih lagi', ex: 'Moreover, it is cheaper.' },
  'therefore': { d: 'For that reason; as a result.', id: 'oleh karena itu', ex: 'Therefore, the motion should pass.' },
  'impact': { d: 'A strong effect.', id: 'dampak', ex: 'Phones have a big impact on teenagers.' },
  'reduce': { d: 'To make smaller or less.', id: 'mengurangi', ex: 'The ban reduced waste.' },
  'improve': { d: 'To make or become better.', id: 'meningkatkan; memperbaiki', ex: 'Practice improves your English.' },
  'expert': { d: 'A person with special knowledge or skill.', id: 'ahli; pakar', ex: 'Ask an expert.' },
  'majority': { d: 'More than half of a group.', id: 'mayoritas', ex: 'The majority of students agreed.' },
  'policy': { d: 'A plan or set of rules made by a government or organisation.', id: 'kebijakan', ex: 'The school has a new phone policy.' },
  'abolish': { d: 'To officially end a law, system or practice.', id: 'menghapuskan', ex: 'Some want to abolish exams.' },
  'ban': { d: 'To officially say something is not allowed.', id: 'melarang', ex: 'The city banned plastic bags.' },
  'fallacy': { d: 'A mistake in reasoning that makes an argument weak.', id: 'kesesatan berpikir', ex: 'That argument contains a fallacy.' },
  'concede': { d: 'To admit that something is true, often unwillingly.', id: 'mengakui; mengalah', ex: 'He conceded the point.' },
  'rhetorical question': { d: 'A question asked for effect, not to get an answer.', id: 'pertanyaan retoris', ex: '“Who wants to breathe dirty air?”' },
  'anonymous': { d: 'With no name given; unknown author.', id: 'anonim; tanpa nama', ex: 'An anonymous comment is weak evidence.' },
  'statistic': { d: 'A number that shows facts about something.', id: 'statistik; data angka', ex: 'Statistics make arguments stronger.' },
};

/* ---------- handbook (Bahasa Indonesia) ---------- */
const lx = (c, w) => `<mark class="lx lx-${c}">${w}</mark>`;
const HANDBOOK = [
  {
    id: 'what', icon: 'doc', title: 'Analytical Exposition',
    html: `<p><b>Analytical exposition</b> adalah teks yang <b>berargumen bahwa sesuatu itu benar/terjadi</b> (<i>something is the case</i>). Tujuannya <b>meyakinkan pembaca atau pendengar</b> dengan alasan dan bukti.</p>
      <div class="hb-box"><b>Analytical vs Hortatory</b><br>• <b>Analytical</b>: “Smartphones <u>are</u> useful learning tools.” → menganalisis, berakhir dengan <b>reiteration</b> (penegasan ulang).<br>• <b>Hortatory</b>: “Students <u>should</u> bring smartphones.” → mengajak bertindak, berakhir dengan <b>recommendation</b>.<br><small>Di debat, mosi sering memakai “should”, tetapi teks yang kamu susun di game ini tetap <b>analytical</b>: thesis → arguments → reiteration.</small></div>
      <p>Ciri utama: ada <b>pendapat yang jelas</b>, <b>alasan logis</b>, <b>bukti</b> (fakta/data/ahli), dan <b>bahasa persuasif</b>.</p>
      <p>Di dunia nyata, teks ini muncul sebagai <i>opinion article</i>, esai, pidato, dan tentu saja <b>debat</b>.</p>`,
  },
  {
    id: 'structure', icon: 'bricks', title: 'Generic Structure',
    html: `<table class="hb-t"><tr><th>Bagian</th><th>Isi</th><th>Contoh</th></tr>
      <tr><td><b class="tag-t">Thesis</b></td><td>Pengantar topik (hook) + <b>posisi penulis</b>, sering dengan preview alasan.</td><td><i>Have you ever stayed up until midnight to finish a worksheet? Homework should be abolished because …</i></td></tr>
      <tr><td><b class="tag-a">Arguments</b></td><td>2–3 paragraf. Tiap paragraf: <b>Point</b> (kalimat utama) → <b>Evidence</b> (bukti) → <b>Explanation</b> (penjelasan hubungannya).</td><td><i>Firstly, homework harms students’ health. For example, 68% … This means …</i></td></tr>
      <tr><td><b class="tag-r">Reiteration</b></td><td><b>Menegaskan ulang thesis dengan kata-kata baru</b> + ringkasan argumen. Tidak boleh memuat argumen baru!</td><td><i>In conclusion, it is clear that homework does more harm than good …</i></td></tr></table>
      <div class="hb-box"><b>Rumus paragraf argumen: P-E-E</b><br><b class="pc pc-p">P</b> <b>Point</b> – satu alasan yang jelas.<br><b class="pc pc-e">E</b> <b>Evidence</b> – data, fakta, kutipan ahli (sebutkan sumbernya).<br><b class="pc pc-x">E</b> <b>Explanation</b> – jelaskan <i>mengapa</i> bukti itu mendukung point-mu.</div>
      <p><b>Perhatikan!</b> Kesalahan umum: thesis berupa <b>fakta</b> (tidak bisa diperdebatkan), thesis <b>tanpa posisi</b>, reiteration yang <b>menyalin</b> thesis kata per kata, atau reiteration yang menambah argumen <b>baru</b>.</p>`,
  },
  {
    id: 'language', icon: 'megaphone', title: 'Language Features',
    html: `<ul class="hb-l">
      <li><b>Simple Present Tense</b> – untuk fakta & pendapat umum: <i>Homework <u>takes</u> time. Plastic <u>pollutes</u> rivers.</i></li>
      <li>${lx('conn', 'Connectives')} – mengurutkan & menghubungkan: <i>firstly, secondly, moreover, furthermore, in addition, finally, therefore, because, however, in conclusion, to sum up</i>.</li>
      <li>${lx('modal', 'Modals')} – keharusan/saran: <i>must, should, ought to, need to, cannot, will</i>.</li>
      <li>${lx('mental', 'Mental verbs')} – menyatakan pendapat: <i>I believe, I think, I agree, I am convinced</i>.</li>
      <li>${lx('eval', 'Evaluative & emotive words')} – memberi nilai/rasa: <i>essential, crucial, harmful, valuable, unfair, alarming</i>.</li>
      <li>${lx('intens', 'Intensifiers')} – memperkuat: <i>clearly, undoubtedly, certainly, obviously, strongly</i>.</li>
      <li>${lx('rq', 'Rhetorical questions')} – pertanyaan untuk efek: <i>Who wants to breathe dirty air?</i></li>
      <li><b>Kalimat formal</b> – hindari slang: <s>gonna, kinda, lol, stuff, ok</s>.</li></ul>
      <div class="hb-box"><b>Lemah vs Kuat</b><br>❌ <i>Maybe homework is kind of bad sometimes.</i> (ragu-ragu, tidak ada bukti)<br>❌ <i>Homework is TORTURE and teachers are evil!!!</i> (emosi berlebihan, menyerang orang)<br>✅ <i>We ${lx('modal', 'must')} protect students’ health: 68% are losing sleep, and that is ${lx('intens', 'simply')} ${lx('eval', 'unacceptable')}.</i></div>`,
  },
  {
    id: 'evidence', icon: 'research', title: 'Evidence & Sources',
    html: `<p>Argumen tanpa bukti hanyalah opini. Saat meneliti, tanyakan <b>4 hal</b>:</p>
      <ol class="hb-l"><li><b>Relevan?</b> Apakah bukti benar-benar mendukung <u>pihakmu</u> dan topik mosi?</li>
      <li><b>Fakta atau opini?</b> Fakta bisa dicek (angka, hasil penelitian). Opini = perasaan seseorang.</li>
      <li><b>Siapa sumbernya?</b> Laporan penelitian, surat kabar, dan ahli lebih dapat dipercaya daripada komentar anonim di forum.</li>
      <li><b>Cukup luas?</b> “Sepupuku …” atau “Semua temanku …” terlalu sedikit untuk menyimpulkan hal besar.</li></ol>
      <div class="hb-box">✅ <i>A survey of 1,200 students found that 68 percent …</i> → fakta, data, sumber jelas.<br>❌ <i>@skybluee: Everyone in my class hates it, so it should be banned.</i> → opini anonim, bandwagon.</div>
      <p class="small">Semua data, lembaga, sekolah, dan tokoh dalam game ini <b>fiktif</b>, dibuat untuk latihan.</p>`,
  },
  {
    id: 'fallacy', icon: 'shield', title: 'Rebuttal & Fallacies',
    html: `<p><b>Rebuttal</b> = menyanggah argumen lawan. Rebuttal yang kuat: <b>(1)</b> sebutkan klaim lawan, <b>(2)</b> tunjukkan kelemahannya, <b>(3)</b> beri bukti/logika tandingan.</p>
      <div class="hb-box">✅ <i>“Lack of sleep is caused by <u>too much</u> homework, not homework itself. The institute shows that 30–60 minutes a day improves memory, so we should limit it, not abolish it.”</i></div>
      <p><b>Rebuttal yang lemah</b>: menyerang pribadi, mengalah, mengganti topik, atau hanya berteriak “everybody knows”.</p>
      <h4>Logical fallacies (kesesatan berpikir)</h4>
      <table class="hb-t">${Object.values(FALLACIES).map((f) => `<tr><td><b>${f.name}</b><br><small>${f.id}</small></td><td>${f.d}<br><small>${f.idd}</small><br><i>${f.ex}</i></td></tr>`).join('')}</table>`,
  },
  {
    id: 'debate', icon: 'mic', title: 'Debate Terms',
    html: `<table class="hb-t">
      <tr><td><b>Motion</b></td><td>Mosi / pernyataan yang diperdebatkan.</td></tr>
      <tr><td><b>PRO</b> (Affirmative / Government)</td><td>Tim yang <b>setuju</b> dengan mosi.</td></tr>
      <tr><td><b>CONTRA</b> (Negative / Opposition)</td><td>Tim yang <b>tidak setuju</b> dengan mosi.</td></tr>
      <tr><td><b>Rebuttal</b></td><td>Sanggahan terhadap argumen lawan.</td></tr>
      <tr><td><b>POI</b> (Point of Information)</td><td>Interupsi singkat yang sopan untuk menunjukkan kesalahan lawan.</td></tr>
      <tr><td><b>Adjudicator</b></td><td>Juri debat.</td></tr>
      <tr><td><b>Matter · Manner · Method</b></td><td>Kriteria penilaian: <b>isi</b> (argumen & bukti), <b>cara penyampaian</b> (bahasa persuasif), <b>struktur</b> (thesis-argumen-reiteration).</td></tr>
      <tr><td><b>Split decision</b></td><td>Keputusan juri tidak bulat, misalnya 2–1.</td></tr></table>
      <p>Dalam debat sungguhan, posisi PRO/CONTRA sering <b>diundi</b>. Debater yang baik harus mampu membela <b>kedua sisi</b> — coba menangkan satu mosi dari dua sisi untuk lencana <b>Both Sides Now</b>!</p>`,
  },
  {
    id: 'example', icon: 'pencil', title: 'Example Text',
    html: `<div class="essay sample"><h4>Why Reading Should Be a Daily Habit</h4>
      <p><span class="tag tag-t">Thesis</span> What do successful people have in common? Most of them read every day. I ${lx('mental', 'strongly believe')} that reading ${lx('modal', 'should')} be a daily habit for teenagers ${lx('conn', 'because')} it builds knowledge, improves language and reduces stress.</p>
      <p><span class="tag tag-a">Argument 1</span> ${lx('conn', 'Firstly')}, reading builds knowledge. ${lx('conn', 'For example')}, a library study found that daily readers knew twice as many general facts as non-readers. This shows that every page adds something ${lx('eval', 'valuable')} to our minds.</p>
      <p><span class="tag tag-a">Argument 2</span> ${lx('conn', 'Moreover')}, reading improves language skills. Students who read for 20 minutes a day learn around 1,800 new words a year. ${lx('conn', 'As a result')}, they write and speak more clearly.</p>
      <p><span class="tag tag-a">Argument 3</span> ${lx('conn', 'Finally')}, reading reduces stress. Researchers found that six minutes of reading lowered heart rates more than listening to music. It is ${lx('intens', 'clearly')} a ${lx('eval', 'healthy')} way to relax.</p>
      <p><span class="tag tag-r">Reiteration</span> ${lx('conn', 'In conclusion')}, reading every day is ${lx('intens', 'undoubtedly')} one of the best habits a teenager can have. ${lx('conn', 'Since')} it expands our knowledge, sharpens our language and calms our minds, it ${lx('modal', 'must')} become part of our daily routine.</p></div>
      <p class="small">Perhatikan: reiteration <b>tidak menyalin</b> thesis, tetapi menyampaikan posisi yang sama dengan kata-kata baru, lalu merangkum ketiga argumen.</p>`,
  },
];
