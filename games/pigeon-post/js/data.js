'use strict';
/* ============================================================
   DATA: villagers, seasons, letter parts & flaws, sentence
         starters, practice drills, ranks, badges, shop, glossary, handbook
   ============================================================ */
const PASS = 60;

const SEASONS = {
  spring: { name: 'Spring', icon: '🌸', sub: 'Postcards & news letters', id: 'Kartu pos, perkenalan sahabat pena & surat berbagi kabar', color: '#f497b6' },
  summer: { name: 'Summer', icon: '☀️', sub: 'Invitations & thank-you emails', id: 'Undangan (menerima/menolak) & email ucapan terima kasih', color: '#f4b942' },
  autumn: { name: 'Autumn', icon: '🍂', sub: 'Apologies, news & congratulations', id: 'Permintaan maaf, kabar, ucapan selamat & simpati', color: '#e07a5f' },
  winter: { name: 'Winter', icon: '❄️', sub: 'Holiday cards & farewells', id: 'Kartu hari raya / liburan & surat perpisahan', color: '#7aa6d8' },
};
const SEASON_ORDER = ['spring', 'summer', 'autumn', 'winter'];

/* ---------- the villagers of Lumi Island (all fictional) ---------- */
const VILLAGERS = {
  bo: { name: 'Bo', c: '#f6c89f', house: 'Honey Bun Bakery', icon: '🍞', job: 'Baker', g: 'm', pitch: 0.8,
    about: 'A cheerful bear who bakes bread, buns and cakes for the whole island. Generous and always covered in flour.', aboutId: 'Beruang ceria pemilik toko roti. Murah hati dan selalu belepotan tepung.' },
  kiki: { name: 'Kiki', c: '#ffc8dd', house: 'Carrot Cottage', icon: '🥕', job: 'SMA student · OSIS secretary', g: 'f', pitch: 1.35,
    about: 'A chatty rabbit, secretary of the OSIS at SMA Lumi. Loves badminton, vlogging and organising events.', aboutId: 'Kelinci cerewet, sekretaris OSIS. Suka bulu tangkis, nge-vlog, dan mengurus acara.' },
  pip: { name: 'Pip', c: '#bde0fe', house: 'Harbour Hut', icon: '⚓', job: "Fisherman's son · comic artist", g: 'm', pitch: 1.25,
    about: 'A shy penguin who lives by the pier. He draws comics of the fishing boats every evening.', aboutId: 'Penguin pemalu yang tinggal dekat dermaga. Setiap sore menggambar komik perahu nelayan.' },
  mimi: { name: 'Mimi', c: '#e0c3fc', house: 'Melody House', icon: '🎻', job: 'Violinist · school orchestra', g: 'f', pitch: 1.2,
    about: 'An elegant cat who plays the violin in the school orchestra. A little dramatic, very kind.', aboutId: 'Kucing anggun pemain biola di orkestra sekolah. Agak dramatis, tapi baik hati.' },
  ollie: { name: 'Grandpa Ollie', c: '#d4c1a6', house: "Owl's Nest", icon: '📚', job: 'Postmaster · retired English teacher', g: 'm', pitch: 0.75,
    about: 'The wise old Postmaster. He taught English for forty years and loves jasmine tea and crosswords.', aboutId: 'Kepala kantor pos yang bijak. Dulu guru bahasa Inggris 40 tahun; suka teh melati dan teka-teki silang.' },
  rara: { name: 'Rara', c: '#ffb38a', house: 'Blossom Shop', icon: '🌻', job: 'Florist', g: 'f', pitch: 1.15,
    about: 'An energetic fox who runs the flower shop and delivers bouquets on her old scooter.', aboutId: 'Rubah enerjik pemilik toko bunga; mengantar buket dengan skuter tuanya.' },
  tomo: { name: 'Tomo', c: '#b9e4a0', house: 'Lily Pad Lab', icon: '🔬', job: 'Science club captain · inventor', g: 'm', pitch: 1.1,
    about: 'A curious frog, captain of the science club. He builds gadgets and joins science olympiads.', aboutId: 'Katak serba ingin tahu, ketua klub sains. Suka membuat alat dan ikut olimpiade sains.' },
  lili: { name: 'Nenek Lili', c: '#e5e5e5', house: 'Bamboo Warung', icon: '🍵', job: 'Warung owner', g: 'f', pitch: 0.9,
    about: "Everyone's grandma. She runs the bamboo warung and makes the best kue lapis on the island.", aboutId: 'Nenek semua orang. Pemilik warung bambu, kue lapisnya paling enak di pulau.' },
};

const TASK_INFO = {
  inspect: { icon: '🔍', name: 'Inspection Desk', id: 'Periksa surat: kirim (SEND) atau kembalikan (RETURN) dengan alasan', skill: 'structure', hb: 'structure',
    how: `Baca surat di meja. Kalau semua bagian benar tekan <b>SEND</b>. Kalau ada yang salah tekan <b>RETURN</b>, lalu pilih alasannya. Cek: sapaan, salam penutup, nama, urutan (dan tanggal untuk <i>letter</i>).` },
  anatomy: { icon: '🧩', name: 'Letter Anatomy', id: 'Beri label bagian-bagian surat', skill: 'structure', hb: 'structure',
    how: `Ketuk satu label, lalu ketuk bagian surat yang cocok. Boleh juga ketuk bagiannya dulu, baru labelnya. Di laptop label juga bisa diseret.` },
  deliver: { icon: '🗺️', name: 'Read & Deliver', id: 'Baca surat, jawab soal, antar ke rumah yang benar', skill: 'reading', hb: 'function',
    how: `Nama penerima luntur. Baca suratnya, jawab soal, lalu antar ke rumah yang benar. Perhatikan hobi, pekerjaan, dan tempat yang disebut.` },
  mend: { icon: '🩹', name: 'Mend the Letter', id: 'Temukan & perbaiki kesalahan surat', skill: 'language', hb: 'language',
    how: `Ketuk bagian surat yang salah, lalu pilih penggantinya. Mengetuk bagian yang sudah benar mengurangi poin.` },
  voice: { icon: '📞', name: 'Voice Mail', id: 'Dengarkan pesan suara & pilih balasan', skill: 'listening', hb: 'expressions',
    how: `Tekan Play dan dengarkan. Boleh diulang. Transkrip bisa dibuka, tetapi poin listening jadi setengah.` },
  write: { icon: '✍️', name: 'Write Back', id: 'Tulis balasan suratmu sendiri', skill: 'writing', hb: 'tips',
    how: `Ketik suratmu sendiri. Pilihan kalimat di atas kertas boleh dipakai sebagai awalan. Tekan <b>Check</b>, perbaiki, lalu kirim.` },
};
const SKILLS = {
  structure: { icon: '🧩', name: 'Text structure', id: 'Generic structure surat', hb: 'structure', tip: 'Urutan: tanggal → greeting → opening → body → closing → salam penutup → nama.' },
  reading: { icon: '📖', name: 'Reading', id: 'Memahami isi surat', hb: 'function', tip: 'Cari dulu tujuan suratnya, lalu detail: siapa, kapan, di mana.' },
  listening: { icon: '🎧', name: 'Listening', id: 'Memahami pesan suara', hb: 'expressions', tip: 'Baca soalnya dulu, lalu putar ulang pesan sebelum menjawab.' },
  language: { icon: '🔤', name: 'Language & tone', id: 'Grammar, ungkapan & nada informal', hb: 'language', tip: 'Cek tenses dan pilih ungkapan yang akrab, bukan resmi.' },
  writing: { icon: '✍️', name: 'Writing', id: 'Menulis surat pribadi', hb: 'tips', tip: 'Pastikan ada sapaan, pembuka, tujuan, penutup, dan namamu.' },
};

