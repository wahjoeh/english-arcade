'use strict';
/* ============================================================
   DRAMA: detective rank & XP, combos, badges, the opening
   cutscene, the confrontation, the chase finale and Mochi the cat
   ============================================================ */

/* ---------- extra sounds ---------- */
Object.assign(Sound, {
  glass() {
    this.noise(0.5, 'highpass', 4000, 0.35, 0, 0.7, 0.002);
    this.noise(0.3, 'lowpass', 600, 0.3, 0, 0.8, 0.002);
    for (let i = 0; i < 10; i++) this.tone(2400 + Math.random() * 3200, 0.1 + Math.random() * 0.25, 'sine', 0.03, 0.03 + Math.random() * 0.5);
  },
  run(n = 6) { for (let i = 0; i < n; i++) this.noise(0.06, 'bandpass', 900 + (i % 2) * 300, Math.max(0.01, 0.1 - i * 0.012), i * 0.16, 2); },
  meow() { this.tone(650, 0.16, 'triangle', 0.05, 0, 1150); this.tone(1150, 0.38, 'triangle', 0.05, 0.15, 560); },
  purr() { for (let i = 0; i < 7; i++) this.noise(0.12, 'lowpass', 170, 0.09, i * 0.15, 1, 0.04); },
  heart() { this.tone(62, 0.15, 'sine', 0.22, 0, 40); this.tone(56, 0.18, 'sine', 0.15, 0.19, 38); },
  whoosh() { this.noise(0.35, 'bandpass', 1300, 0.14, 0, 0.8, 0.1); },
  crash() { this.noise(0.4, 'lowpass', 900, 0.32, 0, 0.8, 0.002); this.noise(0.2, 'highpass', 3500, 0.08, 0.02); this.tone(140, 0.2, 'square', 0.035); },
  gotcha() {
    this.noise(0.25, 'lowpass', 240, 0.7, 0, 0.8, 0.002);
    this.tone(98, 0.35, 'sawtooth', 0.09);
    [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.22, 'square', 0.045, 0.06 + i * 0.05));
  },
  fanfare() { [67, 71, 74, 79, 74, 79, 83].forEach((m, i) => this.tone(mtof(m), i === 6 ? 1 : 0.18, 'triangle', 0.08, i * 0.11)); },
  combo(n) { this.tone(620 * Math.pow(2, Math.min(n, 14) / 12), 0.1, 'square', 0.03); this.tone(1240 * Math.pow(2, Math.min(n, 14) / 12), 0.12, 'sine', 0.025, 0.05); },
  buzz() { this.tone(118, 0.09, 'sawtooth', 0.05); },
  siren(n = 3) { for (let i = 0; i < n; i++) { this.tone(680, 0.45, 'sawtooth', 0.026, i * 0.9, 1080); this.tone(1080, 0.45, 'sawtooth', 0.026, i * 0.9 + 0.45, 680); } },
  chime() { [1319, 1760, 2093].forEach((f, i) => this.tone(f, 0.5, 'sine', 0.05, i * 0.08)); },
});

/* ---------- ranks & badges ---------- */
if (typeof Save.data.xp !== 'number') Save.data.xp = 0;
if (!Save.data.badges) Save.data.badges = {};

const RANKS = [
  { xp: 0, name: 'Rookie', id: 'Detektif Pemula', icon: '\u{1F530}' },
  { xp: 200, name: 'Junior Detective', id: 'Detektif Muda', icon: '\u{1F50E}' },
  { xp: 500, name: 'Detective', id: 'Detektif', icon: '\u{1F575}' },
  { xp: 900, name: 'Inspector', id: 'Inspektur', icon: '\u{1F396}' },
  { xp: 1500, name: 'Senior Inspector', id: 'Inspektur Senior', icon: '\u{1F3C5}' },
  { xp: 2300, name: 'Chief Inspector', id: 'Kepala Inspektur', icon: '⭐' },
  { xp: 3300, name: 'Master Detective', id: 'Detektif Ulung', icon: '\u{1F451}' },
  { xp: 4600, name: 'Legend of Nusantara', id: 'Legenda Nusantara', icon: '\u{1F31F}' },
];
function rankOf(xp) { let k = 0; RANKS.forEach((r, i) => { if (xp >= r.xp) k = i; }); return k; }

const BADGES = [
  { id: 'first', icon: '\u{1F575}', name: 'First Case Closed', en: 'Solve your first case.', idn: 'Pecahkan kasus pertamamu.' },
  { id: 'flawless', icon: '⭐', name: 'Flawless', en: 'Get 3 stars in a case.', idn: 'Dapatkan 3 bintang dalam satu kasus.' },
  { id: 'fire', icon: '\u{1F525}', name: 'On Fire', en: 'Reach a 5x answer combo.', idn: 'Capai combo 5x jawaban benar berturut-turut.' },
  { id: 'unstoppable', icon: '⚡', name: 'Unstoppable', en: 'Reach a 10x answer combo.', idn: 'Capai combo 10x.' },
  { id: 'gotcha', icon: '⚖', name: 'Gotcha!', en: "Break a thief's story without a single wrong clue.", idn: 'Patahkan semua alasan pencuri tanpa salah memilih petunjuk.' },
  { id: 'pursuit', icon: '\u{1F3C3}', name: 'Hot Pursuit', en: 'Catch a fleeing thief before they reach the exit.', idn: 'Tangkap pencuri yang kabur sebelum mencapai pintu keluar.' },
  { id: 'sharp', icon: '\u{1F3AF}', name: 'Iron Grip', en: 'Handcuff the thief on your first tackle.', idn: 'Borgol pencuri pada terjangan pertama.' },
  { id: 'speed', icon: '⏱', name: 'Speed Detective', en: 'Solve a case with half of the time left.', idn: 'Pecahkan kasus dengan sisa waktu setengahnya.' },
  { id: 'grammar', icon: '\u{1F9E0}', name: 'Grammar Master', en: 'Solve a case with zero mistakes.', idn: 'Pecahkan kasus tanpa satu pun kesalahan.' },
  { id: 'scholar', icon: '\u{1F3DB}', name: 'Museum Scholar', en: 'Answer the questions on 4 plaques in one case.', idn: 'Jawab soal di 4 papan informasi dalam satu kasus.' },
  { id: 'cat', icon: '\u{1F408}', name: 'Cat Whisperer', en: 'Find Mochi, the museum cat.', idn: 'Temukan Mochi, kucing museum.' },
  { id: 'liar', icon: '\u{1F925}', name: 'Lie Detector', en: 'Mark the lying clue on the case board and solve the case.', idn: 'Tandai petunjuk bohong di papan kasus lalu pecahkan kasusnya.' },
  { id: 'g10', icon: '\u{1F393}', name: 'Kelas X Graduate', en: 'Solve every Kelas X case.', idn: 'Pecahkan semua kasus Kelas X.' },
  { id: 'g11', icon: '\u{1F396}', name: 'Kelas XI Graduate', en: 'Solve every Kelas XI case.', idn: 'Pecahkan semua kasus Kelas XI.' },
  { id: 'g12', icon: '\u{1F451}', name: 'Kelas XII Graduate', en: 'Solve every Kelas XII case.', idn: 'Pecahkan semua kasus Kelas XII.' },
  { id: 'legend', icon: '\u{1F31F}', name: 'Legend of Nusantara', en: 'Reach the highest detective rank.', idn: 'Capai pangkat detektif tertinggi.' },
];

