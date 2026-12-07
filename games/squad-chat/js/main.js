'use strict';
/* ============================================================
   MAIN: lock screen, profile, home screen, chats list, squad
         app & friend stories, episode runner, recap report,
         handbook, word bank, badges, settings, boot
   ============================================================ */
const SCHOOL = 'SMA Lentera Nusantara';
const epOpen = (ep) => {
  if (Save.data.unlockAll) return true;
  const i = EPISODES.indexOf(ep);
  return i === 0 || (Save.data.stars[EPISODES[i - 1].id] || 0) >= 1;
};
const sortEps = () => EPISODES.sort((a, b) => a.ch - b.ch || a.n - b.n);

/* ---------- lock screen (title) ---------- */
function showLock() {
  Music.stop();
  const notifs = [
    { ic: '🔥', app: 'X-3 Squad 🔥', t: 'Dinda: Welcome to X-3!! 🎉 Say hi to everyone' },
    { ic: '🏀', app: 'Bima', t: 'bro r u the new kid?? do u like bakso' },
    { ic: '👩‍🏫', app: 'Mrs. Ratna Kusuma', t: 'Good morning. Please read the MPLS schedule.' },
  ];
  $('#scr-lock').innerHTML = `<div class="lock">
    <div class="lk-time" id="lk-time">${clock()}</div><div class="lk-date">${longDate()}</div>
    <div class="lk-logo pop-in"><div class="logo-b">💬</div><h1>Squad<b>Chat</b></h1><p>Suggestions &amp; Offers · SMA English</p></div>
    <div class="lk-notifs">${notifs.map((n, i) => `<div class="lk-n" style="animation-delay:${0.4 + i * 0.35}s"><span>${n.ic}</span><div><small>${esc(n.app)} · now</small>${esc(n.t)}</div></div>`).join('')}</div>
    <button class="lk-go" id="lk-go">${Save.data.name ? 'Tap to unlock · ' + esc(Save.data.name.split(' ')[0]) : 'Tap to set up your phone'}<span>⌃</span></button>
    ${Save.data.name ? '<button class="lk-new" id="lk-new">New student? Start over</button>' : ''}
    <div class="lk-foot">🎧 Sound on · You’re the new transfer student at ${SCHOOL}. Make friends with the right words.</div></div>`;
  UI.show('lock');
  $('#lk-go').onclick = () => { Sound.init(); Sound.play('unlock'); Music.start('chill'); if (Save.data.name) showHome(); else profile(true); };
  const n = $('#lk-new'); if (n) n.onclick = () => { Sound.init(); profile(true); };
}

/* ---------- profile ---------- */
function profile(fresh = false) {
  let look = fresh ? 0 : Save.data.look || 0;
  const card = UI.modal(`<div class="prof"><h2>📱 Set up your profile</h2>
    <p class="small">You are the new transfer student in class <b>X-3</b> at ${SCHOOL}.</p>
    <p class="tr" style="display:block">Kamu murid pindahan baru di kelas X-3. Ketik namamu dan pilih foto profil.</p>
    <label>Your name <input id="pf-name" maxlength="24" value="${fresh ? '' : esc(Save.data.name)}" placeholder="e.g. Nadia Putri" autocomplete="off"></label>
    <div class="looks">${LOOKS.map((l, i) => `<button class="look${i === look ? ' on' : ''}" data-i="${i}" aria-label="Avatar ${i + 1}">${avatar(l, { bg: '#2a2950' })}</button>`).join('')}</div>
    ${fresh && Save.data.name ? '<p class="warn">⚠️ A new profile resets your progress.</p>' : ''}
    <button class="btn primary big" id="pf-go">Join the chat ›</button></div>`, { close: !!Save.data.name });
  $$('.look', card).forEach((b) => b.onclick = () => { look = +b.dataset.i; $$('.look', card).forEach((x) => x.classList.toggle('on', x === b)); });
  const inp = $('#pf-name', card); inp.focus();
  const go = () => {
    const nm = inp.value.trim().replace(/\s+/g, ' ').replace(/[<>]/g, '').replace(/\b\w/g, (c) => c.toUpperCase());
    if (nm.length < 2) { inp.classList.add('shake'); setTimeout(() => inp.classList.remove('shake'), 500); return; }
    if (fresh) Save.data = freshData(Save.data.settings);
    Save.data.name = nm; Save.data.look = look; Save.save();
    UI.close(); Music.start('chill'); showHome();
  };
  $('#pf-go', card).onclick = go;
  inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
}

