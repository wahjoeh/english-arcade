'use strict';
/* ============================================================
   MECHANICS: reply pick · respond to it · tile builder ·
   vibe-check swipe · voice note · type it · group chaos
   Every mechanic returns a Promise that resolves when done.
   ============================================================ */
const MECHS = {};
AUTO.mode = 'best';
AUTO.idx = (list, ok) => (AUTO.mode === 'best' ? list.findIndex(ok) : rand(list.length));
const oneLine = (s) => Rich.plain(s);

/* first time a student meets a mechanic: a short explanation and no timer */
function firstTime(type) {
  if (AUTO.on || Save.data.seen[type]) return false;
  Save.data.seen[type] = 1; Save.save();
  return true;
}
function cmpHead(t, type, first) {
  const M = MECH[type], id = t.to || t.from, P = id ? CAST[id] : null;
  const tag = P && type !== 'voice' ? `<span class="to-tag" style="--tc:${P.color}">${esc(P.short)} · ${P.formal === 2 ? 'formal' : P.formal === 1 ? 'sopan' : 'santai'}</span>` : '';
  return `<div class="cmp-head">${P ? `<div class="cmp-face" style="--tc:${P.color}">${Art.bust(P.look, moodOf(t.t || t.vn, id))}</div>` : ''}<div class="cmp-tx"><div class="cmp-tags"><span class="mtag">${ico(M.icon)}${M.name}</span>${tag}</div>
    <div class="cmp-q">${Rich.html(t.q || '')}${t.qTr || t.tr ? `<div class="tr">${esc(t.qTr || t.tr)}</div>` : ''}</div></div></div>
    ${first ? `<div class="howto"><b>Cara main:</b> ${M.how}</div>` : ''}`;
}
/* reply timer: long enough to read everything; off in Relaxed mode, in practice and the first time */
function cmpTimer(sec, first, onEnd) {
  const box = $('.cmp-timer', Chat.cmp), bar = box && $('i', box);
  if (Save.data.settings.relaxed || AUTO.on || first || !sec || (G && G.practice)) { if (box) box.classList.add('off'); return { stop() {}, hold() {}, pct: () => 100, none: true }; }
  return countdown(sec, (left, full) => {
    const b = $('.cmp-timer i', Chat.cmp) || bar;
    if (b) { b.style.transform = `scaleX(${left / full})`; b.classList.toggle('low', left < full * 0.3); }
    if (left <= 30 && left % 10 === 0 && left > 0) Sound.play('tick');
  }, onEnd);
}
const readTime = (...parts) => clamp(Math.round(12 + words(parts.map((p) => Rich.plain(p || '')).join(' ')).length * 0.6), 25, 60);

function gotIt(label = 'Lanjut') {
  return new Promise((resolve) => {
    if (AUTO.on) { resolve(); return; }
    const btn = `<button class="btn primary" id="cmp-go">${label} ${ico('next')}</button>`;
    const c = Chat.setCmp(UI.rx ? UI.rxHtml(btn) : `<div class="cmp-next">${btn}</div>`, 'cmp-go');
    const b = $('#cmp-go', c); b.onclick = () => { Chat.idle(); resolve(); };
    b.focus({ preventScroll: true });
  });
}
const HURT = { dinda: 'flat', bima: 'wow', kezia: 'cry', raka: 'sad', ayu: 'sad', fajar: 'cry', ratna: 'flat', sekar: 'sad', mama: 'angry', papa: 'flat', tante: 'wow', dito: 'angry' };
async function reactTo(to, s, { re = null, reTr = null, ghost = false, grammar = false } = {}) {
  if (!to || !CAST[to]) return;
  const P = CAST[to];
  let text = re;
  if (!text) text = ghost ? pick(['Hellooo?? 👀', 'Seen. Ignored. Cool. 🙃', '…hello? anyone there?']) : pick(P.reacts[s === 2 ? 'good' : (s === 1 || grammar) ? 'ok' : 'bad']);
  const mood = s === 2 ? pick(['happy', 'laugh', 'love', 'happy']) : ghost ? 'flat' : s === 1 || grammar ? 'think' : HURT[to] || 'sad';
  const delta = G.meter(to, s === 2 ? 5 : s === 1 ? 1 : grammar ? -2 : -4);
  await Chat.npc({ m: to, t: text, tr: reTr }, { mood });
  UI.react(to, mood, delta);
  if (delta) Sound.play(delta > 0 ? 'heart' : 'heartdown');
  if (s === 0 && !grammar && P.friend && Math.random() < 0.45) await Chat.npc({ m: to, sticker: { flat: 'meh', angry: 'huff', cry: 'tears', sad: 'tears', wow: 'oof' }[mood] || 'meh' });
}
function note(t, s) { const id = t.to || t.from; if (id && CAST[id] && CAST[id].formal === 2) { G.formalSeen = true; if (s < 2) G.formalAll = false; } }
const optsHtml = (list) => `<div class="cmp-opts">${list.map((o, i) => `<button class="ropt" data-i="${i}"><span class="k" aria-hidden="true">${i + 1}</span><span>${Rich.html(o.t)}</span></button>`).join('')}</div>`;
/* colour the chosen (and the right) option for a moment before the chat moves on */
async function flash(c, i, list, attr = 'i') {
  $$('.ropt', c).forEach((b) => {
    const k = +b.dataset[attr], o = list[k]; b.disabled = true;
    if (o.s === 2) b.classList.add('right'); else if (k === i) b.classList.add(o.s === 1 ? 'half' : 'wrong'); else b.classList.add('dim');
  });
  const s = i < 0 ? 0 : list[i].s;
  Sound.play(s === 2 ? 'good' : s === 1 ? 'ok' : 'bad');
  if (s === 0) UI.shake();
  await gwait(s === 2 ? 450 : 1000);
}

