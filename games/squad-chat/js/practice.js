'use strict';
/* ============================================================
   PRACTICE: "Latihan" — replays the questions a student got
   wrong (episodes and Hotline) until each one is answered
   correctly twice. Uses the same mechanics as the episodes, but
   without timers, stars or friendship changes.
   Save.data.miss = { key: { ok: correct answers so far, n: times wrong, at } }
   ============================================================ */
const Practice = {
  NEED: 2, SIZE: 8, MAX: 120,
  map: {},
  /* every question gets a key made from its text, so editing or reordering episodes never mixes them up */
  index() {
    this.map = {};
    const put = (o, id, item) => { o._k = id; this.map[id] = item; };
    EPISODES.forEach((ep) => ep.script.forEach((t) => {
      if (!t.task) return;
      const k = (x) => `${ep.id}/${strHash(x)}`;
      if (t.task === 'swipe') t.cards.forEach((c) => put(c, k(t.q + c.t), { ep, t, card: c }));
      else if (t.task === 'chaos') t.msgs.forEach((m) => put(m, k(m.t), { ep, t, msg: m }));
      else put(t, k(t.task + t.q + (t.t || '') + (t.vn || '')), { ep, t });
    }));
    HOTLINE.forEach((h) => put(h, 'hot/' + strHash(h.p + h.good), { hot: h }));
    Object.keys(Save.data.miss).forEach((k) => { const m = Save.data.miss[k]; if (!this.map[k] || !m || typeof m !== 'object') delete Save.data.miss[k]; });
  },
  count() { return Object.keys(Save.data.miss).length; },
  /* called for every answer in the game */
  log(key, right) {
    if (!key || !this.map[key]) return;
    const D = Save.data, m = D.miss[key];
    if (!right) {
      D.miss[key] = { ok: 0, n: ((m && m.n) || 0) + 1, at: Date.now() };
      const ks = Object.keys(D.miss);
      if (ks.length > this.MAX) delete D.miss[ks.reduce((a, b) => (D.miss[a].at <= D.miss[b].at ? a : b))];
    } else if (m) {
      m.ok++; m.at = Date.now();
      if (m.ok >= this.NEED) { delete D.miss[key]; D.mastered = (D.mastered || 0) + 1; if (D.mastered >= 10) award('master'); Save.save(); return 'mastered'; }
    }
    Save.save();
  },
  /* saved mistakes -> tasks for the episode runner */
  tasks(keys) {
    const out = [], decks = new Map();
    keys.forEach((k) => {
      const it = this.map[k]; if (!it) return;
      if (it.card) {
        const id = it.t.q + it.t.left;
        if (!decks.has(id)) { const d = { task: 'swipe', q: it.t.q, tr: it.t.tr, left: it.t.left, right: it.t.right, skill: it.t.skill, timer: 0, cards: [] }; decks.set(id, d); out.push(d); }
        decks.get(id).cards.push(it.card);
      } else if (it.msg) out.push({ task: 'respond', from: it.msg.from, t: it.msg.t, tTr: it.msg.tr, q: `Reply to ${who(it.msg.from).short}.`, qTr: `Balas ${who(it.msg.from).short}.`, opts: it.msg.opts, _k: k });
      else if (it.hot) out.push({ task: 'pick', q: it.hot.p, qTr: 'Pilih balasan yang benar.', _k: k, opts: [{ t: it.hot.good, s: 2, why: 'Benar! ' + it.hot.why }, { t: it.hot.bad, s: 0, why: it.hot.why }] });
      else out.push(it.t);
    });
    return shuffle(out);
  },
  start(only) {
    const D = Save.data.miss;
    let keys = (only || Object.keys(D)).filter((k) => D[k]);
    if (!keys.length) { this.empty(); return; }
    keys = shuffle(keys).sort((a, b) => D[a].ok - D[b].ok || D[a].at - D[b].at).slice(0, this.SIZE);
    const script = this.tasks(keys);
    const people = [...new Set(script.map((t) => t.to || t.from).filter(Boolean))].slice(0, 5);
    startEpisode({
      id: 'practice', practice: true, ch: 0, n: 0, color: '#3ee6b0', title: 'Practice Room', titleId: 'Ruang Latihan',
      focus: 'Fix your mistakes', focusId: 'Ulangi soal yang pernah salah. Tanpa timer, tanpa penalti.', cast: people, vocab: {},
      chat: { name: 'Practice Room', members: people.length > 1 ? people : ['dinda', 'raka'], when: 'Latihan', note: `${keys.length} question${keys.length > 1 ? 's' : ''} to fix. No timer, no penalty.`, noteTr: `${keys.length} soal untuk diperbaiki. Tanpa timer dan tanpa penalti.` }, script,
    });
  },
  empty() {
    UI.modal(`<div class="center prac-empty">${Art.bust(CAST.raka.look, 'happy')}<h2>Belum ada yang perlu diulang</h2><p>Soal yang salah di episode atau Hotline akan muncul di sini, lalu kamu ulangi sampai benar 2 kali.</p>
      <button class="btn primary big" id="pr-ok">Oke</button></div>`, { label: 'Latihan' });
    $('#pr-ok').onclick = () => UI.close();
  },
  /* menu */
  menu() {
    const D = Save.data.miss, keys = Object.keys(D);
    if (!keys.length) { this.empty(); return; }
    const by = {};
    keys.forEach((k) => { const it = this.map[k], id = it.hot ? 'hot' : it.ep.id; (by[id] = by[id] || []).push(k); });
    const row = (id, ks) => { const e = EPISODES.find((x) => x.id === id), half = ks.filter((k) => D[k].ok).length; return `<button class="pr-row" data-id="${id}"><span class="pr-ic">${e ? coverSvg(id) : `<span class="app-ic ic-hotline">${ico('hotline')}</span>`}</span><span class="pr-b"><b>${e ? esc(e.title) : 'Advice Hotline'}</b><small>${ks.length} soal${half ? ` · ${half} sudah benar 1×` : ''}</small></span>${ico('next')}</button>`; };
    appShell('Practice', `<div class="pr-hero">${Art.bust(CAST.dinda.look, 'happy')}<div><h3>${keys.length} soal menunggu</h3><p>Setiap soal hilang dari daftar setelah kamu menjawab benar <b>2 kali</b>.</p><small>${Save.data.mastered || 0} soal sudah dikuasai</small></div></div>
      <button class="btn primary big" id="pr-all">Latihan sekarang (${Math.min(keys.length, this.SIZE)} soal) ${ico('next')}</button>
      <h3 class="pr-h">Pilih dari episode</h3>${Object.keys(by).sort().map((id) => row(id, by[id])).join('')}`);
    $('#pr-all').onclick = () => this.start();
    $$('.pr-row').forEach((b) => b.onclick = () => this.start(by[b.dataset.id]));
  },
  /* end of a round */
  report(g) {
    const right = g.results.filter((r) => r.s === 2).length, n = g.results.length, left = this.count(), xp = right * 4;
    addXP(xp);
    $('#scr-report').innerHTML = `<div class="rep"><div class="rep-top prac" style="--wc:#1f8f78"><small>Practice recap</small><h2>${right === n ? 'Semua benar!' : 'Latihan selesai'}</h2>
        <div class="rep-face">${Art.bust(CAST.dinda.look, right === n ? 'laugh' : right >= n / 2 ? 'happy' : 'think')}</div>
        <div class="rep-pct">${right}/${n}</div><p>jawaban benar · +${xp} XP</p></div>
      <div class="pr-sum"><div><b>${g.mastered}</b><small>soal dikuasai</small></div><div><b>${left}</b><small>soal tersisa</small></div></div>
      ${g.review.length ? `<h3>Masih perlu diingat</h3>${misList(g.review)}` : ''}
      <div class="rep-btns">${left ? `<button class="btn primary" id="pr-more">Latihan lagi ${ico('next')}</button>` : ''}<button class="btn ${left ? 'ghost' : 'primary'}" id="pr-home">${ico('home')} Home</button></div></div>`;
    UI.show('report');
    Sound.play(right === n ? 'fanfare' : 'level'); if (right === n) UI.confetti(50);
    const m = $('#pr-more'); if (m) m.onclick = () => this.start();
    $('#pr-home').onclick = showHome;
  },
};
