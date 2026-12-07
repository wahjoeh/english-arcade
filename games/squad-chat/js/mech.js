'use strict';
/* ============================================================
   MECHANICS: reply pick · respond to it · tile builder ·
   vibe-check swipe · voice note · type it · group chaos
   Every mechanic returns a Promise that resolves when done.
   ============================================================ */
const MECHS = {};
AUTO.mode = 'best';
AUTO.idx = (list, ok) => (AUTO.mode === 'best' ? list.findIndex(ok) : rand(list.length));

function cmpHead(t, type) {
  const M = MECH[type], P = t.to ? CAST[t.to] : null;
  const tag = P ? `<span class="to-tag" style="--tc:${P.color}">to ${esc(P.short)}${P.formal === 2 ? ' · 🎩 formal' : P.formal === 1 ? ' · 🙏 polite' : ' · 😎 casual'}</span>` : '';
  return `<div class="cmp-head"><span class="mtag">${M.icon} ${M.name}</span>${tag}</div>
    <div class="cmp-q">${Rich.html(t.q || '')}${t.qTr || t.tr ? `<div class="tr">${esc(t.qTr || t.tr)}</div>` : ''}</div>`;
}
function cmpTimer(sec, onEnd) {
  const bar = $('.cmp-timer i', Chat.cmp);
  if (Save.data.settings.relaxed || AUTO.on || !sec) { const w = $('.cmp-timer', Chat.cmp); if (w) w.classList.add('off'); return () => {}; }
  let left = sec * 10; const full = left;
  const id = setInterval(() => {
    left--; if (bar) { bar.style.width = (left / full) * 100 + '%'; bar.classList.toggle('low', left < full * 0.3); }
    if (left <= 30 && left % 10 === 0 && left > 0) Sound.play('tick');
    if (left <= 0) { clearInterval(id); onEnd(); }
  }, 100);
  if (G) G.timers.push(id);
  return () => clearInterval(id);
}
function gotIt(label = 'Got it ›') {
  return new Promise((resolve) => {
    if (AUTO.on) { resolve(); return; }
    const c = Chat.setCmp(`<div class="cmp-next"><button class="btn primary" id="cmp-go">${label}</button></div>`);
    $('#cmp-go', c).onclick = () => { Chat.idle(); resolve(); };
  });
}
async function reactTo(to, s, { re = null, reTr = null, ghost = false, grammar = false } = {}) {
  if (!to || !CAST[to]) return;
  const P = CAST[to];
  let text = re;
  if (!text) text = ghost ? pick(['Hellooo?? 👀', 'Seen. Ignored. Cool. 🙃', '…hello? anyone there?']) : pick(P.reacts[s === 2 ? 'good' : (s === 1 || grammar) ? 'ok' : 'bad']);
  await Chat.npc({ m: to, t: text, tr: reTr });
  if (!G) return;
  if (s === 0 && !grammar && P.friend && Math.random() < 0.45) await Chat.npc({ m: to, sticker: pick(['💀', '😐', '🙃', '😤', '🫠']) });
  if (G) G.meter(to, s === 2 ? 5 : s === 1 ? 1 : grammar ? -2 : -4);
}
function note(t, s) { if (t.to && CAST[t.to] && CAST[t.to].formal === 2) { G.formalSeen = true; if (s < 2) G.formalAll = false; } }