/* ---------- reply pick  &  respond to it ---------- */
function choiceTask(t, type) {
  return new Promise((resolve) => {
    const list = shuffle(t.opts), best = list.find((o) => o.s === 2), first = firstTime(type);
    const ctx = t.ctx ? `<div class="sit">${ico('pinned')}<div><b>Situasi:</b> ${Rich.html(t.ctx)}${t.ctxId ? `<div class="tr">${esc(t.ctxId)}</div>` : ''}</div></div>` : '';
    const c = Chat.setCmp(`${cmpHead(t, type, first)}${ctx}<div class="cmp-timer"><i></i></div>${optsHtml(list)}`, 'cmp-pick');
    let done = false;
    const choose = async (i) => {
      if (done) return; done = true; timer.stop();
      const o = i < 0 ? null : list[i], s = o ? o.s : 0;
      const why = o ? o.why : 'Waktu habis! Temanmu menunggu terlalu lama. Coba lebih cepat, atau nyalakan mode Santai (tanpa timer) di Settings.';
      G.add(t.skill || MECH[type].skill, s, 2); G.streak(s); note(t, s); G.result(t, s);
      if (s < 2) G.miss({ type, q: t.q, yours: o ? o.t : '(tidak membalas)', best: best.t, why });
      await flash(c, i, list);
      Chat.idle();
      if (o) Chat.me(o.t); else Chat.sys('You took too long to reply…', 'Kamu terlalu lama membalas.');
      await gwait(350);
      await reactTo(t.to || t.from, s, { re: o && o.re, reTr: o && o.reTr, ghost: !o, grammar: !!(o && o.g) });
      Chat.coach(s, why, s < 2 ? best.t : null);
      if (s === 2) await gwait(1100); else await gotIt();
      resolve(s);
    };
    const timer = cmpTimer(t.timer === 0 ? 0 : readTime(t.q, t.ctx, t.t, ...list.map((o) => o.t)), first, () => choose(-1));
    $$('.ropt', c).forEach((b) => b.onclick = () => choose(+b.dataset.i));
    if (AUTO.on) setTimeout(() => choose(AUTO.idx(list, (o) => o.s === 2)), 0);
  });
}
MECHS.pick = (t) => choiceTask(t, 'pick');
MECHS.respond = async (t) => {
  if (t.t) await Chat.npc({ m: t.from, t: t.t, tr: t.tTr });
  return choiceTask(t, 'respond');
};

