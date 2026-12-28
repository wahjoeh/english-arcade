'use strict';
/* ============================================================
   CASES: levels, staff, case generator, clue language by grade,
   evidence documents, case report and newspaper
   ============================================================ */

const GRADES = [
  { grade: 10, title: 'Kelas X', rank: 'Rookie Detective', zone: 1, color: '#5ad18a', sub: 'East wing · grammar dasar' },
  { grade: 11, title: 'Kelas XI', rank: 'Inspector', zone: 2, color: '#5ab0ff', sub: 'Gallery & garden · locked doors · blackout' },
  { grade: 12, title: 'Kelas XII', rank: 'Chief Inspector', zone: 3, color: '#ff8a5a', sub: 'Whole museum · the vault · a liar' },
];

const CASES = [
  { id: 'x1', grade: 10, title: 'The Golden Mask', titleId: 'Topeng Emas', item: 'mask', room: 'egypt', suspects: 4, clues: 3, evidence: 1, notChance: 0, time: 300 },
  { id: 'x2', grade: 10, title: 'The Giant Pearl', titleId: 'Mutiara Raksasa', item: 'pearl', room: 'nature', suspects: 5, clues: 4, evidence: 1, notChance: 0.25, time: 330 },
  { id: 'x3', grade: 10, title: 'The Diamond Necklace', titleId: 'Kalung Berlian', item: 'necklace', room: 'office', suspects: 6, clues: 5, evidence: 2, notChance: 0.3, time: 360, uv: true },
  { id: 'xi1', grade: 11, title: 'The Golden Paintbrush', titleId: 'Kuas Emas', item: 'brush', room: 'gallery', suspects: 6, clues: 5, evidence: 2, notChance: 0.3, time: 390, codes: ['lobby-gallery'] },
  { id: 'xi2', grade: 11, title: 'The Royal Keris', titleId: 'Keris Pusaka', item: 'keris', room: 'nusantara', suspects: 7, clues: 5, evidence: 2, notChance: 0.35, time: 420, codes: ['lobby-gallery'], power: true, liar: true },
  { id: 'xi3', grade: 11, title: 'The Panji Mask', titleId: 'Topeng Panji', item: 'mask2', room: 'nusantara', suspects: 8, clues: 6, evidence: 3, notChance: 0.35, time: 450, codes: ['lobby-gallery'], power: true, liar: true, uv: true },
  { id: 'xii1', grade: 12, title: 'The Star Stone', titleId: 'Batu Bintang', item: 'meteorite', room: 'space', suspects: 8, clues: 6, evidence: 2, notChance: 0.4, time: 450, codes: ['lobby-space'], liar: true },
  { id: 'xii2', grade: 12, title: "The Dragon's Tooth", titleId: 'Gigi Naga', item: 'tooth', room: 'dino', suspects: 9, clues: 6, evidence: 3, notChance: 0.4, time: 480, codes: ['lobby-space'], power: true, liar: true, uv: true },
  { id: 'xii3', grade: 12, title: 'The Crown of the Sea Queen', titleId: 'Mahkota Ratu Laut', item: 'crown', room: 'vault', suspects: 10, clues: 7, evidence: 3, notChance: 0.45, time: 540, codes: ['lobby-space', 'space-vault'], power: true, liar: true, uv: true, accomplice: true },
];
const ITEM_NAME = {
  mask: ['the Golden Mask', 'Topeng Emas'], pearl: ['the Giant Pearl', 'Mutiara Raksasa'], necklace: ['the Diamond Necklace', 'Kalung Berlian'],
  brush: ['the Golden Paintbrush', 'Kuas Emas'], keris: ['the Royal Keris', 'Keris Pusaka'], mask2: ['the Panji Mask', 'Topeng Panji'],
  meteorite: ['the Star Stone', 'Batu Bintang'], tooth: ["the Dragon's Tooth", 'Gigi Naga'], crown: ['the Crown of the Sea Queen', 'Mahkota Ratu Laut'],
};

const CLUE_ATTRS = {
  10: ['height', 'hair', 'glasses', 'hat', 'coat', 'bag'],
  11: ['height', 'hair', 'glasses', 'hat', 'coat', 'bag', 'neck', 'shoes', 'gender'],
  12: ['height', 'hair', 'glasses', 'hat', 'coat', 'bag', 'neck', 'shoes', 'gender'],
};
const NOT_OK = { height: ['tall', 'short'], hair: ['black', 'brown', 'blond', 'red', 'gray'], hat: ['cap', 'beret', 'fedora'], coat: ATTR_VALUES.coat, bag: ['backpack', 'briefcase', 'camera'], neck: ['tie', 'scarf'], shoes: ['sneakers', 'boots', 'loafers'] };
const LIE_ATTRS = ['coat', 'hair', 'hat', 'bag', 'shoes'];

/* ---------- staff (witnesses) ---------- */
const STAFF = [
  { id: 'guard', name: 'Pak Budi', title: 'Night Guard', gender: 'm', role: 'guard', uniformHat: 'guardcap', coat: 'navy', hair: 'black', prefer: ['security', 'lobby'], bg: '#22304f' },
  { id: 'curator', name: 'Dr. Sinta', title: 'Head Curator', gender: 'f', role: 'curator', coat: 'purple', hair: 'black', glasses: 'yes', prefer: ['office', 'gallery'], bg: '#3a2850' },
  { id: 'cleaner', name: 'Bu Ani', title: 'Cleaner', gender: 'f', role: 'cleaner', style: 'hijab', hijabColor: '#7a4fa0', coat: 'teal', prefer: ['nature', 'egypt', 'nusantara'], bg: '#1f3f3f' },
  { id: 'chef', name: 'Chef Marco', title: 'Café Chef', gender: 'm', role: 'chef', uniformHat: 'toque', coat: 'chef', hair: 'brown', prefer: ['cafe'], bg: '#4a3020' },
  { id: 'guide', name: 'Rina', title: 'Tour Guide', gender: 'f', role: 'guide', coat: 'green', hair: 'brown', prefer: ['egypt', 'nature', 'gallery', 'space'], bg: '#1f3f2a' },
  { id: 'electrician', name: 'Mas Joko', title: 'Electrician', gender: 'm', role: 'electrician', uniformHat: 'helmet', coat: 'vest', hair: 'black', prefer: ['security', 'garden', 'dino'], bg: '#4a3010' },
  { id: 'intern', name: 'Kevin', title: 'Museum Intern', gender: 'm', role: 'intern', coat: 'yellow', hair: 'blond', bag: 'backpack', prefer: ['nature', 'egypt', 'dino', 'space'], bg: '#3f3a1a' },
  { id: 'photographer', name: 'Ms. Lee', title: 'Museum Photographer', gender: 'f', role: 'photographer', coat: 'gray', hair: 'black', bag: 'camera', prefer: ['gallery', 'nusantara', 'egypt'], bg: '#2a2a34' },
  { id: 'gardener', name: 'Pak Slamet', title: 'Gardener', gender: 'm', role: 'gardener', uniformHat: 'cap', capColor: '#3a6a2a', coat: 'green', hair: 'gray', prefer: ['garden'], bg: '#1f3a1a' },
  { id: 'restorer', name: 'Mbak Laras', title: 'Art Restorer', gender: 'f', role: 'restorer', coat: 'white', hair: 'red', glasses: 'yes', prefer: ['gallery', 'nusantara', 'office'], bg: '#3a2a2a' },
];
function staffPerson(s) {
  const p = cosmetics({ gender: s.gender, height: 'medium', hair: s.hair || 'black', glasses: s.glasses || 'no', hat: 'none', coat: s.coat, neck: 'none', bag: s.bag || 'none', shoes: 'loafers' });
  Object.assign(p, s);
  if (p.style !== 'hijab') fixCosmetics(p);
  p.packColor = '#2f5a8a';
  return p;
}

/* ---------- phrases ---------- */
const HAT_EN = { cap: 'a cap', beret: 'a beret', fedora: 'a fedora hat' };
const HAT_ID = { cap: 'topi pet', beret: 'topi baret', fedora: 'topi fedora' };
const BAG_EN = { backpack: 'a backpack', briefcase: 'a briefcase', camera: 'a camera' };
const BAG_ID = { backpack: 'ransel', briefcase: 'tas kerja (koper kecil)', camera: 'kamera' };
const NECK_EN = { tie: 'a tie', scarf: 'a scarf' };
const NECK_ID = { tie: 'dasi', scarf: 'syal' };
const SHOE_EN = { sneakers: 'sneakers', boots: 'boots', loafers: 'leather loafers' };
const SHOE_ID = { sneakers: 'sepatu kets', boots: 'sepatu bot', loafers: 'sepatu kulit (loafer)' };
const SHOE_PRINT = { sneakers: 'sneaker', boots: 'boot', loafers: 'loafer' };
const idc = (v) => ID_WORD[v] || v;

