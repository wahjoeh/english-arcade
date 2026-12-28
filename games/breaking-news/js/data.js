'use strict';
/* ============================================================
   DATA: news values, tip pool, handbook, glossary, ranks, map
   ============================================================ */
const WS = ['who', 'what', 'when', 'where', 'why', 'how'];
const W_INFO = {
  who: { q: 'Who was involved?', id: 'Siapa yang terlibat?', c: '#c0392b' },
  what: { q: 'What happened?', id: 'Apa yang terjadi?', c: '#a85800' },
  when: { q: 'When did it happen?', id: 'Kapan terjadinya?', c: '#836600' },
  where: { q: 'Where did it happen?', id: 'Di mana terjadinya?', c: '#2b7a49' },
  why: { q: 'Why did it happen?', id: 'Mengapa terjadi?', c: '#2f6aad' },
  how: { q: 'How did it happen / how were people helped?', id: 'Bagaimana terjadinya / penanganannya?', c: '#7a48ae' },
};

const NEWS_VALUES = {
  timeliness: { name: 'Timeliness', icon: '⏱️', id: 'Baru saja terjadi / sedang hangat', en: 'It happened very recently.' },
  proximity: { name: 'Proximity', icon: '📍', id: 'Dekat dengan pembaca (lokasi/emosi)', en: 'It happened near our readers.' },
  impact: { name: 'Impact', icon: '💥', id: 'Berdampak pada banyak orang', en: 'It affects many people.' },
  prominence: { name: 'Prominence', icon: '⭐', id: 'Melibatkan orang/tempat terkenal', en: 'It involves famous people or places.' },
  conflict: { name: 'Conflict', icon: '⚔️', id: 'Ada pertentangan / bentrokan', en: 'There is a clash or disagreement.' },
  human: { name: 'Human interest', icon: '❤️', id: 'Menyentuh perasaan / kisah inspiratif', en: 'It touches our emotions.' },
  novelty: { name: 'Novelty', icon: '🦄', id: 'Aneh, langka, atau pertama kali', en: 'It is unusual or rare.' },
};

const SOURCE_TYPES = {
  official: { name: 'Official', icon: '🏛️', id: 'Pejabat / lembaga resmi', cred: 3 },
  eyewitness: { name: 'Eyewitness', icon: '👀', id: 'Saksi mata', cred: 2 },
  victim: { name: 'Victim', icon: '🙋', id: 'Korban / yang mengalami', cred: 2 },
  participant: { name: 'Participant', icon: '🙋', id: 'Pelaku / peserta', cred: 2 },
  expert: { name: 'Expert', icon: '🎓', id: 'Ahli', cred: 3 },
  anonymous: { name: 'Anonymous', icon: '❔', id: 'Tanpa nama — belum terverifikasi', cred: 0 },
  social: { name: 'Social media', icon: '📱', id: 'Media sosial — belum terverifikasi', cred: 0 },
  document: { name: 'Document', icon: '📄', id: 'Dokumen', cred: 3 },
};
const DOC_KINDS = {
  press: { name: 'Press release', icon: '📰' }, social: { name: 'Social media post', icon: '📱' }, notice: { name: 'Notice', icon: '📋' },
  report: { name: 'Report', icon: '📊' }, chat: { name: 'Chat messages', icon: '💬' }, email: { name: 'Email', icon: '✉️' }, letter: { name: 'Letter', icon: '✉️' },
};

const EDITOR = { name: 'Mira Santika', role: 'Editor-in-Chief', look: { skin: 1, hair: 'bun', hairC: '#3a2418', top: '#b3261e', outfit: 'suit', glasses: true, fem: true } };
const ANCHOR = { name: 'Dinda Santoso', look: { skin: 2, hair: 'bun', hairC: '#1a1410', top: '#22314f', outfit: 'suit', fem: true } };

