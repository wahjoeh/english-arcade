'use strict';
/* ============================================================
   MAIN: lock screen, account, first-time guide, feed (next step,
         tools, albums), memory run flow & HUD, checkpoints,
         handbook, word bank, badges, settings, Endless Beat, boot
   ============================================================ */
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const hhmm = (d = new Date()) => d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0');
const tierOpen = (t) => t === 1 || Save.data.unlockAll || MEMORIES.filter((m) => m.tier === t - 1 && Save.data.stars[m.id]).length >= 2;
const restored = () => MEMORIES.filter((m) => Save.data.stars[m.id]).length;
const withIcons = (html) => html.replace(/\{ic:(\w+)\}/g, (_, k) => icon(k));

/* ---------- lock screen (title) ---------- */
function showLock() {
  Music.stop();
  const d = new Date(), first = Save.data.name ? Save.data.name.split(' ')[0] : '';
  const done = MEMORIES.filter((m) => Save.data.stars[m.id]), wall = [...done.map((m) => m.cover), 'chant', 'borobudur', 'violin'].slice(0, 3);
  $('#screen-lock').innerHTML = `<div class="lock">
    <div class="lk-bg"><i class="b1"></i><i class="b2"></i><i class="b3"></i></div>
    <div class="lk-date">${DAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]} · <b>${hhmm(d)}</b></div>
    <h1 class="logo" data-t="throwback">throwback</h1>
    <p class="lk-sub">Rebuild the past. Post the story.</p>
    <div class="lk-stack" aria-hidden="true">${wall.map((k, i) => `<div class="pol k${i}"><div class="pol-img">${i < done.length ? Art.img(k) : glitchImg(k)}</div></div>`).join('')}</div>
    <div class="nt n1"><span class="nt-ic">${icon('warn')}</span><div><b>Gallery</b><span>${done.length ? `${done.length} of 9 memories restored. ${done.length < 9 ? 'Keep going!' : 'Your roll is complete!'}` : 'Your camera roll is corrupted. 9 memories could not be loaded.'}</span></div><small>now</small></div>
    <div class="lk-go"><button class="btn primary big" id="t-go">${first ? 'Continue as ' + esc(first) : 'Unlock & create account'} ${icon('next')}</button>
    ${first ? '<button class="btn ghost" id="t-new">New account</button>' : ''}</div>
    <div class="lk-foot">Recount text · Simple past · Time connectors · SMA English</div>
  </div>`;
  UI.show('lock');
  $('#t-go').onclick = () => { Sound.init(); Sound.play('swipe'); Music.start(); if (Save.data.name) enter(); else profile(); };
  const n = $('#t-new'); if (n) n.onclick = () => { Sound.init(); profile(true); };
}
/* first visit (also when the hub already filled in the name): show the short guide once */
function enter() { showFeed(); if (!Save.data.guide && !Save.data.plays) guide(); }

/* ---------- account ---------- */
function makeHandle(name) { return (name.toLowerCase().replace(/[^a-z0-9 ]/g, '').trim().replace(/\s+/g, '.') || 'me').slice(0, 19) + '.tb'; }
function profile(fresh = false) {
  let av = fresh ? 0 : myAv();
  const had = !!Save.data.name;
  const card = UI.modal(`<div class="prof"><h2>${had && !fresh ? 'Edit your account' : 'Create your account'}</h2>
    <p class="note">Ketik namamu, pilih username dan avatar untuk akun Throwback-mu.</p>
    <label>Name <input id="pf-name" maxlength="24" autocomplete="off" value="${fresh ? '' : esc(Save.data.name)}" placeholder="e.g. Dewi Anggraini"></label>
    <label>Username <span class="at">@<input id="pf-handle" maxlength="22" autocomplete="off" autocapitalize="none" spellcheck="false" value="${fresh ? '' : esc(Save.data.handle)}" placeholder="dewi.tb"></span></label>
    <div class="avs" role="group" aria-label="Avatar">${Art.ANIMALS.map((a, i) => `<button class="avb${i === av ? ' on' : ''}" data-i="${i}" aria-label="${a[0]}" aria-pressed="${i === av}">${avatarHtml(i)}</button>`).join('')}</div>
    ${fresh && had ? `<p class="warn">${icon('warn')} Akun baru menghapus semua progres, bintang, dan lencana di perangkat ini.</p>` : ''}
    <button class="btn primary big" id="pf-go">${had && !fresh ? 'Save' : 'Let’s go'} ${icon('next')}</button></div>`, { close: had });
  $$('.avb', card).forEach((b) => b.onclick = () => { av = +b.dataset.i; $$('.avb', card).forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); Sound.play('pop'); });
  const inp = $('#pf-name', card), hd = $('#pf-handle', card);
  let touched = !!hd.value;
  inp.addEventListener('input', () => { if (!touched) hd.value = inp.value.trim() ? makeHandle(inp.value) : ''; });
  hd.addEventListener('input', () => { touched = !!hd.value; hd.value = hd.value.toLowerCase().replace(/[^a-z0-9._]/g, ''); });
  if (!('ontouchstart' in window)) inp.focus();
  const go = () => {
    const nm = inp.value.trim().replace(/\s+/g, ' ').replace(/(^|\s)\S/g, (c) => c.toUpperCase());
    if (nm.length < 2) { UI.shake(inp); inp.focus(); UI.toast('Tulis namamu dulu (minimal 2 huruf).'); return; }
    if (fresh) { Save.data = freshData(Save.data.settings); UI.setTr(Save.data.settings.tr); }
    Save.data.name = nm; Save.data.av = av; Save.data.handle = hd.value.trim() || makeHandle(nm); Save.save();
    UI.close(); Music.start(); if (had && !fresh) showFeed(); else enter();
  };
  $('#pf-go', card).onclick = go;
  [inp, hd].forEach((x) => x.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); }));
}

