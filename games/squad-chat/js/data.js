'use strict';
/* ============================================================
   DATA: cast, chapters, skills, ranks, badges, player looks,
         glossary, friend stories, Advice Hotline deck, handbook
   ============================================================ */

/* formal: 0 = friend (casual) · 1 = older person (polite) · 2 = teacher (formal) */
const CAST = {
  dinda: {
    name: 'Dinda Maharani', short: 'Dinda', g: 'f', pitch: 1.1, color: '#3ee6b0', friend: true, formal: 0, emoji: '📋',
    role: 'Class leader · OSIS', roleId: 'Ketua kelas · OSIS',
    bio: 'Organised, a little bossy, secretly soft. Has a colour-coded planner for everything.', bioId: 'Rapi, agak suka mengatur, tapi sebenarnya lembut. Punya agenda berwarna untuk segala hal.',
    look: { skin: 1, hair: 'hijab', hairC: '#2fb39a', top: '#f4f4f4', outfit: 'uniform', tie: '#6b7a90', lash: true, eye: '#5a3418', browC: '#3a241a', pin: true },
    reacts: { good: ['Perfect, noted ✅', 'Love that. Very efficient 📋', 'Okay you’re officially my favourite 😌', 'Yes!! That’s the plan ✅'], ok: ['Hmm, okay… almost 😅', 'I mean… I get it, but the grammar 🤏', 'Close enough, I guess?'], bad: ['Excuse me?? 😐', 'That’s… not helpful 🙃', 'I’m writing that in my “nope” list 📋❌', 'Wow. Okay. 🫠'] },
  },
  bima: {
    name: 'Bima Prasetyo', short: 'Bima', g: 'm', pitch: 0.85, color: '#ffb347', friend: true, formal: 0, emoji: '🏀',
    role: 'Basketball · always hungry', roleId: 'Basket · selalu lapar',
    bio: 'From Surabaya. Plays basketball and online games, eats like a black hole, always late with homework.', bioId: 'Dari Surabaya. Main basket dan game online, makannya banyak, selalu telat mengerjakan PR.',
    look: { skin: 4, hair: 'spiky', hairC: '#17120f', top: '#f4793b', outfit: 'jersey', thick: true, browC: '#17120f', band: '#ff4f5e', plaster: true },
    reacts: { good: ['YOOO good idea 🔥', 'Bro you’re a genius 🧠🏀', 'Okay okay I like that 😎', 'Big brain moment 🔥🔥'], ok: ['Huh? I kinda get it 😂', 'Uhh okay sure… I think? 🤔', 'Bro your English glitched a bit 😂'], bad: ['Bro what 💀', 'That’s cold, man 🥶', 'I’m telling my mom 😭', '…I’m just gonna pretend I didn’t read that 💀'] },
  },
  kezia: {
    name: 'Kezia Manurung', short: 'Kezia', g: 'f', pitch: 1.2, color: '#ff5d8f', friend: true, formal: 0, emoji: '🎤',
    role: 'Band vocalist · drama queen', roleId: 'Vokalis band · ratu drama',
    bio: 'From Medan. Sings loudly, dreams of a stage, reacts to everything like it’s a movie scene.', bioId: 'Dari Medan. Suaranya lantang, bermimpi tampil di panggung, bereaksi seperti adegan film.',
    look: { skin: 2, hair: 'buns', hairC: '#2a1611', top: '#ff5d8f', outfit: 'jacket', streak: '#ff5d8f', lash: true, eye: '#4a2416', browC: '#2a1611', clip: true, earring: '#ffd166' },
    reacts: { good: ['AAAA you’re so sweet 😭💖', 'Iconic. Legendary. Thank you 🎤✨', 'This is why we’re friends 💅', 'Crying. Happy tears 😭'], ok: ['Okay but say it prettier 😤', 'Hmm, the vibe is there… the grammar isn’t 😅'], bad: ['THE BETRAYAL 😱', 'I’m literally gasping right now 😤', 'Blocked. Unblocked. But still hurt 💔', 'How DARE you 😭'] },
  },
  raka: {
    name: 'Raka Aditya', short: 'Raka', g: 'm', pitch: 1.0, color: '#7aa7ff', friend: true, formal: 0, emoji: '🎨',
    role: 'Artist · quiet coder', roleId: 'Seniman · pendiam, suka coding',
    bio: 'Draws stickers and codes small apps. Quiet, overthinks a lot, types in lowercase.', bioId: 'Menggambar stiker dan membuat aplikasi kecil. Pendiam, sering overthinking, mengetik huruf kecil semua.',
    look: { skin: 1, hair: 'fringe', hairC: '#33406e', top: '#5c6bc0', outfit: 'hoodie', glasses: 'round', sleepy: true, eye: '#34406b', browC: '#28305a', phones: '#5fd3ff' },
    reacts: { good: ['oh. that’s actually really helpful. thanks', 'ok yeah. that makes sense 🙂', 'noted. you’re good at this', 'thanks… i needed that'], ok: ['hm. i think i get what you mean', 'ok… the idea is good at least'], bad: ['…ok', 'wow. ok. 🙃', 'i’m going offline now', 'that made it worse tbh'] },
  },
  ayu: {
    name: 'Ni Nyoman Ayu', short: 'Ayu', g: 'f', pitch: 1.05, color: '#c58bff', friend: true, formal: 0, emoji: '💃',
    role: 'Dancer · sporty', roleId: 'Penari · suka olahraga',
    bio: 'From Bali. Traditional dance and futsal, wakes up at 5 a.m., the calm one in every chaos.', bioId: 'Dari Bali. Penari tradisional dan pemain futsal, bangun jam 5 pagi, paling tenang saat kacau.',
    look: { skin: 3, hair: 'ponytail', hairC: '#1d120d', top: '#8e55dd', outfit: 'jacket', lash: true, eye: '#3b2013', browC: '#1d120d', flower: true, mole: true },
    reacts: { good: ['That’s lovely, thank you 🌺', 'Nice, I like that idea 😊', 'You always know what to say 🌸', 'Suksma! Thank you 🙏'], ok: ['Hehe, I understand you, don’t worry 😊', 'Almost! Close 🌼'], bad: ['Oh… okay 😶', 'That’s a bit rude, no? 😕', 'Hmm. Not nice 🥀'] },
  },
  fajar: {
    name: 'Fajar Hidayat', short: 'Fajar', g: 'm', pitch: 0.95, color: '#5fd3ff', friend: true, formal: 0, emoji: '🤡',
    role: 'Class clown · risoles seller', roleId: 'Pelawak kelas · jualan risoles',
    bio: 'From Makassar. Sells his mom’s risoles at break time, makes everyone laugh, terrible at sitting still.', bioId: 'Dari Makassar. Menjual risoles buatan ibunya saat istirahat, selalu bikin tertawa, tidak bisa diam.',
    look: { skin: 3, hair: 'curly', hairC: '#3d2314', top: '#1fb5aa', outfit: 'tshirt', thick: true, freckles: true, gap: true, eye: '#5a3418', browC: '#3d2314' },
    reacts: { good: ['MANTAP 👍 you’re hired', 'Ayyy that’s smart 😆', 'Okay that deserves a free risoles 🥟', 'W friend 🏆'], ok: ['Haha almost, my friend 😂', 'Your English is buffering 📶😂'], bad: ['Ouch. Critical damage 💥', 'I’m calling my lawyer 😤😂', 'You’re lucky I’m funny 🙃'] },
  },
  ratna: {
    name: 'Mrs. Ratna Kusuma', short: 'Mrs. Ratna', g: 'f', pitch: 0.95, color: '#ffd166', friend: false, formal: 2, emoji: '👩‍🏫',
    role: 'Homeroom teacher (X-3) · English', roleId: 'Wali kelas X-3 · guru Bahasa Inggris',
    bio: 'Kind but strict about manners. Replies to messages with full sentences and correct punctuation.', bioId: 'Baik tetapi tegas soal sopan santun. Membalas pesan dengan kalimat lengkap dan tanda baca yang benar.',
    look: { skin: 2, hair: 'hijab', hairC: '#8a4f9e', top: '#4b3f72', outfit: 'blazer', glasses: 'square', glassC: '#3a2350', lash: true, lines: true, browC: '#33201a', brooch: true },
    reacts: { good: ['Thank you. That is very thoughtful of you.', 'That is a good idea. Well done.', 'Very polite. I appreciate it.'], ok: ['Thank you, although your message could be a little more polite.', 'I understand. Please check your grammar next time.'], bad: ['Please mind your language when you write to a teacher.', 'Hmm. That is not an appropriate way to write to me.'] },
  },
  sekar: {
    name: 'Kak Sekar', short: 'Kak Sekar', g: 'f', pitch: 1.05, color: '#ff9f1c', friend: false, formal: 1, emoji: '🎀',
    role: 'OSIS senior · MPLS guide', roleId: 'Kakak kelas OSIS · pendamping MPLS',
    bio: 'Kelas XII, head of the MPLS committee. Friendly but very busy.', bioId: 'Kelas XII, ketua panitia MPLS. Ramah tapi sangat sibuk.',
    look: { skin: 0, hair: 'bob', hairC: '#6b3a22', top: '#f4f4f4', outfit: 'uniform', tie: '#c0392b', lash: true, eye: '#6b3a22', browC: '#5a3020', ribbon: '#ff9f1c', lanyard: '#ff9f1c' },
    reacts: { good: ['Thank you, that’s sweet! 😊', 'Good job, dek!'], ok: ['Okay, thanks dek 🙂'], bad: ['Hmm, careful with your words, dek 😬'] },
  },
  mama: {
    name: 'Mama', short: 'Mama', g: 'f', pitch: 1.0, color: '#ffadad', friend: false, formal: 1, emoji: '👩',
    role: 'Your mom', roleId: 'Ibumu',
    bio: 'Runs the family group like a project manager. Sends voice notes instead of typing.', bioId: 'Mengatur grup keluarga seperti manajer proyek. Lebih suka kirim pesan suara daripada mengetik.',
    look: { skin: 1, hair: 'hijab', hairC: '#e0657e', top: '#b8405c', outfit: 'batik', lash: true, lines: true, browC: '#3a241a' },
    reacts: { good: ['Thank you, sayang ❤️', 'That’s my child 🥰', 'Good idea, Nak 👍'], ok: ['Okay, Nak. Thank you 🙂'], bad: ['Is that how you talk to your mother? 😠', 'Hmm. Mama is not happy 😑'] },
  },
  papa: {
    name: 'Papa', short: 'Papa', g: 'm', pitch: 0.8, color: '#9bf6ff', friend: false, formal: 1, emoji: '👨',
    role: 'Your dad', roleId: 'Ayahmu',
    bio: 'Sends good-morning images with flowers. Types with one finger.', bioId: 'Suka kirim gambar ucapan selamat pagi bergambar bunga. Mengetik dengan satu jari.',
    look: { skin: 3, hair: 'short', hairC: '#26201e', top: '#2f6ea8', outfit: 'batik', mustache: true, thick: true, lines: true, browC: '#26201e' },
    reacts: { good: ['Good. Thank you 👍👍', 'Mantap 👍'], ok: ['Ok 👍'], bad: ['Hmm 😐', 'Be polite.'] },
  },
  tante: {
    name: 'Tante Wulan', short: 'Tante Wulan', g: 'f', pitch: 1.05, color: '#fdffb6', friend: false, formal: 1, emoji: '💐',
    role: 'Your aunt', roleId: 'Tantemu',
    bio: 'Mama’s younger sister. Loves cake, gossip and asking “when is your next exam?”', bioId: 'Adik Mama. Suka kue, gosip, dan bertanya “kapan ujian berikutnya?”',
    look: { skin: 0, hair: 'side', hairC: '#7a3f22', top: '#e76f51', outfit: 'blazer', glasses: 'round', glassC: '#b3352c', lash: true, lines: true, browC: '#5a3020', earring: '#ffd166' },
    reacts: { good: ['Aww, so polite! 🥰', 'Thank you, dear 💐'], ok: ['Okay dear 🙂'], bad: ['Oh my. Where are your manners? 😳'] },
  },
  dito: {
    name: 'Dito', short: 'Dito', g: 'm', pitch: 1.35, color: '#caffbf', friend: false, formal: 0, emoji: '🎮',
    role: 'Your little brother (SMP)', roleId: 'Adikmu (SMP)',
    bio: 'Kelas VII. Lives inside his game console. Says “bentar” every time he is called.', bioId: 'Kelas VII. Hidup di dalam konsol game. Selalu bilang “bentar” kalau dipanggil.',
    look: { skin: 1, hair: 'bowl', hairC: '#1d1713', top: '#1fbf8f', outfit: 'hoodie', headset: '#ff5d8f', gap: true, browC: '#1d1713' },
    reacts: { good: ['ok fine 🙄 good idea', 'ya ya ok 👍'], ok: ['huh?'], bad: ['ur so mean 😤', 'telling mama 😤'] },
  },
};
const FRIENDS = Object.keys(CAST).filter((k) => CAST[k].friend);
const METER_START = 20;