/* tips for the morning triage. news:false = not newsworthy */
const TIP_POOL = [
  { t: 'My neighbour\'s cat had a bath this morning.', tr: 'Kucing tetanggaku mandi pagi ini.', news: false, why: 'Nothing unusual and it affects nobody.', whyTr: 'Tidak ada yang tidak biasa dan tidak berdampak pada siapa pun.' },
  { t: 'It rained a little in the afternoon, as usual.', tr: 'Hujan sedikit di sore hari, seperti biasa.', news: false, why: 'Normal weather is not news.', whyTr: 'Cuaca yang biasa saja bukan berita.' },
  { t: 'The school canteen sells fried rice every day.', tr: 'Kantin sekolah menjual nasi goreng setiap hari.', news: false, why: 'Routine, nothing new happened.', whyTr: 'Rutinitas, tidak ada hal baru yang terjadi.' },
  { t: 'A student\'s favourite colour is blue.', tr: 'Warna favorit seorang siswa adalah biru.', news: false, why: 'Personal and unimportant for readers.', whyTr: 'Urusan pribadi dan tidak penting bagi pembaca.' },
  { t: 'An office worker had coffee before work.', tr: 'Seorang pegawai kantor minum kopi sebelum bekerja.', news: false, why: 'Everyday routine, not news.', whyTr: 'Rutinitas sehari-hari, bukan berita.' },
  { t: 'The city bus left the terminal on time today.', tr: 'Bus kota berangkat dari terminal tepat waktu hari ini.', news: false, why: 'Normal and expected — no news value.', whyTr: 'Normal dan memang sudah seharusnya, jadi tidak ada nilai berita.' },
  { t: 'My uncle bought a new pair of socks.', tr: 'Pamanku membeli sepasang kaus kaki baru.', news: false, why: 'A private, ordinary event.', whyTr: 'Kejadian pribadi yang biasa saja.' },
  { t: 'The President will visit Kota Harapan next week to open the new train station.', tr: 'Presiden akan mengunjungi Kota Harapan minggu depan untuk meresmikan stasiun kereta baru.', news: true, value: 'prominence', ok: ['proximity', 'impact', 'timeliness'], whyTr: 'Melibatkan tokoh terkenal (Presiden): "prominence".' },
  { t: 'A 9-year-old girl returned a wallet with Rp20 million inside to its owner.', tr: 'Seorang gadis berusia 9 tahun mengembalikan dompet berisi Rp20 juta kepada pemiliknya.', news: true, value: 'human', ok: ['proximity', 'novelty'], whyTr: 'Kisah yang menyentuh hati: "human interest".' },
  { t: 'Fuel prices will rise by 10 percent starting tomorrow.', tr: 'Harga BBM akan naik 10 persen mulai besok.', news: true, value: 'impact', ok: ['timeliness', 'proximity'], whyTr: 'Berdampak pada banyak orang: "impact".' },
  { t: 'Supporters of two football clubs clashed after the derby; police arrested 12 people.', tr: 'Suporter dua klub sepak bola bentrok setelah laga derbi; polisi menangkap 12 orang.', news: true, value: 'conflict', ok: ['timeliness', 'proximity', 'impact'], whyTr: 'Ada bentrokan antarkelompok: "conflict".' },
  { t: 'A farmer in Kota Harapan grew a 40-kilogram watermelon, the biggest in Java.', tr: 'Seorang petani di Kota Harapan menanam semangka seberat 40 kilogram, yang terbesar di Jawa.', news: true, value: 'novelty', ok: ['proximity', 'human'], whyTr: 'Tidak biasa, terbesar se-Jawa: "novelty".' },
  { t: 'A world-famous K-pop group will hold a free concert in Harapan City Park.', tr: 'Grup K-pop terkenal dunia akan menggelar konser gratis di Taman Kota Harapan.', news: true, value: 'prominence', ok: ['proximity', 'timeliness', 'novelty'], whyTr: 'Grup yang terkenal di dunia: "prominence".' },
  { t: 'Two villages are arguing over who owns a new spring of clean water.', tr: 'Dua desa berselisih tentang siapa pemilik mata air bersih yang baru.', news: true, value: 'conflict', ok: ['proximity', 'impact', 'timeliness'], whyTr: 'Ada perselisihan: "conflict".' },
  { t: 'A 100-year-old grandmother finished her first marathon this morning.', tr: 'Seorang nenek berusia 100 tahun menyelesaikan maraton pertamanya pagi ini.', news: true, value: 'novelty', ok: ['human', 'timeliness'], whyTr: 'Sangat langka: "novelty".' },
  { t: 'Free school lunches will start for 50,000 students in Kota Harapan next month.', tr: 'Makan siang gratis di sekolah akan dimulai untuk 50.000 siswa di Kota Harapan bulan depan.', news: true, value: 'impact', ok: ['proximity', 'timeliness', 'novelty'], whyTr: 'Berdampak pada 50.000 siswa: "impact".' },
];

