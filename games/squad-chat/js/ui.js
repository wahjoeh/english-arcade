'use strict';
/* ============================================================
   UI: screens, modal, notification toasts, vocab pop-ups, timers
       that pause behind overlays, on-screen keyboard fit, friend
       reactions, confetti, XP / ranks / badges, friendship meters
   ============================================================ */
let G = null; // the episode being played

const UI = {
  show(id) {
    $$('.screen').forEach((s) => s.classList.toggle('active', s.id === 'scr-' + id));
    const sc = $('#scr-' + id); if (sc) sc.scrollTop = 0;
    document.body.dataset.scr = id;
    this.side();
  },
  /* true while something covers the game: every timer waits */
  blocked() { return document.hidden || !$('#modal').classList.contains('hidden') || !$('#vw-pop').classList.contains('hidden'); },
  modal(html, { cls = '', close = true, onClose = null, label = '' } = {}) {
    const m = $('#modal'), card = $('.modal-card', m);
    if (m.classList.contains('hidden')) this._back = document.activeElement;
    card.className = 'modal-card ' + cls;
    card.innerHTML = (close ? `<button class="m-x" title="Tutup" aria-label="Tutup">${ico('close')}</button>` : '') + html;
    if (label) card.setAttribute('aria-label', label); else card.removeAttribute('aria-label');
    m.classList.remove('hidden');
    $('#screens').inert = true; $('#homebar').inert = true;
    m._onClose = onClose; m._closable = close;
    const x = $('.m-x', card); if (x) x.onclick = () => UI.close();
    card.scrollTop = 0; card.focus({ preventScroll: true });
    return card;
  },
  close() {
    const m = $('#modal'); if (m.classList.contains('hidden')) return;
    m.classList.add('hidden'); Voice.stop();
    $('#screens').inert = false; $('#homebar').inert = false;
    $('#vw-pop').classList.add('hidden');
    if (this._back && this._back.isConnected && this._back.focus) this._back.focus({ preventScroll: true });
    this._back = null;
    const f = m._onClose; m._onClose = null; if (f) f();
  },
  /* notification banner that drops from the top of the phone */
  toast(html, type = '', icon = null, app = 'Squad Chat') {
    const box = $('#toasts');
    while (box.children.length > 2) box.firstChild.remove();
    const t = document.createElement('div'); t.className = 'toast ' + type;
    t.innerHTML = `<div class="ts-ic">${icon || ico('chats')}</div><div class="ts-b"><small>${esc(app)} · now</small><div>${html}</div></div>`;
    box.appendChild(t);
    setTimeout(() => t.classList.add('out'), 2800); setTimeout(() => t.remove(), 3300);
  },
  live(text) { const l = $('#live'); if (l) l.textContent = Rich.plain(text); },
  say(text, g = 'f') { return `<button class="say" data-say="${esc(Rich.plain(text))}" data-g="${g}" title="Listen" aria-label="Dengarkan: ${esc(Rich.plain(text))}">${ico('speaker')}</button>`; },
  setTr(on) {
    Save.data.settings.tr = on; Save.save();
    document.body.classList.toggle('show-tr', on);
    $$('.tr-btn').forEach((b) => { b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  },
  trBtn(id) { const on = Save.data.settings.tr; return `<button class="tool tr-btn${on ? ' on' : ''}" ${id ? `id="${id}"` : ''} data-tr-toggle aria-pressed="${on}" aria-label="Tampilkan arti bahasa Indonesia">${ico('trans')}<small>Arti</small></button>`; },
  get calm() { return AUTO.on || !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); },
  confetti(n = 60) {
    if (this.calm) return;
    const old = $('.confetti'); if (old) old.remove();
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
    if (navigator.vibrate && !AUTO.on) try { navigator.vibrate(60); } catch (e) { /* ignore */ }
    if (this.calm) return;
    const p = $('#screens'); p.classList.remove('shake'); void p.offsetWidth; p.classList.add('shake');
    setTimeout(() => p.classList.remove('shake'), 450);
  },
  /* the friend you are texting pops up in the composer and reacts to your message */
  rx: null,
  react(id, mood, delta = 0) {
    this.rx = CAST[id] ? { id, mood, delta } : null;
    if (AUTO.on || !this.rx || !G) return;
    const c = Chat.cmp; c.className = 'cmp-rx'; c.innerHTML = this.rxHtml();
    const bar = $('.meter i', c); if (bar) requestAnimationFrame(() => requestAnimationFrame(() => { bar.style.width = meterOf(id) + '%'; }));
    Chat.scroll(); this.side({ mood });
  },
  rxHtml(extra = '') {
    const r = this.rx; if (!r) return extra;
    const P = CAST[r.id], v = meterOf(r.id), next = P.friend ? STORIES[r.id].map((s) => s.at).find((a) => a > v) : null;
    const info = `<b>${esc(P.short)}</b>${r.delta ? `<span class="rc-chip">${ico('heart')} ${r.delta > 0 ? '+' : ''}${r.delta}</span>` : ''}
      ${P.friend && !G.practice ? `<div class="meter"><i style="width:${v - r.delta}%"></i><span>${v} · ${next ? `cerita baru di ${next}` : bondName(v)}</span></div>` : `<small>${esc(P.roleId)}</small>`}`;
    return `<div class="rx ${r.delta < 0 ? 'down' : 'up'}" style="--fc:${P.color}"><div class="rx-b">${Art.bust(P.look, r.mood)}</div><div class="rx-t">${extra || info}</div></div>`;
  },
  banner(kicker, title, sub = '', color = '#7c5cff') {
    const old = $('.fx-banner'); if (old) old.remove();
    if (AUTO.on) return;
    const b = document.createElement('div'); b.className = 'fx-banner'; b.style.setProperty('--bc', color);
    b.innerHTML = `<div class="fxb-card"><small>${esc(kicker)}</small><b>${esc(title)}</b>${sub ? `<span>${esc(sub)}</span>` : ''}</div>`;
    $('#phone').appendChild(b); setTimeout(() => b.remove(), 2000);
  },
  stars(n) { return `<span class="stars" role="img" aria-label="${n} dari 3 bintang">${[1, 2, 3].map((i) => `<i class="${i <= n ? 'on' : ''}">★</i>`).join('')}</span>`; },

  /* ---------- on-screen keyboard: keep the text box and Send button visible ---------- */
  _base: 0, _w: 0,
  fit() {
    const vv = window.visualViewport, h = vv ? vv.height * vv.scale : window.innerHeight, w = window.innerWidth;
    if (w !== this._w) { this._w = w; this._base = 0; }
    const typing = document.activeElement && /^(TEXTAREA|INPUT)$/.test(document.activeElement.tagName) && !/checkbox/.test(document.activeElement.type || '');
    this._base = Math.max(this._base, h, typing ? 0 : window.innerHeight);
    const kb = !!typing && this._base - h > 110 && w < 1000;
    const was = document.body.classList.contains('kb');
    document.body.classList.toggle('kb', kb);
    const ph = $('#phone');
    ph.style.height = kb ? Math.round(h) + 'px' : '';
    ph.style.transform = kb && vv && vv.offsetTop > 1 ? `translateY(${Math.round(vv.offsetTop)}px)` : '';
    if (kb && document.activeElement.closest('.modal-card')) document.activeElement.scrollIntoView({ block: 'center' });
    if (kb !== was) { window.scrollTo(0, 0); if (document.body.dataset.scr === 'chat') Chat.scroll(); }
  },
  watch() {
    const f = () => requestAnimationFrame(() => UI.fit());
    if (window.visualViewport) { visualViewport.addEventListener('resize', f); visualViewport.addEventListener('scroll', f); }
    window.addEventListener('resize', f);
    document.addEventListener('focusin', f); document.addEventListener('focusout', () => setTimeout(f, 60));
    // inside the hub a small Home pill sits at the bottom-left: keep that strip free
    const pill = () => document.body.classList.toggle('in-hub', !!document.getElementById('arcade-pill'));
    pill(); new MutationObserver(pill).observe(document.body, { childList: true });
    this.fit();
  },

  /* ---------- panels beside the phone on wide screens ---------- */
  _side: { id: null, mood: 'smile' },
  side(o = {}) {
    Object.assign(this._side, o);
    const L = $('#side-l'), Rr = $('#side-r');
    if (!L || !window.matchMedia || !window.matchMedia('(min-width: 1080px) and (min-height: 600px)').matches) return;
    if (G && document.body.dataset.scr === 'chat') {
      const g = G, id = this._side.id || (g.ep.cast || [])[0], P = CAST[id];
      L.innerHTML = `<div class="sd-card"><small>${g.practice ? 'Practice' : 'Episode ' + (EPISODES.indexOf(g.ep) + 1)}</small><h2>${esc(g.ep.title)}</h2><p>${esc(g.ep.focusId)}</p>
        <ol class="sd-steps">${g.steps.map((s, i) => `<li class="${s.r == null ? (i === g.step ? 'now' : '') : 'r' + s.r}">${ico(s.r === 0 ? 'close' : s.r != null ? 'check' : MECH[s.type].icon)}<span>${MECH[s.type].name}<small>${MECH[s.type].id}</small></span></li>`).join('')}</ol></div>
        <p class="sd-keys">Keyboard: <kbd>1</kbd>–<kbd>4</kbd> pilih · <kbd>Enter</kbd> lanjut · <kbd>←</kbd><kbd>→</kbd> geser kartu</p>`;
      if (P) Rr.innerHTML = `<div class="sd-friend" style="--fc:${P.color}">${Art.bust(P.look, this._side.mood || 'smile')}<div class="sd-card"><h2>${esc(P.name)}</h2><small>${esc(P.roleId)}</small>
        <p class="sd-tone">${ico(P.formal === 2 ? 'hat' : P.formal === 1 ? 'smile' : 'chats')} ${P.formal === 2 ? 'Formal: sapaan Ma’am, kalimat lengkap' : P.formal === 1 ? 'Sopan: tanpa bahasa gaul' : 'Santai, tapi tetap ramah'}</p>
        ${P.friend ? `<div class="meter"><i style="width:${meterOf(id)}%"></i><span>${ico('heart')} ${meterOf(id)} · ${bondName(meterOf(id))}</span></div>` : ''}</div></div>`;
    } else {
      L.innerHTML = `<div class="sd-hero">${logoSvg()}<h1>Squad<b>Chat</b></h1><p>Belajar <b>memberi saran</b> dan <b>menawarkan bantuan</b> dalam bahasa Inggris lewat chat dengan teman-temanmu.</p></div>`;
      Rr.innerHTML = `<svg class="sd-squad" viewBox="0 0 320 330" aria-hidden="true">${[['raka', 'smile', 8, 0], ['fajar', 'laugh', 104, -6], ['ayu', 'happy', 202, 0], ['dinda', 'happy', 2, 104], ['kezia', 'love', 102, 96], ['bima', 'happy', 204, 104]].map(([id, m, x, y]) => Art.at(id, m, x, y + 40, y > 50 ? 124 : 112)).join('')}</svg>`;
    }
  },
};

/* a countdown that stops while a pop-up, word card or another app covers the game */
function countdown(sec, onTick, onEnd) {
  let left = sec * 10; const full = left; let hold = false;
  const id = setInterval(() => {
    if (hold || UI.blocked()) return;
    left--; onTick(left, full);
    if (left <= 0) { clearInterval(id); onEnd(); }
  }, 100);
  if (G) G.timers.push(id);
  return { stop: () => clearInterval(id), hold: (v) => { hold = v; }, pct: () => (left / full) * 100, left: () => left / 10 };
}

/* ---------- people ---------- */
function who(id) {
  if (id === 'me') return { name: Save.data.name || 'You', short: 'You', look: myLook(), color: '#b79cff', g: 'f', pitch: 1 };
  return CAST[id] || { name: id, short: id, look: {}, color: '#cccccc', g: 'f', pitch: 1 };
}
function face(id, opts = {}) { const p = who(id); return avatar(p.look, Object.assign({ bg: shadeHex(p.color, -0.45) }, opts)); }
/* group picture: two members, like a real chat app */
function groupFace(members) { const m = members || []; return `<span class="grp">${face(m[0] || 'dinda')}${face(m[1] || 'bima')}</span>`; }
const chatFace = (c) => (c.dm ? face(c.dm) : groupFace(c.members));
/* the face a person makes while sending a message, read from its emoji */
function moodOf(text, id) {
  const t = String(text || '');
  const M = [[/[😭😢💔]/u, 'cry'], [/[😂🤣]/u, 'laugh'], [/[😱😳😲]/u, 'wow'], [/[😤😡😠]/u, 'angry'], [/[😍🥰💖💜❤]/u, 'love'], [/[😵💀💥]/u, 'dizzy'], [/[😩🥲😟🥀😕🥺]/u, 'sad'], [/[😐🙃😑🫠🥶😶😬🙄]/u, 'flat'], [/[🤔🤏👀]/u, 'think'], [/[😷]/u, 'sick'], [/[🌙😴]/u, 'sleepy'], [/[😊😄🙂😎😌🎉🔥✨🌸🌺✅👍🥟😋💃🎤]/u, 'happy']];
  const f = M.find(([re]) => re.test(t));
  if (f) return f[1];
  if (/[A-Z]{4,}.*[!?]{1,}/.test(t)) return 'wow';
  return id === 'fajar' && G && G.ep.id === 'ep07' ? 'sick' : 'smile';
}

/* ---------- friendship meters ---------- */
function meterOf(id) { const v = Save.data.meters[id]; return v == null || !isFinite(v) ? METER_START : v; }
function bondName(v) { return v >= 75 ? 'Bestie' : v >= 40 ? 'Friend' : v >= 25 ? 'Classmate' : 'New friend'; }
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
      setTimeout(() => { UI.toast(`New friend story with <b>${esc(CAST[id].short)}</b>: “${esc(st.title)}”`, 'gold', face(id, { mood: 'love' }), 'Squad'); Sound.play('unlock'); }, 1200);
      if (Object.keys(Save.data.stories).length >= 6) award('story');
    }
  });
  return after - before;
}

