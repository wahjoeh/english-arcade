'use strict';
/* ============================================================
   CHAT: the messaging-app renderer — header, bubbles, typing
   indicator, stickers, voice notes, read receipts, coach notes,
   the composer area where the mini-mechanics live
   ============================================================ */

/* Pause inside an episode. Tapping the chat skips the pause. If the student
   leaves (or starts another episode) meanwhile, the old script never resumes,
   so it cannot write into the new chat. */
const NEVER = new Promise(() => {});
const skips = new Set();
async function gwait(ms) {
  const g = G;
  if (AUTO.on || ms <= 0) await wait(0);
  else await new Promise((r) => { const done = () => { clearTimeout(id); skips.delete(done); r(); }; const id = setTimeout(done, ms); skips.add(done); });
  return G === g && g ? undefined : NEVER;
}

const Chat = {
  cur: null,
  get log() { return $('#chat-log'); },
  get cmp() { return $('#composer'); },

  open(desc) {
    this.cur = desc;
    const isDm = !!desc.dm;
    const sub = isDm ? (CAST[desc.dm] ? CAST[desc.dm].role : 'online') : (desc.members || []).map((m) => who(m).short).concat('You').join(', ');
    $('#chat-h').innerHTML = `<button class="ch-back" id="ch-back" aria-label="Kembali">${ico('back')}</button>
      <div class="ch-av">${chatFace(desc)}</div>
      <div class="ch-n"><b>${esc(desc.name)}</b><small id="ch-sub" data-sub="${esc(sub)}">${esc(sub)}</small></div>
      <span id="ch-combo" class="combo hidden">${ico('fire')}<b>0</b></span>
      <button class="tool" id="ch-book" aria-label="Buka Handbook rumus">${ico('book')}<small>Rumus</small></button>${UI.trBtn('ch-tr')}
      <div class="ch-prog" role="img" id="ch-prog"></div>`;
    $('#ch-back').onclick = leaveEpisode;
    $('#ch-book').onclick = () => handbook();
    const log = this.log;
    log.innerHTML = `<div class="day-sep"><span>${esc(desc.when || 'Today')}</span></div>`;
    if (desc.note) this.sys(Rich.html(String(desc.note).replace(/^[^\w]+/, '')), desc.noteTr);
    $('#scr-chat').style.setProperty('--accent', isDm && CAST[desc.dm] ? CAST[desc.dm].color : '#7c5cff');
    this.idle();
    if (isDm) UI.side({ id: desc.dm, mood: 'smile' });
  },
  scroll() { const l = this.log; if (l) l.scrollTop = l.scrollHeight; },
  /* long chats: keep the last 70 rows only */
  add(node) {
    const l = this.log;
    if (typeof node === 'string') l.insertAdjacentHTML('beforeend', node); else l.appendChild(node);
    while (l.children.length > 70) l.firstChild.remove();
    this.scroll();
    return l.lastElementChild;
  },
  idle() {
    UI.rx = null;
    const c = this.cmp; c.className = 'cmp-off';
    c.innerHTML = `<div class="cmp-idle" aria-hidden="true">${ico('smile')}<div class="fake-in">Message</div>${ico('clip')}<span class="mic">${ico('mic')}</span></div>`;
  },
  setCmp(html, cls = '') {
    const c = this.cmp; c.className = cls; c.innerHTML = html; c.scrollTop = 0;
    this.scroll(); requestAnimationFrame(() => this.scroll());
    return c;
  },
  sub(text) { const s = $('#ch-sub'); if (s) { s.textContent = text || s.dataset.sub; s.classList.toggle('typing', !!text); } },

  /* typing indicator, then the message */
  async typing(id, ms) {
    if (AUTO.on) return gwait(0);
    const row = document.createElement('div');
    row.className = 'msg in typing-row';
    row.innerHTML = `${this.cur && !this.cur.dm ? `<div class="m-av">${face(id)}</div>` : ''}<div class="bub typing"><i></i><i></i><i></i></div>`;
    this.add(row);
    this.sub(`${who(id).short} is typing…`); Sound.play('typing');
    await gwait(ms);
    row.remove(); this.sub(null);
  },
  bubbleHtml(b) {
    if (b.sticker) return `<div class="sticker pop-in">${stickerSvg(b.sticker, b.m)}</div>`;
    if (b.photo) return `<div class="bub photo">${photoSvg(b.photo)}${b.cap ? `<div class="ph-cap">${Rich.html(b.cap)}</div>` : ''}${b.capTr ? `<div class="tr">${esc(b.capTr)}</div>` : ''}<span class="b-time">${clock()}</span></div>`;
    if (b.vn) return `<div class="bub vn">${vnHtml(b.vn, b.m)}</div>`;
    return `<div class="bub">${Rich.html(b.t)}${b.tr ? `<div class="tr">${esc(b.tr)}</div>` : ''}<span class="b-time">${clock()}</span></div>`;
  },
  npcRow(b, mood) {
    const id = b.m, group = this.cur && !this.cur.dm, row = document.createElement('div');
    row.className = 'msg in' + (b.sticker ? ' stk' : '');
    row.innerHTML = `${group ? `<div class="m-av">${face(id, { mood })}</div>` : ''}<div class="m-b">${group ? `<div class="m-name" style="color:${who(id).color}">${esc(who(id).short)}</div>` : ''}${this.bubbleHtml(b)}</div>`;
    return row;
  },
  async npc(b, { mood = null } = {}) {
    const len = Rich.plain(b.t || b.vn || '').length, m = mood || moodOf(b.t || b.cap, b.m);
    await this.typing(b.m, b.sticker ? 450 : clamp(320 + len * 13, 500, 1350));
    const row = this.npcRow(b, m);
    this.add(row); Sound.play('in');
    UI.side({ id: b.m, mood: m });
    await gwait(b.sticker ? 450 : clamp(len * 9, 250, 750));
    return row;
  },
  me(text, { html = null, quote = null } = {}) {
    const row = document.createElement('div');
    row.className = 'msg out';
    row.innerHTML = `<div class="bub">${quote ? `<div class="quote" style="--qc:${who(quote.from).color}"><b>${esc(who(quote.from).short)}</b>${esc(Rich.plain(quote.t).slice(0, 70))}</div>` : ''}${html || Rich.html(text)}<span class="b-time">${clock()} <i class="ticks">✓</i></span></div>`;
    this.add(row); Sound.play('out');
    setTimeout(() => { const t = $('.ticks', row); if (t) { t.textContent = '✓✓'; t.classList.add('read'); } }, AUTO.on ? 0 : 650);
    return row;
  },
  sys(html, tr) { this.add(`<div class="sys pop-in">${html}${tr ? `<div class="tr">${esc(tr)}</div>` : ''}</div>`); },
  /* teaching note inside the chat (Indonesian why) */
  coach(s, why, best) {
    const el = document.createElement('div');
    el.className = 'coach pop-in c' + s;
    el.innerHTML = `<div class="co-h"><span class="co-ic">${ico(s === 2 ? 'check' : s === 1 ? 'edit' : 'close')}</span><b>${s === 2 ? 'Tepat!' : s === 1 ? 'Hampir!' : 'Belum tepat'}</b></div>
      ${why ? `<div class="co-w">${Rich.html(why)}</div>` : ''}${best ? `<div class="co-best"><small>Lebih baik:</small> ${Rich.html(best)}</div>` : ''}`;
    this.add(el);
    UI.live(`${s === 2 ? 'Tepat.' : s === 1 ? 'Hampir.' : 'Belum tepat.'} ${why || ''} ${best ? 'Lebih baik: ' + best : ''}`);
    return el;
  },
  /* one script beat (message, sticker, notification, chat switch) */
  async beat(b) {
    if (b.go) { await switchChat(b.go); return; }
    if (b.notif) {
      UI.toast(`<b>${esc(who(b.notif).short)}</b>: ${Rich.html(b.t)}`, '', face(b.notif), b.app || 'Squad Chat');
      Sound.play('notif'); await gwait(1200); return;
    }
    if (b.m === 'sys') { this.sys(Rich.html(b.t), b.tr); await gwait(500); return; }
    if (b.m === 'me') { this.me(b.t); await gwait(700); return; }
    await this.npc(b);
  },
  /* the same beat without waiting: used to rebuild the chat when an episode is continued */
  still(b) {
    if (b.m === 'sys') this.sys(Rich.html(b.t), b.tr);
    else if (b.m === 'me') this.me(b.t);
    else if (b.m) this.add(this.npcRow(b, moodOf(b.t || b.cap, b.m)));
  },
};