/* ---------- home screen ---------- */
function nextEpisode() { return EPISODES.find((e) => epOpen(e) && !Save.data.stars[e.id]) || EPISODES.find((e) => epOpen(e) && (Save.data.stars[e.id] || 0) < 3) || EPISODES[0]; }
function showHome() {
  G = null; Rich.ep = null; Music.setMood('chill');
  const rk = rankOf(Save.data.xp);
  const prog = rk.next ? Math.round((Save.data.xp - rk.from) / (rk.next - rk.from) * 100) : 100;
  const unread = EPISODES.filter((e) => epOpen(e) && !Save.data.stars[e.id]).length;
  const nx = nextEpisode();
  const newStories = FRIENDS.reduce((n, f) => n + STORIES[f].filter((s, i) => Save.data.stories[f + i] && !(Save.data.storyRead || {})[f + i]).length, 0);
  const apps = [
    ['chats', '💬', 'Chats', unread], ['squad', '🫶', 'Squad', newStories], ['hotline', '📞', 'Hotline', 0], ['book', '📖', 'Handbook', 0],
    ['words', '📚', 'Words', 0], ['badges', '🏅', 'Badges', 0], ['settings', '⚙️', 'Settings', 0], ['profile', '🪪', 'Profile', 0],
  ];
  $('#scr-home').innerHTML = `<div class="home">
    <div class="hm-me"><div class="hm-av">${face('me')}</div><div class="hm-b"><b>${esc(Save.data.name)}</b><span>${rk.icon} ${rk.name} · ${Save.data.xp} XP</span><div class="bar"><i style="width:${prog}%"></i></div></div></div>
    <button class="widget" id="hm-next" style="--wc:${nx.color || '#7c5cff'}"><small>▶ ${Save.data.stars[nx.id] ? 'Replay for 3 stars' : 'Next episode'} · Chapter ${nx.ch}</small><b>${nx.icon} ${esc(nx.title)}</b><span>${esc(nx.focus)}</span></button>
    <div class="squad-row">${FRIENDS.map((f) => `<div class="sq-mini" title="${esc(CAST[f].short)} ${meterOf(f)}/100"><div class="sq-av">${face(f)}</div><i style="--m:${meterOf(f)}%;--c:${CAST[f].color}"></i></div>`).join('')}</div>
    <div class="apps">${apps.map(([id, ic, nm, b]) => `<button class="app" data-app="${id}"><span class="app-ic ic-${id}">${ic}${b ? `<em>${b}</em>` : ''}</span><small>${nm}</small></button>`).join('')}</div>
    <p class="hm-tip">💡 Tap <b>ID</b> in the status bar for Indonesian translations.</p>
  </div>`;
  UI.show('home');
  $('#hm-next').onclick = () => epIntro(nx);
  $$('.app').forEach((b) => b.onclick = () => openApp(b.dataset.app));
}
function openApp(id) {
  ({ chats: showChats, squad: showSquad, hotline: () => Hotline.start(), book: () => handbook(), words: wordBank, badges, settings, profile: () => profile(false) }[id] || showHome)();
}
function appShell(title, body, back = showHome) {
  $('#scr-app').innerHTML = `<header class="app-h"><button class="ch-back" id="app-back" aria-label="Back">‹</button><h2>${title}</h2></header><div class="app-body">${body}</div>`;
  UI.show('app');
  $('#app-back').onclick = back;
}

