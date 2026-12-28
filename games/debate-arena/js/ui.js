'use strict';
/* ============================================================
   UI: screens, modal, toasts, vocabulary pop-ups, XP, badges,
       banner, confetti, the reusable question card, writing box,
       keyboard shortcuts
   ============================================================ */
let G = null; // the current match

const UI = {
  show(id) {
    $$('.screen').forEach((s) => s.classList.toggle('active', s.id === 'screen-' + id));
    document.body.dataset.screen = id;
    window.scrollTo(0, 0);
  },
  modal(html, { cls = '', close = true, onClose = null } = {}) {
    const m = $('#modal'), card = $('.modal-card', m);
    // a modal that replaces another one must still clean up the first
    const prev = m._onClose; m._onClose = null; if (prev && !m.classList.contains('hidden')) prev();
    if (m.classList.contains('hidden')) m._back = document.activeElement;
    card.className = 'modal-card ' + cls;
    card.innerHTML = (close ? `<button class="m-x" aria-label="Close">${ic('close')}</button>` : '') + html;
    m.classList.remove('hidden');
    document.body.classList.add('modal-open');
    m._onClose = onClose; m._closable = close;
    const x = $('.m-x', card); if (x) x.onclick = () => UI.close();
    card.scrollTop = 0;
    card.focus({ preventScroll: true });
    return card;
  },
  close() {
    const m = $('#modal'); if (m.classList.contains('hidden')) return;
    m.classList.add('hidden'); document.body.classList.remove('modal-open'); Voice.stop();
    const f = m._onClose; m._onClose = null; if (f) f();
    if (m._back && m._back.isConnected && m._back.focus) m._back.focus({ preventScroll: true });
  },
  get modalOpen() { return !$('#modal').classList.contains('hidden'); },
  toastQueue: [],
  toast(html, type = '') {
    this.toastQueue.push([html, type]); this.pumpToasts();
  },
  // at most two at a time, so they never cover the screen
  pumpToasts() {
    const box = $('#toasts');
    while (box.children.length < 2 && this.toastQueue.length) {
      const [html, type] = this.toastQueue.shift();
      const t = document.createElement('div'); t.className = 'toast ' + type; t.innerHTML = html;
      box.appendChild(t);
      setTimeout(() => t.classList.add('out'), 2400); setTimeout(() => { t.remove(); this.pumpToasts(); }, 2850);
    }
  },
  announce(text) { const r = $('#sr-live'); if (r) { r.textContent = ''; setTimeout(() => { r.textContent = text; }, 30); } },
  say(text, g = 'f') { return `<button class="say" data-say="${esc(Rich.plain(text))}" data-g="${g}" aria-label="Listen">${ic('sound')}</button>`; },
  floatXP(n, x, y, label = 'XP') {
    const f = document.createElement('div'); f.className = 'float-xp'; f.textContent = (n > 0 ? '+' : '') + n + ' ' + label;
    if (n <= 0) f.classList.add('neg');
    f.style.left = clamp(x == null ? window.innerWidth / 2 : x, 30, window.innerWidth - 80) + 'px';
    f.style.top = (y == null ? window.innerHeight / 2 : y) + 'px';
    document.body.appendChild(f); setTimeout(() => f.remove(), 1300);
  },
  setTr(on) {
    Save.data.settings.tr = on; Save.save();
    document.body.classList.toggle('show-tr', on);
    $$('.tr-btn').forEach((b) => { b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  },
  banner(kicker, title, goal = '', goalId = '', color = '#e63946', icon = 'mic') {
    const old = $('.fx-banner'); if (old) old.remove();
    const b = document.createElement('div');
    b.className = 'fx-banner'; b.style.setProperty('--bc', color);
    b.innerHTML = `<div class="fxb-card"><div class="fxb-ic">${ic(icon)}</div><small>${esc(kicker)}</small><b>${esc(title)}</b>${goal ? `<span>${esc(goal)}</span>` : ''}${goalId ? `<em>${esc(goalId)}</em>` : ''}</div>`;
    document.body.appendChild(b);
    Sound.play('stage');
    b.onclick = () => b.remove();
    setTimeout(() => b.remove(), 2100);
  },
  confetti(n = 90) {
    if (reducedMotion()) return;
    const box = document.createElement('div'); box.className = 'confetti';
    const cols = ['#e63946', '#ffb703', '#2a9df4', '#21b573', '#f1faee', '#9b5de5'];
    for (let i = 0; i < n; i++) {
      const p = document.createElement('i');
      p.style.left = Math.random() * 100 + '%'; p.style.background = pick(cols);
      p.style.animationDelay = Math.random() * 0.6 + 's'; p.style.animationDuration = 1.8 + Math.random() * 1.6 + 's';
      p.style.setProperty('--r', (Math.random() * 720 - 360) + 'deg'); p.style.setProperty('--x', (Math.random() * 160 - 80) + 'px');
      box.appendChild(p);
    }
    document.body.appendChild(box); setTimeout(() => box.remove(), 4200);
  },
  /* feedback strip: s = 2 right, 1 partly, 0 wrong. idText (Indonesian) is always shown when not fully right. */
  fb(s, text, idText = '') {
    const cls = s === 2 ? 'fb good' : s === 1 ? 'fb part' : 'fb bad';
    const icon = s === 2 ? ic('check') : s === 1 ? ic('half') : ic('cross');
    const word = s === 2 ? 'Correct!' : s === 1 ? 'Partly right.' : 'Not quite.';
    return `<div class="${cls}"><span class="fb-ic">${icon}</span><div><b>${word}</b> ${esc(Rich.plain(text))}${s < 2 && idText ? `<div class="fb-id" lang="id">${esc(idText)}</div>` : ''}</div></div>`;
  },
};

/* side helpers */
const SIDE = {
  pro: { name: 'PRO', long: 'PRO · Affirmative', icon: 'up', color: '#1f6fd1', verb: 'agree with' },
  con: { name: 'CONTRA', long: 'CONTRA · Opposition', icon: 'down', color: '#d62b3a', verb: 'disagree with' },
};
const other = (s) => (s === 'pro' ? 'con' : 'pro');

/* lower-case the first letter when a sentence is joined to a connective */
const KEEP_CAPS = new Set(['I', 'Dr.', 'Mr.', 'Mrs.', 'Ms.', 'SMA', 'AI', 'Indonesia', 'Indonesian', 'Cendana', 'Kota', 'Sukamaju', 'Bali', 'Jakarta', 'TikTok', 'Marine']);
function lowerFirst(s) {
  const first = String(s).split(' ')[0];
  if (KEEP_CAPS.has(first) || /\d/.test(first) || (first.length > 1 && first === first.toUpperCase())) return s;
  return s.charAt(0).toLowerCase() + s.slice(1);
}
/* evidence sentence lookup & citation */
function findEv(m, id) {
  for (const d of m.docs) for (const s of d.s) if (s.id === id) return Object.assign({ doc: d }, s);
  return null;
}
const unpost = (t) => Rich.plain(t).replace(/^@\S+:\s*/, '');
function cite(ev) {
  const t = Rich.plain(ev.t);
  if (ev.doc.kind === 'forum') return `One anonymous forum user wrote, “${unpost(t)}”`;
  return `According to ${ev.doc.kind === 'report' ? 'the ' : ''}${ev.doc.src}, ${lowerFirst(t)}`;
}

/* keep an element in view below the sticky HUD */
function reveal(el, block = 'nearest') { if (el && el.isConnected) el.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block }); }