/* ---------- tile builder ---------- */
MECHS.tiles = (t) => new Promise((resolve) => {
  const ans = t.answer.split(' '), first = firstTime('tiles');
  const pool = shuffle(ans.concat(t.extra || [])).map((w, i) => ({ w, i, used: false }));
  let draft = [], tries = 0, done = false, bad = -1;
  const c = Chat.setCmp(`${cmpHead(t, 'tiles', first)}
    <div class="tl-draft" id="tl-d" aria-label="Pesanmu"></div>
    <div class="tl-hint" id="tl-h" role="status"></div>
    <div class="tl-pool" id="tl-p" aria-label="Kepingan kata"></div>
    <div class="tl-btns"><button class="btn ghost" id="tl-clr">${ico('erase')} Ulang</button><button class="btn primary" id="tl-send" disabled>Kirim ${ico('send')}</button></div>`, 'cmp-tiles');
  const render = () => {
    $('#tl-d', c).innerHTML = draft.length ? draft.map((x, k) => `<button class="tile in${k === bad ? ' bad' : ''}" data-i="${x.i}" aria-label="Hapus ${esc(x.w)}">${esc(x.w)}</button>`).join('') : '<span class="ph">Ketuk kata di bawah untuk menyusun pesan…</span>';
    $('#tl-p', c).innerHTML = pool.map((x) => `<button class="tile${x.used ? ' used' : ''}" data-i="${x.i}" ${x.used ? 'disabled' : ''}>${esc(x.w)}</button>`).join('');
    $('#tl-send', c).disabled = !draft.length;
    $$('#tl-p .tile', c).forEach((b) => b.onclick = () => { const x = pool[+b.dataset.i]; if (x.used || done) return; bad = -1; x.used = true; draft.push(x); Sound.play('key'); render(); });
    $$('#tl-d .tile', c).forEach((b) => b.onclick = () => { if (done) return; const x = pool[+b.dataset.i]; bad = -1; x.used = false; draft = draft.filter((d) => d !== x); Sound.play('key'); render(); });
  };
  render();
  $('#tl-clr', c).onclick = () => { if (done) return; bad = -1; pool.forEach((x) => { x.used = false; }); draft = []; render(); };
  const okList = [t.answer].concat(t.alt || []);
  /* a hint that points at the first problem without giving the sentence away */
  const hint = () => {
    const got = draft.map((x) => x.w), wrong = got.findIndex((w) => !ans.includes(w));
    bad = got.findIndex((w, k) => w !== ans[k]);
    if (wrong >= 0) { bad = wrong; return `Kata <b>${esc(got[wrong])}</b> tidak dipakai. Ingat bentuk kata kerja setelah ungkapannya.`; }
    if (got.length < ans.length) { if (bad < 0) return 'Awalnya sudah benar, tapi masih ada kata yang kurang.'; return 'Masih ada kata yang kurang atau tertukar.'; }
    return 'Semua katanya benar. Sekarang perbaiki urutannya.';
  };
  const send = async () => {
    if (done || !draft.length) return;
    const got = draft.map((x) => x.w).join(' ');
    if (!okList.includes(got) && tries === 0) {
      tries = 1; Sound.play('bad'); UI.shake();
      $('#tl-h', c).innerHTML = `${hint()} <b>1 kesempatan lagi.</b>`; render();
      if (AUTO.on) { pool.forEach((x) => { x.used = false; }); draft = ans.map((w) => pool.find((x) => !x.used && x.w === w && (x.used = true))); render(); setTimeout(send, 0); }
      return;
    }
    done = true;
    const ok = okList.includes(got), s = ok ? (tries ? 1 : 2) : 0;
    G.add(t.skill || 'grammar', s, 2); G.streak(s); note(t, s); G.result(t, s);
    if (s < 2) G.miss({ type: 'tiles', q: t.q, yours: ok ? '(benar pada percobaan kedua)' : got, best: t.answer, why: t.why });
    Sound.play(ok ? 'good' : 'bad');
    Chat.idle(); Chat.me(got);
    await gwait(400);
    if (t.to) await reactTo(t.to, s, { re: s === 2 ? t.re : null, reTr: s === 2 ? t.reTr : null, grammar: true });
    Chat.coach(s, t.why, s === 0 ? t.answer : null);
    if (s === 2) await gwait(1000); else await gotIt();
    resolve(s);
  };
  $('#tl-send', c).onclick = send;
  if (AUTO.on) setTimeout(() => {
    if (AUTO.mode === 'best') draft = ans.map((w) => pool.find((x) => !x.used && x.w === w && (x.used = true)));
    else { draft = shuffle(pool).slice(0, ans.length); draft.forEach((x) => { x.used = true; }); }
    render(); send();
  }, 0);
});

