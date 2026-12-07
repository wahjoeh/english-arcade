'use strict';
/* ============================================================
   UI: screens, modal, toasts, vocabulary pop-ups, XP, badges,
       banner, confetti, the reusable "ask" question card
   ============================================================ */
let G = null; // the current match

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
    const f = document.createElement('div'); f.className = 'float-xp'; f.textContent = (n > 0 ? '+' : '') + n + ' ' + label;
    if (n < 0) f.classList.add('neg');
    f.style.left = (x == null ? window.innerWidth / 2 : x) + 'px'; f.style.top = (y == null ? window.innerHeight / 2 : y) + 'px';
    document.body.appendChild(f); setTimeout(() => f.remove(), 1300);
  },
  setTr(on) {
    Save.data.settings.tr = on; Save.save();
    document.body.classList.toggle('show-tr', on);
    $$('.tr-btn').forEach((b) => b.classList.toggle('on', on));
  },
  banner(kicker, title, sub = '', color = '#e63946') {
    const old = $('.fx-banner'); if (old) old.remove();
    const b = document.createElement('div');
    b.className = 'fx-banner'; b.style.setProperty('--bc', color);
    b.innerHTML = `<div class="fxb-card"><small>${esc(kicker)}</small><b>${esc(title)}</b>${sub ? `<span>${esc(sub)}</span>` : ''}</div>`;
    document.body.appendChild(b);
    Sound.play('stage');
    setTimeout(() => b.remove(), 2100);
  },
  confetti(n = 90) {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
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
  fb(s, text) {
    const cls = s === 2 ? 'fb good' : s === 1 ? 'fb part' : 'fb bad';
    const icon = s === 2 ? '✅' : s === 1 ? '🟡' : '❌';
    return `<div class="${cls}"><span>${icon}</span><div>${Rich.plain(text)}</div></div>`;
  },
};

/* side helpers */
const SIDE = {
  pro: { name: 'PRO', long: 'PRO · Affirmative', icon: '👍', color: '#2a7de1', verb: 'agree with' },
  con: { name: 'CONTRA', long: 'CONTRA · Opposition', icon: '👎', color: '#e63946', verb: 'disagree with' },
};
const other = (s) => (s === 'pro' ? 'con' : 'pro');

/* lower-case the first letter when a sentence is joined to a connective */
const KEEP_CAPS = new Set(['I', 'Dr.', 'Mr.', 'Mrs.', 'Ms.', 'SMA', 'AI', 'Indonesia', 'Indonesian', 'Cendana', 'Kota', 'Sukamaju', 'Bali', 'Jakarta', 'TikTok', 'Marine']);
function lowerFirst(s) {
  const first = String(s).split(' ')[0];
  if (KEEP_CAPS.has(first) || /\d/.test(first) || (first.length > 1 && first === first.toUpperCase())) return s;
  if (first === 'Marine') return s;
  return s.charAt(0).toLowerCase() + s.slice(1);
}
/* evidence sentence lookup & citation */
function findEv(m, id) {
  for (const d of m.docs) for (const s of d.s) if (s.id === id) return Object.assign({ doc: d }, s);
  return null;
}
function cite(ev) {
  const t = Rich.plain(ev.t);
  if (ev.doc.kind === 'forum') return `One anonymous forum user wrote, “${t.replace(/^@\S+:\s*/, '')}”`;
  return `According to ${ev.doc.kind === 'report' ? 'the ' : ''}${ev.doc.src}, ${lowerFirst(t)}`;
}

/* ---------- reusable multiple-choice card ----------
   opts: [{ t (plain text) | html, s: 0|1|2, why }]
   resolves { s, opt } after the student presses Next   */