/* ---------- parts of a personal letter ---------- */
const ORDER = ['address', 'date', 'greeting', 'opening', 'body', 'closing', 'close', 'sign', 'ps'];
const PARTS = {
  address: { icon: '🏠', name: "Writer's address", id: 'Alamat pengirim', d: "Alamat pengirim, ditulis di pojok kanan atas surat (letter). Sering dilewati di email dan surat untuk teman dekat." },
  date: { icon: '📅', name: 'Date', id: 'Tanggal', d: 'Tanggal (kadang dengan nama kota) di bagian atas. Wajib di surat (letter); di email tanggal otomatis muncul.' },
  greeting: { icon: '👋', name: 'Greeting', id: 'Salam pembuka (salutation)', d: 'Salam pembuka / salutation: "Dear Rina," "Hi Tom," — sapaan + nama penerima + koma.' },
  opening: { icon: '💬', name: 'Opening', id: 'Pembuka', d: 'Kalimat pembuka yang ramah: menanyakan kabar ("How are you?") atau menanggapi surat sebelumnya ("Thanks for your last letter").' },
  body: { icon: '📝', name: 'Body', id: 'Isi surat', d: 'Isi surat: tujuan utama — berbagi kabar, mengundang, berterima kasih, minta maaf, memberi selamat, dsb.' },
  closing: { icon: '🔚', name: 'Closing', id: 'Kalimat penutup', d: 'Kalimat penutup sebelum salam penutup: "Write back soon!", "Can\'t wait to see you!", "Take care of yourself."' },
  close: { icon: '💌', name: 'Complimentary close', id: 'Salam penutup', d: 'Salam penutup informal + koma: "Love," "Best wishes," "Cheers," "Take care," — BUKAN "Yours faithfully".' },
  sign: { icon: '✍️', name: 'Signature', id: 'Tanda tangan / nama', d: 'Nama pengirim (tanda tangan) di bawah salam penutup.' },
  ps: { icon: '📎', name: 'P.S.', id: 'Post scriptum (tambahan)', d: 'P.S. (postscript) = catatan tambahan yang ditulis SETELAH tanda tangan.' },
};

/* ---------- flaws for the inspection desk ---------- */
const FORMAL_GREET = /(sir|madam|to whom it may concern)/i;
const FORMAL_CLOSE = /(faithfully|sincerely|respectfully|yours truly)/i;
const FLAWS = {
  'no-date': { icon: '📅', name: 'No date', id: 'Tidak ada tanggal',
    why: 'Surat (letter) pribadi diberi tanggal di bagian atas supaya penerima tahu kapan surat ditulis.' },
  'no-greeting': { icon: '👋', name: 'No greeting', id: 'Tidak ada salam pembuka',
    why: 'Tidak ada greeting/salutation (mis. "Hi Raka," / "Dear Mum,"). Surat pribadi selalu dibuka dengan sapaan kepada penerima.' },
  'formal-greeting': { icon: '🎩', name: 'Formal greeting', id: 'Salam pembuka terlalu formal',
    why: '"Dear Sir/Madam" atau "To whom it may concern" dipakai untuk surat resmi kepada orang yang tidak dikenal. Untuk teman/keluarga pakai "Dear + nama" atau "Hi + nama".' },
  'formal-close': { icon: '🎩', name: 'Formal closing', id: 'Salam penutup terlalu formal',
    why: '"Yours faithfully / Yours sincerely / Respectfully" adalah penutup surat resmi. Untuk teman/keluarga pakai "Love," "Best wishes," "Cheers," atau "Take care,".' },
  'no-sign': { icon: '✍️', name: 'No signature', id: 'Tidak ada tanda tangan / nama',
    why: 'Tidak ada nama pengirim setelah salam penutup. Penerima jadi tidak tahu siapa yang menulis!' },
  'order': { icon: '🔀', name: 'Wrong order', id: 'Urutan bagian salah',
    why: 'Urutan bagian surat salah. Urutan yang benar: (alamat &) tanggal → greeting → opening → body → closing → complimentary close → signature → P.S.' },
};
const FORMAL_GREETS = ['Dear Sir or Madam,', 'Dear Sir/Madam,', 'To whom it may concern,'];
const FORMAL_CLOSES = ['Yours faithfully,', 'Yours sincerely,', 'Respectfully yours,'];