/* pool for the 5W Rush mini-game (stories add their lead chunks too) */
const RUSH_POOL = [
  ['the mayor of Kota Harapan', 'who'], ['two primary school students', 'who'], ['a group of fishermen', 'who'], ['about 300 volunteers', 'who'], ['the national football team', 'who'], ['a local farmer', 'who'],
  ['opened a new library', 'what'], ['won the national science fair', 'what'], ['was hit by a strong earthquake', 'what'], ['cleaned the beach', 'what'], ['caught fire', 'what'], ['found a rare turtle', 'what'],
  ['last Monday evening', 'when'], ['at 9 a.m. yesterday', 'when'], ['early on Sunday morning', 'when'], ['during the school holiday', 'when'], ['on 17 August 2026', 'when'], ['two hours before the match', 'when'],
  ['in Harapan City Park', 'where'], ['at SMAN 5 Kota Harapan', 'where'], ['on the toll road near the airport', 'where'], ['in Harapan Bay', 'where'], ['at the city hall', 'where'], ['in a small village in West Java', 'where'],
  ['because of a short circuit', 'why'], ['because of heavy rain', 'why'], ['to celebrate Independence Day', 'why'], ['due to strong winds', 'why'], ['because the bridge was too old', 'why'], ['to protect sea turtles', 'why'],
  ['by using rubber boats', 'how'], ['with the help of a drone', 'how'], ['by collecting plastic bottles', 'how'], ['using fire trucks and water cannons', 'how'], ['by working together in teams', 'how'], ['with a simple app on their phones', 'how'],
];

const GLOSSARY = {
  headline: { w: 'headline', pos: 'noun', def: 'the title of a news story, printed in large letters', tr: 'judul berita' },
  lead: { w: 'lead', pos: 'noun', def: 'the first sentence or paragraph of a news story; it gives the main facts', tr: 'teras berita / paragraf pembuka' },
  source: { w: 'source', pos: 'noun', def: 'a person or document that gives information to a reporter', tr: 'narasumber / sumber' },
  eyewitness: { w: 'eyewitness', pos: 'noun', def: 'a person who saw an event with their own eyes', tr: 'saksi mata' },
  hoax: { w: 'hoax', pos: 'noun', def: 'false information made to trick people', tr: 'berita bohong / hoaks' },
  verify: { w: 'verify', pos: 'verb', def: 'to check that something is true', tr: 'memverifikasi / memeriksa kebenaran' },
};