/* ---------- first-time guide (Indonesian, can be skipped, also in Settings) ---------- */
function guide() {
  const steps = [
    [() => `<div class="gd-pic">${glitchImg('borobudur')}</div>`, 'Galerimu kena glitch!', 'Semua foto kenanganmu rusak dan teracak. Pulihkan satu per satu, lalu posting sebagai <b>recount text</b>: cerita tentang kejadian di masa lalu.'],
    [() => `<div class="gd-ics">${Object.values(STAGES).map((s) => `<span>${icon(s.icon)}<small>${s.name}</small></span>`).join('')}</div>`, 'Setiap memori punya 5–6 tahap', 'Urutkan foto, beri label struktur teks, simak voice note, perbaiki caption, lalu <b>tulis kalimatmu sendiri</b>. Progres tersimpan setiap tahap selesai.'],
    [() => `<div class="bt-demo"><span class="bt-base">go</span><div class="bt-segs"><span>goed</span><span class="ok">went</span><span>gone</span></div><i></i></div>`, 'Past Tense Beat', 'Kata kerja jatuh mengikuti musik. Tepat saat menyentuh garis, tekan jalur yang berisi bentuk lampau (V2) yang benar: go → <b>went</b>.'],
    [() => `<div class="gd-stars">${starsHtml(3, 'big')}</div>`, 'Salah? Tidak apa-apa', `Soal yang salah masuk ke <b>Fix-it Drafts</b> untuk kamu latih lagi. Kumpulkan bintang di 2 memori untuk membuka tier berikutnya. Butuh terjemahan? Tekan tombol <b>ID</b> di atas.`],
  ];
  let i = 0;
  const done = () => { Save.data.guide = 1; Save.save(); };
  const card = UI.modal('<div class="gd"></div>', { cls: 'nox', onClose: done, label: 'Cara bermain' });
  const draw = () => {
    const [pic, t, d] = steps[i], end = i === steps.length - 1;
    $('.gd', card).innerHTML = `${pic()}<h2>${t}</h2><p>${d}</p><div class="gd-dots">${steps.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div>
      <div class="row-btns center">${end ? '' : '<button class="btn ghost" id="gd-skip">Lewati</button>'}<button class="btn primary big" id="gd-next">${end ? 'Mulai' : 'Lanjut'} ${icon('next')}</button></div>`;
    $('#gd-next', card).onclick = () => { if (end) UI.close(); else { i++; Sound.play('swipe'); draw(); } };
    const s = $('#gd-skip', card); if (s) s.onclick = () => UI.close();
    $('#gd-next', card).focus({ preventScroll: true });
  };
  draw();
}

