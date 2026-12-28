'use strict';
/* ============================================================
   MAIN: title, profile, village hub, calendar, the day flow,
         shift report, handbook, word bank, badges, settings,
         villagers, post office (decorations, shop, album)
   ============================================================ */
const dayIdx = (d) => DAYS.indexOf(d);
const dayOpen = (d) => Save.data.unlockAll || dayIdx(d) === 0 || (Save.data.stars[DAYS[dayIdx(d) - 1].id] || 0) >= 1;
const nextDay = () => DAYS.find((d) => dayOpen(d) && !(Save.data.stars[d.id] >= 1)) || DAYS.filter(dayOpen).pop() || DAYS[0];
const hubSeason = () => nextDay().season;
function setSeason(s) { document.body.dataset.season = s; Music.setSeason(s); }

/* the unfinished day, if there is one */
function savedRun() {
  const r = Save.data.run, d = r && DAYS.find((x) => x.id === r.d);
  return d && r.sk && r.ti >= 0 && r.ti < d.tasks.length && (r.ti > 0 || (r.draft && r.draft.text)) ? { d, r } : null;
}

/* ---------- title ---------- */
function showTitle() {
  Village.unmount(); Music.stop();
  const run = savedRun(), known = !!Save.data.name;
  setSeason(run ? run.d.season : hubSeason());
  $('#screen-title').innerHTML = `<div class="title-art">${titleArt()}</div>
    <div class="title-box pop-in">
      <div class="t-badge">SMA · English · Personal Letters</div>
      <h1>Pigeon <span>Post</span></h1>
      <p class="t-sub">You’re the new mail carrier on <b>Lumi Island</b>. Read, deliver, mend and write letters for your villager friends.</p>
      ${run ? `<button class="btn primary big" id="t-run">Continue Day ${run.d.n} · task ${run.r.ti + 1} of ${run.d.tasks.length} ›</button>` : ''}
      <button class="btn ${run ? 'ghost' : 'primary big'}" id="t-go">${known ? (run ? 'Go to the village' : 'Continue as ' + esc(firstName()) + ' ›') : 'Start your first day ›'}</button>
      <div class="t-steps">${Object.values(TASK_INFO).map((t) => `<span>${t.icon}<small>${t.name}</small></span>`).join('')}</div>
      <div class="t-foot">🎧 Sound on for the voice messages${known ? ' · <button class="link" id="t-new">New carrier</button>' : ''}</div>
    </div>`;
  UI.show('title');
  const wake = () => { Sound.init(); Music.start('calm'); Sound.play('coo'); };
  $('#t-go').onclick = () => { wake(); if (known) showHub(); else profile(); };
  const c = $('#t-run'); if (c) c.onclick = () => { wake(); resumeDay(); };
  const n = $('#t-new'); if (n) n.onclick = () => { Sound.init(); profile(true); };
}

/* ---------- profile ---------- */
function profile(fresh = false) {
  let look = fresh ? 0 : Save.data.look || 0;
  const card = UI.modal(`<div class="prof"><h2>Mail carrier ID card</h2>
    <p class="tr" style="display:block">Ketik namamu dan pilih karakter pengantar suratmu.</p>
    <label>Your name <input id="pf-name" maxlength="24" value="${fresh ? '' : esc(Save.data.name)}" autocomplete="given-name" placeholder="e.g. Dewi Anggraini"></label>
    <div class="looks">${LOOKS.map((l, i) => `<button class="look${i === look ? ' on' : ''}" data-i="${i}" aria-label="${l.name}" aria-pressed="${i === look}">${lookFace(i, { size: 'lg' })}<small>${l.name}</small></button>`).join('')}</div>
    ${fresh && Save.data.name ? '<label class="warn sw"><input type="checkbox" id="pf-sure"> Hapus semua progres ${esc(firstName())} (bintang, koin, perangko) dan mulai dari awal.</label>' : ''}
    <button class="btn primary big" id="pf-go">Get my mail bag ›</button></div>`, { close: !!Save.data.name });
  $$('.look', card).forEach((b) => b.onclick = () => { look = +b.dataset.i; $$('.look', card).forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); Sound.play('pop'); });
  const inp = $('#pf-name', card); if (window.innerWidth > 760) inp.focus();
  const go = () => {
    const nm = inp.value.trim().replace(/\s+/g, ' ').replace(/(^|\s)[a-z]/g, (c) => c.toUpperCase());
    if (nm.length < 2) { UI.shake(inp); inp.focus(); return; }
    const sure = $('#pf-sure', card); if (sure && !sure.checked) { UI.shake(sure.parentElement); return; }
    if (fresh) Save.data = freshData(Save.data.settings);
    Save.data.name = nm; Save.data.look = look; Save.save();
    UI.close(); Music.start('calm'); showHub();
  };
  $('#pf-go', card).onclick = go;
  inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
}