/* ---------- vibe check (swipe cards) ---------- */
MECHS.swipe = (t) => new Promise((resolve) => {
  const cards = shuffle(t.cards), first = firstTime('swipe'), g = G;
  let k = 0, right = 0, done = false, combo = 0, lock = false, misses = 0;
  const wrap = document.createElement('div');
  wrap.className = 'swipe-wrap';
  wrap.innerHTML = `<div class="sw-top"><button class="ch-back" id="sw-back" aria-label="Kembali">${ico('back')}</button><div class="sw-t">Vibe Check</div>
      <div class="sw-meta"><span id="sw-tw">${ico('clock')}<b id="sw-time">–</b></span><span>${ico('fire')}<b id="sw-c">0</b></span><span><b id="sw-k">1</b>/${cards.length}</span></div>${UI.trBtn()}</div>
    <div class="sw-q">${Rich.html(t.q)}${t.tr ? `<div class="tr">${esc(t.tr)}</div>` : ''}</div>${first ? `<div class="howto"><b>Cara main:</b> ${MECH.swipe.how}</div>` : ''}
    <div class="sw-stack" id="sw-stack"></div>
    <div class="sw-why" id="sw-why" role="status"></div>
    <div class="sw-btns"><button class="sw-btn L" id="sw-L">${ico('back')}<span>${esc(label(t.left))}</span></button><button class="sw-btn R" id="sw-R"><span>${esc(label(t.right))}</span>${ico('next')}</button></div>`;
  $('#scr-chat').appendChild(wrap);
  Chat.idle(); Sound.play('notif');
  const show = () => {
    if (k >= cards.length) return;
    const cd = cards[k];
    $('#sw-stack', wrap).innerHTML = `${cards[k + 1] ? '<div class="sw-card back"></div>' : ''}<div class="sw-card top" id="sw-card"><div class="swc-l">${esc(label(t.left))}</div><div class="swc-r">${esc(label(t.right))}</div><div class="swc-t">“${Rich.html(cd.t)}”</div></div>`;
    $('#sw-k', wrap).textContent = k + 1;
    drag($('#sw-card', wrap));
    if (AUTO.on) setTimeout(() => decide(AUTO.mode === 'best' ? cd.go : pick(['L', 'R'])), 0);
  };
  const next = () => { lock = false; timer.hold(false); k++; if (k >= cards.length) finish(); else show(); };
  const decide = async (dir) => {
    if (G !== g || lock || done || k >= cards.length) return;
    lock = true; timer.hold(true);
    const cd = cards[k], ok = cd.go === dir, elc = $('#sw-card', wrap), why = $('#sw-why', wrap);
    if (elc) { elc.style.transition = 'transform .28s ease-in, opacity .28s'; elc.style.transform = `translateX(${dir === 'R' ? 130 : -130}%) rotate(${dir === 'R' ? 20 : -20}deg)`; elc.style.opacity = '0'; }
    Sound.play(dir === 'R' ? 'swipeR' : 'swipeL');
    G.streak(ok ? 2 : 0); G.result(cd, ok ? 2 : 0);
    if (ok) {
      right++; combo++; Sound.play('good');
      why.innerHTML = `<span class="ok">${ico('check')} ${Rich.html(cd.why)}</span>`;
      $('#sw-c', wrap).textContent = combo;
      await gwait(900); why.innerHTML = ''; next();
      return;
    }
    combo = 0; misses++; $('#sw-c', wrap).textContent = 0; Sound.play('bad'); UI.shake();
    const ans = label(cd.go === 'R' ? t.right : t.left);
    G.miss({ type: 'swipe', q: t.q, yours: `“${oneLine(cd.t)}” → ${label(dir === 'R' ? t.right : t.left)}`, best: `“${oneLine(cd.t)}” → ${ans}`, why: cd.why });
    if (AUTO.on) { await gwait(0); next(); return; }
    // a wrong card stays readable until the student moves on
    $('#sw-stack', wrap).innerHTML = `<div class="sw-card miss pop-in"><div class="swc-t">“${Rich.html(cd.t)}”<div class="swc-a">${ico('close')} Jawaban: <b>${esc(ans)}</b></div><div class="swc-w">${Rich.html(cd.why)}</div><button class="btn primary" id="sw-next">Lanjut ${ico('next')}</button></div></div>`;
    UI.live(`Jawaban: ${ans}. ${cd.why}`);
    const b = $('#sw-next', wrap); b.onclick = () => { b.disabled = true; next(); }; b.focus({ preventScroll: true });
  };
  const finish = async () => {
    if (done || G !== g) return; done = true; timer.stop();
    document.removeEventListener('keydown', kd);
    const n = cards.length;
    $('#sw-stack', wrap).innerHTML = `<div class="sw-res pop-in"><b>${right}/${n}</b><span>${right === n ? 'Perfect vibe!' : right >= n * 0.6 ? 'Nice vibes' : 'Vibes… questionable'}</span></div>`;
    $('.sw-btns', wrap).style.visibility = 'hidden'; $('#sw-why', wrap).innerHTML = '';
    G.add(t.skill || 'grammar', Math.round((4 * right / n) * 10) / 10, 4);
    if (right === n && !G.practice) { award('swipe'); UI.confetti(40); Sound.play('level'); }
    await gwait(1200);
    wrap.remove();
    Chat.sys(`Vibe check: <b>${right}/${n}</b> correct`, `${right} dari ${n} kartu benar`);
    resolve(right === n ? 2 : right >= n * 0.6 ? 1 : 0);
  };
  const kd = (e) => {
    if (!wrap.isConnected || G !== g) { document.removeEventListener('keydown', kd); return; }
    if (UI.blocked()) return;
    if (e.key === 'ArrowLeft') decide('L'); if (e.key === 'ArrowRight') decide('R');
  };
  document.addEventListener('keydown', kd);
  $('#sw-L', wrap).onclick = () => decide('L');
  $('#sw-R', wrap).onclick = () => decide('R');
  $('#sw-back', wrap).onclick = leaveEpisode;
  let timer = { stop() {}, hold() {} };
  if (Save.data.settings.relaxed || AUTO.on || first || G.practice || t.timer === 0) $('#sw-tw', wrap).classList.add('hidden');
  else {
    const sec = cards.length * 9; $('#sw-time', wrap).textContent = sec;
    timer = countdown(sec, (left) => { if (left % 10 === 0) { $('#sw-time', wrap).textContent = left / 10; if (left <= 50 && left > 0) Sound.play('tick'); } }, () => {
      if (done) return; lock = true;
      for (; k < cards.length; k++) { const cd = cards[k]; G.result(cd, 0); G.miss({ type: 'swipe', q: t.q, yours: '(waktu habis)', best: `“${oneLine(cd.t)}” → ${label(cd.go === 'R' ? t.right : t.left)}`, why: cd.why }); }
      finish();
    });
  }
  function drag(e0) {
    let x0 = null, dx = 0;
    e0.addEventListener('pointerdown', (e) => { if (e.target.closest('.vw')) return; x0 = e.clientX; dx = 0; if (e0.setPointerCapture) e0.setPointerCapture(e.pointerId); e0.style.transition = 'none'; });
    e0.addEventListener('pointermove', (e) => {
      if (x0 == null || lock) return; dx = e.clientX - x0;
      e0.style.transform = `translateX(${dx}px) rotate(${dx / 16}deg)`;
      e0.classList.toggle('lean-r', dx > 36); e0.classList.toggle('lean-l', dx < -36);
    });
    const up = () => {
      if (x0 == null) return; x0 = null;
      if (Math.abs(dx) > 70 && !lock) decide(dx > 0 ? 'R' : 'L');
      else { e0.style.transition = 'transform .2s'; e0.style.transform = ''; e0.classList.remove('lean-r', 'lean-l'); }
    };
    e0.addEventListener('pointerup', up); e0.addEventListener('pointercancel', () => { dx = 0; up(); });
  }
  show();
});
/* side labels in the data start with a symbol ("✔ Correct"): the UI draws its own icons */
function label(s) { return String(s).replace(/^[^\p{L}]+/u, ''); }

