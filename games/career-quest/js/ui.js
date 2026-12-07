'use strict';
/* ============================================================
   UI: screens, modal, toasts, vocabulary pop-ups, XP, badges,
       phase banner, confetti
   ============================================================ */
let G = null; // the current job run

const UI = {
  show(id) {
    $$('.screen').forEach((s) => s.classList.toggle('active', s.id === 'screen-' + id));
    window.scrollTo(0, 0);
  },
  modal(html, { cls = '', close = true, onClose = null } = {}) {
    const m = $('#modal'), card = $('.modal-card', m);
    card.className = 'modal-card ' + cls;
    card.innerHTML = (close ? '<button class="m-x" title="Close">✕</button>' : '') + html;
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
  toast(html, type = '') {
    const t = document.createElement('div'); t.className = 'toast ' + type; t.innerHTML = html;
    $('#toasts').appendChild(t);
    setTimeout(() => t.classList.add('out'), 2600); setTimeout(() => t.remove(), 3100);
  },
  en(text, tr, cls = '') {
    return `<div class="en ${cls}">${Rich.html(text)}</div>` + (tr ? `<div class="tr">${esc(tr)}</div>` : '');
  },
  say(text, g = 'f') { return `<button class="say" data-say="${esc(Rich.plain(text))}" data-g="${g}" title="Listen">🔊</button>`; },
  floatXP(n, x, y, label = 'XP') {
    const f = document.createElement('div'); f.className = 'float-xp'; f.textContent = '+' + n + ' ' + label;
    f.style.left = (x == null ? window.innerWidth / 2 : x) + 'px'; f.style.top = (y == null ? window.innerHeight / 2 : y) + 'px';
    document.body.appendChild(f); setTimeout(() => f.remove(), 1300);
  },
  setTr(on) {
    Save.data.settings.tr = on; Save.save();
    document.body.classList.toggle('show-tr', on);
    $$('.tr-btn').forEach((b) => b.classList.toggle('on', on));
  },
  /* big title card between stages (does not block clicks) */
  banner(kicker, title, sub = '', color = '#2f6fed') {
    const old = $('.fx-banner'); if (old) old.remove();
    const b = document.createElement('div');
    b.className = 'fx-banner'; b.style.setProperty('--bc', color);
    b.innerHTML = `<div class="fxb-card"><small>${esc(kicker)}</small><b>${esc(title)}</b>${sub ? `<span>${esc(sub)}</span>` : ''}</div>`;
    document.body.appendChild(b);
    Sound.play('stage');
    setTimeout(() => b.remove(), 2100);
  },
  confetti(n = 80) {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const box = document.createElement('div'); box.className = 'confetti';
    const cols = ['#2f6fed', '#ffb703', '#21b573', '#ef476f', '#7b3fd0', '#06d6a0'];
    for (let i = 0; i < n; i++) {
      const p = document.createElement('i');
      p.style.left = Math.random() * 100 + '%'; p.style.background = pick(cols);
      p.style.animationDelay = Math.random() * 0.6 + 's'; p.style.animationDuration = 1.8 + Math.random() * 1.6 + 's';
      p.style.setProperty('--r', (Math.random() * 720 - 360) + 'deg'); p.style.setProperty('--x', (Math.random() * 160 - 80) + 'px');
      box.appendChild(p);
    }
    document.body.appendChild(box); setTimeout(() => box.remove(), 4200);
  },
  /* feedback line under a question */
  fb(ok, text, partial = false) {
    const cls = ok ? (partial ? 'fb part' : 'fb good') : 'fb bad';
    const icon = ok ? (partial ? '🟡' : '✅') : '❌';
    return `<div class="${cls}"><span>${icon}</span><div>${text}</div></div>`;
  },
};

/* ---------- XP, rank, badges ---------- */
function rankOf(xp) { let r = RANKS[0], i = 0; RANKS.forEach((x, k) => { if (xp >= x[0]) { r = x; i = k; } }); return { name: r[1], icon: r[2], idx: i, next: RANKS[i + 1] ? RANKS[i + 1][0] : null, from: r[0] }; }
function addXP(n) {
  const before = rankOf(Save.data.xp).idx;
  Save.data.xp += n; Save.save();
  const now = rankOf(Save.data.xp);
  if (now.idx > before) setTimeout(() => { UI.toast(`${now.icon} Promotion! You are now <b>${now.name}</b>.`, 'gold'); Sound.play('level'); }, 900);
}
function award(id) {
  if (Save.data.badges[id] || !BADGES[id]) return false;
  Save.data.badges[id] = Date.now(); Save.save();
  const b = BADGES[id];
  setTimeout(() => { UI.toast(`<span class="tb-ic">${b.icon}</span> Badge unlocked: <b>${b.name}</b>`, 'gold'); Sound.play('fanfare'); }, 600);
  return true;
}

/* ---------- global click handlers ---------- */
document.addEventListener('click', (e) => {
  Sound.init();
  const say = e.target.closest('[data-say]');
  if (say) { e.stopPropagation(); Voice.say(say.dataset.say, { gender: say.dataset.g || 'f' }); return; }
  const vw = e.target.closest('[data-vw]');
  if (vw) { e.stopPropagation(); showWord(vw.dataset.vw, vw); return; }
  if (!e.target.closest('#vw-pop')) $('#vw-pop').classList.add('hidden');
  if (e.target.id === 'modal' && $('#modal')._closable) UI.close();
  if (e.target.closest('button')) Sound.play('click');
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (!$('#modal').classList.contains('hidden') && $('#modal')._closable) UI.close(); $('#vw-pop').classList.add('hidden'); } });

function showWord(key, el) {
  const v = Rich.vocabFor(key); if (!v) return;
  const pop = $('#vw-pop');
  const isNew = !Save.data.words[key];
  if (isNew) { Save.data.words[key] = 1; Save.save(); $$(`[data-vw="${CSS.escape(key)}"]`).forEach((x) => x.classList.add('seen')); if (Object.keys(Save.data.words).length >= 25) award('words'); }
  pop.innerHTML = `<div class="vw-h"><b>${esc(key)}</b> ${UI.say(key)} ${isNew ? '<span class="vw-new">+ Word Bank</span>' : ''}</div>
    <div class="vw-d">${esc(v.d)}</div><div class="vw-id">🇮🇩 ${esc(v.id)}</div><div class="vw-ex">“${esc(v.ex)}”</div>`;
  pop.classList.remove('hidden');
  const r = el.getBoundingClientRect(), pw = Math.min(300, window.innerWidth - 20);
  pop.style.width = pw + 'px';
  pop.style.left = clamp(r.left + r.width / 2 - pw / 2, 10, window.innerWidth - pw - 10) + 'px';
  const below = r.bottom + 8, ph = pop.offsetHeight;
  pop.style.top = (below + ph > window.innerHeight - 10 ? Math.max(10, r.top - ph - 8) : below) + 'px';
  if (isNew) Sound.play('pop');
}