const HANDBOOK = [
  { id: 'what', icon: '📰', title: 'What is a News Item?', html: `
    <p><b>News item text</b> adalah teks yang memberi tahu pembaca tentang <b>peristiwa yang terjadi</b> (biasanya baru saja) yang <b>layak diberitakan</b> (<i>newsworthy</i>).</p>
    <p><b>Tujuan (social function):</b> <i>to inform readers about events of the day which are considered newsworthy or important.</i></p>
    <div class="hb-box"><b>Ciri utama</b><ul><li>Faktual: berisi fakta, bukan opini penulis.</li><li>Objektif: penulis tidak memihak.</li><li>Ada narasumber yang jelas.</li><li>Menjawab 5W+1H.</li></ul></div>` },
  { id: 'structure', icon: '🧱', title: 'Generic Structure', html: `
    <p>News item punya <b>tiga bagian</b>. Di game ini kamu menulisnya di meja redaksi:</p>
    <div class="hb-struct"><div><b>1. Newsworthy Event(s)</b><span>Ringkasan peristiwa utama dalam 1–2 kalimat (lead). Biasanya menjawab who, what, when, where.</span><em>About 200 residents of Sukamaju Village were evacuated early on Sunday after heavy rain made the Cikaret River overflow.</em></div>
    <div><b>2. Background Event(s)</b><span>Rincian: apa yang terjadi sebelumnya, urutan kejadian, penyebab, keadaan sekarang.</span><em>Heavy rain fell for six hours on Saturday night. At about 2 a.m., the river overflowed…</em></div>
    <div><b>3. Sources</b><span>Komentar dari saksi, korban, pejabat, atau ahli — langsung (<i>direct speech</i>) atau tidak langsung (<i>reported speech</i>).</span><em>“Nobody was hurt,” Village Head Hartono said.</em></div></div>
    <p>Di atas semuanya ada <b>headline</b> (judul berita).</p>` },
  { id: '5w1h', icon: '❓', title: '5W + 1H', html: `
    <p>Berita yang lengkap menjawab enam pertanyaan:</p>
    <table class="hb-table"><tr><th>Who</th><td>Siapa yang terlibat?</td><td><i>About 200 residents</i></td></tr><tr><th>What</th><td>Apa yang terjadi?</td><td><i>a flash flood hit the village</i></td></tr><tr><th>When</th><td>Kapan?</td><td><i>early on Sunday, at 2 a.m.</i></td></tr><tr><th>Where</th><td>Di mana?</td><td><i>in Sukamaju Village</i></td></tr><tr><th>Why</th><td>Mengapa? (penyebab)</td><td><i>because of six hours of heavy rain</i></td></tr><tr><th>How</th><td>Bagaimana? (proses/cara)</td><td><i>rescuers used rubber boats</i></td></tr></table>
    <div class="hb-box tip"><b>Tips:</b> Saat wawancara, pilih kata tanya yang cocok dengan informasi yang kamu cari. <i>When</i> → waktu, <i>Where</i> → tempat, <i>How many</i> → jumlah, <i>What time</i> → jam.</div>` },
  { id: 'values', icon: '⭐', title: 'Is it Newsworthy?', html: `
    <p>Tidak semua peristiwa layak jadi berita. Redaktur memakai <b>nilai berita (news values)</b>:</p>
    <table class="hb-table">${Object.values(NEWS_VALUES).map((v) => `<tr><th>${v.icon} ${v.name}</th><td>${v.id}</td><td><i>${v.en}</i></td></tr>`).join('')}</table>
    <p>Semakin banyak nilai berita, semakin besar peluang masuk halaman depan. <i>"My cat had a bath"</i> bukan berita; <i>"Fuel prices will rise tomorrow"</i> adalah berita (impact).</p>` },
  { id: 'sources', icon: '🎙️', title: 'Sources & Fact-Checking', html: `
    <p><b>Narasumber</b> memberi fakta dan kutipan. Tidak semua narasumber sama terpercayanya:</p>
    <table class="hb-table">${['official', 'expert', 'eyewitness', 'victim', 'social', 'anonymous'].map((k) => `<tr><th>${SOURCE_TYPES[k].icon} ${SOURCE_TYPES[k].name}</th><td colspan="2">${SOURCE_TYPES[k].id}</td></tr>`).join('')}</table>
    <div class="hb-box warn"><b>Aturan wartawan:</b><ul><li>Konfirmasi fakta ke <b>minimal dua sumber</b>.</li><li>Unggahan viral tanpa nama <b>belum tentu benar</b> (bisa hoaks).</li><li>Tanyakan pada pejabat resmi atau ahli.</li><li>Jangan kutip rumor sebagai fakta.</li></ul></div>` },
  { id: 'language', icon: '✍️', title: 'Language Features', html: `
    <ul class="hb-list">
    <li><b>Headline</b>: singkat, tanpa <i>a/the/is</i>, memakai simple present untuk kejadian lampau.<br><i>Flood <u>Forces</u> 200 Residents From Homes</i> · <i>Students <u>Win</u> Gold</i> · rencana: <i>Mayor <u>to Open</u> Bridge</i></li>
    <li><b>Simple past</b> untuk menceritakan kejadian: <i>The river <u>overflowed</u> at 2 a.m.</i></li>
    <li><b>Action verbs</b>: hit, destroy, rescue, evacuate, win, burn…</li>
    <li><b>Saying verbs</b>: said, told, explained, stated, confirmed, added, claimed.</li>
    <li><b>Passive voice</b> bila pelaku tidak penting: <i>35 kiosks <u>were destroyed</u>.</i> · <i>The fire <u>was caused</u> by a short circuit.</i></li>
    <li><b>Adverbs of time & place</b>: <i>early on Sunday, at the shelter, in Kota Harapan</i>.</li>
    <li><b>Direct speech</b>: <i>“Nobody was hurt,” Hartono said.</i></li>
    <li><b>Reported speech</b>: <i>Hartono said that nobody <u>had been</u> hurt.</i> (tense mundur satu langkah: is→was, was→had been, will→would, today→that day)</li>
    <li><b>Objective</b>: tidak ada kata <i>I think, in my opinion, terrible, the best</i> dari penulis.</li></ul>` },
  { id: 'vocab', icon: '🔤', title: 'Newsroom Vocabulary', html: `
    <table class="hb-table">${Object.values(GLOSSARY).map((v) => `<tr><th>${v.w}</th><td>${v.tr}</td><td><i>${v.def}</i></td></tr>`).join('')}
    <tr><th>reporter</th><td>wartawan</td><td><i>a person who collects and writes news</i></td></tr>
    <tr><th>editor</th><td>redaktur</td><td><i>a person who checks and corrects stories before they are printed</i></td></tr>
    <tr><th>deadline</th><td>tenggat waktu</td><td><i>the time when a story must be finished</i></td></tr>
    <tr><th>quote</th><td>kutipan</td><td><i>the exact words someone said</i></td></tr>
    <tr><th>byline</th><td>nama penulis berita</td><td><i>the line that tells who wrote the story</i></td></tr>
    <tr><th>front page</th><td>halaman depan</td><td><i>the first page of a newspaper, for the biggest stories</i></td></tr></table>
    <p>Kata-kata khusus setiap kasus tersimpan di <b>Word Bank</b> saat kamu mengekliknya.</p>` },
];

