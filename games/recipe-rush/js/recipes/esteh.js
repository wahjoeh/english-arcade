'use strict';
/* Order 01 · Tier 1 · Iced Sweet Tea (Es Teh Manis) */
RECIPES.push({
  id: 'esteh', tier: 1, icon: '🧋', color: '#ff9f1c', kind: 'cook',
  title: 'Iced Sweet Tea', titleId: 'Es Teh Manis',
  goal: 'How to Make Iced Sweet Tea',
  flow: ['order', 'prep', 'cook', 'combo', 'film'], twist: null,
  blurb: 'It is a hot afternoon and Pak Darto’s warung needs a cold, sweet drink — fast.',
  blurbId: 'Siang yang panas, warung Pak Darto butuh minuman dingin dan manis — cepat!',
  customer: {
    name: 'Pak Darto', role: 'warung owner', g: 'm',
    look: { skin: 3, hair: 'short', hairC: '#222', top: '#2b6cb0', outfit: 'shirt', hat: 'peci', mustache: true, old: true },
    order: 'Good afternoon! It is really hot today, and my customers keep asking for something cold. Can you show me how to make iced sweet tea? Please use three tablespoons of sugar and lots of ice. Thank you!',
    orderId: 'Selamat siang! Hari ini panas sekali, pelanggan terus minta minuman dingin. Bisa tunjukkan cara membuat es teh manis? Pakai tiga sendok gula dan banyak es. Terima kasih!',
    q: {
      q: 'How sweet does Pak Darto want the tea?', id: 'Seberapa manis teh yang Pak Darto mau?',
      opts: [
        { t: 'Three tablespoons of sugar', ok: 1, why: 'Benar! Dia bilang “Please use three tablespoons of sugar”.' },
        { t: 'No sugar at all', ok: 0, why: 'Dia minta teh MANIS dengan tiga sendok gula.' },
        { t: 'Five teaspoons of honey', ok: 0, why: 'Tidak ada madu di pesanan. Dengarkan lagi: three tablespoons of sugar.' },
      ],
    },
  },
  goals: [
    { t: 'How to Make Iced Sweet Tea', ok: 1, why: 'Judul “How to …” menyatakan tujuan (goal) procedure text.' },
    { t: 'Iced Tea Is the Best Drink in Indonesia', ok: 0, why: 'Itu opini/thesis (analytical exposition), bukan goal procedure.' },
    { t: 'My Trip to a Tea Plantation', ok: 0, why: 'Itu judul recount (cerita pengalaman).' },
    { t: 'How Tea Leaves Are Processed in a Factory', ok: 0, why: 'Ada kata “How”, tapi ini explanation text (menjelaskan proses), bukan petunjuk untuk kita lakukan.' },
  ],
  matLabel: 'Ingredients', toolLabel: 'Tools',
  items: [
    { n: 'tea bags', icon: '🍵', type: 'm', full: 'two tea bags' },
    { n: 'sugar', icon: '🍚', type: 'm', full: 'three tablespoons of sugar' },
    { n: 'hot water', icon: '💧', type: 'm', full: '300 ml of hot water' },
    { n: 'ice cubes', icon: '🧊', type: 'm', full: 'a glass of ice cubes' },
    { n: 'kettle', icon: '🫖', type: 't', full: 'a kettle' },
    { n: 'tall glass', icon: '🥛', type: 't', full: 'a tall glass' },
    { n: 'long spoon', icon: '🥄', type: 't', full: 'a long spoon' },
  ],
  decoys: [
    { n: 'frying pan', icon: '🍳', why: 'Tidak ada yang digoreng — es teh tidak butuh wajan.' },
    { n: 'chilli', icon: '🌶️', why: 'Cabai tidak dipakai di es teh manis.' },
    { n: 'salt', icon: '🧂', why: 'Es teh manis memakai gula, bukan garam.' },
  ],
  qty: [
    { t: 'three tablespoons of sugar', bad: ['three slices of sugar', 'three sugars'], why: 'Gula (uncountable) diukur dengan sendok: three tablespoons of sugar. “Slice” untuk benda yang diiris (roti, buah).' },
    { t: '300 ml of hot water', bad: ['300 grams of hot waters', 'three pieces of hot water'], why: 'Air diukur dengan ml / litre / glass, dan “water” tidak diberi -s.' },
  ],
  steps: [
    { t: 'Boil 300 ml of water in a kettle.', id: 'Didihkan 300 ml air di dalam ketel.', v: 'Boil', opts: ['Melt', 'Fry'], why: 'Memanaskan air sampai mendidih = boil. Melt = melelehkan (es, mentega).' },
    { t: 'Pour the hot water into a tall glass.', id: 'Tuang air panas ke dalam gelas tinggi.', v: 'Pour', opts: ['Squeeze', 'Spread'], why: 'Memindahkan cairan dari ketel ke gelas = pour (menuang).', orderWhy: 'airnya harus mendidih dulu sebelum dituang.' },
    { t: 'Put two tea bags in the water and wait for three minutes.', id: 'Masukkan dua kantong teh ke dalam air dan tunggu selama tiga menit.', v: 'Put', opts: ['Pull', 'Press'], why: 'Memasukkan/menaruh sesuatu = put.', adv: 'for three minutes', advWhy: 'menunjukkan berapa lama menunggu (adverb of time).' },
    { t: 'Remove the tea bags from the glass.', id: 'Angkat kantong teh dari gelas.', v: 'Remove', opts: ['Repeat', 'Rinse'], why: 'Mengeluarkan/mengangkat sesuatu = remove.', needs: [2] },
    { t: 'Add three tablespoons of sugar and stir gently.', id: 'Tambahkan tiga sendok makan gula dan aduk perlahan.', v: 'Add', opts: ['Drain', 'Slice'], why: 'Menambahkan bahan = add.', adv: 'gently', advWhy: 'aduk pelan supaya teh tidak tumpah (adverb of manner).', needs: [2], advOk: ['immediately'] },
    { t: 'Fill the glass with ice cubes and serve immediately.', id: 'Isi gelas dengan es batu dan segera sajikan.', v: 'Fill', opts: ['Feel', 'Fold'], why: 'Mengisi wadah sampai penuh = fill. Hati-hati: “feel” berarti merasakan.', adv: 'immediately', advWhy: 'sajikan segera sebelum esnya mencair (adverb of time).', needs: [3, 4] },
  ],
  advDecoys: [
    { w: 'loudly', why: 'Loudly (dengan keras/berisik) tidak cocok untuk cara mengaduk atau menyajikan.' },
    { w: 'yesterday', why: 'Yesterday = kemarin (masa lampau). Langkah resep tidak memakai waktu lampau.' },
  ],
  note: 'Tip: The tea tastes even better with a slice of lime.',
  film: {
    q: 'Write 2–3 steps that show how to make iced sweet tea.', qId: 'Tulis 2–3 langkah membuat es teh manis untuk caption videomu.',
    keys: ['tea', 'sugar', 'water', 'ice', 'glass', 'kettle'], starters: ['boil', 'pour', 'add', 'stir'],
    model: 'First, boil 300 ml of water in a kettle. Then, put two tea bags in the hot water for three minutes. Finally, add sugar and ice and stir gently.',
  },
  vocab: {
    kettle: { d: 'a metal or electric pot for boiling water', id: 'ketel / teko pemanas air', ex: 'Boil the water in a kettle.' },
    'tea bags': { d: 'small paper bags with tea leaves inside', id: 'teh celup', ex: 'Put two tea bags in the glass.' },
    'ice cubes': { d: 'small blocks of frozen water', id: 'es batu', ex: 'Fill the glass with ice cubes.' },
    immediately: { d: 'now, without waiting', id: 'segera', ex: 'Serve the tea immediately.' },
    gently: { d: 'in a soft and careful way', id: 'dengan lembut / perlahan', ex: 'Stir the tea gently.' },
  },
});