/* ---------- chats list = level select ---------- */
function showChats() {
  sortEps();
  const body = [1, 2, 3].map((ch) => `<section class="chap"><h3>${CHAPTERS[ch].icon} Chapter ${ch} · ${esc(CHAPTERS[ch].name)}<small>${esc(CHAPTERS[ch].sub)}</small><span class="tr">${esc(CHAPTERS[ch].subId)}</span></h3>
    ${EPISODES.filter((e) => e.ch === ch).map((e) => {
      const open = epOpen(e), st = Save.data.stars[e.id] || 0;
      const first = e.script.find((b) => b.m && b.m !== 'sys' && b.m !== 'me' && b.t) || {};
      const av = e.chat.dm ? face(e.chat.dm) : `<span class="grp-ic">${e.chat.icon || '👥'}</span>`;
      return `<button class="chat-row${open ? '' : ' locked'}" data-id="${e.id}" ${open ? '' : 'disabled'}>
        <span class="cr-av">${av}</span>
        <span class="cr-b"><b>${e.icon} ${esc(e.title)}</b><small>${open ? `${esc(who(first.m || 'dinda').short)}: ${esc(Rich.plain(first.t || '')).slice(0, 48)}…` : '🔒 Finish the previous episode to unlock'}</small>
          <span class="cr-mech">${[...new Set(e.script.filter((b) => b.task).map((b) => MECH[b.task].icon))].join(' ')} · ${esc(e.focus)}</span></span>
        <span class="cr-r">${open ? (st ? `<span class="stars">${[1, 2, 3].map((i) => `<i class="${i <= st ? 'on' : ''}">★</i>`).join('')}</span><small>${Save.data.best[e.id]}%</small>` : '<span class="dot">NEW</span>') : '🔒'}</span></button>`;
    }).join('')}</section>`).join('')
    + `<label class="teacher"><input type="checkbox" id="x-unlock" ${Save.data.unlockAll ? 'checked' : ''}> 👩‍🏫 Teacher mode: unlock all episodes</label>
    <p class="small center">ℹ️ All people, schools and brands in this game are fictional.</p>`;
  appShell('💬 Chats', body);
  $$('.chat-row').forEach((b) => b.onclick = () => epIntro(EPISODES.find((e) => e.id === b.dataset.id)));
  $('#x-unlock').onchange = (e) => { Save.data.unlockAll = e.target.checked; Save.save(); showChats(); };
}

/* ---------- squad app: friendship meters & friend stories ---------- */
function bondName(v) { return v >= 75 ? 'Bestie 💖' : v >= 40 ? 'Friend 🫶' : v >= 25 ? 'Classmate 🙂' : 'Stranger 👋'; }
function showSquad() {
  const body = `<p class="small">Good suggestions and kind offers raise a friend’s 💛 meter. Rude, wrong or tone-deaf replies lower it. Reach <b>40</b> and <b>75</b> to unlock friend stories.</p>
    <p class="tr">Saran yang tepat dan tawaran yang baik menaikkan meter pertemanan. Balasan kasar atau salah menurunkannya. Capai 40 dan 75 untuk membuka cerita.</p>
    ${FRIENDS.map((f) => {
      const P = CAST[f], v = meterOf(f);
      return `<div class="fr-card" style="--fc:${P.color}"><div class="fr-av">${face(f, { mood: v >= 75 ? 'happy' : v < 15 ? 'frown' : 'smile' })}</div>
        <div class="fr-b"><b>${esc(P.name)}</b><small>${P.emoji} ${esc(P.role)}</small><div class="tr">${esc(P.roleId)}</div>
          <div class="meter"><i style="width:${v}%"></i><span>💛 ${v} · ${bondName(v)}</span></div>
          <p class="fr-bio">${esc(P.bio)}</p><div class="tr">${esc(P.bioId)}</div>
          <div class="fr-st">${STORIES[f].map((s, i) => Save.data.stories[f + i] ? `<button class="chip st-open" data-f="${f}" data-i="${i}">📸 ${esc(s.title)}${(Save.data.storyRead || {})[f + i] ? '' : ' <em>NEW</em>'}</button>` : `<span class="chip locked">🔒 ${s.at} 💛</span>`).join('')}</div></div></div>`;
    }).join('')}
    <h3 class="sq-h">Other contacts</h3>
    <div class="others">${Object.keys(CAST).filter((k) => !CAST[k].friend).map((k) => `<div class="oc"><span>${face(k)}</span><b>${esc(CAST[k].short)}</b><small>${esc(CAST[k].role)}</small><em>${CAST[k].formal === 2 ? '🎩 formal' : CAST[k].formal === 1 ? '🙏 polite' : '😎 casual'}</em></div>`).join('')}</div>`;
  appShell('🫶 Squad', body);
  $$('.st-open').forEach((b) => b.onclick = () => story(b.dataset.f, +b.dataset.i));
}
async function story(f, i) {
  const st = STORIES[f][i];
  const card = UI.modal(`<div class="story"><div class="sty-h">${face(f)}<div><small>Friend story · ${esc(CAST[f].short)}</small><h2>📸 ${esc(st.title)}</h2><div class="tr" style="display:block">${esc(st.titleId)}</div></div></div>
    <div class="sty-log" id="sty-log"></div></div>`, { cls: 'wide' });
  Save.data.storyRead = Save.data.storyRead || {};
  const firstTime = !Save.data.storyRead[f + i];
  const log = $('#sty-log', card);
  for (const l of st.lines) {
    if ($('#modal').classList.contains('hidden')) return;
    const mine = l.m === 'me';
    const inner = l.sticker ? `<div class="sticker">${esc(l.sticker)}</div>` : l.vn ? `<div class="bub vn">${vnHtml(l.vn, l.m)}<div class="vn-tx">${Rich.html(l.vn)}</div>${l.tr ? `<div class="tr">${esc(l.tr)}</div>` : ''}</div>` : `<div class="bub">${Rich.html(l.t)}${l.tr ? `<div class="tr">${esc(l.tr)}</div>` : ''}</div>`;
    log.insertAdjacentHTML('beforeend', `<div class="msg ${mine ? 'out' : 'in'} pop-in">${inner}</div>`);
    log.scrollTop = log.scrollHeight;
    Sound.play(mine ? 'out' : 'in');
    await wait(900);
  }
  if (firstTime) {
    Save.data.storyRead[f + i] = 1; Save.save(); addXP(15);
    log.insertAdjacentHTML('beforeend', '<div class="sys pop-in">💖 Story complete · +15 XP</div>');
    log.scrollTop = log.scrollHeight;
  }
}

