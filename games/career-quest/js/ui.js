'use strict';
/* ============================================================
   UI: screens, modal, toasts, feedback, vocabulary pop-ups,
       XP, badges, confetti, keyboard and phone-keyboard help
   ============================================================ */
let G = null; // the current job run (see newRun in main.js)

const TOUCH = !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
const calm = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

/* scroll the nearest .scroll pane (never the whole page) so that el is visible */
function reveal(el, block = 'nearest') {
  const box = el && el.parentElement && el.parentElement.closest('.scroll');
  if (!box) return;
  const r = el.getBoundingClientRect(), bx = box.getBoundingClientRect();
  // the floating "bigger document" button covers the bottom of the document pane on phones
  const bar = box.classList.contains('pane-l') && box.parentElement.querySelector('.split-bar');
  const under = bar && bar.offsetParent ? 46 : 0;
  const b = { top: bx.top, bottom: bx.bottom - under, height: bx.height - under };
  let d = 0;
  if (block === 'center') d = r.top - b.top - Math.max(8, (b.height - r.height) / 2);
  else if (block === 'start') d = r.top - b.top - 8;
  else if (r.bottom > b.bottom - 8) d = Math.min(r.bottom - b.bottom + 12, r.top - b.top - 8);
  else if (r.top < b.top + 8) d = r.top - b.top - 8;
  if (Math.abs(d) > 1) box.scrollBy({ top: d, behavior: calm() ? 'auto' : 'smooth' });
}

