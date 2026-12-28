'use strict';
/* Order 09 · Tier 3 · First Aid for a Minor Burn · RUSH HOUR
   Medical content follows standard first-aid advice: cool (not icy) running water for 10–20 minutes,
   remove rings/tight items, no ice / butter / toothpaste, cover loosely with cling film or a clean
   non-fluffy cloth, do not burst blisters, see a doctor for larger or serious burns. */
RECIPES.push({
  id: 'burn', tier: 3, icon: '🩹', color: '#ff6b6b', kind: 'aid',
  title: 'First Aid for a Minor Burn', titleId: 'P3K untuk Luka Bakar Ringan',
  goal: 'How to Give First Aid for a Minor Burn',
  flow: ['order', 'prep', 'cook', 'fix', 'film'], twist: 'rush',
  blurb: 'Kevin touched a hot pan in cooking club. A friend says “use toothpaste”. Is that true? Act fast — and act right!',
  blurbId: 'Kevin menyentuh wajan panas di ekskul tata boga. Temannya bilang “pakai pasta gigi”. Benarkah? Bertindak cepat — dan benar!',
  customer: {
    name: 'Kevin', role: 'Grade 10, cooking club', g: 'm',
    look: { skin: 0, hair: 'side', hairC: '#3b2414', top: '#e76f51', outfit: 'apron', apron: '#fff' },
    order: 'Ouch! Chef, I touched the hot pan in cooking club and my finger really hurts. It is a small burn, not a big one. My friend says toothpaste helps. Is that true? What should I do?',
    orderId: 'Aduh! Chef, aku menyentuh wajan panas di ekskul tata boga dan jariku sakit sekali. Lukanya kecil, tidak besar. Temanku bilang pasta gigi bisa membantu. Benarkah? Apa yang harus kulakukan?',
    q: {
      q: 'How big is Kevin’s burn?', id: 'Seberapa besar luka bakar Kevin?',
      opts: [
        { t: 'Small — on his finger', ok: 1, why: 'Benar: “my finger… It is a small burn”. Jadi ini luka bakar ringan (minor burn).' },
        { t: 'Very big — on his whole arm', ok: 0, why: 'Dia bilang lukanya kecil, di jari.' },
        { t: 'He has no burn at all', ok: 0, why: 'Dia menyentuh wajan panas dan jarinya sakit.' },
      ],
    },
  },
  goals: [
    { t: 'How to Give First Aid for a Minor Burn', ok: 1, why: 'Judul “How to …” = goal procedure text.' },
    { t: 'Toothpaste Is Good for Burns', ok: 0, why: 'Itu opini — dan SALAH secara medis. Bukan judul procedure.' },
    { t: 'The Day I Burnt My Finger', ok: 0, why: 'Itu judul recount (pengalaman).' },
    { t: 'How Kevin Got a Burn in Cooking Club', ok: 0, why: 'Ada kata “How”, tapi ini cerita kejadian (recount), bukan petunjuk pertolongan.' },
  ],
  matLabel: 'What you need', toolLabel: null,
  items: [
    { n: 'cool running water', icon: '🚰', type: 'm', full: 'cool running water (a tap)' },
    { n: 'cling film', icon: '🎞️', type: 'm', full: 'cling film or a clean plastic bag' },
    { n: 'clean, non-fluffy cloth', icon: '🧻', type: 'm', full: 'a clean, non-fluffy cloth' },
    { n: 'a timer', icon: '⏱️', type: 'm', full: 'a clock or a timer' },
  ],
  decoys: [
    { n: 'toothpaste', icon: '🪥', why: 'JANGAN pakai pasta gigi! Itu mitos — bisa menahan panas dan menyebabkan infeksi.' },
    { n: 'ice cubes', icon: '🧊', why: 'Jangan pakai es batu — terlalu dingin dan bisa merusak kulit lebih parah.' },
    { n: 'butter', icon: '🧈', why: 'Mentega/minyak menahan panas di kulit dan bisa menyebabkan infeksi.' },
    { n: 'fluffy cotton wool', icon: '☁️', why: 'Kapas berbulu bisa menempel di luka bakar. Pakai kain yang tidak berbulu.' },
  ],
  qty: [
    { q: 'How long should you cool the burn?', qId: 'Berapa lama luka bakar didinginkan?', t: 'under cool running water for 10 to 20 minutes', bad: ['under ice water for two hours', 'under hot water for one minute'], why: 'Dinginkan dengan air mengalir yang sejuk (bukan es, bukan air panas) selama 10–20 menit.' },
  ],
  steps: [
    { t: 'Move away from the heat source immediately.', id: 'Segera menjauh dari sumber panas.', v: 'Move', opts: ['Fry', 'Stir'], why: 'Berpindah/menjauh = move.', adv: 'immediately', advWhy: 'segera, jangan ditunda.', needs: [] },
    { t: 'Hold the burn under cool running water for 10 to 20 minutes.', id: 'Tahan bagian yang terbakar di bawah air mengalir yang sejuk selama 10–20 menit.', v: 'Hold', opts: ['Rub', 'Freeze'], why: 'Menahan sesuatu di satu posisi = hold.', adv: 'for 10 to 20 minutes', advWhy: 'durasi pendinginan yang dianjurkan.', needs: [0] },
    { t: 'Remove rings or tight things near the burn before it swells.', id: 'Lepaskan cincin atau benda ketat di dekat luka sebelum membengkak.', v: 'Remove', opts: ['Glue', 'Tie'], why: 'Melepas = remove.', adv: 'before it swells', advWhy: 'sebelum bengkak (adverb of time).', needs: [0] },
    { t: 'Do not put ice, butter or toothpaste on the burn.', id: 'Jangan menaruh es, mentega, atau pasta gigi pada luka bakar.', v: 'put', opts: ['peel', 'cut'], why: 'Kalimat larangan: Do not + V1 (put). Es, mentega, dan pasta gigi memperparah luka.', needs: [0] },
    { t: 'Cover the burn loosely with cling film.', id: 'Tutup luka bakar secara longgar dengan plastik wrap.', v: 'Cover', opts: ['Rub', 'Stir'], why: 'Menutup = cover.', adv: 'loosely', advWhy: 'longgar, jangan dibalut kencang.', needs: [1, 2, 3] },
    { t: 'See a doctor if the burn is bigger than your hand or blisters badly.', id: 'Temui dokter jika luka lebih besar dari telapak tanganmu atau melepuh parah.', v: 'See', opts: ['Fold', 'Fry'], why: 'Menemui dokter = see a doctor.' },
  ],
  note: 'Never burst the blisters. If you are not sure, ask an adult or call a doctor.',
  fix: {
    by: '@confused.cat', icon: '🔥',
    note: 'My big sister wrote this first-aid card for our kitchen. Is it safe?',
    noteId: 'Kakakku menulis kartu P3K ini untuk dapur kami. Apakah aman?',
    lines: [
      { t: 'First Aid for a Minor Burn', head: true },
      { t: 'First, move away from the heat source.' },
      { t: 'Then, put ice cubes on the burn for one hour.', e: { type: 'safety', fix: 'Then, hold the burn under cool running water for 10 to 20 minutes.', opts: ['Then, put butter on the burn for one hour.', 'Then, put ice cubes on the burn for two hours.'], why: 'Es batu bisa merusak kulit. Yang benar: air mengalir yang sejuk selama 10–20 menit.' } },
      { t: 'Next, you should putting toothpaste on it.', e: { type: 'verb', fix: 'Next, do not put toothpaste on it.', opts: ['Next, you should put toothpaste on it.', 'Next, putting butter on it.'], why: 'Pasta gigi tidak menyembuhkan luka bakar dan bisa menyebabkan infeksi. Larangan memakai imperative: Do not + V1.' } },
      { t: 'After that, cover the burn loosely with cling film.' },
      { t: 'Finally, burst the blisters with a needle.', e: { type: 'safety', fix: 'Finally, do not burst the blisters, and see a doctor if the burn gets worse.', opts: ['Finally, burst the blisters with your fingers.', 'Finally, cover the blisters with toothpaste.'], why: 'Lepuh melindungi kulit dari infeksi — jangan dipecahkan. Temui dokter bila memburuk.' } },
    ],
  },
  film: {
    q: 'Write 2–3 steps that tell a friend what to do for a small burn.', qId: 'Tulis 2–3 langkah P3K luka bakar ringan untuk temanmu.',
    keys: ['burn', 'water', 'cool', 'cling film', 'minutes', 'doctor', 'ice', 'toothpaste', 'cover'], starters: ['hold', 'remove', 'cover', 'do not'],
    model: 'First, hold the burn under cool running water for 10 to 20 minutes. Then, cover it loosely with cling film. Finally, do not put ice or toothpaste on it.',
  },
  vocab: {
    blisters: { d: 'small bubbles of liquid under the skin after a burn', id: 'lepuh / lecet berair', ex: 'Never burst the blisters.' },
    'cling film': { d: 'thin clear plastic for covering food', id: 'plastik wrap', ex: 'Cover the burn loosely with cling film.' },
    'running water': { d: 'water that flows from a tap', id: 'air mengalir', ex: 'Hold the burn under cool running water.' },
    swells: { d: 'becomes bigger, for example after an injury', id: 'membengkak', ex: 'Remove your ring before your finger swells.' },
    loosely: { d: 'not tightly', id: 'secara longgar', ex: 'Cover the burn loosely.' },
    minor: { d: 'small and not serious', id: 'ringan / kecil', ex: 'This is a minor burn.' },
  },
});