/** Canonical fact sentence (used for decode options and the notebook tag). */
function factText(attr, type, v) {
  const not = type === 'not';
  switch (attr) {
    case 'coat': return not ? [`The thief's coat was <b>NOT ${v}</b>.`, `Mantel pencuri <b>BUKAN</b> ${idc(v)}.`] : [`The thief wore ${an(v).replace(v, `<b>${v}</b>`)} coat.`, `Pencuri memakai mantel <b>${idc(v)}</b>.`];
    case 'hair':
      if (v === 'bald') return not ? ['The thief was <b>NOT bald</b>.', 'Pencuri <b>tidak</b> botak.'] : ['The thief was <b>bald</b>.', 'Pencuri <b>botak</b>.'];
      return not ? [`The thief's hair was <b>NOT ${v}</b>.`, `Rambut pencuri <b>BUKAN</b> ${idc(v)}.`] : [`The thief had <b>${v}</b> hair.`, `Rambut pencuri <b>${idc(v)}</b>.`];
    case 'glasses': return v === 'yes' ? ['The thief <b>wore glasses</b>.', 'Pencuri <b>berkacamata</b>.'] : ['The thief did <b>NOT</b> wear glasses.', 'Pencuri <b>tidak</b> berkacamata.'];
    case 'hat':
      if (v === 'none') return ['The thief wore <b>no hat</b>.', 'Pencuri <b>tidak</b> memakai topi.'];
      return not ? [`The thief did <b>NOT</b> wear ${HAT_EN[v]}.`, `Pencuri <b>tidak</b> memakai ${HAT_ID[v]}.`] : [`The thief wore <b>${HAT_EN[v]}</b>.`, `Pencuri memakai <b>${HAT_ID[v]}</b>.`];
    case 'bag':
      if (v === 'none') return ['The thief carried <b>nothing</b>.', 'Pencuri <b>tidak membawa apa-apa</b>.'];
      return not ? [`The thief did <b>NOT</b> carry ${BAG_EN[v]}.`, `Pencuri <b>tidak</b> membawa ${BAG_ID[v]}.`] : [`The thief carried <b>${BAG_EN[v]}</b>.`, `Pencuri membawa <b>${BAG_ID[v]}</b>.`];
    case 'neck':
      if (v === 'none') return ['The thief wore <b>no tie and no scarf</b>.', 'Pencuri <b>tidak</b> memakai dasi maupun syal.'];
      return not ? [`The thief did <b>NOT</b> wear ${NECK_EN[v]}.`, `Pencuri <b>tidak</b> memakai ${NECK_ID[v]}.`] : [`The thief wore <b>${NECK_EN[v]}</b>.`, `Pencuri memakai <b>${NECK_ID[v]}</b>.`];
    case 'shoes': return not ? [`The thief did <b>NOT</b> wear ${SHOE_EN[v]}.`, `Pencuri <b>tidak</b> memakai ${SHOE_ID[v]}.`] : [`The thief wore <b>${SHOE_EN[v]}</b>.`, `Pencuri memakai <b>${SHOE_ID[v]}</b>.`];
    case 'height':
      if (not) return [`The thief was <b>NOT ${v}</b>.`, `Pencuri <b>tidak</b> ${v === 'tall' ? 'tinggi' : 'pendek'}.`];
      return [`The thief was <b>${v === 'medium' ? 'of medium height' : v}</b>.`, `Pencuri ${v === 'tall' ? '<b>tinggi</b>' : v === 'short' ? '<b>pendek</b>' : 'bertinggi <b>sedang</b>'}.`];
    case 'gender': return v === 'f' ? ['The thief was <b>a woman</b>.', 'Pencuri adalah <b>perempuan</b>.'] : ['The thief was <b>a man</b>.', 'Pencuri adalah <b>laki-laki</b>.'];
  }
  return ['?', '?'];
}
const UNKNOWN = { coat: ["We don't know anything about the coat.", 'Kita tidak tahu apa-apa tentang mantelnya.'], hair: ["We don't know anything about the hair.", 'Kita tidak tahu apa-apa tentang rambutnya.'], glasses: ["We can't know if the thief wore glasses.", 'Kita tidak bisa tahu apakah pencuri berkacamata.'], hat: ["We don't know anything about a hat.", 'Kita tidak tahu apa-apa tentang topi.'], bag: ["We don't know what the thief carried.", 'Kita tidak tahu apa yang dibawa pencuri.'], neck: ["We don't know about a tie or scarf.", 'Kita tidak tahu soal dasi atau syal.'], shoes: ["We don't know anything about the shoes.", 'Kita tidak tahu apa-apa tentang sepatunya.'], height: ["We don't know how tall the thief was.", 'Kita tidak tahu tinggi pencuri.'], gender: ["We don't know if the thief was a man or a woman.", 'Kita tidak tahu pencuri laki-laki atau perempuan.'] };

function opposite(c) {
  const binary = { glasses: { yes: 'no', no: 'yes' }, gender: { m: 'f', f: 'm' } };
  if (binary[c.attr]) return { attr: c.attr, type: 'is', value: binary[c.attr][c.value] };
  if (c.attr === 'height' && c.type === 'is') return c.value === 'medium' ? { attr: 'height', type: 'is', value: pick(['tall', 'short']) } : { attr: 'height', type: 'not', value: c.value };
  if (c.value === 'none') return { attr: c.attr, type: 'is', value: pick(NOT_OK[c.attr] || ['?']) };
  if (c.attr === 'hair' && c.value === 'bald') return { attr: 'hair', type: c.type === 'is' ? 'not' : 'is', value: 'bald' };
  return { attr: c.attr, type: c.type === 'is' ? 'not' : 'is', value: c.value };
}
/** 3 interpretation options for the "decode" step. */
function decodeOptions(c) {
  const right = factText(c.attr, c.type, c.value);
  const opp = opposite(c); // picked once: it can be random, and the two wrong options must differ
  const wrong1 = factText(opp.attr, opp.type, opp.value);
  let wrong2;
  const others = ATTR_VALUES[c.attr].filter((v) => v !== c.value && v !== 'none' && !(c.attr === 'hair' && v === 'bald'));
  if (c.type === 'is' && others.length > 1 && c.attr !== 'height') wrong2 = factText(c.attr, 'is', pick(others.filter((v) => v !== opp.value)));
  else wrong2 = UNKNOWN[c.attr];
  const opts = shuffle([{ t: right, ok: true }, { t: wrong1, ok: false }, { t: wrong2, ok: false }]);
  return opts;
}

/* ---------- clue sentences by grade ----------
   each template: (v, ctx) => [en, id, topic, note]   (note = how to read it, Indonesian) */
