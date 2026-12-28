'use strict';
/* Order 04 · Tier 1 · Fruit Ice (Es Buah) · BLACKOUT */
RECIPES.push({
  id: 'esbuah', tier: 1, icon: '🍉', color: '#f15bb5', kind: 'cook',
  title: 'Fresh Fruit Ice', titleId: 'Es Buah',
  goal: 'How to Make Fresh Es Buah',
  flow: ['order', 'prep', 'combo', 'cook', 'film'], twist: 'blackout',
  blurb: 'OSIS is preparing a buka puasa bersama at school. Then — the power goes out in the kitchen!',
  blurbId: 'OSIS menyiapkan buka puasa bersama di sekolah. Lalu — listrik dapur padam!',
  customer: {
    name: 'Salsa', role: 'OSIS secretary', g: 'f',
    look: { skin: 1, hair: 'hijab', hairC: '#5e60ce', top: '#f1faee', outfit: 'shirt' },
    order: 'Hi! It is Salsa from OSIS. We are having a buka puasa bersama at school, and we need es buah for thirty students. Can you make a tutorial so the class can help? Oh, and please do not use durian. Some friends do not like it!',
    orderId: 'Hai! Ini Salsa dari OSIS. Kami mengadakan buka puasa bersama di sekolah dan butuh es buah untuk tiga puluh siswa. Bisa buat tutorial supaya teman-teman bisa membantu? Oh, jangan pakai durian ya. Beberapa teman tidak suka!',
    q: {
      q: 'What must you NOT put in the es buah?', id: 'Apa yang TIDAK boleh dimasukkan ke es buah?',
      opts: [
        { t: 'Durian', ok: 1, why: 'Benar: “please do not use durian”.' },
        { t: 'Ice cubes', ok: 0, why: 'Es batu tetap dipakai — ini es buah!' },
        { t: 'Watermelon', ok: 0, why: 'Salsa tidak melarang semangka. Yang dilarang durian.' },
      ],
    },
  },
  goals: [
    { t: 'How to Make Fresh Es Buah', ok: 1, why: 'Judul “How to …” = goal procedure text.' },
    { t: 'Es Buah Is Better Than Soft Drinks', ok: 0, why: 'Itu opini (exposition), bukan petunjuk.' },
    { t: 'Our Buka Puasa Last Year', ok: 0, why: 'Itu judul recount (cerita pengalaman).' },
    { t: 'How We Celebrated Ramadan at School', ok: 0, why: 'Ada kata “How”, tapi “celebrated” bercerita tentang pengalaman (recount).' },
  ],
  matLabel: 'Ingredients', toolLabel: 'Tools',
  items: [
    { n: 'mixed fruit', icon: '🍉', type: 'm', full: 'two cups of mixed fruit (watermelon, melon and papaya)' },
    { n: 'red syrup', icon: '🍓', type: 'm', full: 'three tablespoons of red syrup' },
    { n: 'condensed milk', icon: '🥫', type: 'm', full: '100 ml of sweetened condensed milk' },
    { n: 'cold water', icon: '💧', type: 'm', full: '500 ml of cold water' },
    { n: 'ice cubes', icon: '🧊', type: 'm', full: 'a bowl of ice cubes' },
    { n: 'knife', icon: '🔪', type: 't', full: 'a knife' },
    { n: 'cutting board', icon: '🪵', type: 't', full: 'a cutting board' },
    { n: 'large bowl', icon: '🥣', type: 't', full: 'a large bowl' },
    { n: 'ladle', icon: '🥄', type: 't', full: 'a ladle' },
  ],
  decoys: [
    { n: 'durian', icon: '🦔', why: 'Salsa bilang: jangan pakai durian!' },
    { n: 'cooking oil', icon: '🛢️', why: 'Es buah tidak digoreng, jadi tidak perlu minyak.' },
    { n: 'frying pan', icon: '🍳', why: 'Tidak ada yang dimasak di wajan.' },
  ],
  qty: [
    { t: '100 ml of sweetened condensed milk', bad: ['100 slices of condensed milk', '100 ml of condensed milks'], why: 'Susu (cair, uncountable) diukur dengan ml, dan “milk” tanpa -s.' },
    { t: 'two cups of mixed fruit', bad: ['two cloves of mixed fruit', 'two cup of mixed fruits'], why: 'Buah potong diukur dengan cup (gelas takar); “two” → cups. “Clove” hanya untuk bawang putih.' },
  ],
  steps: [
    { t: 'Wash the fruit thoroughly under running water.', id: 'Cuci buah sampai bersih di bawah air mengalir.', v: 'Wash', opts: ['Fry', 'Melt'], why: 'Membersihkan dengan air = wash.', adv: 'thoroughly', advWhy: 'cuci sampai benar-benar bersih (adverb of manner).' },
    { t: 'Cut the fruit into small cubes.', id: 'Potong buah menjadi dadu kecil.', v: 'Cut', opts: ['Squeeze', 'Boil'], why: 'Memotong dengan pisau = cut.' },
    { t: 'Put the fruit cubes in a large bowl.', id: 'Masukkan potongan buah ke dalam mangkuk besar.', v: 'Put', opts: ['Peel', 'Fry'], why: 'Menaruh/memasukkan = put.' },
    { t: 'Pour the cold water and the red syrup over the fruit.', id: 'Tuang air dingin dan sirup merah ke atas buah.', v: 'Pour', opts: ['Drain', 'Chop'], why: 'Menuang cairan = pour.' },
    { t: 'Add the ice cubes and stir slowly.', id: 'Tambahkan es batu dan aduk perlahan.', v: 'Add', opts: ['Drain', 'Crack'], why: 'Menambahkan bahan = add.', adv: 'slowly', advWhy: 'aduk pelan supaya buah tidak hancur.', advOk: ['thoroughly'] },
    { t: 'Drizzle the condensed milk on top just before serving.', id: 'Siramkan susu kental manis di atasnya tepat sebelum disajikan.', v: 'Drizzle', opts: ['Drain', 'Boil'], why: 'Menuang sedikit-sedikit membentuk garis = drizzle.', adv: 'just before serving', advWhy: 'tepat sebelum disajikan (adverb of time).' },
  ],
  advDecoys: [
    { w: 'angrily', why: 'Angrily (dengan marah) bukan cara mengolah makanan.' },
    { w: 'tomorrow morning', why: 'Tomorrow morning tidak logis di tengah langkah membuat es buah.' },
  ],
  note: 'Tip: Keep the es buah in the fridge until it is time to break the fast.',
  film: {
    q: 'Write 2–3 steps that show how to mix the es buah.', qId: 'Tulis 2–3 langkah mencampur es buah untuk caption videomu.',
    keys: ['fruit', 'syrup', 'water', 'ice', 'bowl', 'milk'], starters: ['cut', 'pour', 'add', 'stir'],
    model: 'First, cut the fruit into small cubes. Then, pour 500 ml of cold water and the red syrup over the fruit. Finally, add the ice and stir slowly.',
  },
  vocab: {
    syrup: { d: 'a sweet, thick liquid', id: 'sirup', ex: 'Pour the red syrup over the fruit.' },
    'condensed milk': { d: 'thick, sweet milk from a can', id: 'susu kental manis', ex: 'Drizzle condensed milk on top.' },
    ladle: { d: 'a big deep spoon for serving soup or drinks', id: 'sendok sayur / centong kuah', ex: 'Serve the es buah with a ladle.' },
    thoroughly: { d: 'completely and carefully', id: 'secara menyeluruh / sampai bersih', ex: 'Wash the fruit thoroughly.' },
    'cutting board': { d: 'a flat board for cutting food on', id: 'talenan', ex: 'Cut the melon on a cutting board.' },
  },
});
