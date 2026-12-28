'use strict';
/* ============================================================
   PRACTICE MY MISTAKES: every missed question is kept in the
   save and asked again until it is answered right twice in a row.
   ============================================================ */
const Practice = {
  NEED: 2,
  MAX: 60,
  list() { return Save.data.misses; },
  count() { return Save.data.misses.length; },
  id(q, a) { let h = 0; const s = q + '|' + a; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h.toString(36); },
  /* item: { k: label, q, a, opts: [wrong…], why } */
  add({ k = 'Review', q, a, opts = [], why = '' }) {
    q = Rich.plain(q); a = Rich.plain(a);
    opts = [...new Set(opts.map((o) => Rich.plain(o)))].filter((o) => o && o !== a).slice(0, 3);
    if (!q || !a || !opts.length) return;
    const id = this.id(q, a);
    const old = Save.data.misses.find((m) => m.id === id);
    if (old) old.s = 0;
    else {
      Save.data.misses.push({ id, k, q, a, opts, why: Rich.plain(why), s: 0 });
      if (Save.data.misses.length > this.MAX) Save.data.misses.shift();
    }
    Save.save();
  },
  /* returns true when the item has just been mastered and removed */
  answer(item, ok) {
    const m = Save.data.misses.find((x) => x.id === item.id);
    if (!m) return false;
    m.s = ok ? m.s + 1 : 0;
    const done = m.s >= this.NEED;
    if (done) {
      Save.data.misses = Save.data.misses.filter((x) => x !== m);
      Save.data.mastered = (Save.data.mastered || 0) + 1;
    }
    Save.save();
    return done;
  },
  run(onExit) {
    const queue = shuffle(Save.data.misses);
    const total = queue.length;
    let mastered = 0, right = 0, asked = 0, opts = [], cur = null, lock = false;
    const kd = (e) => {
      const n = +e.key;
      if (n >= 1 && n <= opts.length) { const b = $$('.pr-opt')[n - 1]; if (b) b.click(); }
    };
    const card = UI.modal(`<div class="practice"><h2>Practice my mistakes</h2>
      <p class="pr-help">Jawab benar <b>2× berturut-turut</b> untuk menghapus soal dari daftar.</p>
      <div class="pr-bar"><i id="pr-i"></i></div><div class="pr-st" id="pr-st"></div>
      <div id="pr-body"></div></div>`, { cls: 'wide', sticky: true, onClose: () => { document.removeEventListener('keydown', kd); if (onExit) onExit(); } });
    document.addEventListener('keydown', kd);
    const status = () => {
      $('#pr-i', card).style.width = (total ? (mastered / total) * 100 : 100) + '%';
      $('#pr-st', card).textContent = `${mastered}/${total} mastered · ${queue.length} in the queue`;
    };
    const end = () => {
      opts = [];
      status();
      if (mastered) { Sound.play(queue.length ? 'level' : 'fanfare'); UI.confetti(60); }
      if ((Save.data.mastered || 0) >= 10) award('doctor');
      addXP(mastered * 5);
      $('#pr-body', card).innerHTML = `<div class="pr-end pop-in">${Art.medal('doctor')}<h3>${total ? 'All clear!' : 'Nothing to practise'}</h3>
        <p>${total ? `Kamu menguasai <b>${mastered}</b> soal (${right}/${asked} jawaban benar). +${mastered * 5} followers.` : 'Belum ada kesalahan yang disimpan. Layani pesanan dulu!'}</p>
        <button class="btn primary big" id="pr-done">Done</button></div>`;
      $('#pr-done', card).onclick = () => UI.close();
    };
    const show = () => {
      if (!card.isConnected || !$('#pr-body', card)) return;
      if (!queue.length) { end(); return; }
      cur = queue.shift(); lock = false;
      opts = shuffle([cur.a].concat(cur.opts));
      status();
      $('#pr-body', card).innerHTML = `<div class="pr-q ticket pop-in"><div class="ask-k">${esc(cur.k)}</div><div class="ask-q">${esc(cur.q)}</div>
        <div class="ask-opts">${opts.map((o, i) => `<button class="opt pr-opt" data-i="${i}"><span class="opt-l">${i + 1}</span><span class="opt-t">${esc(o)}</span></button>`).join('')}</div><div class="pr-fb"></div></div>`;
      $$('.pr-opt', card).forEach((b) => b.onclick = () => {
        if (lock) return; lock = true;
        const ok = opts[+b.dataset.i] === cur.a;
        asked++; if (ok) right++;
        $$('.pr-opt', card).forEach((x) => { x.disabled = true; if (opts[+x.dataset.i] === cur.a) { x.classList.add('right'); $('.opt-l', x).innerHTML = Art.ui('check'); } });
        if (!ok) { b.classList.add('wrong'); $('.opt-l', b).innerHTML = Art.ui('cross'); }
        const done = this.answer(cur, ok);
        if (done) mastered++;
        else queue.splice(ok ? queue.length : Math.min(2, queue.length), 0, Object.assign(cur, { s: ok ? (cur.s || 0) + 1 : 0 }));
        Sound.play(ok ? (done ? 'ding' : 'good') : 'bad');
        status();
        const why = cur.why || (ok ? '' : 'Jawaban yang benar ditandai hijau.');
        $('.pr-fb', card).innerHTML = UI.fb(ok ? 2 : 0, (done ? 'Dikuasai! ' : '') + why) + '<div class="row-btns center"><button class="btn primary" id="pr-next">Next ›</button></div>';
        announce((ok ? 'Benar. ' : 'Belum tepat. ') + why);
        const nx = $('#pr-next', card); nx.onclick = show; nx.focus({ preventScroll: true }); scrollToShow(nx);
      });
    };
    show();
  },
};