const T10 = {
  coat: {
    is: [
      (v) => [`The thief <b>was wearing</b> ${an(v)} coat when I saw them.`, `Pencuri <b>sedang memakai</b> mantel ${idc(v)} saat aku melihatnya.`, 'past_cont'],
      (v) => [`I saw the thief clearly. The coat <b>was</b> bright ${v}.`, `Aku melihat pencuri dengan jelas. Mantelnya ${idc(v)} terang.`, 'simple_past'],
    ],
    not: [
      (v) => [`The thief <b>wasn't wearing</b> ${an(v)} coat. I'm sure.`, `Pencuri <b>tidak sedang memakai</b> mantel ${idc(v)}. Aku yakin.`, 'past_cont'],
      (v) => [`The coat <b>wasn't</b> ${v}. It <b>was</b> a different colour.`, `Mantelnya <b>bukan</b> ${idc(v)}. Warnanya lain.`, 'simple_past'],
    ],
  },
  hat: {
    is: [(v) => [`The thief <b>was wearing</b> ${HAT_EN[v]} when the lights went out.`, `Pencuri <b>sedang memakai</b> ${HAT_ID[v]} ketika lampu padam.`, 'past_cont']],
    none: [(v) => ["The thief <b>didn't wear</b> a hat. I <b>saw</b> the top of their head.", 'Pencuri <b>tidak</b> memakai topi. Aku melihat bagian atas kepalanya.', 'simple_past']],
    not: [(v) => [`The thief <b>wasn't wearing</b> ${HAT_EN[v]}.`, `Pencuri <b>tidak</b> memakai ${HAT_ID[v]}.`, 'past_cont']],
  },
  hair: {
    is: [(v) => [`The thief <b>had</b> ${v} hair. I <b>noticed</b> it immediately.`, `Rambut pencuri ${idc(v)}. Aku langsung menyadarinya.`, 'simple_past'], (v) => [`I <b>was standing</b> near the case when a person with ${v} hair <b>ran</b> past me.`, `Aku <b>sedang berdiri</b> di dekat etalase ketika seseorang berambut ${idc(v)} <b>berlari</b> melewatiku.`, 'past_cont']],
    bald: [() => ['The thief <b>was</b> bald. The head <b>was</b> shiny under the light!', 'Pencuri <b>botak</b>. Kepalanya mengkilap di bawah lampu!', 'simple_past']],
    not: [(v) => [`The thief's hair <b>wasn't</b> ${v}.`, `Rambut pencuri <b>bukan</b> ${idc(v)}.`, 'simple_past']],
  },
  glasses: {
    yes: [() => ['The thief <b>was wearing</b> glasses. I <b>saw</b> the light on the lenses.', 'Pencuri <b>sedang memakai</b> kacamata. Aku melihat kilau cahaya di lensanya.', 'past_cont']],
    no: [() => ["The thief <b>didn't wear</b> glasses.", 'Pencuri <b>tidak</b> memakai kacamata.', 'simple_past']],
  },
  bag: {
    is: [(v) => [`The thief <b>was carrying</b> ${BAG_EN[v]}.`, `Pencuri <b>sedang membawa</b> ${BAG_ID[v]}.`, 'past_cont']],
    none: [() => ["The thief <b>wasn't carrying</b> anything. Their hands <b>were</b> empty.", 'Pencuri <b>tidak membawa</b> apa-apa. Tangannya kosong.', 'past_cont']],
    not: [(v) => [`The thief <b>didn't have</b> ${BAG_EN[v]}.`, `Pencuri <b>tidak</b> membawa ${BAG_ID[v]}.`, 'simple_past']],
  },
  height: {
    tall: [() => ['The thief was very tall. <b>Taller than</b> most of the guests.', 'Pencuri sangat tinggi. <b>Lebih tinggi daripada</b> kebanyakan tamu.', 'comparison']],
    short: [() => ['The thief was quite short. <b>Shorter than</b> most of the guests.', 'Pencuri cukup pendek. <b>Lebih pendek daripada</b> kebanyakan tamu.', 'comparison']],
    medium: [() => ['The thief was <b>not very tall and not very short</b>. Medium height.', 'Pencuri tidak terlalu tinggi dan tidak terlalu pendek. Tingginya sedang.', 'descriptive']],
    not: [(v) => [`The thief <b>wasn't</b> ${v}.`, `Pencuri <b>tidak</b> ${v === 'tall' ? 'tinggi' : 'pendek'}.`, 'descriptive']],
  },
  shoes: {
    is: [(v) => [`The thief <b>was wearing</b> ${SHOE_EN[v]}.`, `Pencuri <b>sedang memakai</b> ${SHOE_ID[v]}.`, 'past_cont']],
    not: [(v) => [`The thief <b>wasn't wearing</b> ${SHOE_EN[v]}.`, `Pencuri <b>tidak</b> memakai ${SHOE_ID[v]}.`, 'past_cont']],
  },
  neck: {
    is: [(v) => [`The thief <b>was wearing</b> ${NECK_EN[v]}.`, `Pencuri <b>sedang memakai</b> ${NECK_ID[v]}.`, 'past_cont']],
    none: [() => ['There <b>was</b> nothing around the thief\'s neck. No tie, no scarf.', 'Tidak ada apa-apa di leher pencuri. Tanpa dasi, tanpa syal.', 'simple_past']],
    not: [(v) => [`The thief <b>didn't wear</b> ${NECK_EN[v]}.`, `Pencuri <b>tidak</b> memakai ${NECK_ID[v]}.`, 'simple_past']],
  },
  gender: { m: [() => ['I <b>heard</b> a man\'s voice. The thief <b>was</b> a man.', 'Aku mendengar suara laki-laki. Pencurinya laki-laki.', 'simple_past']], f: [() => ['I <b>heard</b> a woman\'s voice. The thief <b>was</b> a woman.', 'Aku mendengar suara perempuan. Pencurinya perempuan.', 'simple_past']] },
};

const T11 = {
  coat: {
    is: [
      (v) => [`${cap(an(v))} thread <b>was found</b> on the broken glass. It <b>was torn</b> from the thief's coat.`, `Seutas benang ${idc(v)} <b>ditemukan</b> di kaca yang pecah. Benang itu <b>sobek</b> dari mantel pencuri.`, 'passive', 'Kalimat pasif: benang dari mantel pencuri berwarna ini, jadi mantel pencuri berwarna itu.'],
      (v) => [`<b>Because</b> the thief's coat was bright ${v}, I could see it in the dark.`, `<b>Karena</b> mantel pencuri berwarna ${idc(v)} terang, aku bisa melihatnya dalam gelap.`, 'cause_effect'],
    ],
    not: [
      (v) => [`No ${v} clothes <b>were seen</b> on the CCTV that night. The thief's coat was a different colour.`, `Tidak ada pakaian ${idc(v)} yang <b>terlihat</b> di CCTV malam itu. Warna mantel pencuri berbeda.`, 'passive'],
      (v) => [`If the thief's coat <b>were</b> ${v}, I <b>would remember</b> it: ${v} is my favourite colour!`, `Seandainya mantel pencuri berwarna ${idc(v)}, aku pasti mengingatnya: ${idc(v)} itu warna favoritku!`, 'conditional12', 'Conditional tipe 2 = pengandaian yang tidak nyata. Saksi tidak mengingat warna itu, jadi mantelnya BUKAN warna itu.'],
    ],
  },
  hat: {
    is: [(v) => [`The thief's face <b>was hidden</b> by ${HAT_EN[v]}.`, `Wajah pencuri <b>tertutup</b> oleh ${HAT_ID[v]}.`, 'passive']],
    none: [() => [`<b>Because</b> the thief wasn't wearing a hat, their head <b>was lit</b> by the moonlight.`, '<b>Karena</b> pencuri tidak memakai topi, kepalanya <b>tersinari</b> cahaya bulan.', 'cause_effect']],
    not: [(v) => [`The thief <b>was filmed</b> by the CCTV, and no ${HAT_EN[v].replace(/^an? /, '')} <b>was seen</b> on their head.`, `Pencuri <b>terekam</b> CCTV, dan tidak ada ${HAT_ID[v]} yang <b>terlihat</b> di kepalanya.`, 'passive']],
  },
  hair: {
    is: [(v) => [`<b>Because of</b> the thief's ${v} hair, I recognised them from far away.`, `<b>Karena</b> rambut ${idc(v)} pencuri, aku bisa mengenalinya dari jauh.`, 'cause_effect'], (v) => [`Some ${v} hairs <b>were left</b> on the glass case by the thief.`, `Beberapa helai rambut ${idc(v)} <b>tertinggal</b> di etalase kaca oleh pencuri.`, 'passive']],
    bald: [() => ['<b>Due to</b> the light on the thief\'s bald head, I could see them clearly.', '<b>Karena</b> cahaya di kepala botak pencuri, aku bisa melihatnya dengan jelas.', 'cause_effect']],
    not: [(v) => [`Some ${v} hairs <b>were found</b>, but they <b>were left</b> by a visitor. The thief's hair is NOT ${v}.`, `Beberapa rambut ${idc(v)} <b>ditemukan</b>, tetapi itu <b>ditinggalkan</b> pengunjung. Rambut pencuri BUKAN ${idc(v)}.`, 'passive']],
  },
  glasses: {
    yes: [() => ['The thief <b>stopped to clean</b> their glasses before running away.', 'Pencuri <b>berhenti untuk membersihkan</b> kacamatanya sebelum kabur.', 'gerund_inf', '"Stop to + V" = berhenti UNTUK melakukan sesuatu. Jadi pencuri memakai kacamata.']],
    no: [() => ['No glasses <b>were seen</b> on the thief\'s face in the CCTV picture.', 'Tidak ada kacamata yang <b>terlihat</b> di wajah pencuri pada gambar CCTV.', 'passive']],
  },
  bag: {
    is: [(v) => v === 'camera' ? ['The thief <b>kept taking</b> photos of the alarm with a camera.', 'Pencuri <b>terus memotret</b> alarm dengan kamera.', 'gerund_inf'] : [`{item} <b>was put</b> into ${BAG_EN[v]} by the thief.`, `{itemId} <b>dimasukkan</b> ke dalam ${BAG_ID[v]} oleh pencuri.`, 'passive']],
    none: [() => ['Nothing <b>was carried</b> by the thief. Their hands were empty.', 'Tidak ada barang yang <b>dibawa</b> pencuri. Tangannya kosong.', 'passive']],
    not: [(v) => [`The thief <b>avoided bringing</b> ${BAG_EN[v]}. It was too easy to see.`, `Pencuri <b>menghindari membawa</b> ${BAG_ID[v]}. Terlalu mudah terlihat.`, 'gerund_inf', '"Avoid + V-ing" = menghindari melakukan sesuatu. Jadi pencuri TIDAK membawanya.']],
  },
  height: {
    tall: [() => ['The top of the case <b>was reached</b> easily by the thief, without a ladder.', 'Bagian atas etalase <b>dijangkau</b> pencuri dengan mudah, tanpa tangga.', 'passive', 'Bisa menjangkau tempat tinggi tanpa tangga artinya pencuri tinggi.']],
    short: [() => ['A chair <b>was used</b> by the thief to reach the case. The thief must be short.', 'Sebuah kursi <b>dipakai</b> pencuri untuk menjangkau etalase. Pencurinya pasti pendek.', 'passive']],
    medium: [() => ['The thief was of average height: <b>neither</b> tall <b>nor</b> short.', 'Tinggi pencuri rata-rata: <b>tidak</b> tinggi dan <b>tidak</b> pendek.', 'descriptive']],
    not: [(v) => v === 'tall' ? ["There is a small ladder next to the case. If the thief <b>were</b> tall, they <b>wouldn't need</b> it!", 'Ada tangga kecil di samping etalase. Seandainya pencuri tinggi, ia tidak akan membutuhkannya!', 'conditional12', 'Conditional tipe 2 = tidak nyata. Kenyataannya pencuri TIDAK tinggi.'] : ["The thief took a key from the highest shelf. If they <b>were</b> short, they <b>couldn't reach</b> that shelf!", 'Pencuri mengambil kunci dari rak paling atas. Seandainya ia pendek, ia tidak bisa menjangkau rak itu!', 'conditional12', 'Conditional tipe 2 = tidak nyata. Kenyataannya pencuri TIDAK pendek.']],
  },
  shoes: {
    is: [(v) => [`${cap(SHOE_PRINT[v])} prints <b>were found</b> in the mud near the window.`, `Jejak ${SHOE_ID[v]} <b>ditemukan</b> di lumpur dekat jendela.`, 'passive']],
    not: [(v) => [`The thief <b>wasn't wearing</b> ${SHOE_EN[v]}: the footprints <b>were found</b>, and they were completely different.`, `Pencuri tidak memakai ${SHOE_ID[v]}: jejak kakinya <b>ditemukan</b> dan bentuknya sangat berbeda.`, 'passive']],
  },
  neck: {
    is: [(v) => v === 'scarf' ? ['The thief\'s mouth <b>was covered</b> by a scarf.', 'Mulut pencuri <b>ditutupi</b> syal.', 'passive'] : ['A tie <b>was worn</b> by the thief. It was flying as they ran.', 'Sebuah dasi <b>dipakai</b> pencuri. Dasinya berkibar saat ia berlari.', 'passive']],
    none: [() => ['Nothing <b>was worn</b> around the thief\'s neck.', 'Tidak ada yang <b>dipakai</b> di leher pencuri.', 'passive']],
    not: [(v) => [`No ${v} <b>was worn</b> by the thief.`, `Tidak ada ${NECK_ID[v]} yang <b>dipakai</b> pencuri.`, 'passive']],
  },
  gender: { m: [() => ['A man\'s voice <b>was heard</b> on the security radio.', 'Suara laki-laki <b>terdengar</b> di radio keamanan.', 'passive']], f: [() => ['A woman\'s voice <b>was heard</b> on the security radio.', 'Suara perempuan <b>terdengar</b> di radio keamanan.', 'passive']] },
};

