'use strict';
/* ============================================================
   MAIN: lock screen, profile, first-time guide, home screen,
         chats list, squad app & friend stories, episode runner
         (with resume), recap report, handbook, word bank,
         badges, settings, boot
   ============================================================ */
const SCHOOL = 'SMA Lentera Nusantara';
const epOpen = (ep) => {
  if (Save.data.unlockAll) return true;
  const i = EPISODES.indexOf(ep);
  return i === 0 || (Save.data.stars[EPISODES[i - 1].id] || 0) >= 1 || (Save.data.stars[ep.id] || 0) >= 1;
};
const sortEps = () => EPISODES.sort((a, b) => a.ch - b.ch || a.n - b.n);
const epTasks = (ep) => ep.script.filter((b) => b.task).length;
const resumable = () => { const r = Save.data.run, ep = r && EPISODES.find((e) => e.id === r.id); return ep && r.i > 0 && r.i < ep.script.length && r.done > 0 ? ep : null; };

/* ---------- lock screen (title) ---------- */
function showLock() {
  Music.stop();
  const notifs = [['dinda', 'X-3 Squad', 'Dinda: Welcome to X-3!! Say hi to everyone'], ['bima', 'Bima', 'bro r u the new kid?? do u like bakso'], ['ratna', 'Mrs. Ratna Kusuma', 'Good morning. Please read the MPLS schedule.']];
  const named = !!Save.data.name;
  $('#scr-lock').innerHTML = `<div class="lock">
    <div class="lk-clock"><div class="lk-time" id="lk-time">${clock()}</div><div class="lk-date">${longDate()}</div></div>
    <div class="lk-logo">${logoSvg()}<h1>Squad<b>Chat</b></h1><p>Suggestions &amp; Offers · Bahasa Inggris SMA</p></div>
    <div class="lk-notifs" aria-hidden="true">${notifs.map(([id, app, t], i) => `<div class="lk-n" style="animation-delay:${0.2 + i * 0.25}s"><span>${face(id, { mood: ['happy', 'laugh', 'smile'][i] })}</span><div><small>${esc(app)} · now</small>${esc(t)}</div></div>`).join('')}</div>
    <div class="lk-act"><button class="btn primary big" id="lk-go">${named ? 'Masuk · ' + esc(Save.data.name.split(' ')[0]) : 'Mulai'} ${ico('next')}</button>
    ${named ? '<button class="lk-new" id="lk-new">Murid baru? Mulai dari awal</button>' : ''}</div></div>`;
  UI.show('lock');
  $('#lk-go').onclick = () => { Sound.init(); Sound.play('unlock'); Music.start('chill'); if (Save.data.name) enter(); else profile(true); };
  const n = $('#lk-new'); if (n) n.onclick = () => { Sound.init(); profile(true); };
}
function enter() { showHome(); if (!Save.data.guide) guide(); }

/* ---------- profile ---------- */
function profile(fresh = false) {
  let look = fresh ? 0 : (Save.data.look || 0) % LOOKS.length;
  const had = fresh && !!Save.data.name;
  const card = UI.modal(`<div class="prof"><h2>Set up your profile</h2>
    <p class="small">Kamu murid pindahan baru di kelas <b>X-3</b>, ${SCHOOL}. Ketik namamu dan pilih foto profil.</p>
    <label>Nama <input id="pf-name" maxlength="24" value="${fresh ? '' : esc(Save.data.name)}" placeholder="mis. Nadia Putri" autocomplete="off" autocapitalize="words" enterkeyhint="done"></label>
    <div class="looks" role="group" aria-label="Foto profil">${LOOKS.map((l, i) => `<button class="look${i === look ? ' on' : ''}" data-i="${i}" aria-label="Foto ${i + 1}" aria-pressed="${i === look}">${avatar(l, { bg: '#4a4486' })}</button>`).join('')}</div>
    ${had ? '<p class="warn">Perhatian: profil baru menghapus semua progres yang tersimpan.</p>' : ''}
    <button class="btn primary big" id="pf-go">${had ? 'Hapus progres & mulai baru' : 'Simpan'} ${ico('next')}</button></div>`, { close: !!Save.data.name, label: 'Profil' });
  $$('.look', card).forEach((b) => b.onclick = () => { look = +b.dataset.i; $$('.look', card).forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); });
  const inp = $('#pf-name', card);
  if (window.matchMedia && window.matchMedia('(hover: hover)').matches) inp.focus();
  const go = () => {
    const nm = inp.value.trim().replace(/\s+/g, ' ').replace(/[<>]/g, '').replace(/(^|[\s-])\p{L}/gu, (c) => c.toUpperCase());
    if (nm.length < 2) { inp.classList.add('shake'); inp.focus(); setTimeout(() => inp.classList.remove('shake'), 500); return; }
    if (fresh) Save.data = freshData(Save.data.settings);
    Save.data.name = nm; Save.data.look = look; Save.save();
    UI.close(); Music.start('chill'); enter();
  };
  $('#pf-go', card).onclick = go;
  inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
}

