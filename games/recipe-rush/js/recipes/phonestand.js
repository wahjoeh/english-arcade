'use strict';
/* Order 05 · Tier 2 · Cardboard Phone Stand */
RECIPES.push({
  id: 'phonestand', tier: 2, icon: '📦', color: '#4cc9f0', kind: 'diy',
  title: 'Cardboard Phone Stand', titleId: 'Dudukan HP dari Kardus',
  goal: 'How to Make a Phone Stand from Cardboard',
  flow: ['order', 'prep', 'cook', 'fix', 'film'], twist: null,
  blurb: 'Arif studies with his phone every day and his neck hurts. Recycle a box into a phone stand!',
  blurbId: 'Arif belajar pakai HP setiap hari dan lehernya pegal. Ubah kardus bekas menjadi dudukan HP!',
  customer: {
    name: 'Arif', role: 'Grade 11 student', g: 'm',
    look: { skin: 2, hair: 'curly', hairC: '#1b1b1b', top: '#3a86ff', outfit: 'tshirt', glasses: true },
    order: 'Hey! I watch my online lessons on my phone, but my neck hurts from looking down all the time. Can you teach me how to make a phone stand from old cardboard? I do not want to buy one. I want to recycle!',
    orderId: 'Hai! Aku menonton pelajaran online di HP, tapi leherku sakit karena terus menunduk. Bisa ajari cara membuat dudukan HP dari kardus bekas? Aku tidak mau beli. Aku mau mendaur ulang!',
    q: {
      q: 'Why does Arif want a phone stand?', id: 'Kenapa Arif ingin dudukan HP?',
      opts: [
        { t: 'His neck hurts from looking down.', ok: 1, why: 'Benar: “my neck hurts from looking down”.' },
        { t: 'His phone screen is broken.', ok: 0, why: 'Dia tidak bilang layarnya rusak.' },
        { t: 'He wants to sell phone stands.', ok: 0, why: 'Dia ingin membuat sendiri untuk dipakai, bukan dijual.' },
      ],
    },
  },
  goals: [
    { t: 'How to Make a Phone Stand from Cardboard', ok: 1, why: 'Judul “How to …” = goal procedure text.' },
    { t: 'Cardboard Is Made from Wood Pulp', ok: 0, why: 'Itu judul report (fakta umum).' },
    { t: 'Phones Should Be Banned in Class', ok: 0, why: 'Itu judul exposition (argumen/opini).' },
    { t: 'How Cardboard Is Recycled in a Factory', ok: 0, why: 'Ada kata “How”, tapi ini explanation text (proses di pabrik), bukan petunjuk untuk kita.' },
  ],
  matLabel: 'Materials', toolLabel: 'Tools',
  items: [
    { n: 'thick cardboard', icon: '📦', type: 'm', full: 'a piece of thick cardboard (30 cm × 20 cm)' },
    { n: 'strong glue', icon: '🧴', type: 'm', full: 'strong glue' },
    { n: 'colourful tape', icon: '🎀', type: 'm', full: 'colourful tape (optional)' },
    { n: 'ruler', icon: '📏', type: 't', full: 'a ruler' },
    { n: 'pencil', icon: '✏️', type: 't', full: 'a pencil' },
    { n: 'scissors', icon: '✂️', type: 't', full: 'a pair of scissors' },
  ],
  decoys: [
    { n: 'cooking oil', icon: '🛢️', why: 'Minyak goreng tidak dipakai untuk kerajinan kardus.' },
    { n: 'kettle', icon: '🫖', why: 'Ketel untuk merebus air, bukan untuk kerajinan.' },
    { n: 'eggs', icon: '🥚', why: 'Telur bahan makanan, bukan bahan kerajinan.' },
  ],
  qty: [
    { t: 'a piece of thick cardboard', bad: ['a clove of thick cardboard', 'a cup of thick cardboard'], why: 'Kardus dihitung “a piece of” (sepotong/selembar). Clove untuk bawang putih, cup untuk cairan.' },
    { t: 'a pair of scissors', bad: ['a scissor', 'two scissor'], why: 'Gunting selalu jamak: scissors, dan dihitung “a pair of scissors”.' },
  ],
  steps: [
    { t: 'Draw a rectangle 30 cm long and 10 cm wide on the cardboard.', id: 'Gambar persegi panjang 30 cm × 10 cm di atas kardus.', v: 'Draw', opts: ['Pour', 'Peel'], why: 'Membuat garis/gambar dengan pensil = draw.' },
    { t: 'Cut out the rectangle carefully with the scissors.', id: 'Gunting persegi panjang itu dengan hati-hati.', v: 'Cut', opts: ['Fold', 'Stir'], why: 'Memotong dengan gunting = cut.', adv: 'carefully', advWhy: 'hati-hati supaya tangan tidak tergores.' },
    { t: 'Fold the rectangle into a triangle shape.', id: 'Lipat persegi panjang menjadi bentuk segitiga.', v: 'Fold', opts: ['Drain', 'Melt'], why: 'Menekuk kertas/kardus = fold.', orderWhy: 'kardus harus digunting dulu sebelum dilipat.' },
    { t: 'Glue the two ends together firmly.', id: 'Lem kedua ujungnya dengan kuat.', v: 'Glue', opts: ['Crack', 'Pour'], why: 'Merekatkan dengan lem = glue.', adv: 'firmly', advWhy: 'tekan kuat supaya lemnya menempel.' },
    { t: 'Make a 1 cm slot on one side to hold the phone.', id: 'Buat celah 1 cm di satu sisi untuk menahan HP.', v: 'Make', opts: ['Boil', 'Soak'], why: 'Membuat (lubang/celah) = make.', needs: [1] },
    { t: 'Leave the glue to dry for fifteen minutes before you use the stand.', id: 'Biarkan lem kering selama lima belas menit sebelum dudukan dipakai.', v: 'Leave', opts: ['Shake', 'Stir'], why: 'Membiarkan = leave.', adv: 'for fifteen minutes', advWhy: 'lama menunggu lem kering.', needs: [3, 4] },
  ],
  fix: {
    by: '@nana.nyam', icon: '📦',
    note: 'My phone stand fell down three times 😭 Maybe my steps are wrong?',
    noteId: 'Dudukan HP-ku jatuh tiga kali 😭 Mungkin langkahku salah?',
    lines: [
      { t: 'How to Make a Cardboard Phone Stand', head: true },
      { t: 'Materials: a piece of cardboard, a ruler, a pencil, scissors.', head: true, e: { type: 'missing', fix: 'Materials: a piece of cardboard, glue, a ruler, a pencil, scissors.', opts: ['Materials: a piece of cardboard, a nail, a ruler, a pencil, scissors.', 'Materials: a piece of cardboard, paint, a ruler, a pencil, scissors.'], why: 'Langkah “glue the ends” butuh lem, jadi glue harus ada di daftar.' } },
      { t: 'First, draw a rectangle on the cardboard.' },
      { t: 'Then, fold the rectangle into a triangle.', e: { type: 'order', fix: '⬇ Swap it with the “cut out” step below', opts: ['⬇ Swap it with the “glue” step below', '⬆ Swap it with the “draw” step above'], why: 'Kardus harus digunting dulu, baru dilipat.', swap: 4, to: 'Next, fold the rectangle into a triangle.', otherTo: 'Then, cut out the rectangle carefully.' } },
      { t: 'Next, cut out the rectangle carefully.' },
      { t: 'After that, the ends is glued together.', e: { type: 'verb', fix: 'After that, glue the ends together.', opts: ['After that, you glued the ends together.', 'After that, gluing the ends together.'], why: 'Kalimat pasif “is glued” bukan instruksi (dan “ends is” salah). Imperative: “glue the ends together”.' } },
      { t: 'Finally, leave it to dry for fifteen minutes.' },
    ],
  },
  film: {
    q: 'Write 2–3 steps that show how to make the phone stand.', qId: 'Tulis 2–3 langkah membuat dudukan HP untuk caption videomu.',
    keys: ['cardboard', 'glue', 'rectangle', 'triangle', 'scissors', 'phone', 'stand', 'fold'], starters: ['draw', 'cut', 'fold', 'glue'],
    model: 'First, draw a rectangle 30 cm long on the cardboard. Then, cut it out carefully and fold it into a triangle. Finally, glue the ends together firmly.',
  },
  vocab: {
    cardboard: { d: 'thick, stiff paper used to make boxes', id: 'kardus / karton tebal', ex: 'Cut a piece of cardboard.' },
    rectangle: { d: 'a shape with four sides and four right angles', id: 'persegi panjang', ex: 'Draw a rectangle on the cardboard.' },
    slot: { d: 'a long, narrow opening', id: 'celah', ex: 'Make a slot to hold the phone.' },
    firmly: { d: 'strongly, so it does not move', id: 'dengan kuat', ex: 'Press the ends firmly.' },
    recycle: { d: 'to use old things again to make something new', id: 'mendaur ulang', ex: 'Recycle old boxes.' },
  },
});
