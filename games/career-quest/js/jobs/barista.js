'use strict';
/* Job 1 · Tier 1 · named contact (Dear Ms. … → Yours sincerely) */
JOBS.push({
  id: 'barista',
  tier: 1,
  title: 'Part-time Barista',
  company: 'Kopi Senja',
  logo: '☕',
  color: '#8b5a2b',
  sector: 'Food & Beverage',
  type: 'part-time',
  blurb: 'A cosy café near the university needs a friendly weekend barista.',
  focus: 'Dear Ms. … / Yours sincerely · reading a short job ad',
  field: 'coffee making and customer service',
  named: true,
  contact: { honor: 'Ms.', first: 'Laras', last: 'Wibowo', title: 'Store Manager', g: 'f', look: { skin: 1, hair: 'bun', hairC: '#2a1a12', top: '#e9e1d3', outfit: 'apron', apron: '#6b4226', badge: true } },
  hr: { honor: 'Mr.', first: 'Dimas', last: 'Prakoso', g: 'm', look: { skin: 2, hair: 'short', hairC: '#151210', top: '#3b5d4a', outfit: 'shirt' } },
  address: ['Kopi Senja', 'Jl. Merpati No. 12', 'Kota Cendana 40115'],
  letterDate: '3 December 2026',
  room: { wall: '#ead7c0', floor: '#7a4e2d', decor: ['☕', '🥐', '🪴'] },
  ad: {
    source: 'the Cendana Daily on 1 December 2026',
    masthead: 'CENDANA DAILY · Classifieds · 1 Dec 2026',
    headline: 'Join our coffee crew!',
    intro: 'Kopi Senja is a busy café near Cendana University. We are looking for a cheerful team member.',
    lines: [
      { id: 'pos', sec: 'Position', t: '[[P/t|part-time]] Barista – weekend [[shift]]s (Sat & Sun, 8 a.m. – 4 p.m.)' },
      { id: 'resp1', sec: 'Responsibilities', t: 'Prepare coffee, tea and snacks; serve customers with a smile' },
      { id: 'resp2', sec: 'Responsibilities', t: 'Handle cash and QRIS payments; keep the café clean' },
      { id: 'req1', sec: 'Requirements', t: 'Min. 17 yrs old; SMA/SMK student or graduate' },
      { id: 'req2', sec: 'Requirements', t: 'Friendly, [[punctual]] and a good [[team player]]' },
      { id: 'req3', sec: 'Requirements', t: 'Exp. in food & beverage pref. (training given)' },
      { id: 'ben', sec: 'Benefits', t: 'Rp 25,000 per hour + free drink every shift' },
      { id: 'apply', sec: 'How to apply', t: 'Send your [[application letter]] and [[CV]] to Ms. Laras Wibowo, Store Manager, Kopi Senja, Jl. Merpati No. 12, Kota Cendana 40115' },
      { id: 'dl', sec: 'Deadline', t: 'Applications close on 18 December 2026' },
    ],
    questions: [
      { q: 'When is the [[deadline]] for applications?', tr: 'Kapan batas waktu pengiriman lamaran?', a: 'dl' },
      { q: 'Which line tells you how much you will be paid?', tr: 'Baris mana yang menyebutkan berapa bayarannya?', a: 'ben' },
      { q: 'Which line says [[experience]] is useful, but you can still apply without it?', tr: 'Baris mana yang menyatakan pengalaman berguna, tetapi kamu tetap boleh melamar tanpanya?', a: 'req3' },
      { q: 'Which line tells you who to send your application to?', tr: 'Baris mana yang memberi tahu kepada siapa lamaran dikirim?', a: 'apply' },
    ],
    abbr: [['P/t', 'part-time'], ['Min.', 'minimum'], ['yrs', 'years'], ['Exp.', 'experience'], ['pref.', 'preferred']],
  },
  cv: {
    exp: { e_cafe: 2, e_shop: 1, e_event: 1 },
    skills: { s_service: 2, s_cash: 2, s_english: 1 },
  },
  letter: {
    body: [
      { t: 'During my time as weekend crew at Warung Kopi Pak Darto, I made drinks for up to 80 customers a day and handled cash payments accurately.', ok: true, why: 'Pengalaman nyata yang sesuai iklan (membuat minuman, uang tunai).' },
      { t: 'I am friendly, punctual and available every weekend, which makes me suitable for a weekend shift.', ok: true, why: 'Menjawab persyaratan di iklan: friendly, punctual, weekend.' },
      { t: 'I don\'t know much about coffee, but I really like drinking it.', ok: false, why: 'Menonjolkan kekurangan + memakai singkatan (don\'t).' },
      { t: 'I\'m gonna be the best barista ever, trust me!', ok: false, why: '"I\'m gonna", "trust me" dan tanda seru = informal.' },
    ],
    keywords: ['coffee', 'customer', 'customers', 'drink', 'drinks', 'barista', 'cash', 'friendly', 'weekend', 'weekends', 'service', 'team', 'punctual', 'café', 'cafe', 'serve', 'serving'],
    model: 'I believe I am suitable for this position because I have experience in serving customers and I am always friendly and punctual.',
  },
  call: {
    day: 'Thursday', date: '10 December', time: 'ten o\'clock in the morning', timeShort: '10 a.m.',
    place: 'our café on Jalan Merpati, number 12', bring: 'your ID card and a copy of your school report',
    quiz: {
      when: ['Thursday, 10 December', 'Tuesday, 10 December', 'Thursday, 12 December'],
      time: ['10.00 a.m.', '2.00 p.m.', '10.00 p.m.'],
      place: ['Kopi Senja café, Jl. Merpati No. 12', 'Cendana University, Room 12', 'Kopi Senja office, Jl. Merdeka No. 20'],
      bring: ['ID card + copy of school report', 'ID card + passport photo', 'CV + coffee machine certificate'],
    },
  },
  interview: {
    exp: 'serving customers and making coffee',
    whyUs: {
      q: 'Why do you want to work at Kopi Senja?',
      tr: 'Mengapa Anda ingin bekerja di Kopi Senja?',
      speak: true,
      options: [
        { t: 'I love the friendly atmosphere at Kopi Senja, and I want to learn more about coffee from an experienced team.', s: 2, why: 'Menyebut hal spesifik tentang tempat kerja + keinginan belajar.' },
        { t: 'Because I need a part-time job.', s: 1, why: 'Jujur, tetapi tidak menunjukkan minat pada Kopi Senja.' },
        { t: 'Because it is near my house, so I can wake up late.', s: 0, why: 'Memberi kesan malas.' },
      ],
    },
    situation: {
      q: 'What would you do if a customer said their coffee was too cold?',
      tr: 'Apa yang akan Anda lakukan jika pelanggan berkata kopinya terlalu dingin?',
      options: [
        { t: 'I would apologise politely, make a fresh hot coffee for them straight away and thank them for their patience.', s: 2, why: '"I would…" + minta maaf + solusi cepat. Pelanggan senang.' },
        { t: 'I would ask my manager to deal with it.', s: 1, why: 'Boleh, tetapi masalah kecil sebaiknya kamu selesaikan sendiri.' },
        { t: 'I would tell them that the coffee was hot when I made it.', s: 0, why: 'Membantah pelanggan = layanan yang buruk.' },
      ],
    },
    extra: [{
      q: 'Saturday mornings are very busy. How do you work under pressure?',
      tr: 'Sabtu pagi sangat ramai. Bagaimana Anda bekerja di bawah tekanan?',
      options: [
        { t: 'I stay calm, focus on one order at a time and communicate clearly with my team.', s: 2, why: 'Tenang + fokus + komunikasi dengan tim.' },
        { t: 'I usually panic, but I try my best.', s: 1, why: 'Jujur, tetapi tunjukkan cara kamu mengatasinya.' },
        { t: 'I just work slowly. Customers can wait.', s: 0, why: 'Tidak peduli pada pelanggan.' },
      ],
    }],
  },
  offer: {
    start: 'Saturday, 9 January 2027',
    pay: 'Your pay will be Rp 25,000 per hour.',
    perks: 'You will also receive a free drink every shift and a 30% staff discount.',
    replyBy: '23 December 2026',
  },
  vocab: {
    'barista': { d: 'a person who makes and serves coffee in a café', id: 'barista (peracik kopi)', ex: 'The barista made me a latte.' },
  },
});