/* ---------- feed ---------- */
const savedRun = () => { // an unfinished memory, if it can still be continued
  const r = Save.data.run, m = r && MEMORIES.find((x) => x.id === r.id);
  return m && r.i > 0 && r.i < m.flow.length && r.sk && Array.isArray(r.review) ? { m, r } : null;
};
function showFeed() {
  if (G) endRun();
  Rich.mem = null; Drill.token = null;
  Music.start();
  const rk = rankOf(Save.data.xp), D = Save.data;
  const prog = rk.next ? Math.round((D.xp - rk.from) / (rk.next - rk.from) * 100) : 100;
  const cont = savedRun(), up = cont ? cont.m : nextMemory(null), drill = Drill.count, starSum = Object.values(D.stars).reduce((a, b) => a + (+b || 0), 0);
  const hero = up ? `<button class="hero" id="f-hero" style="--c1:${up.color};--c2:${up.color2}"><span class="hero-img">${D.stars[up.id] ? Art.img(up.cover) : glitchImg(up.cover)}</span>
      <span class="hero-b"><small>${cont ? `Unfinished · stage ${cont.r.i + 1} of ${up.flow.length}` : D.stars[up.id] ? 'Get more stars' : restored() ? 'Up next' : 'Start here'}</small><b>${esc(up.title)}</b><i>${esc(up.titleId)}</i><em>${icon('play')} ${cont ? 'Continue' : D.stars[up.id] ? 'Play again' : 'Restore this memory'}</em></span></button>`
    : `<div class="hero done"><span class="hero-img">${Art.img('champions')}</span><span class="hero-b"><small>27 of 27 stars</small><b>Every memory is perfect!</b><i>Kejar rekor baru di Endless Beat.</i></span></div>`;
  const tool = (id, ic, label, sub, cls = '') => `<button class="tool ${cls}" id="${id}"><span class="tool-ic">${icon(ic)}${sub ? `<em>${sub}</em>` : ''}</span><small>${label}</small></button>`;
  $('#screen-feed').innerHTML = `<header class="app-bar"><h1 class="logo sm" data-t="throwback">throwback</h1>
      <div class="ab-ic"><button class="hbtn tr-btn" id="f-tr" aria-label="Terjemahan Indonesia">ID</button><button class="hbtn txt" id="f-set">${icon('gear')}<span>Settings</span></button></div></header>
    <section class="me">
      <button class="me-av" id="f-me" aria-label="Edit your account">${avatarHtml(myAv(), 'lg')}</button>
      <div class="me-r"><div class="me-n"><b>${esc(D.name)}</b> <span class="handle">@${esc(D.handle)}</span></div>
      <div class="me-st"><span><b>${restored()}</b>posts</span><span><b>${fmtNum(followers())}</b>followers</span><span><b>${starSum}/27</b>stars</span></div></div>
    </section>
    <div class="me-lv"><div class="me-rk"><span>${icon(rk.icon)} ${rk.name}</span><span>${D.xp}${rk.next ? ` / ${rk.next}` : ''} XP</span></div><div class="bar"><i style="width:${prog}%"></i></div></div>
    ${hero}
    <nav class="tools" aria-label="Tools">${tool('f-drill', 'target', 'Fix-it', drill || '', drill ? 'hot' : '')}${tool('f-arc', 'beat', 'Endless Beat', '')}${tool('f-hb', 'book', 'Handbook', '')}${tool('f-wb', 'words', 'Word Bank', '')}${tool('f-bd', 'medal', 'Badges', '')}</nav>
    ${[1, 2, 3].map((t) => {
      const open = tierOpen(t);
      return `<section class="album ${open ? '' : 'locked'}"><h3><span>Tier ${t}</span> ${esc(TIERS[t].name)} <small>${open ? esc(TIERS[t].sub) : `${icon('lock')} Pulihkan 2 memori di Tier ${t - 1} untuk membuka`}</small></h3>
        <div class="tiles">${MEMORIES.filter((m) => m.tier === t).map((m) => {
          const st = D.stars[m.id] || 0;
          return `<button class="tile ${st ? 'ok' : 'glitched'}" data-id="${m.id}" ${open ? '' : 'disabled'} aria-label="${esc(m.title)}, ${open ? (st ? st + ' of 3 stars' : 'not restored yet') : 'locked'}">
            <span class="tile-img">${st ? Art.img(m.cover) : glitchImg(m.cover)}${open ? '' : `<span class="t-lock">${icon('lock')}</span>`}${m.twist === 'timed' ? `<span class="t-tw">${icon('clock')} timed</span>` : m.twist ? `<span class="t-tw">${icon('swirl')} twist</span>` : ''}</span>
            <span class="tile-b"><b>${esc(m.title)}</b><small>${KINDS[m.kind].name.replace(' recount', '')}</small>
            <span class="tile-st">${starsHtml(st)}${D.best[m.id] != null ? `<span>${D.best[m.id]}%</span>` : ''}</span></span></button>`;
        }).join('')}</div></section>`;
    }).join('')}
    <label class="teacher"><input type="checkbox" id="f-unlock" ${D.unlockAll ? 'checked' : ''}> ${icon('teacher')} Teacher mode: unlock all memories</label>
    <p class="small center fic">All people, schools, accounts and brands in this game are fictional. The factual recounts (Krakatoa 1883, Youth Pledge 1928) are based on real history.</p>`;
  UI.show('feed');
  $$('#screen-feed .tile').forEach((b) => b.onclick = () => memoryIntro(MEMORIES.find((m) => m.id === b.dataset.id)));
  const h = $('button#f-hero'); if (h) h.onclick = () => (cont ? startMemory(cont.m, cont.r) : memoryIntro(up));
  $('#f-drill').onclick = showDrill;
  $('#f-hb').onclick = () => handbook();
  $('#f-wb').onclick = wordBank;
  $('#f-bd').onclick = badges;
  $('#f-set').onclick = settings;
  $('#f-me').onclick = () => profile(false);
  $('#f-tr').onclick = () => { UI.setTr(!D.settings.tr); UI.toast(D.settings.tr ? 'Terjemahan Indonesia: nyala' : 'Terjemahan Indonesia: mati'); };
  $('#f-arc').onclick = showArcade;
  $('#f-unlock').onchange = (e) => { const y = $('#screen-feed').scrollTop; D.unlockAll = e.target.checked; Save.save(); showFeed(); $('#screen-feed').scrollTop = y; };
  UI.setTr(D.settings.tr);
}