const RANKS = [
  { xp: 0, name: 'Intern', icon: '🪪' },
  { xp: 200, name: 'Cub Reporter', icon: '📝' },
  { xp: 600, name: 'Reporter', icon: '🎙️' },
  { xp: 1200, name: 'Senior Reporter', icon: '📸' },
  { xp: 2000, name: 'Correspondent', icon: '🌏' },
  { xp: 3000, name: 'Bureau Chief', icon: '🏢' },
  { xp: 4500, name: 'Editor-in-Chief', icon: '👑' },
];
function rankOf(xp) { let r = RANKS[0]; for (const k of RANKS) if (xp >= k.xp) r = k; return r; }
function nextRank(xp) { return RANKS.find((k) => k.xp > xp) || null; }

const BADGES = {
  first: { icon: '🗞️', name: 'First Scoop', desc: 'Publish your first story.' },
  factcheck: { icon: '🔍', name: 'Fact Checker', desc: 'Finish the 5W+1H board with no mistakes.' },
  hoax: { icon: '🚫', name: 'Hoax Buster', desc: 'Never pin a rumour or quote a hoax in a Desk 3 story.' },
  headline: { icon: '🔠', name: 'Headline Hero', desc: 'Choose the right headline on the first try.' },
  own: { icon: '✍️', name: 'In My Own Words', desc: 'Write your own lead with 5 or more of the 5W+1H.' },
  words: { icon: '📚', name: 'Wordsmith', desc: 'Finish the Copy Desk with no mistakes.' },
  clock: { icon: '⏰', name: 'Beat the Clock', desc: 'Return to the newsroom with 60+ minutes to spare.' },
  sources: { icon: '🎙️', name: 'Well Sourced', desc: 'Interview every source in a story.' },
  rush: { icon: '⚡', name: '5W Lightning', desc: 'Score 20 or more in 5W Rush.' },
  triage: { icon: '📮', name: 'News Sense', desc: 'Sort every morning tip correctly.' },
  star3: { icon: '🏆', name: 'Front Page Star', desc: 'Get 3 stars on any story.' },
  pulitzer: { icon: '🥇', name: 'Harapan Pulitzer', desc: 'Get 3 stars on every story.' },
  fixer: { icon: '🩹', name: 'Correction Desk', desc: 'Master 10 of your mistakes at the Correction Desk.' },
};

