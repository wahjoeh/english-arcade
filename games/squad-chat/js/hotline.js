'use strict';
/* ============================================================
   ADVICE HOTLINE — endless arcade: callers keep coming, answer
   fast. Three lives, the timer shrinks as your score grows.
   ============================================================ */
const Hotline = {
  on: false, score: 0, lives: 3, streak: 0, lock: false, timer: null, round: null, deck: [], k: 0, caller: 0,
  build() {
    const d = [];
    HOTLINE.forEach((h) => {
      d.push({ type: 'pair', h });
      d.push({ type: 'judge', h, good: Math.random() < 0.5 });
    });
    EPISODES.forEach((e) => e.script.filter((b) => b.task === 'swipe').forEach((t) => t.cards.forEach((c) => d.push({ type: 'card', c, left: t.left, right: t.right, q: t.q }))));
    return shuffle(d);
  },
  start() {
    this.quit(true);
    $('#scr-hot').innerHTML = `<div class="hot"><header class="app-h"><button class="ch-back" id="hot-back" aria-label="Back">‹</button><h2>📞 Advice Hotline</h2></header>
      <div class="hot-intro pop-in"><div class="hot-logo">📞</div><h3>Night shift at the Advice Hotline</h3>
        <p>Callers have problems. Give them the right suggestion or offer — <b>fast</b>. Three wrong answers and your shift is over.</p>
        <p class="tr" style="display:block">Para penelepon punya masalah. Berikan saran atau tawaran yang benar dengan cepat. Tiga kali salah, giliranmu selesai.</p>
        <ul><li>🅰️🅱️ Pick the correct reply</li><li>✔✘ Judge your intern’s reply</li><li>✨ Vibe-check cards from the episodes</li></ul>
        <p class="small">Best: <b>${Save.data.hotBest || 0}</b> · ${Save.data.settings.relaxed ? '🐢 Relaxed mode: no timer' : '⏱ The timer gets faster as you score'}</p>
        <button class="btn primary big" id="hot-go">Start shift ›</button></div></div>`;
    UI.show('hot');
    $('#hot-back').onclick = () => { this.quit(); showHome(); };
    $('#hot-go').onclick = () => this.begin();
  },
  begin() {
    this.on = true; this.score = 0; this.lives = 3; this.streak = 0; this.deck = this.build(); this.k = 0; this.caller = 100 + rand(800);
    Music.setMood('hype');
    $('#scr-hot').innerHTML = `<div class="hot"><header class="app-h"><button class="ch-back" id="hot-back" aria-label="Back">‹</button><h2>📞 Hotline</h2><span class="lives" id="hot-l"></span></header>
      <div class="hot-stats"><span>Score <b id="hot-s">0</b></span><span>🔥 <b id="hot-k">0</b></span><span>Best <b>${Save.data.hotBest || 0}</b></span></div>
      <div class="hot-timer"><i id="hot-t"></i></div>
      <div class="hot-call" id="hot-call"></div><div class="hot-ans" id="hot-ans"></div><div class="hot-why" id="hot-why"></div></div>`;
    $('#hot-back').onclick = () => { this.quit(); showHome(); };
    this.kd = (e) => { if (!this.round) return; const m = { ArrowLeft: 0, ArrowRight: 1, 1: 0, 2: 1, a: 0, b: 1 }[e.key]; if (m != null) this.answer(m); };
    document.addEventListener('keydown', this.kd);
    this.hud(); this.next();
  },
  hud() {
    const l = $('#hot-l'); if (l) l.textContent = '❤️'.repeat(this.lives) + '🖤'.repeat(3 - this.lives);
    const s = $('#hot-s'); if (s) s.textContent = this.score;
    const k = $('#hot-k'); if (k) k.textContent = this.streak;
  },
  next() {
    if (!this.on) return;
    if (this.k >= this.deck.length) { this.deck = this.build(); this.k = 0; }
    const r = this.deck[this.k++]; this.round = r; this.lock = false;
    this.caller += 1 + rand(3);
    const call = $('#hot-call'), ans = $('#hot-ans');
    $('#hot-why').innerHTML = '';
    if (r.type === 'pair') {
      const opts = shuffle([{ t: r.h.good, ok: true }, { t: r.h.bad, ok: false }]); r.opts = opts;
      call.innerHTML = `<div class="call pop-in"><small>📞 Caller #${this.caller}</small><b>“${esc(r.h.p)}”</b><span>Which reply is correct?</span></div>`;
      ans.innerHTML = opts.map((o, i) => `<button class="hot-btn" data-i="${i}"><em>${'AB'[i]}</em>${esc(o.t)}</button>`).join('');
    } else if (r.type === 'judge') {
      r.text = r.good ? r.h.good : r.h.bad;
      call.innerHTML = `<div class="call pop-in"><small>📞 Caller #${this.caller}</small><b>“${esc(r.h.p)}”</b><div class="intern">🧑‍💼 Your intern replied: <q>${esc(r.text)}</q></div><span>Is the intern’s reply correct?</span></div>`;
      ans.innerHTML = '<button class="hot-btn no" data-i="0"><em>←</em>✘ Wrong</button><button class="hot-btn yes" data-i="1"><em>→</em>✔ Correct</button>';
    } else {
      call.innerHTML = `<div class="call card pop-in"><small>✨ Vibe check · ${esc(Rich.plain(r.q)).slice(0, 60)}</small><b>“${Rich.html(r.c.t)}”</b></div>`;
      ans.innerHTML = `<button class="hot-btn no" data-i="0"><em>←</em>${esc(r.left)}</button><button class="hot-btn yes" data-i="1"><em>→</em>${esc(r.right)}</button>`;
    }
    $$('.hot-btn', ans).forEach((b) => b.onclick = () => this.answer(+b.dataset.i));
    this.startTimer();
    Sound.play('ring');
    if (AUTO.on) setTimeout(() => this.answer(rand(2)), 0);
  },
  startTimer() {
    clearInterval(this.timer);
    const bar = $('#hot-t');
    if (Save.data.settings.relaxed || AUTO.on) { const w = $('.hot-timer'); if (w) w.classList.add('off'); return; }
    const sec = Math.max(4, 10 - this.score * 0.25);
    let left = sec * 10; const full = left;
    this.timer = setInterval(() => {
      left--; if (bar) { bar.style.width = (left / full) * 100 + '%'; bar.classList.toggle('low', left < full * 0.3); }
      if (left <= 20 && left % 5 === 0 && left > 0) Sound.play('tick');
      if (left <= 0) { clearInterval(this.timer); this.answer(-1); }
    }, 100);
  },
  answer(i) {
    if (!this.on || this.lock || !this.round) return;
    this.lock = true; clearInterval(this.timer);
    const r = this.round;
    let ok, why, right;
    if (r.type === 'pair') { ok = i >= 0 && r.opts[i].ok; right = r.h.good; why = r.h.why; }
    else if (r.type === 'judge') { ok = i >= 0 && (i === 1) === r.good; right = r.good ? 'Correct reply ✔' : 'Wrong reply ✘ — better: ' + r.h.good; why = r.good ? 'Balasan si intern sudah benar.' : r.h.why; }
    else { ok = i >= 0 && (i === 1 ? 'R' : 'L') === r.c.go; right = r.c.go === 'R' ? r.right : r.left; why = Rich.plain(r.c.why); }
    $$('.hot-btn').forEach((b, k) => { b.disabled = true; if (k === i) b.classList.add(ok ? 'right' : 'wrong'); });
    if (ok) {
      this.score++; this.streak++; Sound.play(this.streak % 5 === 0 ? 'combo' : 'good');
      $('#hot-why').innerHTML = `<span class="ok">✔ ${this.streak >= 3 ? '🔥 ×' + this.streak : 'Nice!'}</span>`;
    } else {
      this.lives--; this.streak = 0; Sound.play('bad'); UI.shake();
      $('#hot-why').innerHTML = `<span class="no">${i < 0 ? '⏰ Too slow! ' : '✘ '}<b>${esc(right)}</b><br><small>🇮🇩 ${esc(why)}</small></span>`;
    }
    this.hud();
    setTimeout(() => { if (!this.on) return; if (this.lives <= 0) this.over(); else this.next(); }, AUTO.on ? 0 : ok ? 550 : 2100);
  },
  over() {
    this.on = false; this.round = null; clearInterval(this.timer);
    document.removeEventListener('keydown', this.kd);
    const best = this.score > (Save.data.hotBest || 0);
    if (best) Save.data.hotBest = this.score;
    Save.save();
    if (this.score >= 20) award('hotline');
    addXP(this.score * 2);
    Music.setMood('chill');
    $('#hot-call').innerHTML = `<div class="call over pop-in"><small>📴 Shift over</small><b>${this.score} callers helped</b><span>${best ? '🏆 New best!' : 'Best: ' + Save.data.hotBest}</span><span>+${this.score * 2} XP</span></div>`;
    $('#hot-ans').innerHTML = '<button class="btn primary" id="hot-again">↻ Another shift</button><button class="btn ghost" id="hot-home">🏠 Home</button>';
    $('#hot-again').onclick = () => this.begin();
    $('#hot-home').onclick = () => { this.quit(); showHome(); };
    if (best && this.score > 4) { UI.confetti(70); Sound.play('fanfare'); } else Sound.play('level');
  },
  quit(silent) {
    this.on = false; this.round = null; clearInterval(this.timer);
    if (this.kd) document.removeEventListener('keydown', this.kd);
    if (!silent) Music.setMood('chill');
  },
};
