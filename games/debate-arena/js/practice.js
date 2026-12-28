'use strict';
/* ============================================================
   PRACTICE MY MISTAKES — missed questions are stored in the save
   and asked again until each one is answered correctly twice in
   a row.
   Save.data.mistakes: [{ k, c (context), q, ok, o: [{ t, s, why, whyId }] }]
   ============================================================ */
const Mistakes = {
  MAX: 40, // keeps the save small for cloud sync
  ROUND: 8,
  get list() { if (!Array.isArray(Save.data.mistakes)) Save.data.mistakes = []; return Save.data.mistakes; },
  add(q, opts) {
    const best = opts.find((o) => o.s === 2 && o.t);
    if (!best) return;
    // keep one right answer only, so every stored question has a single key
    const o = [best].concat(opts.filter((x) => x.s < 2 && x.t)).map((x) => ({ t: unpost(x.t), s: x.s, why: x.why || '', whyId: x.whyId || '' }));
    const k = Rich.plain(q) + '|' + o[0].t;
    const old = this.list.findIndex((m) => m.k === k);
    if (old >= 0) this.list.splice(old, 1);
    this.list.push({ k, c: G ? `${G.m.title} · ${SIDE[G.side].name}` : '', q: Rich.plain(q), ok: 0, o });
    while (this.list.length > this.MAX) this.list.shift();
    Save.save();
  },

  practise(onClose) {
    let queue = shuffle(this.list).slice(0, this.ROUND);
    let asked = 0, right = 0, mastered = 0;
    const total = queue.length;
    const card = UI.modal('<div class="pr"></div>', { cls: 'wide', onClose });
    const box = $('.pr', card);
    const head = () => `<div class="pr-h"><h2>${ic('target')} Practice my mistakes</h2><span class="pr-n">${this.list.length} to master</span></div>`;

    const finish = () => {
      if (mastered) addXP(mastered * 5);
      box.innerHTML = head() + `<div class="center pr-end pop-in">${medalArt('target', right > 0)}
        <h3>${this.list.length ? 'Good work!' : 'All mistakes mastered!'}</h3>
        <p><b>${right}</b> right answers out of ${asked} · <b>${mastered}</b> mastered${mastered ? ` · +${mastered * 5} XP` : ''}</p>
        <p class="small" lang="id">Soal dianggap dikuasai setelah dijawab benar dua kali berturut-turut.</p>
        <div class="row-btns center">${this.list.length ? '<button class="btn ghost pr-again">Practise again</button>' : ''}<button class="btn primary pr-done">Done</button></div></div>`;
      $('.pr-done', box).onclick = () => UI.close();
      const again = $('.pr-again', box); if (again) again.onclick = () => { this.practise(onClose); };
      if (mastered) { Sound.play('level'); UI.confetti(50); }
    };

    const next = () => {
      // stop after 20 answers so a round never drags on
      if (!queue.length || asked >= 20) { finish(); return; }
      const m = queue.shift();
      const list = shuffle(m.o);
      box.innerHTML = head() + `<div class="bar pr-bar"><i style="width:${Math.round((mastered / Math.max(1, total)) * 100)}%"></i></div>
        <div class="pr-c">${esc(m.c)}</div><div class="ask-q">${esc(m.q)}</div>
        <div class="ask-opts">${list.map((o, i) => `<button class="opt" data-i="${i}"><span class="opt-l">${'ABCDE'[i]}</span><span class="opt-t">${Rich.html(o.t)}</span></button>`).join('')}</div>
        <div class="ask-fb"></div>`;
      card.scrollTop = 0;
      let done = false;
      $$('.opt', box).forEach((b) => b.onclick = () => {
        if (done) return; done = true;
        const i = +b.dataset.i, o = list[i], ok = o.s === 2, best = list.find((x) => x.s === 2);
        markOptions($$('.opt', box), list, i);
        asked++;
        const at = this.list.indexOf(m);
        let note = '';
        if (ok) {
          right++; m.ok = (m.ok || 0) + 1; Sound.play('good');
          if (m.ok >= 2) {
            if (at >= 0) this.list.splice(at, 1);
            mastered++; Save.data.mastered = (Save.data.mastered || 0) + 1;
            if (Save.data.mastered >= 5) award('comeback');
            note = `<div class="streak">${ic('star')} Mastered!</div>`;
          } else { queue.push(m); note = '<div class="streak" lang="id">Jawab benar sekali lagi untuk menguasainya.</div>'; }
        } else { m.ok = 0; queue.push(m); Sound.play('bad'); }
        Save.save();
        const fb = $('.ask-fb', box);
        fb.innerHTML = UI.fb(o.s, o.why, o.whyId) + note
          + (ok ? '' : `<div class="fb-best"><b>Best answer:</b> ${Rich.html(best.t)}<br><small>${esc(best.why)}</small></div>`)
          + `<div class="row-btns end"><button class="btn primary nx">Next ${ic('next')}</button></div>`;
        $('.nx', fb).onclick = next;
        $('.nx', fb).focus({ preventScroll: true });
        reveal(fb);
      });
    };

    if (!total) { box.innerHTML = head() + '<p class="center" lang="id">Belum ada soal yang salah. Mainkan satu debat dulu!</p>'; return; }
    next();
  },
};