const cloneL = (L) => JSON.parse(JSON.stringify(L));
const partIdx = (L, p) => L.parts.findIndex((x) => x.p === p);
function letterIssues(L) {
  const ps = L.parts, has = (p) => ps.some((x) => x.p === p), get = (p) => (ps.find((x) => x.p === p) || {}).t || '';
  const out = [];
  if (L.form === 'letter' && !has('date')) out.push('no-date');
  if (!has('greeting')) out.push('no-greeting');
  else if (FORMAL_GREET.test(get('greeting'))) out.push('formal-greeting');
  if (!has('close')) out.push('no-close');
  else if (FORMAL_CLOSE.test(get('close'))) out.push('formal-close');
  if (!has('sign')) out.push('no-sign');
  let last = -1, bad = false;
  ps.forEach((x) => { const k = ORDER.indexOf(x.p); if (k < 0 || k < last) bad = true; last = Math.max(last, k); });
  if (bad) out.push('order');
  return out;
}
/* can this flaw be applied to this letter? */
function flawCan(L, f) {
  const has = (p) => partIdx(L, p) >= 0;
  if (f === 'no-date') return L.form === 'letter' && has('date');
  if (f === 'no-greeting' || f === 'formal-greeting') return has('greeting');
  if (f === 'formal-close') return has('close');
  if (f === 'no-sign') return has('sign');
  if (f === 'order') return has('greeting') && (has('ps') || has('body'));
  return false;
}
/* returns a damaged copy: ghost = {at, p} for a removed part, badAt = index of the wrong part */
function applyFlaw(L0, f) {
  const L = cloneL(L0);
  const rm = (p) => { const i = partIdx(L, p); L.parts.splice(i, 1); L.ghost = { at: i, p }; };
  if (f === 'no-date') rm('date');
  else if (f === 'no-greeting') rm('greeting');
  else if (f === 'no-sign') rm('sign');
  else if (f === 'formal-greeting') { const i = partIdx(L, 'greeting'); L.parts[i].t = pick(FORMAL_GREETS); L.badAt = i; }
  else if (f === 'formal-close') { const i = partIdx(L, 'close'); L.parts[i].t = pick(FORMAL_CLOSES); L.badAt = i; }
  else if (f === 'order') {
    if (partIdx(L, 'ps') >= 0) {
      const ps = L.parts.splice(partIdx(L, 'ps'), 1)[0];
      const at = partIdx(L, 'close'); L.parts.splice(at, 0, ps); L.badAt = at;
    } else {
      const g = L.parts.splice(partIdx(L, 'greeting'), 1)[0];
      const at = partIdx(L, 'body') + 1; L.parts.splice(at, 0, g); L.badAt = at;
    }
  }
  L.flaw = f;
  return L;
}

/* default sentence starters for the writing pad */
const STARTERS = {
  greeting: ['Hi {name},', 'Dear {name},', 'Hello {name},'],
  opening: ['How are you?', "I hope you're well.", 'Thanks for your letter!', 'Guess what?'],
  purpose: {
    thank: ['Thank you so much for', 'Thanks a lot for', "It's perfect because"],
    apology: ["I'm really sorry, but", 'Please forgive me.', "I'll make it up to you by"],
    congrats: ['Congratulations on', "I'm so proud of you!", 'You totally deserve it!'],
    invite: ['Would you like to come to', "We're meeting at", 'Please bring'],
    accept: ["I'd love to come!", "I'll be there.", 'Do you need any help with'],
    decline: ["I'm afraid I can't come because", 'Maybe next time!'],
    sympathy: ["I'm so sorry to hear that", 'Get well soon!', "Don't worry about"],
    greeting: ['Happy New Year!', 'Eid Mubarak!', 'Wishing you and your family'],
    farewell: ["I'll really miss you.", 'Good luck in', 'Please keep in touch!'],
    news: ["Guess what? I've just", 'Last weekend I', "I'm so excited because"],
    intro: ['My name is', "I'm 16 and I live in", 'In my free time I love'],
  },
  closing: ['Write back soon!', 'See you soon!', "Can't wait to see you!", 'Take care!'],
  close: ['Love,', 'Best wishes,', 'Cheers,', 'Take care,', 'Lots of love,'],
};

const REACT = {
  love: ['Aww, this made my day! 💕', 'This is the sweetest letter ever!', 'I\'m keeping this one forever!'],
  happy: ['Thank you! That was nice to read.', 'Lovely letter — just a few little things to fix.', 'Yay, mail for me!'],
  confused: ['Hmm… I\'m a bit confused by this letter.', 'Wait — who is this from? What do you mean?', 'Oh… this sounds a bit strange.'],
};