/* ---------- episode intro ---------- */
function epIntro(ep) {
  if (!ep) return;
  Rich.ep = ep;
  const mechs = [...new Set(ep.script.filter((b) => b.task).map((b) => b.task))];
  const card = UI.modal(`<div class="ep-in" style="--wc:${ep.color || '#7c5cff'}">
    <small>Chapter ${ep.ch} · ${esc(CHAPTERS[ep.ch].name)} · Episode ${EPISODES.indexOf(ep) + 1}</small>
    <h2>${ep.icon} ${esc(ep.title)}</h2><div class="tr" style="display:block">${esc(ep.titleId)}</div>
    <p>${Rich.html(ep.intro)}</p><div class="tr">${esc(ep.introId)}</div>
    <div class="ep-focus">🎯 <b>${esc(ep.focus)}</b><div class="tr" style="display:block">${esc(ep.focusId)}</div></div>
    <div class="ep-mech">${mechs.map((m) => `<span>${MECH[m].icon} ${MECH[m].name}</span>`).join('')}</div>
    <div class="ep-cast">${(ep.cast || []).map((c) => `<span title="${esc(who(c).name)}">${face(c)}</span>`).join('')}</div>
    ${Save.data.settings.relaxed ? '<p class="small">🐢 Relaxed mode is on: no reply timers.</p>' : '<p class="small">⏱ Replies have a timer. Turn on 🐢 Relaxed mode in Settings for no timers.</p>'}
    <button class="btn primary big" id="ep-go">Open chat ›</button></div>`, { cls: '' });
  $('#ep-go', card).onclick = () => { UI.close(); startEpisode(ep); };
}