/* ---------- voice note ---------- */
MECHS.voice = async (t) => {
  const row = await Chat.npc({ m: t.from, vn: t.vn });
  return new Promise((resolve) => {
    const list = shuffle(t.opts), best = list.find((o) => o.s === 2), canVoice = Voice.ok, first = firstTime('voice');
    let usedTr = false, done = false;
    const c = Chat.setCmp(`${cmpHead({ q: t.q, tr: t.qTr, from: t.from }, 'voice', first)}
      <div class="vn-card">${vnHtml(t.vn, t.from)}${canVoice ? `<button class="vn-play slow" data-slow="1" data-vn="${esc(Rich.plain(t.vn))}" data-who="${esc(t.from)}">${ico('turtle')}Pelan</button>` : ''}</div>
      ${canVoice ? '' : '<div class="tl-hint">Suara mati atau tidak didukung di perangkat ini. Baca transkripnya.</div>'}
      <button class="btn sm ghost${canVoice ? '' : ' hidden'}" id="vn-tr">${ico('note')} Lihat transkrip (nilai ½)</button>
      <div class="vn-text ${canVoice ? 'hidden' : ''}" id="vn-text">${Rich.html(t.vn)}</div>${optsHtml(list)}`, 'cmp-voice');
    $('#vn-tr', c).onclick = () => { $('#vn-text', c).classList.remove('hidden'); usedTr = true; $('#vn-tr', c).remove(); };
    if (canVoice && !AUTO.on) { const g = G; setTimeout(() => { const b = $('.vn-card .vn-play', c); if (b && G === g && !UI.blocked()) b.click(); }, 500); }
    const choose = async (i) => {
      if (done) return; done = true; Voice.stop();
      const o = list[i], s = o.s, got = s * (usedTr ? 0.5 : 1);
      G.add(t.skill || 'listening', got, 2); G.streak(s); G.result(t, s);
      if (s < 2) G.miss({ type: 'voice', q: t.q, yours: o.t, best: best.t, why: o.why });
      await flash(c, i, list);
      Chat.idle(); Chat.me(o.t);
      const vb = $('.vn', row);
      if (vb) vb.insertAdjacentHTML('beforeend', `<div class="vn-tx">${Rich.html(t.vn)}${t.tr ? `<div class="tr">${esc(t.tr)}</div>` : ''}</div>`);
      Chat.scroll();
      Chat.coach(s, o.why, s < 2 ? best.t : null);
      if (s === 2) await gwait(1200); else await gotIt();
      resolve(s);
    };
    $$('.ropt', c).forEach((b) => b.onclick = () => choose(+b.dataset.i));
    if (AUTO.on) setTimeout(() => choose(AUTO.idx(list, (o) => o.s === 2)), 0);
  });
};