const CHAPTERS = {
  1: { name: 'New Kid', icon: '🎒', sub: 'MPLS, getting lost, the canteen, choosing an ekskul', subId: 'MPLS, tersesat di sekolah, kantin, memilih ekskul' },
  2: { name: 'Squad Problems', icon: '🌀', sub: 'Group projects, exam stress, a small business, a sick friend', subId: 'Kerja kelompok, stres ujian, bisnis kecil, teman sakit' },
  3: { name: 'Big Week', icon: '🎆', sub: 'Pensi prep, a farewell, a family event', subId: 'Persiapan pensi, perpisahan, acara keluarga' },
};

const SKILLS = {
  reading: { icon: 'pick', name: 'Reading', id: 'Membaca situasi & memilih respons', hb: 'respond-off', tip: 'Baca situasinya dulu, baru pilih: menerima atau menolak dengan sopan.' },
  grammar: { icon: 'tiles', name: 'Grammar', id: 'Pola: V1 / V-ing / to + V1', hb: 'mistakes', tip: 'Hafalkan pasangan ungkapan + bentuk kata kerjanya (How about + V-ing, You’d better + V1).' },
  listening: { icon: 'voice', name: 'Listening', id: 'Memahami voice note', hb: null, tip: 'Dengarkan dua kali: pertama untuk intinya, kedua untuk detail (angka, waktu, siapa).' },
  writing: { icon: 'type', name: 'Writing', id: 'Menulis saran & tawaran sendiri', hb: 'suggest', tip: 'Tekan “Cek dulu” sebelum mengirim, lalu perbaiki bagian yang ditandai merah.' },
  tone: { icon: 'hat', name: 'Tone', id: 'Kesopanan: guru vs sahabat', hb: 'formal', tip: 'Ke guru: kalimat lengkap, sapaan Ma’am/Sir, dan tanpa bahasa gaul.' },
};