/* ---------- reusable multiple-choice card ----------
   opts: [{ t (plain text) | html, s: 0|1|2, why, whyId }]
   resolves { s, opt } after the student presses Next   */
function ask(root, { kicker = '', icon = '', q, tr = '', opts, skill, max = 2, where = '', shuffleOpts = true, cls = '', after = null, nextLabel = 'Next', memo = '' }) {
  return new Promise((resolve) => {
    const list = shuffleOpts ? shuffle(opts) : opts.slice();
    const myG = G;
    const box = document.createElement('div');
    box.className = 'ask card pop-in ' + cls;
    box.innerHTML = `${kicker ? `<div class="ask-k">${icon ? ic(icon) : ''}${kicker}</div>` : ''}<div class="ask-q">${Rich.html(q)}</div>${tr ? `<div class="tr" lang="id">${esc(tr)}</div>` : ''}
      <div class="ask-opts">${list.map((o, i) => `<button class="opt" data-i="${i}"><span class="opt-l">${'ABCDE'[i]}</span><span class="opt-t">${o.html || Rich.html(o.t)}</span></button>`).join('')}</div>
      <div class="ask-fb"></div>`;
    root.appendChild(box);
    reveal(box);
    $$('.opt', box).forEach((b) => b.onclick = (e) => {
      if (e.target.closest('[data-vw]') || box.dataset.done) return;
      box.dataset.done = 1;
      const o = list[+b.dataset.i];
      const best = list.find((x) => x.s === 2);
      markOptions($$('.opt', box), list, +b.dataset.i);
      const got = Math.round((o.s / 2) * max * 10) / 10;
      if (skill && G === myG && G) G.add(skill, got, max);
      Sound.play(o.s === 2 ? 'good' : o.s === 1 ? 'ok' : 'bad');
      if (o.s === 2) { const r = b.getBoundingClientRect(); UI.floatXP(got, r.right - 40, r.top, 'pts'); }
      if (G) G.streak = o.s === 2 ? (G.streak || 0) + 1 : 0;
      if (o.s < 2 && where && G) {
        G.miss(where, q, best ? (best.t || best.html) : '', (o.why ? 'You chose: “' + unpost(o.t || '') + '” — ' + o.why : ''), o.whyId);
        if (o.t) Mistakes.add(memo || q, list);
      }
      let html = UI.fb(o.s, o.why || '', o.whyId);
      if (G && G.streak >= 3 && o.s === 2) html += `<div class="streak">${ic('flame')} ${G.streak} in a row!</div>`;
      if (o.s < 2 && best && best.why) html += `<div class="fb-best"><b>Best answer:</b> ${best.html || Rich.html(best.t)}<br><small>${esc(best.why)}</small></div>`;
      const fbBox = $('.ask-fb', box);
      fbBox.innerHTML = html + (after ? `<div class="ask-after">${after(o)}</div>` : '') + `<div class="row-btns end"><button class="btn primary nx">${nextLabel} ${ic('next')}</button></div>`;
      UI.announce((o.s === 2 ? 'Correct. ' : 'Not quite. ') + (o.why || ''));
      $('.nx', fbBox).onclick = () => { $('.nx', fbBox).parentNode.remove(); box.classList.add('answered'); resolve({ s: o.s, opt: o }); };
      $('.nx', fbBox).focus({ preventScroll: true }); // Enter continues
      reveal(fbBox);
    });
    box.setAttribute('role', 'group');
  });
}
/* show which option is right/wrong with colour AND an icon */
function markOptions(buttons, list, picked) {
  buttons.forEach((x) => {
    const i = +x.dataset.i, o = list[i];
    x.disabled = true;
    const cls = o.s === 2 ? 'right' : i === picked ? (o.s === 1 ? 'part' : 'wrong') : '';
    if (cls) { x.classList.add(cls); $('.opt-l', x).innerHTML = ic(cls === 'right' ? 'check' : cls === 'part' ? 'half' : 'cross'); }
    if (i === picked) x.classList.add('picked');
    x.setAttribute('aria-label', (cls === 'right' ? 'Correct answer: ' : i === picked ? 'Your answer: ' : '') + x.textContent.slice(1));
  });
}