/* ---------- confrontation lines ---------- */
const HAT_W = { cap: 'cap', beret: 'beret', fedora: 'fedora' };
const BAG_W = { backpack: 'backpack', briefcase: 'briefcase', camera: 'camera' };
/** A culprit's excuse about one attribute (only for clues that describe what the thief HAD). */
function excuseFor(c, grade) {
  if (!c || c.lie || c.confirm) return null;
  const v = c.value, g = grade;
  const pickG = (a, b, d) => (g === 10 ? a : g === 11 ? b : d);
  if (c.attr === 'coat' && c.type === 'is') return pickG(
    [`${cap(an(v))} coat? My coat isn't ${v}! It only looks ${v} under these lights.`, `Mantel ${idc(v)}? Mantelku bukan ${idc(v)}! Hanya terlihat ${idc(v)} di bawah lampu ini.`],
    [`This ${v} coat was lent to me after the blackout. I wasn't wearing it at 9:40!`, `Mantel ${idc(v)} ini dipinjamkan kepadaku setelah lampu padam. Aku tidak memakainya pukul 21.40!`],
    [`I had already taken my ${v} coat off before the lights went out. Nobody could have seen it!`, `Aku sudah melepas mantel ${idc(v)}-ku sebelum lampu padam. Tidak mungkin ada yang melihatnya!`]);
  if (c.attr === 'hat' && c.type === 'is' && v !== 'none') return pickG(
    [`A ${HAT_W[v]}? I never wear hats! This one isn't even mine.`, `${cap(HAT_ID[v])}? Aku tidak pernah memakai topi! Ini bahkan bukan milikku.`],
    [`My ${HAT_W[v]} was kept in the cloakroom all night. It was given back to me five minutes ago!`, `${cap(HAT_ID[v])}-ku disimpan di ruang penitipan sepanjang malam. Baru dikembalikan lima menit yang lalu!`],
    [`If I had been wearing ${HAT_EN[v]}, the cameras would have shown it. I wasn't!`, `Seandainya aku memakai ${HAT_ID[v]}, kamera pasti merekamnya. Aku tidak memakainya!`]);
  if (c.attr === 'hair' && c.type === 'is') {
    if (v === 'bald') return pickG(
      ["Bald? I wasn't bald at 9:40. I was wearing a wig!", 'Botak? Pukul 21.40 aku tidak botak. Aku memakai wig!'],
      ['My head was covered by a big wig all evening. Nobody could see it!', 'Kepalaku ditutupi wig besar sepanjang malam. Tidak ada yang bisa melihatnya!'],
      ["I had put on a wig before the gala started, so the thief can't have been me!", 'Aku sudah memakai wig sebelum gala dimulai, jadi pencurinya tidak mungkin aku!']);
    return pickG(
      [`My hair isn't ${v}! It's... it's just the light in here.`, `Rambutku bukan ${idc(v)}! Itu... itu cuma karena cahaya di sini.`],
      [`My ${v} hair was covered by a hood all evening. Nobody could see it!`, `Rambut ${idc(v)}-ku tertutup tudung sepanjang malam. Tidak ada yang bisa melihatnya!`],
      [`I had covered my hair with a hood, so nobody can have seen that it was ${v}!`, `Aku sudah menutupi rambutku dengan tudung, jadi tidak mungkin ada yang melihat warnanya ${idc(v)}!`]);
  }
  if (c.attr === 'glasses' && v === 'yes') return pickG(
    ["I didn't wear my glasses tonight. I only put them on five minutes ago!", 'Malam ini aku tidak memakai kacamata. Aku baru memakainya lima menit yang lalu!'],
    ['My glasses were left at home. These were given to me by another guest!', 'Kacamataku tertinggal di rumah. Ini diberikan oleh tamu lain!'],
    ["I had lost my glasses before the blackout, so I can't have been the person you saw!", 'Kacamataku sudah hilang sebelum lampu padam, jadi tidak mungkin aku orang yang kamu lihat!']);
  if (c.attr === 'bag' && c.type === 'is' && v !== 'none') return pickG(
    [`This ${BAG_W[v]} isn't mine! Someone gave it to me after the blackout.`, `${cap(BAG_ID[v])} ini bukan milikku! Seseorang memberikannya setelah lampu padam.`],
    [`I avoid carrying ${BAG_EN[v]} at parties. This one was handed to me later!`, `Aku menghindari membawa ${BAG_ID[v]} di pesta. Yang ini diberikan kepadaku belakangan!`],
    [`I had left my ${BAG_W[v]} in the car before the lights went out!`, `Aku sudah meninggalkan ${BAG_ID[v]}-ku di mobil sebelum lampu padam!`]);
  if (c.attr === 'neck' && c.type === 'is' && v !== 'none') return pickG(
    [`I wasn't wearing ${NECK_EN[v]} during the blackout. I put it on later!`, `Aku tidak memakai ${NECK_ID[v]} saat lampu padam. Aku memakainya belakangan!`],
    [`This ${v} was bought in the gift shop after the blackout!`, `${cap(NECK_ID[v])} ini dibeli di toko suvenir setelah lampu padam!`],
    [`I had put my ${v} in my pocket long before the lights went out!`, `Aku sudah menyimpan ${NECK_ID[v]}-ku di saku jauh sebelum lampu padam!`]);
  if (c.attr === 'shoes' && c.type === 'is') return pickG(
    [`I wasn't wearing ${SHOE_EN[v]} during the blackout. I changed my shoes later!`, `Aku tidak memakai ${SHOE_ID[v]} saat lampu padam. Aku mengganti sepatu belakangan!`],
    [`These ${SHOE_EN[v]} were bought this morning. I wasn't wearing them at 9:40!`, `${cap(SHOE_ID[v])} ini dibeli tadi pagi. Aku tidak memakainya pukul 21.40!`],
    [`I had changed my shoes before the blackout, so I can't have left those prints!`, `Aku sudah mengganti sepatu sebelum lampu padam, jadi tidak mungkin aku meninggalkan jejak itu!`]);
  if (c.attr === 'height' && c.type === 'is' && v !== 'medium') return pickG(
    v === 'tall' ? ["Tall? I'm not tall! I'm shorter than most people here!", 'Tinggi? Aku tidak tinggi! Aku lebih pendek daripada kebanyakan orang di sini!'] : ["Short? I'm not short! I'm taller than most people here!", 'Pendek? Aku tidak pendek! Aku lebih tinggi daripada kebanyakan orang di sini!'],
    ['I was sitting down all evening, so nobody could see how tall I am!', 'Aku duduk sepanjang malam, jadi tidak ada yang bisa melihat tinggi badanku!'],
    ['I had been sitting in the café for an hour, so nobody could have seen my height!', 'Aku sudah duduk di kafe selama satu jam, jadi tidak mungkin ada yang melihat tinggi badanku!']);
  return null;
}
const ATTR_ID = { gender: 'jenis kelamin', height: 'tinggi badan', hair: 'rambut', glasses: 'kacamata', hat: 'topi', coat: 'mantel', neck: 'dasi/syal', bag: 'barang bawaan', shoes: 'sepatu' };
const GENERIC_EXCUSE = ["You have no proof, Detective! Show me ONE clue that points to me!", 'Kamu tidak punya bukti, Detektif! Tunjukkan SATU petunjuk yang mengarah kepadaku!'];
const BUSTED = [
  ['W-what? That... that\'s impossible!', 'A-apa? Itu... itu tidak mungkin!'],
  ['Wait... I can explain...', 'Tunggu... aku bisa jelaskan...'],
  ['No! How did you find that?', 'Tidak! Bagaimana kamu menemukannya?'],
  ['That... is just a coincidence!', 'Itu... cuma kebetulan!'],
];
const RETORT = [
  ['Ha! That clue has nothing to do with what I said!', 'Ha! Petunjuk itu tidak ada hubungannya dengan ucapanku!'],
  ['That proves nothing, Detective!', 'Itu tidak membuktikan apa-apa, Detektif!'],
  ['Is that all you have? Try again!', 'Cuma itu yang kamu punya? Coba lagi!'],
];
function confessionLine(grade, item) {
  if (grade === 10) return [`All right! I took ${item}! I was planning to sell it tonight... but you will NEVER catch me!`, `Baiklah! Aku yang mengambil ${item}! Aku berencana menjualnya malam ini... tapi kamu TIDAK AKAN pernah menangkapku!`];
  if (grade === 11) return [`Fine! I took it! If I had more money, I wouldn't need to steal... but you can't catch me!`, 'Baiklah! Aku yang mengambilnya! Seandainya aku punya lebih banyak uang, aku tidak perlu mencuri... tapi kamu tidak bisa menangkapku!'];
  return [`Yes, I took it! If you hadn't found those clues, I would have escaped... and I still will!`, 'Ya, aku yang mengambilnya! Seandainya kamu tidak menemukan petunjuk itu, aku pasti sudah kabur... dan aku tetap akan kabur!'];
}
function selfLine(p, attr) {
  switch (attr) {
    case 'coat': return [`My coat is ${p.coat}.`, `Mantelku ${idc(p.coat)}.`];
    case 'hair': return p.hair === 'bald' ? ["I'm bald!", 'Aku botak!'] : [`My hair is ${p.hair}.`, `Rambutku ${idc(p.hair)}.`];
    case 'glasses': return p.glasses === 'yes' ? ['I wear glasses.', 'Aku berkacamata.'] : ["I don't wear glasses.", 'Aku tidak berkacamata.'];
    case 'hat': return p.hat === 'none' ? ["I'm not wearing a hat.", 'Aku tidak memakai topi.'] : [`I'm wearing ${HAT_EN[p.hat]}.`, `Aku memakai ${HAT_ID[p.hat]}.`];
    case 'bag': return p.bag === 'none' ? ["I'm not carrying anything.", 'Aku tidak membawa apa-apa.'] : [`I'm carrying ${BAG_EN[p.bag]}.`, `Aku membawa ${BAG_ID[p.bag]}.`];
    case 'neck': return p.neck === 'none' ? ['I have no tie and no scarf.', 'Aku tidak memakai dasi atau syal.'] : [`I'm wearing ${NECK_EN[p.neck]}.`, `Aku memakai ${NECK_ID[p.neck]}.`];
    case 'shoes': return [`I'm wearing ${SHOE_EN[p.shoes]}.`, `Aku memakai ${SHOE_ID[p.shoes]}.`];
    case 'height': return [`I'm ${p.height === 'medium' ? 'of medium height' : p.height}.`, `Tinggi badanku ${p.height === 'tall' ? 'tinggi' : p.height === 'short' ? 'pendek' : 'sedang'}.`];
    case 'gender': return [`I'm a ${p.gender === 'f' ? 'woman' : 'man'}!`, `Aku ${p.gender === 'f' ? 'perempuan' : 'laki-laki'}!`];
  }
  return ['Look at me!', 'Lihat aku!'];
}