/* ---------- 💬 reply pick  &  ↩️ respond to it ---------- */
function choiceTask(t, type) {
  return new Promise((resolve) => {
    const list = shuffle(t.opts), best = list.find((o) => o.s === 2);
    const skill = t.skill || MECH[type].skill;
    const ctx = t.ctx ? `<div class="sit">📌 <b>Situation:</b> ${Rich.html(t.ctx)}${t.ctxId ? `<div class="tr">${esc(t.ctxId)}</div>` : ''}</div>` : '';
    const c = Chat.setCmp(`${cmpHead(t, type)}${ctx}<div class="cmp-timer"><i></i></div>
      <div class="cmp-opts">${list.map((o, i) => `<button class="ropt" data-i="${i}">${Rich.html(o.t)}</button>`).join('')}</div>`, 'cmp-pick');
    let done = false;
    const choose = async (i) => {
      if (done) return; done = true; stop();
      const o = i < 0 ? null : list[i], s = o ? o.s : 0;
      Chat.idle();
      if (o) Chat.me(o.t); else Chat.sys('⏰ You took too long to reply…', 'Kamu terlalu lama membalas.');
      G.add(skill, s, 2); G.streak(s); note(t, s);
      const why = o ? o.why : 'Waktu habis! Di chat, membalas terlalu lama membuat temanmu menunggu. Coba lebih cepat, atau nyalakan Relaxed mode di Settings.';
      if (s < 2) G.miss({ where: MECH[type].icon + ' ' + MECH[type].name, q: t.q, yours: o ? o.t : '(no reply — time out)', best: best.t, why });
      await wait(450);
      const to = t.to || t.from;
      await reactTo(to, s, { re: o && o.re, reTr: o && o.reTr, ghost: !o, grammar: !!(o && o.g) });
      Chat.coach(s, why, s < 2 ? best.t : null);
      if (s === 2) { await wait(1000); resolve(s); } else { await gotIt(); resolve(s); }
    };
    const stop = cmpTimer(t.timer === 0 ? 0 : (t.timer || (type === 'respond' ? 22 : 25)), () => choose(-1));
    $$('.ropt', c).forEach((b) => b.onclick = () => choose(+b.dataset.i));
    if (AUTO.on) setTimeout(() => choose(AUTO.idx(list, (o) => o.s === 2)), 0);
  });
}
MECHS.pick = (t) => choiceTask(t, 'pick');
MECHS.respond = async (t) => {
  if (t.t) await Chat.npc({ m: t.from, t: t.t, tr: t.tTr });
  return choiceTask(Object.assign({ to: t.from }, t), 'respond');
};

/* ---------- 🧩 tile builder ---------- */
MECHS.tiles = (t) => new Promise((resolve) => {
  const ans = t.answer.split(' ');
  const pool = shuffle(ans.concat(t.extra || [])).map((w, i) => ({ w, i, used: false }));
  const skill = t.skill || 'grammar';
  let draft = [], tries = 0, done = false;
  const c = Chat.setCmp(`${cmpHead(t, 'tiles')}
    <div class="tl-draft" id="tl-d"></div>
    <div class="tl-pool" id="tl-p"></div>
    <div class="tl-hint" id="tl-h"></div>
    <div class="tl-btns"><button class="btn ghost sm" id="tl-clr">⌫ Clear</button><button class="btn primary" id="tl-send" disabled>Send ➤</button></div>`, 'cmp-tiles');
  const render = () => {
    $('#tl-d', c).innerHTML = draft.length ? draft.map((x) => `<button class="tile in" data-i="${x.i}">${esc(x.w)}</button>`).join('') : '<span class="ph">Tap the tiles to build your message…</span>';
    $('#tl-p', c).innerHTML = pool.map((x) => `<button class="tile${x.used ? ' used' : ''}" data-i="${x.i}" ${x.used ? 'disabled' : ''}>${esc(x.w)}</button>`).join('');
    $('#tl-send', c).disabled = !draft.length;
    $$('#tl-p .tile', c).forEach((b) => b.onclick = () => { const x = pool[+b.dataset.i]; if (x.used) return; x.used = true; draft.push(x); Sound.play('key'); render(); });
    $$('#tl-d .tile', c).forEach((b) => b.onclick = () => { const x = pool[+b.dataset.i]; x.used = false; draft = draft.filter((d) => d !== x); Sound.play('key'); render(); });
  };
  render();
  $('#tl-clr', c).onclick = () => { pool.forEach((x) => { x.used = false; }); draft = []; render(); };
  const okList = [t.answer].concat(t.alt || []);
  const send = async () => {
    if (done) return;
    const got = draft.map((x) => x.w).join(' ');
    if (!okList.includes(got) && tries === 0) {
      tries = 1; Sound.play('bad'); UI.shake();
      const h = $('#tl-h', c); h.innerHTML = '🤔 Not quite! Check the verb form after the expression and the word order. <b>1 try left.</b><div class="tr">Belum tepat. Periksa bentuk kata kerja setelah ungkapan dan urutan katanya.</div>';
      if (AUTO.on) { pool.forEach((x) => { x.used = false; }); draft = ans.map((w) => pool.find((x) => !x.used && x.w === w && (x.used = true))); render(); setTimeout(send, 0); }
      return;
    }
    done = true;
    const ok = okList.includes(got), s = ok ? (tries ? 1 : 2) : 0;
    Chat.idle();
    Chat.me(got);
    G.add(skill, s, 2); G.streak(s); note(t, s);
    if (s < 2) G.miss({ where: '🧩 Tile builder', q: t.q, yours: got, best: t.answer, why: t.why });
    await wait(400);
    if (t.to) await reactTo(t.to, s, { re: s === 2 ? t.re : null, reTr: s === 2 ? t.reTr : null, grammar: true });
    Chat.coach(s, t.why, s < 2 ? t.answer : null);
    if (s === 2) { await wait(900); resolve(s); } else { await gotIt(); resolve(s); }
  };
  $('#tl-send', c).onclick = send;
  if (AUTO.on) setTimeout(() => {
    if (AUTO.mode === 'best') draft = ans.map((w) => pool.find((x) => !x.used && x.w === w && (x.used = true)));
    else { draft = shuffle(pool).slice(0, ans.length); draft.forEach((x) => { x.used = true; }); }
    render(); send();
  }, 0);
});