/* the seven mini-mechanics: icon names are in art.js, `how` is shown the first time a student meets one */
const MECH = {
  pick: { icon: 'pick', name: 'Reply pick', id: 'Pilih balasan', skill: 'reading', how: 'Pilih balasan terbaik. Perhatikan <b>bentuk kata kerja</b> dan <b>nada bicaranya</b>.' },
  tiles: { icon: 'tiles', name: 'Tile builder', id: 'Susun pesan', skill: 'grammar', how: 'Ketuk kepingan kata sampai menjadi kalimat. Ada <b>kata pengecoh</b> yang tidak dipakai.' },
  swipe: { icon: 'swipe', name: 'Vibe check', id: 'Geser kartu', skill: 'grammar', how: 'Geser kartu ke kiri atau kanan, atau pakai tombol di bawahnya.' },
  voice: { icon: 'voice', name: 'Voice note', id: 'Pesan suara', skill: 'listening', how: 'Dengarkan pesannya (boleh diulang), lalu jawab pertanyaannya.' },
  respond: { icon: 'respond', name: 'Respond to it', id: 'Tanggapi', skill: 'reading', how: 'Baca <b>situasinya</b> dulu. Jawabanmu harus sopan <b>dan</b> sesuai situasi itu.' },
  type: { icon: 'type', name: 'Type it', id: 'Tulis sendiri', skill: 'writing', how: 'Ketik pesanmu sendiri. Tekan <b>Cek dulu</b> kalau ragu; tidak mengurangi nilai.' },
  chaos: { icon: 'chaos', name: 'Group chaos', id: 'Grup heboh', skill: 'reading', how: 'Semua mengirim pesan sekaligus! Ketuk satu per satu dan balas sebelum waktu habis.' },
};

const RANKS = [
  [0, 'New Kid'], [120, 'Familiar Face'], [320, 'Classmate'], [600, 'Good Listener'],
  [950, 'Helpful Friend'], [1400, 'Squad Member'], [1950, 'Advice Giver'], [2600, 'Class Favourite'], [3400, 'Squad Legend'],
];

