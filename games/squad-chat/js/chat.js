'use strict';
/* ============================================================
   CHAT: the messaging-app renderer — header, bubbles, typing
   indicator, stickers, voice notes, read receipts, coach notes,
   the composer area where the mini-mechanics live
   ============================================================ */
const Chat = {
  cur: null,
  get log() { return $('#chat-log'); },
  get cmp() { return $('#composer'); },

  open(desc) {
    this.cur = desc;
    const isDm = !!desc.dm;
    const av = isDm ? face(desc.dm) : `<span class="grp-ic">${desc.icon || '👥'}</span>`;
    const sub = isDm ? (CAST[desc.dm] ? esc(CAST[desc.dm].role) : 'online') : (desc.members || []).map((m) => esc(who(m).short)).concat('You').join(', ');
    $('#chat-h').innerHTML = `<button class="ch-back" id="ch-back" aria-label="Back">‹</button>
      <div class="ch-av">${av}</div>
      <div class="ch-n"><b>${esc(desc.name)}</b><small id="ch-sub" data-sub="${esc(sub)}">${sub}</small></div>
      <div class="ch-r"><span id="ch-combo" class="combo hidden">🔥<b>0</b></span><span id="ch-score" title="Score">0%</span>
        <button class="ch-btn" id="ch-book" title="Handbook">📖</button><button class="ch-btn tr-btn" id="ch-tr" title="Indonesian">ID</button></div>`;
    $('#ch-back').onclick = leaveEpisode;
    $('#ch-book').onclick = () => handbook();
    $('#ch-tr').onclick = () => UI.setTr(!Save.data.settings.tr);
    UI.setTr(Save.data.settings.tr);
    const log = this.log;
    log.innerHTML = `<div class="day-sep"><span>${desc.when || 'Today'}</span></div>`;
    if (desc.note) log.insertAdjacentHTML('beforeend', `<div class="sys">${Rich.html(desc.note)}${desc.noteTr ? `<div class="tr">${esc(desc.noteTr)}</div>` : ''}</div>`);
    document.body.dataset.chat = isDm ? 'dm' : 'group';
    $('#scr-chat').style.setProperty('--accent', isDm && CAST[desc.dm] ? CAST[desc.dm].color : '#7c5cff');
    this.idle();
  },
  scroll() { const l = this.log; if (l) l.scrollTop = l.scrollHeight; },
  idle() {
    this.cmp.innerHTML = `<div class="cmp-idle"><span>😊</span><div class="fake-in">Message</div><span>📎</span><span class="mic">🎙️</span></div>`;
  },
  setCmp(html, cls = '') {
    const c = this.cmp; c.className = cls; c.innerHTML = html;
    this.scroll();
    return c;
  },
  sub(text) { const s = $('#ch-sub'); if (s) { s.textContent = text || s.dataset.sub; s.classList.toggle('typing', !!text); } },

  /* typing indicator, then the message */
  async typing(id, ms) {
    if (AUTO.on) return;
    const row = document.createElement('div');
    row.className = 'msg in typing-row';
    row.innerHTML = `${this.cur && !this.cur.dm ? `<div class="m-av">${face(id)}</div>` : ''}<div class="bub typing"><i></i><i></i><i></i></div>`;
    this.log.appendChild(row); this.scroll();
    this.sub(`${who(id).short} is typing…`);
    const t0 = Date.now();
    while (Date.now() - t0 < ms) { Sound.play('typing'); await wait(260); if (!row.isConnected) break; }
    row.remove(); this.sub(null);
  },
  bubbleHtml(b) {
    if (b.sticker) return `<div class="sticker pop-in">${esc(b.sticker)}</div>`;
    if (b.photo) return `<div class="bub photo"><div class="ph-art">${esc(b.photo)}</div>${b.cap ? `<div class="ph-cap">${Rich.html(b.cap)}</div>` : ''}${b.capTr ? `<div class="tr">${esc(b.capTr)}</div>` : ''}</div>`;
    if (b.vn) return `<div class="bub vn">${vnHtml(b.vn, b.m)}${b.tr ? `<div class="tr">${esc(b.tr)}</div>` : ''}</div>`;
    return `<div class="bub">${Rich.html(b.t)}${b.tr ? `<div class="tr">${esc(b.tr)}</div>` : ''}<span class="b-time">${clock()}</span></div>`;
  },
  async npc(b) {
    const id = b.m, p = who(id);
    const len = Rich.plain(b.t || b.vn || '').length;
    await this.typing(id, b.sticker ? 500 : clamp(380 + len * 18, 600, 1700));
    const row = document.createElement('div');
    const group = this.cur && !this.cur.dm;
    row.className = 'msg in' + (b.sticker ? ' stk' : '');
    row.innerHTML = `${group ? `<div class="m-av">${face(id)}</div>` : ''}<div class="m-b">${group ? `<div class="m-name" style="color:${p.color}">${esc(p.short)}</div>` : ''}${this.bubbleHtml(b)}</div>`;
    this.log.appendChild(row); this.scroll();
    Sound.play('in');
    await wait(b.sticker ? 450 : 300);
    return row;
  },
  me(text, { html = null, quote = null } = {}) {
    const row = document.createElement('div');
    row.className = 'msg out';
    row.innerHTML = `<div class="bub">${quote ? `<div class="quote" style="--qc:${who(quote.from).color}"><b>${esc(who(quote.from).short)}</b>${esc(Rich.plain(quote.t)).slice(0, 70)}</div>` : ''}${html || Rich.html(text)}<span class="b-time">${clock()} <i class="ticks">✓</i></span></div>`;
    this.log.appendChild(row); this.scroll();
    Sound.play('out');
    setTimeout(() => { const t = $('.ticks', row); if (t) { t.textContent = '✓✓'; t.classList.add('read'); } }, AUTO.on ? 0 : 650);
    return row;
  },
  sys(html, tr) {
    this.log.insertAdjacentHTML('beforeend', `<div class="sys pop-in">${html}${tr ? `<div class="tr">${esc(tr)}</div>` : ''}</div>`);
    this.scroll();
  },
  /* teaching note inside the chat (Indonesian why) */
  coach(s, why, best) {
    const el = document.createElement('div');
    el.className = 'coach pop-in c' + s;
    el.innerHTML = `<div class="co-h">${UI.fbText(s)} <b>${s === 2 ? 'Nice!' : s === 1 ? 'Almost' : 'Oops'}</b><small>Coach</small></div>
      ${why ? `<div class="co-w">${Rich.html(why)}</div>` : ''}${best ? `<div class="co-best">✔ <b>Better:</b> ${Rich.html(best)}</div>` : ''}`;
    this.log.appendChild(el); this.scroll();
    return el;
  },
  /* a run of script beats (messages, stickers, notifications, chat switches) */
  async beat(b) {
    if (b.go) { await switchChat(b.go); return; }
    if (b.notif) {
      UI.toast(`<b>${esc(who(b.notif).short)}</b>: ${Rich.html(b.t)}`, '', CAST[b.notif] ? CAST[b.notif].emoji : '💬', b.app || 'Squad Chat');
      Sound.play('notif'); await wait(1200); return;
    }
    if (b.m === 'sys') { this.sys(Rich.html(b.t), b.tr); await wait(500); return; }
    if (b.m === 'me') { this.me(b.t); await wait(700); return; }
    await this.npc(b);
  },
};

