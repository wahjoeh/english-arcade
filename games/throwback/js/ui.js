'use strict';
/* ============================================================
   UI: screens, modal, toasts, banners, confetti, polaroids,
       vocabulary pop-ups, XP / ranks / badges, the reusable
       multiple-choice card
   ============================================================ */
let G = null; // the current memory run
const icon = Art.icon;
const calm = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
const buzz = (p) => { if (Save.data.settings.sound && navigator.vibrate) { try { navigator.vibrate(p); } catch (e) { /* ignore */ } } };
/* scroll something into view, below the sticky bar */
const reveal = (el, block = 'nearest') => { if (el && el.isConnected) el.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block }); };

const UI = {
  show(id) {
    $$('.screen').forEach((s) => s.classList.toggle('active', s.id === 'screen-' + id));
    const s = $('#screen-' + id); if (s) s.scrollTop = 0;
  },
  get open() { return !$('#modal').classList.contains('hidden'); },
  modal(html, { cls = '', close = true, onClose = null, label = '' } = {}) {
    const m = $('#modal'), card = $('.modal-card', m);
    if (!this.open) m._back = document.activeElement;
    card.className = 'modal-card ' + cls;
    card.innerHTML = (close ? `<button class="m-x" aria-label="Close">${icon('x')}</button>` : '') + html;
    card.setAttribute('aria-label', label || ($('h2, h3', card) || {}).textContent || 'Dialog');
    m.classList.remove('hidden');
    m._onClose = onClose; m._closable = close;
    const x = $('.m-x', card); if (x) x.onclick = () => UI.close();
    card.scrollTop = 0; card.focus({ preventScroll: true });
    return card;
  },
  close() {
    const m = $('#modal'); if (m.classList.contains('hidden')) return;
    m.classList.add('hidden'); if (!G) Voice.stop();
    const f = m._onClose, back = m._back; m._onClose = null; m._back = null;
    if (back && back.isConnected && back.offsetParent) back.focus({ preventScroll: true });
    if (f) f();
  },
  /* a yes/no question inside the phone (no browser pop-ups) */
  confirm(title, text, yes, no = 'Batal') {
    return new Promise((res) => {
      let ans = false;
      const card = UI.modal(`<div class="center"><h3>${title}</h3><p>${text}</p><div class="row-btns center"><button class="btn ghost" id="cf-no">${no}</button><button class="btn primary" id="cf-yes">${yes}</button></div></div>`, { onClose: () => res(ans) });
      $('#cf-no', card).onclick = () => UI.close();
      $('#cf-yes', card).onclick = () => { ans = true; UI.close(); };
    });
  },
  toast(html, type = '') {
    const box = $('#toasts');
    while (box.children.length > 1) box.firstChild.remove();
    const t = document.createElement('div'); t.className = 'toast ' + type; t.innerHTML = html;
    box.appendChild(t);
    setTimeout(() => t.classList.add('out'), 2700); setTimeout(() => t.remove(), 3200);
  },
  en(text, tr, cls = '') {
    return `<div class="en ${cls}">${Rich.html(text)}</div>` + (tr ? `<div class="tr">${esc(tr)}</div>` : '');
  },
  say(text, g = 'f') { return `<button class="say" data-say="${esc(Rich.plain(text))}" data-g="${g}" aria-label="Listen: ${esc(Rich.plain(text).slice(0, 40))}">${icon('sound')}</button>`; },
  floatXP(n, x, y, label = 'pts') {
    const f = document.createElement('div'); f.className = 'float-xp'; f.textContent = (n > 0 ? '+' : '') + n + ' ' + label;
    if (n <= 0) f.classList.add('neg');
    f.style.left = clamp(x == null ? window.innerWidth / 2 : x, 10, window.innerWidth - 70) + 'px'; f.style.top = (y == null ? window.innerHeight / 2 : y) + 'px';
    document.body.appendChild(f); setTimeout(() => f.remove(), 1300);
  },
  setTr(on) {
    Save.data.settings.tr = on; Save.save();
    document.body.classList.toggle('show-tr', on);
    $$('.tr-btn').forEach((b) => { b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  },
  banner(kicker, title, sub = '', ic = '') {
    $$('.fx-banner').forEach((x) => x.remove());
    const b = document.createElement('div'); b.className = 'fx-banner';
    b.innerHTML = `<div class="fxb-card">${ic ? `<span class="fxb-ic">${icon(ic)}</span>` : ''}<small>${esc(kicker)}</small><b>${esc(title)}</b>${sub ? `<span>${esc(sub)}</span>` : ''}</div>`;
    $('#phone').appendChild(b);
    Sound.play('stage');
    setTimeout(() => b.remove(), 1500);
  },
  confetti(n = 70) {
    if (calm()) return;
    const box = document.createElement('div'); box.className = 'confetti';
    const cols = ['#ff3d8b', '#8b5cf6', '#22d3ee', '#a3e635', '#fbbf24', '#ffffff'];
    for (let i = 0; i < n; i++) {
      const p = document.createElement('i');
      p.style.left = Math.random() * 100 + '%'; p.style.background = pick(cols);
      p.style.animationDelay = Math.random() * 0.6 + 's'; p.style.animationDuration = 1.8 + Math.random() * 1.6 + 's';
      p.style.setProperty('--r', (Math.random() * 720 - 360) + 'deg'); p.style.setProperty('--x', (Math.random() * 160 - 80) + 'px');
      box.appendChild(p);
    }
    $('#phone').appendChild(box); setTimeout(() => box.remove(), 4200);
  },
  hearts(x, y, n = 6) {
    if (calm()) return;
    const cols = ['#ff3d8b', '#ff7ab8', '#a78bfa', '#22d3ee'];
    for (let i = 0; i < n; i++) {
      const h = document.createElement('div'); h.className = 'heart-fly'; h.innerHTML = icon('heart', 'solid'); h.style.color = pick(cols);
      h.style.left = (x + rand(40) - 20) + 'px'; h.style.top = y + 'px';
      h.style.setProperty('--x', (rand(120) - 60) + 'px'); h.style.animationDelay = i * 0.06 + 's';
      document.body.appendChild(h); setTimeout(() => h.remove(), 1600);
    }
  },
  shake(el) { if (!el) return; el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); setTimeout(() => el.classList.remove('shake'), 500); },
  fb(s, text) {
    const cls = s === 2 ? 'fb good' : s === 1 ? 'fb part' : 'fb bad';
    return `<div class="${cls}"><span class="fb-ic">${icon(s === 2 ? 'check' : s === 1 ? 'bulb' : 'x')}</span><div>${esc(Rich.plain(text))}</div></div>`;
  },
  next(root, label = 'Next stage') {
    return new Promise((resolve) => {
      const b = document.createElement('div'); b.className = 'row-btns center stage-end';
      b.innerHTML = `<button class="btn primary big">${label} ${icon('next')}</button>`;
      root.appendChild(b); reveal(b);
      const btn = $('button', b); btn.focus({ preventScroll: true });
      btn.onclick = () => { b.remove(); resolve(); };
    });
  },
};

/* ---------- photos ---------- */
const photoAlt = (e) => 'Photo: ' + Rich.plain(e.t || '').replace(/^[^,]*,\s*/, '').slice(0, 90);
function polaroid(e, m, i = 0, { cap = true, stamp = true, cls = '' } = {}) {
  return `<div class="pol ${cls}">
    <div class="pol-img">${Art.img(e.art, cap ? '' : photoAlt(e))}${stamp ? `<span class="pol-stamp">${esc(e.time || '')}</span>` : ''}</div>
    ${cap ? `<div class="pol-cap">${Rich.html(e.t)}</div>` : ''}</div>`;
}
/* a corrupted photo: the same picture, sliced and colour-shifted */
const glitchImg = (key) => `<span class="gl-img">${Art.img(key)}${Art.img(key, '', 's1')}${Art.img(key, '', 's2')}<i></i></span>`;
const starsHtml = (n, cls = '') => `<span class="stars ${cls}" role="img" aria-label="${n} of 3 stars">${[1, 2, 3].map((k) => `<i class="${k <= n ? 'on' : ''}">${icon('star', 'solid')}</i>`).join('')}</span>`;

/* ---------- reusable multiple-choice card ----------
   opts: [{ t (plain text) | html, s: 0|1|2, why }] — resolves { s, opt } after Next.
   ref = practice question id (saved when the answer is wrong) */
function ask(root, { kicker = '', q, tr = '', extra = '', opts, skill, max = 2, where = '', shuffleOpts = true, cls = '', after = null, nextLabel = 'Next', mult = 1, ref = '', onPick = null }) {
  return new Promise((resolve) => {
    const run = G;
    const list = shuffleOpts ? shuffle(opts) : opts.slice();
    const box = document.createElement('div');
    box.className = 'ask card pop-in ' + cls;
    box.innerHTML = `${kicker ? `<div class="ask-k"><span>${kicker}</span></div>` : ''}<div class="ask-q">${Rich.html(q)}</div>${tr ? `<div class="tr">${esc(tr)}</div>` : ''}${extra}
      <div class="ask-opts">${list.map((o, i) => `<button class="opt" data-i="${i}"><span class="opt-l">${'ABCDE'[i]}</span><span class="opt-t">${o.html || Rich.html(o.t)}</span></button>`).join('')}</div>
      <div class="ask-fb" aria-live="polite"></div>`;
    root.appendChild(box);
    reveal(box);
    $$('.opt', box).forEach((b) => b.onclick = () => {
      if (box.dataset.done) return; box.dataset.done = 1;
      const o = list[+b.dataset.i];
      const best = list.find((x) => x.s === 2);
      $$('.opt', box).forEach((x) => { x.disabled = true; if (list[+x.dataset.i].s === 2) { x.classList.add('right'); $('.opt-l', x).innerHTML = icon('check'); } });
      b.classList.add(o.s === 2 ? 'right' : o.s === 1 ? 'part' : 'wrong', 'picked');
      if (o.s < 2) $('.opt-l', b).innerHTML = icon('x');
      const got = Math.round((o.s / 2) * max * (typeof mult === 'function' ? mult() : mult) * 10) / 10;
      if (skill && run) run.add(skill, got, max);
      Sound.play(o.s === 2 ? 'good' : o.s === 1 ? 'ok' : 'bad');
      if (o.s === 2) { const r = b.getBoundingClientRect(); if (skill) UI.floatXP(got, r.right - 60, r.top); if (run) run.combo(true); } else { buzz(60); UI.shake(box); if (run) run.combo(false); }
      if (o.s < 2 && where && run) run.miss(where, q, best ? (best.t || '') : '', (o.why || ''), ref);
      if (onPick) onPick(o);
      const why = o.why || (o.s === 2 ? 'Correct!' : '');
      let html = UI.fb(o.s, why);
      if (o.s < 2 && best) html += `<div class="fb-best"><b>Best answer:</b> ${best.html || Rich.html(best.t)}${best.why && !why.includes(best.why) ? `<br><small>${esc(best.why)}</small>` : ''}</div>`;
      const fbBox = $('.ask-fb', box);
      fbBox.innerHTML = html + (after ? `<div class="ask-after">${after(o)}</div>` : '') + `<div class="row-btns"><button class="btn primary nx">${nextLabel} ${icon('next')}</button></div>`;
      const nx = $('.nx', fbBox); nx.focus({ preventScroll: true });
      nx.onclick = () => { nx.remove(); box.classList.add('answered'); resolve({ s: o.s, opt: o }); };
      reveal(fbBox);
    });
  });
}

/* ---------- XP, ranks, badges ---------- */
function rankOf(xp) { let r = RANKS[0], i = 0; RANKS.forEach((x, k) => { if (xp >= x[0]) { r = x; i = k; } }); return { name: r[1], icon: r[2], idx: i, next: RANKS[i + 1] ? RANKS[i + 1][0] : null, from: r[0] }; }
function addXP(n) {
  const before = rankOf(Save.data.xp).idx;
  Save.data.xp += n; Save.save();
  const now = rankOf(Save.data.xp);
  if (now.idx > before) setTimeout(() => { UI.toast(`<span class="tb-ic">${icon(now.icon)}</span><div><small>Level up!</small>You are now a <b>${now.name}</b>.</div>`, 'gold'); Sound.play('level'); }, 900);
}
function award(id) {
  if (Save.data.badges[id] || !BADGES[id]) return false;
  Save.data.badges[id] = Date.now(); Save.save();
  const b = BADGES[id];
  setTimeout(() => { UI.toast(`<span class="tb-ic">${icon(b.icon)}</span><div><small>Badge unlocked</small><b>${b.name}</b> · ${esc(b.d)}</div>`, 'gold'); Sound.play('fanfare'); }, 600);
  return true;
}
const followers = () => 120 + Save.data.xp * 3 + Object.values(Save.data.stars).filter(Boolean).length * 57;

/* ---------- global click + key handlers ---------- */
document.addEventListener('click', (e) => {
  Sound.init();
  const say = e.target.closest('[data-say]');
  if (say) { e.stopPropagation(); if (!Voice.say(say.dataset.say, { gender: say.dataset.g || 'f' })) UI.toast('Voices are off. Nyalakan di Settings.'); return; }
  const vw = e.target.closest('[data-vw]');
  if (vw && !vw.closest('.no-vw')) { e.stopPropagation(); showWord(vw.dataset.vw, vw); return; }
  if (!e.target.closest('#vw-pop')) $('#vw-pop').classList.add('hidden');
  if (e.target.id === 'modal' && $('#modal')._closable) UI.close();
  if (e.target.closest('button') && !e.target.closest('.bt-pad')) Sound.play('click');
});
document.addEventListener('keydown', (e) => {
  const typing = /^(INPUT|TEXTAREA|SELECT)$/.test((e.target || {}).tagName || '');
  if (e.key === 'Escape') { if (UI.open && $('#modal')._closable) UI.close(); $('#vw-pop').classList.add('hidden'); return; }
  if (e.key === 'Tab' && UI.open) { // keep the focus inside an open dialog
    const f = $$('button, input, textarea, [tabindex="0"]', $('.modal-card')).filter((x) => !x.disabled && x.offsetParent);
    if (!f.length) return;
    const a = document.activeElement, first = f[0], last = f[f.length - 1];
    if (e.shiftKey && (a === first || !$('.modal-card').contains(a) || a === $('.modal-card'))) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && a === last) { e.preventDefault(); first.focus(); }
    return;
  }
  if (typing || e.repeat || e.ctrlKey || e.metaKey || e.altKey || UI.open || $('#bt-field')) return;
  // quiz keys: A–E or 1–5 pick an option, arrows tag a card
  const scr = $('.screen.active'); if (!scr) return;
  const q = $$('.ask', scr).find((x) => !x.dataset.done);
  if (q) { const k = e.key.toLowerCase(), i = 'abcde'.indexOf(k) >= 0 && k.length === 1 ? 'abcde'.indexOf(k) : '12345'.indexOf(k); const b = i >= 0 && k.length === 1 ? $$('.opt', q)[i] : null; if (b) { e.preventDefault(); b.click(); } return; }
  const tag = { ArrowLeft: 'ori', ArrowDown: 'ev', ArrowRight: 'reo' }[e.key], tb = tag && $(`.deck:not(.answered) .tagbtn[data-k="${tag}"]`, scr);
  if (tb) { e.preventDefault(); tb.click(); }
});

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
    <div class="vw-d">${esc(v.d)}</div><div class="vw-id"><b>ID</b> ${esc(v.id)}</div><div class="vw-ex">“${esc(v.ex)}”</div>`;
  pop.classList.remove('hidden');
  const ph = $('#phone').getBoundingClientRect();
  const r = el.getBoundingClientRect(), pw = Math.min(290, ph.width - 20);
  pop.style.width = pw + 'px';
  pop.style.left = clamp(r.left - ph.left + r.width / 2 - pw / 2, 10, ph.width - pw - 10) + 'px';
  const below = r.bottom - ph.top + 8, h = pop.offsetHeight;
  pop.style.top = (below + h > ph.height - 10 ? Math.max(10, r.top - ph.top - h - 8) : below) + 'px';
  if (isNew) Sound.play('pop');
}