/* ---------- memory intro ---------- */
function memoryIntro(m) {
  Rich.mem = m;
  const st = Save.data.stars[m.id] || 0, c = savedRun(), cont = c && c.m === m ? c.r : null;
  const card = UI.modal(`<div class="intro">
    <div class="in-img">${st ? Art.img(m.cover) : glitchImg(m.cover)}<span class="in-tag">${esc(m.hashtag)}</span></div>
    <small class="in-k">Tier ${m.tier} · ${icon(KINDS[m.kind].icon)} ${KINDS[m.kind].name} · ${esc(m.date)}</small>
    <h2>${esc(m.title)}</h2>
    <p>${esc(m.intro)}</p><div class="tr">${esc(m.introId)}</div>
    <ol class="in-flow">${m.flow.map((s, i) => `<li class="${cont && i < cont.i ? 'done' : cont && i === cont.i ? 'now' : ''}">${icon(cont && i < cont.i ? 'check' : STAGES[s].icon)}<small>${STAGES[s].name}</small></li>`).join('')}</ol>
    ${m.twist === 'timed' ? `<div class="fb part"><span class="fb-ic">${icon('clock')}</span><div>Story time: ${Math.round(m.timer / 60)} minutes for the whole memory${Save.data.settings.relaxed ? ' (relaxed mode: no timer)' : ''}. Selesai tepat waktu = bonus XP.</div></div>` : ''}
    <div class="in-best">${starsHtml(st)} ${Save.data.best[m.id] != null ? `best ${Save.data.best[m.id]}%` : 'not restored yet'}</div>
    <div class="in-go">${cont ? `<button class="btn primary big" id="in-cont">${icon('play')} Continue: stage ${cont.i + 1} of ${m.flow.length}</button><button class="btn ghost" id="in-go">Start over</button>` : `<button class="btn primary big" id="in-go">${icon(st ? 'replay' : 'play')} ${st ? 'Restore again' : 'Restore this memory'}</button>`}</div></div>`, { cls: 'wide' });
  $('#in-go', card).onclick = () => { UI.close(); startMemory(m); };
  const k = $('#in-cont', card); if (k) k.onclick = () => { UI.close(); startMemory(m, cont); };
}

