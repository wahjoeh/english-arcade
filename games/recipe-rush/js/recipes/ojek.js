'use strict';
/* Order 07 · Tier 2 · Order a ride with the (fictional) JalanYuk app */
RECIPES.push({
  id: 'ojek', tier: 2, icon: '🛵', color: '#9b5de5', kind: 'tech',
  title: 'Order a Ride on JalanYuk', titleId: 'Pesan Ojek Online di JalanYuk',
  goal: 'How to Order a Motorbike Taxi with JalanYuk',
  flow: ['order', 'cook', 'combo', 'fix', 'film'], twist: null,
  blurb: 'Eyang Harti got her first smartphone. She wants to go to the market by ojek online — step by step, slowly.',
  blurbId: 'Eyang Harti baru punya smartphone pertama. Dia ingin ke pasar naik ojek online — langkah demi langkah, pelan-pelan.',
  customer: {
    name: 'Eyang Harti', role: 'grandma with her first smartphone', g: 'f',
    look: { skin: 1, hair: 'bun', hairC: '#888', top: '#b5838d', outfit: 'shirt', old: true, glasses: true },
    order: 'Hello, dear. My grandson installed a new app called JalanYuk on my phone, but I do not know how to use it. I want to go to the market on Saturday morning. Can you explain it step by step, slowly please?',
    orderId: 'Halo, Nak. Cucuku memasang aplikasi baru bernama JalanYuk di HP-ku, tapi aku tidak tahu cara memakainya. Aku mau ke pasar hari Sabtu pagi. Bisa jelaskan langkah demi langkah, pelan-pelan?',
    q: {
      q: 'Where does Eyang Harti want to go?', id: 'Eyang Harti ingin pergi ke mana?',
      opts: [
        { t: 'To the market', ok: 1, why: 'Benar: “I want to go to the market on Saturday morning.”' },
        { t: 'To the hospital', ok: 0, why: 'Dia tidak menyebut rumah sakit.' },
        { t: 'To her grandson’s school', ok: 0, why: 'Cucunya hanya memasang aplikasi; tujuannya pasar.' },
      ],
    },
  },
  goals: [
    { t: 'How to Order a Motorbike Taxi with JalanYuk', ok: 1, why: 'Judul “How to …” = goal procedure text (cara memakai sesuatu).' },
    { t: 'JalanYuk Is the Best App in Indonesia', ok: 0, why: 'Itu opini/iklan (exposition), bukan petunjuk.' },
    { t: 'My First Ride on a Motorbike Taxi', ok: 0, why: 'Itu judul recount (pengalaman).' },
    { t: 'How Online Motorbike Taxis Changed Cities', ok: 0, why: 'Ada kata “How”, tapi ini membahas dampak (explanation / report), bukan cara memesan.' },
  ],
  matLabel: 'What you need', toolLabel: null,
  items: [
    { n: 'smartphone', icon: '📱', type: 'm', full: 'a smartphone with internet data' },
    { n: 'JalanYuk app', icon: '📲', type: 'm', full: 'the JalanYuk app' },
    { n: 'e-wallet balance or cash', icon: '💳', type: 'm', full: 'enough YukPay balance or cash' },
  ],
  decoys: [],
  qty: [],
  steps: [
    { t: 'Open the JalanYuk app on your phone.', id: 'Buka aplikasi JalanYuk di HP-mu.', v: 'Open', opts: ['Fry', 'Close'], why: 'Membuka aplikasi = open.' },
    { t: 'Tap the “Ride” button on the home screen.', id: 'Ketuk tombol “Ride” di layar utama.', v: 'Tap', opts: ['Peel', 'Type'], why: 'Menyentuh layar sebentar = tap.' },
    { t: 'Type your destination carefully in the search box.', id: 'Ketik tujuanmu dengan teliti di kolom pencarian.', v: 'Type', opts: ['Stir', 'Drain'], why: 'Menulis dengan keyboard = type.', adv: 'carefully', advWhy: 'teliti supaya alamat tidak salah.' },
    { t: 'Check the price and choose a payment method.', id: 'Periksa harga dan pilih metode pembayaran.', v: 'Check', opts: ['Chop', 'Soak'], why: 'Memeriksa = check.' },
    { t: 'Press “Order” and wait for a few minutes.', id: 'Tekan “Order” dan tunggu beberapa menit.', v: 'Press', opts: ['Fold', 'Pull'], why: 'Menekan tombol = press.', adv: 'for a few minutes', advWhy: 'lama menunggu driver (adverb of time).', orderWhy: 'harga dan pembayaran harus dicek dulu sebelum memesan.' },
    { t: 'Match the plate number with the app before you get on.', id: 'Cocokkan nomor polisi motor dengan yang di aplikasi sebelum naik.', v: 'Match', opts: ['Boil', 'Fold'], why: 'Mencocokkan dua hal = match.' },
    { t: 'Rate the driver after the trip.', id: 'Beri rating untuk driver setelah perjalanan.', v: 'Rate', opts: ['Fry', 'Rinse'], why: 'Memberi nilai/bintang = rate.', adv: 'after the trip', advWhy: 'kapan memberi rating (adverb of time).' },
  ],
  advDecoys: [
    { w: 'loudly', why: 'Loudly (keras-keras) tidak menjelaskan cara mengetik tujuan.' },
    { w: 'last night', why: 'Last night = masa lampau, tidak cocok untuk instruksi.' },
  ],
  note: 'Safety tip: Always wear the helmet that the driver gives you.',
  fix: {
    by: '@eyang.harti', icon: '👵',
    note: 'Dear chef, my grandson wrote these steps for me, but I am confused…',
    noteId: 'Nak chef, cucuku menuliskan langkah-langkah ini, tapi aku bingung…',
    lines: [
      { t: 'How to Order a Ride with JalanYuk', head: true },
      { t: 'First, open the JalanYuk app.' },
      { t: 'Then, you will typing your destination.', e: { type: 'verb', fix: 'Then, type your destination.', opts: ['Then, you typed your destination.', 'Then, typing your destination.'], why: 'Instruksi langsung pakai V1: “type”. “You will typing” juga salah grammar.' } },
      { t: 'Next, wait for the driver.', e: { type: 'order', fix: '⬇ Swap it with the “press Order” step below', opts: ['⬇ Swap it with the “plate number” step below', '⬆ Swap it with the “open” step above'], why: 'Kita baru menunggu driver SETELAH menekan tombol Order.', swap: 4, to: 'After that, wait for the driver.', otherTo: 'Next, check the price and press “Order”.' } },
      { t: 'After that, check the price and press “Order”.' },
      { t: 'Because, check the plate number before you get on.', e: { type: 'conn', fix: 'Then, check the plate number before you get on.', opts: ['Once upon a time, check the plate number before you get on.', 'In conclusion, check the plate number before you get on.'], why: '“Because” menyatakan alasan, bukan urutan. Pakai Then / After that.' } },
      { t: 'Finally, rate the driver after the trip.' },
    ],
  },
  film: {
    q: 'Write 2–3 steps for Eyang Harti: how to order a ride with JalanYuk.', qId: 'Tulis 2–3 langkah untuk Eyang Harti: cara memesan ojek di JalanYuk.',
    keys: ['app', 'JalanYuk', 'destination', 'driver', 'ride', 'phone', 'price', 'plate'], starters: ['open', 'tap', 'type', 'press', 'wait'],
    model: 'First, open the JalanYuk app on your phone. Then, type your destination carefully. Finally, press “Order” and wait for a few minutes.',
  },
  vocab: {
    destination: { d: 'the place you are going to', id: 'tujuan', ex: 'Type your destination in the search box.' },
    'plate number': { d: 'the numbers and letters on a vehicle', id: 'nomor polisi / pelat nomor', ex: 'Match the plate number with the app.' },
    'payment method': { d: 'the way you pay: cash, e-wallet, card…', id: 'metode pembayaran', ex: 'Choose a payment method.' },
    rate: { d: 'to give a score, for example stars', id: 'memberi nilai / rating', ex: 'Rate the driver after the trip.' },
    'e-wallet': { d: 'an app that keeps your money digitally', id: 'dompet digital', ex: 'Pay with your e-wallet.' },
  },
});