/* ---------- path helpers for the chase ---------- */
const DIR4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
function walkTile(x, y) {
  if (x < 0 || y < 0 || x >= COLS || y >= ROWS) return false;
  if (solidTile(x, y)) return false;
  const cx = x * TILE + 16, cy = y * TILE + 16;
  for (const s of SOLIDS) if (cx > s.x - 4 && cx < s.x + s.w + 4 && cy > s.y - 4 && cy < s.y + s.h + 4) return false;
  return true;
}
function bfsFrom(sx, sy) {
  const prev = new Int32Array(COLS * ROWS).fill(-1), dist2 = new Int32Array(COLS * ROWS).fill(-1);
  const s = sy * COLS + sx; prev[s] = s; dist2[s] = 0;
  const q = [s]; let h = 0;
  while (h < q.length) {
    const cur = q[h++], cx = cur % COLS, cy = (cur / COLS) | 0;
    for (const [dx, dy] of DIR4) {
      const nx = cx + dx, ny = cy + dy;
      if (nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS) continue;
      const ni = ny * COLS + nx;
      if (prev[ni] !== -1 || !walkTile(nx, ny)) continue;
      prev[ni] = cur; dist2[ni] = dist2[cur] + 1; q.push(ni);
    }
  }
  return { prev, dist: dist2 };
}
function losClear(a, b) {
  const dx = b.x - a.x, dy = b.y - a.y, n = Math.ceil(Math.hypot(dx, dy) / 8);
  for (let k = 1; k <= n; k++) {
    const x = a.x + dx * k / n, y = a.y + dy * k / n - 4;
    if (!walkTile(Math.floor((x - 7) / TILE), Math.floor(y / TILE)) || !walkTile(Math.floor((x + 7) / TILE), Math.floor(y / TILE))) return false;
  }
  return true;
}

/* ---------- drawing helpers ---------- */
function drawCat(c, x, y, o) {
  c.save(); c.translate(x, y);
  if (o.dir === 'left') c.scale(-1, 1);
  const col = '#1d1c24', t = G.t;
  c.fillStyle = 'rgba(0,0,0,0.3)'; c.beginPath(); c.ellipse(0, 0, 9, 3, 0, 0, TAU); c.fill();
  c.fillStyle = col; c.strokeStyle = col; c.lineCap = 'round';
  if (o.moving) {
    const s = Math.sin(o.walk);
    c.lineWidth = 2.2;
    c.beginPath(); c.moveTo(-5, -4); c.lineTo(-5 + s * 3, 0); c.moveTo(5, -4); c.lineTo(5 - s * 3, 0); c.stroke();
    c.beginPath(); c.ellipse(0, -6, 8.5, 4.5, 0, 0, TAU); c.fill();
    c.lineWidth = 2.4; c.beginPath(); c.moveTo(-7, -7); c.quadraticCurveTo(-13, -12, -11, -17 + s * 2); c.stroke();
    c.beginPath(); c.arc(8, -10, 4.3, 0, TAU); c.fill();
    c.beginPath(); c.moveTo(5.5, -12.5); c.lineTo(6.5, -17); c.lineTo(9, -13.5); c.fill();
    c.beginPath(); c.moveTo(8.5, -13.5); c.lineTo(11, -17); c.lineTo(11.8, -12); c.fill();
    c.fillStyle = '#ffd84a'; c.fillRect(9.4, -11, 1.6, 1.4);
  } else {
    c.beginPath(); c.ellipse(0, -7, 6, 7, 0, 0, TAU); c.fill();
    const sw = Math.sin(t * 2.2) * 2;
    c.lineWidth = 2.4; c.beginPath(); c.moveTo(-4, -2); c.quadraticCurveTo(-11, -1, -9 + sw, -8); c.stroke();
    c.beginPath(); c.arc(1, -15, 4.6, 0, TAU); c.fill();
    c.beginPath(); c.moveTo(-3, -17); c.lineTo(-2.5, -22); c.lineTo(0.5, -18.5); c.fill();
    c.beginPath(); c.moveTo(1.5, -18.5); c.lineTo(4.5, -22); c.lineTo(5, -17); c.fill();
    const blink = Math.sin(t * 1.7 + x) > 0.96;
    c.fillStyle = '#ffd84a';
    if (!blink) { c.fillRect(-1.6, -16, 1.6, 1.8); c.fillRect(2.2, -16, 1.6, 1.8); }
    c.fillStyle = '#e8a0b0'; c.fillRect(0.5, -13.6, 1.2, 0.9);
  }
  c.restore();
}
function drawDrop(c, o) {
  c.save(); c.translate(o.x, o.y);
  const k = Math.min(1, o.t * 6);
  c.scale(k, k);
  if (o.type === 'sign') {
    c.rotate(0.5);
    c.fillStyle = '#f2c230'; c.fillRect(-9, -5, 18, 10);
    c.fillStyle = '#1b1b1b'; c.font = 'bold 4px Nunito, sans-serif'; c.textAlign = 'center'; c.fillText('WET FLOOR', 0, 1.5);
    c.strokeStyle = '#8a6a10'; c.lineWidth = 1; c.strokeRect(-9, -5, 18, 10);
  } else if (o.type === 'vase') {
    c.fillStyle = '#e8eef8'; c.strokeStyle = '#2f5aa8'; c.lineWidth = 1;
    for (let i = 0; i < 6; i++) { const a = i * 1.1 + o.x, r = 4 + (i % 3) * 3; c.beginPath(); c.moveTo(Math.cos(a) * r, Math.sin(a) * r * 0.6); c.lineTo(Math.cos(a) * r + 3, Math.sin(a) * r * 0.6 + 1); c.lineTo(Math.cos(a) * r + 1, Math.sin(a) * r * 0.6 + 3); c.closePath(); c.fill(); c.stroke(); }
  } else {
    const cols = ['#a33b3b', '#2f6a9a', '#3a7a3a', '#c09a2a'];
    for (let i = 0; i < 4; i++) { c.save(); c.rotate(-0.6 + i * 0.45); c.fillStyle = cols[i]; c.fillRect(-5 + i * 2, -3 + (i % 2) * 2, 9, 5); c.fillStyle = '#f2ead8'; c.fillRect(-5 + i * 2, 1 + (i % 2) * 2, 9, 1); c.restore(); }
  }
  c.restore();
}