/* ---------- practice drills for the Write Back checks (Practice my mistakes) ---------- */
const DR = (q, qId, ok, why, ...bad) => ({ q, qId, opts: [{ t: ok, ok: true, why }, ...bad.map(([t, w]) => ({ t, why: w }))] });
const WRITE_DRILLS = {
  greeting: [
    DR('Which greeting is right for your friend Mimi?', 'Salam pembuka mana yang tepat untuk temanmu, Mimi?', 'Hi Mimi,', 'Sapaan + nama + koma.', ['Dear Madam,', 'Untuk surat resmi kepada orang yang tidak dikenal.'], ['Mimi, listen', 'Bukan salam pembuka surat. Pakai Hi / Dear + nama.']),
    DR('Which greeting is right for your grandma?', 'Salam pembuka mana yang tepat untuk nenekmu?', 'Dear Grandma,', 'Dear + sapaan keluarga + koma.', ['To whom it may concern,', 'Untuk instansi, bukan untuk keluarga.'], ['Dear,', 'Nama atau sapaan penerima belum disebut.']),
  ],
  opening: [
    DR('Which sentence is a friendly opening?', 'Kalimat mana yang merupakan pembuka yang ramah?', "How are you? I hope you're well.", 'Menanyakan kabar adalah pembuka khas surat pribadi.', ['Best wishes from your old friend,', 'Ini salam penutup, bukan pembuka.'], ['Write back soon and take care!', 'Ini kalimat penutup (closing).']),
    DR('Your friend wrote to you last week. How can you start your reply?', 'Temanmu menyuratimu minggu lalu. Bagaimana membuka balasanmu?', 'Thanks for your letter! It made me smile.', 'Menanggapi surat sebelumnya adalah pembuka yang baik.', ['I am writing to inform you of the following.', 'Terlalu formal untuk teman.'], ["That's all for now. Bye!", 'Ini kalimat penutup.']),
  ],
  purpose: [
    DR('You want to thank Bo for the cake. Which sentence is correct?', 'Kamu ingin berterima kasih kepada Bo. Kalimat mana yang benar?', 'Thank you so much for baking the cake!', 'thank you for + noun / verb-ing.', ['Thank you so much for bake the cake!', 'Setelah "for" pakai verb-ing: baking.'], ['Congratulations on baking the cake!', 'Ini memberi selamat, bukan berterima kasih.']),
    DR('Your friend is ill. Which sentence shows sympathy?', 'Temanmu sakit. Kalimat mana yang menunjukkan simpati?', "I'm so sorry to hear you're ill.", 'I\'m so sorry to hear… = ungkapan simpati.', ["I'm so sorry I forgot your birthday.", 'Ini meminta maaf.'], ["I'm so happy to hear you're ill.", 'Tidak cocok untuk kabar buruk.']),
    DR('Which sentence INVITES a friend?', 'Kalimat mana yang MENGUNDANG teman?', 'Would you like to come to my house?', 'Would you like to…? = ungkapan mengundang.', ["I'd love to come to your house!", 'Ini menerima undangan.'], ["I'm afraid I can't come to your house.", 'Ini menolak undangan.']),
  ],
  topic: [
    DR('Task: "Say sorry because you broke Tomo\'s robot." Which sentence stays on the topic?', 'Kalimat mana yang sesuai dengan tugas?', 'I dropped your robot when I was cleaning.', 'Menjelaskan apa yang terjadi pada robot Tomo.', ['The weather on the island is lovely today.', 'Tidak ada hubungannya dengan robot.'], ['My robot is much better than yours!', 'Tidak menjelaskan kesalahanmu.']),
    DR('Task: "Thank Grandma for a present." Which detail is best to add?', 'Detail mana yang paling tepat ditambahkan?', 'I wear the red scarf to school every day.', 'Menyebut hadiahnya dan cara memakainya.', ['My school has three hundred students.', 'Tidak ada hubungannya dengan hadiah.'], ['I have a maths test on Tuesday morning.', 'Tidak ada hubungannya dengan hadiah.']),
  ],
  closing: [
    DR('Which sentence is a good closing line?', 'Kalimat mana yang cocok sebagai penutup?', "Write back soon! I can't wait to hear from you.", 'Mengajak penerima membalas = closing line.', ['How are you? I hope everything is fine.', 'Ini kalimat pembuka (opening).'], ['Dear Kiki, thank you for the nice card.', 'Ini salam pembuka dan pembuka surat.']),
    DR('Put this in the right place: "See you on Saturday!"', 'Di mana kalimat ini ditulis?', 'After the body, before "Love,"', 'Closing line: setelah isi, sebelum salam penutup.', ['Before "Dear Kiki,"', 'Surat dibuka dengan salam pembuka.'], ['After your name, at the very end', 'Setelah nama hanya boleh ada P.S.']),
  ],
  signoff: [
    DR('How should a letter to a friend end?', 'Bagaimana surat untuk teman diakhiri?', 'Love,\nSinta', 'Salam penutup informal + koma, lalu nama di baris berikutnya.', ['Yours faithfully,\nSinta', 'Penutup surat resmi.'], ['Sinta\nLove,', 'Urutannya terbalik: salam penutup dulu, baru nama.']),
    DR('Which sign-off is right for a friend?', 'Salam penutup mana yang tepat untuk teman?', 'Best wishes,', 'Hangat dan informal.', ['Respectfully yours,', 'Sangat formal.'], ['Dear friend,', 'Ini salam pembuka.']),
  ],
  tone: [
    DR('Which sentence sounds friendly and informal?', 'Kalimat mana yang terdengar akrab?', "I can't wait to see you!", 'Memakai kontraksi (can\'t) dan tanda seru.', ['I look forward to your prompt response.', 'Nada surat bisnis.'], ['It is hoped that you will be present.', 'Kalimat pasif yang sangat kaku.']),
    DR('Make it friendlier: "I am not able to attend."', 'Buat kalimat ini lebih akrab.', "I'm sorry, I can't come.", 'Kontraksi + kata sehari-hari (come).', ['I am unable to be in attendance.', 'Malah lebih formal.'], ['Please be advised that I will be absent.', 'Bahasa kantor.']),
  ],
  mech: [
    DR('Which sentence has correct capital letters?', 'Kalimat mana yang huruf kapitalnya benar?', 'My cousin and I live in Bandung.', '"I" dan nama kota selalu huruf kapital.', ['My cousin and i live in Bandung.', 'Kata ganti "I" harus kapital.'], ['my cousin and I live in bandung.', 'Awal kalimat dan nama kota harus kapital.']),
    DR('Which one is punctuated correctly?', 'Mana yang tanda bacanya benar?', 'How are you? I hope you are fine.', 'Pertanyaan diakhiri "?", kalimat baru diawali huruf kapital.', ['How are you, i hope you are fine', 'Tanpa tanda tanya dan titik; "i" kecil.'], ['How are you. I hope you are fine?', 'Tanda tanya dan titiknya tertukar.']),
  ],
  length: [
    DR('Your letter is too short. What should you add?', 'Suratmu terlalu pendek. Apa yang sebaiknya ditambah?', 'One detail: who, when, where or why', 'Detail membuat isi surat lebih lengkap.', ['The same sentence, but three times', 'Mengulang kalimat tidak menambah isi.'], ['More greetings after the first one', 'Cukup satu salam pembuka.']),
    DR('A postcard has little space. Which version is best?', 'Kartu pos itu sempit. Versi mana yang terbaik?', "Bali is great! Today I tried surfing.", 'Singkat, jelas, tetap ada kabarnya.', ['I am writing this postcard to you because I want to tell you that I am in Bali and it is great here in Bali.', 'Terlalu panjang dan berulang.'], ['Bali.', 'Terlalu singkat, tidak ada kabarnya.']),
  ],
};

