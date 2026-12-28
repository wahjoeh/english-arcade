'use strict';
/* Order 10 · Tier 3 · Make a Strong Password · BLACKOUT */
RECIPES.push({
  id: 'password', tier: 3, icon: '🔐', color: '#5e60ce', kind: 'tech',
  title: 'A Strong Password', titleId: 'Membuat Password yang Kuat',
  goal: 'How to Make a Strong Password',
  flow: ['order', 'cook', 'combo', 'fix', 'film'], twist: 'blackout',
  blurb: 'Someone logged into the OSIS Instagram account. The password was 12345678… The lights go out — listen carefully!',
  blurbId: 'Seseorang masuk ke akun Instagram OSIS. Password-nya 12345678… Lampu padam — dengarkan baik-baik!',
  customer: {
    name: 'Nadia', role: 'Class XII, OSIS treasurer', g: 'f',
    look: { skin: 2, hair: 'long', hairC: '#1a1a1a', top: '#ffd166', outfit: 'tshirt', glasses: true },
    order: 'Help! Someone logged into the OSIS Instagram account because our password was one, two, three, four, five, six, seven, eight. That is so embarrassing! Can you teach us how to make a strong password that is still easy to remember?',
    orderId: 'Tolong! Seseorang masuk ke akun Instagram OSIS karena password kami 12345678. Malu sekali! Bisa ajari cara membuat password yang kuat tapi tetap mudah diingat?',
    q: {
      q: 'What was the old OSIS password?', id: 'Apa password lama OSIS?',
      opts: [
        { t: '12345678', ok: 1, why: 'Benar — dan itu salah satu password paling mudah ditebak!' },
        { t: 'OSIS2025', ok: 0, why: 'Dengarkan lagi: angka satu sampai delapan.' },
        { t: 'qwerty', ok: 0, why: 'Bukan. Password-nya angka 1 sampai 8.' },
      ],
    },
  },
  goals: [
    { t: 'How to Make a Strong Password', ok: 1, why: 'Judul “How to …” = goal procedure text.' },
    { t: 'Hackers Are Dangerous People', ok: 0, why: 'Itu opini (exposition).' },
    { t: 'How Our Account Got Hacked', ok: 0, why: 'Itu judul recount (cerita kejadian).' },
    { t: 'The History of the Internet', ok: 0, why: 'Itu judul report/sejarah.' },
  ],
  matLabel: 'What you need', toolLabel: null,
  items: [
    { n: 'a phone or a computer', icon: '📱', type: 'm', full: 'a phone or a computer' },
    { n: 'a sentence you can remember', icon: '💭', type: 'm', full: 'a sentence that only you know' },
    { n: 'a password manager', icon: '🗝️', type: 'm', full: 'a password manager app (optional)' },
  ],
  decoys: [],
  qty: [],
  steps: [
    { t: 'Think of a sentence that you can remember easily.', id: 'Pikirkan sebuah kalimat yang mudah kamu ingat.', v: 'Think', opts: ['Forget', 'Boil'], why: 'Memikirkan = think (of).', adv: 'easily', advWhy: 'dengan mudah (adverb of manner).', needs: [] },
    { t: 'Take the first letter of each word.', id: 'Ambil huruf pertama dari setiap kata.', v: 'Take', opts: ['Peel', 'Pour'], why: 'Mengambil = take.' },
    { t: 'Mix capital letters and small letters.', id: 'Campur huruf kapital dan huruf kecil.', v: 'Mix', opts: ['Fry', 'Drain'], why: 'Mencampur = mix.', needs: [1] },
    { t: 'Add two numbers and a symbol, such as # or @.', id: 'Tambahkan dua angka dan satu simbol, misalnya # atau @.', v: 'Add', opts: ['Peel', 'Soak'], why: 'Menambahkan = add.', needs: [1] },
    { t: 'Check carefully that the password has at least 12 characters.', id: 'Periksa dengan teliti bahwa password punya minimal 12 karakter.', v: 'Check', opts: ['Boil', 'Fold'], why: 'Memeriksa = check.', adv: 'carefully', advWhy: 'teliti (adverb of manner).', needs: [2, 3] },
    { t: 'Never share your password with anyone, even your best friend.', id: 'Jangan pernah membagikan password kepada siapa pun, bahkan sahabatmu.', v: 'share', opts: ['forget', 'fold'], why: 'Membagikan = share. “Never + V1” adalah larangan yang kuat.' },
  ],
  advDecoys: [
    { w: 'loudly', why: 'Mengucapkan password keras-keras justru tidak aman!' },
    { w: 'yesterday', why: 'Yesterday = masa lampau, bukan instruksi.' },
  ],
  note: 'Example: “My cat Mochi sleeps on my bed every day!” → McMsombed#27',
  fix: {
    by: '@bima.futsal', icon: '🔓',
    note: 'This is how I make my passwords. My account got hacked twice… why?? 😭',
    noteId: 'Begini caraku membuat password. Akunku sudah dibobol dua kali… kenapa?? 😭',
    lines: [
      { t: 'How to Make a Password', head: true },
      { t: 'First, use your name and birthday, like bima2008.', e: { type: 'safety', fix: 'First, think of a sentence that is easy for you to remember.', opts: ['First, use your pet’s name and your phone number.', 'First, use 12345678 because it is easy.'], why: 'Nama dan tanggal lahir mudah ditebak orang lain. Pakai kalimat yang hanya kamu tahu.' } },
      { t: 'Then, take the first letter of each word.' },
      { t: 'Next, adding two numbers and a symbol.', e: { type: 'verb', fix: 'Next, add two numbers and a symbol.', opts: ['Next, added two numbers and a symbol.', 'Next, you must to add two numbers and a symbol.'], why: 'Imperative memakai V1: “add”.' } },
      { t: 'After that, check that it has at least 12 characters.' },
      { t: 'Finally, share it with your best friend.', e: { type: 'safety', fix: 'Finally, never share it with anyone.', opts: ['Finally, write it on your phone case.', 'Finally, post it on your story.'], why: 'Password tidak boleh dibagikan kepada siapa pun, termasuk sahabat.' } },
    ],
  },
  film: {
    q: 'Write 2–3 steps that show how to make a strong password.', qId: 'Tulis 2–3 langkah membuat password yang kuat untuk caption videomu.',
    keys: ['password', 'letter', 'number', 'symbol', 'characters', 'sentence', 'share'], starters: ['think', 'take', 'add', 'check', 'never share'],
    model: 'First, think of a sentence that you can remember easily. Then, take the first letter of each word and add two numbers and a symbol. Finally, never share your password with anyone.',
  },
  vocab: {
    password: { d: 'a secret word or code to open an account', id: 'kata sandi', ex: 'Never share your password.' },
    symbol: { d: 'a sign such as #, @ or !', id: 'simbol', ex: 'Add a symbol, such as #.' },
    characters: { d: 'letters, numbers or symbols', id: 'karakter (huruf/angka/simbol)', ex: 'Use at least 12 characters.' },
    'capital letters': { d: 'big letters like A, B, C', id: 'huruf kapital', ex: 'Mix capital letters and small letters.' },
    hacked: { d: 'opened by someone without permission', id: 'dibobol / diretas', ex: 'My account was hacked.' },
  },
});