/* ---------- writing box with live checklist ---------- */
function writeBox(root, { kicker, q, tr, starters = [], kind, model, thesisText = '', skill = 'writing', max = 4, where }) {
  return new Promise((resolve) => {
    const myG = G;
    const box = document.createElement('div');
    box.className = 'ask card pop-in write';
    box.innerHTML = `<div class="ask-k">${ic('pencil')}${kicker}</div><div class="ask-q">${Rich.html(q)}</div>${tr ? `<div class="tr" lang="id">${esc(tr)}</div>` : ''}
      <div class="starters"><small>Sentence starters:</small> ${starters.map((s) => `<button class="chip st">${esc(s)}</button>`).join('')}</div>
      <textarea rows="4" maxlength="420" spellcheck="true" autocapitalize="sentences" placeholder="Type your sentence in English…" aria-label="Your sentence"></textarea>
      <div class="wb-tools"><span class="wc">0 words</span><button class="btn sm ghost ex">${ic('help')} Show a model</button></div>
      <div class="row-btns write-btns"><button class="btn primary chk">${ic('check')} Check my writing</button><button class="btn good use hidden">Use my sentence</button><button class="btn ghost skip">Skip (0 pts)</button></div>
      <div class="model hidden"><b>Model</b> (read it, then use your own words): ${highlightPersuasion(model)}</div>
      <ul class="checks" aria-live="polite"></ul>`;
    root.appendChild(box);
    reveal(box);
    const ta = $('textarea', box);
    let last = null, used = false, sawModel = false;
    const wc = () => { $('.wc', box).textContent = words(ta.value).length + ' words'; };
    ta.addEventListener('input', () => { wc(); $('.use', box).classList.add('hidden'); });
    // on phones, pull the box to the top so the keyboard does not cover it
    ta.addEventListener('focus', () => { document.body.classList.add('typing'); if (window.matchMedia('(pointer: coarse)').matches) setTimeout(() => reveal(ta, 'start'), 300); });
    ta.addEventListener('blur', () => setTimeout(() => { if (document.activeElement !== ta) document.body.classList.remove('typing'); }, 200));
    $$('.st', box).forEach((b) => b.onclick = () => { const v = ta.value.trim(); ta.value = (v ? v + ' ' : '') + b.textContent + ' '; ta.focus(); wc(); $('.use', box).classList.add('hidden'); });
    $('.ex', box).onclick = () => { $('.model', box).classList.toggle('hidden'); sawModel = true; reveal($('.model', box)); };
    $('.chk', box).onclick = () => {
      const t = ta.value.trim();
      if (words(t).length < 3 || !G) { ta.classList.add('shake'); setTimeout(() => ta.classList.remove('shake'), 500); $('.checks', box).innerHTML = '<li class="no">Tulis minimal beberapa kata dulu, ya.</li>'; return; }
      ta.blur(); document.body.classList.remove('typing');
      last = checkWriting(t, kind, G.m, thesisText, model);
      const feats = persuasionScan(t).filter((f) => f.cat !== 'conn' && f.cat !== 'rq');
      $('.checks', box).innerHTML = last.checks.map((c) => `<li class="${c.ok ? 'ok' : 'no'}">${ic(c.ok ? 'check' : 'warn')}<div>${esc(c.label)}${c.ok ? '' : `<small lang="id">${esc(c.tip)}</small>`}</div></li>`).join('')
        + `<li class="pv">${highlightPersuasion(t)}</li>`
        + (feats.length ? `<li class="feats">Persuasive language found: ${[...new Set(feats.map((f) => f.w))].map(esc).join(' · ')}</li>` : '');
      const good = last.passed >= last.total - 1;
      Sound.play(good ? 'good' : 'ok');
      $('.use', box).classList.remove('hidden');
      $('.use', box).textContent = good ? 'Use my sentence' : `Use it anyway (${last.passed}/${last.total})`;
      reveal($('.checks', box));
    };
    const finish = (text) => {
      if (used) return; used = true;
      document.body.classList.remove('typing');
      $$('button, textarea', box).forEach((b) => b.disabled = true);
      box.classList.add('answered');
      resolve(text);
    };
    $('.use', box).onclick = () => {
      if (used || !G || G !== myG) return;
      const pts = Math.round((last.passed / last.total) * max * (copied(ta.value, model) ? 0.25 : sawModel ? 0.75 : 1) * 10) / 10;
      G.add(skill, pts, max);
      G.own[kind] = { text: ta.value.trim(), passed: last.passed, total: last.total };
      if (last.passed < last.total) G.miss(where, q, model, 'Your sentence missed: ' + last.checks.filter((c) => !c.ok).map((c) => c.label).join('; '));
      UI.floatXP(pts, null, null, 'pts');
      finish(ta.value.trim());
    };
    $('.skip', box).onclick = () => { if (used || !G || G !== myG) return; G.add(skill, 0, max); G.miss(where, q, model, 'You skipped the writing task.'); finish(null); };
  });
}

