'use strict';
/* ============================================================
   ADVICE HOTLINE — endless arcade: callers keep coming, answer
   fast. Three lives, the timer shrinks as your score grows.
   ============================================================ */
const Hotline = {
  on: false, run: 0, score: 0, lives: 3, streak: 0, lock: false, timer: null, round: null, deck: [], k: 0, caller: 0, log: [], last: null,
  build() {
    const pool = [];
    HOTLINE.forEach((h) => { pool.push({ type: 'pair', h }); pool.push({ type: 'judge', h, good: Math.random() < 0.5 }); });
    EPISODES.forEach((e) => { if (epOpen(e)) e.script.filter((b) => b.task === 'swipe').forEach((t) => t.cards.forEach((c) => pool.push({ type: 'card', c, left: label(t.left), right: label(t.right), q: t.q }))); });
    // the same caller never comes back within a few calls
    const src = shuffle(pool), out = [];
    while (src.length) { const i = src.findIndex((r) => !r.h || !out.slice(-6).some((x) => x.h === r.h)); out.push(src.splice(i < 0 ? 0 : i, 1)[0]); }
    return out;
  },
  start() {
    this.quit(true);
    $('#scr-hot').innerHTML = `<div class="hot"><header class="app-h"><button class="ch-back" id="hot-back" aria-label="Kembali">${ico('back')}</button><h2>Advice Hotline</h2>${UI.trBtn()}</header>
      <div class="hot-intro"><div class="hot-hero">${Art.bust(myLook(), 'happy')}<span class="hot-ring">${ico('hotline')}</span></div><h3>Night shift at the Advice Hotline</h3>
        <p>Callers have problems. Give them the right suggestion or offer, <b>fast</b>. Three wrong answers and your shift is over.</p>
        <p class="tr on">Para penelepon punya masalah. Berikan saran atau tawaran yang benar dengan cepat. Tiga kali salah, giliranmu selesai.</p>
        <ul><li>${ico('pick')} Pilih balasan yang benar (A / B)</li><li>${ico('check')} Nilai balasan si intern: benar atau salah</li><li>${ico('swipe')} Kartu vibe check dari episode yang terbuka</li></ul>
        <p class="small">Rekor: <b>${Save.data.hotBest || 0}</b> · ${Save.data.settings.relaxed ? 'Mode Santai: tanpa timer' : 'Timer makin cepat saat skormu naik'}</p>
        <button class="btn primary big" id="hot-go">Mulai ${ico('next')}</button></div></div>`;
    UI.show('hot');
    $('#hot-back').onclick = () => { this.quit(); showHome(); };
    $('#hot-go').onclick = () => this.begin();
  },
  begin() {
    this.quit(true);
    this.on = true; this.run++; this.score = 0; this.lives = 3; this.streak = 0; this.deck = this.build(); this.k = 0; this.caller = 100 + rand(800); this.log = [];
    Music.setMood('hype');
    $('#scr-hot').innerHTML = `<div class="hot"><header class="app-h"><button class="ch-back" id="hot-back" aria-label="Kembali">${ico('back')}</button><h2>Hotline</h2><span class="lives" id="hot-l"></span></header>
      <div class="hot-stats"><span>Skor <b id="hot-s">0</b></span><span>${ico('fire')} <b id="hot-k">0</b></span><span>Rekor <b>${Save.data.hotBest || 0}</b></span></div>
      <div class="hot-timer"><i id="hot-t"></i></div>
      <div class="hot-call" id="hot-call"></div><div class="hot-ans" id="hot-ans"></div><div class="hot-why" id="hot-why" role="status"></div></div>`;
    $('#hot-back').onclick = () => { this.quit(); showHome(); };
    this.kd = (e) => { if (!this.round || UI.blocked()) return; const m = { ArrowLeft: 0, ArrowRight: 1, 1: 0, 2: 1, a: 0, b: 1 }[e.key]; if (m != null) this.answer(m); };
    document.addEventListener('keydown', this.kd);
    this.hud(); this.next();
  },
  hud() {
    const l = $('#hot-l'); if (l) { l.innerHTML = [0, 1, 2].map((i) => `<i class="${i < this.lives ? 'on' : ''}">${ico('heart')}</i>`).join(''); l.setAttribute('aria-label', `${this.lives} nyawa`); }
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
    const looks = LOOKS.concat(FRIENDS.map((f) => CAST[f].look)); let who1; do who1 = pick(looks); while (who1 === this.last); this.last = who1;
    const head = (small) => `<div class="call-face">${Art.round(who1, r.type === 'card' ? 'think' : pick(['sad', 'think', 'dizzy', 'wow']), '#6a4a1f')}</div><small>${small}</small>`;
    if (r.type === 'pair') {
      const opts = shuffle([{ t: r.h.good, ok: true }, { t: r.h.bad, ok: false }]); r.opts = opts;
      call.innerHTML = `<div class="call pop-in">${head(`Caller #${this.caller}`)}<b>“${esc(r.h.p)}”</b><span>Which reply is correct?</span></div>`;
      ans.innerHTML = opts.map((o, i) => `<button class="hot-btn" data-i="${i}"><em>${'AB'[i]}</em>${esc(o.t)}</button>`).join('');
    } else if (r.type === 'judge') {
      r.text = r.good ? r.h.good : r.h.bad;
      call.innerHTML = `<div class="call pop-in">${head(`Caller #${this.caller}`)}<b>“${esc(r.h.p)}”</b><div class="intern">Your intern replied: <q>${esc(r.text)}</q></div><span>Is the intern’s reply good?</span></div>`;
      ans.innerHTML = `<button class="hot-btn no" data-i="0"><em>${ico('close')}</em>No, it’s wrong</button><button class="hot-btn yes" data-i="1"><em>${ico('check')}</em>Yes, it’s good</button>`;
    } else {
      call.innerHTML = `<div class="call card pop-in">${head('Vibe check')}<b>“${Rich.html(r.c.t)}”</b><span>${esc(Rich.plain(r.q))}</span></div>`;
      ans.innerHTML = `<button class="hot-btn no" data-i="0"><em>${ico('back')}</em>${esc(r.left)}</button><button class="hot-btn yes" data-i="1"><em>${ico('next')}</em>${esc(r.right)}</button>`;
    }
    $$('.hot-btn', ans).forEach((b) => b.onclick = () => this.answer(+b.dataset.i));
    this.startTimer(); Sound.play('ring');
    if (AUTO.on) { const run = this.run; setTimeout(() => { if (run === this.run) this.answer(rand(2)); }, 0); }
  },
  startTimer() {
    if (this.timer) this.timer.stop();
    if (Save.data.settings.relaxed || AUTO.on) { const w = $('.hot-timer'); if (w) w.classList.add('off'); return; }
    const r = this.round, len = words(r.type === 'card' ? Rich.plain(r.c.t) : r.h.p + ' ' + r.h.good + ' ' + (r.type === 'pair' ? r.h.bad : '')).length;
    // reading time first, then the pressure grows with the score
    const sec = Math.max(5, 6 + len * 0.35 - this.score * 0.22);
    const bar = $('#hot-t');
    this.timer = countdown(sec, (left, full) => {
      bar.style.transform = `scaleX(${left / full})`; bar.classList.toggle('low', left < full * 0.3);
      if (left <= 20 && Math.round(left) % 5 === 0 && left > 0) Sound.play('tick');
    }, () => this.answer(-1));
  },
  answer(i) {
    if (!this.on || this.lock || !this.round) return;
    this.lock = true; if (this.timer) this.timer.stop();
    const r = this.round, run = this.run;
    let ok, why, right, q;
    if (r.type === 'pair') { ok = i >= 0 && r.opts[i].ok; right = r.h.good; why = r.h.why; q = r.h.p; }
    else if (r.type === 'judge') { ok = i >= 0 && (i === 1) === r.good; right = r.h.good; why = r.good ? 'Balasan si intern sudah benar.' : r.h.why; q = r.h.p; }
    else { ok = i >= 0 && (i === 1 ? 'R' : 'L') === r.c.go; right = `“${Rich.plain(r.c.t)}” → ${r.c.go === 'R' ? r.right : r.left}`; why = Rich.plain(r.c.why); q = r.q; }
    Practice.log((r.c || r.h)._k, ok);
    $$('.hot-btn').forEach((b, k) => { b.disabled = true; if (k === i) b.classList.add(ok ? 'right' : 'wrong'); });
    if (ok) {
      this.score++; this.streak++; Sound.play(this.streak % 5 === 0 ? 'combo' : 'good');
      $('#hot-why').innerHTML = `<span class="ok">${ico('check')} ${this.streak >= 3 ? 'Combo ×' + this.streak : pick(['Nice!', 'Great advice!', 'Correct!'])}</span>`;
    } else {
      this.lives--; this.streak = 0; Sound.play('bad'); UI.shake();
      this.log.push({ type: 'hotline', q, yours: i < 0 ? '(waktu habis)' : r.type === 'pair' ? r.opts[i].t : r.type === 'judge' ? `“${r.text}” → ${i ? 'good' : 'wrong'}` : (i ? r.right : r.left), best: right, why });
      $('#hot-why').innerHTML = `<span class="no">${i < 0 ? 'Waktu habis! ' : ''}<b>${esc(right)}</b><br>${esc(why)}</span>`;
    }
    this.hud();
    setTimeout(() => { if (!this.on || run !== this.run) return; if (this.lives <= 0) this.over(); else this.next(); }, AUTO.on ? 0 : ok ? 600 : 2600);
  },
  over() {
    this.on = false; this.round = null; if (this.timer) this.timer.stop();
    document.removeEventListener('keydown', this.kd);
    const best = this.score > (Save.data.hotBest || 0);
    if (best) Save.data.hotBest = this.score;
    Save.save();
    if (this.score >= 20) award('hotline');
    addXP(this.score * 2);
    Music.setMood('chill');
    $('.hot-timer').classList.add('off'); $('#hot-why').innerHTML = '';
    $('#hot-call').innerHTML = `<div class="call over pop-in"><div class="call-face big">${Art.bust(myLook(), this.score >= 10 ? 'laugh' : this.score >= 4 ? 'happy' : 'think')}</div><small>Shift over</small><b>${this.score} caller${this.score === 1 ? '' : 's'} helped</b><span>${best ? 'Rekor baru!' : 'Rekor: ' + Save.data.hotBest} · +${this.score * 2} XP</span></div>`;
    $('#hot-ans').innerHTML = `<button class="btn primary" id="hot-again">${ico('retry')} Main lagi</button><button class="btn ghost" id="hot-prac">${ico('practice')} Latihan kesalahan</button><button class="btn ghost" id="hot-home">${ico('home')} Home</button>${this.log.length ? `<h3>Yang perlu diingat</h3>${misList(this.log)}` : ''}`;
    $('#hot-again').onclick = () => this.begin();
    $('#hot-prac').onclick = () => { this.quit(); Practice.menu(); };
    $('#hot-home').onclick = () => { this.quit(); showHome(); };
    if (best && this.score > 4) { UI.confetti(60); Sound.play('fanfare'); } else Sound.play('level');
  },
  quit(silent) {
    this.on = false; this.round = null; if (this.timer) this.timer.stop(); this.timer = null;
    if (this.kd) document.removeEventListener('keydown', this.kd);
    if (!silent) Music.setMood('chill');
  },
};