const T12 = {
  coat: {
    is: [
      (v) => [`The thief <b>must have been wearing</b> ${an(v)} coat: there is ${v} fabric on the window.`, `Pencuri <b>pasti memakai</b> mantel ${idc(v)}: ada kain ${idc(v)} di jendela.`, 'deduction', '"Must have + V3" = kesimpulan yang hampir pasti tentang masa lalu.'],
      (v) => [`The person <b>who</b> broke the glass was wearing ${an(v)} coat.`, `Orang <b>yang</b> memecahkan kaca itu memakai mantel ${idc(v)}.`, 'relative'],
    ],
    not: [
      (v) => [`The thief <b>can't have been wearing</b> ${an(v)} coat. The camera would have shown it.`, `Pencuri <b>tidak mungkin memakai</b> mantel ${idc(v)}. Kamera pasti merekamnya.`, 'deduction', '"Can\'t have + V3" = tidak mungkin terjadi. Jadi mantelnya BUKAN warna itu.'],
      (v) => [`If the thief <b>had worn</b> ${an(v)} coat, I <b>would have noticed</b> it.`, `Seandainya pencuri memakai mantel ${idc(v)}, aku pasti sudah melihatnya.`, 'conditional3', 'Conditional tipe 3 = pengandaian masa lalu yang TIDAK terjadi. Jadi mantelnya BUKAN warna itu.'],
    ],
  },
  hat: {
    is: [(v) => [`If the thief <b>hadn't been wearing</b> ${HAT_EN[v]}, I <b>would have seen</b> their hair.`, `Seandainya pencuri tidak memakai ${HAT_ID[v]}, aku pasti sudah melihat rambutnya.`, 'conditional3', 'Conditional tipe 3 negatif = kenyataannya pencuri MEMAKAI topi itu.']],
    none: [() => ["If the thief <b>had worn</b> a hat, I <b>wouldn't have seen</b> their head so clearly.", 'Seandainya pencuri memakai topi, aku tidak akan melihat kepalanya sejelas itu.', 'conditional3', 'Conditional tipe 3 = tidak terjadi. Kenyataannya pencuri TIDAK memakai topi.']],
    not: [(v) => [`The thief <b>can't have worn</b> ${HAT_EN[v]}: it would have touched the laser beam.`, `Pencuri <b>tidak mungkin memakai</b> ${HAT_ID[v]}: topinya pasti menyentuh sinar laser.`, 'deduction']],
  },
  hair: {
    is: [(v) => [`<b>I wish I had seen</b> the face, but I only saw ${v} hair.`, `<b>Andai saja aku melihat</b> wajahnya, tapi aku hanya melihat rambut ${idc(v)}.`, 'wish', '"Wish + past perfect" = menyesal tentang masa lalu. Yang benar-benar terlihat: rambutnya.'], (v) => [`<b>Although</b> the lights were off, the thief's ${v} hair was easy to see.`, `<b>Meskipun</b> lampu mati, rambut ${idc(v)} pencuri mudah terlihat.`, 'concession']],
    bald: [() => ['<b>Although</b> it was dark, I could see that the thief was completely bald.', '<b>Meskipun</b> gelap, aku bisa melihat bahwa pencuri benar-benar botak.', 'concession']],
    not: [(v) => [`A visitor <b>said that</b> the thief's hair <b>wasn't</b> ${v}.`, `Seorang pengunjung <b>mengatakan bahwa</b> rambut pencuri <b>bukan</b> ${idc(v)}.`, 'reported']],
  },
  glasses: {
    yes: [() => ['A waiter <b>told me that</b> the thief <b>had been wearing</b> glasses.', 'Seorang pelayan <b>memberitahuku bahwa</b> pencuri <b>memakai</b> kacamata.', 'reported']],
    no: [() => ['If the thief <b>had been wearing</b> glasses, the camera flash <b>would have reflected</b> on them. It didn\'t.', 'Seandainya pencuri memakai kacamata, kilat kamera pasti memantul. Ternyata tidak.', 'conditional3', 'Conditional tipe 3 = tidak terjadi. Jadi pencuri TIDAK berkacamata.']],
  },
  bag: {
    is: [(v) => [`The thief, <b>whose</b> ${v} looked heavy, walked slowly to the exit.`, `Pencuri, <b>yang</b> ${BAG_ID[v]}-nya tampak berat, berjalan pelan ke pintu keluar.`, 'relative', '"Whose" menunjukkan kepemilikan: barang itu milik si pencuri.']],
    none: [() => ['The thief <b>must have had</b> empty hands. I saw them clearly.', 'Pencuri <b>pasti</b> bertangan kosong. Aku melihatnya dengan jelas.', 'deduction']],
    not: [(v) => [`The thief <b>can't have been carrying</b> ${BAG_EN[v]}: the gap in the fence is too narrow.`, `Pencuri <b>tidak mungkin membawa</b> ${BAG_ID[v]}: celah pagarnya terlalu sempit.`, 'deduction']],
  },
  height: {
    tall: [() => ['The thief <b>must have been</b> very tall: the fingerprints are at the top of the glass.', 'Pencuri <b>pasti</b> sangat tinggi: sidik jarinya ada di bagian atas kaca.', 'deduction']],
    short: [() => ['The thief <b>must be</b> short; the fingerprints are very low on the glass.', 'Pencuri <b>pasti</b> pendek; sidik jarinya sangat rendah di kaca.', 'deduction']],
    medium: [() => ['A waiter <b>said that</b> the thief <b>had been</b> neither tall nor short.', 'Seorang pelayan <b>mengatakan bahwa</b> pencuri tidak tinggi dan tidak pendek.', 'reported']],
    not: [(v) => v === 'tall' ? ["The thief <b>can't be</b> tall: they walked under the low laser without touching it.", 'Pencuri <b>tidak mungkin</b> tinggi: ia berjalan di bawah laser rendah tanpa menyentuhnya.', 'deduction'] : ["The thief <b>can't be</b> short: they reached the top shelf without a chair.", 'Pencuri <b>tidak mungkin</b> pendek: ia menjangkau rak atas tanpa kursi.', 'deduction']],
  },
  shoes: {
    is: [(v) => [`<b>By the time</b> we arrived, the thief <b>had left</b> ${SHOE_PRINT[v]} prints in the wet paint.`, `<b>Saat</b> kami tiba, pencuri <b>sudah meninggalkan</b> jejak ${SHOE_ID[v]} di cat basah.`, 'past_perfect']],
    not: [(v) => [`If the thief <b>had worn</b> ${SHOE_EN[v]}, we <b>would have found</b> ${SHOE_PRINT[v]} prints. We didn't.`, `Seandainya pencuri memakai ${SHOE_ID[v]}, kami pasti menemukan jejaknya. Ternyata tidak.`, 'conditional3', 'Conditional tipe 3 = tidak terjadi. Jadi pencuri TIDAK memakai sepatu itu.']],
  },
  neck: {
    is: [(v) => v === 'scarf' ? ['<b>Despite</b> the warm night, the thief was wearing a scarf.', '<b>Meskipun</b> malamnya hangat, pencuri memakai syal.', 'concession'] : ['The person <b>who</b> ran past me was wearing a tie.', 'Orang <b>yang</b> berlari melewatiku memakai dasi.', 'relative']],
    none: [() => ['<b>Although</b> I looked carefully, I saw no tie or scarf on the thief.', '<b>Meskipun</b> aku melihat dengan teliti, tidak ada dasi atau syal pada pencuri.', 'concession']],
    not: [(v) => [`The thief <b>can't have worn</b> ${NECK_EN[v]}.`, `Pencuri <b>tidak mungkin memakai</b> ${NECK_ID[v]}.`, 'deduction']],
  },
  gender: { m: [() => ['A waitress <b>said that</b> she <b>had heard</b> a man\'s voice.', 'Seorang pramusaji <b>mengatakan bahwa</b> ia mendengar suara laki-laki.', 'reported']], f: [() => ['A waitress <b>said that</b> she <b>had heard</b> a woman\'s voice.', 'Seorang pramusaji <b>mengatakan bahwa</b> ia mendengar suara perempuan.', 'reported']] },
};