/* ---------- a memory run ---------- */
function startMemory(m, saved = null) {
  if (G) endRun();
  Rich.mem = m;
  const S = saved || {};
  const run = G = {
    m, i: S.i || 0, review: S.review ? S.review.slice() : [], cleanup: [], own: S.own || null, beat: S.beat || null, likes: 0, streak: 0, bestStreak: S.bestStreak || 0, timer: null, dead: false, held: false,
    sk: Object.fromEntries(Object.keys(SKILLS).map((k) => [k, Array.isArray((S.sk || {})[k]) ? S.sk[k].slice() : [0, 0]])),
    add(skill, got, max) { if (this.dead) return; this.sk[skill][0] += got; this.sk[skill][1] += max; updateHud(); },
    miss(where, q, a, why, ref) {
      if (this.dead) return;
      const qq = Rich.plain(q); if (!this.review.some((r) => r.where === where && r.q === qq)) this.review.push({ where, q: qq, a: Rich.plain(a || ''), why: Rich.plain(why || '') });
      Drill.miss(ref);
    },
    combo(ok) {
      if (this.dead) return;
      if (ok) { this.streak++; this.bestStreak = Math.max(this.bestStreak, this.streak); if (this.streak >= 3 && this.streak % 3 === 0) { const s = $('#hud-streak'); if (s) { s.classList.remove('bump'); void s.offsetWidth; s.classList.add('bump'); } Sound.play('like'); } }
      else this.streak = 0;
      updateHud();
    },
  };
  $('#hud-timer').classList.add('hidden');
  if (m.twist === 'timed' && !Save.data.settings.relaxed) {
    const timer = $('#hud-timer');
    run.timer = { left: S.left != null ? S.left : m.timer, iv: 0 };
    const paint = () => { const L = Math.max(0, run.timer.left); timer.textContent = `${Math.floor(L / 60)}:${String(L % 60).padStart(2, '0')}`; timer.classList.toggle('low', L <= 30); };
    // the clock stops while a dialog is open, the beat is paused or the page is hidden
    const tick = () => {
      if (run.dead || UI.open || document.hidden || run.held || run.timer.left <= 0) return;
      run.timer.left--; paint();
      const L = run.timer.left;
      if (L <= 10 && L > 0) Sound.play('tick');
      if (L <= 0) { UI.toast('Story expired! Bonus waktu hilang, tetapi memorimu tetap bisa diselesaikan.'); Sound.play('sad'); }
    };
    timer.classList.remove('hidden');
    paint(); run.timer.iv = setInterval(tick, 1000);
    run.cleanup.push(() => clearInterval(run.timer.iv));
  }
  UI.show('play');
  runStage();
}
function runPct() {
  if (!G) return 0;
  let got = 0, max = 0;
  Object.values(G.sk).forEach(([g, mx]) => { got += g; max += mx; });
  return max ? clamp(Math.round((got / max) * 100), 0, 100) : 0;
}
function updateHud() {
  if (!G) return;
  const n = G.m.flow.length, any = Object.values(G.sk).some((x) => x[1]);
  $('#hud-bars').innerHTML = G.m.flow.map((s, i) => `<i class="${i < G.i ? 'done' : i === G.i ? 'now' : ''}"><b></b></i>`).join('');
  $('#hud-bars').style.setProperty('--n', n);
  $('#hud-likes').innerHTML = `${G.streak >= 2 ? `<span id="hud-streak">${icon('fire')}${G.streak}</span>` : ''}<span aria-label="Score">${icon('heart', 'solid')} ${any ? runPct() + '%' : '–'}</span>`;
}
function saveRun() {
  const g = G;
  Save.data.run = { id: g.m.id, i: g.i, sk: g.sk, review: g.review, own: g.own, beat: g.beat, bestStreak: g.bestStreak, left: g.timer ? g.timer.left : null };
  Save.save();
}
function runStage() {
  const run = G, m = run.m, id = m.flow[run.i], S = STAGES[id];
  updateHud();
  $('#hud-mem').innerHTML = `<b>${icon(S.icon)} ${S.name}</b><small>Stage ${run.i + 1}/${m.flow.length} · ${esc(m.title)}</small>`;
  UI.banner(`Stage ${run.i + 1} of ${m.flow.length}`, S.name, S.skills, S.icon);
  // a fresh element per stage: leftovers of an abandoned stage can never write into the next one
  const root = document.createElement('main'); root.id = 'stage'; root.className = 'stage-' + id;
  $('#stage').replaceWith(root);
  $('#screen-play').scrollTop = 0;
  const play = STAGE[id].run(root, () => {
    if (run.dead || G !== run) return;
    Voice.stop();
    run.i++;
    if (run.i < m.flow.length) { saveRun(); runStage(); }
    else { updateHud(); $('#hud-mem').innerHTML = `<b>${icon('check')} Recap</b><small>${esc(m.title)}</small>`; run.cleanup.splice(0).forEach((f) => f()); showReport($('#stage')); }
  });
  if ((Save.data.plays || 0) >= 2) foldLesson(root);
  return play;
}
/* players who know the stages get the explanation as one line they can open */
function foldLesson(root) {
  const l = $('div.learn', root), h = l && $('h3', l); if (!h) return;
  const d = document.createElement('details'), s = document.createElement('summary');
  d.className = l.className; s.append(...h.childNodes); h.remove(); d.append(s, ...l.childNodes); l.replaceWith(d);
}
function endRun() {
  if (!G) return;
  G.dead = true;
  G.cleanup.splice(0).forEach((f) => { try { f(); } catch (e) { /* ignore */ } });
  Voice.stop(); G = null;
  $$('.fx-banner').forEach((x) => x.remove());
}
async function leaveRun() {
  const run = G; if (!run || run.i >= run.m.flow.length) { endRun(); showFeed(); return; }
  const txt = run.i ? `Tahap yang sudah selesai (${run.i} dari ${run.m.flow.length}) tersimpan. Kamu bisa melanjutkan nanti dari feed.` : 'Tahap pertama belum selesai, jadi belum ada yang tersimpan.';
  if (await UI.confirm('Leave this memory?', txt, 'Leave', 'Stay') && G === run) { endRun(); showFeed(); }
}
/* the "more" menu in the bar of a running memory */
function playMenu() {
  const s = Save.data.settings, id = G ? G.m.flow[Math.min(G.i, G.m.flow.length - 1)] : 'roll';
  const card = UI.modal(`<div class="menu"><h2>Paused</h2>
    <button class="mrow" data-a="book">${icon('book')}<span><b>Handbook</b><small>Buka bantuan untuk tahap ini</small></span></button>
    <button class="mrow" data-a="tr">${icon('words')}<span><b>Terjemahan Indonesia</b><small>${s.tr ? 'Nyala' : 'Mati'}</small></span></button>
    <button class="mrow" data-a="sound">${icon(s.sound ? 'sound' : 'mute')}<span><b>Sound</b><small>${s.sound ? 'On' : 'Off'}</small></span></button>
    <button class="mrow" data-a="leave">${icon('back')}<span><b>Leave this memory</b><small>Tahap yang selesai tetap tersimpan</small></span></button>
    <div class="row-btns center"><button class="btn primary big" data-a="go">${icon('play')} Keep playing</button></div></div>`);
  $$('[data-a]', card).forEach((b) => b.onclick = () => {
    const a = b.dataset.a;
    if (a === 'book') handbook(STAGES[id].hb);
    else if (a === 'tr') { UI.setTr(!s.tr); playMenu(); }
    else if (a === 'sound') { toggleSound(); playMenu(); }
    else if (a === 'leave') { UI.close(); leaveRun(); }
    else UI.close();
  });
}
function toggleSound() {
  const s = Save.data.settings; s.sound = !s.sound; Save.save();
  if (!s.sound) { Music.stop(); Voice.stop(); } else if (!$('#bt-field')) Music.start();
}

