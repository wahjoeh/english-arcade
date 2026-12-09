'use strict';
/* ============================================================
   UI: screens, modal, toasts, vocabulary pop-ups, XP & badges
   ============================================================ */
let G = null; // current story run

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
    m._onClose = onClose;
    m._closable = close;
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
  flash(color = '#fff') {
    const f = $('#flash'); f.style.background = color; f.classList.remove('hidden'); f.classList.remove('go'); void f.offsetWidth; f.classList.add('go');
    setTimeout(() => f.classList.add('hidden'), 500);
  },
  stamp(text, color = '#c8102e', parent = document.body) {
    const s = document.createElement('div'); s.className = 'stamp'; s.textContent = text; s.style.color = color; s.style.borderColor = color;
    parent.appendChild(s); Sound.play('stamp'); setTimeout(() => s.remove(), 1500);
  },
  en(text, tr, cls = '') {
    return `<div class="en ${cls}">${Rich.html(text)}</div>` + (tr ? `<div class="tr">${esc(tr)}</div>` : '');
  },
  say(text, g) { return `<button class="say" data-say="${esc(Rich.plain(text))}"${g ? ` data-g="${g}"` : ''} title="Listen">🔊</button>`; },
  floatXP(n, x, y) {
    const f = document.createElement('div'); f.className = 'float-xp'; f.textContent = '+' + n + ' XP';
    f.style.left = (x == null ? window.innerWidth / 2 : x) + 'px'; f.style.top = (y == null ? window.innerHeight / 2 : y) + 'px';
    document.body.appendChild(f); setTimeout(() => f.remove(), 1300);
  },
  setTr(on) {
    Save.data.settings.tr = on; Save.save();
    document.body.classList.toggle('show-tr', on);
    $('#hud-tr').classList.toggle('on', on);
  },
};

/* --- global click handlers --- */
document.addEventListener('click', (e) => {
  Sound.init();
  const say = e.target.closest('[data-say]');
  if (say) { e.stopPropagation(); Voice.say(say.dataset.say, undefined, undefined, say.dataset.g || 'f'); return; }
  const vw = e.target.closest('.vw');
  if (vw) { e.stopPropagation(); Vocab.pop(vw); return; }
  if (!e.target.closest('#vw-pop')) $('#vw-pop').classList.add('hidden');
  if (e.target.id === 'modal' && $('#modal')._closable) UI.close();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { if (!$('#vw-pop').classList.contains('hidden')) $('#vw-pop').classList.add('hidden'); else if ($('#modal')._closable) UI.close(); }
});

/* --- vocabulary --- */
const Vocab = {
  pop(span) {
    const key = span.dataset.vw, v = Rich.vocabFor(key);
    if (!v) return;
    const p = $('#vw-pop');
    p.innerHTML = `<div class="vw-h"><b>${esc(v.w)}</b> <i>${esc(v.pos || '')}</i> ${UI.say(v.w)}</div><div class="vw-def">${esc(v.def)}</div><div class="vw-tr">🇮🇩 ${esc(v.tr)}</div>${v.ex ? `<div class="vw-ex">“${esc(v.ex)}” ${UI.say(v.ex)}</div>` : ''}`;
    p.classList.remove('hidden');
    const r = span.getBoundingClientRect();
    const w = Math.min(320, window.innerWidth - 20);
    p.style.width = w + 'px';
    p.style.left = clamp(r.left + r.width / 2 - w / 2, 10, window.innerWidth - w - 10) + 'px';
    const below = r.bottom + 10, h = p.offsetHeight;
    p.style.top = (below + h > window.innerHeight - 10 ? Math.max(10, r.top - h - 10) : below) + 'px';
    if (!Save.data.words[key]) {
      Save.data.words[key] = (G && G.story.id) || 'glossary'; Save.save();
      $$(`.vw[data-vw="${key}"]`).forEach((s) => s.classList.add('seen'));
      if (G) G.newWords++;
      XP.add(3);
      UI.toast(`📚 New word saved: <b>${esc(v.w)}</b>`, 'word');
      Sound.play('pin');
    }
  },
};

/* --- XP, ranks, badges --- */
const XP = {
  add(n) {
    const before = rankOf(Save.data.xp);
    Save.data.xp += n; Save.save();
    if (G) G.xp += n;
    const after = rankOf(Save.data.xp);
    if (after !== before) setTimeout(() => XP.rankUp(after), 600);
  },
  rankUp(r) {
    Sound.play('level');
    UI.toast(`<span class="big">${r.icon}</span> Promoted to <b>${r.name}</b>!`, 'rank');
  },
};
const Badge = {
  give(id) {
    if (Save.data.badges[id]) return false;
    Save.data.badges[id] = Date.now(); Save.save();
    const b = BADGES[id];
    if (G) G.badges.push(id);
    setTimeout(() => { Sound.play('fanfare'); UI.toast(`<span class="big">${b.icon}</span> Badge unlocked: <b>${b.name}</b>`, 'badge'); }, 300);
    XP.add(25);
    return true;
  },
};

/* --- a speech dialogue box: lines [{who, t, tr}] shown one by one --- */
function dialogue(host, lines, done, { person = EDITOR } = {}) {
  let i = 0;
  const box = document.createElement('div'); box.className = 'dialog';
  host.appendChild(box);
  const show = () => {
    const L = lines[i], p = L.person || person;
    box.innerHTML = `<div class="d-face">${avatar(p.look, { bg: '#f1e7d2' })}</div>
      <div class="d-body"><div class="d-name">${esc(p.name)} <small>${esc(p.role || '')}</small></div>
      <div class="d-text">${UI.en(L.t, L.tr)}</div>
      <div class="d-foot">${UI.say(L.t)}<button class="btn primary d-next">${i < lines.length - 1 ? 'Next ▶' : (L.end || 'Got it! ▶')}</button></div></div>`;
    typeIn($('.d-text .en', box));
    $('.d-next', box).onclick = () => { Sound.play('click'); i++; if (i < lines.length) show(); else { box.remove(); done && done(); } };
  };
  show();
}

/* typewriter reveal for an element's text nodes (keeps inner markup) */
function typeIn(elm, speed = 12) {
  if (!elm) return;
  const full = elm.innerHTML;
  const text = elm.textContent;
  if (text.length > 400) return;
  elm.classList.add('typing');
  let n = 0;
  elm.textContent = '';
  const id = setInterval(() => {
    n += 2;
    if (n >= text.length) { clearInterval(id); elm.innerHTML = full; elm.classList.remove('typing'); return; }
    elm.textContent = text.slice(0, n);
    if (n % 6 === 0) Sound.play('key');
  }, speed);
  elm.onclick = () => { clearInterval(id); elm.innerHTML = full; elm.classList.remove('typing'); };
}

/* source label helper */
function srcInfo(id) {
  const s = G.story;
  if (s.sources[id]) { const p = s.sources[id]; const T = SOURCE_TYPES[p.type]; return { name: p.name, role: p.role, icon: T.icon, type: p.type, typeName: T.name, cred: T.cred }; }
  if (s.docs[id]) {
    const d = s.docs[id];
    const t = d.kind === 'social' ? 'social' : (d.kind === 'chat' ? 'anonymous' : 'document');
    const T = SOURCE_TYPES[t];
    return { name: d.from, role: DOC_KINDS[d.kind].name, icon: d.kind === 'social' ? '📱' : DOC_KINDS[d.kind].icon, type: t, typeName: T.name, cred: T.cred };
  }
  return { name: id, role: '', icon: '❔', type: 'anonymous', typeName: 'Unknown', cred: 0 };
}