function templateFor(c, grade) {
  const T = grade >= 12 ? T12 : grade === 11 ? T11 : T10;
  const set = T[c.attr] || T10[c.attr];
  const v = c.value;
  let list;
  if (c.attr === 'glasses') list = set[v];
  else if (c.attr === 'gender') list = set[v];
  else if (c.attr === 'height') list = c.type === 'not' ? set.not : set[v];
  else if (c.type === 'not') list = set.not;
  else if (v === 'none') list = set.none;
  else if (v === 'bald') list = set.bald;
  else list = set.is;
  if (!list) list = T10[c.attr][c.type === 'not' ? 'not' : (v === 'none' ? 'none' : v === 'bald' ? 'bald' : 'is')];
  return pick(list)(v);
}

/** Self-comparison clue: the witness compares the thief with themselves. */
function selfClue(c, w) {
  if (c.type !== 'is') return null;
  if (c.attr === 'coat') { w.coat = c.value; return ["The thief's coat was <b>the same colour as</b> mine! Look at me.", 'Mantel pencuri <b>sama warnanya dengan</b> punyaku! Lihat aku.', 'comparison', 'Lihat warna mantel saksi ini: warnanya sama dengan mantel pencuri.']; }
  if (c.attr === 'hair' && c.value !== 'bald' && !w.uniformHat && w.style !== 'hijab') { w.hair = c.value; fixCosmetics(w); return ['The thief had <b>the same hair colour as</b> me.', 'Warna rambut pencuri <b>sama dengan</b> rambutku.', 'comparison', 'Lihat warna rambut saksi ini.']; }
  if (c.attr === 'height') {
    w.height = 'medium';
    if (c.value === 'tall') return ["I'm of average height, and the thief was <b>taller than</b> me.", 'Tinggiku sedang, dan pencuri <b>lebih tinggi daripada</b> aku.', 'comparison', 'Saksi ini bertinggi sedang. Lebih tinggi darinya = tinggi.'];
    if (c.value === 'short') return ["I'm of average height, and the thief was <b>shorter than</b> me.", 'Tinggiku sedang, dan pencuri <b>lebih pendek daripada</b> aku.', 'comparison', 'Saksi ini bertinggi sedang. Lebih pendek darinya = pendek.'];
    return ["I'm of average height, and the thief was <b>as tall as</b> me.", 'Tinggiku sedang, dan pencuri <b>setinggi</b> aku.', 'comparison', 'Saksi ini bertinggi sedang, jadi pencuri juga sedang.'];
  }
  return null;
}

/* ---------- case generation ---------- */
function makeClue(attr, culprit, notChance) {
  const v = culprit[attr];
  const targets = NOT_OK[attr];
  if (targets && Math.random() < notChance && !(attr === 'hair' && v === 'bald')) {
    const opts = targets.filter((x) => x !== v);
    if (opts.length) return { attr, type: 'not', value: pick(opts) };
  }
  return { attr, type: 'is', value: v };
}
function matches(p, c) { return c.type === 'is' ? p[c.attr] === c.value : p[c.attr] !== c.value; }
function satisfy(d, c, culprit) {
  if (c.type === 'is') d[c.attr] = c.value;
  else if (d[c.attr] === c.value) d[c.attr] = culprit[c.attr];
}
function violate(d, c, culprit) {
  if (c.type === 'is') d[c.attr] = pick(ATTR_VALUES[c.attr].filter((x) => x !== culprit[c.attr]));
  else d[c.attr] = c.value;
}
function repair(d, keepAttrs) {
  // make person valid without touching clue attributes if possible
  for (let i = 0; i < 20 && !validPerson(d); i++) {
    if (d.hair === 'bald' && d.gender === 'f') { if (!keepAttrs.includes('gender')) d.gender = 'm'; else if (!keepAttrs.includes('hair')) d.hair = pick(['black', 'brown', 'blond', 'red', 'gray']); else return false; }
    if (d.hair === 'bald' && d.hat !== 'none') { if (!keepAttrs.includes('hat')) d.hat = 'none'; else if (!keepAttrs.includes('hair')) d.hair = pick(['black', 'brown', 'blond', 'red', 'gray']); else return false; }
  }
  return validPerson(d);
}

