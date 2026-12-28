'use strict';
/* ============================================================
   REVIEW: explanations for wrong answers, the scoop streak,
   and the Correction Desk (practise your mistakes until mastered)
   ============================================================ */

/* why a question word / helper verb does or does not fit */
const WORD_ID = {
  who: 'menanyakan orang (siapa)', what: 'menanyakan benda, kejadian, atau hal (apa)', when: 'menanyakan waktu (kapan)', where: 'menanyakan tempat (di mana)',
  why: 'menanyakan alasan (mengapa)', how: 'menanyakan cara atau keadaan (bagaimana)', which: 'menanyakan pilihan (yang mana)', whose: 'menanyakan pemilik (milik siapa)',
  'how many': 'menanyakan jumlah benda yang bisa dihitung', 'how much': 'menanyakan jumlah yang tidak terhitung atau harga', 'how long': 'menanyakan lama waktu',
  did: 'dipakai untuk simple past + kata kerja bentuk 1 (Did you see …?)', was: 'adalah "be" lampau untuk subjek tunggal (Was anyone hurt?)',
  were: 'adalah "be" lampau untuk subjek jamak (Were any patients …?)', is: 'adalah "be" sekarang untuk subjek tunggal', are: 'adalah "be" sekarang untuk subjek jamak',
  do: 'dipakai untuk kebiasaan sekarang dengan subjek jamak atau "you"', does: 'dipakai untuk kebiasaan sekarang dengan subjek tunggal (he, she, it)',
  has: 'dipakai + kata kerja bentuk 3 (present perfect, subjek tunggal)', have: 'dipakai + kata kerja bentuk 3 (present perfect)',
  had: 'dipakai + kata kerja bentuk 3 (past perfect)', will: 'menanyakan masa depan', could: 'menanyakan kemampuan di masa lalu',
};
const SAY_ID = {
  says: '"says" adalah present. Berita memakai past: said.', say: '"say" adalah present. Berita memakai past: said.',
  'is saying': '"is saying" berarti sedang berlangsung. Kutipan di berita memakai past sederhana.', saying: '"saying" tidak bisa jadi kata kerja utama tanpa "be".',
  tell: '"tell" adalah present dan butuh objek orang.', told: '"told" harus langsung diikuti orang (told reporters).', speak: '"speak" tidak dipakai untuk mengantar kutipan.',
  spoke: '"spoke" perlu "to" dan tidak dipakai untuk mengantar kutipan.', talked: '"talked" perlu "to" dan tidak dipakai untuk mengantar kutipan.',
  said: '"said" tidak cocok di posisi ini: kalimatnya butuh bentuk lain.', explaining: '"explaining" (-ing) tidak bisa jadi kata kerja utama.',
  explains: '"explains" adalah present. Berita memakai past.', explain: '"explain" adalah bentuk dasar, bukan past.', 'was explain': '"was explain" bukan bentuk yang benar.',
  explanation: '"explanation" adalah kata benda, bukan kata kerja.', spoken: '"spoken" adalah bentuk 3 dan butuh "has/had".',
  'Told by': '"Told by" tidak dipakai untuk menyebut sumber seperti ini.', 'Said': '"Said" tidak bisa membuka keterangan sumber di awal kalimat.',
  'Explaining': '"Explaining" tidak dipakai untuk menyebut sumber.', 'Agree with': '"Agree with" berarti setuju dengan, bukan menurut.',
  'Telling': '"Telling" tidak dipakai untuk menyebut sumber.', 'In the opinion': 'Yang benar "In the opinion of …", dan berita lebih memakai "According to".',
};
const Explain = {
  question(word, need) {
    const m = WORD_ID[word.toLowerCase()];
    return `✗ <b>${esc(word)}</b> ${m ? esc(m) : 'tidak cocok di sini'}. Yang ingin kamu cari tahu: <b>${esc(need || '')}</b>.`;
  },
  saying(att, j) {
    if (att.wrong && att.wrong[j]) return '✗ ' + esc(att.wrong[j]);
    const o = att.opts[j];
    return '✗ ' + esc(SAY_ID[o] || 'Bentuk itu tidak cocok. Lihat posisi dan tense kalimatnya.');
  },
  value(v) { const x = NEWS_VALUES[v]; return `✗ <b>${x.name}</b> = ${esc(x.id.toLowerCase())}. Itu bukan alasan utama berita ini layak muat.`; },
  copy(c, j) { return `✗ <b>${esc(c.opts[j])}</b> artinya "${esc((c.optsTr || [])[j] || '?')}". Cari kata yang berarti "${esc(c.plainTr || c.plain)}".`; },
};