/* ============================================================ */
const Drama = {
  achvQ: [], achvBusy: false, hbT: 0, trail: [],

  /* ---------- XP, combo, badges ---------- */
  xp(n, silent, noBanner) {
    if (!n) return;
    const before = rankOf(Save.data.xp);
    Save.data.xp += n; Save.save();
    if (G.cs) G.cs.xp = (G.cs.xp || 0) + n;
    if (!silent) this.pop(`+${n} XP`, 'xp');
    const after = rankOf(Save.data.xp);
    if (after > before) { if (!noBanner) this.rankBanner(after); if (after === RANKS.length - 1) this.badge('legend'); }
  },
  pop(text, cls) {
    const p = el('div', 'fx-pop ' + (cls || ''), text);
    p.style.left = (50 + (Math.random() * 16 - 8)) + '%';
    document.body.appendChild(p);
    setTimeout(() => p.remove(), 1500);
  },
  answer(ok, kind) {
    const cs = G.cs; if (!cs || G.state === 'over') return;
    if (ok) {
      cs.combo = (cs.combo || 0) + 1;
      cs.maxCombo = Math.max(cs.maxCombo || 0, cs.combo);
      let xp = { grammar: 10, decode: 10, evidence: 15, plaque: 5, showdown: 25, cuff: 20 }[kind] || 10;
      if (cs.combo >= 3) { xp += 5 * Math.min(cs.combo - 2, 4); UI.bonus(2); }
      this.xp(xp);
      if (cs.combo >= 2) Sound.combo(cs.combo);
      if (cs.combo === 5) this.badge('fire');
      if (cs.combo === 10) this.badge('unstoppable');
    } else {
      if ((cs.combo || 0) >= 3) this.pop(`\u{1F494} ${cs.combo}x combo lost`, 'bad');
      cs.combo = 0;
    }
    this.comboHud();
  },
  comboHud() {
    const h = $('hud-combo'); if (!h) return;
    const n = G.cs ? G.cs.combo || 0 : 0;
    h.classList.toggle('hidden', n < 2);
    h.classList.toggle('hot', n >= 5);
    h.innerHTML = `\u{1F525} <b>${n}x</b> <span class="lbl">COMBO</span>`;
    h.style.animation = 'none'; void h.offsetWidth; h.style.animation = '';
  },
  // quiet: the result screen shows the new badges itself
  badge(id, quiet) {
    const d = Save.data.badges; if (d[id]) return false;
    const b = BADGES.find((x) => x.id === id); if (!b) return false;
    d[id] = Date.now(); Save.save();
    if (G.cs) (G.cs.newBadges = G.cs.newBadges || []).push(id);
    if (!quiet) { this.achvQ.push(b); this.nextAchv(); }
    this.xp(50, true, quiet);
    return true;
  },
  clearCards() {
    this.achvQ = []; this.achvBusy = false;
    clearTimeout(this._achv1); clearTimeout(this._achv2);
    document.querySelectorAll('.achv, .rank-banner').forEach((x) => x.remove());
  },
  nextAchv() {
    if (this.achvBusy || !this.achvQ.length) return;
    this.achvBusy = true;
    const b = this.achvQ.shift();
    const a = el('div', 'achv', `<span class="ai">${ART.badge(b.id)}</span><div><small>BADGE UNLOCKED · +50 XP</small><b>${b.name}</b><i>${b.en}</i></div>`);
    a.setAttribute('role', 'status');
    document.body.appendChild(a);
    Sound.chime();
    this._achv1 = setTimeout(() => a.classList.add('out'), 2400);
    this._achv2 = setTimeout(() => { a.remove(); this.achvBusy = false; this.nextAchv(); }, 2900);
  },
  rankBanner(k) {
    // one card at a time, and it never blocks the game (a chase may be running)
    const R = RANKS[k];
    document.querySelectorAll('.rank-banner').forEach((x) => x.remove());
    const b = el('div', 'rank-banner', `<span class="rb-icon">${ART.rank(k)}</span><div><small>PROMOTED!</small><b>${R.name}</b><i>Kamu naik pangkat: ${R.id}</i></div>`);
    b.setAttribute('role', 'status');
    document.body.appendChild(b);
    Sound.fanfare();
    setTimeout(() => b.classList.add('out'), 3200);
    setTimeout(() => b.remove(), 3800);
  },
  rankHtml(big) {
    const xp = Save.data.xp, k = rankOf(xp), R = RANKS[k], N = RANKS[k + 1];
    const pct = N ? Math.round((xp - R.xp) / (N.xp - R.xp) * 100) : 100;
    return `<div class="rank${big ? ' big' : ''}"><span class="rk-icon">${ART.rank(k)}</span><div class="rk-body"><b>${R.name}</b><div class="xp-bar"><i style="width:${pct}%"></i></div><small>${xp} XP${N ? ` · ${N.xp - xp} XP to <b>${N.name}</b>` : ' · highest rank!'}</small></div></div>`;
  },
  titleCard() {
    const box = $('rank-card'); if (!box) return;
    const n = Object.keys(Save.data.badges).length;
    box.innerHTML = `${this.rankHtml()}<button class="btn small ghost" id="btn-badges">${ART.ic('medal')} Badges <b>${n}/${BADGES.length}</b></button>`;
    $('btn-badges').onclick = () => { Sound.click(); this.badgeBook(); };
  },
  badgeBook() {
    const d = Save.data.badges;
    UI.modal(`<h2>${ART.ic('medal')} Detective Badges</h2>${this.rankHtml(true)}<p class="muted">Collect badges by solving cases in style. Each badge gives <b>+50 XP</b>.${tr('Kumpulkan lencana dengan memecahkan kasus secara keren. Setiap lencana memberi +50 XP.')}</p><div class="badge-grid">${BADGES.map((b) => `<div class="bdg ${d[b.id] ? 'on' : ''}">${ART.badge(b.id, !d[b.id])}<b>${b.name}</b><small>${d[b.id] ? 'Unlocked · ' : 'Locked · '}${b.en}</small>${tr(b.idn)}</div>`).join('')}</div><h4>Ranks</h4><div class="rank-list">${RANKS.map((r, i) => `<span class="${i <= rankOf(Save.data.xp) ? 'on' : ''}">${ART.rank(i)}<b>${r.name}<small>${r.xp} XP</small></b></span>`).join('')}</div>`, { cls: 'wide' });
  },
  quake(target) {
    if (REDUCED) return;
    const t = target || $('stage');
    t.classList.remove('quake'); void t.offsetWidth; t.classList.add('quake');
    setTimeout(() => t.classList.remove('quake'), 600);
  },
  bigStamp(text, cls) {
    const s = el('div', 'big-stamp ' + (cls || ''), text);
    document.body.appendChild(s);
    setTimeout(() => s.remove(), 1900);
  },

  /* ---------- per-case setup ---------- */
  setupCase() {
    const cs = G.cs;
    cs.combo = 0; cs.maxCombo = 0; cs.xp = 0; cs.newBadges = []; cs.rankStart = rankOf(Save.data.xp);
    cs.chaseResult = null; cs.sd = null; cs.chaseTackles = 0;
    G.chase = null; G.cine = null;
    this.comboHud();
    $('chase-hud').classList.add('hidden');
    // Mochi hides somewhere dark
    const zone = GRADES.find((g) => g.grade === G.lv.grade).zone;
    const rooms = zoneRooms(zone, ['lobby', G.lv.room]);
    const used = G.npcs.map((n) => ({ x: n.x, y: n.y })).concat(G.evidence.filter((e) => e.x != null).map((e) => ({ x: e.x, y: e.y })));
    const pos = freeSpot(pick(rooms), used, 70);
    G.cat = { x: pos.x, y: pos.y, dir: pick(['left', 'right']), found: false, walk: 0, moving: false, idx: 0, alert: 0, sniff: 4 };
    this.trail = [];
  },

  /* ---------- frame update (play state) ---------- */
  update(dt) {
    if (G.chase) this.updateChase(dt);
    this.updateCat(dt);
    if (G.cs && G.time < 45 && G.time > 0 && !G.chase) {
      this.hbT -= dt;
      if (this.hbT <= 0) { this.hbT = 0.85; Sound.heart(); }
    }
  },

  /* ---------- Mochi the museum cat ---------- */
  updateCat(dt) {
    const cat = G.cat, pl = G.player; if (!cat || !pl) return;
    cat.alert = Math.max(0, cat.alert - dt);
    if (!cat.found) {
      cat.moving = false;
      if (Math.random() < dt * 0.15) cat.dir = cat.dir === 'left' ? 'right' : 'left';
      return;
    }
    const tr0 = this.trail, last = tr0[tr0.length - 1];
    if (!last || Math.hypot(last.x - pl.x, last.y - pl.y) > 6) {
      tr0.push({ x: pl.x, y: pl.y });
      if (tr0.length > 240) { tr0.shift(); cat.idx = Math.max(0, cat.idx - 1); }
    }
    const lim = tr0.length - 8;
    if (cat.idx < lim) {
      const tgt = tr0[cat.idx], dx = tgt.x - cat.x, dy = tgt.y - cat.y, d = Math.hypot(dx, dy);
      const sp = Math.min(d, (G.chase ? 210 : 150) * dt * (d > 60 ? 1.6 : 1));
      if (d < 3) cat.idx++;
      else { cat.x += dx / d * sp; cat.y += dy / d * sp; cat.moving = true; cat.walk += dt * 16; if (Math.abs(dx) > 0.5) cat.dir = dx > 0 ? 'right' : 'left'; }
      if (d > 400) { cat.x = tgt.x; cat.y = tgt.y; }
    } else cat.moving = false;
    // Mochi sniffs out evidence nearby
    cat.sniff -= dt;
    if (cat.sniff <= 0 && G.state === 'play' && !G.chase) {
      cat.sniff = 3.5;
      const ev = G.evidence.find((e) => !e.found && e.x != null && Math.hypot(e.x - cat.x, e.y - cat.y) < 170);
      if (ev) { cat.alert = 1.6; Sound.meow(); if (!cat.hinted) { cat.hinted = true; UI.toast('\u{1F408} Mochi meows: something interesting is <b>nearby</b>! <i>Mochi mengeong: ada sesuatu yang menarik di dekat sini!</i>', 3000); } }
    }
  },
  petCat() {
    const cat = G.cat; if (!cat || cat.found) return;
    cat.found = true; cat.idx = 0; this.trail = [{ x: cat.x, y: cat.y }];
    Sound.meow(); setTimeout(() => Sound.purr(), 450);
    UI.bonus(15); this.xp(30); this.badge('cat');
    UI.toast('\u{1F408} You found <b>Mochi</b>, the museum cat! +15s. She will follow you and meow near hidden evidence. <i>Kamu menemukan Mochi, kucing museum! Dia akan mengikutimu dan mengeong di dekat barang bukti.</i>', 4200);
  },

  /* ---------- opening cutscene ---------- */
  intro(done) {
    const t = G.theft, tt = PROP_TYPES[t.type];
    const fx = (t.x + tt.w / 2) * TILE, fy = (t.y + tt.h / 2) * TILE;
    t.broken = false; t.spr = propSprite(t, MAP_SCALE);
    G.state = 'cine';
    G.cine = { t: 0, ev: 0, fx, fy, done, black: 0, pan: false };
    updateCamera(0, true, fx, fy);
    const c = $('cine'); c.classList.remove('hidden');
    c.onclick = () => this.endIntro();
    $('cine-skip').innerHTML = IS_TOUCH ? 'Tap to skip ▶▶' : 'E / Space: skip ▶▶';
    this.cap(`<small>21:39 · Nusantara Grand Museum</small>The Night Gala`, 'Malam gala museum');
  },
  cap(html, id, cls) {
    const c = $('cine-cap');
    c.className = cls || '';
    c.innerHTML = html + (id ? tr(id) : '');
    c.style.animation = 'none'; void c.offsetWidth; c.style.animation = '';
  },
  revealTheft() { const t = G.theft; if (t && !t.broken) { t.broken = true; t.spr = propSprite(t, MAP_SCALE); } },
  updateCine(dt) {
    const C = G.cine; if (!C) return;
    C.t += dt;
    if (C.ev === 0 && C.t > 1.7) { C.ev = 1; Sound.buzz(); }
    if (C.ev === 1) { G.power = REDUCED || Math.sin(C.t * 55) > -0.2; if (Math.random() < dt * 8) Sound.buzz(); }
    if (C.ev === 1 && C.t > 2.4) { C.ev = 2; G.power = false; C.black = 0.97; Sound.powerDown(); Music.setMood('tense'); this.cap('21:40', 'Lampu padam!', 'clock'); }
    if (C.ev === 2 && C.t > 3.0) { C.ev = 3; Sound.glass(); this.quake(); }
    if (C.ev === 3 && C.t > 3.5) { C.ev = 4; Sound.run(8); }
    if (C.ev === 4 && C.t > 4.8) {
      C.ev = 5; this.revealTheft(); G.power = true; C.black = 0; Sound.alarm(); this.quake();
      const item = ITEM_NAME[G.lv.item];
      this.cap(`${item[0]} has been stolen!`.toUpperCase(), `${item[1]} telah dicuri!`, 'alert');
    }
    if (C.ev === 5 && C.t > 7.2) { C.ev = 6; C.pan = true; Music.setMood('calm'); this.cap(`<small>Detective ${G.cs.detective}</small>The case is yours. Find the thief before sunrise!`, 'Kasus ini milikmu. Temukan pencurinya sebelum matahari terbit!', 'soft'); }
    if (C.ev === 6 && C.t > 9.6) { this.endIntro(); return; }
    if (C.pan) updateCamera(dt * 0.38, false); else updateCamera(dt, false, C.fx, C.fy);
  },
  endIntro() {
    const C = G.cine; if (!C) return;
    this.revealTheft();
    G.power = true; Music.setMood('calm');
    G.cine = null;
    $('cine').classList.add('hidden');
    C.done();
  },
  renderPost() {
    if (G.cine && G.cine.black) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(0,0,0,${G.cine.black})`; ctx.fillRect(0, 0, canvas.width, canvas.height); }
    if (G.chase && !G.chase.done) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      const a = 0.12 + Math.sin(G.t * 7) * 0.06, W2 = canvas.width, H2 = canvas.height;
      const g = ctx.createRadialGradient(W2 / 2, H2 / 2, Math.min(W2, H2) * 0.35, W2 / 2, H2 / 2, Math.max(W2, H2) * 0.7);
      g.addColorStop(0, 'rgba(255,0,0,0)'); g.addColorStop(1, `rgba(255,30,30,${a})`);
      ctx.fillStyle = g; ctx.fillRect(0, 0, W2, H2);
    }
  },

  /* ---------- the confrontation ---------- */
  showdown(p) {
    const cs = G.cs, lv = G.lv;
    const guilty = p === cs.culprit;
    const sd = cs.sd = { p, guilty, round: 0, wrong: 0, nerve: 100, clean: true, busy: false, done: false, rounds: [] };
    if (guilty) {
      const seen = new Set();
      for (const f of shuffle(cs.found)) {
        const line = f.clue && !seen.has(f.clue.attr) ? excuseFor(f.clue, lv.grade) : null;
        if (!line) continue;
        seen.add(f.clue.attr); sd.rounds.push({ attr: f.clue.attr, line });
      }
      sd.rounds = sd.rounds.slice(0, lv.grade === 10 ? 2 : 3);
      if (!sd.rounds.length) sd.rounds.push({ attr: null, line: GENERIC_EXCUSE });
    } else {
      const all = G.npcs.map((n) => n.clue).concat(G.evidence.map((e) => e.clue)).filter((c) => c && !c.lie && !matches(p, c));
      const foundSet = new Set(cs.found.map((f) => f.clue));
      const c = all.find((x) => foundSet.has(x)) || all[0];
      const me = c ? selfLine(p, c.attr) : ['Look at me!', 'Lihat aku!'];
      const ask = c && !foundSet.has(c) ? [` And I heard that ${stripTags(factText(c.attr, c.type, c.value)[0]).replace(/^The thief/, 'the thief')}`, ` Dan kudengar ${stripTags(factText(c.attr, c.type, c.value)[1]).toLowerCase()}`] : ['', ''];
      sd.rounds.push({ attr: null, innocent: true, line: [`Me?! You're making a big mistake, Detective! ${me[0]} Check your clues again!${ask[0]}`, `Aku?! Kamu membuat kesalahan besar, Detektif! ${me[1]} Periksa lagi petunjukmu!${ask[1]}`] });
    }
    const box = UI.modal(`<div class="sd">
      <div class="sd-top"><span class="sd-title">${ART.ic('scale')} THE CONFRONTATION</span><div class="sd-nerve"><small>${p.name.split(' ')[0]}'s composure</small><div class="bar"><i id="sd-nerve"></i></div></div></div>
      <p class="sd-narr">The guests go silent as you point at <b>${p.name}</b>...${tr('Para tamu terdiam saat kamu menunjuk ' + p.name + '...')}</p>
      <div class="sd-stage"><canvas id="sd-body" width="120" height="200"></canvas><div class="sd-bubble"><div class="sd-who"><canvas id="sd-bust" width="64" height="64"></canvas><b>${p.name}</b><small>${p.job}</small></div><p id="sd-say"></p><div id="sd-say-tr" class="tr"></div></div></div>
      <p class="sd-ask" id="sd-ask" aria-live="polite"></p>
      <div class="sd-cards" id="sd-cards"></div>
      <div class="row sd-foot"><button class="btn ghost" id="sd-withdraw">They're right. Withdraw</button><button class="btn danger hidden" id="sd-force">${ART.ic('cuffs')} Arrest anyway</button></div>
      <div id="sd-fx"></div></div>`, { cls: 'wide showdown', closable: false });
    drawFullBody($('sd-body'), p);
    this.sdMood('neutral');
    const cards = $('sd-cards');
    const seenClue = new Set();
    cs.found.forEach((f) => {
      if (seenClue.has(f.clue)) return; seenClue.add(f.clue);
      const b = el('button', 'sd-card', `<span class="src">${ART.ic(f.srcIcon)}</span><span class="f">${f.fact[0]}${tr(f.fact[1])}</span><small>${f.src}</small>`);
      b.onclick = () => this.present(f, b);
      cards.appendChild(b);
    });
    if (!cs.found.length) cards.innerHTML = '<p class="muted">You have no clues to show...</p>';
    $('sd-withdraw').onclick = () => this.withdraw();
    $('sd-force').onclick = () => this.force();
    this.sdNerve();
    Music.setMood('tense');
    setTimeout(() => this.sdRound(), 500);
    void box;
  },
  sdMood(mood) { const sd = G.cs.sd; drawBust($('sd-bust'), sd.p, { mood, bg: sd.guilty && mood === 'angry' ? '#5a1f28' : '#2a3048' }); },
  sdNerve() { const sd = G.cs.sd, b = $('sd-nerve'); if (b) { b.style.width = sd.nerve + '%'; b.classList.toggle('low', sd.nerve < 40); } },
  sdSay(line, mood) {
    $('sd-say').innerHTML = line[0]; $('sd-say-tr').innerHTML = line[1] || '';
    const bub = document.querySelector('.sd-bubble'); if (bub) { bub.style.animation = 'none'; void bub.offsetWidth; bub.style.animation = ''; }
    if (mood) this.sdMood(mood);
    if (Save.data.settings.voice) Voice.speak(line[0], { gender: G.cs.sd.p.gender });
  },
  sdRound() {
    const sd = G.cs.sd, r = sd.rounds[sd.round];
    this.sdSay(r.line, r.innocent ? 'angry' : 'smile');
    $('sd-ask').innerHTML = r.innocent
      ? `Compare ${sd.p.name.split(' ')[0]} with your clues. Are they telling the truth?${tr('Bandingkan dia dengan petunjukmu. Apakah dia jujur?')}`
      : `${ART.ic('search')} Present the clue that proves this is a lie! <span class="tag">Round ${sd.round + 1}/${sd.rounds.length}</span>${tr('Tunjukkan petunjuk yang membuktikan ini bohong!')}${sd.hint || ''}`;
    sd.busy = false;
  },
  present(f, btn) {
    const sd = G.cs.sd; if (!sd || sd.busy || sd.done) return;
    const r = sd.rounds[sd.round];
    const ok = sd.guilty && f.clue && !f.clue.lie && (r.attr ? f.clue.attr === r.attr && !!excuseFor(f.clue, G.lv.grade) : true);
    if (ok) this.gotcha(btn);
    else {
      sd.wrong++; sd.clean = false;
      btn.classList.add('nope'); setTimeout(() => btn.classList.remove('nope'), 500);
      UI.penalty(10); this.answer(false); Sound.bad();
      sd.nerve = Math.min(100, sd.nerve + 8); this.sdNerve();
      const line = f.clue && f.clue.lie ? ["Ha! That clue isn't even true. Somebody lied to you, Detective!", 'Ha! Petunjuk itu bahkan tidak benar. Seseorang membohongimu, Detektif!'] : pick(RETORT);
      this.sdSay(line, 'smile');
      if (sd.wrong >= 2) $('sd-force').classList.remove('hidden');
      // a short Indonesian explanation of why that clue does not fit
      if (sd.guilty && r.attr) sd.hint = `<span class="sd-hint">${ART.ic('bulb')} ${f.clue && f.clue.lie ? 'Petunjuk itu bohong, jadi tidak bisa dipakai.' : `Alasannya tentang <b>${ATTR_ID[r.attr]}</b>, sedangkan petunjuk itu ${f.clue && f.clue.attr === r.attr ? 'hanya mengatakan apa yang BUKAN' : `tentang <b>${f.clue ? ATTR_ID[f.clue.attr] : 'hal lain'}</b>`}. Cari petunjuk tentang ${ATTR_ID[r.attr]}.`}</span>`;
      else if (!sd.guilty) sd.hint = `<span class="sd-hint">${ART.ic('bulb')} Dia bukan pencurinya: ada petunjuk yang tidak cocok dengan penampilannya. Tarik tuduhanmu.</span>`;
      sd.busy = true; setTimeout(() => { if (G.cs && G.cs.sd === sd && !sd.done && sd.round < sd.rounds.length) { this.sdRound(); if (!sd.guilty) $('sd-ask').insertAdjacentHTML('beforeend', sd.hint); } }, 2300);
    }
  },
  gotcha(btn) {
    const sd = G.cs.sd;
    sd.hint = '';
    sd.busy = true; btn.classList.add('used'); btn.disabled = true;
    const fx = el('div', 'sd-stamp', pick(['GOTCHA!', 'BUSTED!', 'CAUGHT YOU!']));
    $('sd-fx').appendChild(fx); setTimeout(() => fx.remove(), 1300);
    Sound.gotcha(); this.quake($('modal-box')); this.answer(true, 'showdown');
    sd.nerve = Math.max(0, sd.nerve - 100 / sd.rounds.length); this.sdNerve();
    sd.round++;
    setTimeout(() => {
      if (!G.cs || G.cs.sd !== sd) return;
      if (sd.round < sd.rounds.length) { this.sdSay(pick(BUSTED), 'nervous'); setTimeout(() => this.sdRound(), 1700); }
      else this.confess();
    }, 900);
  },
  confess() {
    const sd = G.cs.sd;
    sd.nerve = 0; this.sdNerve();
    this.sdSay(confessionLine(G.lv.grade, ITEM_NAME[G.lv.item][0]), 'angry');
    $('sd-ask').innerHTML = `${ART.ic('run')} ${sd.p.name.split(' ')[0]} is going to run!${tr('Dia akan kabur!')}`;
    $('sd-cards').innerHTML = '';
    const foot = document.querySelector('.sd-foot');
    foot.innerHTML = `<button class="btn danger big" id="sd-chase">${ART.ic('run')} Stop them!</button>`;
    $('sd-chase').onclick = () => this.startChase(sd.p);
    UI.modalPrimary = () => this.startChase(sd.p);
    Sound.stamp();
  },
  withdraw() {
    const sd = G.cs.sd; if (!sd || sd.busy || sd.done) return;
    const cs = G.cs;
    sd.busy = true; sd.done = true;
    if (sd.guilty) {
      sd.clean = false;
      this.sdSay(['Thank you, Detective. I knew you were smart... *smiles*', 'Terima kasih, Detektif. Aku tahu kamu pintar... *tersenyum*'], 'smile');
      UI.penalty(15); this.answer(false);
      setTimeout(() => { UI.closeModal(true); Music.setMood('calm'); UI.toast('\u{1F914} You let the suspect go... Look at your clues again. <i>Kamu melepaskan tersangka. Periksa lagi petunjukmu.</i>', 3600, true); UI.board(); }, 1700);
    } else {
      this.sdSay(['Thank you! I told you it wasn\'t me.', 'Terima kasih! Sudah kubilang bukan aku.'], 'smile');
      cs.crossed.add(sd.p); UI.penalty(15);
      setTimeout(() => { UI.closeModal(true); Music.setMood('calm'); UI.toast('✔ Good call. You apologised and crossed them out. <i>Keputusan tepat. Kamu meminta maaf dan mencoret tersangka itu.</i>', 3600); UI.board(); }, 1600);
    }
  },
  force() {
    const sd = G.cs.sd; if (!sd || sd.done) return;
    sd.busy = true; sd.clean = false; sd.done = true;
    if (sd.guilty) this.confess();
    else { G.cs.chosen = sd.p; UI.closeModal(true); Music.setMood('calm'); this.finishAccusation(); }
  },
  finishAccusation() { if (G.lv.accomplice) UI.accompliceQ(); else UI.report(); },

  /* ---------- the chase ---------- */
  startChase(p) {
    if (G.chase) return;
    UI.closeModal(true);
    const cs = G.cs, pl = G.player;
    cs.chosen = p;
    const g = G.guests.find((x) => x.p === p);
    G.uv = false; UI.hud();
    // the thief runs for the farthest exit in the open part of the museum
    const sx = Math.floor(g.x / TILE), sy = Math.floor((g.y - 6) / TILE);
    const { prev, dist: dmap } = bfsFrom(sx, sy);
    const zone = GRADES.find((x) => x.grade === G.lv.grade).zone;
    const target = { 1: 40, 2: 50, 3: 56 }[zone];
    let best = null;
    for (const r of zoneRooms(zone, ['lobby', 'vault', 'security', 'office'])) {
      let far = null;
      for (let y = r.y0; y <= r.y1; y++) for (let x = r.x0; x <= r.x1; x++) { const d = dmap[y * COLS + x]; if (d > 0 && (!far || d > far.d)) far = { x, y, d, r }; }
      if (!far || far.d < 16) continue;
      const score = Math.abs(far.d - target);
      if (!best || score < best.score) best = Object.assign(far, { score });
    }
    if (!best) { G.state = 'ui'; this.finishAccusation(); return; }
    const path = [];
    let cur = best.y * COLS + best.x;
    while (cur !== prev[cur]) { path.push({ x: (cur % COLS) * TILE + 16, y: ((cur / COLS) | 0) * TILE + 20 }); cur = prev[cur]; }
    path.reverse();
    // the detective stands on the far side, so the thief runs AWAY from them
    const ahead = path[Math.min(path.length - 1, 4)];
    const spots = [[0, 72], [72, 0], [-72, 0], [0, -64], [52, 52], [-52, 52], [52, -52], [-52, -52]]
      .map(([dx, dy]) => ({ x: g.x + dx, y: g.y + dy }))
      .filter((q) => !blocked(q.x, q.y, 9, pl))
      .sort((a, b) => Math.hypot(b.x - ahead.x, b.y - ahead.y) - Math.hypot(a.x - ahead.x, a.y - ahead.y));
    if (spots.length) { pl.x = spots[0].x; pl.y = spots[0].y; }
    faceTo(pl, g);
    pl.ang = Math.atan2(g.y - pl.y, g.x - pl.x);
    updateCamera(0, true);
    G.chase = { g, path, i: 0, exit: { x: best.x * TILE + 16, y: best.y * TILE + 20, room: best.r }, speed: { 10: 104, 11: 110, 12: 116 }[G.lv.grade], delay: 0.6, dropT: 1.3, drops: [], slow: 0, freeze: 1.1, burst: 0, cool: 1.1, tackles: 0, escapes: 0, done: false, t: 0 };
    for (const o of G.guests) if (o !== g) { o.chat = 3; faceTo(o, g); }
    G.state = 'play';
    Music.setMood('tense'); Sound.siren(2); Sound.whoosh();
    $('chase-hud').classList.remove('hidden');
    $('hud').classList.add('chasing');
    $('chase-title').innerHTML = `CATCH ${p.name.toUpperCase()}!`;
    $('chase-room').innerHTML = `Running to the exit in the <b>${best.r.name}</b>`;
    $('chase-prog').style.width = '0%';
    UI.toast(`\u{1F3C3} <b>${p.name}</b> is running away! Chase them and run into them to tackle! <i>Dia kabur! Kejar dan tabrak untuk menangkapnya!</i>`, 3200, true);
  },
  chaseSpeed() { const C = G.chase; if (!C) return 128; return C.freeze > 0 ? 0 : C.slow > 0 ? 80 : 160; },
  updateChase(dt) {
    const C = G.chase; if (!C || C.done || G.state !== 'play') return;
    const g = C.g, pl = G.player;
    C.t += dt; C.freeze = Math.max(0, C.freeze - dt); C.slow = Math.max(0, C.slow - dt); C.burst = Math.max(0, C.burst - dt); C.cool = Math.max(0, C.cool - dt);
    if (C.delay > 0) { C.delay -= dt; faceTo(g, pl); }
    else {
      for (let j = Math.min(C.path.length - 1, C.i + 5); j > C.i; j--) if (losClear(g, C.path[j])) { C.i = j; break; }
      const tgt = C.path[C.i], dx = tgt.x - g.x, dy = tgt.y - g.y, d = Math.hypot(dx, dy);
      const sp = (C.burst > 0 ? 150 : C.speed) * dt;
      if (d <= sp) { g.x = tgt.x; g.y = tgt.y; C.i++; if (C.i >= C.path.length) { this.escaped(); return; } }
      else { g.x += dx / d * sp; g.y += dy / d * sp; }
      g.moving = true; g.walk += dt * 13;
      if (d > 0.5) g.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
      C.dropT -= dt;
      if (C.dropT <= 0 && C.i > 2 && C.i < C.path.length - 4) {
        C.dropT = 2.3 + Math.random() * 1.5;
        C.drops.push({ x: g.x, y: g.y + 2, type: pick(['sign', 'vase', 'books']), t: 0 });
        Sound.crash();
      }
    }
    for (const o of C.drops) {
      o.t += dt;
      if (!o.hit && Math.abs(o.x - pl.x) < 15 && Math.abs(o.y - pl.y) < 11) { o.hit = true; C.slow = 0.55; Sound.bad(); this.pop('Ouch!', 'bad'); }
    }
    $('chase-prog').style.width = Math.round(C.i / Math.max(1, C.path.length - 1) * 100) + '%';
    if (C.cool <= 0 && C.delay <= 0 && dist(g, pl) < 26) this.tackle();
  },
  tackle() {
    const C = G.chase, cs = G.cs;
    G.state = 'ui'; C.tackles++; cs.chaseTackles = C.tackles;
    C.g.moving = false;
    Sound.gotcha(); this.quake();
    const name = C.g.p.name.split(' ')[0];
    const secs = { 10: 25, 11: 22, 12: 20 }[G.lv.grade];
    UI.modal(`<div class="cuff"><div class="cuff-head"><span class="cuff-ic">${ART.ic('cuffs')}</span><div><h2>TACKLE!</h2><p class="muted">Quick! Answer correctly to put the handcuffs on ${name}!${tr('Cepat! Jawab dengan benar untuk memborgol ' + name + '!')}</p></div></div><div class="cuff-timer"><i id="cuff-bar"></i><span id="cuff-sec">${secs}</span></div><div id="cuff-box"></div></div>`, { cls: 'narrow cuff', closable: false });
    const cbox = $('cuff-box');
    let left = secs, over = false;
    const timer = setInterval(() => {
      if (over || !UI.modalOpen) { clearInterval(timer); return; }
      if (cbox.querySelector('.ch-fb .fb')) { clearInterval(timer); return; }
      if (document.hidden) return; // a call or notification must not cost the arrest
      left -= 0.1;
      const bar = $('cuff-bar'); if (!bar) { clearInterval(timer); return; }
      bar.style.width = Math.max(0, left / secs * 100) + '%'; bar.classList.toggle('low', left < 6);
      $('cuff-sec').textContent = Math.max(0, Math.ceil(left));
      if (left <= 5 && Math.abs(left - Math.round(left)) < 0.05) Sound.beep();
      if (left <= 0) {
        clearInterval(timer); over = true;
        cbox.querySelectorAll('button, input').forEach((b) => (b.disabled = true));
        Sound.bad(); this.answer(false);
        $('cuff-sec').textContent = '⏰ Too slow!';
        setTimeout(() => this.breakFree(), 1100);
      }
    }, 100);
    renderChallenge(cbox, pickQuestion(G.lv.grade, cs), (ok) => { if (over) return; over = true; clearInterval(timer); if (ok) this.caught(); else this.breakFree(); }, { cuff: true });
  },
  caught() {
    UI.closeModal(true);
    const C = G.chase; if (!C) return;
    C.done = true; G.cs.chaseResult = 'caught';
    C.g.cuffed = true; C.g.moving = false;
    G.state = 'ui';
    this.bigStamp('CAUGHT!', 'good'); Sound.sting(true); Sound.siren(2);
    this.xp(60);
    setTimeout(() => this.endChase(), 2400);
  },
  breakFree() {
    UI.closeModal(true);
    const C = G.chase; if (!C) return;
    G.state = 'play';
    C.burst = 1.6; C.freeze = 0.7; C.cool = 1.5; C.escapes++;
    Sound.whoosh();
    UI.toast(`\u{1F4A8} <b>${C.g.p.name}</b> broke free! After them! <i>Dia lolos! Kejar!</i>`, 2200, true);
  },
  escaped() {
    const C = G.chase;
    C.done = true; G.cs.chaseResult = 'exit';
    C.g.hidden = true; C.g.moving = false;
    G.state = 'ui';
    Sound.crash();
    const who = this.doorman();
    UI.toast(`${C.g.p.name} ran out of the exit... straight into <b>${who}</b>, who was waiting outside! <i>...langsung ke ${who} yang sudah menunggu di luar!</i>`, 3800);
    setTimeout(() => { this.bigStamp('CAUGHT!', 'meh'); Sound.siren(1); }, 1400);
    setTimeout(() => this.endChase(), 3600);
  },
  endChase() {
    $('chase-hud').classList.add('hidden');
    $('hud').classList.remove('chasing');
    G.chase = null;
    Music.setMood('calm');
    G.state = 'ui';
    this.finishAccusation();
  },

  /* ---------- extra rendering ---------- */
  sprites(list, inView) {
    const cat = G.cat;
    if (cat && inView(cat.x, cat.y)) list.push({ y: cat.y - 1, d: () => drawCat(ctx, cat.x, cat.y, cat) });
  },
  renderFloor() {
    const C = G.chase; if (!C) return;
    for (const o of C.drops) drawDrop(ctx, o);
    const e = C.exit;
    ctx.save(); ctx.translate(e.x, e.y);
    ctx.fillStyle = `rgba(60,255,140,${0.18 + Math.sin(G.t * 5) * 0.08})`; ctx.beginPath(); ctx.ellipse(0, 0, 20, 8, 0, 0, TAU); ctx.fill();
    ctx.restore();
  },
  renderOver() {
    worldTransform();
    const C = G.chase, cat = G.cat;
    ctx.globalCompositeOperation = 'lighter';
    if (cat && (!cat.moving)) {
      const fl = cat.dir === 'left' ? -1 : 1, hx = cat.x + fl * 1, hy = cat.y - 15;
      const g = ctx.createRadialGradient(hx, hy, 0, hx, hy, 8); g.addColorStop(0, 'rgba(255,220,80,0.5)'); g.addColorStop(1, 'rgba(255,220,80,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(hx, hy, 8, 0, TAU); ctx.fill();
      if (Math.sin(G.t * 1.7 + cat.x) < 0.96) { ctx.fillStyle = 'rgba(255,230,120,0.9)'; ctx.fillRect(cat.x + fl * -0.8 - 0.8, cat.y - 16, 1.6, 1.8); ctx.fillRect(cat.x + fl * 3 - 0.8, cat.y - 16, 1.6, 1.8); }
    }
    if (C) {
      const e = C.exit;
      const g = ctx.createRadialGradient(e.x, e.y - 20, 0, e.x, e.y - 20, 70); g.addColorStop(0, 'rgba(60,255,140,0.35)'); g.addColorStop(1, 'rgba(60,255,140,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(e.x, e.y - 20, 70, 0, TAU); ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
    if (cat && cat.alert > 0) {
      ctx.fillStyle = '#ffd34a'; ctx.font = 'bold 12px Nunito, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('?!', cat.x, cat.y - 26 - Math.sin(G.t * 10) * 2); ctx.textAlign = 'left';
    }
    if (!C) return;
    const e = C.exit;
    ctx.fillStyle = '#0d7a3a'; rr(ctx, e.x - 16, e.y - 44, 32, 13, 3); ctx.fill();
    ctx.fillStyle = '#eafff0'; ctx.font = 'bold 9px Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('EXIT ➜', e.x, e.y - 34.5);
    const g = C.g;
    if (!g.hidden) {
      const m = bodyMetrics(g.p), y = g.y + m.top - 12;
      if (g.cuffed) {
        for (let i = 0; i < 3; i++) { const a = G.t * 4 + i * TAU / 3; ctx.fillStyle = '#ffe066'; ctx.font = '9px sans-serif'; ctx.fillText('★', g.x + Math.cos(a) * 9, y + Math.sin(a) * 3); }
      } else {
        const b = Math.sin(G.t * 9) * 2;
        ctx.fillStyle = '#ff3b3b'; ctx.beginPath(); ctx.moveTo(g.x - 6, y - 10 + b); ctx.lineTo(g.x + 6, y - 10 + b); ctx.lineTo(g.x, y + b); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(255,60,60,0.7)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(g.x, g.y + 1, 13 + Math.sin(G.t * 9) * 2, 5, 0, 0, TAU); ctx.stroke();
      }
    }
    ctx.textAlign = 'left';
    // off-screen arrow pointing at the thief
    if (!g.hidden && !g.cuffed) {
      const sx = (g.x - cam.x) * ZOOM, sy = (g.y - 20 - cam.y) * ZOOM;
      const m = 46;
      if (sx < 0 || sy < 0 || sx > VW || sy > VH) {
        const cx = VW / 2, cy = VH / 2, ang = Math.atan2(sy - cy, sx - cx);
        const k = Math.min((VW / 2 - m) / Math.abs(Math.cos(ang) || 1e-6), (VH / 2 - m) / Math.abs(Math.sin(ang) || 1e-6));
        const ax = cx + Math.cos(ang) * k, ay = cy + Math.sin(ang) * k;
        screenTransform();
        ctx.save(); ctx.translate(ax, ay); ctx.rotate(ang);
        ctx.fillStyle = `rgba(255,59,59,${0.75 + Math.sin(G.t * 10) * 0.25})`;
        ctx.beginPath(); ctx.moveTo(18, 0); ctx.lineTo(-8, -12); ctx.lineTo(-3, 0); ctx.lineTo(-8, 12); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
    }
  },

  /* ---------- end of the case ---------- */
  caseEnd(win, stars) {
    const cs = G.cs, lv = G.lv;
    const rows = [];
    const add = (label, n) => { if (n > 0) { rows.push([label, n]); this.xp(n, true, true); } };
    const during = (cs.xp || 0) - (cs.newBadges || []).length * 50;
    if (win) { add('Case solved', 100); add(`${stars} star${stars === 1 ? '' : 's'}`, stars * 40); } else add('Case attempted', 30);
    if (cs.chaseResult === 'caught') add('Chase: thief tackled', 40);
    if (cs.sd && cs.sd.guilty && cs.sd.clean && win) add('Clean confrontation', 40);
    if ((cs.maxCombo || 0) >= 3) add(`Best combo ${cs.maxCombo}x`, cs.maxCombo * 5);
    if (win) {
      this.badge('first', true);
      if (stars === 3) this.badge('flawless', true);
      if (cs.mistakes === 0) this.badge('grammar', true);
      if (G.time >= lv.time / 2) this.badge('speed', true);
      if (cs.chaseResult === 'caught') this.badge('pursuit', true);
      if (cs.chaseResult === 'caught' && cs.chaseTackles === 1) this.badge('sharp', true);
      if (cs.sd && cs.sd.guilty && cs.sd.clean) this.badge('gotcha', true);
      if (lv.liar && cs.found.some((f) => f.clue && f.clue.lie && f.markedLie) && !cs.found.some((f) => f.markedLie && !(f.clue && f.clue.lie))) this.badge('liar', true);
      for (const gr of [10, 11, 12]) if (CASES.filter((c) => c.grade === gr).every((c) => Save.stars(c.id) > 0)) this.badge('g' + gr, true);
    }
    if (cs.plaquesRead.size >= 4) this.badge('scholar', true);
    const k = rankOf(Save.data.xp);
    const nb = (cs.newBadges || []).map((id) => BADGES.find((b) => b.id === id)).filter(Boolean);
    if (nb.length) rows.push([`${nb.length} new badge${nb.length > 1 ? 's' : ''}`, nb.length * 50]);
    return `<h4>Detective XP</h4>
      <ul class="np-stats xp-rows"><li><span>During the case</span><b>+${Math.max(0, during)}</b></li>${rows.map(([l, n]) => `<li><span>${l}</span><b>+${n}</b></li>`).join('')}<li class="tot"><span>Total</span><b>+${cs.xp}</b></li></ul>
      <div class="np-rank">${k > cs.rankStart ? '<span class="promo">PROMOTED!</span>' : ''}${this.rankHtml()}</div>
      ${nb.length ? `<h4>New badges</h4><div class="np-badges">${nb.map((b) => `<span title="${b.en}">${ART.badge(b.id)} ${b.name}</span>`).join('')}</div>` : ''}`;
  },
  // who catches a thief at the exit (never the accomplice)
  doorman() { return G.cs && G.cs.accomplice && G.cs.accomplice.s.id === 'guard' ? 'Mas Joko' : 'Pak Budi'; },
  chaseNews(cs) {
    if (cs.chaseResult === 'caught') return `When ${cs.culprit.name.split(' ')[0]} tried to run away, the detective chased the thief through the museum and tackled them before they could reach the exit.`;
    if (cs.chaseResult === 'exit') { const who = this.doorman(); return `The thief tried to escape through an emergency exit, but ${who}, the ${who === 'Pak Budi' ? 'night guard' : 'electrician'}, was waiting outside.`; }
    return '';
  },
};
