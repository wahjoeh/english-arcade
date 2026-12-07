'use strict';
/* ============================================================
   UI: screens, modal, toasts, vocab pop-ups, XP (followers),
       badges, banners, confetti, screen shake, the reusable
       "ask" ticket, tap-or-drag helper
   ============================================================ */
let G = null; // the current order (level run)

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
    setTimeout(() => t.classList.add('out'), 3200); setTimeout(() => t.remove(), 3700);
  },
  say(text, g = 'f') { return `<button class="say" data-say="${esc(Rich.plain(text))}" data-g="${g}" title="Listen">🔊</button>`; },
  floatXP(n, x, y, label = 'pts') {
    const f = document.createElement('div'); f.className = 'float-xp'; f.textContent = (n > 0 ? '+' : '') + n + ' ' + label;
    if (n < 0) f.classList.add('neg');
    f.style.left = (x == null ? window.innerWidth / 2 : x) + 'px'; f.style.top = (y == null ? window.innerHeight / 2 : y) + 'px';
    document.body.appendChild(f); setTimeout(() => f.remove(), 1300);
  },
  floatAt(el, text, cls = '') {
    const r = el.getBoundingClientRect();
    const f = document.createElement('div'); f.className = 'float-xp ' + cls; f.textContent = text;
    f.style.left = (r.left + r.width / 2 - 20) + 'px'; f.style.top = r.top + 'px';
    document.body.appendChild(f); setTimeout(() => f.remove(), 1300);
  },
  setTr(on) {
    Save.data.settings.tr = on; Save.save();
    document.body.classList.toggle('show-tr', on);
    $$('.tr-btn').forEach((b) => b.classList.toggle('on', on));
  },
  banner(kicker, title, sub = '', color = '#ff5a5f') {
    const old = $('.fx-banner'); if (old) old.remove();
    const b = document.createElement('div');
    b.className = 'fx-banner'; b.style.setProperty('--bc', color);
    b.innerHTML = `<div class="fxb-card"><small>${esc(kicker)}</small><b>${esc(title)}</b>${sub ? `<span>${esc(sub)}</span>` : ''}</div>`;
    document.body.appendChild(b);
    Sound.play('station');
    setTimeout(() => b.remove(), 2000);
  },
  confetti(n = 90) {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const box = document.createElement('div'); box.className = 'confetti';
    const items = ['🍅', '🧅', '🌶️', '🍌', '🧋', '⭐', '❤️'];
    const cols = ['#ff5a5f', '#ffc93c', '#3ddc97', '#4cc9f0', '#9b5de5', '#f15bb5'];
    for (let i = 0; i < n; i++) {
      const p = document.createElement('i');
      if (i % 6 === 0) { p.textContent = pick(items); p.className = 'emo'; } else p.style.background = pick(cols);
      p.style.left = Math.random() * 100 + '%';
      p.style.animationDelay = Math.random() * 0.6 + 's'; p.style.animationDuration = 1.8 + Math.random() * 1.6 + 's';
      p.style.setProperty('--r', (Math.random() * 720 - 360) + 'deg'); p.style.setProperty('--x', (Math.random() * 160 - 80) + 'px');
      box.appendChild(p);
    }
    document.body.appendChild(box); setTimeout(() => box.remove(), 4200);
  },
  shake(el = document.body, big = false) {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    el.classList.remove('scr-shake', 'scr-shake-big'); void el.offsetWidth;
    el.classList.add(big ? 'scr-shake-big' : 'scr-shake');
    setTimeout(() => el.classList.remove('scr-shake', 'scr-shake-big'), 600);
  },
  fb(s, text) {
    const cls = s === 2 ? 'fb good' : s === 1 ? 'fb part' : 'fb bad';
    const icon = s === 2 ? '✅' : s === 1 ? '🟡' : '❌';
    return `<div class="${cls}"><span>${icon}</span><div>${esc(Rich.plain(text))}</div></div>`;
  },
};

/* ---------- reusable multiple-choice "ticket" ----------
   opts: [{ t | html, s: 0|1|2, why }] → resolves { s, opt } after Next */