/* ---------- handbook, word bank, badges, settings ---------- */
function handbook(open) {
  const card = UI.modal(`<div class="hb"><h2>Recount Handbook</h2>
    <div class="hb-tabs">${HANDBOOK.map((h, i) => `<button class="chip" data-i="${i}">${icon(h.icon)} ${esc(h.title)}</button>`).join('')}</div>
    <div class="hb-body" id="hb-body"></div></div>`, { cls: 'wide' });
  const show = (i) => {
    $('#hb-body', card).innerHTML = `<h3>${esc(HANDBOOK[i].title)}</h3>${withIcons(HANDBOOK[i].html)}`;
    $$('.hb-tabs .chip', card).forEach((c) => { const on = +c.dataset.i === i; c.classList.toggle('on', on); c.setAttribute('aria-pressed', on); if (on) { const t = $('.hb-tabs', card); t.scrollLeft = c.offsetLeft - t.clientWidth / 2 + c.clientWidth / 2; } });
    card.scrollTop = 0;
  };
  $$('.hb-tabs .chip', card).forEach((c) => c.onclick = () => show(+c.dataset.i));
  show(Math.max(0, HANDBOOK.findIndex((h) => h.id === open)));
}
const verbStats = () => Object.entries(Save.data.vstats).map(([b, s]) => ({ b, h: +s[0] || 0, mi: +s[1] || 0 })).filter((x) => VERBS[x.b]);
function wordBank() {
  const keys = Object.keys(Save.data.words).sort();
  const weak = verbStats().filter((x) => x.mi > 0).sort((a, b) => b.mi - a.mi || a.h - b.h).slice(0, 8);
  const card = UI.modal(`<div class="wb"><h2>Word Bank <small>${keys.length} collected</small></h2>
    <p class="note">Ketuk kata bergaris titik-titik di dalam game untuk mengumpulkannya.</p>
    ${keys.length ? `<div class="wb-list">${keys.map((k) => { const v = Rich.vocabFor(k); return v ? `<div class="wb-it"><b>${esc(k)}</b> ${UI.say(k)}<span>${esc(v.d)}</span><em>${esc(v.id)}</em></div>` : ''; }).join('')}</div>` : '<p class="center">No words yet. Tap the <span class="vw">underlined words</span> while you play!</p>'}
    ${weak.length ? `<h3>Verbs to practise</h3><div class="wb-verbs">${weak.map((x) => `<span><b>${x.b} → ${VERBS[x.b].p}</b><small>${x.h} benar · ${x.mi} salah</small></span>`).join('')}</div>` : ''}
    ${Drill.count ? `<div class="row-btns center"><button class="btn primary" id="wb-dr">${icon('target')} Practise my mistakes</button></div>` : ''}
    <h3>Key terms</h3><div class="wb-list">${Object.keys(GLOSSARY).map((k) => `<div class="wb-it"><b>${esc(k)}</b><span>${esc(GLOSSARY[k].d)}</span><em>${esc(GLOSSARY[k].id)}</em></div>`).join('')}</div></div>`, { cls: 'wide' });
  const b = $('#wb-dr', card); if (b) b.onclick = () => { UI.close(); showDrill(); };
}
function badges() {
  const got = Object.keys(BADGES).filter((k) => Save.data.badges[k]).length;
  UI.modal(`<div class="bd"><h2>Badges <small>${got}/${Object.keys(BADGES).length}</small></h2><div class="bd-grid">${Object.entries(BADGES).map(([id, b]) => `<div class="bd-it ${Save.data.badges[id] ? 'on' : ''}"><span>${icon(Save.data.badges[id] ? b.icon : 'lock')}</span><b>${esc(b.name)}</b><small>${esc(b.d)}</small></div>`).join('')}</div>
    <h3>Creator levels</h3><div class="ladder">${RANKS.map((r) => `<span class="${Save.data.xp >= r[0] ? 'on' : ''}">${icon(r[2])} ${r[1]}<small>${r[0]} XP</small></span>`).join('')}</div></div>`, { cls: 'wide' });
}
function settings() {
  const s = Save.data.settings, off = () => Math.round((s.beatOffset || 0) * 1000);
  const card = UI.modal(`<div class="set"><h2>Settings</h2>
    ${[['sound', 'sound', 'Sound effects', 'Efek suara dan musik beat'], ['music', 'music', 'Background music', 'Musik latar'], ['voice', 'voice', 'Voices', 'Suara voice note dan pengucapan'], ['tr', 'words', 'Indonesian translations', 'Tampilkan terjemahan'], ['relaxed', 'turtle', 'Relaxed mode', 'Tanpa timer, beat lebih lambat, baterai tidak habis']].map(([k, ic, l, d]) => `<label class="sw">${icon(ic)}<span><b>${l}</b><small>${d}</small></span><input type="checkbox" data-k="${k}" ${s[k] ? 'checked' : ''}><i aria-hidden="true"></i></label>`).join('')}
    <div class="sw">${icon('clock')}<span><b>Beat timing</b><small>Menyesuaikan sendiri dengan HP-mu. Naikkan jika tekananmu selalu dinilai terlambat.</small></span><div class="stp"><button aria-label="Earlier" data-d="-10">−</button><b id="set-off">${off()} ms</b><button aria-label="Later" data-d="10">+</button></div></div>
    <div class="row-btns"><button class="btn ghost" id="set-guide">${icon('bulb')} Cara bermain</button><button class="btn ghost" id="set-prof">${icon('pen')} Edit profile</button><button class="btn ghost danger" id="set-reset">${icon('trash')} Reset progress</button></div></div>`);
  $$('[data-k]', card).forEach((c) => c.onchange = () => {
    s[c.dataset.k] = c.checked; Save.save();
    if (c.dataset.k === 'music' || c.dataset.k === 'sound') { if (s.music && s.sound) Music.start(); else Music.stop(); }
    if (c.dataset.k === 'tr') UI.setTr(c.checked);
    if (c.dataset.k === 'voice' && !c.checked) Voice.stop();
  });
  $$('[data-d]', card).forEach((b) => b.onclick = () => { s.beatOffset = clamp((s.beatOffset || 0) + b.dataset.d / 1000, -0.1, 0.2); Save.save(); $('#set-off', card).textContent = off() + ' ms'; });
  $('#set-guide', card).onclick = guide;
  $('#set-prof', card).onclick = () => profile(false);
  $('#set-reset', card).onclick = async () => { if (await UI.confirm('Reset all progress?', 'Semua bintang, XP, lencana, dan kata akan dihapus. Ini tidak bisa dibatalkan.', 'Reset')) profile(true); };
}