/* ---------- XP ranks & badges ---------- */
const RANKS = [
  [0, 'Trainee Carrier', '🐣'], [150, 'Mail Runner', '👟'], [400, 'Postcard Pro', '📮'], [750, 'Letter Whisperer', '💌'],
  [1200, 'Stamp Master', '🏷️'], [1800, 'Island Postmaster', '🏤'], [2600, 'Legend of Lumi', '🌈'],
];
const BADGES = {
  first: { icon: '📬', name: 'First Delivery', d: 'Finish your first day on Lumi Island.' },
  spring: { icon: '🌸', name: 'Spring Carrier', d: 'Pass every Spring day.' },
  summer: { icon: '☀️', name: 'Summer Carrier', d: 'Pass every Summer day.' },
  autumn: { icon: '🍂', name: 'Autumn Carrier', d: 'Pass every Autumn day.' },
  winter: { icon: '❄️', name: 'Winter Carrier', d: 'Pass every Winter day.' },
  eagle: { icon: '🔍', name: 'Eagle Eye', d: 'Finish an inspection shift with no mistakes.' },
  doctor: { icon: '🩹', name: 'Letter Doctor', d: 'Mend a whole letter without a single wrong tap or fix.' },
  ears: { icon: '🎧', name: 'Good Listener', d: 'Answer every voice-mail question right without the transcript.' },
  writer: { icon: '✍️', name: 'Heartfelt Writer', d: 'Send a reply that passes every check.' },
  stars: { icon: '⭐', name: 'Star Carrier', d: 'Get 3 stars on 5 different days.' },
  rush: { icon: '⚡', name: 'Sorting Champ', d: 'Score 25 in Sorting Rush.' },
  words: { icon: '📚', name: 'Word Collector', d: 'Collect 25 words in your Word Bank.' },
  album: { icon: '🏷️', name: 'Philatelist', d: 'Collect 12 stamps for your album.' },
  cozy: { icon: '🏡', name: 'Cozy Home', d: 'Put 5 decorations in your post office.' },
  friend: { icon: '💞', name: 'Best Friends', d: 'Reach 5 hearts with a villager.' },
  mender: { icon: '🌱', name: 'Mistake Master', d: 'Master 10 mistakes in Practice my mistakes.' },
  streak: { icon: '🔥', name: 'On Fire', d: 'Answer 10 questions right in a row in one day.' },
  navigator: { icon: '🗺️', name: 'Island Navigator', d: 'Deliver 6 smudged letters on the first try.' },
};

/* ---------- shop: stamps & decorations ---------- */
const SHOP_STAMPS = [
  { id: 'st-rafflesia', e: '🌺', name: 'Rafflesia', cost: 20 }, { id: 'st-komodo', e: '🦎', name: 'Komodo', cost: 25 },
  { id: 'st-batik', e: '🎨', name: 'Batik Pattern', cost: 25 }, { id: 'st-wayang', e: '🎭', name: 'Shadow Puppet', cost: 30 },
  { id: 'st-angklung', e: '🎋', name: 'Angklung', cost: 30 }, { id: 'st-durian', e: '🍈', name: 'Durian', cost: 35 },
  { id: 'st-volcano', e: '🌋', name: 'Volcano', cost: 35 }, { id: 'st-turtle', e: '🐢', name: 'Sea Turtle', cost: 40 },
  { id: 'st-orangutan', e: '🦧', name: 'Orangutan', cost: 45 }, { id: 'st-coffee', e: '☕', name: 'Kopi Tubruk', cost: 45 },
  { id: 'st-rocket', e: '🚀', name: 'Space Mail', cost: 60 }, { id: 'st-rainbow', e: '🌈', name: 'Rainbow (rare)', cost: 80 },
];
const DECOR = [
  { id: 'd-plant', e: '🪴', name: 'Potted plant', slot: 'floor1', cost: 30 }, { id: 'd-lamp', e: '🛋️', name: 'Cozy sofa', slot: 'floor2', cost: 70 },
  { id: 'd-clock', e: '🕰️', name: 'Old clock', slot: 'wall1', cost: 40 }, { id: 'd-frame', e: '🖼️', name: 'Island painting', slot: 'wall2', cost: 45 },
  { id: 'd-radio', e: '📻', name: 'Lo-fi radio', slot: 'desk', cost: 50 }, { id: 'd-books', e: '📚', name: 'Book stack', slot: 'shelf', cost: 35 },
  { id: 'd-cat', e: '🐈', name: 'Office cat', slot: 'rug', cost: 90 }, { id: 'd-lights', e: '🏮', name: 'Paper lantern', slot: 'ceiling', cost: 55 },
  { id: 'd-fish', e: '🐠', name: 'Fish tank', slot: 'corner', cost: 80 }, { id: 'd-cactus', e: '🌵', name: 'Window cactus', slot: 'window', cost: 25 },
];