const BADGES = {
  first: { icon: 'chats', name: 'First Message', d: 'Finish your first episode.' },
  three: { icon: 'star', name: 'Three Stars', d: 'Get 3 stars in an episode.' },
  formal: { icon: 'hat', name: 'Teacher’s Pet', d: 'Answer every message to Mrs. Ratna perfectly in one episode.' },
  combo: { icon: 'fire', name: 'On a Roll', d: 'Reach an 8-answer combo.' },
  swipe: { icon: 'swipe', name: 'Vibe Master', d: 'Get every card right in a Vibe Check.' },
  typist: { icon: 'type', name: 'Smooth Typist', d: 'Pass every check in 5 typed messages.' },
  bff: { icon: 'heart', name: 'Bestie', d: 'Raise one friend’s meter to 75.' },
  squad: { icon: 'squad', name: 'Squad Goals', d: 'Raise all six friends’ meters to 40.' },
  story: { icon: 'camera', name: 'Storyteller', d: 'Unlock 6 friend stories.' },
  ch3: { icon: 'party', name: 'Big Week Survivor', d: 'Finish all episodes of Chapter 3.' },
  hotline: { icon: 'hotline', name: 'Hotline Hero', d: 'Score 20+ in the Advice Hotline.' },
  words: { icon: 'words', name: 'Word Collector', d: 'Collect 25 words in your Word Bank.' },
  master: { icon: 'practice', name: 'Comeback Kid', d: 'Master 10 mistakes in Practice.' },
  legend: { icon: 'crown', name: 'Squad Legend', d: '3 stars in every episode.' },
};

/* player looks (profile picture) */
const LOOKS = [
  { skin: 1, hair: 'side', hairC: '#1d1a17', top: '#f4f4f4', outfit: 'uniform', tie: '#6b7a90' },
  { skin: 2, hair: 'hijab', hairC: '#4c8fd0', top: '#f4f4f4', outfit: 'uniform', tie: '#6b7a90', lash: true },
  { skin: 4, hair: 'curly', hairC: '#20140c', top: '#2f5fa8', outfit: 'hoodie', thick: true },
  { skin: 0, hair: 'ponytail', hairC: '#7a4522', top: '#e63946', outfit: 'tshirt', lash: true, eye: '#5a3418' },
  { skin: 2, hair: 'short', hairC: '#171210', top: '#2a9d8f', outfit: 'tshirt', glasses: 'square' },
  { skin: 1, hair: 'long', hairC: '#3a2117', top: '#a8447c', outfit: 'hoodie', lash: true, clip: true },
  { skin: 4, hair: 'spiky', hairC: '#0d0b0a', top: '#ffb703', outfit: 'tshirt', thick: true },
  { skin: 2, hair: 'hijab', hairC: '#c23a5a', top: '#2f5d6b', outfit: 'hoodie', glasses: 'round', lash: true },
];
const myLook = () => LOOKS[(Save.data.look || 0) % LOOKS.length];

/* ---------- glossary: key terms (also tappable as [[word]]) ---------- */
const GLOSSARY = {
  suggestion: { d: 'An idea about what someone could or should do.', id: 'saran', ex: '“Why don’t you take a break?” is a suggestion.' },
  offer: { d: 'Saying you are willing to give something or do something for someone.', id: 'tawaran; menawarkan', ex: '“Shall I carry that for you?” is an offer.' },
  accept: { d: 'To say yes to an offer or suggestion.', id: 'menerima', ex: '“Yes, please. That would be great!”' },
  decline: { d: 'To say no politely.', id: 'menolak dengan sopan', ex: '“No, thanks. I can manage.”' },
  polite: { d: 'Showing good manners and respect.', id: 'sopan', ex: 'It is polite to say “please” and “thank you”.' },
  formal: { d: 'Serious and correct language, used with teachers or people you do not know well.', id: 'resmi / formal', ex: '“Would you like me to collect the forms, Ma’am?”' },
  informal: { d: 'Relaxed, everyday language, used with friends and family.', id: 'santai / tidak resmi', ex: '“Wanna grab some bakso?”' },
  'manage': { d: 'To be able to do something without help.', id: 'bisa mengatasi sendiri', ex: 'Thanks, but I can manage.' },
  'ekskul': { d: 'Extracurricular activity: a club after school (band, scouts, basketball…).', id: 'ekstrakurikuler', ex: 'Which ekskul are you joining?' },
  'mpls': { d: 'Masa Pengenalan Lingkungan Sekolah — orientation days for new students.', id: 'masa orientasi siswa baru', ex: 'During MPLS, the seniors show us around.' },
  'pensi': { d: 'Pentas seni — a school arts festival or concert.', id: 'pentas seni', ex: 'Our band is performing at the pensi!' },
  'stressed': { d: 'Worried and nervous because of too much pressure.', id: 'stres, tertekan', ex: 'She is stressed about the exam.' },
  'deadline': { d: 'The time or date by which something must be finished.', id: 'batas waktu', ex: 'The deadline for the project is Friday.' },
  'anxious': { d: 'Worried and nervous about what might happen.', id: 'cemas', ex: 'I get anxious before exams.' },
  'stage fright': { d: 'Fear of performing in front of an audience.', id: 'demam panggung', ex: 'Even famous singers have stage fright.' },
  'thoughtful': { d: 'Kind; thinking about what other people need.', id: 'penuh perhatian', ex: 'That is very thoughtful of you.' },
};