/* ---------- type it (free writing + rule-based checker) ---------- */
MECHS.type = (t) => new Promise((resolve) => {
  const P = CAST[t.to], formal = t.formal != null ? t.formal : P.formal, first = firstTime('type');
  const spec = { want: t.want, formal, topic: t.topic || [] };
  let sawModel = false, warned = false, done = false;
  const c = Chat.setCmp(`${cmpHead(t, 'type', first)}
    <div class="buddy hidden" id="ty-b" role="status"></div>
    <div class="starters" aria-label="Awalan kalimat">${(t.starters || []).map((s) => `<button class="chip st">${esc(s)}</button>`).join('')}</div>
    <div class="ty-row"><textarea id="ty-in" rows="2" maxlength="240" spellcheck="true" autocapitalize="sentences" autocomplete="off" enterkeyhint="send" aria-label="Tulis pesanmu dalam bahasa Inggris" placeholder="Tulis pesanmu dalam bahasa Inggris…"></textarea><button class="ty-send" id="ty-send" aria-label="Kirim">${ico('send')}<small>Kirim</small></button></div>
    <div class="ty-tools"><button class="btn sm ghost" id="ty-chk">${ico('search')} Cek dulu</button><button class="btn sm ghost" id="ty-mod">${ico('bulb')} Contoh (−25%)</button><button class="btn sm ghost" id="ty-skip">${ico('skip')} Lewati</button></div>
    <div class="model hidden" id="ty-model">${ico('bulb')} ${esc(t.model)}</div>`, 'cmp-type');
  const ta = $('#ty-in', c), wobble = () => { ta.classList.add('shake'); setTimeout(() => ta.classList.remove('shake'), 400); };
  const grow = () => { ta.style.height = 'auto'; ta.style.height = Math.min(ta.scrollHeight + 3, 118) + 'px'; };
  ta.addEventListener('input', () => { warned = false; $('#ty-send', c).classList.remove('warn'); grow(); });
  ta.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); send(); } });
  // tapping a helper must not close the on-screen keyboard
  $$('.st, #ty-send, #ty-chk, #ty-mod', c).forEach((b) => b.addEventListener('pointerdown', (e) => { if (document.activeElement === ta) e.preventDefault(); }));
  $$('.st', c).forEach((b) => b.onclick = () => { const v = ta.value.trim(); ta.value = (v ? v + ' ' : '') + b.textContent + ' '; ta.focus(); ta.dispatchEvent(new Event('input')); });
  $('#ty-mod', c).onclick = () => { $('#ty-model', c).classList.toggle('hidden'); sawModel = true; };
  const check = (warn) => {
    const r = checkMessage(ta.value, spec), b = $('#ty-b', c), fails = r.checks.filter((k) => !k.ok);
    b.classList.remove('hidden');
    b.innerHTML = `${warn ? '<div class="bd-warn">Ada yang perlu diperbaiki. Perbaiki dulu, atau tekan <b>Kirim</b> lagi untuk tetap mengirim.</div>' : ''}<div class="bd-prev">${r.html || '…'}</div>
      ${fails.length ? `<div class="bd-ok">${ico('check')} ${r.passed} dari ${r.total} cek sudah benar</div>` : ''}${fails.map((k) => `<p class="bd-tip">${ico('close')}<span><b>${esc(k.label)}.</b> ${Rich.html(k.tip)}</span></p>`).join('')}${!fails.length ? '<p class="bd-tip good">Sudah bagus! Kirim sekarang.</p>' : ''}${r.notes.map((x) => `<p class="bd-tip note">Catatan: ${Rich.html(x)}</p>`).join('')}`;
    const how = $('.howto', c); if (how) how.classList.add('hidden');
    b.scrollTop = 0; c.scrollTop = 0;
    return r;
  };
  $('#ty-chk', c).onclick = () => { if (words(ta.value).length) { const r = check(); Sound.play(r.passed === r.total ? 'good' : 'ok'); } else wobble(); };
  const end = async (s, coach) => { coach(); if (s === 2) await gwait(1300); else await gotIt(); resolve(s); };
  const send = async () => {
    if (done) return;
    const text = ta.value.trim().replace(/\s+/g, ' ');
    if (words(text).length < 2) { wobble(); return; }
    const r = checkMessage(text, spec);
    if (r.passed < r.total && !warned && !AUTO.on) { warned = true; check(true); $('#ty-send', c).classList.add('warn'); Sound.play('bad'); return; }
    done = true; ta.blur();
    const fails = r.checks.filter((k) => !k.ok);
    G.add(t.skill || 'writing', Math.round(r.pts * 4 * (sawModel ? 0.75 : 1) * 10) / 10, 4); G.streak(r.s); note(t, r.s); G.result(t, r.s);
    if (formal) G.add('tone', r.checks.find((k) => k.id === 'tone').ok ? 1 : 0, 1);
    if (!fails.length && !G.practice) { Save.data.typedPerfect = (Save.data.typedPerfect || 0) + 1; Save.save(); if (Save.data.typedPerfect >= 5) award('typist'); }
    if (fails.length) G.miss({ type: 'type', q: t.q, yours: text, best: t.model, why: fails.map((k) => Rich.plain(k.tip)).join(' ') });
    Sound.play(r.s === 2 ? 'good' : r.s === 1 ? 'ok' : 'bad');
    Chat.idle(); Chat.me(text);
    await gwait(450);
    const rude = r.checks.some((k) => k.id === 'tone' && !k.ok);
    await reactTo(t.to, r.s, { re: t.re ? (r.s === 2 ? t.re.good : r.s === 1 ? t.re.ok : t.re.bad) : null, grammar: !rude });
    await end(r.s, () => {
      const e2 = Chat.coach(r.s, r.s === 2 ? 'Ungkapan, bentuk kata kerja, tanda baca, dan nada bicaramu tepat.' + (r.notes.length ? '\nCatatan: ' + r.notes.join(' ') : '') : fails.map((k) => '• ' + k.tip).join('\n'), r.s < 2 ? t.model : null);
      $('.co-h', e2).insertAdjacentHTML('afterend', `<div class="bd-prev">${r.html}</div>`); Chat.scroll();
    });
  };
  $('#ty-send', c).onclick = send;
  $('#ty-skip', c).onclick = async () => {
    if (done) return; done = true;
    G.add(t.skill || 'writing', 0, 4); G.streak(0); note(t, 0); G.result(t, 0);
    if (formal) G.add('tone', 0, 1);
    G.miss({ type: 'type', q: t.q, yours: '(dilewati)', best: t.model, why: 'Coba tulis sendiri lain kali. Tombol “Cek dulu” akan membantu.' });
    Chat.idle(); await end(0, () => Chat.coach(0, 'Kamu melewati tugas ini. Lihat contoh pesan yang baik:', t.model));
  };
  if (AUTO.on) setTimeout(() => { ta.value = AUTO.mode === 'best' ? t.model : pick(['ok lol sure', 'You should to help me.', t.model.toLowerCase().replace(/[?.!]$/, '')]); send(); }, 0);
});