/* ---------- first-time guide (Indonesian, can be skipped) ---------- */
function guide(i = 0) {
  const P = [
    [coco('happy', 'xl'), 'Halo, aku Coco!', `Kamu pengantar surat baru di <b>Pulau Lumi</b>. Setiap hari ada 4 tugas dengan <b>surat pribadi</b> berbahasa Inggris: surat, email, kartu pos, dan kartu ucapan.`],
    ['<span class="g-ic">🏤</span>', 'Mulai kerja', `Tekan <b>Start the shift</b>, atau jalan ke <b>Kantor Pos</b> di peta. Nilai 60% membuka hari berikutnya; 75% dapat 2 bintang; 90% dapat 3 bintang.`],
    ['<span class="g-ic">📖</span>', 'Butuh bantuan?', `Ketuk <span class="vw">kata bergaris</span> untuk melihat artinya. Tombol <b>ID</b> menampilkan terjemahan. <b>Handbook</b> berisi materi lengkap dalam bahasa Indonesia.`],
    ['<span class="g-ic">🌱</span>', 'Salah? Tidak apa-apa', `Soal yang salah masuk ke <b>Practice my mistakes</b>. Ulangi sampai kamu menguasainya.`],
  ];
  const done = () => { Save.data.guide = 1; Save.save(); UI.close(); if (!Save.data.days) dayIntro(DAYS[0]); };
  const m = UI.modal(`<div class="center guide-m">${P[i][0]}<h2>${P[i][1]}</h2><p>${P[i][2]}</p><div class="g-dots" aria-hidden="true">${P.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div>
    <div class="row-btns center"><button class="btn ghost" id="g-skip">Lewati</button><button class="btn primary" id="g-next">${i < P.length - 1 ? 'Lanjut ›' : 'Mulai! ›'}</button></div></div>`, { close: false });
  $('#g-skip', m).onclick = done;
  $('#g-next', m).onclick = () => { if (i < P.length - 1) guide(i + 1); else done(); };
}