function ask(root, { kicker = '', q, tr = '', opts, skill, max = 2, where = '', shuffleOpts = true, cls = '', after = null, nextLabel = 'Next ›', pre = '' }) {
  return new Promise((resolve) => {
    const list = shuffleOpts ? shuffle(opts) : opts.slice();
    const box = document.createElement('div');
    box.className = 'ask ticket pop-in ' + cls;
    box.innerHTML = `${kicker ? `<div class="ask-k">${kicker}</div>` : ''}${pre}<div class="ask-q">${Rich.html(q)}</div>${tr ? `<div class="tr">${esc(tr)}</div>` : ''}
      <div class="ask-opts">${list.map((o, i) => `<button class="opt" data-i="${i}"><span class="opt-l">${'ABCDE'[i]}</span><span class="opt-t">${o.html || Rich.html(o.t)}</span></button>`).join('')}</div>
      <div class="ask-fb"></div>`;
    root.appendChild(box);
    box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    $$('.opt', box).forEach((b) => b.onclick = () => {
      if (box.dataset.done) return; box.dataset.done = 1;
      const o = list[+b.dataset.i];
      const best = list.find((x) => x.s === 2);
      $$('.opt', box).forEach((x) => { x.disabled = true; const oo = list[+x.dataset.i]; if (oo.s === 2) x.classList.add('right'); });
      b.classList.add(o.s === 2 ? 'right' : o.s === 1 ? 'part' : 'wrong', 'picked');
      const got = Math.round((o.s / 2) * max * 10) / 10;
      if (skill && G) G.add(skill, got, max);
      Sound.play(o.s === 2 ? 'good' : o.s === 1 ? 'ok' : 'bad');
      if (o.s === 2) { const r = b.getBoundingClientRect(); UI.floatXP(got, r.right - 40, r.top); if (G) G.hit(); }
      else { UI.shake(box); if (G) G.breakCombo(); }
      if (o.s < 2 && where && G) G.miss(where, q, best ? (best.t || best.plain || '') : '', (o.why ? 'Kamu memilih “' + Rich.plain(o.t || o.plain || '') + '” — ' + o.why : ''));
      let html = UI.fb(o.s, o.why || '');
      if (o.s < 2 && best && best.why) html += `<div class="fb-best"><b>Best answer:</b> ${best.html || Rich.html(best.t)}<br><small>${esc(best.why)}</small></div>`;
      const fbBox = $('.ask-fb', box);
      fbBox.innerHTML = html + (after ? `<div class="ask-after">${after(o)}</div>` : '') + `<div class="row-btns"><button class="btn primary nx">${nextLabel}</button></div>`;
      $('.nx', fbBox).onclick = () => { $('.nx', fbBox).remove(); box.classList.add('answered'); resolve({ s: o.s, opt: o }); };
      fbBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  });
}

/* ---------- tap-or-drag: items[data-pick] onto targets[data-drop] ----------
   onDrop(itemEl, targetEl) is called for both a drag and a tap-then-tap */
function tapDrag(root, { itemSel, targetSel, onDrop, keep = false }) {
  let sel = null, drag = null;
  const clearSel = () => { if (sel) sel.classList.remove('sel'); sel = null; $$(targetSel, root).forEach((t) => t.classList.remove('armed')); };
  const targetAt = (x, y) => { const el = document.elementFromPoint(x, y); return el ? el.closest(targetSel) : null; };
  root.addEventListener('pointerdown', (e) => {
    const it = e.target.closest(itemSel);
    if (!it || it.disabled || it.classList.contains('used') || !root.contains(it)) return;
    drag = { it, x: e.clientX, y: e.clientY, ghost: null, id: e.pointerId };
  });
  window.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.ghost && Math.hypot(dx, dy) > 10) {
      const g = drag.it.cloneNode(true); g.classList.add('drag-ghost'); g.classList.remove('sel');
      const r = drag.it.getBoundingClientRect(); g.style.width = r.width + 'px';
      document.body.appendChild(g); drag.ghost = g; drag.it.classList.add('dragging');
    }
    if (drag.ghost) {
      e.preventDefault();
      drag.ghost.style.left = e.clientX + 'px'; drag.ghost.style.top = e.clientY + 'px';
      $$(targetSel, root).forEach((t) => t.classList.remove('hover'));
      const t = targetAt(e.clientX, e.clientY); if (t && root.contains(t)) t.classList.add('hover');
    }
  }, { passive: false });
  window.addEventListener('pointerup', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag; drag = null;
    if (d.ghost) {
      d.ghost.remove(); d.it.classList.remove('dragging');
      $$(targetSel, root).forEach((t) => t.classList.remove('hover'));
      const t = targetAt(e.clientX, e.clientY);
      if (t && root.contains(t)) { clearSel(); onDrop(d.it, t); }
      return;
    }
    // a tap
    if (sel === d.it) { clearSel(); return; }
    clearSel(); sel = d.it; sel.classList.add('sel'); Sound.play('pop');
    $$(targetSel, root).forEach((t) => t.classList.add('armed'));
  });
  root.addEventListener('click', (e) => {
    const t = e.target.closest(targetSel);
    if (t && sel && root.contains(t) && !e.target.closest(itemSel)) { const s = sel; if (!keep) clearSel(); onDrop(s, t); }
  });
  return { clear: clearSel, get selected() { return sel; } };
}

/* ---------- followers (XP), rank, badges ---------- */
function rankOf(xp) { let r = RANKS[0], i = 0; RANKS.forEach((x, k) => { if (xp >= x[0]) { r = x; i = k; } }); return { name: r[1], icon: r[2], idx: i, next: RANKS[i + 1] ? RANKS[i + 1][0] : null, from: r[0] }; }
function addXP(n) {
  const before = rankOf(Save.data.xp).idx;
  Save.data.xp += n; Save.save();
  const now = rankOf(Save.data.xp);
  if (now.idx > before) setTimeout(() => { UI.toast(`${now.icon} Level up! Your channel is now <b>${now.name}</b>.`, 'gold'); Sound.play('level'); }, 900);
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