/* ---------- XP, rank, badges ---------- */
function rankOf(xp) { let r = RANKS[0], i = 0; RANKS.forEach((x, k) => { if (xp >= x[0]) { r = x; i = k; } }); return { name: r[1], icon: rankSvg(i), idx: i, next: RANKS[i + 1] ? RANKS[i + 1][0] : null, from: r[0] }; }
function addXP(n) {
  const before = rankOf(Save.data.xp).idx;
  Save.data.xp += n; Save.save();
  const now = rankOf(Save.data.xp);
  if (now.idx > before) setTimeout(() => { UI.toast(`Level up! You are now <b>${now.name}</b>.`, 'gold', now.icon); Sound.play('level'); }, 900);
}
function award(id) {
  if (Save.data.badges[id] || !BADGES[id]) return false;
  Save.data.badges[id] = Date.now(); Save.save();
  const b = BADGES[id];
  setTimeout(() => { UI.toast(`Badge unlocked: <b>${esc(b.name)}</b>`, 'gold', medal(b.icon, true), 'Badges'); Sound.play('fanfare'); }, 700);
  return true;
}

/* ---------- global click & key handlers ---------- */
if (typeof document !== 'undefined' && document.addEventListener) {
  document.addEventListener('click', (e) => {
    Sound.init();
    const at = (s) => e.target.closest && e.target.closest(s);
    const say = at('[data-say]');
    if (say) { e.stopPropagation(); Voice.say(say.dataset.say, { gender: say.dataset.g || 'f' }); return; }
    const vw = at('[data-vw]');
    if (vw) { e.stopPropagation(); e.preventDefault(); showWord(vw.dataset.vw, vw); return; }
    if (at('[data-tr-toggle]')) UI.setTr(!Save.data.settings.tr);
    if (!at('#vw-pop')) $('#vw-pop').classList.add('hidden');
    if (e.target.id === 'modal' && $('#modal')._closable) UI.close();
    if (at('button')) Sound.play('click');
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const pop = $('#vw-pop');
      if (!pop.classList.contains('hidden')) pop.classList.add('hidden');
      else if (!$('#modal').classList.contains('hidden') && $('#modal')._closable) UI.close();
      return;
    }
    if ((e.key === 'Enter' || e.key === ' ') && e.target.dataset && e.target.dataset.vw) { e.preventDefault(); showWord(e.target.dataset.vw, e.target); return; }
    if (e.ctrlKey || e.metaKey || e.altKey || UI.blocked() || /^(TEXTAREA|INPUT)$/.test(e.target.tagName) || document.body.dataset.scr !== 'chat') return;
    if (/^[1-4]$/.test(e.key)) { const b = $$('#composer .ropt, #composer .chaos-it')[+e.key - 1]; if (b && !b.disabled) b.click(); }
    if (e.key === 'Enter' && e.target.tagName !== 'BUTTON') { const b = $('#cmp-go'); if (b) b.click(); }
  });
}