/* ---------- village hub ---------- */
function showHub() {
  if (G) { cleanupDay(); G = null; }
  Rich.day = null; Music.setMood('calm');
  const season = hubSeason(); setSeason(season);
  const rk = rankOf(Save.data.xp);
  const prog = rk.next ? Math.round((Save.data.xp - rk.from) / (rk.next - rk.from) * 100) : 100;
  const run = savedRun(), nd = run ? run.d : nextDay(), passed = DAYS.filter((d) => Save.data.stars[d.id] >= 1).length;
  const mist = Mist.list().length;
  $('#screen-hub').innerHTML = `<header class="topbar">
      <div class="me">${myFace({ size: 'lg' })}<div><b>${esc(Save.data.name)}</b><span>${rk.icon} ${rk.name} · ${Save.data.xp} XP</span><div class="bar" title="${rk.next ? rk.next - Save.data.xp + ' XP to the next rank' : 'Top rank'}"><i style="width:${prog}%"></i></div></div></div>
      <div class="stats"><span title="Coins">🪙 ${Save.data.coins}</span><span title="Stamps">🏷️ ${stampCount()}</span><span title="Days passed">📬 ${passed}/${DAYS.length}</span></div>
      <div class="tools"><button class="hbtn" id="h-hb">📖<span>Handbook</span></button><button class="hbtn" id="h-wb">📚<span>Words</span></button>
        <button class="hbtn" id="h-bd">🏅<span>Badges</span></button><button class="hbtn tr-btn" id="h-tr" title="Terjemahan Indonesia"><b>ID</b><span>Translate</span></button><button class="hbtn" id="h-set">⚙️<span>Settings</span></button></div>
    </header>
    <div class="hub">
      <div class="today card"><small>📬 ${run ? 'Your shift is waiting' : 'Today’s mail'}</small><h3>${nd.icon} Day ${nd.n} · ${esc(nd.title)}</h3>
        ${run ? `<p>Task ${run.r.ti + 1} of ${nd.tasks.length}: <b>${esc(TASK_INFO[nd.tasks[run.r.ti].type].name)}</b></p>` : `<p>${SEASONS[nd.season].icon} ${esc(SEASONS[nd.season].sub)}</p>`}
        <div class="today-tasks">${nd.tasks.map((t, i) => `<span class="${run && i < run.r.ti ? 'done' : ''}">${TASK_INFO[t.type].icon}<small>${esc(TASK_INFO[t.type].name)}</small></span>`).join('')}</div>
        <button class="btn primary big" id="h-go">${run ? 'Continue the shift' : 'Start the shift'} ›</button>${run ? '<button class="link" id="h-restart">Start this day again</button>' : ''}</div>
      <div class="map-col"><div class="map-head"><h2>${SEASONS[season].icon} Lumi Island · ${SEASONS[season].name}</h2><button class="btn sm ghost" id="map-zoom" aria-pressed="false">🗺️ <span>Whole map</span></button></div>
        <div class="map-box"></div><div class="map-go" role="group" aria-label="Walk to a house">${['post', ...Object.keys(VILLAGERS)].map((id) => `<button data-id="${id}">${id === 'post' ? '<span class="face">🏤</span>' : face(id)}<small>${id === 'post' ? 'Post Office' : esc(VILLAGERS[id].name.replace('Grandpa ', ''))}</small></button>`).join('')}</div></div>
      <aside class="side">
        <div class="extras">
          <button class="extra ${mist ? 'hot' : ''}" id="x-prac"><span>🌱</span><div><b>Practice my mistakes</b><small>${mist ? `${mist} soal menunggumu` : 'Belum ada soal yang salah'}${Save.data.fixed ? ` · ${Save.data.fixed} dikuasai` : ''}</small></div></button>
          <button class="extra" id="x-rush"><span>⚡</span><div><b>Sorting Rush</b><small>Endless letter sorting · best ${Save.data.rushBest || 0}</small></div></button>
          <button class="extra" id="x-po"><span>🏤</span><div><b>My Post Office</b><small>Decorate · stamp shop · album</small></div></button>
          <button class="extra" id="x-vb"><span>🐾</span><div><b>Villagers</b><small>Who lives where? Friendship hearts</small></div></button>
        </div>
        <div class="cal card"><h4>📅 Calendar</h4>${SEASON_ORDER.map((s) => `<div class="cal-s"><b>${SEASONS[s].icon} ${SEASONS[s].name}</b><small>${esc(SEASONS[s].sub)}</small>
          <div class="cal-days">${DAYS.filter((d) => d.season === s).map((d) => { const open = dayOpen(d), st = Save.data.stars[d.id] || 0; return `<button class="cd ${open ? '' : 'locked'} ${d === nd ? 'now' : ''}" data-id="${d.id}" ${open ? '' : 'disabled'} aria-label="Day ${d.n}: ${esc(d.title)}, ${open ? st + ' of 3 stars' : 'locked'}"><span>${open ? d.icon : '🔒'}</span><small>Day ${d.n}</small><i class="st">${starRow(st)}</i></button>`; }).join('')}</div></div>`).join('')}</div>
        <label class="teacher"><input type="checkbox" id="x-unlock" ${Save.data.unlockAll ? 'checked' : ''}> 👩‍🏫 Teacher mode: unlock all days</label>
        <p class="small center">All villagers, people, shops and places on Lumi Island are fictional.</p>
      </aside></div>`;
  UI.show('hub');
  Village.mount($('#screen-hub .map-box'), { season, mode: 'hub', start: [12, 4], onDoor: hubDoor });
  $('#h-go').onclick = () => (run ? resumeDay() : dayIntro(nd));
  const rs = $('#h-restart'); if (rs) rs.onclick = () => dayIntro(nd);
  $$('.cd').forEach((b) => { b.onclick = () => dayIntro(DAYS.find((d) => d.id === b.dataset.id)); });
  $$('.map-go button').forEach((b) => { b.onclick = () => Village.walkToHouse(b.dataset.id); });
  const mz = $('#map-zoom'); mz.classList.toggle('hidden', !Village.canZoom());
  mz.onclick = () => { const w = Village.toggleZoom(); mz.setAttribute('aria-pressed', w); $('span', mz).textContent = w ? 'Zoom in' : 'Whole map'; };
  $('#h-hb').onclick = () => handbook();
  $('#h-wb').onclick = wordBank; $('#h-bd').onclick = badgesView; $('#h-set').onclick = settings;
  $('#h-tr').onclick = () => { UI.setTr(!Save.data.settings.tr); UI.toast(Save.data.settings.tr ? 'Terjemahan Indonesia: <b>tampil</b>' : 'Terjemahan Indonesia: <b>disembunyikan</b>'); };
  $('#x-prac').onclick = () => { if (Mist.list().length) Practice.start(); else UI.toast('🌱 Belum ada soal yang salah. Mainkan satu hari dulu!'); };
  $('#x-rush').onclick = () => { Village.unmount(); Rush.start(); };
  $('#x-po').onclick = () => postOffice('room');
  $('#x-vb').onclick = villagersBook;
  $('#x-unlock').onchange = (e) => { Save.data.unlockAll = e.target.checked; Save.save(); const y = window.scrollY; showHub(); window.scrollTo(0, y); };
  UI.setTr(Save.data.settings.tr);
  if (!Save.data.guide && !Save.data.days) guide();
}
const starRow = (n) => [1, 2, 3].map((i) => `<svg class="star${i <= n ? ' on' : ''}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.9 6 6.5.8-4.8 4.5 1.3 6.5L12 17.2l-5.9 3.2 1.3-6.5L2.6 9.4l6.5-.8z"/></svg>`).join('');
function hubDoor(id) {
  if (id === 'post') {
    const run = savedRun(), nd = run ? run.d : nextDay();
    const m = UI.modal(`<div class="center">${face('ollie', { size: 'xl', mood: 'happy' })}<h3>🏤 The Post Office</h3>
      <p>“Ah, ${esc(firstName())}! ${run ? 'You still have letters for' : 'The mail bag for'} <b>Day ${nd.n} · ${esc(nd.title)}</b>${run ? '.' : ' is ready.'}”</p>
      <div class="row-btns center"><button class="btn ghost" id="po-room">🏡 My office</button><button class="btn primary" id="po-go">${run ? 'Continue the shift' : 'Start the shift'} ›</button></div></div>`);
    $('#po-go', m).onclick = () => { if (run) { UI.close(); resumeDay(); } else dayIntro(nd); };
    $('#po-room', m).onclick = () => postOffice('room');
  } else villagerCard(id);
}
function villagerCard(id) {
  const v = VILLAGERS[id], h = Save.data.hearts[id] || 0;
  UI.modal(`<div class="vcard">${face(id, { size: 'xl', mood: h >= 3 ? 'love' : 'happy' })}<h2>${esc(v.name)}</h2><p class="small">${v.icon} ${esc(v.house)} · ${esc(v.job)}</p>
    <p>${esc(v.about)}</p>${UI.tr(v.aboutId)}<div class="hearts" role="img" aria-label="${h} of 5 hearts">${'❤️'.repeat(h)}${'🤍'.repeat(5 - h)}</div>
    <p class="small">Deliver letters, answer voice mail and write good replies to make friends!</p></div>`);
  Sound.play('door');
}
function villagersBook() {
  UI.modal(`<div class="vbook"><h2>🐾 Villagers of Lumi Island</h2><div class="vb-grid">${Object.entries(VILLAGERS).map(([id, v]) => { const h = Save.data.hearts[id] || 0; return `<div class="vb-it">${face(id, { size: 'lg' })}<div><b>${esc(v.name)}</b><small>${v.icon} ${esc(v.house)}</small><em>${esc(v.job)}</em><p>${esc(v.about)}</p>${UI.tr(v.aboutId)}<span>${'❤️'.repeat(h)}${'🤍'.repeat(5 - h)}</span></div></div>`; }).join('')}</div></div>`, { cls: 'wide' });
}