const UI = {
  point: { x: null, y: null }, // where the player last tapped (for floating points)
  show(id) {
    $$('.screen').forEach((s) => s.classList.toggle('active', s.id === 'screen-' + id));
    document.body.dataset.screen = id;
    UI.hidePop();
    window.scrollTo(0, 0);
  },
  modal(html, { cls = '', close = true, onClose = null, label = '' } = {}) {
    const m = $('#modal'), card = $('.modal-card', m);
    if (!m.classList.contains('hidden') && m._onClose) { const f = m._onClose; m._onClose = null; f(); }
    if (m.classList.contains('hidden')) m._opener = document.activeElement;
    card.className = 'modal-card scroll ' + cls;
    card.innerHTML = (close ? `<button class="m-x" aria-label="Close">${icon('close')}</button>` : '') + html;
    m.classList.remove('hidden');
    m._onClose = onClose; m._closable = close;
    const x = $('.m-x', card); if (x) x.onclick = () => UI.close();
    const h = $('h2, h3', card);
    card.setAttribute('aria-label', label || (h ? h.textContent.trim() : 'Dialog'));
    card.scrollTop = 0;
    card.focus({ preventScroll: true });
    return card;
  },
  get modalOpen() { return !$('#modal').classList.contains('hidden'); },
  close() {
    const m = $('#modal'); if (m.classList.contains('hidden')) return;
    m.classList.add('hidden'); Voice.stop(); UI.hidePop();
    const f = m._onClose; m._onClose = null; if (f) f();
    const o = m._opener; if (o && o.isConnected && !TOUCH) o.focus({ preventScroll: true });
  },
  hidePop() { const p = $('#vw-pop'); if (p) p.classList.add('hidden'); },
  /* toasts queue up one at a time so they never cover the screen */
  queue: [], busy: false,
  toast(html, type = '') {
    this.queue.push([html, type]);
    if (!this.busy) this.pump();
  },
  pump() {
    const next = this.queue.shift();
    if (!next) { this.busy = false; return; }
    this.busy = true;
    const t = document.createElement('div'); t.className = 'toast ' + next[1]; t.innerHTML = next[0];
    $('#toasts').appendChild(t);
    const life = this.queue.length ? 1500 : 2400;
    setTimeout(() => t.classList.add('out'), life);
    setTimeout(() => { t.remove(); this.pump(); }, life + 300);
  },
  announce(text) { const s = $('#sr'); if (s) { s.textContent = ''; setTimeout(() => { s.textContent = text; }, 30); } },
  en(text, tr, cls = '') {
    return `<div class="en ${cls}">${Rich.html(text)}</div>` + (tr ? `<div class="tr" lang="id">${esc(tr)}</div>` : '');
  },
  say(text, g = 'f', cls = '') { return `<button class="say ${cls}" data-say="${esc(Rich.plain(text))}" data-g="${g}" aria-label="Listen">${icon('sound')}</button>`; },
  float(text, cls = '') {
    const f = document.createElement('div'); f.className = 'float-xp ' + cls; f.textContent = text; f.setAttribute('aria-hidden', 'true');
    const x = this.point.x == null ? window.innerWidth / 2 : this.point.x, y = this.point.y == null ? window.innerHeight / 2 : this.point.y;
    f.style.left = clamp(x, 30, window.innerWidth - 60) + 'px'; f.style.top = clamp(y - 24, 40, window.innerHeight - 40) + 'px';
    document.body.appendChild(f); setTimeout(() => f.remove(), 1100);
  },
  setTr(on) {
    Save.data.settings.tr = on; Save.save();
    document.body.classList.toggle('show-tr', on);
    $$('.tr-btn').forEach((b) => { b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
  },
  confetti(n = 70) {
    if (calm()) return;
    const box = document.createElement('div'); box.className = 'confetti'; box.setAttribute('aria-hidden', 'true');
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
  /* feedback under a question: state = 'good' | 'part' | 'bad' */
  fb(state, html, title) {
    const head = title || { good: 'Correct!', part: 'Almost.', bad: 'Not quite.' }[state];
    const ic = { good: 'check', part: 'alert', bad: 'close' }[state];
    return `<div class="fb ${state}"><span class="fb-ic">${icon(ic)}</span><div><b>${head}</b> <span>${html}</span></div></div>`;
  },
  /* the single "go on" button after a task; keyboard users get it focused */
  nextBtn(host, label, fn, cls = '') {
    const b = document.createElement('button');
    b.className = 'btn primary next ' + cls;
    b.innerHTML = `${label} ${icon('next')}`;
    let used = false;
    b.onclick = () => { if (used) return; used = true; b.disabled = true; fn(); };
    host.appendChild(b);
    if (!TOUCH) b.focus({ preventScroll: true });
    reveal(b);
    return b;
  },
};

/* ---------- XP, rank, badges ---------- */
function rankOf(xp) { let r = RANKS[0], i = 0; RANKS.forEach((x, k) => { if (xp >= x[0]) { r = x; i = k; } }); return { name: r[1], icon: r[2], idx: i, next: RANKS[i + 1] ? RANKS[i + 1][0] : null, from: r[0] }; }
function announceReward(html, sound) {
  if (G && G.quiet) { G.news.push(html); return; } // the report card lists them instead
  UI.toast(html, 'gold'); Sound.play(sound);
}
function addXP(n) {
  const before = rankOf(Save.data.xp).idx;
  Save.data.xp += n; Save.save();
  const now = rankOf(Save.data.xp);
  if (now.idx > before) announceReward(`${icon(now.icon)} <span>Promotion! You are now <b>${now.name}</b>.</span>`, 'level');
}
function award(id) {
  if (Save.data.badges[id] || !BADGES[id]) return false;
  Save.data.badges[id] = Date.now(); Save.save();
  const b = BADGES[id];
  announceReward(`${icon(b.icon)} <span>Badge unlocked: <b>${b.name}</b></span>`, 'fanfare');
  return true;
}

/* ---------- global input handlers ---------- */
document.addEventListener('pointerdown', (e) => { UI.point = { x: e.clientX, y: e.clientY }; }, true);
document.addEventListener('click', (e) => {
  Sound.init();
  const say = e.target.closest('[data-say]');
  if (say) { Voice.say(say.dataset.say, { gender: say.dataset.g || 'f' }); return; }
  const vw = e.target.closest('[data-vw]');
  if (vw) { showWord(vw.dataset.vw, vw); return; }
  if (!e.target.closest('#vw-pop')) UI.hidePop();
  if (e.target.id === 'modal' && $('#modal')._closable) UI.close();
  if (e.target.closest('button')) Sound.play('click');
});
document.addEventListener('keydown', (e) => {
  const m = $('#modal');
  if (e.key === 'Escape') {
    if (UI.modalOpen && m._closable) UI.close();
    UI.hidePop();
    return;
  }
  // Enter / Space work on the clickable words and ad lines
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('[data-vw], .ad-line')) { e.preventDefault(); e.target.click(); return; }
  // keep Tab inside an open dialog
  if (e.key === 'Tab' && UI.modalOpen) {
    const f = $$('button:not([disabled]), input, textarea, summary, [tabindex="0"]', m).filter((x) => x.offsetParent !== null);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1], at = document.activeElement;
    if (e.shiftKey && (at === first || !m.contains(at) || at === $('.modal-card', m))) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && (at === last || !m.contains(at))) { e.preventDefault(); first.focus(); }
    return;
  }
  // number keys pick an answer
  if (/^[1-9]$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey && !(e.target.matches && e.target.matches('input, textarea'))) {
    const host = UI.modalOpen ? $('.modal-card', m) : $('#screen-play.active #stage');
    if (!host) return;
    const list = $$('[data-key]', host).filter((b) => !b.disabled && b.offsetParent !== null);
    const b = list.find((x) => x.dataset.key === e.key);
    if (b) { e.preventDefault(); const r = b.getBoundingClientRect(); UI.point = { x: r.left + r.width / 2, y: r.top }; b.click(); }
  }
});