function vnHtml(text, from) {
  const bars = Array.from({ length: 26 }, (_, i) => `<i style="height:${6 + Math.round(Math.abs(Math.sin(i * 1.7 + text.length)) * 16)}px"></i>`).join('');
  const secs = Math.max(3, Math.round(words(text).length / 2.6));
  return `<button class="vn-play" data-vn="${esc(Rich.plain(text))}" data-who="${esc(from)}" aria-label="Play voice note">▶</button><div class="vn-wave">${bars}</div><span class="vn-len">0:${String(secs).padStart(2, '0')}</span>`;
}
/* voice-note playback (TTS) with an animated waveform */
document.addEventListener && document.addEventListener('click', (e) => {
  const b = e.target.closest && e.target.closest('.vn-play'); if (!b) return;
  e.stopPropagation();
  const p = CAST[b.dataset.who] || { g: 'f', pitch: 1 };
  const bub = b.closest('.vn, .vn-card');
  $$('.vn.playing, .vn-card.playing').forEach((x) => x.classList.remove('playing'));
  Sound.play('vn');
  const ok = Voice.say(b.dataset.vn, { gender: p.g, pitch: p.pitch, rate: 0.92, onend: () => { if (bub) bub.classList.remove('playing'); b.textContent = '▶'; } });
  if (ok) { if (bub) bub.classList.add('playing'); b.textContent = '❚❚'; b.dispatchEvent(new CustomEvent('vnplayed', { bubbles: true })); }
  else UI.toast('Voice is off or not supported — read the transcript instead.', '', '🔇');
});

async function switchChat(desc) {
  const scr = $('#scr-chat');
  scr.classList.add('switching');
  Sound.play('notif');
  UI.toast(`Opening <b>${esc(desc.name)}</b>…`, '', desc.dm ? (CAST[desc.dm] ? CAST[desc.dm].emoji : '💬') : (desc.icon || '👥'));
  await wait(650);
  Chat.open(desc);
  scr.classList.remove('switching');
  updateHud();
  await wait(400);
}