/* ---------- first-time guide ---------- */
function guide() {
  Save.data.guide = true; Save.save();
  const pages = [
    [coverSvg('ep01'), 'Selamat datang di X-3!', 'Kamu murid baru. Berteman lewat chat, dalam bahasa Inggris: beri <b>saran</b> dan tawarkan <b>bantuan</b> dengan kata yang tepat.'],
    [`<div class="gd-faces">${Art.bust(CAST.bima.look, 'love')}${Art.bust(CAST.kezia.look, 'cry')}</div>`, 'Temanmu bereaksi', 'Balasan yang benar dan ramah menaikkan meter pertemanan. Balasan kasar atau salah tata bahasa menurunkannya. Meter 40 dan 75 membuka cerita rahasia.'],
    [`<div class="gd-tools"><span class="tool">${ico('trans')}<small>Arti</small></span><span class="tool">${ico('book')}<small>Rumus</small></span><span class="gd-w"><span class="vw">schedule</span></span></div>`, 'Bingung? Ada bantuan', '<b>Arti</b> menampilkan terjemahan. <b>Rumus</b> membuka pola kalimat. Kata bergaris titik-titik bisa diketuk.'],
    [`<div class="gd-faces">${Art.bust(CAST.raka.look, 'think')}${Art.bust(CAST.dinda.look, 'happy')}</div>`, 'Salah itu bagian dari belajar', 'Soal yang salah tersimpan di <b>Practice</b>. Ulangi di sana sampai kamu menguasainya.'],
  ];
  let i = 0;
  const show = () => {
    const [art, h, p] = pages[i], last = i === pages.length - 1;
    const card = UI.modal(`<div class="guide"><div class="gd-art">${art}</div><h2>${h}</h2><p>${p}</p><div class="gd-dots" aria-hidden="true">${pages.map((x, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div>
      <div class="row-btns"><button class="btn ghost" id="gd-skip">${last ? 'Lihat Home' : 'Lewati'}</button><button class="btn primary" id="gd-next">${last ? 'Mulai episode 1' : 'Lanjut'} ${ico('next')}</button></div></div>`, { label: 'Panduan' });
    $('#gd-skip', card).onclick = () => UI.close();
    $('#gd-next', card).onclick = () => { if (last) { UI.close(); epIntro(EPISODES[0]); } else { i++; show(); } };
  };
  show();
}

/* ---------- home screen ---------- */
function nextEpisode() { return resumable() || EPISODES.find((e) => epOpen(e) && !Save.data.stars[e.id]) || EPISODES.find((e) => epOpen(e) && (Save.data.stars[e.id] || 0) < 3) || EPISODES[0]; }
function showHome() {
  G = null; Rich.ep = null; Music.setMood('chill'); UI.side({ id: null });
  const D = Save.data, rk = rankOf(D.xp), prog = rk.next ? Math.round((D.xp - rk.from) / (rk.next - rk.from) * 100) : 100;
  const unread = EPISODES.filter((e) => epOpen(e) && !D.stars[e.id]).length, nx = nextEpisode(), cont = resumable() === nx, miss = Practice.count();
  const newStories = FRIENDS.reduce((n, f) => n + STORIES[f].filter((s, i) => D.stories[f + i] && !D.storyRead[f + i]).length, 0);
  const got = EPISODES.reduce((n, e) => n + (D.stars[e.id] || 0), 0);
  const apps = [['chats', 'Chats', 'Episode', unread], ['practice', 'Practice', 'Latihan', miss], ['hotline', 'Hotline', 'Arcade', 0], ['squad', 'Squad', 'Teman', newStories], ['book', 'Handbook', 'Rumus', 0], ['words', 'Words', 'Kosakata', 0], ['badges', 'Badges', 'Lencana', 0], ['settings', 'Settings', 'Pengaturan', 0]];
  $('#scr-home').innerHTML = `<div class="home">
    <div class="hm-top"><button class="hm-me" data-app="profile" aria-label="Ubah profil"><span class="hm-av">${face('me', { mood: 'happy' })}</span><span class="hm-b"><b>${esc(D.name)}</b><span>${rk.icon}${rk.name} · ${D.xp} XP</span><span class="bar"><i style="width:${prog}%"></i></span></span></button>
      <div class="hm-stars">★ ${got}<small>/${EPISODES.length * 3}</small></div>${UI.trBtn()}</div>
    <button class="widget" id="hm-next">${coverSvg(nx.id)}<span class="wd-b"><small>${cont ? `Lanjutkan · tugas ${D.run.done + 1} dari ${epTasks(nx)}` : D.stars[nx.id] ? 'Ulangi untuk 3 bintang' : 'Episode berikutnya'} · Chapter ${nx.ch}</small><b>${esc(nx.title)}</b><span>${esc(nx.focusId)}</span></span><span class="wd-go">${ico('play')}</span></button>
    ${miss ? `<button class="prac-card" data-app="practice"><span class="pc-ic">${ico('practice')}</span><span><b>${miss} soal perlu diulang</b><small>Latihan singkat tanpa timer</small></span>${ico('next')}</button>` : ''}
    <button class="squad-row" data-app="squad" aria-label="Meter pertemanan">${FRIENDS.map((f) => { const v = meterOf(f); return `<span class="sq-mini"><span class="sq-av">${face(f, { mood: v >= 60 ? 'happy' : v < 15 ? 'sad' : 'smile' })}</span><i style="--m:${v}%;--c:${CAST[f].color}"></i><small>${v}</small></span>`; }).join('')}</button>
    <div class="apps">${apps.map(([id, nm, sub, b]) => `<button class="app" data-app="${id}"><span class="app-ic ic-${id}">${ico(id)}${b ? `<em>${b > 99 ? '99+' : b}</em>` : ''}</span><b>${nm}</b><small>${sub}</small></button>`).join('')}</div>
  </div>`;
  UI.show('home');
  $('#hm-next').onclick = () => epIntro(nx);
  $$('#scr-home [data-app]').forEach((b) => b.onclick = () => openApp(b.dataset.app));
}
function openApp(id) {
  ({ chats: showChats, squad: showSquad, hotline: () => Hotline.start(), practice: () => Practice.menu(), book: () => handbook(), words: wordBank, badges, settings, profile: () => profile(false) }[id] || showHome)();
}
function appShell(title, body, back = showHome) {
  $('#scr-app').innerHTML = `<header class="app-h"><button class="ch-back" id="app-back" aria-label="Kembali">${ico('back')}</button><h2>${title}</h2>${UI.trBtn()}</header><div class="app-body">${body}</div>`;
  UI.show('app');
  $('#app-back').onclick = back;
}