/* ---------- group chaos: three friends at once ---------- */
MECHS.chaos = async (t) => {
  const msgs = t.msgs, first = firstTime('chaos');
  for (const m of msgs) {
    if (!AUTO.on) { Chat.sub(who(m.from).short + ' is typing…'); await gwait(350); }
    Chat.add(Chat.npcRow({ m: m.from, t: m.t, tr: m.tr }, moodOf(m.t, m.from))); Sound.play('in'); Chat.sub(null);
  }
  UI.shake(); Sound.play('notif');
  return new Promise((resolve) => {
    const pending = msgs.map((m, i) => i);
    let done = false, perfect = 0;
    const skill = t.skill || 'reading';
    const finish = async () => {
      Chat.sys(`Chaos handled: <b>${perfect}/${msgs.length}</b> perfect replies`, `${perfect} dari ${msgs.length} balasan tepat`);
      await gotIt();
      resolve(perfect === msgs.length ? 2 : perfect ? 1 : 0);
    };
    const bar = (c) => { const w = $('.cmp-timer', c); if (timer.none) w.classList.add('off'); else $('i', w).style.transform = `scaleX(${timer.pct() / 100})`; };
    const list = () => {
      timer.hold(false);
      const c = Chat.setCmp(`${cmpHead({ q: t.q, tr: t.tr }, 'chaos', first && pending.length === msgs.length)}<div class="cmp-timer"><i></i></div>
        <div class="chaos-list">${pending.map((i) => `<button class="chaos-it" data-i="${i}" style="--qc:${who(msgs[i].from).color}"><span class="ci-av">${face(msgs[i].from, { mood: moodOf(msgs[i].t, msgs[i].from) })}</span><span class="ci-t"><b>${esc(who(msgs[i].from).short)}</b>${esc(oneLine(msgs[i].t).slice(0, 70))}</span><em>Balas ${ico('next')}</em></button>`).join('')}</div>`, 'cmp-chaos');
      bar(c);
      $$('.chaos-it', c).forEach((b) => b.onclick = () => open(+b.dataset.i));
      if (AUTO.on) setTimeout(() => open(pending[0]), 0);
    };
    const open = (i) => {
      const m = msgs[i], opts = shuffle(m.opts);
      const c = Chat.setCmp(`<div class="cx-head"><button class="btn sm ghost" id="cx-back">${ico('back')} Pesan lain</button></div>
        <div class="quote big" style="--qc:${who(m.from).color}"><b>${esc(who(m.from).short)}</b>${Rich.html(m.t)}${m.tr ? `<div class="tr">${esc(m.tr)}</div>` : ''}</div><div class="cmp-timer"><i></i></div>${optsHtml(opts)}`, 'cmp-pick');
      bar(c);
      $('#cx-back', c).onclick = list;
      $$('.ropt', c).forEach((b) => b.onclick = () => answer(i, +b.dataset.i, opts, c));
      if (AUTO.on) setTimeout(() => answer(i, AUTO.idx(opts, (o) => o.s === 2), opts, c), 0);
    };
    const answer = async (i, k, opts, c) => {
      if (done || !pending.includes(i)) return;
      timer.hold(true);
      pending.splice(pending.indexOf(i), 1);
      const m = msgs[i], o = opts[k], best = opts.find((x) => x.s === 2);
      G.add(skill, o.s, 2); G.streak(o.s); G.result(m, o.s);
      if (o.s === 2) perfect++;
      else G.miss({ type: 'chaos', q: `${who(m.from).short}: ${oneLine(m.t)}`, yours: o.t, best: best.t, why: o.why });
      await flash(c, k, opts);
      Chat.idle(); Chat.me(o.t, { quote: { from: m.from, t: m.t } });
      await gwait(300);
      await reactTo(m.from, o.s, { re: o.re, reTr: o.reTr, grammar: !!o.g });
      if (o.s < 2) { Chat.coach(o.s, o.why, best.t); await gotIt(); }
      if (!pending.length) { done = true; timer.stop(); finish(); } else list();
    };
    let timer = { stop() {}, hold() {}, pct: () => 100, none: true };
    if (!(Save.data.settings.relaxed || AUTO.on || first || G.practice)) {
      timer = countdown(t.timer || 60, (left, full) => {
        const w = $('.cmp-timer i', Chat.cmp); if (w) { w.style.transform = `scaleX(${left / full})`; w.classList.toggle('low', left < full * 0.3); }
        if (left <= 50 && left % 10 === 0 && left > 0) Sound.play('tick');
      }, async () => {
        if (done) return; done = true;
        Chat.idle(); Sound.play('bad');
        for (const i of pending.splice(0)) {
          const m = msgs[i], best = m.opts.find((x) => x.s === 2);
          G.add(skill, 0, 2); G.streak(0); G.result(m, 0);
          G.miss({ type: 'chaos', q: `${who(m.from).short}: ${oneLine(m.t)}`, yours: '(tidak membalas)', best: best.t, why: 'Waktu habis! Di grup yang ramai, balas satu per satu dengan cepat.' });
          await reactTo(m.from, 0, { ghost: true });
        }
        finish();
      });
    }
    list();
  });
};