/* ---------- XP, rank, badges ---------- */
function rankOf(xp) { let r = RANKS[0], i = 0; RANKS.forEach((x, k) => { if (xp >= x[0]) { r = x; i = k; } }); return { name: r[1], icon: r[2], idx: i, next: RANKS[i + 1] ? RANKS[i + 1][0] : null, from: r[0] }; }
/* quiet = the caller shows the news itself (verdict screen). Returns the new rank, if promoted. */
function addXP(n, quiet = false) {
  const before = rankOf(Save.data.xp).idx;
  Save.data.xp += n; Save.save();
  const now = rankOf(Save.data.xp);
  if (now.idx <= before) return null;
  if (!quiet) setTimeout(() => { UI.toast(`${ic(now.icon)} Promotion! You are now <b>${now.name}</b>.`, 'gold'); Sound.play('level'); }, 900);
  return now;
}
function award(id, quiet = false) {
  if (Save.data.badges[id] || !BADGES[id]) return false;
  Save.data.badges[id] = Date.now(); Save.save();
  const b = BADGES[id];
  if (!quiet) setTimeout(() => { UI.toast(`${medalArt(b.icon)} <span>Badge unlocked: <b>${b.name}</b></span>`, 'gold badge'); Sound.play('fanfare'); }, 600);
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

/* keyboard: 1–5 / A–E answer, Enter continues, Esc closes, Tab stays in the modal */
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { if (UI.modalOpen && $('#modal')._closable) UI.close(); $('#vw-pop').classList.add('hidden'); return; }
  const el = document.activeElement;
  if ((e.key === 'Enter' || e.key === ' ') && el && el.matches && el.matches('[data-vw], .sent')) { e.preventDefault(); el.click(); return; }
  if (e.key === 'Tab' && UI.modalOpen) {
    const f = $$('.modal-card button:not([disabled]), .modal-card input, .modal-card textarea').filter((x) => x.offsetParent);
    if (!f.length) return;
    const i = f.indexOf(el);
    if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    return;
  }
  if (e.ctrlKey || e.metaKey || e.altKey || (el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;
  const scope = UI.modalOpen ? $('#modal') : $('#screen-play.active');
  if (!scope || $('.rush', scope)) return;
  const groups = $$('.ask-opts, .tp-opts', scope).filter((g) => $('.opt:not([disabled])', g));
  const g = groups[groups.length - 1];
  if (g) {
    const k = e.key.toLowerCase();
    let i = '12345'.indexOf(k); if (i < 0) i = 'abcde'.indexOf(k);
    const b = i >= 0 ? $$('.opt', g)[i] : null;
    if (b && !b.disabled) { e.preventDefault(); b.click(); }
  } else if (e.key === 'Enter' && !(el && el.tagName === 'BUTTON' && el.offsetParent)) {
    const nx = $$('.nx', scope).filter((x) => x.offsetParent).pop();
    if (nx) { e.preventDefault(); nx.click(); }
  }
});

function showWord(key, el) {
  const v = Rich.vocabFor(key); if (!v) return;
  const pop = $('#vw-pop');
  const isNew = !Save.data.words[key];
  if (isNew) { Save.data.words[key] = 1; Save.save(); $$(`[data-vw="${CSS.escape(key)}"]`).forEach((x) => x.classList.add('seen')); if (Object.keys(Save.data.words).length >= 25) award('words'); }
  pop.innerHTML = `<div class="vw-h"><b>${esc(key)}</b> ${UI.say(key)} ${isNew ? '<span class="vw-new">+ Word Bank</span>' : ''}</div>
    <div class="vw-d">${esc(v.d)}</div><div class="vw-id" lang="id">${esc(v.id)}</div><div class="vw-ex">“${esc(v.ex)}”</div>`;
  pop.classList.remove('hidden');
  const r = el.getBoundingClientRect(), pw = Math.min(300, window.innerWidth - 20);
  pop.style.width = pw + 'px';
  pop.style.left = clamp(r.left + r.width / 2 - pw / 2, 10, window.innerWidth - pw - 10) + 'px';
  const below = r.bottom + 8, ph = pop.offsetHeight;
  pop.style.top = (below + ph > window.innerHeight - 10 ? Math.max(10, r.top - ph - 8) : below) + 'px';
  if (isNew) Sound.play('pop');
}
window.addEventListener('scroll', () => { const p = $('#vw-pop'); if (p && !p.classList.contains('hidden')) p.classList.add('hidden'); }, { passive: true });
