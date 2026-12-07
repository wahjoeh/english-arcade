'use strict';
/* ============================================================
   UI: phone screens, modal, notification toasts, vocab pop-ups,
       confetti, shake, XP / ranks / badges, friendship meters
   ============================================================ */
let G = null; // the episode being played

const UI = {
  show(id) {
    $$('.screen').forEach((s) => s.classList.toggle('active', s.id === 'scr-' + id));
    const sc = $('#scr-' + id); if (sc) sc.scrollTop = 0;
    document.body.dataset.scr = id;
  },
  modal(html, { cls = '', close = true, onClose = null } = {}) {
    const m = $('#modal'), card = $('.modal-card', m);
    card.className = 'modal-card ' + cls;
    card.innerHTML = (close ? '<button class="m-x" title="Close" aria-label="Close">✕</button>' : '') + html;
    m.classList.remove('hidden');
    m._onClose = onClose; m._closable = close;
    const x = $('.m-x', card); if (x) x.onclick = () => UI.close();
    card.scrollTop = 0;
    return card;
  },
  close() {
    const m = $('#modal'); if (m.classList.contains('hidden')) return;
    m.classList.add('hidden'); Voice.stop();
    const f = m._onClose; m._onClose = null; if (f) f();
  },
  /* notification banner that drops from the top of the phone */
  toast(html, type = '', icon = '🔔', app = 'Squad Chat') {
    const t = document.createElement('div'); t.className = 'toast ' + type;
    t.innerHTML = `<div class="ts-ic">${icon}</div><div class="ts-b"><small>${esc(app)} · now</small><div>${html}</div></div>`;
    $('#toasts').appendChild(t);
    setTimeout(() => t.classList.add('out'), 2800); setTimeout(() => t.remove(), 3300);
  },
  en(text, tr, cls = '') { return `<div class="en ${cls}">${Rich.html(text)}</div>` + (tr ? `<div class="tr">${esc(tr)}</div>` : ''); },
  say(text, g = 'f') { return `<button class="say" data-say="${esc(Rich.plain(text))}" data-g="${g}" title="Listen" aria-label="Listen">🔊</button>`; },
  floatXP(text, x, y, neg = false) {
    const f = document.createElement('div'); f.className = 'float-xp' + (neg ? ' neg' : ''); f.textContent = text;
    const ph = $('#phone').getBoundingClientRect();
    f.style.left = ((x == null ? ph.left + ph.width / 2 : x) - ph.left) + 'px';
    f.style.top = ((y == null ? ph.top + ph.height / 2 : y) - ph.top) + 'px';
    $('#phone').appendChild(f); setTimeout(() => f.remove(), 1300);
  },
  setTr(on) {
    Save.data.settings.tr = on; Save.save();
    document.body.classList.toggle('show-tr', on);
    $$('.tr-btn').forEach((b) => b.classList.toggle('on', on));
  },
  confetti(n = 80) {
    if (AUTO.on || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    const box = document.createElement('div'); box.className = 'confetti';
    const cols = ['#7c5cff', '#ff5d8f', '#3ee6b0', '#ffd166', '#5fd3ff', '#ffffff'];
    for (let i = 0; i < n; i++) {
      const p = document.createElement('i');
      p.style.left = Math.random() * 100 + '%'; p.style.background = pick(cols);
      p.style.animationDelay = Math.random() * 0.6 + 's'; p.style.animationDuration = 1.6 + Math.random() * 1.6 + 's';
      p.style.setProperty('--r', (Math.random() * 720 - 360) + 'deg'); p.style.setProperty('--x', (Math.random() * 140 - 70) + 'px');
      box.appendChild(p);
    }
    $('#phone').appendChild(box); setTimeout(() => box.remove(), 4000);
  },
  shake() {
    const p = $('#phone'); p.classList.remove('shake'); void p.offsetWidth; p.classList.add('shake');
    setTimeout(() => p.classList.remove('shake'), 450);
    if (navigator.vibrate && !AUTO.on) try { navigator.vibrate(60); } catch (e) { /* ignore */ }
  },
  banner(kicker, title, sub = '', color = '#7c5cff') {
    const old = $('.fx-banner'); if (old) old.remove();
    const b = document.createElement('div'); b.className = 'fx-banner'; b.style.setProperty('--bc', color);
    b.innerHTML = `<div class="fxb-card"><small>${esc(kicker)}</small><b>${esc(title)}</b>${sub ? `<span>${esc(sub)}</span>` : ''}</div>`;
    $('#phone').appendChild(b); setTimeout(() => b.remove(), 2000);
  },
  fbText(s) { return s === 2 ? '✅' : s === 1 ? '🟡' : '❌'; },
};

/* ---------- people ---------- */
function who(id) {
  if (id === 'me') return { name: Save.data.name || 'You', short: 'You', look: myLook(), color: '#b79cff', g: 'f', pitch: 1 };
  return CAST[id] || { name: id, short: id, look: {}, color: '#ccc', g: 'f', pitch: 1 };
}
function face(id, opts = {}) { const p = who(id); return avatar(p.look, Object.assign({ bg: shadeHex(p.color, -0.55) }, opts)); }

/* ---------- friendship meters ---------- */
function meterOf(id) { const v = Save.data.meters[id]; return v == null ? METER_START : v; }
function changeMeter(id, delta) {
  if (!CAST[id] || !CAST[id].friend || !delta) return 0;
  const before = meterOf(id), after = clamp(before + delta, 0, 100);
  Save.data.meters[id] = after; Save.save();
  if (after >= 75) award('bff');
  if (FRIENDS.every((f) => meterOf(f) >= 40)) award('squad');
  STORIES[id].forEach((st, i) => {
    const key = id + i;
    if (after >= st.at && !Save.data.stories[key]) {
      Save.data.stories[key] = Date.now(); Save.save();
      setTimeout(() => { UI.toast(`New friend story with <b>${esc(CAST[id].short)}</b>: “${esc(st.title)}” 📸`, 'gold', '💖', 'Squad'); Sound.play('unlock'); }, 1200);
      if (Object.keys(Save.data.stories).length >= 6) award('story');
    }
  });
  return after - before;
}

/* ---------- XP, rank, badges ---------- */
function rankOf(xp) { let r = RANKS[0], i = 0; RANKS.forEach((x, k) => { if (xp >= x[0]) { r = x; i = k; } }); return { name: r[1], icon: r[2], idx: i, next: RANKS[i + 1] ? RANKS[i + 1][0] : null, from: r[0] }; }
function addXP(n) {
  const before = rankOf(Save.data.xp).idx;
  Save.data.xp += n; Save.save();
  const now = rankOf(Save.data.xp);
  if (now.idx > before) setTimeout(() => { UI.toast(`${now.icon} Level up! You are now <b>${now.name}</b>.`, 'gold', '⬆️'); Sound.play('level'); }, 900);
}
function award(id) {
  if (Save.data.badges[id] || !BADGES[id]) return false;
  Save.data.badges[id] = Date.now(); Save.save();
  const b = BADGES[id];
  setTimeout(() => { UI.toast(`Badge unlocked: <b>${esc(b.name)}</b>`, 'gold', b.icon, 'Badges'); Sound.play('fanfare'); }, 700);
  return true;
}

/* ---------- global click handlers ---------- */
if (typeof document !== 'undefined' && document.addEventListener) {
  document.addEventListener('click', (e) => {
    Sound.init();
    const say = e.target.closest && e.target.closest('[data-say]');
    if (say) { e.stopPropagation(); const p = CAST[say.dataset.who]; Voice.say(say.dataset.say, { gender: say.dataset.g || (p ? p.g : 'f'), pitch: p ? p.pitch : 1 }); return; }
    const vw = e.target.closest && e.target.closest('[data-vw]');
    if (vw) { e.stopPropagation(); showWord(vw.dataset.vw, vw); return; }
    if (!(e.target.closest && e.target.closest('#vw-pop'))) { const p = $('#vw-pop'); if (p) p.classList.add('hidden'); }
    if (e.target.id === 'modal' && $('#modal')._closable) UI.close();
    if (e.target.closest && e.target.closest('button')) Sound.play('click');
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { if (!$('#modal').classList.contains('hidden') && $('#modal')._closable) UI.close(); $('#vw-pop').classList.add('hidden'); }
  });
}

function showWord(key, el) {
  const v = Rich.vocabFor(key); if (!v) return;
  const pop = $('#vw-pop');
  const isNew = !Save.data.words[key];
  if (isNew) {
    Save.data.words[key] = 1; Save.save();
    $$(`[data-vw="${CSS.escape(key)}"]`).forEach((x) => x.classList.add('seen'));
    if (Object.keys(Save.data.words).length >= 25) award('words');
  }
  pop.innerHTML = `<div class="vw-h"><b>${esc(key)}</b> ${UI.say(key)} ${isNew ? '<span class="vw-new">+ Word Bank</span>' : ''}</div>
    <div class="vw-d">${esc(v.d)}</div><div class="vw-id">🇮🇩 ${esc(v.id)}</div><div class="vw-ex">“${esc(v.ex)}”</div>`;
  pop.classList.remove('hidden');
  const ph = $('#phone').getBoundingClientRect(), r = el.getBoundingClientRect(), pw = Math.min(280, ph.width - 20);
  pop.style.width = pw + 'px';
  pop.style.left = clamp(r.left - ph.left + r.width / 2 - pw / 2, 10, ph.width - pw - 10) + 'px';
  const below = r.bottom - ph.top + 8, hh = pop.offsetHeight;
  pop.style.top = (below + hh > ph.height - 10 ? Math.max(10, r.top - ph.top - hh - 8) : below) + 'px';
  if (isNew) Sound.play('in');
}