/* ---------- friend stories (unlocked by the friendship meter) ---------- */
const STORIES = {
  dinda: [
    { at: 40, title: 'The Planner', titleId: 'Si Agenda', lines: [
      { m: 'dinda', t: 'Can I tell you something embarrassing? 😳', tr: 'Boleh aku cerita sesuatu yang memalukan?' },
      { m: 'dinda', t: 'I make plans for everything because I get [[anxious]] when things are messy.', tr: 'Aku membuat rencana untuk semuanya karena aku cemas kalau semuanya berantakan.' },
      { m: 'me', t: 'That’s not embarrassing at all. Why don’t you show me your planner sometime?' },
      { m: 'dinda', t: 'Really? Okay!! It has stickers. And colour codes. And a colour code for the colour codes 🤓', tr: 'Serius? Oke!! Ada stikernya. Dan kode warna. Dan kode warna untuk kode warnanya.' },
      { m: 'dinda', sticker: 'planner' },
    ] },
    { at: 75, title: 'Not Perfect', titleId: 'Tidak Sempurna', lines: [
      { m: 'dinda', t: 'I lost the OSIS election for vice-president today. 🥲', tr: 'Aku kalah pemilihan wakil ketua OSIS hari ini.' },
      { m: 'me', t: 'Oh no, I’m sorry. Would you like me to bring you some es teh? 🧋' },
      { m: 'dinda', t: 'Yes, please. Extra sweet. 😭', tr: 'Iya, tolong. Yang manis banget.' },
      { m: 'dinda', t: 'Thanks for being here. You know, you’re the first friend who doesn’t expect me to be perfect.', tr: 'Terima kasih sudah ada. Kamu teman pertama yang tidak menuntut aku sempurna.' },
      { m: 'dinda', sticker: 'hug' },
    ] },
  ],
  bima: [
    { at: 40, title: 'Free Throws', titleId: 'Lemparan Bebas', lines: [
      { m: 'bima', t: 'Bro, real talk. I always miss my free throws in matches. Always. 😩', tr: 'Bro, serius. Aku selalu gagal lemparan bebas saat pertandingan.' },
      { m: 'me', t: 'How about practising with people watching you? Like, I can watch you after school.' },
      { m: 'bima', t: 'Wait… that’s actually smart. Pressure training! 🏀', tr: 'Eh… itu pintar juga. Latihan di bawah tekanan!' },
      { m: 'bima', t: 'Bring snacks tho. Watching is hungry work 😂', tr: 'Tapi bawa camilan ya. Menonton itu bikin lapar.' },
    ] },
    { at: 75, title: 'Bima’s Secret', titleId: 'Rahasia Bima', lines: [
      { m: 'bima', vn: 'Okay, don’t laugh. I’m late with homework because I help my dad at his warung every night. I don’t tell anyone.', tr: 'Oke, jangan ketawa. Aku telat mengerjakan PR karena setiap malam aku membantu ayahku di warungnya. Aku tidak cerita ke siapa-siapa.' },
      { m: 'me', t: 'That’s nothing to laugh about. Shall I study with you at the warung on Saturdays?' },
      { m: 'bima', t: 'For real?? My dad will give you free nasi goreng forever 😭🔥', tr: 'Serius?? Ayahku bakal kasih kamu nasi goreng gratis selamanya.' },
    ] },
  ],
  kezia: [
    { at: 40, title: 'Stage Fright', titleId: 'Demam Panggung', lines: [
      { m: 'kezia', t: 'Plot twist: the loudest girl in class has [[stage fright]] 🙃', tr: 'Kejutan: cewek paling heboh di kelas ternyata demam panggung.' },
      { m: 'me', t: 'If I were you, I would practise in front of a small audience first. Like… me?' },
      { m: 'kezia', t: 'You’d listen to me sing?? Even the high notes that sound like a kettle? 🫖', tr: 'Kamu mau dengar aku nyanyi?? Bahkan nada tinggi yang bunyinya seperti ketel?' },
      { m: 'kezia', sticker: 'love' },
    ] },
    { at: 75, title: 'The Song', titleId: 'Lagu Itu', lines: [
      { m: 'kezia', t: 'I wrote a song. It’s about moving to a new city and finding your people.', tr: 'Aku menulis lagu. Tentang pindah ke kota baru dan menemukan orang-orangmu.' },
      { m: 'kezia', t: 'I wrote it about you, transfer student. 😤💖', tr: 'Lagu itu tentang kamu, murid pindahan.' },
      { m: 'me', t: 'Kezia!! Would you like me to film it for your channel?' },
      { m: 'kezia', t: 'YES. That would be amazing. I’m crying. Don’t look at me. 😭', tr: 'IYA. Itu luar biasa. Aku nangis. Jangan lihat aku.' },
    ] },
  ],
  raka: [
    { at: 40, title: 'Sketchbook', titleId: 'Buku Sketsa', lines: [
      { m: 'raka', t: 'i drew our class as cats. don’t tell anyone', tr: 'aku menggambar kelas kita sebagai kucing. jangan bilang siapa-siapa' },
      { m: 'raka', sticker: 'cats' },
      { m: 'me', t: 'These are amazing! Why don’t you post them? People would love them.' },
      { m: 'raka', t: 'maybe. you’re the orange cat btw. the one carrying snacks for everyone', tr: 'mungkin. kamu kucing oranye. yang membawakan camilan untuk semua orang' },
    ] },
    { at: 75, title: 'First Order', titleId: 'Pesanan Pertama', lines: [
      { m: 'raka', t: 'someone ordered 20 stickers. a stranger. a real stranger', tr: 'ada yang pesan 20 stiker. orang asing. benar-benar orang asing' },
      { m: 'me', t: 'RAKA!! Let’s celebrate. How about getting martabak tonight?' },
      { m: 'raka', t: 'ok. my treat. you helped me start this 🙂', tr: 'oke. aku yang traktir. kamu yang membantuku memulai ini' },
    ] },
  ],
  ayu: [
    { at: 40, title: 'Five A.M.', titleId: 'Jam Lima Pagi', lines: [
      { m: 'ayu', t: 'Good morning! I just finished my morning dance practice 🌅', tr: 'Selamat pagi! Aku baru selesai latihan menari pagi.' },
      { m: 'me', t: 'At 5 a.m.?! You should teach me your secret. I can’t even open my eyes.' },
      { m: 'ayu', t: 'Secret: sleep early and drink water. Very boring, very effective 😂', tr: 'Rahasianya: tidur cepat dan minum air. Membosankan, tapi efektif.' },
    ] },
    { at: 75, title: 'Canang', titleId: 'Canang', lines: [
      { m: 'ayu', t: 'My grandmother taught me to make canang, the little flower offerings. It calms me down.', tr: 'Nenekku mengajariku membuat canang, sesajen bunga kecil. Itu menenangkanku.' },
      { m: 'ayu', t: 'Would you like to learn how to fold the palm leaves? It’s like origami 🌺', tr: 'Mau belajar cara melipat janur? Mirip origami.' },
      { m: 'me', t: 'Yes, please! That would be great.' },
      { m: 'ayu', sticker: 'flowers' },
    ] },
  ],
  fajar: [
    { at: 40, title: 'Risoles Empire', titleId: 'Kerajaan Risoles', lines: [
      { m: 'fajar', t: 'Breaking news: risoles sales are DOWN 📉 the canteen started selling them too 😭', tr: 'Berita terkini: penjualan risoles TURUN. Kantin mulai jual risoles juga.' },
      { m: 'me', t: 'How about making a new flavour? Risoles mayo-sambal?' },
      { m: 'fajar', t: 'Genius. You are now my business partner. Salary: one risoles per day 🥟', tr: 'Jenius. Kamu sekarang rekan bisnisku. Gaji: satu risoles per hari.' },
    ] },
    { at: 75, title: 'Behind the Jokes', titleId: 'Di Balik Lelucon', lines: [
      { m: 'fajar', t: 'Can I be serious for one minute? Just one. Don’t get used to it.', tr: 'Boleh aku serius satu menit? Satu saja. Jangan terbiasa.' },
      { m: 'fajar', t: 'I joke a lot because I miss Makassar. Making people laugh makes this place feel like home.', tr: 'Aku banyak bercanda karena kangen Makassar. Membuat orang tertawa membuat tempat ini terasa seperti rumah.' },
      { m: 'me', t: 'I get it. I’m new too. Let’s explore the city together this weekend.' },
      { m: 'fajar', t: 'Deal. Okay, serious minute over. 🤡', tr: 'Setuju. Oke, menit seriusnya selesai.' },
    ] },
  ],
};