/* ---------- Sorting Rush ---------- */
const BINS = {
  thank: { icon: '🙏', name: 'Thank-you', id: 'ucapan terima kasih', at: 0 }, invite: { icon: '💌', name: 'Invitation', id: 'undangan', at: 0 }, apology: { icon: '😔', name: 'Apology', id: 'permintaan maaf', at: 0 },
  congrats: { icon: '🎉', name: 'Congrats', id: 'ucapan selamat', at: 6 }, sympathy: { icon: '💐', name: 'Sympathy', id: 'simpati (sakit / musibah)', at: 12 }, greeting: { icon: '🎊', name: 'Holiday', id: 'ucapan hari raya', at: 18 },
  farewell: { icon: '👋', name: 'Farewell', id: 'perpisahan', at: 24 }, formal: { icon: '🎩', name: 'Formal → Return', id: 'resmi (formal), bukan surat pribadi', at: 30 },
};
const RUSH_CARDS = [
  ['Thanks a million for the batik shirt, Grandma! It fits perfectly.', 'thank'], ['Thank you for helping me move my desk last Sunday!', 'thank'],
  ['I really appreciate the cookies you sent. They were gone in five minutes!', 'thank'], ['Thanks so much for lending me your bike for the trip.', 'thank'],
  ['You saved my day! Thank you for fixing my laptop.', 'thank'], ['Thanks for the birthday playlist — I listen to it every morning!', 'thank'],
  ['Would you like to come to my sweet seventeen party on Saturday?', 'invite'], ["We're having a barbecue at the beach. Do you want to join us?", 'invite'],
  ["Can you come to our band's first concert next Friday at 7?", 'invite'], ["You're invited to my sister's wedding! Please bring your family.", 'invite'],
  ['Are you free on Sunday? Come over and watch the match with us!', 'invite'], ['Join us for buka bersama at my house this Thursday!', 'invite'],
  ["I'm so sorry I forgot your birthday. Please forgive me!", 'apology'], ["Sorry I broke your umbrella. I'll buy you a new one tomorrow.", 'apology'],
  ["I'm really sorry I was rude yesterday. I was just tired.", 'apology'], ["Sorry I couldn't come to your recital. I'll be there next time!", 'apology'],
  ['I apologise for losing your charger. My bad!', 'apology'], ["I'm sorry I didn't reply sooner — my phone was broken.", 'apology'],
  ['Congratulations on passing your driving test!', 'congrats'], ["Well done on winning the debate! I'm so proud of you.", 'congrats'],
  ['Congrats on getting into the national team! You deserve it.', 'congrats'], ['Great job on your science project — first place!', 'congrats'],
  ["Congratulations on your new baby brother! He's so cute.", 'congrats'], ['You did it! Congratulations on your scholarship!', 'congrats'],
  ["I'm so sorry to hear you're in hospital. Get well soon!", 'sympathy'], ['Thinking of you. I hope your leg heals quickly.', 'sympathy'],
  ['Get well soon! Drink lots of water and rest well.', 'sympathy'], ["I was so sorry to hear about the flood. We're here for you.", 'sympathy'],
  ["Feel better soon! Class isn't the same without you.", 'sympathy'], ['Sending you a big hug. I hope you recover quickly.', 'sympathy'],
  ['Eid Mubarak! Mohon maaf lahir dan batin.', 'greeting'], ['Merry Christmas and a happy New Year to you and your family!', 'greeting'],
  ['Happy Chinese New Year! Wishing you lots of luck.', 'greeting'], ["Season's greetings from all of us at Honey Bun Bakery!", 'greeting'],
  ['Happy Lebaran! Save some ketupat for me!', 'greeting'], ['Wishing you a peaceful and happy holiday!', 'greeting'],
  ["I'll miss you so much! Good luck in Osaka.", 'farewell'], ['Have a safe trip, and keep in touch!', 'farewell'],
  ["Goodbye, Lumi Island! I'll never forget you all.", 'farewell'], ['Good luck at your new school. Please write to me!', 'farewell'],
  ["It's my last week here. I'll really miss our badminton games.", 'farewell'], ['Bon voyage! Send me photos from Australia.', 'farewell'],
  ['Dear Sir or Madam, I am writing to apply for the position of cashier.', 'formal'], ['To whom it may concern: please find attached my complaint.', 'formal'],
  ['Dear Sir, I wish to request a refund for the broken kettle. Yours faithfully.', 'formal'], ['Please be informed that the office will be closed on Monday.', 'formal'],
  ['Dear Madam, I hereby confirm my booking. Yours sincerely, B. Santoso.', 'formal'], ['Kindly send the invoice to our finance department.', 'formal'],
  ["Thank you for watching my cat while we were in Bogor!", 'thank'],
  ["Thanks a lot for the notes. I understand the lesson now!", 'thank'],
  ["The scarf you knitted is so warm. Thank you, Aunt Rina!", 'thank'],
  ["We're going camping next weekend. Would you like to come with us?", 'invite'],
  ["Do you want to watch a film at my place on Friday night?", 'invite'],
  ["Please come to our farewell concert on 12 June. Let me know by Monday!", 'invite'],
  ["I feel terrible about last night. Sorry I shouted at you.", 'apology'],
  ["Sorry I'm late with your book. Can I make it up to you with ice cream?", 'apology'],
  ["Please forgive me for telling Dodi your secret.", 'apology'],
  ["Wow, first place in the chess cup! Well done, champ!", 'congrats'],
  ["Congratulations on your new job! We're all so proud of you.", 'congrats'],
  ["You passed the exam! I knew you could do it. Congrats!", 'congrats'],
  ["I'm sorry to hear that your grandfather passed away. We're thinking of you.", 'sympathy'],
  ["I heard you broke your arm. I hope you feel better soon!", 'sympathy'],
  ["Stay strong. Tell me if there's anything I can do to help.", 'sympathy'],
  ["Happy New Year! May all your dreams come true.", 'greeting'],
  ["Happy Eid to your whole family! See you at Grandma's house.", 'greeting'],
  ["Merry Christmas! We hope you have a peaceful day.", 'greeting'],
  ["We're moving to Medan tomorrow. Let's keep in touch!", 'farewell'],
  ["Goodbye for now! Have a safe flight to Japan.", 'farewell'],
  ["Saying goodbye is hard. I'll miss our walks to school.", 'farewell'],
  ["Dear Sir or Madam, I would like to enquire about your English course.", 'formal'],
  ["We regret to inform you that your order has been delayed.", 'formal'],
  ["Dear Mr Hartono, please find attached the report for March. Yours sincerely.", 'formal'],
];

/* ---------- glossary ---------- */
const GLOSSARY = {
  'personal letter': { d: 'A friendly letter to someone you know, like a friend or relative.', id: 'surat pribadi', ex: 'I wrote a personal letter to my grandma.' },
  greeting: { d: 'The words at the start of a letter, e.g. "Dear Rina,".', id: 'salam pembuka', ex: 'Start with a greeting like "Hi Tom,".' },
  salutation: { d: 'Another word for the greeting of a letter.', id: 'salam pembuka', ex: '"Dear Mum," is a warm salutation.' },
  'complimentary close': { d: 'The polite word(s) before your name, e.g. "Love," or "Best wishes,".', id: 'salam penutup', ex: '"Cheers," is a friendly complimentary close.' },
  signature: { d: 'Your name written at the end of a letter.', id: 'tanda tangan / nama', ex: 'Don\'t forget your signature!' },
  postscript: { d: 'An extra note after the signature, starting with P.S.', id: 'catatan tambahan (P.S.)', ex: 'P.S. I miss your cooking!' },
  'pen pal': { d: 'A friend, often in another country, you write letters or emails to.', id: 'sahabat pena', ex: 'My pen pal lives in Australia.' },
  invitation: { d: 'A letter or message asking someone to come to an event.', id: 'undangan', ex: 'Thanks for the invitation to your party!' },
  rsvp: { d: 'A request to reply and say if you will come to an event.', id: 'mohon balasan (datang/tidak)', ex: 'Please RSVP by Friday.' },
  postcard: { d: 'A card with a picture on one side, sent without an envelope.', id: 'kartu pos', ex: 'She sent me a postcard from Bali.' },
  envelope: { d: 'The paper cover you put a letter in.', id: 'amplop', ex: 'Write the address on the envelope.' },
  recipient: { d: 'The person who receives a letter.', id: 'penerima', ex: 'Who is the recipient of this letter?' },
  contraction: { d: "A short form like I'm, don't or can't.", id: 'bentuk singkat (kontraksi)', ex: "\"I'm\" is a contraction of \"I am\"." },
  informal: { d: 'Relaxed and friendly, used with people you know well.', id: 'tidak resmi / santai', ex: 'Use informal language with friends.' },
  formal: { d: 'Serious and official, used with strangers or institutions.', id: 'resmi', ex: '"Yours faithfully" is formal.' },
};