/* ---------- ✨ vibe check (swipe cards) ---------- */
MECHS.swipe = (t) => new Promise((resolve) => {
  const cards = shuffle(t.cards);
  const skill = t.skill || 'grammar';
  let k = 0, right = 0, done = false, combo = 0, lock = false;
  const wrap = document.createElement('div');
  wrap.className = 'swipe-wrap pop-in';
  wrap.innerHTML = `<div class="sw-top"><div class="sw-t">✨ Vibe Check</div><div class="sw-q">${Rich.html(t.q)}</div>${t.tr ? `<div class="tr">${esc(t.tr)}</div>` : ''}
      <div class="sw-meta"><span>⏱ <b id="sw-time">∞</b></span><span>🔥 <b id="sw-c">0</b></span><span><b id="sw-k">1</b>/${cards.length}</span></div></div>
    <div class="sw-stack" id="sw-stack"></div>
    <div class="sw-why" id="sw-why"></div>
    <div class="sw-btns"><button class="sw-btn L" id="sw-L"><b>←</b>${esc(t.left)}</button><button class="sw-btn R" id="sw-R">${esc(t.right)}<b>→</b></button></div>`;
  $('#scr-chat').appendChild(wrap);
  Chat.setCmp(`<div class="cmp-head"><span class="mtag">✨ Vibe check</span></div><div class="cmp-q small">Swipe the card ← or → (or use the buttons / arrow keys).<div class="tr">Geser kartu ke kiri atau ke kanan (atau pakai tombol / panah keyboard).</div></div>`);
  Sound.play('notif');
  const show = () => {
    const st = $('#sw-stack', wrap);
    if (k >= cards.length) return;
    const cd = cards[k];
    st.innerHTML = (cards[k + 1] ? `<div class="sw-card back"></div>` : '') + `<div class="sw-card top pop-in" id="sw-card"><div class="swc-l">${esc(t.left)}</div><div class="swc-r">${esc(t.right)}</div><div class="swc-t">${cd.from ? `<small>${esc(cd.from)}</small>` : ''}“${Rich.html(cd.t)}”</div></div>`;
    $('#sw-k', wrap).textContent = Math.min(k + 1, cards.length);
    drag($('#sw-card', wrap));
    if (AUTO.on) setTimeout(() => decide(AUTO.mode === 'best' ? cd.go : pick(['L', 'R'])), 0);
  };
  const decide = (dir) => {
    if (!G || !wrap.isConnected) { document.removeEventListener('keydown', kd); return; }
    if (lock || done || k >= cards.length) return;
    lock = true;
    const cd = cards[k], ok = cd.go === dir;
    const el = $('#sw-card', wrap);
    if (el) { el.style.transition = 'transform .3s, opacity .3s'; el.style.transform = `translateX(${dir === 'R' ? 140 : -140}%) rotate(${dir === 'R' ? 24 : -24}deg)`; el.style.opacity = '0'; }
    Sound.play(dir === 'R' ? 'swipeR' : 'swipeL');
    G.streak(ok ? 2 : 0);
    const why = $('#sw-why', wrap);
    if (ok) { right++; combo++; Sound.play('good'); why.innerHTML = `<span class="ok">✔ ${esc(cd.why || 'Correct!')}</span>`; }
    else {
      combo = 0; Sound.play('bad'); UI.shake();
      why.innerHTML = `<span class="no">✘ It goes <b>${esc(cd.go === 'R' ? t.right : t.left)}</b>. ${Rich.html(cd.why)}</span>`;
      G.miss({ where: '✨ Vibe check', q: t.q, yours: `“${Rich.plain(cd.t)}” → ${dir === 'R' ? t.right : t.left}`, best: `“${Rich.plain(cd.t)}” → ${cd.go === 'R' ? t.right : t.left}`, why: cd.why });
    }
    $('#sw-c', wrap).textContent = combo;
    setTimeout(() => { lock = false; k++; if (k >= cards.length) finish(); else show(); }, AUTO.on ? 0 : ok ? 650 : 1700);
  };
  const finish = async () => {
    if (done || !G) return; done = true; stop();
    document.removeEventListener('keydown', kd);
    const st = $('#sw-stack', wrap);
    st.innerHTML = `<div class="sw-res pop-in"><b>${right}/${cards.length}</b><span>${right === cards.length ? 'Perfect vibe! ✨' : right >= cards.length * 0.6 ? 'Nice vibes 😎' : 'Vibes… questionable 😅'}</span></div>`;
    G.add(skill, Math.round((4 * right / cards.length) * 10) / 10, 4);
    if (right === cards.length) { award('swipe'); UI.confetti(40); Sound.play('level'); }
    await wait(1300);
    wrap.remove();
    Chat.sys(`✨ Vibe check: <b>${right}/${cards.length}</b> correct`);
    resolve(right === cards.length ? 2 : right >= cards.length * 0.6 ? 1 : 0);
  };
  const kd = (e) => { if (e.key === 'ArrowLeft') decide('L'); if (e.key === 'ArrowRight') decide('R'); };
  document.addEventListener('keydown', kd);
  $('#sw-L', wrap).onclick = () => decide('L');
  $('#sw-R', wrap).onclick = () => decide('R');
  const stop = (() => {
    const sec = t.timer || cards.length * 7;
    if (Save.data.settings.relaxed || AUTO.on) return () => {};
    let left = sec; $('#sw-time', wrap).textContent = left;
    const id = setInterval(() => {
      left--; $('#sw-time', wrap).textContent = left;
      if (left <= 5 && left > 0) Sound.play('tick');
      if (left <= 0) {
        clearInterval(id);
        if (!done) { for (; k < cards.length; k++) G.miss({ where: '✨ Vibe check', q: t.q, yours: '(time out)', best: `“${Rich.plain(cards[k].t)}” → ${cards[k].go === 'R' ? t.right : t.left}`, why: cards[k].why }); finish(); }
      }
    }, 1000);
    if (G) G.timers.push(id);
    return () => clearInterval(id);
  })();
  function drag(el) {
    if (!el || !el.addEventListener) return;
    let x0 = null, dx = 0;
    el.addEventListener('pointerdown', (e) => { x0 = e.clientX; dx = 0; el.setPointerCapture && el.setPointerCapture(e.pointerId); el.style.transition = 'none'; });
    el.addEventListener('pointermove', (e) => {
      if (x0 == null) return; dx = e.clientX - x0;
      el.style.transform = `translateX(${dx}px) rotate(${dx / 14}deg)`;
      el.classList.toggle('lean-r', dx > 40); el.classList.toggle('lean-l', dx < -40);
    });
    const up = () => {
      if (x0 == null) return; x0 = null;
      if (Math.abs(dx) > 80) decide(dx > 0 ? 'R' : 'L');
      else { el.style.transition = 'transform .2s'; el.style.transform = ''; el.classList.remove('lean-r', 'lean-l'); }
    };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  }
  show();
});