/* ---------- a day ---------- */
function dayIntro(d) {
  if (!d || !dayOpen(d)) return;
  Rich.day = d;
  const m = UI.modal(`<div class="intro">
    <div class="in-h">${face('ollie', { size: 'xl', mood: 'happy' })}<div><small>${SEASONS[d.season].icon} ${SEASONS[d.season].name} · Day ${d.n}</small><h2>${d.icon} ${esc(d.title)}</h2></div></div>
    <p class="speech">“${esc(d.intro.replace('{name}', firstName()))}”</p>${UI.tr(d.introId)}
    <div class="in-stamp">${stampArt(d.stamp.e, d.season)}<span>Reward stamp<b>${esc(d.stamp.name)}</b>${Save.data.stamps['day-' + d.id] ? '✓ in your album' : 'Lulus 60% untuk mendapatkannya'}</span></div>
    <div class="in-tasks">${d.tasks.map((t, i) => `<div class="it"><span>${TASK_INFO[t.type].icon}</span><div><b>${i + 1}. ${esc(TASK_INFO[t.type].name)}</b><small>${esc(TASK_INFO[t.type].id)}</small></div></div>`).join('')}</div>
    <div class="row-btns center in-foot"><button class="btn primary big" id="in-go">Let’s go! ›</button></div></div>`, { cls: 'wide' });
  $('#in-go', m).onclick = () => { UI.close(); startDay(d); };
  Sound.play('coo');
}
function cleanupDay() {
  if (!G) return;
  G.timers.forEach(clearInterval); G.timers = [];
  G.cleanup.forEach((f) => { try { f(); } catch (e) { /* ignore */ } }); G.cleanup = [];
  Voice.stop(); Village.unmount();
}
/* which task is on the desk, e.g. "sp1.2" (used in the practice keys) */
const taskRef = () => G.day.id + '.' + G.ti;
const freshSkills = () => ({ structure: [0, 0], reading: [0, 0], listening: [0, 0], language: [0, 0], writing: [0, 0] });
function resumeDay() { const s = savedRun(); if (s) startDay(s.d, s.r); else showHub(); }
/* the finished tasks of a day are saved, so a reload or a phone call costs at most one task */
function saveRun() {
  if (!G) return;
  const old = Save.data.run, ref = taskRef();
  Save.data.run = { d: G.day.id, ti: G.ti, sk: cloneL(G.sk), coins: G.coins, streak: G.streak, top: G.top || 0, review: G.review.slice(0, 40), keys: G.keys, draft: old && old.draft && old.draft.ref === ref ? old.draft : null };
  Save.save();
}
function startDay(d, from = null) {
  if (G) cleanupDay();
  Village.unmount();
  Rich.day = d; setSeason(d.season);
  const F = from || {};
  if (!from) Save.data.run = null;
  G = {
    day: d, ti: F.ti || 0, coins: F.coins || 0, streak: F.streak || 0, top: F.top || 0, review: F.review || [], keys: F.keys || [], timers: [], cleanup: [],
    sk: Object.assign(freshSkills(), F.sk ? cloneL(F.sk) : {}),
    add(skill, got, max) { if (!this.sk[skill]) return; this.sk[skill][0] += Math.max(0, got); this.sk[skill][1] += max; updateHud(); },
    miss(where, q, a, why, key) { if (key) { Mist.miss(key); if (!this.keys.includes(key)) this.keys.push(key); } const pq = Rich.plain(q); if (!this.review.some((r) => r.where === where && r.q === pq)) this.review.push({ where, q: pq, a: Rich.plain(a || ''), why: Rich.plain(why || '') }); },
  };
  $('#hud-day').innerHTML = `<span class="hd-ic">${d.icon}</span><div><b>Day ${d.n} · ${esc(d.title)}</b><small>${SEASONS[d.season].name}</small></div>`;
  UI.show('play');
  runTask();
}
function runPct() {
  if (!G) return 0;
  let got = 0, max = 0;
  Object.values(G.sk).forEach(([g, mx]) => { got += g; max += mx; });
  return max ? clamp(Math.round((got / max) * 100), 0, 100) : 0;
}
function updateHud() {
  if (!G) return;
  $('#hud-track').innerHTML = G.day.tasks.map((t, i) => `<div class="pip ${i < G.ti ? 'done' : i === G.ti ? 'now' : ''}" title="${TASK_INFO[t.type].name}"><span>${i < G.ti ? '✓' : TASK_INFO[t.type].icon}</span><small>${TASK_INFO[t.type].name}</small></div>`).join('<i class="pip-line"></i>');
  $('#hud-score').textContent = runPct() + '%';
  $('#hud-coins').textContent = '🪙 ' + G.coins;
  const st = $('#hud-streak'); st.textContent = '🔥 ' + G.streak; st.classList.toggle('hidden', G.streak < 2);
}
function runTask() {
  cleanupDay();
  if (G.ti >= G.day.tasks.length) return finishDay();
  const task = G.day.tasks[G.ti], T = TASK_INFO[task.type];
  saveRun(); updateHud(); Music.setMood('calm'); TapGuard.hit();
  UI.banner(`Task ${G.ti + 1} of ${G.day.tasks.length}`, T.name, T.id, T.icon);
  const root = $('#stage');
  root.innerHTML = ''; root.className = 'stage-' + task.type;
  window.scrollTo(0, 0);
  const myG = G;
  MECH[task.type].run(root, task, () => {
    if (!G || G !== myG) return;
    G.ti++; runTask();
  });
}
function leaveDay() {
  if (!G) return showHub();
  if (G.ti >= G.day.tasks.length) return showHub();
  const m = UI.modal(`<div class="center">${coco('happy', 'xl')}<h3>Go back to the village?</h3><p>Tugas yang sudah selesai tersimpan. ${G.day.tasks[G.ti].type === 'write' ? 'Draf suratmu juga tersimpan.' : 'Tugas ini akan dimulai lagi dari awal nanti.'}</p>
    <div class="row-btns center"><button class="btn ghost" id="lv-no">Keep working</button><button class="btn primary" id="lv-yes">Leave</button></div></div>`);
  $('#lv-no', m).onclick = () => UI.close();
  $('#lv-yes', m).onclick = () => { UI.close(); showHub(); };
}
function finishDay() {
  const d = G.day, pct = runPct();
  const stars = pct >= 90 ? 3 : pct >= 75 ? 2 : pct >= PASS ? 1 : 0;
  const prevStars = Save.data.stars[d.id] || 0;
  Save.data.stars[d.id] = Math.max(prevStars, stars);
  Save.data.best[d.id] = Math.max(Save.data.best[d.id] || 0, pct);
  Save.data.days = (Save.data.days || 0) + 1;
  Save.data.run = null;
  Save.save();
  addXP(pct);
  const bonus = Math.round(pct / 4) + stars * 5;
  Save.data.coins += bonus; Save.save();
  const newStamp = stars >= 1 && giveStamp('day-' + d.id);
  award('first');
  SEASON_ORDER.forEach((s) => { if (DAYS.filter((x) => x.season === s).every((x) => Save.data.stars[x.id] >= 1)) award(s); });
  if (DAYS.filter((x) => Save.data.stars[x.id] === 3).length >= 5) award('stars');
  const root = $('#stage'); root.className = 'stage-report'; root.innerHTML = '';
  G.ti = d.tasks.length; updateHud();
  const nd = DAYS[dayIdx(d) + 1];
  const goNext = nd && dayOpen(nd) && stars, skills = Object.entries(G.sk).filter(([, v]) => v[1] > 0).map(([k, v]) => [k, Math.round(v[0] / v[1] * 100)]);
  const weak = skills.slice().sort((a, b) => a[1] - b[1])[0], toFix = Mist.list(G.keys).length, need = stars === 3 ? 0 : stars === 2 ? 90 : stars === 1 ? 75 : PASS;
  root.innerHTML = `<div class="report card pop-in">
    <div class="rp-head">${face('ollie', { size: 'xl', mood: stars >= 2 ? 'love' : stars ? 'happy' : 'confused' })}<div><small>Shift report · Day ${d.n}</small><h2>${esc(d.title)}</h2>
      <div class="rp-stars" role="img" aria-label="${stars} of 3 stars">${starRow(stars)}</div>
      <p class="rp-pct"><b>${pct}%</b> ${stars === 3 ? 'Outstanding!' : stars === 2 ? 'Great work!' : stars ? 'Passed!' : 'Not passed yet.'}${need ? ` <small>${stars ? `Bintang berikutnya di ${need}%` : `Butuh ${need}% untuk lulus. Coba lagi, ya!`}</small>` : ''}</p></div></div>
    <div class="rp-rew"><span>🪙 +${G.coins + bonus}</span><span>✨ +${pct} XP</span>${G.top >= 3 ? `<span>🔥 Best streak ${G.top}</span>` : ''}</div>
    ${newStamp ? `<div class="stamp-new">${stampArt(d.stamp.e, d.season)}<div><small>New stamp for your album</small><b>${esc(d.stamp.name)}</b></div></div>` : ''}
    <div class="row-btns center rp-cta">${goNext ? `<button class="btn primary big" id="rp-next">Day ${nd.n}: ${esc(nd.title)} ›</button>` : `<button class="btn ${stars ? 'ghost' : 'primary big'}" id="rp-again">↻ ${stars ? 'Replay this day' : 'Try again'}</button>`}${toFix ? `<button class="btn good" id="rp-prac">🌱 Practice ${toFix} mistake${toFix > 1 ? 's' : ''}</button>` : ''}${goNext ? '<button class="btn ghost" id="rp-again">↻ Replay</button>' : ''}<button class="btn ghost" id="rp-hub">🏘️ Village</button></div>
    <h3>Skills</h3><div class="rp-skills">${skills.map(([k, p]) => `<div class="rsk"><span>${SKILLS[k].icon} ${SKILLS[k].name}<small>${SKILLS[k].id}</small></span><div class="bar"><i class="${p >= 75 ? 'hi' : p >= 60 ? '' : 'lo'}" style="width:${p}%"></i></div><b>${p}%</b></div>`).join('')}</div>
    ${weak && weak[1] < 90 ? `<div class="rp-tip"><span>🎯</span><div><b>Fokus berikutnya: ${SKILLS[weak[0]].name}</b> ${SKILLS[weak[0]].tip}<br><button class="link" id="rp-hb">Buka Handbook ›</button></div></div>` : ''}
    <h3>Things to review ${G.review.length ? `(${G.review.length})` : ''}</h3>
    ${G.review.length ? `<ul class="rp-miss">${G.review.map((r) => `<li><small>${esc(r.where)}</small><b>${esc(r.q)}</b>${r.a ? `<span>✅ ${esc(r.a)}</span>` : ''}${r.why ? `<em>${esc(r.why)}</em>` : ''}</li>`).join('')}</ul>` : '<p>🎉 No mistakes today. Perfect shift!</p>'}</div>`;
  Sound.play(stars ? 'fanfare' : 'sad');
  for (let i = 0; i < stars; i++) setTimeout(() => { if (root.className === 'stage-report') Sound.play('coin'); }, 350 + i * 300);
  if (stars >= 2) UI.confetti(stars === 3 ? 90 : 50);
  const keys = G.keys.slice();
  TapGuard.hit();
  $('#rp-again').onclick = () => startDay(d);
  $('#rp-hub').onclick = showHub;
  const nx = $('#rp-next'); if (nx) nx.onclick = () => dayIntro(nd);
  const pr = $('#rp-prac'); if (pr) pr.onclick = () => Practice.start(keys);
  const hb = $('#rp-hb'); if (hb) hb.onclick = () => handbook(SKILLS[weak[0]].hb);
  window.scrollTo(0, 0);
}