/* ---------- Endless Beat arcade ---------- */
function arcadeVerbs() {
  const all = Object.values(VERBS), irr = all.filter((v) => v.irr).map((v) => v.b), weak = Drill.refs().filter((r) => r.startsWith('b:')).map((r) => r.slice(2));
  return [...irr, ...irr, ...all.filter((v) => !v.irr).map((v) => v.b), ...weak, ...weak];
}
function showArcade() {
  if (G) endRun();
  Music.start();
  const A = Save.data.arcade, vs = verbStats();
  const top = vs.filter((x) => x.h >= 3).sort((a, b) => (b.h - b.mi * 2) - (a.h - a.mi * 2)).slice(0, 6);
  const weak = vs.filter((x) => x.mi > 0).sort((a, b) => b.mi - a.mi).slice(0, 6);
  const vrow = (x, c) => `<div class="vb ${c}"><b>${x.b} → ${VERBS[x.b].p}</b><small>${x.h} benar · ${x.mi} salah</small></div>`;
  $('#screen-arcade').innerHTML = `<header class="app-bar"><button class="hbtn" id="ar-back" aria-label="Back to the feed">${icon('back')}</button><h2>Endless Beat</h2><span class="hbtn-gap"></span></header>
    <div class="ar-wrap">
      <div class="card ar-hero"><div class="ar-best"><small>YOUR BEST</small><b>${A.best.toLocaleString('en-US')}</b></div>
        <p>Every 8 notes the beat gets faster. Miss too much and your battery dies.</p>
        <div class="tr">Setiap 8 not, tempo naik. Terlalu banyak miss → baterai habis.</div>
        <div class="ar-modes">${[['Chill', 80, 'moon'], ['Normal', 92, 'ear'], ['Hype', 108, 'bolt']].map(([l, b, ic]) => `<button class="btn ${b === 92 ? 'primary' : 'ghost'} ar-go" data-b="${b}">${icon(ic)}<span>${l}</span><small>${b} BPM</small></button>`).join('')}</div>
        ${beatHowTo()}</div>
      <div class="card"><h3>Leaderboard <small>(this device)</small></h3>
        ${A.board.length ? `<ol class="board">${A.board.map((r, i) => `<li class="${i === 0 ? 'gold' : ''}"><span>${i + 1}</span><b>${esc(r.n)}</b><em>${(+r.s || 0).toLocaleString('en-US')}</em><small>${esc(r.bpm)} BPM · combo ×${esc(r.c)} · ${esc(r.d)}</small></li>`).join('')}</ol>` : '<p class="center small">No scores yet. Be the first!</p>'}</div>
      <div class="card"><h3>Your verbs</h3>
        <div class="vb-cols"><div><h4>Mastered</h4>${top.length ? top.map((x) => vrow(x, 'ok')).join('') : '<small>Hit a verb 3 times to see it here.</small>'}</div>
        <div><h4>Practise</h4>${weak.length ? weak.map((x) => vrow(x, 'no')).join('') : '<small>No misses yet.</small>'}</div></div></div>
    </div>`;
  UI.show('arcade');
  $('#ar-back').onclick = showFeed;
  $$('.ar-go').forEach((b) => b.onclick = () => playArcade(+b.dataset.b));
}
async function playArcade(bpm) {
  Sound.init(); Music.stop();
  const scr = $('#screen-arcade');
  scr.innerHTML = `<header class="app-bar"><button class="hbtn" id="ar-x" aria-label="Stop">${icon('back')}</button><h2>Endless Beat</h2><span class="hbtn-gap"></span></header><div class="ar-play"></div>`;
  let stop = null;
  $('#ar-x').onclick = () => { if (stop) stop(); showArcade(); };
  const play = $('.ar-play', scr);
  const res = await runBeat(play, { verbs: arcadeVerbs(), endless: true, bpm, relaxed: Save.data.settings.relaxed, onCleanup: (f) => { stop = f; } });
  if (!play.isConnected) return;
  const A = Save.data.arcade;
  const best = res.score > A.best;
  if (best) A.best = res.score;
  if (res.score > 0) {
    const d = new Date();
    A.board.push({ n: Save.data.name || 'You', s: res.score, c: res.maxCombo, bpm: res.maxBpm, d: `${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3)}` });
    A.board.sort((a, b) => b.s - a.s); A.board = A.board.slice(0, 5);
  }
  Save.save();
  const xp = Math.min(120, Math.floor(res.score / 400));
  if (xp) addXP(xp);
  if (res.score >= 15000) award('arcade');
  if (res.maxCombo >= 20) award('combo');
  Music.start();
  Sound.play(best ? 'fanfare' : 'level');
  if (best) UI.confetti(60);
  play.innerHTML = `<div class="card pop-in bt-res">${best ? '<div class="nb">New best!</div>' : ''}${beatResult(res, res.quit ? 'Round ended' : 'Battery died!')}
    <p class="center">+${xp} XP</p>
    <div class="row-btns center"><button class="btn ghost" id="ar-menu">Leaderboard</button><button class="btn primary big" id="ar-again">${icon('replay')} Play again</button></div></div>`;
  scr.scrollTop = 0;
  $('#ar-menu').onclick = showArcade;
  $('#ar-again').onclick = () => playArcade(bpm);
  $('#ar-again').focus({ preventScroll: true });
}