/* ---------- 🎧 voice note ---------- */
MECHS.voice = async (t) => {
  const row = await Chat.npc({ m: t.from, vn: t.vn });
  return new Promise((resolve) => {
    const list = shuffle(t.opts), best = list.find((o) => o.s === 2);
    const canVoice = Voice.ok;
    let usedTr = false, done = false;
    const c = Chat.setCmp(`${cmpHead({ q: t.q, tr: t.qTr }, 'voice')}
      <div class="vn-card">${vnHtml(t.vn, t.from)}</div>
      ${canVoice ? '' : '<div class="tl-hint">🔇 Voice is off or not supported on this device — read the transcript instead.<div class="tr">Suara mati / tidak didukung — baca transkripnya.</div></div>'}
      <button class="btn sm ghost" id="vn-tr">📝 ${canVoice ? 'Show transcript (½ points)' : 'Transcript'}</button>
      <div class="vn-text ${canVoice ? 'hidden' : ''}" id="vn-text">${Rich.html(t.vn)}<div class="tr">${esc(t.tr || '')}</div></div>
      <div class="cmp-opts">${list.map((o, i) => `<button class="ropt" data-i="${i}">${Rich.html(o.t)}</button>`).join('')}</div>`, 'cmp-voice');
    $('#vn-tr', c).onclick = () => { $('#vn-text', c).classList.remove('hidden'); if (canVoice) usedTr = true; $('#vn-tr', c).remove(); };
    if (canVoice && !AUTO.on) setTimeout(() => { const b = $('.vn-card .vn-play', c); if (b) b.click(); }, 500);
    const choose = async (i) => {
      if (done) return; done = true; Voice.stop();
      const o = list[i], s = o.s;
      const got = (s / 2) * 2 * (usedTr ? 0.5 : 1);
      G.add(t.skill || 'listening', got, 2); G.streak(s);
      if (s < 2) G.miss({ where: '🎧 Voice note', q: t.q, yours: o.t, best: best.t, why: o.why });
      Chat.idle();
      const vb = $('.vn', row);
      if (vb) vb.insertAdjacentHTML('beforeend', `<div class="vn-tx">📝 ${Rich.html(t.vn)}${t.tr ? `<div class="tr">${esc(t.tr)}</div>` : ''}</div>`);
      Sound.play(s === 2 ? 'good' : s === 1 ? 'ok' : 'bad');
      if (s === 2) UI.floatXP('🎧 +' + got, null, null);
      Chat.coach(s, o.why, s < 2 ? best.t : null);
      if (s === 2) { await wait(1100); resolve(s); } else { await gotIt(); resolve(s); }
    };
    $$('.ropt', c).forEach((b) => b.onclick = () => choose(+b.dataset.i));
    if (AUTO.on) setTimeout(() => choose(AUTO.idx(list, (o) => o.s === 2)), 0);
  });
};