/* ---------- Advice Hotline (arcade) deck ----------
   p: caller's problem · good: correct reply · bad: wrong reply · why: Indonesian reason the bad one is wrong */
const HOTLINE = [
  { p: 'My phone battery always dies at school.', good: 'Why don’t you bring a power bank?', bad: 'Why don’t you bringing a power bank?', why: 'Why don’t you + V1 → bring, bukan bringing.' },
  { p: 'I always feel sleepy in the first lesson.', good: 'You should go to bed earlier.', bad: 'You should to go to bed earlier.', why: 'should + V1, tanpa “to”.' },
  { p: 'I failed my maths quiz.', good: 'How about asking the teacher for extra practice?', bad: 'How about ask the teacher for extra practice?', why: 'How about + V-ing → asking.' },
  { p: 'The bus is always full in the morning.', good: 'You’d better leave home earlier.', bad: 'You’d better to leave home earlier.', why: 'You’d better + V1, TANPA “to”.' },
  { p: 'I can’t focus when I study at home.', good: 'I suggest you study in the library.', bad: 'I suggest you to study in the library.', why: 'I suggest (that) you + V1, tanpa “to”.' },
  { p: 'My best friend is angry with me.', good: 'If I were you, I would apologise first.', bad: 'If I am you, I would apologise first.', why: 'Pengandaian: “If I were you”.' },
  { p: 'We are bored this weekend.', good: 'Let’s go cycling around the alun-alun!', bad: 'Let’s going cycling around the alun-alun!', why: 'Let’s + V1 → go.' },
  { p: 'I want to save money for a new phone.', good: 'It might be a good idea to stop buying boba every day.', bad: 'It might be a good idea stop buying boba every day.', why: 'It might be a good idea + to + V1.' },
  { p: 'I keep forgetting my homework.', good: 'What about writing it in a planner?', bad: 'What about write it in a planner?', why: 'What about + V-ing → writing.' },
  { p: 'My little sister is scared of the dark.', good: 'Why don’t you buy her a small night light?', bad: 'Why don’t you bought her a small night light?', why: 'Why don’t you + V1, bukan V2 (bought).' },
  { p: '(A friend is carrying ten books.)', good: 'Would you like me to carry some of those?', bad: 'Would you like me carry some of those?', why: 'Would you like me + TO + V1.' },
  { p: '(Your teacher’s projector isn’t working.)', good: 'Shall I call the technician, Ma’am?', bad: 'Shall I calling the technician, Ma’am?', why: 'Shall I + V1 → call.' },
  { p: '(Your friend looks thirsty after futsal.)', good: 'Would you like some water?', bad: 'Would you like some water.', why: '“Would you like…” adalah pertanyaan → pakai tanda tanya (?).' },
  { p: '(An old lady drops her shopping.)', good: 'Let me help you with those, Ma’am.', bad: 'Let me to help you with those, Ma’am.', why: 'Let me + V1, tanpa “to”.' },
  { p: '(Your homeroom teacher has a lot of papers.)', good: 'May I help you with the papers, Ma’am?', bad: 'Do you want me to take that or what?', why: 'Terlalu santai & kasar untuk guru. Pakai “May I help you…?” / “Shall I…?”' },
  { p: '(You are writing to your teacher.)', good: 'It might be a good idea to share the slides in the class group, Sir.', bad: 'You’d better share the slides in the class group, bro.', why: '“You’d better” terdengar menyuruh, dan “bro” tidak sopan untuk guru.' },
  { p: '(A friend offers you bakso, but you just ate.)', good: 'No, thanks. I’ve just had lunch.', bad: 'No. I don’t want your bakso.', why: 'Menolak harus sopan: “No, thanks…” + alasan singkat.' },
  { p: '(A friend offers to help with your heavy bag.)', good: 'Yes, please. That would be great, thanks!', bad: 'Yes. Carry it.', why: 'Menerima tawaran: “Yes, please / That would be great, thanks.” Bukan perintah.' },
  { p: '(A friend suggests a study group you don’t like.)', good: 'I’m not sure about that, but thanks for the idea.', bad: 'That’s a stupid idea.', why: 'Menolak saran dengan sopan: “I’m not sure about that, but thanks.”' },
  { p: '(Your teacher offers extra time for the project.)', good: 'Thank you very much, Ma’am. That would be very helpful.', bad: 'Okay whatever, thanks.', why: '“Whatever” terdengar tidak menghargai. Ke guru gunakan bahasa formal.' },
  { p: 'I’m nervous about my speech tomorrow.', good: 'Why don’t you practise in front of a mirror?', bad: 'Why don’t you practising in front of a mirror?', why: 'Why don’t you + V1 → practise.' },
  { p: 'My plants keep dying.', good: 'Have you tried watering them less often?', bad: 'Have you tried water them less often?', why: 'Have you tried + V-ing → watering.' },
  { p: 'I have a headache.', good: 'You’d better lie down for a while.', bad: 'You’d better lying down for a while.', why: 'You’d better + V1 → lie.' },
  { p: 'I don’t know what to buy for Mother’s Day.', good: 'How about making her a handmade card?', bad: 'How about make her a handmade card?', why: 'How about + V-ing → making.' },
  { p: '(A new student looks lost.)', good: 'Can I help you find your class?', bad: 'Can I helping you find your class?', why: 'Can I + V1 → help.' },
  { p: '(Your friend’s phone screen is cracked.)', good: 'I suggest getting a screen protector next time.', bad: 'I suggest to get a screen protector next time.', why: 'I suggest + V-ing (getting), bukan “to get”.' },
  { p: '(Guests arrive at your house.)', good: 'Would you like something to drink?', bad: 'You want drink or not?', why: 'Untuk tamu gunakan “Would you like…?” — sopan dan tata bahasanya benar.' },
  { p: 'My friend never replies to my messages.', good: 'Maybe you could talk to her in person.', bad: 'Maybe you could talking to her in person.', why: 'could + V1 → talk.' },
  { p: 'I’m always late for school.', good: 'If I were you, I would set two alarms.', bad: 'If I were you, I would setting two alarms.', why: 'I would + V1 → set.' },
  { p: '(Your friend is cold in the classroom.)', good: 'Do you want to borrow my jacket?', bad: 'Do you want borrow my jacket?', why: 'Do you want + TO + V1.' },
];