/* attribution sentence shown to the student for quote q */
function attParts(q) {
  const A = q.att;
  const reported = /^reported/i.test(A.line.trim());
  const endQ = /\{q\}”\s*\.?\s*$/.test(A.line);
  const line = A.line.replace('{q}', reported || endQ ? q.t : q.t.replace(/\.$/, ',')).replace(/([.!?])”\.$/, '$1”');
  return { reported, line };
}
const verbOf = (t) => { const m = t.match(/\{([^}]+)\}/); return { before: t.slice(0, m.index), after: t.slice(m.index + m[0].length), opts: m[1].split('|') }; };

/* ---------- scoop streak: consecutive first-try answers ---------- */
const Streak = {
  hit() {
    if (!G) return;
    G.streak = (G.streak || 0) + 1;
    G.bestStreak = Math.max(G.bestStreak || 0, G.streak);
    if (G.streak >= 3) { Streak.chip(G.streak); XP.add(2); }
  },
  miss() { if (G) G.streak = 0; },
  chip(n) {
    const old = $('.streak-chip'); if (old) old.remove();
    const c = document.createElement('div'); c.className = 'streak-chip';
    c.innerHTML = `<b>×${n}</b> Scoop streak! <small>+2 XP</small>`;
    FX.layer().appendChild(c);
    // a silent volume of 0 would throw in Web Audio, so play only when sound is on
    if (Sound.on) Sound.tone(520 + Math.min(n, 12) * 70, 0.16, { type: 'triangle', vol: 0.14, when: 0.16 });
    setTimeout(() => c.remove(), 1500);
  },
};