/* ---------- ⌨️ type it (free writing + rule-based checker) ---------- */
MECHS.type = (t) => new Promise((resolve) => {
  const P = CAST[t.to];
  const formal = t.formal != null ? t.formal : P.formal;
  const spec = { want: t.want, formal, topic: t.topic || [] };
  let sawModel = false, last = null, warned = false, done = false;
  const c = Chat.setCmp(`${cmpHead(t, 'type')}
    ${(t.starters || []).length ? `<div class="starters">${t.starters.map((s) => `<button class="chip st">${esc(s)}</button>`).join('')}</div>` : ''}
    <div class="buddy hidden" id="ty-b"></div>
    <div class="ty-row"><textarea id="ty-in" rows="2" maxlength="240" spellcheck="true" placeholder="Type your message in English…"></textarea><button class="ty-send" id="ty-send" title="Send" aria-label="Send">➤</button></div>
    <div class="ty-tools"><button class="btn sm ghost" id="ty-chk">🔍 Grammar buddy</button><button class="btn sm ghost" id="ty-mod">💡 Model (−25%)</button><button class="btn sm ghost" id="ty-skip">Skip</button></div>
    <div class="model hidden" id="ty-model">💡 ${esc(t.model)}</div>`, 'cmp-type');
  const ta = $('#ty-in', c);
  ta.addEventListener('input', () => { warned = false; $('#ty-send', c).classList.remove('warn'); Sound.play('key'); });
  ta.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } });
  $$('.st', c).forEach((b) => b.onclick = () => { const v = ta.value.trim(); ta.value = (v ? v + ' ' : '') + b.textContent + ' '; ta.focus(); });
  $('#ty-mod', c).onclick = () => { $('#ty-model', c).classList.toggle('hidden'); sawModel = true; };
  const check = () => {
    last = checkMessage(ta.value, spec);
    const b = $('#ty-b', c); b.classList.remove('hidden');
    b.innerHTML = `<div class="bd-prev">${last.html || '…'}</div>
      <ul>${last.checks.map((k) => `<li class="${k.ok ? 'ok' : 'no'}">${k.ok ? '✅' : '⚠️'} ${esc(k.label)}${k.ok ? '' : `<small>${Rich.html(k.tip)}</small>`}</li>`).join('')}</ul>
      <div class="bd-legend"><span class="hl-ex">expression</span> <span class="hl-v">verb ✓</span> <span class="hl-bad">problem</span> <span class="hl-addr">address</span> <span class="hl-top">topic</span></div>`;
    Chat.scroll();
    return last;
  };
  $('#ty-chk', c).onclick = () => { if (words(ta.value).length) { const r = check(); Sound.play(r.passed === r.total ? 'good' : 'ok'); } else { ta.classList.add('shake'); setTimeout(() => ta.classList.remove('shake'), 400); } };
  const send = async () => {
    if (done) return;
    const text = ta.value.trim().replace(/\s+/g, ' ');
    if (words(text).length < 2) { ta.classList.add('shake'); setTimeout(() => ta.classList.remove('shake'), 400); return; }
    const r = check();
    if (r.passed < r.total && !warned && !AUTO.on) {
      warned = true; $('#ty-send', c).classList.add('warn'); Sound.play('bad');
      $('#ty-b', c).insertAdjacentHTML('afterbegin', '<div class="bd-warn">⚠️ Your grammar buddy found problems. Fix them, or press ➤ again to send anyway.<div class="tr">Ada masalah. Perbaiki dulu, atau tekan ➤ lagi untuk tetap mengirim.</div></div>');
      return;
    }
    done = true;
    const pts = Math.round((r.passed / r.total) * 4 * (sawModel ? 0.75 : 1) * 10) / 10;
    G.add(t.skill || 'writing', pts, 4); G.streak(r.s); note(t, r.s);
    if (formal) G.add('tone', r.checks.find((k) => k.id === 'tone').ok ? 1 : 0, 1);
    if (r.passed === r.total) { Save.data.typedPerfect = (Save.data.typedPerfect || 0) + 1; Save.save(); if (Save.data.typedPerfect >= 5) award('typist'); }
    const fails = r.checks.filter((k) => !k.ok);
    if (fails.length) G.miss({ where: '⌨️ Type it', q: t.q, yours: text, best: t.model, why: fails.map((k) => Rich.plain(k.tip)).join(' ') });
    Chat.idle();
    Chat.me(text);
    UI.floatXP('✍️ ' + r.passed + '/' + r.total, null, null, r.passed < r.total - 2);
    await wait(450);
    const rude = r.checks.find((k) => k.id === 'tone' && !k.ok);
    const re = t.re ? (r.s === 2 ? t.re.good : r.s === 1 ? t.re.ok : t.re.bad) : null;
    await reactTo(t.to, r.s, { re, grammar: !rude });
    const el = Chat.coach(r.s, r.s === 2 ? 'Semua cek lolos! Ungkapan, pola kata kerja, tanda baca, dan nada bicaramu tepat.' : fails.map((k) => '• ' + k.tip).join('\n'), r.s < 2 ? t.model : null);
    el.insertAdjacentHTML('afterbegin', `<div class="bd-prev">${r.html}</div>`);
    if (r.s === 2) { await wait(1100); resolve(r.s); } else { await gotIt(); resolve(r.s); }
  };
  $('#ty-send', c).onclick = send;
  $('#ty-skip', c).onclick = async () => {
    if (done) return; done = true;
    G.add(t.skill || 'writing', 0, 4); G.streak(0); note(t, 0);
    if (formal) G.add('tone', 0, 1);
    G.miss({ where: '⌨️ Type it', q: t.q, yours: '(skipped)', best: t.model, why: 'Kamu melewati tugas menulis. Coba tulis sendiri lain kali — pakai tombol Grammar buddy untuk mengecek.' });
    Chat.idle(); Chat.coach(0, 'Dilewati. Contoh pesan yang baik:', t.model);
    await gotIt(); resolve(0);
  };
  if (AUTO.on) setTimeout(() => { ta.value = AUTO.mode === 'best' ? t.model : pick(['ok lol sure', 'You should to help me.', t.model.toLowerCase().replace(/[?.!]$/, '')]); send(); }, 0);
});