/* ---------- handbook (Bahasa Indonesia) ---------- */
const HANDBOOK = [
  { id: 'intro', icon: 'bulb', title: 'Apa itu Suggestion & Offering?', html: `
    <p><b>Suggestion</b> (saran) = ungkapan untuk memberi ide tentang apa yang sebaiknya dilakukan orang lain.<br>
    <b>Offering</b> (tawaran) = ungkapan untuk menawarkan <i>barang</i> atau <i>bantuan</i> kepada orang lain.</p>
    <h4>Fungsi sosial</h4>
    <ul><li>Menjaga hubungan baik: menunjukkan bahwa kita peduli.</li><li>Membantu orang lain memecahkan masalah.</li><li>Bersikap sopan sesuai dengan siapa lawan bicara kita (teman, orang tua, guru).</li></ul>
    <h4>Struktur percakapan</h4>
    <div class="hb-ex"><span class="lab">Masalah</span> <b>Raka:</b> I’m so stressed about the exam.<br>
    <span class="lab sug">Saran</span> <b>You:</b> Why don’t you make a study plan?<br>
    <span class="lab res">Respons</span> <b>Raka:</b> That’s a good idea. Thanks!<br>
    <span class="lab off">Tawaran</span> <b>You:</b> Would you like me to study with you?<br>
    <span class="lab res">Menerima</span> <b>Raka:</b> Yes, please. That would be great.</div>` },
  { id: 'suggest', icon: 'target', title: 'Ungkapan Suggestion', html: `
    <table class="hb-t"><tr><th>Ungkapan</th><th>Pola</th><th>Contoh</th></tr>
    <tr><td>Why don’t you…?</td><td>+ <b>V1</b> + ?</td><td>Why don’t you <u>take</u> a break?</td></tr>
    <tr><td>How about / What about…?</td><td>+ <b>V-ing</b> / kata benda + ?</td><td>How about <u>studying</u> together? · What about pizza?</td></tr>
    <tr><td>You should…</td><td>+ <b>V1</b></td><td>You should <u>drink</u> more water.</td></tr>
    <tr><td>You’d better… (= you had better)</td><td>+ <b>V1</b> (TANPA to)</td><td>You’d better <u>leave</u> now, or you’ll be late.</td></tr>
    <tr><td>I suggest (that) you…</td><td>+ <b>V1</b> (TANPA to)</td><td>I suggest (that) you <u>see</u> a doctor.</td></tr>
    <tr><td>I suggest…</td><td>+ <b>V-ing</b></td><td>I suggest <u>asking</u> Mrs. Ratna.</td></tr>
    <tr><td>If I were you, I would…</td><td>+ <b>V1</b></td><td>If I were you, I would <u>talk</u> to her.</td></tr>
    <tr><td>Let’s…</td><td>+ <b>V1</b> (mengajak, termasuk diri sendiri)</td><td>Let’s <u>go</u> to the canteen!</td></tr>
    <tr><td>It might be a good idea to…</td><td>+ <b>V1</b> (sangat sopan)</td><td>It might be a good idea to <u>book</u> the hall early.</td></tr></table>
    <p class="hb-note">💡 <b>You’d better</b> lebih kuat daripada <b>you should</b> — seperti peringatan (“kalau tidak, ada akibatnya”). Pakai dengan teman, jangan ke guru.</p>` },
  { id: 'respond-sug', icon: 'respond', title: 'Merespons Saran', html: `
    <table class="hb-t"><tr><th>Menerima saran</th><th>Menolak / ragu dengan sopan</th></tr>
    <tr><td>That’s a good idea.<br>Thanks, I’ll try that.<br>Good thinking! / Sounds great!</td><td>I’m not sure about that, but thanks.<br>Thanks, but I don’t think it will work for me.<br>Maybe, but I’d rather…</td></tr></table>
    <p class="hb-note">⚠️ Hindari: “That’s a stupid idea.” / “Whatever.” — kasar dan merusak pertemanan.</p>` },
  { id: 'offer', icon: 'gift', title: 'Ungkapan Offering', html: `
    <table class="hb-t"><tr><th>Ungkapan</th><th>Pola</th><th>Contoh</th></tr>
    <tr><td>Would you like…?</td><td>+ kata benda / to + V1 + ?</td><td>Would you like <u>some tea</u>? · Would you like <u>to join</u> us?</td></tr>
    <tr><td>Would you like me to…?</td><td>+ <b>V1</b> + ? (menawarkan bantuan)</td><td>Would you like me to <u>carry</u> your bag?</td></tr>
    <tr><td>Shall I…?</td><td>+ <b>V1</b> + ?</td><td>Shall I <u>open</u> the window?</td></tr>
    <tr><td>Can I / May I help you…?</td><td>+ ?</td><td>Can I help you with that? · May I help you, Sir?</td></tr>
    <tr><td>Let me…</td><td>+ <b>V1</b> (TANPA to)</td><td>Let me <u>help</u> you.</td></tr>
    <tr><td>Do you want (me to)…?</td><td>santai, untuk teman</td><td>Do you want some chips? · Do you want me to <u>wait</u>?</td></tr>
    <tr><td>How about some…?</td><td>+ kata benda + ?</td><td>How about some martabak?</td></tr></table>
    <p class="hb-note">💡 <b>Let’s</b> (= let us) = mengajak/saran. <b>Let me</b> = menawarkan diri.</p>` },
  { id: 'respond-off', icon: 'check', title: 'Menerima & Menolak Tawaran', html: `
    <table class="hb-t"><tr><th>Menerima</th><th>Menolak dengan sopan</th></tr>
    <tr><td>Yes, please.<br>That would be great, thanks!<br>That’s very kind of you.<br>Thank you, Ma’am. That would be very helpful.</td><td>No, thanks.<br>Thank you, but I can manage.<br>That’s kind of you, but I’m fine.<br>No, thank you. I’ve just eaten.</td></tr></table>
    <p class="hb-note">💡 Menolak = <b>terima kasih</b> + <b>alasan singkat</b>. ✗ “No.” saja terdengar dingin. ✗ “Yes, give it.” terdengar memerintah.</p>` },
  { id: 'formal', icon: 'hat', title: 'Formal vs Informal', html: `
    <p>Pilih ungkapan sesuai <b>siapa lawan bicaramu</b>.</p>
    <table class="hb-t"><tr><th>👩‍🏫 Ke guru (formal)</th><th>👨‍👩‍👧 Ke orang tua / yang lebih tua (sopan)</th><th>🧑‍🤝‍🧑 Ke sahabat (santai)</th></tr>
    <tr><td>Would you like me to collect the forms, Ma’am?<br>Shall I turn on the projector, Sir?<br>It might be a good idea to send it by email, Ma’am.</td><td>Shall I buy the cake, Mom?<br>Would you like some tea, Tante?<br>Can I help you cook, Papa?</td><td>Wanna grab some bakso?<br>Why don’t you just text her?<br>You’d better hurry, bro!</td></tr></table>
    <ul><li>Ke guru: sapa dengan <b>Ma’am / Sir / Mrs. Ratna</b>, kalimat lengkap, tanda baca benar, tanpa bahasa gaul (bro, lol, gonna, wkwk).</li>
    <li>Hindari <b>You’d better / You should / Why don’t you</b> ke guru — terdengar menyuruh. Pakai <b>Would you like me to…? / Shall I…? / It might be a good idea to…</b>.</li></ul>` },
  { id: 'mistakes', icon: 'close', title: 'Kesalahan Umum', html: `
    <table class="hb-t"><tr><th>✗ Salah</th><th>✓ Benar</th><th>Kenapa</th></tr>
    <tr><td>You’d better <s>to</s> go.</td><td>You’d better go.</td><td>had better + V1 tanpa to</td></tr>
    <tr><td>I suggest you <s>to</s> rest.</td><td>I suggest (that) you rest.</td><td>suggest + you + V1</td></tr>
    <tr><td>I suggest <s>to go</s>.</td><td>I suggest going.</td><td>suggest + V-ing</td></tr>
    <tr><td>How about <s>go</s>?</td><td>How about going?</td><td>how/what about + V-ing</td></tr>
    <tr><td>Why don’t you <s>taking</s>…?</td><td>Why don’t you take…?</td><td>why don’t you + V1</td></tr>
    <tr><td>Let’s <s>to</s> go. / Let’s <s>going</s>.</td><td>Let’s go.</td><td>let’s + V1</td></tr>
    <tr><td>Would you like me <s>help</s>…?</td><td>Would you like me <b>to</b> help…?</td><td>like me + to + V1</td></tr>
    <tr><td>If I <s>am</s> you…</td><td>If I were you…</td><td>pengandaian</td></tr>
    <tr><td>Would you like some tea<s>.</s></td><td>Would you like some tea?</td><td>tawaran berbentuk pertanyaan</td></tr></table>` },
  { id: 'example', icon: 'chats', title: 'Contoh Chat Berlabel', html: `
    <div class="hb-ex"><b>X-3 Squad 🔥</b><br>
    <b>Bima:</b> Guys I forgot my wallet 😭 I’m starving<br>
    <span class="lab off">Offering</span> <b>Kezia:</b> Do you want some of my nasi kuning?<br>
    <span class="lab res">Menerima</span> <b>Bima:</b> YES please, you’re a hero 😭<br>
    <span class="lab sug">Suggestion</span> <b>Dinda:</b> You’d better put some money in your phone case for emergencies.<br>
    <span class="lab res">Merespons</span> <b>Bima:</b> Good idea. I’ll try that.<br>
    <span class="lab off">Offering</span> <b>You:</b> Shall I lend you five thousand for the bus?<br>
    <span class="lab res">Menolak</span> <b>Bima:</b> Thanks, but I can manage. My mom is picking me up 🙏</div>
    <div class="hb-ex"><b>DM · Mrs. Ratna (formal)</b><br>
    <span class="lab off">Offering</span> <b>You:</b> Good afternoon, Ma’am. Would you like me to collect the ekskul forms tomorrow?<br>
    <span class="lab res">Menerima</span> <b>Mrs. Ratna:</b> Yes, please. That would be very helpful. Thank you.</div>` },
];