/* ---------- Correction Desk ---------- */
const Review = {
  all() { const d = Save.data; if (!d.review || typeof d.review !== 'object') d.review = {}; return d.review; },
  miss(id) {
    const r = Review.all();
    const it = r[id] || (r[id] = { n: 0, ok: 0 });
    it.n++; it.ok = 0;
    if (G) G.missed.add(id);
    Streak.miss();
    Save.save();
  },
  ids() { return Object.keys(Review.all()).filter((id) => Review.build(id)); },
  count() { return Review.ids().length; },

  /* turn a stored id back into a multiple-choice question (null if the data is gone) */
  build(id) {
    const [kind, a, b, c] = id.split(':');
    const story = STORIES.find((s) => s.id === a);
    const tipOf = () => (a === '@' ? (STORIES.find((s) => s.id === b) || {}).tip : TIP_POOL.find((t) => t.t === id.slice(kind.length + 1)));
    const opts = (list, right, why) => list.map((t, j) => ({ t, ok: j === right, why: j === right ? '' : why(j) }));
    try {
      if (kind === 'tip' || kind === 'val') {
        const t = tipOf(); if (!t) return null;
        const news = a === '@' ? true : t.news;
        if (kind === 'tip') {
          return { label: 'Berita atau bukan?', context: `<div class="rv-quote">${UI.en(t.t, t.tr)}</div>`, q: 'Is this newsworthy?', why: t.whyTr,
            opts: [{ t: '🗑️ Not news', ok: !news, why: '✗ Kejadian ini berdampak, baru, atau tidak biasa.' }, { t: '📰 It\'s news!', ok: news, why: '✗ ' + (t.whyTr || 'Ini kejadian biasa.') }] };
        }
        const others = Object.keys(NEWS_VALUES).filter((v) => v !== t.value && !(t.ok || []).includes(v));
        const list = [t.value].concat(shuffle(others).slice(0, 2));
        return { label: 'Nilai berita', context: `<div class="rv-quote">${UI.en(t.t, t.tr)}</div>`, q: 'Which <b>news value</b> makes it newsworthy?', why: t.whyTr,
          opts: list.map((v, j) => ({ t: NEWS_VALUES[v].icon + ' ' + NEWS_VALUES[v].name, ok: j === 0, why: j === 0 ? '' : Explain.value(v) })) };
      }
      if (kind === 'rush') {
        const w = a, phrase = id.slice(kind.length + w.length + 2);
        if (!WS.includes(w) || !phrase) return null;
        return { label: '5W + 1H', context: `<div class="rv-quote type">${esc(phrase)}</div>`, q: 'Which question does this phrase answer?', why: `${w.toUpperCase()} = ${W_INFO[w].id}`,
          opts: WS.map((x) => ({ t: x.toUpperCase(), ok: x === w, why: x === w ? '' : `✗ ${x.toUpperCase()} = ${W_INFO[x].id}` })) };
      }
      if (!story) return null;
      if (kind === 'q') {
        const p = story.sources[b], q = p && p.qs[+c]; if (!q) return null;
        return { label: 'Kata tanya · ' + story.title, context: `<div class="rv-need">🎯 Cari tahu: <b>${esc(q.need)}</b></div>`, q: esc(q.q).replace('___', '<u class="gap">_____</u>'), why: `${q.opts[q.a]} ${WORD_ID[q.opts[q.a].toLowerCase()] || ''}.`,
          opts: opts(q.opts, q.a, (j) => Explain.question(q.opts[j], q.need)) };
      }
      if (kind === 'doc') {
        const d = story.docs[b]; if (!d) return null;
        return { label: 'Reading · ' + story.title, context: `<div class="docwrap rv-doc">${Docs.render(d)}</div>`, q: esc(d.check.q), why: d.check.why,
          opts: opts(d.check.opts, d.check.a, () => '✗ ' + (d.check.why || 'Baca lagi dengan teliti.')) };
      }
      if (kind === 'hl') {
        const H = story.write.headlines;
        return { label: 'Headline · ' + story.title, context: `<div class="rv-quote">${esc(story.blurb)}</div>`, q: 'Which is the best <b>headline</b>?', why: H.find((h) => h.ok).whyTr,
          opts: H.map((h) => ({ t: h.t, ok: !!h.ok, why: h.ok ? '' : '✗ ' + h.whyTr })) };
      }
      if (kind === 'bg') {
        const s = story.write.background[+b]; if (!s || s.opinion) return null;
        const p = verbOf(s.t);
        return { label: 'Verb form · ' + story.title, context: '', q: `${esc(p.before)}<u class="gap">_____</u>${esc(p.after)}`, why: s.tip,
          opts: opts(p.opts, 0, () => '✗ ' + (s.tip || 'Perhatikan waktunya.')) };
      }
      if (kind === 'qt') {
        const q = story.write.quotes[+b]; if (!q || !q.att) return null;
        const P = attParts(q);
        return { label: (P.reported ? 'Reported speech · ' : 'Saying verb · ') + story.title,
          context: P.reported ? `<div class="rv-quote">Direct: “${esc(q.t)}”</div>` : '',
          q: P.reported ? 'Choose the correct <b>reported speech</b>:' : esc(P.line).replace('___', '<u class="gap">_____</u>'), why: P.reported ? 'Dalam reported speech, tense mundur satu langkah dan kata ganti menyesuaikan.' : '',
          opts: opts(q.att.opts, q.att.a, (j) => Explain.saying(q.att, j)) };
      }
      if (kind === 'quote') {
        const q = story.write.quotes[+b]; if (!q || q.ok) return null;
        return { label: 'Choose sources · ' + story.title, context: `<div class="rv-quote">“${esc(q.t)}”</div>`, q: 'Should this quote go in the news story?', why: q.whyTr,
          opts: [{ t: '✔ Yes, quote it', ok: false, why: '✗ ' + q.whyTr }, { t: '✖ No, leave it out', ok: true, why: '' }] };
      }
      if (kind === 'cp') {
        const it = story.write.copy[+b]; if (!it) return null;
        return { label: 'Vocabulary · ' + story.title, context: `<div class="rv-need">🎯 ${esc(it.plain)} <small>(${esc(it.plainTr)})</small></div>`, q: esc(it.s).replace('___', '<u class="gap">_____</u>'),
          why: `${it.opts[it.a]} = ${it.optsTr[it.a]}`, opts: opts(it.opts, it.a, (j) => Explain.copy(it, j)) };
      }
      if (kind === 'w5') {
        const k = story.clues[b]; if (!k) return null;
        const right = k.fake ? 'fake' : k.w === null ? 'side' : k.w;
        const why = k.fake || k.w === null ? k.whyTr : `Fakta ini menjawab ${k.w.toUpperCase()}: ${W_INFO[k.w].id}`;
        const list = WS.map((w) => ({ k: w, t: w.toUpperCase() })).concat([{ k: 'fake', t: '🚫 Rumour: do not use' }, { k: 'side', t: '📎 Small side detail' }]);
        return { label: '5W + 1H · ' + story.title, context: `<div class="rv-quote type">${esc(k.t)}</div>`, q: 'Where does this belong on the board?', why,
          opts: list.map((o) => ({ t: o.t, ok: o.k === right, why: o.k === right ? '' : '✗ ' + why })) };
      }
    } catch (e) { return null; }
    return null;
  },

  /* ---------- practice session ---------- */
  start(only) {
    Sound.init();
    const all = Review.all();
    let ids = (only && only.length ? only : Review.ids()).filter((id) => all[id] && Review.build(id));
    ids = shuffle(ids).sort((x, y) => all[y].n - all[x].n).slice(0, 8);
    const S = { queue: shuffle(ids), total: ids.length, mastered: 0, answered: 0 };
    Review.S = S;
    $('#screen-page').innerHTML = `<div class="page review">
      <div class="page-head"><button class="btn ghost" id="pg-back">❮ Back</button><h2>Correction Desk</h2><div class="stars-total" id="rv-count"></div></div>
      <div class="rv-bar"><i></i></div><div class="rv-host"></div></div>`;
    UI.show('page');
    $('#pg-back').onclick = () => { Review.S = null; Main.title(); };
    if (!ids.length) {
      $('#rv-count').textContent = '0';
      $('.rv-host').innerHTML = `<div class="rv-card center"><h3>Meja koreksi kosong 🎉</h3><p>Belum ada kesalahan yang perlu dilatih. Jawaban yang salah saat liputan atau di 5W Rush akan muncul di sini.</p><button class="btn primary big" id="rv-go">📋 Ke papan tugas</button></div>`;
      $('#rv-go').onclick = () => Main.select();
      return;
    }
    Review.next();
  },
  next() {
    const S = Review.S; if (!S) return;
    $('#rv-count').textContent = S.mastered + '/' + S.total;
    $('.rv-bar i').style.width = (100 * S.mastered / S.total) + '%';
    if (!S.queue.length) return Review.end();
    const id = S.queue[0], item = Review.build(id), r = Review.all()[id];
    if (!item || !r) { S.queue.shift(); return Review.next(); }
    Rich.story = STORIES.find((s) => s.id === id.split(':')[1]) || null; // highlighted words stay tappable
    const host = $('.rv-host');
    const list = item.opts.length > 2 && !/^5W/.test(item.label) ? shuffle(item.opts) : item.opts;
    host.innerHTML = `<div class="rv-card">
      <div class="rv-label">${esc(item.label)} <span class="rv-dots" title="Jawab benar 2 kali untuk menguasai"><i class="${r.ok >= 1 ? 'on' : ''}"></i><i></i></span></div>
      ${item.context}<div class="rv-q">${item.q}</div>
      <div class="rv-opts">${list.map((o, i) => `<button class="rv-opt" data-i="${i}">${esc(o.t)}</button>`).join('')}</div>
      <div class="rv-fb" aria-live="polite"></div></div>`;
    $$('.rv-opt', host).forEach((b) => b.onclick = () => Review.answer(id, item, list[+b.dataset.i], b));
    UI.fresh(host);
    window.scrollTo(0, 0);
  },
  answer(id, item, opt, btn) {
    const S = Review.S; if (!S || S.locked) return;
    S.locked = true; S.answered++;
    const host = $('.rv-host'), all = Review.all(), r = all[id];
    $$('.rv-opt', host).forEach((b) => { b.disabled = true; });
    let msg;
    if (opt.ok) {
      btn.classList.add('right'); Sound.play('good');
      r.ok++;
      S.queue.shift();
      if (r.ok >= 2) {
        delete all[id]; S.mastered++; Save.data.mastered = (Save.data.mastered || 0) + 1;
        XP.add(5); if (Save.data.mastered >= 10) Badge.give('fixer');
        msg = `<div class="okbox">✓ <b>Dikuasai!</b> Keluar dari meja koreksi. +5 XP</div>`;
      } else { S.queue.push(id); msg = `<div class="okbox">✓ Benar! Sekali lagi nanti untuk benar-benar menguasainya.</div>`; }
    } else {
      btn.classList.add('wrong'); Sound.play('bad');
      r.ok = 0; r.n++;
      S.queue.shift(); S.queue.splice(Math.min(2, S.queue.length), 0, id);
      const right = $$('.rv-opt', host).find((b) => item.opts.some((o) => o.ok && o.t === b.textContent));
      if (right) right.classList.add('right');
      msg = `<div class="warnbox">${opt.why || '✗ Belum tepat.'}</div>`;
    }
    Save.save();
    $('#rv-count').textContent = S.mastered + '/' + S.total;
    $('.rv-bar i').style.width = (100 * S.mastered / S.total) + '%';
    const fb = $('.rv-fb', host);
    fb.innerHTML = `${msg}${item.why && opt.ok ? `<div class="rv-why">💡 ${esc(item.why)}</div>` : ''}<button class="btn primary big rv-next">Lanjut ▶</button>`;
    const nx = $('.rv-next', fb);
    nx.onclick = () => { S.locked = false; Review.next(); };
    nx.focus({ preventScroll: true });
    nx.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  },
  end() {
    const S = Review.S; S.locked = false;
    const left = Review.count();
    Sound.play('fanfare'); FX.confetti(90);
    $('.rv-host').innerHTML = `<div class="rv-card center"><div class="rv-medal">${Art.medal()}</div><h3>Koreksi selesai!</h3>
      <p>Kamu menguasai <b>${S.mastered}</b> soal yang tadinya salah.${left ? ` Masih ada <b>${left}</b> soal lain di meja koreksi.` : ' Meja koreksi sekarang kosong!'}</p>
      <div class="row center"><button class="btn ghost" id="rv-menu">Menu</button>${left ? '<button class="btn primary big" id="rv-more">Latihan lagi ▶</button>' : '<button class="btn primary big" id="rv-board">📋 Liput berita</button>'}</div></div>`;
    $('#rv-menu').onclick = () => Main.title();
    const m = $('#rv-more'); if (m) m.onclick = () => Review.start();
    const bd = $('#rv-board'); if (bd) bd.onclick = () => Main.select();
  },
};