/* ---------- 🌪️ group chaos: three friends at once ---------- */
MECHS.chaos = async (t) => {
  const msgs = t.msgs;
  for (const m of msgs) {
    if (!AUTO.on) { Chat.sub(who(m.from).short + ' is typing…'); await wait(350); }
    const row = document.createElement('div');
    row.className = 'msg in';
    row.innerHTML = `<div class="m-av">${face(m.from)}</div><div class="m-b"><div class="m-name" style="color:${who(m.from).color}">${esc(who(m.from).short)}</div>${Chat.bubbleHtml({ t: m.t, tr: m.tr })}</div>`;
    Chat.log.appendChild(row); Chat.scroll(); Sound.play('in'); Chat.sub(null);
  }
  UI.shake(); Sound.play('notif');
  return new Promise((resolve) => {
    const pending = msgs.map((m, i) => i);
    let done = false, resolved = false, perfect = 0;
    const skill = t.skill || 'reading';
    const finish = async () => {
      if (resolved) return; resolved = true;
      Chat.sys(`🌪️ Chaos handled: <b>${perfect}/${msgs.length}</b> perfect replies`);
      await gotIt('Continue ›');
      resolve(perfect === msgs.length ? 2 : perfect ? 1 : 0);
    };
    const list = () => {
      const c = Chat.setCmp(`${cmpHead({ q: t.q, tr: t.tr }, 'chaos')}<div class="cmp-timer"><i></i></div>
        <div class="chaos-list">${pending.map((i) => `<button class="chaos-it" data-i="${i}" style="--qc:${who(msgs[i].from).color}"><span class="ci-av">${face(msgs[i].from)}</span><span><b>${esc(who(msgs[i].from).short)}</b>${esc(Rich.plain(msgs[i].t)).slice(0, 64)}…</span><em>Reply ›</em></button>`).join('')}</div>`, 'cmp-chaos');
      $$('.chaos-it', c).forEach((b) => b.onclick = () => open(+b.dataset.i));
      if (timerBar) { const w = $('.cmp-timer i', c); if (w) w.style.width = timerBar.pct() + '%'; }
      if (Save.data.settings.relaxed || AUTO.on) { const w = $('.cmp-timer', c); if (w) w.classList.add('off'); }
      if (AUTO.on) setTimeout(() => open(pending[0]), 0);
    };
    const open = (i) => {
      const m = msgs[i], opts = shuffle(m.opts);
      const c = Chat.setCmp(`<div class="cmp-head"><button class="btn sm ghost" id="cx-back">‹ Back</button><span class="mtag">↪ Replying to ${esc(who(m.from).short)}</span></div>
        <div class="quote big" style="--qc:${who(m.from).color}"><b>${esc(who(m.from).short)}</b>${Rich.html(m.t)}</div><div class="cmp-timer"><i></i></div>
        <div class="cmp-opts">${opts.map((o, k) => `<button class="ropt" data-k="${k}">${Rich.html(o.t)}</button>`).join('')}</div>`, 'cmp-pick');
      if (timerBar) { const w = $('.cmp-timer i', c); if (w) w.style.width = timerBar.pct() + '%'; }
      if (Save.data.settings.relaxed || AUTO.on) { const w = $('.cmp-timer', c); if (w) w.classList.add('off'); }
      $('#cx-back', c).onclick = list;
      $$('.ropt', c).forEach((b) => b.onclick = () => answer(i, opts[+b.dataset.k], opts));
      if (AUTO.on) setTimeout(() => { const k = AUTO.idx(opts, (o) => o.s === 2); answer(i, opts[k], opts); }, 0);
    };
    const answer = async (i, o, opts) => {
      if (done || !pending.includes(i)) return;
      pending.splice(pending.indexOf(i), 1);
      const m = msgs[i], best = opts.find((x) => x.s === 2);
      Chat.idle();
      Chat.me(o.t, { quote: { from: m.from, t: m.t } });
      G.add(skill, o.s, 2); G.streak(o.s);
      if (o.s === 2) perfect++;
      else G.miss({ where: '🌪️ Group chaos', q: `${who(m.from).short}: ${Rich.plain(m.t)}`, yours: o.t, best: best.t, why: o.why });
      await wait(300);
      await reactTo(m.from, o.s, { re: o.re, reTr: o.reTr, grammar: !!o.g });
      if (o.s < 2) Chat.coach(o.s, o.why, best.t);
      if (done) return;
      if (!pending.length) { done = true; stop(); finish(); } else list();
    };
    let timerBar = null;
    const stop = (() => {
      const sec = t.timer || 60;
      if (Save.data.settings.relaxed || AUTO.on) return () => {};
      let left = sec * 10; const full = left;
      timerBar = { pct: () => (left / full) * 100 };
      const id = setInterval(async () => {
        left--;
        const w = $('.cmp-timer i', Chat.cmp); if (w) { w.style.width = (left / full) * 100 + '%'; w.classList.toggle('low', left < full * 0.3); }
        if (left <= 50 && left % 10 === 0 && left > 0) Sound.play('tick');
        if (left <= 0) {
          clearInterval(id);
          if (done) return; done = true;
          Chat.idle();
          const left2 = pending.splice(0);
          for (const i of left2) {
            const m = msgs[i], best = m.opts.find((x) => x.s === 2);
            G.add(skill, 0, 2); G.streak(0);
            G.miss({ where: '🌪️ Group chaos', q: `${who(m.from).short}: ${Rich.plain(m.t)}`, yours: '(no reply — time out)', best: best.t, why: 'Waktu habis! Dalam grup yang ramai, balas satu per satu dengan cepat.' });
            await reactTo(m.from, 0, { ghost: true });
          }
          finish();
        }
      }, 100);
      if (G) G.timers.push(id);
      return () => clearInterval(id);
    })();
    list();
  });
};