function vnHtml(text, from) {
  const bars = Array.from({ length: 22 }, (_, i) => `<i style="height:${6 + Math.round(Math.abs(Math.sin(i * 1.7 + text.length)) * 16)}px"></i>`).join('');
  const secs = Math.max(3, Math.round(words(text).length / 2.6));
  return `<button class="vn-play" data-vn="${esc(Rich.plain(text))}" data-who="${esc(from)}" aria-label="Putar pesan suara">${ico('play')}</button><div class="vn-wave" aria-hidden="true">${bars}</div><span class="vn-len">0:${String(secs).padStart(2, '0')}</span>`;
}
/* voice-note playback with an animated waveform; data-slow plays it slower */
if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('click', (e) => {
  const b = e.target.closest && e.target.closest('.vn-play'); if (!b) return;
  e.stopPropagation();
  const p = CAST[b.dataset.who] || { g: 'f', pitch: 1 }, bub = b.closest('.vn, .vn-card'), again = bub && bub.classList.contains('playing');
  const off = (x) => { x.classList.remove('playing'); const q = $('.vn-play:not([data-slow])', x); if (q) q.innerHTML = ico('play'); };
  $$('.vn.playing, .vn-card.playing').forEach(off);
  if (again && !b.dataset.slow) { Voice.stop(); return; }
  Sound.play('vn');
  if (bub) { bub.classList.add('playing'); const q = $('.vn-play:not([data-slow])', bub); if (q) q.innerHTML = ico('pause'); }
  const n = bub ? (bub._vn = (bub._vn || 0) + 1) : 0;
  const ok = Voice.say(b.dataset.vn, { gender: p.g, pitch: p.pitch, rate: b.dataset.slow ? 0.7 : 0.92, onend: () => { if (bub && bub._vn === n) off(bub); } });
  if (!ok) { if (bub) off(bub); UI.toast('Suara mati atau tidak didukung. Baca transkripnya, ya.', '', ico('speaker')); }
});

async function switchChat(desc) {
  const scr = $('#scr-chat');
  scr.classList.add('switching');
  Sound.play('notif');
  await gwait(450);
  Chat.open(desc);
  scr.classList.remove('switching');
  updateHud();
  await gwait(350);
}
document.addEventListener && document.addEventListener('click', (e) => { if (skips.size && e.target.closest && e.target.closest('#chat-log')) [...skips].forEach((f) => f()); });
