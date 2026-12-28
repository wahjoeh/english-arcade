'use strict';
/* ============================================================
   UI: screens, modal, toasts, vocab pop-ups, XP (followers),
       badges, banners, confetti, screen shake, the reusable
       "ask" ticket, tap-or-drag helper, coach bar
   ============================================================ */
let G = null; // the current order (level run)

const calm = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
/* screen-reader announcements */
function announce(text) {
  const live = $('#sr-live'); if (!live) return;
  live.textContent = '';
  setTimeout(() => { live.textContent = text; }, 30);
}
/* true while something covers the game, so timers must wait */
const gamePaused = () => document.hidden || !$('#modal').classList.contains('hidden');
function scrollToShow(el, block = 'nearest') {
  if (el && el.isConnected) el.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block });
}

const UI = {
  /* complaints about the last screen must not follow the player to the next one */
  clearToasts() { $$('#toasts .toast:not(.gold)').forEach((t) => t.remove()); },
  show(id) {
    UI.clearToasts();
    $$('.screen').forEach((s) => s.classList.toggle('active', s.id === 'screen-' + id));
    document.body.dataset.screen = id;
    window.scrollTo(0, 0);
  },
  /* close: has an ✕ button · sticky: a tap on the backdrop or Escape does not close it */
  modal(html, { cls = '', close = true, sticky = false, onClose = null } = {}) {
    const m = $('#modal'), card = $('.modal-card', m);
    if (!m.classList.contains('hidden') && m._onClose) { const f = m._onClose; m._onClose = null; f(); }
    if (m.classList.contains('hidden')) m._back = document.activeElement;
    UI.clearToasts();
    card.className = 'modal-card ' + cls;
    card.innerHTML = (close ? `<button class="m-x" aria-label="Close">${Art.ui('cross')}</button>` : '') + html;
    m.classList.remove('hidden');
    m._onClose = onClose; m._closable = close && !sticky;
    const x = $('.m-x', card); if (x) x.onclick = () => UI.close();
    card.scrollTop = 0;
    card.focus({ preventScroll: true });
    return card;
  },
  close() {
    const m = $('#modal'); if (m.classList.contains('hidden')) return;
    m.classList.add('hidden'); Voice.stop();
    const f = m._onClose; m._onClose = null; if (f) f();
    if (m._back && m._back.isConnected) m._back.focus({ preventScroll: true });
  },
  toast(html, type = '') {
    const box = $('#toasts');
    while (box.children.length >= 2) box.firstElementChild.remove();
    const t = document.createElement('div'); t.className = 'toast ' + type; t.innerHTML = html;
    box.appendChild(t);
    const life = clamp(1600 + t.textContent.length * 30, 2400, 4600);
    setTimeout(() => t.classList.add('out'), life); setTimeout(() => t.remove(), life + 450);
  },
  say(text, g = 'f') { return `<button class="say" data-say="${esc(Rich.plain(text))}" data-g="${g}" aria-label="Listen">${Art.ui('speak')}</button>`; },
  floatXP(n, x, y, label = 'pts') {
    const f = document.createElement('div'); f.className = 'float-xp'; f.setAttribute('aria-hidden', 'true'); f.textContent = (n > 0 ? '+' : '') + n + ' ' + label;
    if (n < 0) f.classList.add('neg');
    f.style.left = clamp((x == null ? window.innerWidth / 2 - 40 : x), 8, window.innerWidth - 110) + 'px'; f.style.top = (y == null ? window.innerHeight / 2 : y) + 'px';
    document.body.appendChild(f); setTimeout(() => f.remove(), 1300);
  },
  setTr(on) {
    Save.data.settings.tr = on; Save.save();
    document.body.classList.toggle('show-tr', on);
    $$('.tr-btn').forEach((b) => { b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
  },
  banner(kicker, title, sub = '', color = '#ff5a5f') {
    const old = $('.fx-banner'); if (old) old.remove();
    const b = document.createElement('div');
    b.className = 'fx-banner'; b.style.setProperty('--bc', color); b.setAttribute('aria-hidden', 'true');
    b.innerHTML = `<div class="fxb-card"><small>${esc(kicker)}</small><b>${esc(title)}</b>${sub ? `<span>${esc(sub)}</span>` : ''}</div>`;
    document.body.appendChild(b);
    Sound.play('station');
    setTimeout(() => b.remove(), 1500);
  },
  confetti(n = 90) {
    if (calm()) return;
    const box = document.createElement('div'); box.className = 'confetti'; box.setAttribute('aria-hidden', 'true');
    const cols = ['#ff5a5f', '#ffc93c', '#3ddc97', '#4cc9f0', '#9b5de5', '#f15bb5'];
    for (let i = 0; i < n; i++) {
      const p = document.createElement('i');
      p.style.background = pick(cols);
      if (i % 5 === 0) p.className = 'dot';
      p.style.left = Math.random() * 100 + '%';
      p.style.animationDelay = Math.random() * 0.6 + 's'; p.style.animationDuration = 1.8 + Math.random() * 1.6 + 's';
      p.style.setProperty('--r', (Math.random() * 720 - 360) + 'deg'); p.style.setProperty('--x', (Math.random() * 160 - 80) + 'px');
      box.appendChild(p);
    }
    document.body.appendChild(box); setTimeout(() => box.remove(), 4200);
  },
  shake(el = document.body, big = false) {
    if (calm()) return;
    el.classList.remove('scr-shake', 'scr-shake-big'); void el.offsetWidth;
    el.classList.add(big ? 'scr-shake-big' : 'scr-shake');
    setTimeout(() => el.classList.remove('scr-shake', 'scr-shake-big'), 600);
  },
  /* a little "wiggle" for one wrong element */
  nope(el) { if (!el) return; el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); setTimeout(() => el.classList.remove('shake'), 450); },
  mark(s) { return `<span class="fb-ic ${s === 2 ? 'ok' : s === 1 ? 'mid' : 'no'}">${s === 1 ? '½' : Art.ui(s === 2 ? 'check' : 'cross')}</span>`; },
  fb(s, text) {
    const cls = s === 2 ? 'fb good' : s === 1 ? 'fb part' : 'fb bad';
    const word = s === 2 ? 'Benar!' : s === 1 ? 'Hampir!' : 'Belum tepat.';
    return `<div class="${cls}">${UI.mark(s)}<div><b>${word}</b> ${esc(Rich.plain(text))}</div></div>`;
  },
};

/* ---------- the coach bar: what to do now, and the English rule behind it ---------- */
function coach(station, title, html, tr) {
  const S = STATIONS[station];
  return `<div class="coach">
    <div class="coach-ic">${Art.st(station)}</div>
    <div class="coach-t"><b>${esc(title)}</b><p>${esc(S.tip)}</p></div>
    <button class="coach-q" aria-expanded="false" aria-label="Penjelasan materi">${Art.ui('bulb')}<span>Info</span></button>
    <div class="coach-more hidden"><p>${html}</p>${tr ? `<p class="coach-tr">${esc(tr)}</p>` : ''}</div>
  </div>`;
}
document.addEventListener('click', (e) => {
  const q = e.target.closest('.coach-q'); if (!q) return;
  const more = q.parentElement.querySelector('.coach-more');
  const open = more.classList.toggle('hidden');
  q.setAttribute('aria-expanded', open ? 'false' : 'true');
});

/* ---------- reusable multiple-choice "ticket" ----------
   opts: [{ t | html, s: 0|1|2, why }] → resolves { s, opt } after Next */
function ask(root, { kicker = '', q, tr = '', opts, skill, max = 2, where = '', shuffleOpts = true, cls = '', after = null, nextLabel = 'Next', pre = '' }) {
  const myG = G;
  return new Promise((resolve) => {
    const list = shuffleOpts ? shuffle(opts) : opts.slice();
    const box = document.createElement('div');
    box.className = 'ask ticket pop-in ' + cls;
    box.innerHTML = `${kicker ? `<div class="ask-k">${esc(kicker)}</div>` : ''}${pre}<div class="ask-q">${Rich.html(q)}</div>${tr ? `<div class="tr">${esc(tr)}</div>` : ''}
      <div class="ask-opts">${list.map((o, i) => `<button class="opt" data-i="${i}"><span class="opt-l">${'ABCDE'[i]}</span><span class="opt-t">${o.html || Rich.html(o.t)}</span></button>`).join('')}</div>
      <div class="ask-fb"></div>`;
    root.appendChild(box);
    scrollToShow(box);
    /* keys 1–4 answer this question */
    const keys = (e) => {
      const k = +e.key;
      if (box.dataset.done || !box.isConnected) { document.removeEventListener('keydown', keys); return; }
      if (k >= 1 && k <= list.length && !gamePaused() && !e.repeat) $$('.opt', box)[k - 1].click();
    };
    document.addEventListener('keydown', keys, myG ? { signal: myG.signal } : undefined);
    $$('.opt', box).forEach((b) => b.onclick = () => {
      if (box.dataset.done || G !== myG) return;
      box.dataset.done = 1;
      const o = list[+b.dataset.i];
      const best = list.find((x) => x.s === 2);
      $$('.opt', box).forEach((x) => { x.disabled = true; const oo = list[+x.dataset.i]; if (oo.s === 2) { x.classList.add('right'); $('.opt-l', x).innerHTML = Art.ui('check'); } });
      b.classList.add(o.s === 2 ? 'right' : o.s === 1 ? 'part' : 'wrong', 'picked');
      if (o.s === 0) $('.opt-l', b).innerHTML = Art.ui('cross');
      const got = Math.round((o.s / 2) * max * 10) / 10;
      if (skill && G) G.add(skill, got, max);
      Sound.play(o.s === 2 ? 'good' : o.s === 1 ? 'ok' : 'bad');
      if (o.s === 2) { const r = b.getBoundingClientRect(); UI.floatXP(got, r.right - 90, r.top); if (G) G.hit(); }
      else { UI.nope(box); if (G) G.breakCombo(); }
      if (o.s < 2 && where && G && best) {
        G.miss(where, q, best.t || best.plain || '', o.why ? 'Kamu memilih “' + Rich.plain(o.t || o.plain || '') + '” — ' + o.why : '',
          { opts: list.filter((x) => x !== best).map((x) => x.t || x.plain || ''), why: best.why || o.why });
      }
      let html = UI.fb(o.s, o.why || '');
      if (o.s < 2 && best && best.why) html += `<div class="fb-best"><b>Best answer:</b> ${best.html || Rich.html(best.t)}<br><small>${esc(best.why)}</small></div>`;
      const fbBox = $('.ask-fb', box);
      fbBox.innerHTML = html + (after ? `<div class="ask-after">${after(o)}</div>` : '') + `<div class="row-btns center"><button class="btn primary nx">${esc(nextLabel)} ›</button></div>`;
      announce((o.s === 2 ? 'Benar. ' : 'Belum tepat. ') + (o.why || ''));
      const nx = $('.nx', fbBox);
      nx.onclick = () => { nx.parentElement.remove(); box.classList.add('answered'); resolve({ s: o.s, opt: o }); };
      nx.focus({ preventScroll: true });
      scrollToShow(fbBox);
    });
  });
}

/* ---------- tap-or-drag: items[data-pick] onto targets[data-drop] ----------
   onDrop(itemEl, targetEl) is called for a drag and for tap-then-tap.
   onTap(itemEl), if given, replaces the tap-to-select behaviour.
   Every listener is removed when `signal` aborts (the station ends). */
function tapDrag(root, { itemSel, targetSel, onDrop, onTap = null, onSelect = null, signal }) {
  let sel = null, drag = null, swallow = false;
  const clearSel = () => {
    if (sel) { sel.classList.remove('sel'); sel.setAttribute('aria-pressed', 'false'); }
    sel = null; $$(targetSel, root).forEach((t) => t.classList.remove('armed'));
    if (onSelect) onSelect(null);
  };
  const targetAt = (x, y) => { const el = document.elementFromPoint(x, y); return el ? el.closest(targetSel) : null; };
  const endDrag = () => {
    if (!drag) return;
    if (drag.ghost) drag.ghost.remove();
    drag.it.classList.remove('dragging'); drag = null;
    $$(targetSel, root).forEach((t) => t.classList.remove('hover'));
  };
  root.addEventListener('pointerdown', (e) => {
    const it = e.target.closest(itemSel);
    if (!it || it.disabled || it.classList.contains('used') || !root.contains(it) || e.button > 0) return;
    drag = { it, x: e.clientX, y: e.clientY, ghost: null, id: e.pointerId };
  }, { signal });
  window.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.ghost && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 10) {
      const g = drag.it.cloneNode(true); g.classList.add('drag-ghost'); g.classList.remove('sel'); g.setAttribute('aria-hidden', 'true');
      g.style.width = drag.it.getBoundingClientRect().width + 'px';
      document.body.appendChild(g); drag.ghost = g; drag.it.classList.add('dragging');
    }
    if (drag.ghost) {
      e.preventDefault();
      drag.ghost.style.left = e.clientX + 'px'; drag.ghost.style.top = e.clientY + 'px';
      $$(targetSel, root).forEach((t) => t.classList.remove('hover'));
      const t = targetAt(e.clientX, e.clientY); if (t && root.contains(t)) t.classList.add('hover');
    }
  }, { passive: false, signal });
  window.addEventListener('pointerup', (e) => {
    if (!drag || e.pointerId !== drag.id || !drag.ghost) { if (drag && e.pointerId === drag.id) drag = null; return; }
    const it = drag.it;
    endDrag();
    swallow = true; setTimeout(() => { swallow = false; }, 60);
    const t = targetAt(e.clientX, e.clientY);
    if (t && root.contains(t)) { clearSel(); onDrop(it, t); }
  }, { signal });
  window.addEventListener('pointercancel', endDrag, { signal });
  if (signal) signal.addEventListener('abort', endDrag);
  root.addEventListener('click', (e) => {
    if (swallow) return;
    const it = e.target.closest(itemSel);
    if (it && root.contains(it)) {
      if (it.disabled || it.classList.contains('used')) return;
      if (onTap) { onTap(it); return; }
      if (sel === it) { clearSel(); return; }
      clearSel(); sel = it; sel.classList.add('sel'); sel.setAttribute('aria-pressed', 'true'); Sound.play('pop');
      $$(targetSel, root).forEach((t) => t.classList.add('armed'));
      if (onSelect) onSelect(it);
      return;
    }
    const t = e.target.closest(targetSel);
    if (t && sel && root.contains(t)) { const s = sel; clearSel(); onDrop(s, t); }
  }, { signal });
  return { clear: clearSel, get selected() { return sel; } };
}