/* ---------- boot ---------- */
/* the phone keeps the height that is really visible, also with the on-screen keyboard open */
function fitPhone() {
  const vv = window.visualViewport, h = vv && vv.scale < 1.05 ? vv.height : window.innerHeight;
  const kb = vv && vv.scale < 1.05 && window.innerHeight - vv.height > 120;
  document.documentElement.style.setProperty('--vh', Math.round(h) + 'px');
  document.body.classList.toggle('kb', !!kb);
  const a = document.activeElement;
  if (a && /^(TEXTAREA|INPUT)$/.test(a.tagName) && a.type !== 'checkbox') { if (kb) window.scrollTo(0, 0); setTimeout(() => { if (document.activeElement === a) a.scrollIntoView({ block: 'center' }); }, 60); }
}
window.addEventListener('DOMContentLoaded', () => {
  Save.load();
  if (document.querySelector('script[data-game]')) document.body.classList.add('hub');
  UI.setTr(Save.data.settings.tr);
  $('#hud-exit').innerHTML = icon('x'); $('#hud-menu').innerHTML = icon('gear') + '<span>Menu</span>';
  $('#hud-exit').onclick = leaveRun;
  $('#hud-menu').onclick = playMenu;
  $('#hud-tr').onclick = () => UI.setTr(!Save.data.settings.tr);
  const clock = () => { $('#sb-time').textContent = hhmm(); };
  clock(); setInterval(clock, 20000);
  fitPhone();
  window.addEventListener('resize', fitPhone);
  if (window.visualViewport) window.visualViewport.addEventListener('resize', fitPhone);
  showLock();
});
