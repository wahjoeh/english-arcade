'use strict';
/* ============================================================
   CHECKER (Write Back): finds the parts of a typed letter, the
   purpose expression, the tone and the mechanics. Rule-based.
   Rule of thumb: when a student's English is acceptable, accept
   it. Style advice goes into hints, which never cost points.
   Tested by tools/check-writing.js (real-style student letters).
   ============================================================ */
const GREET_WORD = "(?:my )?(?:dear(?:est)?|hi+|hello+|hey+|hiya|good (?:morning|afternoon|evening|day)|greetings|assalamu ?'?alaikum(?: wr\\.? ?wb\\.?)?)(?: there)?";
const CLOSE_WORDS = "lots of love|love always|(?:with )?(?:all )?my love|with (?:lots of |much )?love(?: and hugs)?|(?:much )?love(?: from| you| ya)?|(?:with )?(?:my )?(?:very )?best(?: wishes| regards)?|(?:with )?(?:warm(?:est)?|kind(?:est)?) (?:wishes|regards|hugs)|regards|cheers|take care|(?:big |warm |many |with )?hugs(?: and kisses| & kisses)?|xo(?:xo)*|from|(?:from )?your(?:s)?(?: (?:best|old|true|dear|new|clumsy|loving|sorry|proud|faraway))*(?: (?:friend|friends|pen ?pal|pal|neighbou?r|bestie|classmate|student|mail carrier|grandson|granddaughter|grandchild|son|daughter|brother|sister|cousin|niece|nephew))(?: forever| always)?|see you(?: soon| later| there| then| tomorrow| on \\w+)?|bye(?:[- ]?bye)?(?: for now)?|goodbye|talk (?:to you )?soon|thanks(?: again| a lot)?|thank you(?: again)?|many thanks|(?:i )?miss(?:ing)? you|warmly|with gratitude|stay (?:safe|healthy|strong)|get well soon|yours(?: truly| faithfully| sincerely)?|sincerely(?: yours)?|respectfully(?: yours)?|faithfully(?: yours)?";
const RX = {
  greeting: new RegExp('^[ \\t]*(' + GREET_WORD + ")\\b[ \\t]*,?[ \\t]*((?:(?:mrs?|ms|dr|prof)\\.[ \\t]*)?[^,\\n!.?:;]{0,40})([,!.:;]|\\n|$)", 'im'),
  close: new RegExp('^(?:' + CLOSE_WORDS + ')$', 'i'),
  opening: /\b(how (?:are|r) you|how(?:'s| is| are| was| were| have| has) (?:it going|life|everything|things|your|you|the|school)|what's up|how do you do|(?:i )?(?:really )?hope (?:that )?(?:you|this|everything|all|your|it|things)|i trust|thank(?:s| you)(?: so much| very much| a lot| a million)? for|(?:it was|it's|it is) (?:so |really |very )?(?:great|nice|lovely|good|wonderful) to|(?:i'm|i am|i was) (?:so |very |really )*(?:happy|glad|excited|sorry|sad|pleased)|long time no|it(?:'s| has) been (?:a long|a while|so long|ages)|greetings from|(?:i've|i have|i|we|we've|we have)(?: just)? (?:heard|got|received|read|saw)|told me|guess what|i(?:'m| am) writing (?:to|this|from|because)|nice to meet you|let me introduce|good (?:luck|news)|i(?: really)? miss(?:ed)? you|i(?: want| wanted|'d like| would like) to (?:apologi[sz]e|tell|say|share|thank)|happy (?:new year|holidays?|eid|lebaran|christmas|birthday)|merry christmas|eid mubarak|congratulations|you did it)\b/i,
  closing: /\b(write (?:back|soon|to me|me)|see you|see ya|meet you|(?:can't|cannot|can not) wait|take care|keep in touch|stay in touch|talk (?:to you )?(?:soon|later)|let me know|(?:hope|want|love|like|happy) to (?:hear|see|meet|visit)|hoping to|reply|answer (?:me|my|this)|hear from you|wait(?:ing)? for (?:your|you)|miss (?:you|your)|stay (?:healthy|safe|well|strong)|get (?:well|better) soon|say (?:hi|hello) to|send my (?:love|regards)|give my love|give \w+ (?:a|my|big) (?:big |warm )?(?:hug|kiss|love|regards)|hope (?:that )?(?:you|we|to|it|this|everything|next|your)|have (?:a|an|fun)\b|enjoy|good luck|good ?bye|bye|look(?:ing)? forward|forgive me|sorry again|again, (?:i'm|i am|thank|thanks|congrat)|thanks? (?:you )?(?:again|so much|for reading)|that's all|tell me|i love you|best of luck|until next time|come (?:soon|and)|come (?:\w+ ){1,4}soon|i promise|treat you|all the best|i wish you|you deserve|rest well|don't forget)\b/i,
  formal: /\b((?:yours )?(?:faithfully|sincerely)(?: yours)?|yours truly|dear sirs?|dear madam|sir or madam|sir ?\/ ?madam|to whom it may concern|respectfully|i am writing (?:this letter )?to (?:formally )?(?:inform|notify|apply|request)|please be (?:informed|advised)|be informed that|hereby|we regret to|i would like to express my sincere|at your earliest convenience|for your kind attention)\b/i,
  contraction: /\b(i'm|i've|i'll|i'd|it's|that's|can't|don't|won't|didn't|isn't|aren't|wasn't|weren't|couldn't|wouldn't|shouldn't|you're|you've|you'll|you'd|we're|we've|we'll|we'd|they're|they've|they'll|let's|there's|here's|what's|who's|where's|he's|she's|haven't|hasn't|hadn't|doesn't|how's|it'll|mustn't)\b/i,
  // other friendly signals: a letter with none of them (and no contraction) sounds stiff
  friendly: /!|\byou\b[^.!?\n]*\?|\b(guess what|hey|wow|so (?:happy|excited|sorry|proud|much|sad|glad|beautiful|cute|fun|nice|good|delicious)|really|awesome|amazing|love|miss you|can not wait|haha|yummy|cool|fun|friend|how are you|kisses|hugs?)\b/i,
};
const PURPOSES = {
  thank: { icon: '🙏', name: 'Thanking', id: 'berterima kasih', ex: 'Thank you so much for… / Thanks a lot for…', rx: /\b(thanks\b|thank (?:you|u)\b|thankful|grateful|appreciate)/i },
  apology: { icon: '😔', name: 'Apologising', id: 'meminta maaf', ex: "I'm really sorry… / Please forgive me.", rx: /\b(sorry|apologi[sz]e|apolog(?:y|ies)|forgive me|forgiveness|my bad|my fault)\b/i },
  congrats: { icon: '🎉', name: 'Congratulating', id: 'memberi selamat', ex: 'Congratulations on… / Well done! / I\'m so proud of you.', rx: /\b(congratulations?|congrat(?:s|ulate)|well done|proud of you|(?:great|good|amazing|excellent|fantastic) (?:job|work)|you did it|you (?:really |totally |truly )?deserve|you rock|you made it|bravo)\b/i },
  invite: { icon: '💌', name: 'Inviting', id: 'mengundang', ex: 'Would you like to come to…? / Do you want to join us?', rx: /\b(would you (?:like|love) to|(?:do|if) you (?:want|like|would like|wanna)(?: to)?|want to (?:come|join|go)|(?:can|could|will) you (?:come|join|make it)|(?:want|like|love|going|writing) to invite|inviting you|i invite you|join (?:us|me|our|the|in)|you(?:'re| are) invited|are you free|(?:i'd|we'd|would) (?:love|like) (?:it if you|you to)|(?:hope|wish) you can|please come|come (?:with|and (?:join|help)|along|over)|let's (?:go|clean|meet|have|do|join)|how about (?:joining|coming)|why don't you|you should come)\b/i },
  accept: { icon: '👍', name: 'Accepting an invitation', id: 'menerima undangan', ex: "I'd love to come! / Count me in! / I'll be there.",
    rx: /\b((?:i'd|i would) (?:really |absolutely |definitely )?(?:love|like|be (?:so |very |really )?(?:happy|glad|delighted|honou?red)) to|love to come|count me in|(?:i'll|i will|i'm going to|i am going to|i'm gonna) (?:definitely |certainly |surely |absolutely |of course |be able to |try to )*(?:be there|come|attend|join|go\b|be at)|i(?:'m| am) (?:definitely |certainly )?coming|i can (?:definitely |certainly )?(?:come|join|make it|go\b|attend)|of course (?:i|i'll|yes)|wouldn't miss it|i'm in\b|i accept|(?:can't|cannot|can not) wait to (?:come|join|celebrate|be there)|happy to come|see you (?:at the party|there|on saturday)|yes,? i)/i,
    not: /\b(can't (?:come|go|make it|join|be there|attend)|cannot (?:come|go|make it|join|attend)|(?:won't|will not) (?:be able|come|be there)|not (?:able|going) to (?:come|be)|unable to come|unfortunately)\b/i,
    notTip: 'Tugasnya MENERIMA undangan, tetapi suratmu bilang kamu tidak bisa datang.' },
  decline: { icon: '🙅', name: 'Declining an invitation', id: 'menolak undangan', ex: "I'm afraid I can't come because…", rx: /\b(i'm afraid|can't (?:come|go|make it|join)|cannot (?:come|go|make it|join)|won't be able|i'm sorry i can't|unfortunately)\b/i },
  sympathy: { icon: '💐', name: 'Showing sympathy', id: 'menunjukkan simpati', ex: "I'm so sorry to hear that… / Get well soon!", rx: /\b((?:sorry|sad|worried|shocked|upset) (?:to hear|to know|to read|when i|about|for you|because you|you(?:'re| are)|that)|get (?:well|better)|feel(?:ing)? better|be better|better soon|(?:hope|wish) you (?:will |can )?(?:get |feel |be )?(?:recover|well|better|healthy|soon)|recover(?:y)?|thinking (?:of|about) you|rest well|take it easy|stay strong|get healthy|heal(?:thy)? (?:soon|again|quickly)|pray(?:ing)? for you)\b/i },
  greeting: { icon: '🎊', name: 'Holiday greetings', id: 'ucapan hari raya / liburan', ex: 'Happy New Year! / Eid Mubarak! / Wishing you…', rx: /\b((?:happy|merry|blessed|joyful|joyous) (?:belated )?(?:chinese |lunar |islamic |great )?(?:new ?year|holidays?|holiday season|lebaran|eid|idul ?fitri|idul ?adha|ramadh?an|christmas|x-?mas|nyepi|vesak|waisak|galungan|kuningan|diwali|deepavali|easter|imlek|cny|independence day|teachers'? day|mothers?'?s? day)|eid (?:mubarak|al|ul)|gong xi|selamat (?:hari|idul|natal|tahun|lebaran|imlek)|season's greetings?|(?:i |we )?wish(?:ing|es)? (?:you|your)|all the best)\b/i },
  farewell: { icon: '👋', name: 'Saying goodbye', id: 'berpamitan / perpisahan', ex: "I'll miss you! / Good luck in… / Keep in touch!", rx: /\b(miss (?:you|your|u)|good ?bye|good luck|(?:keep|stay) in touch|farewell|safe (?:trip|flight|journey)|(?:never|won't|don't|not) forget|bon voyage|best of luck|see you again|all the best)\b/i },
  news: { icon: '📰', name: 'Sharing news', id: 'berbagi kabar', ex: "Guess what? I've just… / Last weekend I…", rx: /\b(guess what|(?:good|big|great|exciting|some|my|happy|new) news|(?:i|we)(?:'ve| have)(?: just| already| recently| finally| also)? (?:been|got|gotten|started|joined|won|finished|moved|learnt|learned|made|had|become|became|begun|found|bought|seen|eaten|tried|done|met|visited|passed|opened|written|taken|gone|played|watched)|(?:i|we) (?:just|finally|recently|already) |last (?:week|weekend|month|year|night|saturday|sunday|friday|semester)|yesterday|today|this (?:week|month|year|morning|afternoon|weekend|semester)|(?:i'm|i am|we're|we are)(?: now| here| currently)?(?: at| in| working| enjoying| having| a| the| on)|(?:i|we) (?:work|went|ate|saw|watched|joined|won|played|started|got|made|flew|met|tried|visited|bought|passed|moved|learnt|learned|became|danced|enjoyed|had|deliver(?:ed)?)|now i|i want to tell you|let me tell you|my new|(?:i'm|i am) doing|tomorrow (?:i|we))\b/i },
  intro: { icon: '🙋', name: 'Introducing yourself', id: 'memperkenalkan diri', ex: "My name is… I'm 16 and I live in…", rx: /\b(my name(?:'s| is)|(?:i'm|i am) (?:\d+|fifteen|sixteen|seventeen|eighteen|[a-z]+ (?:from|and i'm|and i am))|\d+ years? old|i live|(?:i'm|i am) from|i come from|my hobb(?:y|ies)|let me introduce|introduce myself|call me|i (?:really )?(?:like|love|enjoy))\b/i },
};
const purposeList = (task) => (Array.isArray(task.purpose) ? task.purpose : [task.purpose]);
const normQ = (t) => String(t).replace(/[’‘`´]/g, "'").replace(/[“”]/g, '"').replace(/\u00a0/g, ' ').replace(/\r/g, '').replace(/\b(I|you|we|they|he|she|it|don|can|won|didn|isn|doesn|let|that) '(m|re|ve|ll|d|s|t)\b/gi, "$1'$2");
/* a common keyboard habit: contractions without the apostrophe → a hint, not an error */
const NO_APOS = /\b(im|ive|dont|cant|didnt|doesnt|isnt|wont|youre|thats|lets go|couldnt|havent)\b/i;

/* split a typed reply into greeting / body / close / sign */
const noDeco = (s) => s.replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, '').replace(/(?:^|\s)(?:<3+|[:;]-?[)D(P3]+|\^_?\^)/g, ' ').replace(/^[\s\-–—~*"(]+|[\s\-–—~*")]+$/g, '').trim();
function splitReply(raw) {
  const t = normQ(raw).trim();
  const psM = t.match(/(^|\n)[ \t]*P\.?[ \t]?S\.?[ \t]*[:,.\-–—]?[ \t]+\S/i);
  const main = (psM ? t.slice(0, psM.index) : t).trim();
  const lines = main.split('\n').map((s) => s.trim()).filter(Boolean);
  const r = { text: t, main, lines, ps: !!psM, head: '', greet: null, close: null, sign: null, body: main };
  // greeting: may stand after a date, place or "Subject:" line
  const g = main.match(RX.greeting);
  if (g) {
    const head = main.slice(0, g.index).trim(), hl = head ? head.split('\n').filter((x) => x.trim()) : [];
    if (hl.length <= 5 && hl.every((x) => words(x).length <= 10 && !/[!?]\s*$/.test(x))) {
      // "Good evening from Bali! …" is an opening; a name is short
      if (words(g[2] || '').length <= 6) { r.greet = g; r.head = head; }
    }
  }
  const start = r.greet ? r.greet.index + r.greet[0].length : 0;
  let body = main.slice(start).trim();
  const bl = body.split('\n').map((s) => s.trim()).filter(Boolean), n = bl.length;
  const bare = (s) => noDeco(s).replace(/[,.!;:]+\s*$/, '').trim();
  const isSign = (s) => { const b = bare(s); return b && b.length <= 44 && words(b).length >= 1 && words(b).length <= 6 && !/[?]/.test(b) && !/[.!?]\s/.test(b.replace(/\b[A-Z]\./g, '')) && !RX.close.test(b); };
  const isClose = (s) => { const b = bare(s); return RX.close.test(b) || (/,\s*$/.test(noDeco(s)) && words(b).length <= 6 && !/^(but|and|so|then|because|also)\b/i.test(b)); };
  const inline = n ? new RegExp('^(?:' + CLOSE_WORDS + ')\\s*,\\s*\\S', 'i').test(noDeco(bl[n - 1])) : false; // "Love, Tari" on one line
  if (n >= 2 && !inline && isClose(bl[n - 2]) && isSign(bl[n - 1])) {
    r.close = noDeco(bl[n - 2]); r.sign = noDeco(bl[n - 1]); body = bl.slice(0, n - 2).join('\n');
  } else {
    // on one line: "… See you! Love, Rina"
    const one = new RegExp('(^|[.!?…\\n)]\\s*|\\s{1,3})((?:' + CLOSE_WORDS + ')\\s*[,!\\n]\\s*)([A-Za-z][\\w\'.\\-]*(?:\\s+(?:(?:&|and)\\s+)?[A-Za-z][\\w\'.\\-]*){0,4})\\s*[.!]*\\s*$', 'i');
    const flat = noDeco(body), m = flat.match(one);
    if (m && words(m[3]).length <= 5 && (/[.!?…\n)]/.test(m[1]) || m[1] === '' || /^[A-Z]/.test(m[2]))) {
      r.close = m[2].trim(); r.sign = m[3].trim(); body = flat.slice(0, m.index + m[1].length);
    } else if (n && RX.close.test(bare(bl[n - 1])) && words(bl[n - 1]).length <= 5) {
      r.close = noDeco(bl[n - 1]); r.noName = true; body = bl.slice(0, n - 1).join('\n') || body; // name forgotten
    }
  }
  r.body = body;
  return r;
}

/* abbreviations that may be followed by a small letter */
const abbr = (t) => t.replace(/\b(a|p)\.\s?m\./gi, '$1m').replace(/\b(e\.g|i\.e|etc|mr|mrs|ms|dr|st|vs|no|jl)\./gi, '$1').replace(/\.{2,}|…/g, ',').replace(/\b(?:https?:\/\/|www\.)\S+|\S+@\S+/gi, 'link').replace(/(\d)\.(\d)/g, '$1$2').replace(/([?!])["')]+/g, '$1');

/* typical mistakes of Indonesian learners. A hint only appears when the pattern is surely wrong. */
const HINTS = [
  [NO_APOS, (m) => `“${m[0]}” perlu apostrof: I'm, I've, don't, can't, didn't, you're…`],
  [/\bcongratulation\b(?!s)/i, () => '“Congratulation” → selalu pakai -s: “Congratulations on…!”'],
  [/\bcongratulations (?:for|of|to win)\b/i, () => 'Pakai “on”: “Congratulations <b>on</b> winning…”'],
  [/\b(?:didn't|did not|did you) (went|saw|came|got|had|was|were|ate|took|made|bought|knew|forgot|told|gave|felt|broke|wrote|left|did)\b/i, (m) => `Setelah did/didn't pakai verb dasar, bukan “${m[1]}”.`],
  [/\b(?:have|has|i've|you've|we've) (went|saw|came|ate|took|gave|broke|wrote|drew|did|forgot|flew|spoke|began)\b/i, (m) => `Setelah have/has pakai V3 (past participle), bukan “${m[1]}”.`],
  [/\b(?:i|you|we|they) (goes|likes|loves|wants|hopes|lives|misses|needs|has|is|does|plays|thinks)\b/i, (m) => `“${m[0]}” → subjek I/you/we/they memakai verb tanpa -s (I have, I like, they are).`],
  [/((?:\w+ )?\w+ )?\b((?:he|she|it) (?:have|go|like|want|need|live|are|don't))\b/i, (m) => (/\b(does|did|do|will|can|let|make|made|if|help|would|could|should|may|must|might|to|see|and)\b/i.test(m[1] || '') ? null : `“${m[2]}” → he/she/it memakai has, goes, likes, is, doesn't…`)],
  [/\bi (?:very |so |really )?(happy|sad|sorry|excited|proud|busy|tired|sick|afraid|glad)\b/i, (m) => `Perlu “am”: “I'm ${m[1]}”.`],
  [/\bi(?:'m| am) (agree|like|love|want|hope|go|have|miss|live|work|play|write)\b/i, (m) => `“${m[0]}” → tanpa am: “I ${m[1]}”.`],
  [/\b(?:thank you|thanks)(?: so much| a lot| very much)? for (invite|help|give|send|come|teach|buy|make|bring|be|lend|write)\b/i, (m) => `Setelah “for” pakai verb-ing: “for ${m[1].replace(/e$/, '').replace(/^b$/, 'be')}ing”.`],
  [/\b(?:must|can|will|should|could|would) to\b/i, (m) => `“${m[0]}” → tanpa “to”: “${m[0].split(' ')[0]} + verb dasar”.`],
  [/\bmore (better|happier|bigger|easier|faster|nicer)\b/i, (m) => `“${m[0]}” → cukup “${m[1]}”.`],
  [/\bi(?:'m| am) looking forward to (see|hear|meet|visit|come)\b/i, (m) => `“looking forward to” + verb-ing: “…to ${m[1].replace(/e$/, (x) => (m[1] === 'see' ? x : ''))}ing”.`],
  [/\bin (monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/i, (m) => `Untuk nama hari pakai “on”: “on ${m[1][0].toUpperCase() + m[1].slice(1)}”.`],
  [/\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday|january|february|april|june|july|august|september|october|november|december|english|indonesia|indonesian|japan|osaka|bandung|jakarta|lumi)\b/, (m) => `Nama hari, bulan, tempat, dan bahasa diawali huruf kapital: “${m[0][0].toUpperCase() + m[0].slice(1)}”.`],
];
const ID_WORDS = /\b(yang|dan|aku|saya|kamu|untuk|tidak|dengan|karena|sudah|akan|juga|adalah|terima|kasih|sangat|bisa|ini|itu|dari|kita|kami|sekali|banget|nanti|ke|di)\b/gi;

/* a warm last line in the student's own words: a short exclamation or question, or a wish / request to the reader */
const endLine = (s) => words(s).length <= 16 && (/[!?]["')]*$/.test(s) || (/\b(you|me|us)\b/i.test(s) && /\b(please|will|hope|if|when|always|never|remember|wait|want|love|soon|let)\b/i.test(s)));
function checkReply(raw, task) {
  const R = splitReply(raw), t = R.text, lower = t.toLowerCase();
  const checks = [];
  const add = (id, icon, label, ok, tip) => checks.push({ id, icon, label, ok: !!ok, tip });
  const names = task.name ? [].concat(task.name) : null;
  const first = names ? names[0] : 'Rina';
  // 1 greeting
  let gTip = `Mulai dengan sapaan + nama + koma, mis. "Hi ${first},"`, gOk = false, gHint = '';
  if (R.greet) {
    const who = noDeco(R.greet[2] || '');
    if (FORMAL_GREET.test(R.greet[0]) && !(names && names.some((n) => who.toLowerCase().includes(n.toLowerCase())))) gTip = '"Dear Sir/Madam" terlalu formal — sapa temanmu dengan namanya.';
    else if (!who) gTip = `Sebutkan nama penerima setelah sapaan, mis. "Dear ${first},".`;
    else if (names && !names.some((n) => who.toLowerCase().includes(n.toLowerCase()))) gTip = `Surat ini untuk ${first} — tulis namanya di salam pembuka.`;
    else {
      gOk = true;
      if (!/[,!]/.test(R.greet[3])) gHint = `Jangan lupa koma setelah salam pembuka: “${esc(R.greet[1].trim())} ${esc(who)},”`;
    }
  } else if (/\bto whom it may concern\b/i.test(t)) gTip = '"To whom it may concern" terlalu formal — sapa temanmu dengan namanya.';
  add('greeting', '👋', 'Greeting with the name', gOk, gTip);
  // 2 opening: a friendly line in the first sentences
  const listP = purposeList(task);
  const sentences = abbr(R.body).replace(/([.!?])\s+/g, '$1\n').split(/\n+/).map((s) => s.trim()).filter(Boolean);
  const head = sentences.slice(0, 3).join(' ');
  add('opening', '💬', 'Friendly opening', RX.opening.test(head) || (listP.includes('intro') && /\b(my name(?:'s| is)|(?:i'm|I am) [A-Z])/.test(head)) || /\b(?:i'm|i am|i was|i feel|i felt|we're|we are|we were|we feel)\b/i.test(sentences[0] || '') || /^[^.!?]{3,60}[!?]/.test(head), 'Buka dengan ramah: "How are you?", "I hope you\'re well.", "Thanks for your letter!"');
  // 3 purpose
  const miss = listP.filter((p) => !PURPOSES[p].rx.test(t));
  const against = listP.find((p) => PURPOSES[p].not && PURPOSES[p].not.test(t));
  add('purpose', '🎯', 'Purpose: ' + listP.map((p) => PURPOSES[p].name.toLowerCase()).join(' + '), !miss.length && !against,
    miss.length ? 'Gunakan ungkapan untuk ' + miss.map((p) => PURPOSES[p].id + ' (' + PURPOSES[p].ex + ')').join('; ') : against ? PURPOSES[against].notTip : '');
  // 4 topic: whole words, so "will" is not "ill" and "wonderful" is not "won"
  const kws = task.keywords || [];
  const hasKw = (k) => new RegExp('(?:^|[^a-z])' + k.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + "(?:s|es|d|ed|ing|er|ers|led|ling|ped|ping|'s)?(?![a-z])", 'i').test(lower);
  add('topic', '🗒️', 'About the topic', !kws.length || kws.some(hasKw), 'Sebutkan detail sesuai tugas, mis.: ' + kws.slice(0, 5).join(', '));
  // 5 closing line (in the last sentences; a sign-off such as "Take care," does not count)
  const tail = sentences.slice(-4).join(' ');
  add('closing', '🔚', 'Closing line', sentences.length > 1 && (RX.closing.test(tail) || endLine(sentences[sentences.length - 1])), 'Tambahkan kalimat penutup sebelum salam penutup: "Write back soon!", "See you soon!", "Can\'t wait to see you!"');
  // 6 complimentary close + signature
  const fClose = R.close && RX.formal.test(R.close);
  add('signoff', '💌', 'Sign-off + your name', R.close && R.sign && !fClose,
    fClose ? '"' + R.close + '" adalah penutup surat resmi. Pakai "Love," "Best wishes," "Cheers,".' : R.noName ? 'Salam penutupnya sudah ada — sekarang tulis namamu di baris berikutnya.' : 'Akhiri dengan salam penutup, lalu namamu di baris berikutnya: "Love," ⏎ "Rina"');
  // 7 informal tone
  const fm = t.match(RX.formal), contr = RX.contraction.test(t) || NO_APOS.test(t);
  add('tone', '😊', 'Friendly, informal tone', !fm && (contr || RX.friendly.test(R.body)),
    fm ? '"' + fm[0] + '" terlalu formal untuk surat pribadi.' : 'Terdengar kaku. Pakai kontraksi (I\'m, it\'s, can\'t, I\'ll…) atau ungkapan perasaan (I\'m so happy!).');
  // 8 capitals & punctuation
  let mTip = '';
  const clean = abbr(t), cBody = abbr(R.body);
  if (/(^|[\s("])i(?=$|[\s,.!?;)]|'(?:m|ve|ll|d)\b)/.test(clean)) mTip = 'Kata ganti "I" selalu huruf kapital (bukan "i").';
  else if (/^[a-z]/.test(R.greet ? R.greet[0].trim() : t)) mTip = 'Awali suratmu dengan huruf kapital.';
  else if (/[.!?]\s+[a-z]/.test(cBody)) mTip = 'Setiap kalimat diawali huruf kapital (setelah . ! ?).';
  else if (!/[.!?]/.test(R.body)) mTip = 'Akhiri kalimat-kalimatmu dengan tanda baca (. ! ?).';
  else if (cBody.split(/[.!?]/).some((s) => words(s).length > 45)) mTip = 'Ada kalimat yang sangat panjang tanpa titik. Pecah menjadi beberapa kalimat.';
  add('mech', '🔤', 'Capital letters & punctuation', !mTip, mTip);
  // 9 length — and it must be real English writing
  const ws = words(t), n = ws.length, min = task.min || 30, max = task.max || 150;
  const lw = ws.map((w) => w.toLowerCase().replace(/[^a-z']/g, '')).filter(Boolean);
  const junk = lw.filter((w) => w.length > 3 && (!/[aeiouy]/.test(w) || /(.)\1\1/.test(w) || /[bcdfghjklmnpqrstvwxz]{5}/.test(w))).length;
  const repeat = lw.length > 20 && new Set(lw).size / lw.length < 0.38;
  const indo = (lower.replace(/mohon maaf lahir dan batin|terima kasih/g, '').match(ID_WORDS) || []).length;
  let lTip = '';
  if (indo >= 4 && indo / Math.max(1, n) > 0.08) lTip = 'Tulis suratmu dalam bahasa Inggris, ya.';
  else if (junk > 2 && junk / n > 0.12) lTip = 'Banyak kata yang tidak terbaca. Tulis kalimat bahasa Inggris yang utuh.';
  else if (repeat) lTip = 'Banyak kata diulang-ulang. Tambah detail baru.';
  else if (n < min) lTip = `Terlalu pendek — tambah detail (minimal ${min} kata).`;
  else if (n > max) lTip = `Terlalu panjang — ruangnya terbatas (maksimal ${max} kata).`;
  add('length', '📏', `Length: ${min}–${max} words (${n})`, !lTip, lTip);
  // free hints (no points)
  const hints = gHint ? [gHint] : [];
  HINTS.forEach(([rx, f]) => { const m = t.match(rx), h = m && f(m); if (h && hints.length < 4) hints.push(h.replace(/<(?!\/?b>)/g, '&lt;')); });
  if (!contr && !fm) hints.push('Kontraksi membuat suratmu lebih akrab: I am → I\'m, I will → I\'ll, do not → don\'t.');
  const passed = checks.filter((c) => c.ok).length;
  return { checks, passed, total: checks.length, R, hints: hints.slice(0, 4), junk: /bahasa Inggris/.test(lTip) };
}

/* how much of the model letter was copied (0..1): shared runs of 5 words, name lines left out */
function copyRatio(raw, model) {
  const grams = (s) => { const w = words(splitReply(s).body).map((x) => x.toLowerCase().replace(/[^a-z0-9']/g, '')).filter(Boolean), g = []; for (let i = 0; i + 5 <= w.length; i++) g.push(w.slice(i, i + 5).join(' ')); return g; };
  const a = grams(raw), b = new Set(grams(model));
  return a.length ? a.filter((x) => b.has(x)).length / a.length : 0;
}

/* colour highlights of the parts found in a typed reply */
function highlightReply(raw, task) {
  const R = splitReply(raw), t = R.text;
  const ranges = [];
  const addRx = (rx, cls, where = () => true) => {
    const g = new RegExp(rx.source, 'gi'); let m;
    while ((m = g.exec(t))) { if (!m[0].length) { g.lastIndex++; continue; } if (where(m.index / t.length)) ranges.push([m.index, m.index + m[0].length, cls]); }
  };
  if (R.greet) ranges.push([R.greet.index, R.greet.index + R.greet[0].replace(/\n$/, '').length, 'hl-greet']);
  if (R.close) { const i = t.lastIndexOf(R.close); if (i >= 0) ranges.push([i, i + R.close.length, 'hl-close']); }
  if (R.sign) { const i = t.lastIndexOf(R.sign); if (i >= 0) ranges.push([i, i + R.sign.length, 'hl-sign']); }
  addRx(RX.formal, 'hl-formal');
  purposeList(task).forEach((p) => addRx(PURPOSES[p].rx, 'hl-purpose'));
  addRx(RX.opening, 'hl-open', (k) => k < 0.45); // an opening is near the top, a closing line near the end
  addRx(RX.closing, 'hl-closing', (k) => k > 0.5);
  addRx(RX.contraction, 'hl-contr');
  ranges.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
  let out = '', pos = 0;
  ranges.forEach(([s, e, c]) => { if (s < pos) return; out += esc(t.slice(pos, s)) + `<mark class="${c}">${esc(t.slice(s, e))}</mark>`; pos = e; });
  out += esc(t.slice(pos));
  return out.replace(/\n/g, '<br>');
}
const HL_LEGEND = [['hl-greet', '👋 Greeting'], ['hl-open', '💬 Opening'], ['hl-purpose', '🎯 Purpose'], ['hl-closing', '🔚 Closing'], ['hl-close', '💌 Sign-off'], ['hl-sign', '✍️ Name'], ['hl-contr', '😊 Contraction'], ['hl-formal', '🎩 Too formal']];