/* ---------- followers (XP), rank, badges ---------- */
function rankOf(xp) { let r = RANKS[0], i = 0; RANKS.forEach((x, k) => { if (xp >= x[0]) { r = x; i = k; } }); return { name: r[1], icon: r[2], idx: i, next: RANKS[i + 1] ? RANKS[i + 1][0] : null, from: r[0] }; }
function addXP(n) {
  const before = rankOf(Save.data.xp).idx;
  Save.data.xp += n; Save.save();
  const now = rankOf(Save.data.xp);
  if (now.idx > before) setTimeout(() => { UI.toast(`<span>Level up! Your channel is now <b>${now.name}</b>.</span>`, 'gold'); Sound.play('level'); }, 900);
}
function award(id) {
  if (Save.data.badges[id] || !BADGES[id]) return false;
  Save.data.badges[id] = Date.now(); Save.save();
  const b = BADGES[id];
  setTimeout(() => { UI.toast(`${Art.medal(id)}<span>Badge unlocked: <b>${esc(b.name)}</b></span>`, 'gold'); Sound.play('fanfare'); }, 600);
  return true;
}

/* ---------- global click handlers ---------- */
document.addEventListener('click', (e) => {
  Sound.init();
  const say = e.target.closest('[data-say]');
  if (say) { e.stopPropagation(); Voice.say(say.dataset.say, { gender: say.dataset.g || 'f' }); return; }
  const vw = e.target.closest('[data-vw]');
  if (vw && !vw.closest('.opt')) { e.stopPropagation(); showWord(vw.dataset.vw, vw); return; }
  if (!e.target.closest('#vw-pop')) $('#vw-pop').classList.add('hidden');
  if (e.target.id === 'modal' && $('#modal')._closable) UI.close();
  if (e.target.closest('button')) Sound.play('click');
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { if (!$('#modal').classList.contains('hidden') && $('#modal')._closable) UI.close(); $('#vw-pop').classList.add('hidden'); return; }
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('.vw')) { e.preventDefault(); e.target.click(); }
});
let popY = 0; // where the page was when the word card opened
window.addEventListener('scroll', () => { const p = $('#vw-pop'); if (p && !p.classList.contains('hidden') && Math.abs(window.scrollY - popY) > 60) p.classList.add('hidden'); }, { passive: true });
/* music and voices stop while the tab is in the background */
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { Music.stop(); Voice.stop(); }
  else if (Sound.ctx && Save.data.settings.music && Save.data.settings.sound) Music.start();
});