/* ---------- extras ---------- */
function handbook(open) {
  const card = UI.modal(`<div class="hb"><h2>📖 Carrier’s Handbook</h2>
    <div class="hb-tabs">${HANDBOOK.map((h, i) => `<button class="chip${(open ? h.id === open : i === 0) ? ' on' : ''}" data-i="${i}">${h.icon} ${esc(h.title)}</button>`).join('')}</div>
    <div class="hb-body" id="hb-body"></div></div>`, { cls: 'wide' });
  const show = (i) => {
    $('#hb-body', card).innerHTML = `<h3>${HANDBOOK[i].icon} ${esc(HANDBOOK[i].title)}</h3>` + HANDBOOK[i].html.replace('{{EXAMPLE}}', renderLetter(EXAMPLE_LETTER, { labels: true, cls: 'labelled' }));
    $$('.hb-tabs .chip', card).forEach((c) => { const on = +c.dataset.i === i; c.classList.toggle('on', on); if (on) c.parentElement.scrollLeft = c.offsetLeft - 60; });
    card.scrollTop = 0;
  };
  $$('.hb-tabs .chip', card).forEach((c) => c.onclick = () => show(+c.dataset.i));
  show(Math.max(0, HANDBOOK.findIndex((h) => h.id === open)));
}
function wordBank() {
  const keys = Object.keys(Save.data.words).sort();
  UI.modal(`<div class="wb"><h2>📚 Word Bank <small>${keys.length} collected</small></h2>
    <p class="tr" style="display:block">Ketuk kata bergaris di dalam surat untuk mengumpulkannya.</p>
    ${keys.length ? `<div class="wb-list">${keys.map((k) => { const v = Rich.vocabFor(k); return v ? `<div class="wb-it"><b>${esc(k)}</b> ${UI.say(k)}<span>${esc(v.d)}</span><em>${esc(v.id)}</em></div>` : ''; }).join('')}</div>` : '<p class="center">No words yet. Tap the <span class="vw">underlined words</span> in the letters!</p>'}
    <h3>Letter words</h3><div class="wb-list">${Object.keys(GLOSSARY).filter((k) => !Save.data.words[k]).map((k) => `<div class="wb-it"><b>${Rich.html('[[' + k + ']]')}</b><span>${esc(GLOSSARY[k].d)}</span></div>`).join('')}</div></div>`, { cls: 'wide' });
}
function badgesView() {
  UI.modal(`<div class="bd"><h2>🏅 Badges</h2><div class="bd-grid">${Object.entries(BADGES).map(([id, b]) => `<div class="bd-it ${Save.data.badges[id] ? 'on' : ''}"><span>${b.icon}</span><b>${esc(b.name)}</b><small>${esc(b.d)}</small></div>`).join('')}</div>
    <h3>Carrier ranks</h3><div class="ladder">${RANKS.map((r) => `<span class="${Save.data.xp >= r[0] ? 'on' : ''}">${r[2]} ${r[1]}<small>${r[0]} XP</small></span>`).join('')}</div></div>`, { cls: 'wide' });
}
function settings() {
  const s = Save.data.settings;
  const card = UI.modal(`<div class="set"><h2>⚙️ Settings</h2>
    ${[['sound', '🔊 Sound'], ['music', '🎵 Lo-fi music'], ['voice', '🗣️ Voices (text-to-speech)'], ['tr', 'Indonesian translations (ID)'], ['relaxed', '🐢 Relaxed mode: no timers, slower Sorting Rush']].map(([k, l]) => `<label class="sw"><input type="checkbox" data-k="${k}" ${s[k] ? 'checked' : ''}> ${l}</label>`).join('')}
    <div class="row-btns"><button class="btn ghost" id="set-guide">💡 Panduan</button>${G ? '' : '<button class="btn ghost" id="set-prof">✏️ Edit profile</button><button class="btn ghost danger" id="set-reset">Reset all progress</button>'}</div></div>`);
  $$('[data-k]', card).forEach((c) => c.onchange = () => {
    s[c.dataset.k] = c.checked; Save.save();
    if (c.dataset.k === 'music' || c.dataset.k === 'sound') { if (s.music && s.sound) Music.start(); else Music.stop(); }
    if (c.dataset.k === 'relaxed' && G) UI.toast('🐢 Berlaku mulai tugas berikutnya.');
    if (c.dataset.k === 'tr') UI.setTr(c.checked);
    if (c.dataset.k === 'voice' && !c.checked) Voice.stop();
    syncSound();
  });
  $('#set-guide', card).onclick = () => { UI.close(); if (G) handbook('structure'); else guide(); };
  if (G) return;
  $('#set-prof', card).onclick = () => { UI.close(); profile(false); };
  $('#set-reset', card).onclick = () => { UI.close(); profile(true); };
}
function syncSound() { const b = $('#hud-sound'), on = Save.data.settings.sound; if (b) { b.textContent = on ? '🔊' : '🔇'; b.setAttribute('aria-label', on ? 'Sound on' : 'Sound off'); } }
/* phones: handbook, translation and sound live in one menu */
function playMenu() {
  const s = Save.data.settings, m = UI.modal(`<h3>Menu</h3><div class="p-menu">
    <button class="extra" id="pm-hb"><span>📖</span><div><b>Handbook</b><small>Materi surat pribadi</small></div></button>
    <button class="extra" id="pm-tr"><span class="id-ic">ID</span><div><b>Terjemahan: ${s.tr ? 'tampil' : 'mati'}</b><small>Ketuk untuk mengganti</small></div></button>
    <button class="extra" id="pm-so"><span>${s.sound ? '🔊' : '🔇'}</span><div><b>Sound: ${s.sound ? 'on' : 'off'}</b><small>Efek suara dan musik</small></div></button>
    <button class="extra" id="pm-set"><span>⚙️</span><div><b>Settings</b><small>Musik, suara, relaxed mode</small></div></button>
    <button class="extra" id="pm-x"><span>🏘️</span><div><b>Back to the village</b><small>Tugas yang selesai tersimpan</small></div></button></div>`);
  $('#pm-hb', m).onclick = () => $('#hud-book').onclick();
  $('#pm-tr', m).onclick = () => { UI.setTr(!s.tr); UI.close(); };
  $('#pm-so', m).onclick = () => { $('#hud-sound').onclick(); UI.close(); };
  $('#pm-set', m).onclick = settings;
  $('#pm-x', m).onclick = () => { UI.close(); leaveDay(); };
}