function showWord(key, elx) {
  const v = Rich.vocabFor(key); if (!v) return;
  const pop = $('#vw-pop');
  const isNew = !Save.data.words[key];
  if (isNew) {
    Save.data.words[key] = 1; Save.save();
    $$(`[data-vw="${CSS.escape(key)}"]`).forEach((x) => x.classList.add('seen'));
    if (Object.keys(Save.data.words).length >= 25) award('words');
  }
  pop.innerHTML = `<div class="vw-h"><b>${esc(key)}</b> ${UI.say(key)} ${isNew ? '<span class="vw-new">+ Word Bank</span>' : ''}</div>
    <div class="vw-id">${esc(v.id)}</div><div class="vw-d">${esc(v.d)}</div><div class="vw-ex">“${esc(v.ex)}”</div>`;
  pop.classList.remove('hidden');
  const ph = $('#phone').getBoundingClientRect(), r = elx.getBoundingClientRect(), W = $('#phone').clientWidth, H = $('#phone').clientHeight, pw = Math.min(290, W - 20);
  pop.style.width = pw + 'px';
  pop.style.left = clamp(r.left - ph.left + r.width / 2 - pw / 2, 10, W - pw - 10) + 'px';
  const below = r.bottom - ph.top + 8, hh = pop.offsetHeight;
  pop.style.top = (below + hh > H - 10 ? Math.max(10, r.top - ph.top - hh - 8) : below) + 'px';
  if (isNew) Sound.play('in');
}