/* ---------- chats list = level select ---------- */
function showChats() {
  sortEps();
  const D = Save.data;
  const body = [1, 2, 3].map((ch) => `<section class="chap"><h3>Chapter ${ch} · ${esc(CHAPTERS[ch].name)}<small>${esc(CHAPTERS[ch].sub)}</small><span class="tr">${esc(CHAPTERS[ch].subId)}</span></h3>
    ${EPISODES.filter((e) => e.ch === ch).map((e) => {
      const open = epOpen(e), st = D.stars[e.id] || 0, cont = resumable() === e;
      return `<button class="ep-row${open ? '' : ' locked'}" data-id="${e.id}" ${open ? '' : 'disabled'}>
        <span class="er-cov">${coverSvg(e.id)}${open ? '' : `<span class="er-lock">${ico('lock')}</span>`}</span>
        <span class="er-b"><small>Episode ${EPISODES.indexOf(e) + 1}${cont ? ' · belum selesai' : ''}</small><b>${esc(e.title)}</b><span class="er-f">${open ? esc(e.focusId) : 'Selesaikan episode sebelumnya (minimal 1 bintang)'}</span>
          <span class="er-s">${open ? (cont ? `<span class="dot go">LANJUTKAN</span>` : st ? `${UI.stars(st)}<em>${D.best[e.id] || 0}%</em>` : D.best[e.id] != null ? `<em>${D.best[e.id]}% · coba lagi</em>` : '<span class="dot">BARU</span>') : ''}</span></span></button>`;
    }).join('')}</section>`).join('')
    + `<label class="sw teacher"><input type="checkbox" id="x-unlock" ${D.unlockAll ? 'checked' : ''}><span class="tg"></span> ${ico('teacher')} Mode guru: buka semua episode</label>
    <p class="small center">Semua tokoh, sekolah, dan merek di game ini fiktif.</p>`;
  appShell('Chats', body);
  $$('.ep-row').forEach((b) => b.onclick = () => epIntro(EPISODES.find((e) => e.id === b.dataset.id)));
  $('#x-unlock').onchange = (e) => { D.unlockAll = e.target.checked; Save.save(); const y = $('#scr-app').scrollTop; showChats(); $('#scr-app').scrollTop = y; };
}