function generateSuspects(lv) {
  const grade = lv.grade;
  for (let tries = 0; tries < 4000; tries++) {
    const culprit = randomPerson();
    let pool = CLUE_ATTRS[grade].slice();
    if (lv.uv && !pool.includes('shoes')) pool.push('shoes');
    let attrs = shuffle(pool).slice(0, lv.clues);
    if (lv.uv && !attrs.includes('shoes')) attrs[attrs.length - 1] = 'shoes';
    const clues = attrs.map((a) => makeClue(a, culprit, lv.notChance));
    // liar: an extra confirming clue + a lie on one attribute
    let lie = null;
    if (lv.liar) {
      const la = attrs.find((a) => LIE_ATTRS.includes(a) && clues[attrs.indexOf(a)].type === 'is' && culprit[a] !== 'none');
      if (!la) continue;
      const lieVal = pick(ATTR_VALUES[la].filter((x) => x !== culprit[la] && x !== 'none' && x !== 'bald'));
      clues.push({ attr: la, type: 'not', value: lieVal, confirm: true });
      lie = { attr: la, type: 'is', value: lieVal, lie: true };
    }
    const realClues = clues.filter((c) => !c.confirm);
    const n = realClues.length;
    let assign = shuffle(realClues.map((_, i) => i));
    while (assign.length < lv.suspects - 1) assign.push(rand(n));
    assign = shuffle(assign).slice(0, lv.suspects - 1);
    if (new Set(assign).size < Math.min(n, lv.suspects - 1)) continue;
    const decoys = [];
    let ok = true;
    for (let k = 0; k < assign.length; k++) {
      const bi = assign[k];
      const d = randomPerson();
      realClues.forEach((c, i) => { if (i !== bi) satisfy(d, c, culprit); });
      violate(d, realClues[bi], culprit);
      // the trap: one decoy matches the lie
      if (lie && k === 0) { d[lie.attr] = lie.value; realClues.forEach((c) => { if (c.attr !== lie.attr) satisfy(d, c, culprit); }); }
      if (!repair(d, attrs)) { ok = false; break; }
      fixCosmetics(d);
      decoys.push(d);
    }
    if (!ok) continue;
    const all = clues.concat(lie ? [lie] : []);
    const truths = all.filter((c) => !c.lie);
    // exactly one suspect (the culprit) matches every true clue
    if (!truths.every((c) => matches(culprit, c))) continue;
    if (decoys.some((d) => truths.every((c) => matches(d, c)))) continue;
    // every clue removes at least one decoy (except the confirming clue)
    if (!realClues.every((c) => decoys.some((d) => !matches(d, c)))) continue;
    const people = [culprit, ...decoys];
    if (people.some((a, i) => people.some((b, j) => i < j && sameLook(a, b)))) continue;
    fixCosmetics(culprit);
    return { culprit, decoys, clues: shuffle(clues), lie };
  }
  return null;
}

function nameGuests(people) {
  const mN = shuffle(NAMES_M), fN = shuffle(NAMES_F), jobs = shuffle(JOBS), al = shuffle(ALIBIS);
  people.forEach((p, i) => {
    p.name = p.gender === 'f' ? fN.pop() : mN.pop();
    p.job = jobs[i % jobs.length];
    p.alibi = al[i % al.length];
    p.packColor = pick(['#3a5a40', '#5a3a6a', '#2f4f7a', '#7a3a2a']);
    p.capColor = pick(['#2c2c34', '#7a1f2b', '#1e3a6a']);
    p.beretColor = pick(['#a32638', '#1e2b52', '#2a2a2a']);
    p.fedoraColor = pick(['#4b3a2a', '#2a2a30', '#5a4a3a']);
  });
}

/* ---------- evidence documents ---------- */
// plan phrases written by the thief (future), used in chats, emails, letters, voicemails, invisible ink
function planPhrase(c, item) {
  const v = c.value, not = c.type === 'not';
  switch (c.attr) {
    case 'coat': return not ? [`I'm <b>not going to</b> wear my ${v} coat. Everybody knows it.`, `Aku <b>tidak akan</b> memakai mantel ${idc(v)}-ku. Semua orang mengenalinya.`, `Which coat will the writer NOT wear?`] : [`I'm <b>going to</b> wear my ${v} coat, so you can find me.`, `Aku <b>akan</b> memakai mantel ${idc(v)}-ku supaya kamu bisa menemukanku.`, 'What colour coat will the writer wear?'];
    case 'hat': if (v === 'none') return ["I <b>won't</b> wear a hat tonight. Hats are suspicious.", 'Aku <b>tidak akan</b> memakai topi malam ini. Topi itu mencurigakan.', 'What will the writer wear on their head?'];
      return not ? [`I <b>won't</b> wear my ${HAT_EN[v].replace(/^an? /, '')}. It's too easy to remember.`, `Aku <b>tidak akan</b> memakai ${HAT_ID[v]}-ku. Terlalu mudah diingat.`, 'Which hat will the writer NOT wear?'] : [`I'll wear ${HAT_EN[v]} so the cameras can't see my face.`, `Aku akan memakai ${HAT_ID[v]} supaya kamera tidak bisa melihat wajahku.`, 'What will the writer wear on their head?'];
    case 'hair': if (v === 'bald') return ["Don't look for hair. I shaved my head yesterday! I'm bald now.", 'Jangan cari rambutku. Aku mencukur habis kepalaku kemarin! Sekarang aku botak.', "What does the writer's head look like now?"];
      return not ? [`My hair isn't ${v} any more, so don't look for ${v} hair.`, `Rambutku sudah bukan ${idc(v)} lagi, jadi jangan cari rambut ${idc(v)}.`, "What colour is the writer's hair NOT?"] : [`Remember: I dyed my hair ${v} last week.`, `Ingat: aku mewarnai rambutku jadi ${idc(v)} minggu lalu.`, "What colour is the writer's hair now?"];
    case 'glasses': return v === 'yes' ? ["I'll wear my glasses. I can't read the alarm code without them.", 'Aku akan memakai kacamataku. Aku tidak bisa membaca kode alarm tanpanya.', 'Will the writer wear glasses?'] : ["I'm not going to wear my glasses tonight. I'll wear contact lenses.", 'Aku tidak akan memakai kacamata malam ini. Aku akan memakai lensa kontak.', 'Will the writer wear glasses?'];
    case 'bag': if (v === 'none') return [`I won't bring a bag. I'll hide ${item} under my coat.`, `Aku tidak akan membawa tas. Aku akan menyembunyikannya di balik mantelku.`, 'What will the writer carry?'];
      return not ? [`I won't bring my ${v}. The guards would check it.`, `Aku tidak akan membawa ${BAG_ID[v]}-ku. Satpam pasti memeriksanya.`, 'What will the writer NOT bring?'] : [`I'll bring ${BAG_EN[v]} for ${item}.`, `Aku akan membawa ${BAG_ID[v]} untuk barang itu.`, 'What will the writer bring?'];
    case 'neck': if (v === 'none') return ["I won't wear a tie or a scarf. They could get caught in the door.", 'Aku tidak akan memakai dasi atau syal. Bisa tersangkut di pintu.', "What will the writer wear around their neck?"];
      return not ? [`I won't wear my ${v} tonight.`, `Aku tidak akan memakai ${NECK_ID[v]}-ku malam ini.`, 'What will the writer NOT wear?'] : [`I'll wear ${NECK_EN[v]}, like a normal guest.`, `Aku akan memakai ${NECK_ID[v]}, seperti tamu biasa.`, 'What will the writer wear around their neck?'];
    case 'shoes': {
      const bad = { sneakers: ['They squeak on the marble floor.', 'Bunyinya berdecit di lantai marmer.'], boots: ["They're too loud on the marble floor.", 'Terlalu berisik di lantai marmer.'], loafers: ["They're slippery on the marble floor.", 'Licin di lantai marmer.'] }[v];
      const good = { sneakers: ["They're perfect for running.", 'Cocok untuk berlari.'], boots: ["They're perfect for the muddy garden.", 'Cocok untuk taman yang berlumpur.'], loafers: ['They match my best suit.', 'Serasi dengan setelan terbaikku.'] }[v];
      return not ? [`I won't wear my ${v}. ${bad[0]}`, `Aku tidak akan memakai ${SHOE_ID[v]}-ku. ${bad[1]}`, 'Which shoes will the writer NOT wear?'] : [`I'll wear my ${v}. ${good[0]}`, `Aku akan memakai ${SHOE_ID[v]}-ku. ${good[1]}`, 'Which shoes will the writer wear?'];
    }
    case 'height': if (not) return v === 'tall' ? ["I'm not tall, so I can hide behind the big statue.", 'Aku tidak tinggi, jadi aku bisa bersembunyi di balik patung besar.', 'How tall is the writer?'] : ["I'm not short, so I can reach the case without a chair.", 'Aku tidak pendek, jadi aku bisa menjangkau etalase tanpa kursi.', 'How tall is the writer?'];
      return v === 'tall' ? ["You'll see me easily: I'm the tallest person at the party.", 'Kamu akan mudah melihatku: aku orang paling tinggi di pesta.', 'How tall is the writer?'] : v === 'short' ? ["I'm short, so nobody will see me behind the piano.", 'Aku pendek, jadi tidak ada yang melihatku di balik piano.', 'How tall is the writer?'] : ["I'm not tall and not short, so nobody will notice me.", 'Aku tidak tinggi dan tidak pendek, jadi tidak ada yang memperhatikanku.', 'How tall is the writer?'];
    case 'gender': return v === 'f' ? ["Look for me: I'm the woman near the buffet.", 'Cari aku: aku perempuan di dekat meja prasmanan.', 'Is the writer a man or a woman?'] : ["Look for me: I'm the man near the buffet.", 'Cari aku: aku laki-laki di dekat meja prasmanan.', 'Is the writer a man or a woman?'];
  }
  return ['...', '...', '?'];
}
function answerOptions(c) {
  // options for a document question: short labels, the right one first (shuffled later)
  const v = c.value, a = c.attr;
  const lab = {
    coat: (x) => cap(x), hat: (x) => x === 'none' ? 'Nothing (no hat)' : cap(HAT_EN[x].replace(/^an? /, '')), hair: (x) => x === 'bald' ? 'No hair (bald)' : cap(x),
    glasses: (x) => x === 'yes' ? 'Yes, glasses' : 'No glasses', bag: (x) => x === 'none' ? 'Nothing' : cap(BAG_EN[x].replace(/^an? /, '')),
    neck: (x) => x === 'none' ? 'Nothing' : cap(NECK_EN[x].replace(/^an? /, '')), shoes: (x) => cap(SHOE_EN[x]), height: (x) => cap(x), gender: (x) => x === 'f' ? 'A woman' : 'A man',
  }[a];
  let vals = ATTR_VALUES[a].slice();
  if (a === 'hair' && c.type === 'not') vals = vals.filter((x) => x !== 'bald');
  if (a === 'height' && c.type === 'not') return shuffle([{ label: v === 'tall' ? 'Not tall' : 'Not short', ok: true }, { label: v === 'tall' ? 'Very tall' : 'Very short', ok: false }, { label: 'The text does not say', ok: false }]);
  const others = shuffle(vals.filter((x) => x !== v)).slice(0, 3);
  return shuffle([{ label: lab(v), ok: true }, ...others.map((x) => ({ label: lab(x), ok: false }))]);
}