/* ---------- the episode runner ---------- */
function startEpisode(ep) {
  Rich.ep = ep;
  const g = {
    ep, sk: {}, review: [], combo: 0, maxCombo: 0, meters: {}, timers: [], formalAll: true, formalSeen: false,
    add(skill, got, max) { const k = this.sk[skill] || (this.sk[skill] = [0, 0]); k[0] += got; k[1] += max; updateHud(); },
    miss(r) { this.review.push({ where: r.where, q: Rich.plain(r.q), yours: Rich.plain(r.yours), best: Rich.plain(r.best), why: Rich.plain(r.why || '') }); },
    streak(s) {
      if (s === 2) { this.combo++; this.maxCombo = Math.max(this.maxCombo, this.combo); } else this.combo = 0;
      const c = $('#ch-combo');
      if (c) { c.classList.toggle('hidden', this.combo < 2); $('b', c).textContent = this.combo; c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump'); }
      if (this.combo >= 3 && this.combo % 3 === 0) { Sound.play('combo'); UI.toast(`🔥 Combo ×${this.combo}! You’re on fire.`, '', '🔥'); }
      if (this.combo >= 8) award('combo');
    },
    meter(id, d) {
      if (!CAST[id] || !CAST[id].friend) return;
      const real = changeMeter(id, d);
      this.meters[id] = (this.meters[id] || 0) + real;
      const h = $('#chat-h'); const r = h ? h.getBoundingClientRect() : { left: 0, width: 300, bottom: 80 };
      if (real) { UI.floatXP(`${real > 0 ? '💛 +' : '💔 '}${real} ${CAST[id].short}`, r.left + r.width * 0.5, r.bottom + 26, real < 0); Sound.play(real > 0 ? 'heart' : 'heartdown'); }
    },
  };
  G = g;
  UI.show('chat');
  Chat.open(ep.chat);
  updateHud();
  Music.setMood(ep.mood || 'chill');
  UI.banner(`Chapter ${ep.ch} · ${CHAPTERS[ep.ch].name}`, ep.icon + ' ' + ep.title, ep.focus, ep.color || '#7c5cff');
  runEpisode(g);
}
async function runEpisode(g) {
  await wait(1300);
  for (const b of g.ep.script) {
    if (G !== g) return;
    if (b.task) await MECHS[b.task](b); else await Chat.beat(b);
    if (G !== g) return;
  }
  await wait(900);
  if (G === g) showReport(g);
}
function runPct(g = G) {
  if (!g) return 0;
  let got = 0, max = 0;
  Object.values(g.sk).forEach(([a, m]) => { got += a; max += m; });
  return max ? clamp(Math.round((got / max) * 100), 0, 100) : 0;
}
function updateHud() { const s = $('#ch-score'); if (s && G) s.textContent = runPct() + '%'; }
function leaveEpisode() {
  UI.modal(`<div class="center"><h3>Leave this chat?</h3><p>Your progress in this episode will be lost.</p><p class="tr" style="display:block">Progres episode ini akan hilang.</p>
    <div class="row-btns center"><button class="btn ghost" id="lv-no">Stay</button><button class="btn primary" id="lv-yes">Leave</button></div></div>`);
  $('#lv-no').onclick = () => UI.close();
  $('#lv-yes').onclick = () => { UI.close(); quitEpisode(); showChats(); };
}
function quitEpisode() {
  if (G) G.timers.forEach(clearInterval);
  $$('.swipe-wrap').forEach((w) => w.remove());
  Voice.stop(); G = null; Music.setMood('chill');
}

/* ---------- recap report ---------- */
function showReport(g) {
  const ep = g.ep, pct = runPct(g);
  const stars = pct >= 90 ? 3 : pct >= 70 ? 2 : pct >= 50 ? 1 : 0;
  const firstClear = !Save.data.stars[ep.id] && stars > 0;
  const xp = Math.round(pct * 0.6) + stars * 10 + (firstClear ? 20 : 0);
  Save.data.stars[ep.id] = Math.max(Save.data.stars[ep.id] || 0, stars);
  Save.data.best[ep.id] = Math.max(Save.data.best[ep.id] || 0, pct);
  Save.data.played = (Save.data.played || 0) + 1; Save.save();
  addXP(xp);
  award('first');
  if (stars === 3) award('three');
  if (g.formalSeen && g.formalAll) award('formal');
  if (EPISODES.filter((e) => e.ch === 3).every((e) => Save.data.stars[e.id] >= 1)) award('ch3');
  if (EPISODES.every((e) => Save.data.stars[e.id] === 3)) award('legend');
  g.timers.forEach(clearInterval);
  G = null;
  const idx = EPISODES.indexOf(ep), next = EPISODES[idx + 1];
  const nextOpen = next && epOpen(next);
  const msg = stars === 3 ? 'Legendary texting! 💬✨' : stars === 2 ? 'Great chat! Your squad likes you.' : stars === 1 ? 'Not bad, new kid! Replay for more stars.' : 'Awkward… 😬 Try again — you need 50% to unlock the next chat.';
  $('#scr-report').innerHTML = `<div class="rep">
    <div class="rep-top" style="--wc:${ep.color || '#7c5cff'}"><small>Episode recap · Chapter ${ep.ch}</small><h2>${ep.icon} ${esc(ep.title)}</h2>
      <div class="rep-stars">${[1, 2, 3].map((i) => `<i class="${i <= stars ? 'on' : ''}" style="animation-delay:${i * 0.25}s">★</i>`).join('')}</div>
      <div class="rep-pct">${pct}%</div><p>${msg}</p><div class="rep-xp">+${xp} XP${firstClear ? ' · first clear bonus' : ''} · best combo 🔥${g.maxCombo}</div></div>
    <h3>Skills</h3>
    <div class="rep-sk">${Object.entries(g.sk).map(([k, [a, m]]) => { const p = m ? Math.round(a / m * 100) : 0; return `<div class="sk"><span>${SKILLS[k].icon} ${SKILLS[k].name}<small>${SKILLS[k].id}</small></span><div class="bar"><i style="width:${p}%"></i></div><b>${p}%</b></div>`; }).join('')}</div>
    <h3>Friendship</h3>
    <div class="rep-fr">${Object.keys(g.meters).length ? Object.entries(g.meters).map(([f, d]) => `<div class="rf ${d >= 0 ? 'up' : 'down'}">${face(f)}<b>${esc(CAST[f].short)}</b><span>${d >= 0 ? '💛 +' : '💔 '}${d}</span><small>${meterOf(f)}/100</small></div>`).join('') : '<p class="small">No friendship changes.</p>'}</div>
    <h3>Mistakes to learn from <small>(${g.review.length})</small></h3>
    ${g.review.length ? `<div class="rep-mis">${g.review.map((r) => `<div class="mis"><small>${esc(r.where)}</small><div class="mq">${esc(r.q)}</div>
      <div class="my">✗ ${esc(r.yours)}</div><div class="bt">✓ ${esc(r.best)}</div>${r.why ? `<div class="why">🇮🇩 ${esc(r.why)}</div>` : ''}</div>`).join('')}</div>` : '<p class="perfect">🎉 No mistakes at all. Perfect texting!</p>'}
    <div class="rep-btns"><button class="btn ghost" id="rp-again">↻ Replay</button><button class="btn ghost" id="rp-chats">💬 Chats</button>${nextOpen ? `<button class="btn primary" id="rp-next">Next: ${next.icon} ${esc(next.title)} ›</button>` : ''}</div>
  </div>`;
  UI.show('report');
  Music.setMood('chill');
  if (stars >= 2) { UI.confetti(stars === 3 ? 110 : 60); Sound.play('fanfare'); } else if (stars === 1) Sound.play('level'); else Sound.play('sad');
  $('#rp-again').onclick = () => epIntro(ep);
  $('#rp-chats').onclick = showChats;
  const n = $('#rp-next'); if (n) n.onclick = () => epIntro(next);
}

/* ---------- handbook, word bank, badges, settings ---------- */
function handbook(open) {
  const card = UI.modal(`<div class="hb"><h2>📖 Handbook <small>Suggestion &amp; Offering</small></h2>
    <div class="hb-tabs">${HANDBOOK.map((h, i) => `<button class="chip${(open ? h.id === open : i === 0) ? ' on' : ''}" data-i="${i}">${h.icon} ${esc(h.title)}</button>`).join('')}</div>
    <div class="hb-body" id="hb-body"></div></div>`, { cls: 'wide' });
  const show = (i) => { $('#hb-body', card).innerHTML = `<h3>${HANDBOOK[i].icon} ${esc(HANDBOOK[i].title)}</h3>${HANDBOOK[i].html}`; $$('.hb-tabs .chip', card).forEach((c) => c.classList.toggle('on', +c.dataset.i === i)); };
  $$('.hb-tabs .chip', card).forEach((c) => c.onclick = () => show(+c.dataset.i));
  show(Math.max(0, HANDBOOK.findIndex((h) => h.id === open)));
}
function wordBank() {
  const keys = Object.keys(Save.data.words).sort();
  UI.modal(`<div class="wb"><h2>📚 Word Bank <small>${keys.length} collected</small></h2>
    <p class="tr" style="display:block">Ketuk kata bergaris titik-titik di dalam chat untuk mengumpulkannya.</p>
    ${keys.length ? `<div class="wb-list">${keys.map((k) => { const v = Rich.vocabFor(k); return v ? `<div class="wb-it"><b>${esc(k)}</b> ${UI.say(k)}<span>${esc(v.d)}</span><em>🇮🇩 ${esc(v.id)}</em></div>` : ''; }).join('')}</div>` : '<p class="center">No words yet. Tap the <span class="vw">dotted words</span> in the chats!</p>'}
    <h3>Key terms</h3><div class="wb-list">${Object.entries(GLOSSARY).slice(0, 7).map(([k, v]) => `<div class="wb-it"><b>${Rich.html('[[' + k + ']]')}</b><span>${esc(v.d)}</span><em>🇮🇩 ${esc(v.id)}</em></div>`).join('')}</div></div>`, { cls: 'wide' });
}
function badges() {
  UI.modal(`<div class="bd"><h2>🏅 Badges</h2><div class="bd-grid">${Object.entries(BADGES).map(([id, b]) => `<div class="bd-it ${Save.data.badges[id] ? 'on' : ''}"><span>${b.icon}</span><b>${esc(b.name)}</b><small>${esc(b.d)}</small></div>`).join('')}</div>
    <h3>Levels</h3><div class="ladder">${RANKS.map((r) => `<span class="${Save.data.xp >= r[0] ? 'on' : ''}">${r[2]} ${r[1]}<small>${r[0]} XP</small></span>`).join('')}</div></div>`, { cls: 'wide' });
}
function settings() {
  const s = Save.data.settings;
  const card = UI.modal(`<div class="set"><h2>⚙️ Settings</h2>
    ${[['sound', '🔊 Sound effects'], ['music', '🎵 Lo-fi music'], ['voice', '🗣️ Voice notes (text-to-speech)'], ['tr', '🇮🇩 Indonesian translations'], ['relaxed', '🐢 Relaxed mode: no reply timers']].map(([k, l]) => `<label class="sw"><input type="checkbox" data-k="${k}" ${s[k] ? 'checked' : ''}><span class="tg"></span> ${l}</label>`).join('')}
    <label class="sw"><input type="checkbox" id="set-unlock" ${Save.data.unlockAll ? 'checked' : ''}><span class="tg"></span> 👩‍🏫 Teacher mode: unlock all episodes</label>
    <div class="row-btns"><button class="btn ghost" id="set-prof">✏️ Edit profile</button><button class="btn ghost danger" id="set-reset">Reset all progress</button></div></div>`);
  $$('[data-k]', card).forEach((c) => c.onchange = () => {
    s[c.dataset.k] = c.checked; Save.save();
    if (c.dataset.k === 'music' || c.dataset.k === 'sound') { if (s.music && s.sound) Music.start(); else Music.stop(); }
    if (c.dataset.k === 'tr') UI.setTr(c.checked);
    if (c.dataset.k === 'voice' && !c.checked) Voice.stop();
  });
  $('#set-unlock', card).onchange = (e) => { Save.data.unlockAll = e.target.checked; Save.save(); if (document.body.dataset.scr === 'home') showHome(); };
  $('#set-prof', card).onclick = () => { UI.close(); profile(false); };
  $('#set-reset', card).onclick = () => { if (confirm('Reset all progress? This cannot be undone.')) { UI.close(); profile(true); } };
}

/* ---------- boot ---------- */
function boot() {
  Save.load();
  sortEps();
  UI.setTr(Save.data.settings.tr);
  const tick = () => { const t = $('#st-time'); if (t) t.textContent = clock(); const l = $('#lk-time'); if (l) l.textContent = clock(); };
  tick(); setInterval(tick, 20000);
  $('#st-tr').onclick = () => UI.setTr(!Save.data.settings.tr);
  $('#homebar').onclick = () => { if (G) leaveEpisode(); else if (Hotline.on) Hotline.quit(); else if (Save.data.name) showHome(); };
  showLock();
}
if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('DOMContentLoaded', boot);