/* ---------- squad app: friendship meters & friend stories ---------- */
function showSquad() {
  const D = Save.data;
  const body = `<p class="small">Good suggestions and kind offers raise a friend’s meter. Reach <b>40</b> and <b>75</b> to unlock friend stories.<span class="tr">Saran yang tepat dan tawaran yang baik menaikkan meter pertemanan. Capai 40 dan 75 untuk membuka cerita.</span></p>
    ${FRIENDS.map((f) => {
      const P = CAST[f], v = meterOf(f);
      return `<div class="fr-card" style="--fc:${P.color}"><div class="fr-av">${Art.bust(P.look, v >= 75 ? 'love' : v >= 40 ? 'happy' : v < 15 ? 'sad' : 'smile')}</div>
        <div class="fr-b"><b>${esc(P.name)}</b><small>${esc(P.role)}</small><div class="tr">${esc(P.roleId)}</div>
          <div class="meter"><i style="width:${v}%"></i><u style="left:40%"></u><u style="left:75%"></u><span>${ico('heart')} ${v} · ${bondName(v)}</span></div>
          <p class="fr-bio">${esc(P.bio)}</p><div class="tr">${esc(P.bioId)}</div>
          <div class="fr-st">${STORIES[f].map((s, i) => D.stories[f + i] ? `<button class="chip st-open" data-f="${f}" data-i="${i}">${ico('camera')} ${esc(s.title)}${D.storyRead[f + i] ? '' : ' <em>BARU</em>'}</button>` : `<span class="chip locked">${ico('lock')} Cerita di ${s.at}</span>`).join('')}</div></div></div>`;
    }).join('')}
    <h3 class="sq-h">Other contacts</h3>
    <div class="others">${Object.keys(CAST).filter((k) => !CAST[k].friend).map((k) => `<div class="oc"><span>${face(k)}</span><b>${esc(CAST[k].short)}</b><small>${esc(CAST[k].role)}</small><em>${CAST[k].formal === 2 ? 'formal' : CAST[k].formal === 1 ? 'sopan' : 'santai'}</em></div>`).join('')}</div>`;
  appShell('Squad', body);
  $$('.st-open').forEach((b) => b.onclick = () => story(b.dataset.f, +b.dataset.i));
}
async function story(f, i) {
  const st = STORIES[f][i], D = Save.data;
  const card = UI.modal(`<div class="story"><div class="sty-h">${face(f, { mood: 'happy' })}<div><small>Friend story · ${esc(CAST[f].short)}</small><h2>${esc(st.title)}</h2><div class="tr on">${esc(st.titleId)}</div></div></div>
    <div class="sty-log" id="sty-log" aria-live="polite"></div></div>`, { cls: 'wide', label: 'Friend story', onClose: () => { if (document.body.dataset.scr === 'app') showSquad(); } });
  const firstTime2 = !D.storyRead[f + i], log = $('#sty-log', card);
  for (const l of st.lines) {
    if (!log.isConnected || $('#modal').classList.contains('hidden')) return;
    const mine = l.m === 'me';
    const inner = l.sticker ? `<div class="sticker">${stickerSvg(l.sticker, l.m)}</div>` : l.vn ? `<div class="bub vn">${vnHtml(l.vn, l.m)}<div class="vn-tx">${Rich.html(l.vn)}</div>${l.tr ? `<div class="tr">${esc(l.tr)}</div>` : ''}</div>` : `<div class="bub">${Rich.html(l.t)}${l.tr ? `<div class="tr">${esc(l.tr)}</div>` : ''}</div>`;
    log.insertAdjacentHTML('beforeend', `<div class="msg ${mine ? 'out' : 'in'}">${mine || l.sticker ? '' : `<div class="m-av">${face(f, { mood: moodOf(l.t, f) })}</div>`}${inner}</div>`);
    log.scrollTop = log.scrollHeight; Sound.play(mine ? 'out' : 'in');
    await wait(1000);
  }
  if (!log.isConnected) return;
  if (firstTime2 && !D.storyRead[f + i]) { D.storyRead[f + i] = 1; Save.save(); addXP(15); }
  log.insertAdjacentHTML('beforeend', `<div class="sys pop-in">Story complete${firstTime2 ? ' · +15 XP' : ''}</div>`);
  log.scrollTop = log.scrollHeight;
}

/* ---------- episode intro ---------- */
function epIntro(ep) {
  if (!ep) return;
  Rich.ep = ep;
  const mechs = [...new Set(ep.script.filter((b) => b.task).map((b) => b.task))], cont = resumable() === ep, D = Save.data;
  const card = UI.modal(`<div class="ep-in" style="--wc:${ep.color}">
    <div class="ep-cov">${coverSvg(ep.id)}</div><small class="ep-k">Chapter ${ep.ch} · Episode ${EPISODES.indexOf(ep) + 1}</small>
    <h2>${esc(ep.title)}</h2><div class="tr on">${esc(ep.titleId)}</div>
    <p>${Rich.html(ep.intro)}</p><div class="tr">${esc(ep.introId)}</div>
    <div class="ep-focus">${ico('target')}<div><small>Tujuan belajar</small><b>${esc(ep.focusId)}</b></div></div>
    <div class="ep-mech">${mechs.map((m) => `<span>${ico(MECH[m].icon)} ${MECH[m].name}</span>`).join('')}</div>
    <label class="sw"><input type="checkbox" id="ep-rel" ${D.settings.relaxed ? 'checked' : ''}><span class="tg"></span> ${ico('turtle')} Mode Santai (tanpa timer)</label>
    ${cont ? `<button class="btn primary big" id="ep-cont">Lanjutkan (tugas ${D.run.done + 1} dari ${epTasks(ep)}) ${ico('next')}</button><button class="btn ghost big" id="ep-go">${ico('retry')} Mulai dari awal</button>` : `<button class="btn primary big" id="ep-go">Buka chat ${ico('next')}</button>`}</div>`, { label: ep.title });
  $('#ep-rel', card).onchange = (e) => { D.settings.relaxed = e.target.checked; Save.save(); };
  $('#ep-go', card).onclick = () => { UI.close(); startEpisode(ep); };
  const c = $('#ep-cont', card); if (c) c.onclick = () => { UI.close(); startEpisode(ep, D.run); };
}