function ask(root, { kicker = '', q, tr = '', opts, skill, max = 2, where = '', shuffleOpts = true, cls = '', after = null, nextLabel = 'Next ›' }) {
  return new Promise((resolve) => {
    const list = shuffleOpts ? shuffle(opts) : opts.slice();
    const box = document.createElement('div');
    box.className = 'ask card pop-in ' + cls;
    box.innerHTML = `${kicker ? `<div class="ask-k">${kicker}</div>` : ''}<div class="ask-q">${Rich.html(q)}</div>${tr ? `<div class="tr">${esc(tr)}</div>` : ''}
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
      if (skill) G.add(skill, got, max);
      Sound.play(o.s === 2 ? 'good' : o.s === 1 ? 'ok' : 'bad');
      if (o.s === 2) { const r = b.getBoundingClientRect(); UI.floatXP(got, r.right - 40, r.top); }
      if (o.s < 2 && where) G.miss(where, q, best ? (best.t || best.html) : '', (o.why ? 'You chose: “' + Rich.plain(o.t || '') + '” — ' + o.why : ''));
      let html = UI.fb(o.s, o.why || '');
      if (o.s < 2 && best && best.why) html += `<div class="fb-best"><b>Best answer:</b> ${best.html || Rich.html(best.t)}<br><small>${esc(best.why)}</small></div>`;
      const fbBox = $('.ask-fb', box);
      fbBox.innerHTML = html + (after ? `<div class="ask-after">${after(o)}</div>` : '') + `<div class="row-btns"><button class="btn primary nx">${nextLabel}</button></div>`;
      $('.nx', fbBox).onclick = () => { $('.nx', fbBox).remove(); box.classList.add('answered'); resolve({ s: o.s, opt: o }); };
      fbBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  });
}

/* ---------- writing box with live checklist ---------- */
function writeBox(root, { kicker, q, tr, starters = [], kind, model, thesisText = '', skill = 'writing', max = 4, where }) {
  return new Promise((resolve) => {
    const box = document.createElement('div');
    box.className = 'ask card pop-in write';
    box.innerHTML = `<div class="ask-k">${kicker}</div><div class="ask-q">${Rich.html(q)}</div>${tr ? `<div class="tr">${esc(tr)}</div>` : ''}
      <div class="starters"><small>Sentence starters:</small> ${starters.map((s) => `<button class="chip st">${esc(s)}</button>`).join('')}</div>
      <textarea rows="3" maxlength="420" spellcheck="true" placeholder="Type your sentence in English…"></textarea>
      <div class="wb-tools"><span class="wc">0 words</span><button class="btn sm ghost ex">💡 Show the model</button></div>
      <div class="model hidden"><b>Model:</b> ${highlightPersuasion(model)}</div>
      <ul class="checks"></ul>
      <div class="row-btns"><button class="btn primary chk">✔ Check my writing</button><button class="btn ghost skip">Skip (0 pts)</button><button class="btn good use hidden">Use my sentence ›</button></div>`;
    root.appendChild(box);
    box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    const ta = $('textarea', box);
    let last = null, used = false, sawModel = false;
    const wc = () => { $('.wc', box).textContent = words(ta.value).length + ' words'; };
    ta.addEventListener('input', () => { wc(); $('.use', box).classList.add('hidden'); });
    $$('.st', box).forEach((b) => b.onclick = () => { const v = ta.value.trim(); ta.value = (v ? v + ' ' : '') + b.textContent + ' '; ta.focus(); wc(); });
    $('.ex', box).onclick = () => { $('.model', box).classList.toggle('hidden'); sawModel = true; };
    $('.chk', box).onclick = () => {
      const t = ta.value.trim();
      if (words(t).length < 3) { ta.classList.add('shake'); setTimeout(() => ta.classList.remove('shake'), 500); return; }
      last = checkWriting(t, kind, G.m, thesisText);
      const feats = persuasionScan(t).filter((f) => f.cat !== 'conn' && f.cat !== 'rq');
      $('.checks', box).innerHTML = last.checks.map((c) => `<li class="${c.ok ? 'ok' : 'no'}">${c.ok ? '✅' : '⚠️'} ${esc(c.label)}${c.ok ? '' : `<small>${esc(c.tip)}</small>`}</li>`).join('')
        + `<li class="pv">🔍 ${highlightPersuasion(t)}</li>`
        + (feats.length ? `<li class="feats">Persuasive language found: ${[...new Set(feats.map((f) => LEX[f.cat].icon + ' ' + f.w))].join(' · ')}</li>` : '');
      const good = last.passed >= last.total - 1;
      Sound.play(good ? 'good' : 'ok');
      $('.use', box).classList.remove('hidden');
      $('.use', box).textContent = good ? 'Use my sentence ›' : `Use it anyway (${last.passed}/${last.total}) ›`;
    };
    const finish = (text) => {
      if (used) return; used = true;
      $$('button, textarea', box).forEach((b) => b.disabled = true);
      box.classList.add('answered');
      resolve(text);
    };
    $('.use', box).onclick = () => {
      const pts = Math.round((last.passed / last.total) * max * (sawModel ? 0.75 : 1) * 10) / 10;
      G.add(skill, pts, max);
      G.own[kind] = { text: ta.value.trim(), passed: last.passed, total: last.total };
      if (last.passed < last.total) G.miss(where, q, model, 'Your sentence missed: ' + last.checks.filter((c) => !c.ok).map((c) => c.label).join('; '));
      UI.floatXP(pts, null, null, 'pts');
      finish(ta.value.trim());
    };
    $('.skip', box).onclick = () => { G.add(skill, 0, max); G.miss(where, q, model, 'You skipped the writing task.'); finish(null); };
  });
}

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