function chooseEvidenceType(c, lv, used) {
  const vis = ['coat', 'hat', 'hair', 'glasses', 'bag'];
  if (c.attr === 'shoes' && c.type === 'is' && lv.uv && !used.includes('footprint')) return 'footprint';
  const opts = [];
  if (c.type === 'is' && vis.includes(c.attr) && c.value !== 'none' && !(c.attr === 'glasses' && c.value === 'no') && !used.includes('cctv')) opts.push('cctv');
  if (c.attr === 'coat' && c.type === 'is' && !used.includes('fiber')) opts.push('fiber');
  if (lv.grade >= 11 && !used.includes('voicemail')) opts.push('voicemail');
  if (lv.uv && !used.includes('ink')) opts.push('ink');
  if (!used.includes('letter') || !opts.length) opts.push('letter');
  return pick(opts);
}

const EV_INFO = {
  cctv:      { icon: 'cctv', title: 'CCTV recording', titleId: 'Rekaman CCTV', where: 'monitor' },
  fiber:     { icon: 'micro', title: 'Lab report: a fibre', titleId: 'Laporan lab: serat kain' },
  footprint: { icon: 'foot', title: 'Hidden footprints', titleId: 'Jejak kaki tersembunyi' },
  voicemail: { icon: 'phone', title: 'A lost phone', titleId: 'Ponsel yang hilang' },
  ink:       { icon: 'pen', title: 'Invisible message', titleId: 'Pesan tak terlihat' },
  letter:    { icon: 'mail', title: 'A secret message', titleId: 'Pesan rahasia' },
};

function buildDocument(ev, c, lv, item, accomplice) {
  const [en, id, q] = planPhrase(c, item);
  const g = lv.grade;
  // only the accomplice's initial: a clue, not the answer
  const initial = accomplice ? accomplice.name.split(' ').pop()[0] : 'J';
  const to = accomplice ? initial + '.' : initial;
  if (ev.type === 'letter') {
    if (g === 10) {
      ev.genre = 'Text messages (chat)';
      ev.lines = [
        ['Unknown', 'Are you ready for tonight? \u{1F440}', 'Sudah siap untuk nanti malam?'],
        ['Me', en, id],
        ['Unknown', 'OK. I\'ll switch off the alarm at 9:40.', 'Oke. Aku akan mematikan alarm jam 9.40.'],
        ['Me', 'Delete these messages!', 'Hapus pesan-pesan ini!'],
      ];
    } else if (g === 11) {
      ev.genre = 'Email';
      ev.email = { from: 'shadow_99@mail.com', to: `staff.${initial.toLowerCase()}@museumnet.id`, subject: 'Tonight', body: [`Dear ${to},`, `The plan is ready. The power will be cut at 9:40 p.m. ${en}`, 'The back door will be left open by you. Please don\'t be late.', 'Best regards,<br>S.'], bodyId: [`${to} yang baik,`, `Rencana sudah siap. Listrik akan diputus jam 21.40. ${id}`, 'Pintu belakang akan kamu biarkan terbuka. Jangan terlambat.', 'Salam,<br>S.'] };
    } else {
      ev.genre = 'Torn letter';
      ev.letter = { body: [`${to},`, `Yesterday you asked me how you would recognise me. ${en}`, 'By the time the guards notice, I will have left the building. If anything goes wrong, burn this letter.'], bodyId: [`${to},`, `Kemarin kamu bertanya bagaimana kamu akan mengenaliku. ${id}`, 'Saat para penjaga sadar, aku sudah meninggalkan gedung. Jika ada yang salah, bakar surat ini.'] };
    }
  } else if (ev.type === 'voicemail') {
    ev.genre = 'Voicemail (listening)';
    ev.speech = `Hi, it's me. Listen carefully. ${stripTags(en)} We meet at nine forty, near the ${pick(['piano', 'fountain', 'big statue', 'buffet'])}. Don't call me back.`;
    ev.voiceG = c.attr === 'gender' ? (c.type === 'not' ? (c.value === 'm' ? 'f' : 'm') : c.value) : 'f';
    ev.disguised = c.attr !== 'gender'; // the voice itself is not a clue
    ev.speechId = `Hai, ini aku. Dengarkan baik-baik. ${stripTags(id)} Kita bertemu jam 21.40. Jangan telepon balik.`;
  } else if (ev.type === 'ink') {
    ev.genre = 'Invisible ink note';
    ev.note = en; ev.noteId = id;
  }
  ev.q = q;
  ev.options = answerOptions(c);
  ev.fact = factText(c.attr, c.type, c.value);
  ev.quote = [en, id];
}

