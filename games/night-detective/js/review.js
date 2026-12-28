'use strict';
/* ============================================================
   REVIEW: every missed question goes on a practice list and is
   asked again until it is answered correctly twice in a row.
   Saved in Save.data.missed; no effect on stars.
   ============================================================ */

const Review = {
  MAX: 60,        // oldest entries drop off
  PER_ROUND: 6,
  _bank: null,

  data() { return Save.data.missed; },
  hash(s) {
    let h = 0x811c9dc5;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    return h.toString(36);
  },
  bankKey(q) { return 'b:' + this.hash([q.topic, q.ctx || '', q.q || (q.parts || q.words).join(' ')].join('|')); },

  miss(key, item) {
    const m = this.data();
    m[key] = Object.assign({}, item, { s: 0, at: Date.now() });
    const keys = Object.keys(m);
    if (keys.length > this.MAX) keys.sort((a, b) => m[a].at - m[b].at).slice(0, keys.length - this.MAX).forEach((k) => delete m[k]);
    Save.save();
  },
  /** a correct answer counts toward mastery; two in a row removes the item */
  ok(key) {
    const m = this.data(), e = m[key];
    if (!e) return false;
    e.s = (e.s || 0) + 1;
    const mastered = e.s >= 2;
    if (mastered) delete m[key];
    Save.save();
    return mastered;
  },

  /** the question behind a stored entry, or null if it no longer exists */
  resolve(key, e) {
    if (!e) return null;
    if (e.k === 'bank') {
      if (!this._bank) { this._bank = {}; BANK.forEach((q) => (this._bank[this.bankKey(q)] = q)); }
      return this._bank[key] || null;
    }
    if (e.k === 'read') {
      const ex = EXHIBITS.find((x) => x.id === e.ex), q = ex && ex.questions[e.n];
      return q ? { ex, q: q.q, options: q.options, answer: q.answer, explain: q.explain, tag: `Reading · ${q.skill}` } : null;
    }
    if (e.k === 'mcq' && e.opts && e.opts.length > 1) return { q: e.q, ctx: e.ctx, options: e.opts, answer: 0, explain: e.why, tag: e.tag, topic: e.topic };
    return null;
  },
  keys() { const m = this.data(); return Object.keys(m).filter((k) => this.resolve(k, m[k])); },
  count() { return this.keys().length; },

  start() {
    const m = this.data();
    const all = this.keys().sort((a, b) => m[a].at - m[b].at);
    if (!all.length) {
      UI.modal(`<h2>${ART.ic('retry')} Practise mistakes</h2><p>Your list is empty. Well done! Questions you miss in a case or in training will appear here.${tr('Daftarmu kosong. Bagus! Soal yang kamu jawab salah akan muncul di sini untuk dilatih lagi.')}</p>`, { cls: 'narrow' });
      return;
    }
    const round = shuffle(all.slice(0, this.PER_ROUND));
    const queue = round.slice();
    let asked = 0, mastered = 0, right = 0;
    const box = UI.modal(`<div class="training"><div class="tr-head"><h2>${ART.ic('retry')} Practise mistakes</h2><span id="rv-prog"></span></div><p class="muted small">Answer each one correctly twice to remove it from your list.${tr('Jawab benar dua kali untuk menghapus soal dari daftar.')}</p><div class="meter"><i id="rv-meter"></i></div><div id="rv-box"></div></div>`, { cls: 'narrow' });
    const qbox = box.querySelector('#rv-box');

    const handle = (key, ok) => {
      if (ok) {
        right++;
        if (this.ok(key)) mastered++;
        else queue.push(key); // ask it once more, later
      } else {
        if (m[key]) { m[key].s = 0; Save.save(); }
        queue.splice(Math.min(2, queue.length), 0, key); // comes back soon
      }
    };
    const end = () => {
      const left = this.count();
      box.querySelector('#rv-meter').style.width = '100%';
      box.querySelector('#rv-prog').textContent = '';
      qbox.innerHTML = `<div class="tr-end"><div class="big">${mastered}/${round.length}</div><p>mastered in this round${tr('soal dikuasai di ronde ini')}</p><p class="muted">${right}/${asked} correct answers · ${left} still on your list${tr(`${right} dari ${asked} jawaban benar · ${left} soal masih ada di daftar`)}</p><div class="row">${left ? '<button class="btn primary" id="rv-again">Next round ▶</button>' : ''}<button class="btn ghost" id="rv-done">Done</button></div></div>`;
      Sound.sting(mastered > 0);
      const again = qbox.querySelector('#rv-again');
      if (again) again.onclick = () => { UI.closeModal(true); this.start(); };
      qbox.querySelector('#rv-done').onclick = () => UI.closeModal();
    };
    const next = () => {
      while (queue.length && !this.resolve(queue[0], m[queue[0]])) queue.shift();
      if (!queue.length || asked >= this.PER_ROUND * 4) { end(); return; }
      const key = queue.shift();
      const e = m[key], q = this.resolve(key, e);
      asked++;
      box.querySelector('#rv-meter').style.width = Math.round(mastered / round.length * 100) + '%';
      box.querySelector('#rv-prog').textContent = `Mastered ${mastered}/${round.length}`;
      box.scrollTop = 0;
      if (e.k === 'bank') {
        renderChallenge(qbox, q, (ok) => { handle(key, ok); next(); }, { review: true });
        return;
      }
      const passage = q.ex ? `<details class="rv-text" open><summary>${q.ex.title} (${q.ex.genre})</summary><div class="doc">${q.ex.text.map((p) => `<p>${p}</p>`).join('')}</div></details>` : '';
      qbox.innerHTML = `<div class="challenge"><div class="ch-head"><span class="tag">${q.tag || 'Question'}</span>${q.topic && TOPICS[q.topic] ? `<span class="tag t">${TOPICS[q.topic].name}</span>` : ''}</div>${passage}${q.ctx ? `<p class="ch-ctx">${q.ctx}</p>` : ''}<p class="ch-q">${q.q.replace(/_{2,}/g, '<span class="blank">_____</span>')}</p><div class="opts"></div><div class="ch-fb" aria-live="polite"></div></div>`;
      const wrap = qbox.querySelector('.opts');
      const btns = [];
      shuffle(q.options.map((x, i) => i)).forEach((i, pos) => {
        const b = el('button', 'opt', `<span class="k">${'ABCD'[pos]}</span><span>${q.options[i]}</span>`);
        btns[i] = b;
        b.onclick = () => {
          if (b.disabled) return;
          btns.forEach((x) => (x.disabled = true));
          const ok = i === q.answer;
          b.classList.add(ok ? 'right' : 'wrong'); btns[q.answer].classList.add('right');
          (ok ? Sound.ok : Sound.bad).call(Sound);
          if (ok) Drama.xp(6, true);
          const fb = qbox.querySelector('.ch-fb');
          fb.innerHTML = `<div class="fb ${ok ? 'ok' : 'bad'}">${ok ? '✔ Correct!' : '✖ Not quite.'} <span class="why">${q.explain}</span></div><button class="btn ${ok ? 'primary' : 'ghost'} wide-btn" data-go>Next ▶</button>`;
          const go = fb.querySelector('[data-go]');
          go.onclick = () => { handle(key, ok); next(); };
          go.focus({ preventScroll: true }); go.scrollIntoView({ block: 'nearest' });
        };
        wrap.appendChild(b);
      });
    };
    next();
  },
};
