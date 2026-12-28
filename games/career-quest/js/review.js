'use strict';
/* ============================================================
   MISTAKE CLINIC: every missed question is kept and asked again
   until it has been answered correctly twice in a row.
   ============================================================ */
const CLINIC_MAX = 60;   // newest mistakes kept in the save
const CLINIC_ROUND = 8;  // questions per visit

const Clinic = {
  all() { return Save.data.mistakes || (Save.data.mistakes = {}); },
  count() { return Object.keys(this.all()).length; },
  /* m: { where, q, a, why, wrong: [...] } — plain text only */
  add(m) {
    const wrong = Array.from(new Set((m.wrong || []).filter((w) => w && w !== m.a)));
    if (!m.q || !m.a || !wrong.length) return;
    const id = KVoice.hash(`${m.where}|${m.q}|${m.a}`);
    const all = this.all();
    all[id] = { where: m.where, q: m.q, a: m.a, why: m.why || '', wrong: wrong.slice(0, 5), s: 0, t: Date.now() };
    const ids = Object.keys(all);
    if (ids.length > CLINIC_MAX) ids.sort((x, y) => all[x].t - all[y].t).slice(0, ids.length - CLINIC_MAX).forEach((k) => delete all[k]);
    Save.save();
  },
  open(after) {
    const all = this.all();
    const queue = shuffle(Object.keys(all).sort((x, y) => all[y].t - all[x].t).slice(0, CLINIC_ROUND));
    const total = queue.length;
    let mastered = 0, asked = 0;
    const card = UI.modal(`<div class="clinic"><h2>${icon('clinic')} Mistake Clinic</h2><div id="cl-body"></div></div>`, { cls: 'wide', onClose: () => { if (after) after(); } });
    const body = $('#cl-body', card);

    if (!total) {
      body.innerHTML = `<div class="cl-empty">${icon('sparkle')}<p><b>No mistakes to practise!</b></p><p class="small" lang="id">Soal yang kamu jawab salah akan muncul di sini untuk dilatih lagi.</p></div>`;
      UI.nextBtn(body, 'Back', () => UI.close(), 'big');
      return;
    }

    const ask = () => {
      const id = queue[0], m = all[id];
      if (!m) { queue.shift(); if (queue.length) ask(); else finish(); return; }
      const opts = shuffle([m.a, ...shuffle(m.wrong).slice(0, 3)]);
      asked++;
      body.innerHTML = `<div class="cl-top"><span>${mastered} mastered</span><div class="bar"><i style="width:${Math.round(mastered / total * 100)}%"></i></div><span>${queue.length} to go</span></div>
        <div class="cl-where">${esc(m.where)}</div>
        <div class="cl-q">${esc(m.q)}</div>
        <div class="opts">${opts.map((o, i) => `<button class="opt" data-i="${i}" data-key="${i + 1}">${esc(o)}</button>`).join('')}</div>
        <div class="task-fb" aria-live="polite"></div>`;
      card.scrollTop = 0;
      $$('.opt', body).forEach((b) => b.onclick = () => {
        const ok = opts[+b.dataset.i] === m.a;
        $$('.opt', body).forEach((x, i) => { x.disabled = true; if (opts[i] === m.a) x.classList.add('ok'); });
        if (!ok) b.classList.add('no');
        Sound.play(ok ? 'good' : 'bad');
        queue.shift();
        let done = false;
        if (ok) {
          m.s = (m.s || 0) + 1;
          if (m.s >= 2) { done = true; delete all[id]; mastered++; Save.data.mastered = (Save.data.mastered || 0) + 1; addXP(5); UI.float('+5 XP'); if (Save.data.mastered >= 10) award('clinic'); } else queue.push(id);
        } else {
          m.s = 0;
          queue.splice(Math.min(2, queue.length), 0, id);
        }
        Save.save();
        const note = m.why ? `<span lang="id">${esc(m.why)}</span>` : '';
        $('.task-fb', body).innerHTML = UI.fb(ok ? 'good' : 'bad', note, ok ? (done ? 'Mastered!' : 'Correct! Once more later.') : 'Not yet. It will come back.');
        UI.nextBtn($('.task-fb', body), queue.length ? 'Next' : 'Finish', () => (queue.length ? ask() : finish()));
      });
    };

    const finish = () => {
      body.innerHTML = `<div class="cl-empty">${icon('trophy')}<p><b>Round finished!</b></p>
        <p>You mastered <b>${mastered}</b> of ${total} (${asked} answers). +${mastered * 5} XP</p>
        <p class="small" lang="id">${this.count() ? `Masih ada ${this.count()} soal di klinik.` : 'Klinikmu kosong. Hebat!'}</p></div>`;
      Sound.play('level'); if (mastered === total) UI.confetti(50);
      if (this.count()) UI.nextBtn(body, 'Practise more', () => this.open(after), 'big');
      const b = document.createElement('button'); b.className = 'btn ghost'; b.textContent = 'Close'; b.onclick = () => UI.close(); body.appendChild(b);
    };

    ask();
  },
};