/* ---------- case report (fill in the recount) ---------- */
function buildReport(lv, cs, win, variant) {
  const item = ITEM_NAME[lv.item][0], room = ROOM[lv.room].name, nm = cs.culprit.name, det = cs.detective;
  const n = cs.clueCount || 0, clues = n === 0 ? 'no clues' : n === 1 ? '1 clue' : `${n} clues`;
  const B = (opts, ans, why) => ({ opts, ans, why });
  const v = variant == null ? rand(2) : variant;
  const who = B(['who', 'which', 'what'], 0, 'Untuk orang, gunakan <b>who</b>.');

  if (lv.grade === 10) {
    if (v === 1) return {
      title: 'Case report · Recount text',
      parts: [
        `Last night, the lights went out while the band `, B(['was playing', 'were playing', 'is playing'], 0, '<b>While</b> + Past Continuous; "the band" tunggal: was playing.'),
        ` in the lobby. Somebody quietly `, B(['opened', 'opens', 'opening'], 0, 'Kejadian lampau memakai <b>Simple Past</b>: opened.'),
        ` the glass case in the ${room} and `, B(['took', 'taken', 'taking'], 0, 'Simple Past dari take adalah <b>took</b> (taken = V3).'),
        ` ${item}. Detective ${det} `, B(['asked', 'asks', 'was ask'], 0, 'Simple Past: <b>asked</b>.'),
        ` the staff many questions. The thief was ${nm}, a guest `, B(['who', 'which', 'whose'], 0, 'Orang sebagai subjek: <b>who</b> thought...'),
        win ? ` thought nobody was watching.` : ` escaped that night.`,
      ],
    };
    return {
      title: 'Case report · Recount text',
      parts: [
        `Last night, ${item} `, B(['disappeared', 'disappears', 'disappearing'], 0, 'Kejadian lampau (last night) memakai <b>Simple Past</b>: disappeared.'),
        ` from the ${room}. While the guests `, B(['were enjoying', 'was enjoying', 'are enjoying'], 0, '<b>While</b> + Past Continuous; "the guests" jamak: were enjoying.'),
        ` the party, the lights went out and the thief `, B(['broke', 'breaks', 'broken'], 0, 'Simple Past dari break adalah <b>broke</b> (broken = V3).'),
        ` the glass case. Detective ${det} `, B(['found', 'finds', 'founded'], 0, 'Find - <b>found</b> - found. "Founded" artinya mendirikan.'),
        ...(win ? [` ${clues} and finally caught ${nm}, `, who, ` was hiding among the guests.`]
          : [` ${clues}, but the real thief, ${nm}, `, who, ` was hiding among the guests, escaped.`]),
      ],
    };
  }

  if (lv.grade === 11) {
    if (v === 1) return {
      title: 'Case report · News item',
      parts: [
        `${cap(item)} `, B(['was taken', 'took', 'was take'], 0, 'Benda diambil = pasif: <b>was + V3</b> (taken).'),
        ` from the Nusantara Grand Museum last night. The guests `, B(['were asked', 'were ask', 'was asked'], 0, 'Pasif, subjek jamak: <b>were + V3</b>.'),
        ` to wait in the Grand Lobby. `, B(['Because of', 'Because', 'So'], 0, '<b>Because of</b> + kata benda (the sudden blackout).'),
        ` the sudden blackout, nobody saw the theft. ${win ? `The thief, ${nm}, ` : `The real thief, ${nm}, `}`,
        win ? B(['has been arrested', 'has arrested', 'have been arrested'], 0, 'Pasif present perfect: <b>has been + V3</b>.')
          : B(['has not been found', 'has not found', 'have not been found'], 0, 'Pasif present perfect: <b>has not been + V3</b>.'),
        `. "If the museum `, B(['installs', 'will install', 'installed'], 0, 'Conditional tipe 1: <b>If + present simple</b>, will + V1.'),
        ` better cameras, this will not happen again," said the curator.`,
      ],
    };
    return {
      title: 'Case report · News item',
      parts: [
        `${cap(item)} `, B(['was stolen', 'stole', 'was steal'], 0, 'Benda dicuri = pasif: <b>was + V3</b> (stolen).'),
        ` from the ${room} during the museum gala. The lights `, B(['were switched off', 'switched off by', 'were switch off'], 0, 'Pasif: <b>were + V3</b> (switched).'),
        ...(win ? [` at 9:40 p.m. `, B(['Because', 'Because of', 'Despite'], 0, '<b>Because</b> + klausa (S + V) menunjukkan sebab.'),
          ` the clues were collected carefully, the thief `, B(['was caught', 'caught', 'is catching'], 0, 'Pencuri ditangkap = pasif: <b>was caught</b>.'),
          ` in the Grand Lobby.`]
          : [` at 9:40 p.m. `, B(['Although', 'Because of', 'Despite'], 0, '<b>Although</b> + klausa (S + V) menunjukkan pertentangan.'),
            ` many guests were questioned, the real thief, ${nm}, `, B(['was not caught', 'did not caught', 'was not catch'], 0, 'Pasif negatif: <b>was not + V3</b>.'),
            `.`]),
        ` "If you `, B(['visit', 'visited', 'will visit'], 0, 'Conditional tipe 1: <b>If + present simple</b>, will + V1.'),
        ` the museum next week, you will see our collection again," said the curator.`,
      ],
    };
  }

  if (v === 1) return {
    title: 'Case report · Formal report',
    parts: [
      `The curator reported that ${item} `, B(['had disappeared', 'have disappeared', 'disappears'], 0, 'Reported speech: kejadiannya mundur menjadi <b>had + V3</b>.'),
      ` during the gala. If the lights `, B(['had not gone', 'did not went', 'have not gone'], 0, 'Conditional tipe 3: <b>If + had + V3</b>.'),
      ` out, somebody `, B(['would have seen', 'will see', 'would saw'], 0, 'Tipe 3, induk kalimat: <b>would have + V3</b>.'),
      ` the theft. Detective ${det} had the staff `, B(['describe', 'to describe', 'described'], 0, 'Kausatif: <b>have + orang + V1</b>.'),
      ` what they had seen. The thief, ${nm}, `, B(['who', 'which', 'whom'], 0, 'Orang sebagai subjek klausa: <b>who</b>.'),
      ...(win ? [` had planned everything carefully, `, B(['was arrested', 'arrested', 'was arrest'], 0, 'Pasif: <b>was + V3</b>.'), ` before sunrise.`]
        : [` had planned everything carefully, `, B(['managed', 'manages', 'had manage'], 0, 'Simple Past: <b>managed</b> to escape.'), ` to escape before sunrise.`]),
    ],
  };
  return {
    title: 'Case report · Formal report',
    parts: [
      `By the time the guard arrived, the thief `, B(['had already taken', 'already takes', 'has already taken'], 0, '<b>By the time</b> + past: kejadian yang lebih dulu memakai Past Perfect (had taken).'),
      ` ${item}. The curator said that she `, B(['had never seen', 'have never seen', 'never sees'], 0, 'Reported speech: present perfect mundur menjadi <b>past perfect</b>.'),
      ` such a clever plan. If the detective `,
      ...(win ? [B(['had not found', 'did not found', 'has not found'], 0, 'Conditional tipe 3: <b>If + had + V3</b>.'),
        ` the clues, the thief `, B(['would have escaped', 'will escape', 'would escaped'], 0, 'Tipe 3, induk kalimat: <b>would have + V3</b>.')]
        : [B(['had read', 'reads', 'has read'], 0, 'Conditional tipe 3: <b>If + had + V3</b>.'),
          ` the clues more carefully, the thief `, B(['would not have escaped', 'will not escape', 'would not escaped'], 0, 'Tipe 3, induk kalimat: <b>would have + V3</b>.')]),
      `. ${nm}, `, B(['whose', 'who', 'which'], 0, '<b>Whose</b> = kepemilikan: rencana milik si pencuri.'),
      ` plan seemed perfect, `, B(['must have', 'must had', 'must has'], 0, '<b>Must have + V3</b>: kesimpulan kuat tentang masa lalu.'),
      ` practised it for months.`,
    ],
  };
}

/* ---------- newspaper ---------- */
function describe(p) {
  // "a tall novelist with blond hair, wearing a yellow coat and a fedora hat, and carrying a camera"
  const job = p.job.toLowerCase();
  const adj = [];
  if (p.height !== 'medium') adj.push(p.height);
  if (p.hair === 'bald') adj.push('bald');
  let s = adj.length ? `${/^[aeiou]/.test(adj[0]) ? 'an' : 'a'} ${adj.join(', ')} ${job}` : `${/^[aeiou]/.test(job) ? 'an' : 'a'} ${job}`;
  if (p.height === 'medium') s += ' of medium height';
  if (p.hair !== 'bald') s += ` with ${p.hair} hair`;
  const wear = [`${/^[aeiou]/.test(p.coat) ? 'an' : 'a'} ${p.coat} coat`];
  if (p.hat !== 'none') wear.push(HAT_EN[p.hat]);
  if (p.glasses === 'yes') wear.push('glasses');
  s += `, wearing ${wear.length > 1 ? wear.slice(0, -1).join(', ') + ' and ' + wear[wear.length - 1] : wear[0]}`;
  if (p.bag !== 'none') s += `, and carrying ${BAG_EN[p.bag]}`;
  return s;
}
function buildNews(lv, cs, win) {
  const item = ITEM_NAME[lv.item][0], c = cs.culprit, det = cs.detective;
  // the quote comes from the head curator, unless she was the accomplice
  const quoted = cs.accomplice && cs.accomplice.s && cs.accomplice.s.id === 'curator' ? 'Pak Budi, the night guard' : 'Dr. Sinta, the head curator';
  const d = new Date();
  const date = d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  if (win) return {
    date,
    headline: pick([`${cap(item.replace('the ', ''))} Recovered!`, 'Thief Caught at Museum Gala', `Gala Thief Unmasked`]),
    deck: `Young detective solves the case before sunrise`,
    body: [
      `<b>JAKARTA</b> — ${cap(item)}, one of the most valuable objects in the Nusantara Grand Museum, was found safe last night after a daring theft during the museum's annual gala.`,
      `At 9:40 p.m. the lights suddenly went out. When they came back on, the glass case in the ${ROOM[lv.room].name} was empty. All the doors were locked at once, so nobody could leave.`,
      `Detective ${det} questioned the staff, studied the evidence and identified the thief: ${c.name}, ${describe(c)}.`,
      `"I have never seen a detective work so fast," said ${quoted}. The museum will reopen to the public on Monday.`,
    ],
  };
  return {
    date,
    headline: 'Wrong Guest Arrested?',
    deck: `Real thief escapes with ${item}`,
    body: [
      `<b>JAKARTA</b> — ${cap(item)} is still missing after a theft at the Nusantara Grand Museum last night.`,
      `Detective ${det} arrested ${cs.chosen.name}, but the police later released the guest. The real thief was ${c.name}, ${describe(c)}.`,
      `"The clues were all there," said ${quoted}. "If the detective had read them more carefully, the thief would have been caught."`,
    ],
  };
}