/* ---------- handbook (Bahasa Indonesia) ---------- */
const EXAMPLE_LETTER = {
  form: 'letter',
  parts: [
    { p: 'address', t: 'Carrot Cottage\nLumi Island' },
    { p: 'date', t: '5 May 2026' },
    { p: 'greeting', t: 'Dear Dinda,' },
    { p: 'opening', t: "How are you? Thanks for your lovely postcard from Bali — it's on my wall now!" },
    { p: 'body', t: "I've got some exciting news. Last week I was chosen as the new OSIS secretary! I was so nervous during the speech, but my friends cheered for me the whole time." },
    { p: 'body', t: "Are you free during the school holidays? Would you like to come and stay with us? We can go snorkelling and eat Nenek Lili's kue lapis every day." },
    { p: 'closing', t: "Write back soon and tell me about your holiday!" },
    { p: 'close', t: 'Lots of love,' },
    { p: 'sign', t: 'Kiki' },
    { p: 'ps', t: "P.S. Don't forget my souvenir!" },
  ],
};
const HANDBOOK = [
  { id: 'function', icon: '💌', title: 'Apa itu personal letter?', html: `
    <p><b>Personal letter</b> (surat pribadi) adalah surat, email, kartu pos, atau kartu ucapan yang ditulis untuk orang yang kita kenal: teman, keluarga, guru, atau sahabat pena (<i>pen pal</i>).</p>
    <h4>Social function (tujuan komunikatif)</h4>
    <p>Menjalin dan menjaga hubungan baik dengan cara:</p>
    <ul><li>📰 <b>berbagi kabar</b> (sharing news) — <i>Guess what? I've just joined the badminton team!</i></li>
    <li>💌 <b>mengundang</b> (inviting) — <i>Would you like to come to my party?</i></li>
    <li>🙏 <b>berterima kasih</b> (thanking) — <i>Thank you so much for the present!</i></li>
    <li>😔 <b>meminta maaf</b> (apologising) — <i>I'm really sorry I missed your recital.</i></li>
    <li>🎉 <b>memberi selamat</b> (congratulating) — <i>Congratulations on winning the olympiad!</i></li>
    <li>💐 <b>menunjukkan simpati</b> (sympathy) — <i>I'm so sorry to hear you're ill. Get well soon!</i></li>
    <li>❓ <b>menanyakan kabar</b> (asking about) — <i>How was your trip?</i></li>
    <li>👋 <b>berpamitan</b> (farewell) dan 🎊 <b>ucapan hari raya</b> (holiday greetings).</li></ul>` },
  { id: 'structure', icon: '🧩', title: 'Generic structure', html: `
    <table class="hb-t"><tr><th>Bagian</th><th>Isi</th><th>Contoh</th></tr>
    <tr><td>🏠📅 (Alamat &) tanggal</td><td>Kanan atas. Tanggal wajib di surat (letter); di email muncul otomatis.</td><td><i>5 May 2026</i></td></tr>
    <tr><td>👋 Greeting / salutation</td><td>Sapaan + nama + koma</td><td><i>Dear Rina, · Hi Tom,</i></td></tr>
    <tr><td>💬 Opening</td><td>Menanyakan kabar / menanggapi surat sebelumnya</td><td><i>How are you? Thanks for your last letter!</i></td></tr>
    <tr><td>📝 Body</td><td>Tujuan utama: kabar, undangan, terima kasih, maaf…</td><td><i>Guess what? I've just…</i></td></tr>
    <tr><td>🔚 Closing</td><td>Kalimat penutup</td><td><i>Write back soon! Can't wait to see you.</i></td></tr>
    <tr><td>💌 Complimentary close</td><td>Salam penutup informal + koma</td><td><i>Love, · Best wishes, · Take care, · Cheers,</i></td></tr>
    <tr><td>✍️ Signature</td><td>Nama pengirim</td><td><i>Kiki</i></td></tr>
    <tr><td>📎 P.S.</td><td>Tambahan setelah tanda tangan (opsional)</td><td><i>P.S. I miss you!</i></td></tr></table>
    <h4>Contoh surat berlabel</h4>{{EXAMPLE}}` },
  { id: 'language', icon: '🔤', title: 'Language features', html: `
    <ul><li>😊 <b>Bahasa informal & akrab</b> — <i>Guess what? · Hey! · Awesome!</i></li>
    <li>✂️ <b>Kontraksi</b> — <i>I'm, it's, can't, don't, I'll, we're</i> (lebih akrab daripada <i>I am, do not</i>).</li>
    <li>👤 <b>Kata ganti orang</b> — <i>I, you, we, my, your</i>: penulis berbicara langsung kepada pembaca.</li>
    <li>⏳ <b>Campuran tenses</b>:
      <br>• Simple Present — kebiasaan/fakta: <i>I live near the pier.</i>
      <br>• Simple Past — kejadian lampau: <i>Yesterday we <b>climbed</b> Borobudur.</i>
      <br>• Present Perfect — kabar baru: <i>I<b>'ve just</b> opened a café!</i>
      <br>• Present Continuous / going to / will — rencana: <i>We're <b>going</b> snorkelling tomorrow. I'<b>ll</b> call you.</i></li>
    <li>❤️ <b>Ungkapan perasaan</b> — <i>I'm so happy/proud/sorry · I miss you · I can't wait!</i></li>
    <li>❗ <b>Tanda seru & pertanyaan</b> untuk nada hidup — <i>Guess what? · It was amazing!</i></li></ul>
    <h4>Grammar yang sering salah</h4>
    <ul><li>Subjek <b>I/you/we/they</b> + verb dasar: <i>I <b>go</b></i> (bukan <i>I goes</i>).</li>
    <li>Setelah <b>did/didn't, can, must, will</b> → verb dasar: <i>I didn't <b>see</b>, you must <b>drink</b></i>.</li>
    <li>Present perfect = have/has + V3: <i>I have <b>drawn</b></i> (bukan <i>have drew</i>).</li></ul>` },
  { id: 'expressions', icon: '💬', title: 'Ungkapan per tujuan', html: `
    <table class="hb-t"><tr><th>Tujuan</th><th>Ungkapan</th></tr>
    <tr><td>🙏 Thanking</td><td><i>Thank you so much for… · Thanks a lot/a million for… · I really appreciate…</i></td></tr>
    <tr><td>😔 Apologising</td><td><i>I'm really sorry (that/for)… · Please forgive me. · I'll make it up to you.</i></td></tr>
    <tr><td>🎉 Congratulating</td><td><i>Congratulations on… · Well done! · I'm so proud of you. · You deserve it!</i></td></tr>
    <tr><td>💌 Inviting</td><td><i>Would you like to come to…? · Do you want to join us? · Can you come…? · Let me know by…</i></td></tr>
    <tr><td>👍 Accepting</td><td><i>I'd love to come! · Count me in! · I'll be there.</i></td></tr>
    <tr><td>🙅 Declining</td><td><i>Thanks for inviting me, but I'm afraid I can't come because… · Maybe next time!</i></td></tr>
    <tr><td>💐 Sympathy</td><td><i>I'm so sorry to hear that… · Get well soon! · Thinking of you. · Stay strong.</i></td></tr>
    <tr><td>🎊 Holiday</td><td><i>Eid Mubarak! · Merry Christmas! · Happy New Year! · Wishing you and your family…</i></td></tr>
    <tr><td>👋 Farewell</td><td><i>I'll really miss you. · Good luck in… · Please keep in touch! · Have a safe trip!</i></td></tr>
    <tr><td>📰 News</td><td><i>Guess what? · I've got some exciting news! · Last weekend I…</i></td></tr></table>
    <p>💡 Saat <b>menolak undangan</b>, tetap ucapkan terima kasih dan beri alasan singkat. Saat <b>menulis kartu simpati</b>, beri semangat — jangan menakut-nakuti.</p>` },
  { id: 'forms', icon: '📨', title: 'Letter, email, postcard, card', html: `
    <ul><li>✉️ <b>Letter</b> — lengkap: (alamat), tanggal, greeting … signature. Dikirim dalam amplop.</li>
    <li>📧 <b>Email</b> — ada <i>To</i> dan <i>Subject</i> (judul singkat). Tanggal otomatis, jadi tidak perlu ditulis.</li>
    <li>🏞️ <b>Postcard</b> — ruang sempit! Pesan singkat di kiri, alamat penerima di kanan. Sering dibuka dengan <i>Greetings from…!</i></li>
    <li>🎴 <b>Card</b> (kartu ucapan) — ulang tahun, hari raya, selamat, simpati. Pendek dan hangat.</li>
    <li>🗒️ <b>Note</b> — pesan singkat, mis. ditempel di pintu atau dititipkan.</li></ul>` },
  { id: 'formal', icon: '🎩', title: 'Personal vs formal letter', html: `
    <table class="hb-t"><tr><th></th><th>Personal (pribadi)</th><th>Formal (resmi)</th></tr>
    <tr><td>Untuk</td><td>teman, keluarga, sahabat pena</td><td>perusahaan, sekolah, instansi, orang tak dikenal</td></tr>
    <tr><td>Greeting</td><td><i>Dear Rina, · Hi Tom, · Hey Pip,</i></td><td><i>Dear Sir/Madam, · To whom it may concern,</i></td></tr>
    <tr><td>Bahasa</td><td>santai, kontraksi, perasaan, tanda seru</td><td>baku, tanpa kontraksi: <i>I am writing to inform you…</i></td></tr>
    <tr><td>Complimentary close</td><td><i>Love, · Best wishes, · Cheers, · Take care,</i></td><td><i>Yours faithfully, · Yours sincerely,</i></td></tr></table>
    <p>⚠️ Di game ini, <b>Dear Sir/Madam</b> dan <b>Yours faithfully</b> di surat untuk teman adalah <b>kesalahan</b> — surat harus dikembalikan (RETURN)!</p>` },
  { id: 'tips', icon: '✅', title: 'Tips menulis (Write Back)', html: `
    <p>Pemeriksa otomatis di game mengecek 9 hal:</p>
    <ol><li>👋 <b>Greeting</b> dengan nama + koma: <i>Hi Mimi,</i></li>
    <li>💬 <b>Opening</b> ramah: <i>How are you? / I hope you're well.</i></li>
    <li>🎯 <b>Ungkapan tujuan</b> sesuai tugas (thank you for / I'm sorry / congratulations / would you like to come…)</li>
    <li>🗒️ <b>Topik</b>: sebut detail dari tugas.</li>
    <li>🔚 <b>Closing line</b>: <i>Write back soon! / Can't wait to see you!</i></li>
    <li>💌 <b>Sign-off</b>: salam penutup di satu baris, nama di baris berikutnya.</li>
    <li>😊 <b>Nada informal</b>: pakai kontraksi, hindari bahasa resmi.</li>
    <li>🔤 <b>Huruf kapital & tanda baca</b>: "I" kapital, awal kalimat kapital, akhiri dengan . ! ?</li>
    <li>📏 <b>Panjang</b> sesuai ruang (kartu pos lebih pendek!).</li></ol>
    <p>💡 Tekan <b>Enter</b> untuk pindah baris: greeting, isi, closing, salam penutup, dan nama masing-masing sebaiknya di baris sendiri.</p>` },
];