/* ---------- my post office: room, shop, album ---------- */
const ROOM_SLOTS = ['ceiling', 'wall1', 'window', 'wall2', 'shelf', 'desk', 'corner', 'floor1', 'rug', 'floor2'];
function postOffice(tab = 'room') {
  const card = UI.modal(`<div class="po"><h2>🏤 My Post Office <small>🪙 <b id="po-c">${Save.data.coins}</b></small></h2>
    <div class="hb-tabs"><button class="chip" data-t="room">🏡 Room</button><button class="chip" data-t="shop">🛍️ Shop</button><button class="chip" data-t="album">🏷️ Stamp album</button></div>
    <div id="po-body"></div></div>`, { cls: 'wide', onClose: () => { if ($('#screen-hub').classList.contains('active')) { const y = window.scrollY; showHub(); window.scrollTo(0, y); setTimeout(() => { const b = $('#x-po'); if (b && !UI.modalOpen) b.focus({ preventScroll: true }); }); } } });
  const draw = (t) => {
    $$('.hb-tabs .chip', card).forEach((c) => c.classList.toggle('on', c.dataset.t === t));
    $('#po-c', card).textContent = Save.data.coins;
    const body = $('#po-body', card);
    if (t === 'room') {
      const have = (slot) => DECOR.find((x) => x.slot === slot && Save.data.decor[x.id]);
      body.innerHTML = `<div class="room">${ROOM_SLOTS.map((s) => { const it = have(s); return `<div class="slot s-${s}${it ? ' on' : ''}" title="${it ? esc(it.name) : 'empty'}">${it ? it.e : ''}</div>`; }).join('')}
        <div class="room-desk">${myFace()}<span>${esc(firstName())}’s counter</span></div></div>
        <p class="small center">${Object.keys(Save.data.decor).length}/${DECOR.length} decorations · Buy more in the shop!</p>`;
    } else if (t === 'shop') {
      const row = (x, owned, kind) => `<div class="shop-it ${owned ? 'owned' : ''}"><span class="shop-e">${kind === 'stamp' ? stampArt(x.e) : x.e}</span><b>${esc(x.name)}</b>${owned ? '<small>✓ owned</small>' : `<button class="btn sm primary buy" data-id="${x.id}" data-k="${kind}" ${Save.data.coins < x.cost ? 'disabled' : ''}>🪙 ${x.cost}</button>`}</div>`;
      body.innerHTML = `<h3>🏡 Decorations</h3><div class="shop-grid">${DECOR.map((x) => row(x, Save.data.decor[x.id], 'decor')).join('')}</div>
        <h3>🏷️ Stamps</h3><div class="shop-grid">${SHOP_STAMPS.map((x) => row(x, Save.data.stamps[x.id], 'stamp')).join('')}</div>
        <p class="small">💡 Earn coins by finishing days, perfect shifts, good letters and Sorting Rush.</p>`;
      $$('.buy', body).forEach((b) => b.onclick = () => {
        const list = b.dataset.k === 'decor' ? DECOR : SHOP_STAMPS, x = list.find((y) => y.id === b.dataset.id);
        if (!x || Save.data.coins < x.cost) return;
        Save.data.coins -= x.cost;
        if (b.dataset.k === 'decor') { Save.data.decor[x.id] = 1; if (Object.keys(Save.data.decor).length >= 5) award('cozy'); } else giveStamp(x.id);
        Save.save(); Sound.play('coin'); UI.toast(`${x.e} <b>${esc(x.name)}</b> is yours!`); draw('shop');
      });
    } else {
      const all = [...DAYS.map((d) => ({ id: 'day-' + d.id, e: d.stamp.e, s: d.season, name: d.stamp.name, how: 'Pass Day ' + d.n })), ...SHOP_STAMPS.map((x) => ({ id: x.id, e: x.e, name: x.name, how: '🪙 ' + x.cost }))];
      body.innerHTML = `<p class="center"><b>${stampCount()}</b> / ${all.length} stamps</p><div class="album">${all.map((x) => `<div class="stamp ${Save.data.stamps[x.id] ? 'on' : ''}">${stampArt(Save.data.stamps[x.id] ? x.e : '', x.s)}<b>${esc(x.name)}</b><small>${esc(x.how)}</small></div>`).join('')}</div>`;
    }
  };
  $$('.hb-tabs .chip', card).forEach((c) => c.onclick = () => draw(c.dataset.t));
  draw(tab);
}

/* ---------- boot ---------- */
window.addEventListener('DOMContentLoaded', () => {
  Save.load();
  UI.setTr(Save.data.settings.tr);
  $('#hud-exit').onclick = leaveDay;
  $('#hud-book').onclick = () => handbook(G ? TASK_INFO[G.day.tasks[Math.min(G.ti, G.day.tasks.length - 1)].type].hb : null);
  $('#hud-tr').onclick = () => UI.setTr(!Save.data.settings.tr);
  $('#hud-menu').onclick = playMenu;
  $('#hud-sound').onclick = () => {
    Save.data.settings.sound = !Save.data.settings.sound; Save.save(); syncSound();
    if (!Save.data.settings.sound) { Music.stop(); Voice.stop(); } else if (Save.data.settings.music) Music.start();
  };
  syncSound();
  document.addEventListener('visibilitychange', () => { if (document.hidden) { Music.stop(); Voice.stop(); } else if (Sound.ctx && !$('#screen-title').classList.contains('active')) Music.start(); });
  showTitle();
});