/* stylised city map of Kota Harapan (viewBox 1000 x 640) */
const CITY_MAP = `
<svg viewBox="0 0 1000 640" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" class="citymap">
 <defs>
  <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#d9cdb2" stroke-width="1"/></pattern>
  <pattern id="waves" width="60" height="20" patternUnits="userSpaceOnUse"><path d="M0 10 Q15 2 30 10 T60 10" fill="none" stroke="#8fc0d8" stroke-width="2"/></pattern>
  <pattern id="trees" width="34" height="30" patternUnits="userSpaceOnUse"><circle cx="9" cy="10" r="7" fill="#8dbd7a"/><circle cx="26" cy="22" r="6" fill="#7cae6a"/></pattern>
 </defs>
 <rect width="1000" height="640" fill="#efe6cf"/>
 <rect width="1000" height="640" fill="url(#grid)"/>
 <path d="M0 0 H330 Q300 70 250 110 Q200 150 120 160 Q50 165 0 150Z" fill="#b8d6a2"/>
 <path d="M0 0 H330 Q300 70 250 110 Q200 150 120 160 Q50 165 0 150Z" fill="url(#trees)" opacity=".8"/>
 <path d="M60 40 L110 -10 L160 40Z M140 60 L200 0 L260 60Z" fill="#9db08a" opacity=".9"/>
 <path d="M175 20 L200 0 L225 20 Z" fill="#fff" opacity=".8"/>
 <path d="M0 560 Q120 540 250 556 Q400 575 520 552 Q700 530 820 560 Q920 580 1000 562 V640 H0Z" fill="#a9d3e6"/>
 <path d="M0 560 Q120 540 250 556 Q400 575 520 552 Q700 530 820 560 Q920 580 1000 562 V640 H0Z" fill="url(#waves)" opacity=".7"/>
 <path d="M920 0 Q820 60 760 102 Q690 150 660 180 Q600 240 580 282 Q565 330 572 384 Q578 440 560 490 Q545 530 540 560" fill="none" stroke="#7fb8d6" stroke-width="22" stroke-linecap="round"/>
 <path d="M920 0 Q820 60 760 102 Q690 150 660 180 Q600 240 580 282 Q565 330 572 384 Q578 440 560 490 Q545 530 540 560" fill="none" stroke="#a9d3e6" stroke-width="12" stroke-linecap="round"/>
 <g stroke="#fffaf0" stroke-width="10" fill="none" stroke-linecap="round" opacity=".95">
  <path d="M0 330 H1000"/><path d="M500 90 V560"/><path d="M200 120 Q260 260 300 330 Q330 420 360 560"/>
  <path d="M500 330 Q700 340 860 360 Q930 370 1000 360"/><path d="M640 250 Q700 200 770 120"/><path d="M380 420 H720"/><path d="M220 200 H500"/>
 </g>
 <g stroke="#cbbd9c" stroke-width="2" fill="none" opacity=".9">
  <path d="M0 330 H1000"/><path d="M500 90 V560"/><path d="M500 330 Q700 340 860 360 Q930 370 1000 360"/>
 </g>
 <g fill="#e3d5b5" stroke="#cdbb93" stroke-width="1.5">
  <rect x="430" y="290" width="40" height="28" rx="3"/><rect x="520" y="280" width="34" height="36" rx="3"/><rect x="430" y="345" width="36" height="34" rx="3"/><rect x="522" y="348" width="40" height="30" rx="3"/>
  <rect x="380" y="300" width="30" height="20" rx="3"/><rect x="580" y="300" width="22" height="20" rx="3"/>
 </g>
 <g fill="#e8dcc0" stroke="#cdbb93" stroke-width="1.2" opacity=".9">
  <rect x="760" y="80" width="22" height="16"/><rect x="790" y="96" width="18" height="14"/><rect x="740" y="108" width="18" height="14"/>
  <rect x="270" y="300" width="60" height="40" rx="4"/><rect x="830" y="330" width="60" height="44" rx="2"/><rect x="620" y="400" width="44" height="30" rx="3"/><rect x="370" y="400" width="44" height="30" rx="3"/>
  <rect x="330" y="540" width="80" height="14" fill="#cbb994"/>
 </g>
 <g font-family="'Special Elite', monospace" font-size="17" fill="#6b5d43" opacity=".85">
  <text x="40" y="95">Mount Sunyi National Park</text>
  <text x="690" y="215" transform="rotate(-38 690 215)" fill="#4f88a8">Cikaret River</text>
  <text x="660" y="610" fill="#4f88a8">Harapan Bay</text>
  <text x="420" y="270">DOWNTOWN</text>
 </g>
 <g opacity=".7"><circle cx="940" cy="70" r="30" fill="none" stroke="#8a7a5a" stroke-width="2"/><path d="M940 44 L946 70 L940 96 L934 70Z" fill="#8a7a5a"/><text x="934" y="40" font-size="14" fill="#8a7a5a">N</text></g>
</svg>`;