/* phone keyboard: the app follows the visible area, and the document pane
   steps aside while typing so the box and its button stay on screen */
let tallest = 0, tallestW = 0;
function fitViewport() {
  const vv = window.visualViewport;
  const h = Math.round(vv ? vv.height * vv.scale : window.innerHeight);
  if (window.innerWidth !== tallestW) { tallestW = window.innerWidth; tallest = 0; }
  tallest = Math.max(tallest, h);
  const typing = document.activeElement && document.activeElement.matches('textarea, input:not([type=checkbox])');
  document.documentElement.style.setProperty('--app-h', h + 'px');
  const kb = !!(typing && TOUCH && tallest - h > 120);
  document.body.classList.toggle('kb', kb);
  if (kb) setTimeout(() => { const a = document.activeElement; if (a && a.matches('textarea, input')) reveal(a, 'start'); }, 60);
}
if (window.visualViewport) window.visualViewport.addEventListener('resize', fitViewport);
window.addEventListener('resize', fitViewport);
document.addEventListener('focusin', () => setTimeout(fitViewport, 250));
document.addEventListener('focusout', () => setTimeout(fitViewport, 250));
fitViewport();

/* a locked phone or hidden tab: silence everything, resume music on return */
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { Music.stop(); Voice.stop(); Mic.abort(); } else if (Sound.ctx) { Sound.init(); Music.start(Music.mood); }
});

function showWord(key, el) {
  const v = Rich.vocabFor(key); if (!v) return;
  const pop = $('#vw-pop');
  const isNew = !Save.data.words[key];
  if (isNew) { Save.data.words[key] = 1; Save.save(); $$(`[data-vw="${CSS.escape(key)}"]`).forEach((x) => x.classList.add('seen')); if (Object.keys(Save.data.words).length >= 25) award('words'); }
  pop.innerHTML = `<div class="vw-h"><b>${esc(key)}</b> ${UI.say(key)} ${isNew ? '<span class="vw-new">+ Word Bank</span>' : ''}</div>
    <div class="vw-d">${esc(v.d)}</div><div class="vw-id" lang="id">ID: ${esc(v.id)}</div><div class="vw-ex">“${esc(v.ex)}”</div>`;
  pop.classList.remove('hidden');
  const r = el.getBoundingClientRect(), pw = Math.min(300, window.innerWidth - 20);
  pop.style.width = pw + 'px';
  pop.style.left = clamp(r.left + r.width / 2 - pw / 2, 10, window.innerWidth - pw - 10) + 'px';
  const below = r.bottom + 8, ph = pop.offsetHeight;
  pop.style.top = (below + ph > window.innerHeight - 10 ? Math.max(10, r.top - ph - 8) : below) + 'px';
  UI.announce(`${key}: ${v.d}`);
  if (isNew) Sound.play('pop');
}