function showWord(key, el) {
  const v = Rich.vocabFor(key); if (!v) return;
  const pop = $('#vw-pop');
  const isNew = !Save.data.words[key];
  if (isNew) { Save.data.words[key] = 1; Save.save(); $$(`[data-vw="${CSS.escape(key)}"]`).forEach((x) => x.classList.add('seen')); if (Object.keys(Save.data.words).length >= 25) award('words'); }
  pop.innerHTML = `<div class="vw-h"><b>${esc(key)}</b> ${UI.say(key)} ${isNew ? '<span class="vw-new">+ Word Bank</span>' : ''}</div>
    <div class="vw-d">${esc(v.d)}</div><div class="vw-id">${esc(v.id)}</div><div class="vw-ex">“${esc(v.ex)}”</div>`;
  pop.classList.remove('hidden');
  popY = window.scrollY;
  const r = el.getBoundingClientRect(), pw = Math.min(300, window.innerWidth - 20);
  pop.style.width = pw + 'px';
  pop.style.left = clamp(r.left + r.width / 2 - pw / 2, 10, window.innerWidth - pw - 10) + 'px';
  const below = r.bottom + 8, ph = pop.offsetHeight;
  pop.style.top = (below + ph > window.innerHeight - 10 ? Math.max(10, r.top - ph - 8) : below) + 'px';
  if (isNew) Sound.play('pop');
}