/* ---------- the episode runner ---------- */
function startEpisode(ep, resume = null) {
  if (G) quitEpisode();
  Rich.ep = ep;
  const g = {
    ep, practice: !!ep.practice, sk: {}, review: [], combo: 0, maxCombo: 0, meters: {}, timers: [], formalAll: true, formalSeen: false,
    steps: ep.script.filter((b) => b.task).map((b) => ({ type: b.task, r: null })), step: 0, results: [], wrong: new Set(), missed: new Set(), mastered: 0,
    add(skill, got, max) { const k = this.sk[skill] || (this.sk[skill] = [0, 0]); k[0] += got; k[1] += max; updateHud(); },
    miss(r) { this.review.push({ type: r.type, q: Rich.plain(r.q), yours: Rich.plain(r.yours), best: Rich.plain(r.best), why: Rich.plain(r.why || '') }); },
    /* one answered question: feeds the practice list */
    result(item, s) {
      const k = item && item._k; if (!k) return;
      this.results.push({ k, s });
      if (Practice.log(k, s === 2) === 'mastered') this.mastered++;
      if (s < 2) { this.wrong.add(k); this.missed.add(k); } else this.wrong.delete(k);
    },
    streak(s) {
      if (s === 2) { this.combo++; this.maxCombo = Math.max(this.maxCombo, this.combo); } else if (s === 0) this.combo = 0;
      const c = $('#ch-combo');
      if (c) { c.classList.toggle('hidden', this.combo < 2); $('b', c).textContent = this.combo; c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump'); }
      if (this.combo >= 5 && this.combo % 5 === 0 && s === 2) { Sound.play('combo'); UI.toast(`Combo ×${this.combo}! You’re on fire.`, 'gold', ico('fire')); }
      if (this.combo >= 8 && !this.practice) award('combo');
    },
    meter(id, d) {
      if (this.practice || !CAST[id] || !CAST[id].friend) return 0;
      const real = changeMeter(id, d);
      this.meters[id] = (this.meters[id] || 0) + real;
      return real;
    },
  };
  G = g;
  $('#scr-chat').classList.remove('switching');
  let from = 0, chat = ep.chat;
  if (resume && resume.id === ep.id) {
    from = resume.i;
    ['sk', 'review', 'combo', 'maxCombo', 'meters', 'formalAll', 'formalSeen'].forEach((k) => { if (resume[k] != null) g[k] = JSON.parse(JSON.stringify(resume[k])); });
    (resume.res || []).forEach((r, i) => { if (g.steps[i]) g.steps[i].r = r; });
    g.missed = new Set(resume.missed || []);
    g.step = resume.done;
    for (let i = 0; i < from; i++) if (ep.script[i].go) chat = ep.script[i].go;
  }
  UI.show('chat');
  Chat.open(chat);
  UI.side({ id: chat.dm || (ep.cast || [])[0], mood: 'smile' });
  if (from) {
    let a = from; while (a > 0 && !ep.script[a - 1].go) a--;
    ep.script.slice(a, from).filter((b) => !b.task).slice(-5).forEach((b) => Chat.still(b));
    Chat.sys('Welcome back! Continuing the chat…', 'Selamat datang kembali! Chat dilanjutkan.');
  }
  updateHud();
  Music.setMood(ep.mood || 'chill');
  if (!g.practice) UI.banner(`Chapter ${ep.ch} · ${CHAPTERS[ep.ch].name}`, ep.title, ep.focusId, ep.color);
  runEpisode(g, from);
}
async function runEpisode(g, from = 0) {
  await gwait(from || g.practice ? 700 : 1300);
  const play = async (script, i0) => {
    for (let i = i0; i < script.length; i++) {
      const b = script[i];
      if (!b.task) { await Chat.beat(b); continue; }
      const who1 = b.to || b.from; if (who1) UI.side({ id: who1, mood: 'smile' });
      updateHud();
      const s = await MECHS[b.task](b);
      await gwait(0); // leave no old task running when the student quit
      g.steps[g.step].r = s; g.step++; updateHud();
      if (!g.practice) saveRun(g, i + 1);
    }
  };
  await play(g.ep.script, from);
  // practice: whatever is still wrong comes back once more in the same round
  for (let pass = 0; g.practice && g.wrong.size && pass < 1; pass++) {
    const again = Practice.tasks([...g.wrong]);
    again.forEach((t) => g.steps.push({ type: t.task, r: null }));
    Chat.sys('Let’s try the tricky ones again.', 'Ayo ulangi soal yang tadi salah.');
    await gwait(700);
    await play(again, 0);
  }
  await gwait(700);
  if (g.practice) { g.timers.forEach(clearInterval); G = null; Practice.report(g); } else showReport(g);
}
function saveRun(g, i) {
  if (i >= g.ep.script.length) return;
  Save.data.run = { id: g.ep.id, i, done: g.step, sk: g.sk, review: g.review, combo: g.combo, maxCombo: g.maxCombo, meters: g.meters, formalAll: g.formalAll, formalSeen: g.formalSeen, res: g.steps.slice(0, g.step).map((s) => s.r), missed: [...g.missed], at: Date.now() };
  Save.save();
}
function runPct(g = G) {
  if (!g) return 0;
  let got = 0, max = 0;
  Object.values(g.sk).forEach(([a, m]) => { got += a; max += m; });
  return max ? clamp(Math.round((got / max) * 100), 0, 100) : 0;
}
/* progress segments under the chat header (and in the strip beside the hub's Home pill) */
function updateHud() {
  const p = $('#ch-prog'); if (!p || !G) return;
  p.innerHTML = G.steps.map((s, i) => `<i class="${s.r != null ? 'r' + s.r : i === G.step ? 'now' : ''}"></i>`).join('');
  const txt = `Tugas ${Math.min(G.step + 1, G.steps.length)} dari ${G.steps.length}`;
  p.setAttribute('aria-label', txt);
  $('#hb-t').textContent = txt + (Object.keys(G.sk).length ? ` · nilai ${runPct()}%` : '');
  UI.side();
}
function leaveEpisode() {
  if (!G) { showHome(); return; }
  const prac = G.practice;
  const card = UI.modal(`<div class="center"><h3>${prac ? 'Berhenti latihan?' : 'Keluar dari chat ini?'}</h3><p>${prac ? 'Jawaban yang sudah kamu berikan tetap tersimpan.' : G.step ? 'Tugas yang sudah selesai tersimpan. Kamu bisa melanjutkannya nanti.' : 'Kamu belum menyelesaikan tugas apa pun di episode ini.'}</p>
    <div class="row-btns center"><button class="btn ghost" id="lv-yes">Keluar</button><button class="btn primary" id="lv-no">Tetap di sini</button></div></div>`, { label: 'Keluar?' });
  $('#lv-no', card).onclick = () => UI.close();
  $('#lv-yes', card).onclick = () => { UI.close(); quitEpisode(); if (prac) showHome(); else showChats(); };
}
function quitEpisode() {
  if (G) G.timers.forEach(clearInterval);
  $$('.swipe-wrap, .fx-banner').forEach((w) => w.remove());
  G = null; skips.clear(); Voice.stop(); Chat.idle(); Music.setMood('chill');
  $('#scr-chat').classList.remove('switching'); $('#hb-t').textContent = '';
}

/* ---------- recap report ---------- */
const misList = (list) => `<div class="rep-mis">${list.map((r) => `<div class="mis"><small>${MECH[r.type] ? `${ico(MECH[r.type].icon)} ${MECH[r.type].name}` : `${ico('hotline')} Hotline`}</small><div class="mq">${esc(r.q)}</div>
  <div class="my">${ico('close')}<span>${esc(r.yours)}</span></div><div class="bt">${ico('check')}<span>${esc(r.best)}</span></div>${r.why ? `<div class="why">${esc(r.why)}</div>` : ''}</div>`).join('')}</div>`;
function showReport(g) {
  const ep = g.ep, pct = runPct(g), D = Save.data;
  const stars = pct >= 90 ? 3 : pct >= 70 ? 2 : pct >= 50 ? 1 : 0;
  const prev = D.stars[ep.id] || 0, firstClear = !prev && stars > 0, newBest = pct > (D.best[ep.id] || 0);
  const xp = Math.round(pct * 0.6) + stars * 10 + (firstClear ? 20 : 0);
  D.stars[ep.id] = Math.max(prev, stars);
  D.best[ep.id] = Math.max(D.best[ep.id] || 0, pct);
  D.played = (D.played || 0) + 1; D.run = null; Save.save();
  addXP(xp);
  award('first');
  if (stars === 3) award('three');
  if (g.formalSeen && g.formalAll) award('formal');
  if (EPISODES.filter((e) => e.ch === 3).every((e) => D.stars[e.id] >= 1)) award('ch3');
  if (EPISODES.every((e) => D.stars[e.id] === 3)) award('legend');
  g.timers.forEach(clearInterval);
  G = null; $('#hb-t').textContent = '';
  const next = EPISODES[EPISODES.indexOf(ep) + 1], nextOpen = next && epOpen(next);
  const msg = stars === 3 ? 'Legendary texting!' : stars === 2 ? 'Great chat! Your squad likes you.' : stars === 1 ? 'Not bad, new kid!' : 'Awkward… Try again!';
  const need = stars === 3 ? '' : `Butuh ${stars === 2 ? 90 : stars === 1 ? 70 : 50}% untuk ${stars === 0 ? '1 bintang dan membuka episode berikutnya' : stars + 1 + ' bintang'}.`;
  const weak = Object.entries(g.sk).map(([k, [a, m]]) => [k, m ? a / m : 1]).sort((a, b) => a[1] - b[1])[0];
  const lead1 = Object.entries(g.meters).sort((a, b) => b[1] - a[1])[0], star = (lead1 && lead1[0]) || (ep.cast || ['dinda'])[0];
  const keys = [...g.missed].filter((k) => D.miss[k]);
  $('#scr-report').innerHTML = `<div class="rep">
    <div class="rep-top" style="--wc:${ep.color}"><div class="rep-in"><small>Episode recap</small><h2>${esc(ep.title)}</h2>
      <div class="rep-face">${Art.bust(CAST[star].look, ['cry', 'think', 'happy', 'love'][stars])}</div>
      <div class="rep-stars" role="img" aria-label="${stars} dari 3 bintang">${[1, 2, 3].map((i) => `<i class="${i <= stars ? 'on' : ''}" style="animation-delay:${i * 0.35}s"><svg viewBox="0 0 40 40" aria-hidden="true">${star5(20, 21, 16, 'currentColor')}</svg></i>`).join('')}</div>
      <div class="rep-pct">${pct}%${newBest && prev ? '<em>rekor baru</em>' : ''}</div><p>${msg}</p>${need ? `<p class="rep-need">${need}</p>` : ''}<div class="rep-xp">+${xp} XP${firstClear ? ' (bonus pertama +20)' : ''} · combo ×${g.maxCombo}</div></div></div>
    <div class="rep-btns">${nextOpen && stars ? `<button class="btn primary" id="rp-next">Episode berikutnya ${ico('next')}</button>` : ''}<button class="btn ${nextOpen && stars ? 'ghost' : 'primary'}" id="rp-again">${ico('retry')} Main lagi</button><button class="btn ghost" id="rp-chats">${ico('chats')} Chats</button></div>
    ${weak && weak[1] < 0.85 ? `<div class="rep-tip">${ico('bulb')}<div><b>Fokus berikutnya: ${SKILLS[weak[0]].name}</b><p>${SKILLS[weak[0]].tip}</p>${SKILLS[weak[0]].hb ? `<button class="btn sm ghost" id="rp-hb">${ico('book')} Buka rumusnya</button>` : ''}</div></div>` : ''}
    <h3>Skills</h3>
    <div class="rep-sk">${Object.entries(g.sk).map(([k, [a, m]]) => { const p = m ? Math.round(a / m * 100) : 0; return `<div class="sk"><span class="sk-i">${ico(SKILLS[k].icon)}</span><span>${SKILLS[k].name}<small>${SKILLS[k].id}</small></span><div class="bar"><i style="width:${p}%"></i></div><b>${p}%</b></div>`; }).join('')}</div>
    ${Object.keys(g.meters).length ? `<h3>Friendship</h3><div class="rep-fr">${Object.entries(g.meters).map(([f, d]) => `<div class="rf ${d >= 0 ? 'up' : 'down'}">${face(f, { mood: d > 0 ? 'happy' : d < 0 ? 'sad' : 'smile' })}<b>${esc(CAST[f].short)}</b><span>${d > 0 ? '+' : ''}${d}</span><small>${meterOf(f)}/100</small></div>`).join('')}</div>` : ''}
    <h3>Mistakes to learn from <small>(${g.review.length})</small></h3>
    ${g.review.length ? `${keys.length ? `<button class="btn primary prac-btn" id="rp-prac">${ico('practice')} Latihan ${keys.length} kesalahan ini</button>` : ''}${misList(g.review)}` : `<div class="perfect">${Art.bust(CAST[star].look, 'love')}<p>No mistakes at all. Perfect texting!</p></div>`}
  </div>`;
  UI.show('report'); UI.side({ id: null });
  Music.setMood('chill');
  UI.live(`Selesai. ${pct} persen, ${stars} bintang.`);
  if (!AUTO.on) for (let i = 1; i <= stars; i++) setTimeout(() => { if (document.body.dataset.scr === 'report') Sound.play('star'); }, i * 350 + 120);
  setTimeout(() => { if (document.body.dataset.scr !== 'report') return; if (stars >= 2) { UI.confetti(stars === 3 ? 90 : 50); Sound.play('fanfare'); } else Sound.play(stars ? 'level' : 'sad'); }, AUTO.on ? 0 : stars * 350 + 350);
  $('#rp-again').onclick = () => epIntro(ep);
  $('#rp-chats').onclick = showChats;
  const on = (id, f) => { const b = $(id); if (b) b.onclick = f; };
  on('#rp-next', () => epIntro(next)); on('#rp-prac', () => Practice.start(keys)); on('#rp-hb', () => handbook(SKILLS[weak[0]].hb));
}

/* ---------- handbook, word bank, badges, settings ---------- */
function handbook(open) {
  const card = UI.modal(`<div class="hb"><h2>Handbook <small>Suggestion &amp; Offering</small></h2>
    <div class="hb-tabs" role="tablist">${HANDBOOK.map((h, i) => `<button class="chip" role="tab" data-i="${i}">${ico(h.icon)} ${esc(h.title)}</button>`).join('')}</div>
    <div class="hb-body" id="hb-body"></div></div>`, { cls: 'wide tall', label: 'Handbook' });
  const show = (i) => {
    $('#hb-body', card).innerHTML = `<h3>${esc(HANDBOOK[i].title)}</h3>${HANDBOOK[i].html}`;
    $$('.hb-tabs .chip', card).forEach((c) => { const on = +c.dataset.i === i; c.classList.toggle('on', on); c.setAttribute('aria-selected', on); if (on) { const b = c.parentNode; b.scrollLeft = c.offsetLeft - b.clientWidth / 2 + c.clientWidth / 2; } });
  };
  $$('.hb-tabs .chip', card).forEach((c) => c.onclick = () => show(+c.dataset.i));
  show(Math.max(0, HANDBOOK.findIndex((h) => h.id === open)));
}
function wordBank() {
  const keys = Object.keys(Save.data.words).filter((k) => Rich.vocabFor(k)).sort();
  const total = new Set(EPISODES.flatMap((e) => Object.keys(e.vocab || {})).concat(Object.keys(GLOSSARY))).size;
  const item = (k) => { const v = Rich.vocabFor(k); return `<div class="wb-it"><div><b>${esc(k)}</b> ${UI.say(k)}</div><em>${esc(v.id)}</em><span>${esc(v.d)}</span></div>`; };
  UI.modal(`<div class="wb"><h2>Word Bank <small>${keys.length} dari ${total}</small></h2><div class="bar"><i style="width:${Math.round(keys.length / total * 100)}%"></i></div>
    <p class="small">Ketuk kata bergaris titik-titik di dalam chat untuk mengumpulkannya.</p>
    ${keys.length ? `<div class="wb-list">${keys.map(item).join('')}</div>` : '<p class="center">Belum ada kata. Kata yang bisa dikumpulkan terlihat <span class="vw demo">seperti ini</span>.</p>'}
    <h3>Istilah penting</h3><div class="wb-list">${Object.keys(GLOSSARY).slice(0, 7).filter((k) => !keys.includes(k)).map((k) => `<div class="wb-it"><div><b>${Rich.html('[[' + k + ']]')}</b></div><em>${esc(GLOSSARY[k].id)}</em><span>${esc(GLOSSARY[k].d)}</span></div>`).join('')}</div></div>`, { cls: 'wide', label: 'Word Bank' });
}
function badges() {
  const D = Save.data;
  UI.modal(`<div class="bd"><h2>Badges <small>${Object.keys(BADGES).filter((k) => D.badges[k]).length} dari ${Object.keys(BADGES).length}</small></h2><div class="bd-grid">${Object.entries(BADGES).map(([id, b]) => `<div class="bd-it ${D.badges[id] ? 'on' : ''}">${medal(b.icon, D.badges[id])}<b>${esc(b.name)}</b><small>${esc(b.d)}</small></div>`).join('')}</div>
    <h3>Levels</h3><div class="ladder">${RANKS.map((r, i) => `<span class="${D.xp >= r[0] ? 'on' : ''}">${rankSvg(i)}<span>${r[1]}<small>${r[0]} XP</small></span></span>`).join('')}</div></div>`, { cls: 'wide', label: 'Badges' });
}
function settings() {
  const s = Save.data.settings;
  const card = UI.modal(`<div class="set"><h2>Settings</h2>
    ${[['sound', 'speaker', 'Efek suara'], ['music', 'music', 'Musik lo-fi'], ['voice', 'mic', 'Suara voice note'], ['tr', 'trans', 'Terjemahan Indonesia'], ['relaxed', 'turtle', 'Mode Santai: tanpa timer']].map(([k, ic, l]) => `<label class="sw"><input type="checkbox" data-k="${k}" ${s[k] ? 'checked' : ''}><span class="tg"></span> ${ico(ic)} ${l}</label>`).join('')}
    <label class="sw"><input type="checkbox" id="set-unlock" ${Save.data.unlockAll ? 'checked' : ''}><span class="tg"></span> ${ico('teacher')} Mode guru: buka semua episode</label>
    <div class="row-btns"><button class="btn ghost" id="set-prof">${ico('edit')} Ubah profil</button><button class="btn ghost" id="set-guide">${ico('bulb')} Lihat panduan</button><button class="btn ghost danger" id="set-reset">Hapus semua progres</button></div></div>`, { label: 'Settings' });
  $$('[data-k]', card).forEach((c) => c.onchange = () => {
    s[c.dataset.k] = c.checked; Save.save();
    if (c.dataset.k === 'music' || c.dataset.k === 'sound') { if (s.music && s.sound) Music.start(); else Music.stop(); }
    if (c.dataset.k === 'tr') UI.setTr(c.checked);
    if (c.dataset.k === 'voice' && !c.checked) Voice.stop();
  });
  $('#set-unlock', card).onchange = (e) => { Save.data.unlockAll = e.target.checked; Save.save(); if (document.body.dataset.scr === 'home') showHome(); };
  $('#set-prof', card).onclick = () => { UI.close(); profile(false); };
  $('#set-guide', card).onclick = () => { UI.close(); guide(); };
  $('#set-reset', card).onclick = () => { UI.close(); profile(true); };
}

/* ---------- boot ---------- */
function boot() {
  Save.load();
  sortEps();
  Practice.index();
  UI.setTr(Save.data.settings.tr);
  UI.watch();
  const tick = () => { const t = $('#st-time'); if (t) t.textContent = clock(); const l = $('#lk-time'); if (l) l.textContent = clock(); };
  tick(); setInterval(tick, 20000);
  $('#homebar').onclick = () => { if (G) leaveEpisode(); else if (Save.data.name) { Hotline.quit(); showHome(); } };
  // no music or voice while the phone is in a pocket or on another tab
  document.addEventListener('visibilitychange', () => { if (document.hidden) { Music.stop(); Voice.stop(); } else if (Save.data.name && document.body.dataset.scr !== 'lock') Music.start(); });
  showLock();
}
if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('DOMContentLoaded', boot);
