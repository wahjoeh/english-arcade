'use strict';
/* ============================================================
   MAIN: title, profile, guide, job board, run flow, extras
   ============================================================ */
const FLOW = [
  { id: 'ad', icon: 'ad', name: 'Vacancy', title: 'Read the job ad', skills: 'Reading · Vocabulary', goal: 'Ketuk baris iklan yang menjawab pertanyaan, lalu cocokkan singkatannya.' },
  { id: 'cv', icon: 'cv', name: 'CV', title: 'Build your CV', skills: 'Writing · Vocabulary', goal: 'Pilah informasi ke bagian CV, pilih pengalaman yang paling cocok, dan lengkapi kata kerja aksi.' },
  { id: 'letter', icon: 'letter', name: 'Letter', title: 'Write your application letter', skills: 'Writing · Formal expressions', goal: 'Pilih ungkapan formal yang tepat dan tulis satu kalimatmu sendiri.' },
  { id: 'call', icon: 'phone', name: 'Call', title: 'Answer the phone call', skills: 'Speaking · Listening', goal: 'Jawab telepon dengan sopan. Dengarkan baik-baik: hari, jam, tempat, dan barang bawaan!' },
  { id: 'interview', icon: 'chat', name: 'Interview', title: 'The job interview', skills: 'Speaking · Interview questions', goal: 'Jawab pewawancara, ucapkan dengan lantang, dan susun jawaban STAR.' },
  { id: 'offer', icon: 'trophy', name: 'Result', title: 'The decision', skills: 'Offer letter', goal: 'Buka email keputusan, lalu lihat rapormu.' },
];
const tierOpen = (t) => t === 1 || Save.data.unlockAll || JOBS.some((j) => j.tier === t - 1 && Save.data.hired[j.id]);
const TIERS = { 1: ['Entry Level', 'Part-time & first jobs'], 2: ['Professional', 'Get hired at any Entry Level job to unlock'], 3: ['Career Pro', 'Get hired at any Professional job to unlock'] };
const jobById = (id) => JOBS.find((j) => j.id === id);
const starRow = (n, cls = '') => `<span class="stars ${cls}" role="img" aria-label="${n} of 3 stars">${[1, 2, 3].map((i) => `<i class="${i <= n ? 'on' : ''}">${icon('star')}</i>`).join('')}</span>`;

/* ---------- title ---------- */
function showTitle() {
  Music.stop();
  const first = Save.data.name ? Save.data.name.split(' ')[0] : '';
  $('#screen-title').innerHTML = `<div class="title-bg" aria-hidden="true"><div class="sun"></div>${skyline()}</div>
    <div class="title-box pop-in">
      <div class="t-badge">SMA · English · Kelas XII</div>
      <h1><span>Career</span> Quest</h1>
      <p class="t-sub">From job ad to job offer. Apply, write, call and interview your way to your dream job.</p>
      ${heroArt(myLook())}
      <ol class="t-steps">${FLOW.map((f, i) => `<li><b>${i + 1}</b>${icon(f.icon)}<small>${f.name}</small></li>`).join('')}</ol>
      <div class="t-btns">
        <button class="btn gold big" id="t-go">${first ? 'Continue as ' + esc(first) : 'Start my career'} ${icon('next')}</button>
        ${first ? '<button class="btn outline" id="t-new">New profile</button>' : ''}
      </div>
      <div class="t-foot">Best with sound on · microphone optional</div>
    </div>`;
  UI.show('title');
  $('#t-go').onclick = () => { Sound.init(); Music.start('calm'); if (Save.data.name) enterBoard(); else profile(); };
  const n = $('#t-new'); if (n) n.onclick = () => { Sound.init(); profile(true); };
}
function skyline() {
  let x = 0, s = '<svg class="skyline" viewBox="0 0 1200 220" preserveAspectRatio="xMidYMax slice">';
  let r = 7; const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
  let win = '', n = 0;
  while (x < 1200) {
    const w = 40 + rnd() * 70, h = 60 + rnd() * 150, top = 220 - h;
    s += `<rect x="${x}" y="${top}" width="${w}" height="${h}" rx="3" fill="#fff" opacity="${(0.07 + rnd() * 0.08).toFixed(2)}"/>`;
    for (let wy = top + 10; wy < 210; wy += 18) for (let wx = x + 8; wx < x + w - 10; wx += 16) if (rnd() < 0.22) win += `<rect x="${wx.toFixed(0)}" y="${wy.toFixed(0)}" width="6" height="8" rx="1"${n++ % 17 === 0 ? ' class="tw"' : ''}/>`;
    x += w + 4 + rnd() * 10;
  }
  return s + `<g fill="#ffecaa" opacity=".55">${win}</g></svg>`;
}

/* ---------- profile ---------- */
function profile(fresh = false) {
  let look = fresh ? 0 : Save.data.look || 0;
  const wipes = fresh && !!(Save.data.xp || Object.keys(Save.data.stars).length);
  const card = UI.modal(`<div class="prof"><h2>${icon('idcard')} Create your profile</h2>
    <p class="help" lang="id">Ketik namamu dan pilih penampilan untuk wawancara.</p>
    <label for="pf-name">Full name</label>
    <input id="pf-name" maxlength="28" value="${fresh ? '' : esc(Save.data.name)}" placeholder="e.g. Dewi Anggraini" autocomplete="name" enterkeyhint="done">
    <div class="looks" role="group" aria-label="Choose your look">${LOOKS.map((l, i) => `<button class="look${i === look ? ' on' : ''}" data-i="${i}" aria-label="Look ${i + 1}" aria-pressed="${i === look}">${avatar(l, { bg: '#eef3fb' })}</button>`).join('')}</div>
    ${wipes ? '<p class="warn" lang="id">Profil baru akan menghapus semua progresmu di perangkat ini.</p>' : ''}
    <button class="btn primary big wide-btn" id="pf-go">${wipes ? 'Erase progress and start again' : 'Save profile'} ${icon('next')}</button></div>`, { close: !!Save.data.name, label: 'Create your profile' });
  $$('.look', card).forEach((b) => b.onclick = () => { look = +b.dataset.i; $$('.look', card).forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); });
  const inp = $('#pf-name', card); if (!TOUCH) inp.focus();
  let saved = false;
  const go = () => {
    if (saved) return; // a double tap must not run this twice
    const nm = inp.value.trim().replace(/\s+/g, ' ').replace(/(^|[\s'-])(\p{L})/gu, (m, a, b) => a + b.toUpperCase());
    if (nm.length < 2) { inp.classList.add('shake'); setTimeout(() => inp.classList.remove('shake'), 500); inp.focus(); UI.toast('Please type your name (2 letters or more).'); return; }
    if (fresh) { const seen = Save.data.seenGuide; Save.data = newProfileData(Save.data.settings); Save.data.seenGuide = seen; }
    saved = true;
    Save.data.name = nm; Save.data.look = look; Save.save();
    inp.blur(); UI.close(); Music.start('calm'); enterBoard();
  };
  $('#pf-go', card).onclick = go;
  inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
}

/* ---------- first-time guide (skippable) ---------- */
function guide() {
  const slides = [
    { art: `<div class="g-flow">${FLOW.map((f) => `<span>${icon(f.icon)}<small>${f.name}</small></span>`).join('')}</div>`, h: 'Kamu pencari kerja!', p: 'Pilih satu lowongan, lalu jalani 6 langkah: baca iklan, buat CV, tulis surat lamaran, terima telepon, wawancara, dan lihat hasilnya.' },
    { art: `<ul class="g-list"><li><span class="vw">word</span> Kata bergaris bisa diketuk untuk melihat artinya.</li><li><span class="g-key">ID</span> Tampilkan terjemahan Indonesia.</li><li><span class="g-key">${icon('sound')}</span> Dengarkan pengucapannya.</li><li><span class="g-key">${icon('book')}</span> Buka Handbook kalau lupa materinya.</li></ul>`, h: 'Alat bantumu', p: '' },
    { art: `<div class="g-meter"><div class="hm-bar"><i style="width:72%"></i><u></u></div><b>72%</b></div>${starRow(2, 'big')}`, h: 'Targetmu: diterima!', p: `Kumpulkan skor minimal ${PASS}% (garis pada meteran). 75% = 2 bintang, 90% = 3 bintang. Soal yang salah bisa dilatih lagi di Mistake Clinic.` },
  ];
  let k = 0;
  const card = UI.modal('<div class="guide" id="g-body"></div>', { label: 'How to play', onClose: () => { Save.data.seenGuide = true; Save.save(); } });
  const draw = () => {
    const s = slides[k];
    $('#g-body', card).innerHTML = `<div class="pop-in" lang="id">${s.art}<h2>${s.h}</h2>${s.p ? `<p>${s.p}</p>` : ''}</div>
      <div class="g-dots" aria-label="Slide ${k + 1} of ${slides.length}">${slides.map((x, i) => `<i class="${i === k ? 'on' : ''}"></i>`).join('')}</div>
      <div class="row-btns spread"><button class="btn ghost" id="g-skip">${k ? 'Back' : 'Skip'}</button><button class="btn primary" id="g-next">${k < slides.length - 1 ? 'Next' : 'Let’s go!'} ${icon('next')}</button></div>`;
    $('#g-skip', card).onclick = () => { if (k) { k--; draw(); } else UI.close(); };
    $('#g-next', card).onclick = () => { if (k < slides.length - 1) { k++; draw(); } else UI.close(); };
    if (!TOUCH) $('#g-next', card).focus();
  };
  draw();
}

/* ---------- job board ---------- */
function enterBoard() {
  showBoard();
  if (!Save.data.seenGuide) guide();
}
function showBoard() {
  if (G) G.end();
  G = null; Rich.job = null; Music.setMood('calm');
  const rk = rankOf(Save.data.xp);
  const prog = rk.next ? Math.round((Save.data.xp - rk.from) / (rk.next - rk.from) * 100) : 100;
  const hiredN = JOBS.filter((j) => Save.data.hired[j.id]).length;
  const run = savedRun();
  const nMiss = Clinic.count();
  $('#screen-board').innerHTML = `
    <header class="b-top">
      <div class="me"><div class="me-av">${avatar(myLook(), { bg: '#e8eef8' })}</div>
        <div class="me-t"><b>${esc(Save.data.name)}</b><span>${icon(rk.icon)} ${rk.name} · ${Save.data.xp} XP</span><div class="bar" title="To the next rank"><i style="width:${prog}%"></i></div></div></div>
      <div class="b-stats"><span>${icon('briefcase')} ${hiredN}/${JOBS.length} hired</span><span>${icon('book')} ${Object.keys(Save.data.words).length} words</span><span>${icon('medal')} ${Object.keys(Save.data.badges).filter((k) => BADGES[k]).length}/${Object.keys(BADGES).length} badges</span></div>
      <nav class="b-tools">
        <button class="tool" id="b-hb">${icon('book')}<span>Handbook</span></button>
        <button class="tool" id="b-wb">${icon('search')}<span>Words</span></button>
        <button class="tool" id="b-bd">${icon('medal')}<span>Badges</span></button>
        <button class="tool tr-btn" id="b-tr" aria-pressed="false"><b class="ic">ID</b><span>Translate</span></button>
        <button class="tool" id="b-set">${icon('gear')}<span>Settings</span></button>
      </nav>
    </header>
    <main class="b-wrap">
      ${run ? `<button class="resume" id="b-resume" style="--jc:${run.job.color}">${logo(run.job)}<div><small>Unfinished application</small><b>${esc(run.job.title)}</b><span>Step ${run.i + 1} of ${FLOW.length}: ${FLOW[run.i].name}</span></div><em>Continue ${icon('next')}</em></button>` : ''}
      <div class="b-head"><h1>Job Board</h1><p>Choose a vacancy. Score <b>${PASS}%</b> or more to get hired.</p></div>
      ${[1, 2, 3].map((t) => {
        const open = tierOpen(t);
        return `<section class="tier ${open ? '' : 'locked'}"><h3><span>Tier ${t}</span> ${TIERS[t][0]}</h3>${open ? '' : `<p class="lock-note">${icon('lock')} ${TIERS[t][1]}</p>`}
        <div class="jobs">${JOBS.filter((j) => j.tier === t).map((j) => {
          const st = Save.data.stars[j.id] || 0, hired = Save.data.hired[j.id];
          return `<button class="job" data-id="${j.id}" style="--jc:${j.color}" ${open ? '' : 'aria-disabled="true"'}>
            <div class="job-art">${scene(j, { fit: 'xMidYMid', box: '0 0 400 228' })}${hired ? '<span class="j-hired">HIRED</span>' : ''}${open ? '' : `<span class="j-lock">${icon('lock')}</span>`}</div>
            <div class="job-logo">${logo(j)}</div>
            <div class="j-body"><small>${esc(j.company)} · ${esc(j.sector)}</small><b>${esc(j.title)}</b><p>${esc(j.blurb)}</p>
            <div class="j-meta"><span>${esc(j.type)}</span><span>${j.named ? 'named contact' : 'no contact name'}</span></div>
            <div class="j-foot">${starRow(st)}<span class="j-best">${Save.data.best[j.id] != null ? `Best ${Save.data.best[j.id]}%` : 'Not tried yet'}</span></div></div></button>`;
        }).join('')}</div></section>`;
      }).join('')}
      <h3 class="x-h">Practice</h3>
      <section class="extras">
        <button class="extra clinic-x" id="x-clinic"><span class="x-ic">${icon('clinic')}</span><div><b>Mistake Clinic ${nMiss ? `<em class="count">${nMiss}</em>` : ''}</b><small>${nMiss ? 'Practise the questions you missed' : 'Empty for now. Nice work!'}</small></div></button>
        <button class="extra" id="x-rush"><span class="x-ic">${icon('bolt')}</span><div><b>Formal or Informal?</b><small>60-second challenge · best ${Save.data.rushBest || 0}</small></div></button>
        <button class="extra" id="x-hb"><span class="x-ic">${icon('book')}</span><div><b>Handbook</b><small lang="id">Materi surat, CV, telepon, dan wawancara</small></div></button>
        <button class="extra" id="x-help"><span class="x-ic">${icon('help')}</span><div><b>How to play</b><small lang="id">Panduan singkat</small></div></button>
      </section>
      <label class="teacher"><input type="checkbox" id="x-unlock" ${Save.data.unlockAll ? 'checked' : ''}> Teacher mode: unlock all jobs</label>
    </main>`;
  UI.show('board');
  $$('.job').forEach((b) => b.onclick = () => {
    const job = jobById(b.dataset.id);
    if (!tierOpen(job.tier)) { Sound.play('bad'); UI.toast(`${icon('lock')} <span>${TIERS[job.tier][1]}.</span>`); return; }
    jobIntro(job);
  });
  if (run) $('#b-resume').onclick = () => startJob(run.job, run);
  $('#b-hb').onclick = $('#x-hb').onclick = () => handbook();
  $('#b-wb').onclick = wordBank;
  $('#b-bd').onclick = badges;
  $('#b-set').onclick = settings;
  $('#b-tr').onclick = () => UI.setTr(!Save.data.settings.tr);
  $('#x-clinic').onclick = () => Clinic.open(refreshBoard);
  $('#x-rush').onclick = rush;
  $('#x-help').onclick = guide;
  $('#x-unlock').onchange = (e) => { Save.data.unlockAll = e.target.checked; Save.save(); refreshBoard(); };
  UI.setTr(Save.data.settings.tr);
}
function refreshBoard() {
  if (document.body.dataset.screen !== 'board') return;
  const y = window.scrollY; showBoard(); window.scrollTo(0, y);
}

function jobIntro(job) {
  Rich.job = job;
  const run = savedRun();
  const resume = run && run.job.id === job.id ? run : null;
  const card = UI.modal(`<div class="intro" style="--jc:${job.color}">
    <div class="in-art">${scene(job, { fit: 'xMidYMid', box: '0 0 400 228' })}</div>
    <div class="in-h">${logo(job)}<div><small>${esc(job.company)} · ${esc(job.sector)}</small><h2>${esc(job.title)}</h2></div></div>
    <p>${esc(job.blurb)}</p>
    <div class="in-focus">${icon('target')} <span>Language focus: <b>${esc(job.focus)}</b></span></div>
    <ol class="in-steps">${FLOW.map((f) => `<li>${icon(f.icon)}<div><b>${f.title}</b><small>${f.skills}</small></div></li>`).join('')}</ol>
    <p class="help" lang="id">Skor minimal ${PASS}% untuk diterima. Kata bergaris bisa diketuk untuk melihat artinya.</p>
    <div class="modal-foot">
      ${resume ? `<button class="btn primary big" id="in-res">Continue: step ${resume.i + 1}, ${FLOW[resume.i].name} ${icon('next')}</button><button class="btn ghost" id="in-go">Start over</button>` : `<button class="btn primary big" id="in-go">Apply for this job ${icon('next')}</button>`}
    </div></div>`, { label: job.title });
  $('#in-go', card).onclick = () => { if (resume) { Save.data.run = null; Save.save(); } UI.close(); startJob(job); };
  if (resume) $('#in-res', card).onclick = () => { UI.close(); startJob(job, resume); };
}

/* ---------- a run: score keeping, timers, checkpoints ---------- */
const emptySkills = () => ({ reading: [0, 0], writing: [0, 0], speaking: [0, 0], vocab: [0, 0] });
/* the checkpoint in the save, or null if it is missing or no longer makes sense */
function savedRun() {
  const r = Save.data.run;
  if (!r || typeof r !== 'object') return null;
  const job = jobById(r.job);
  if (!job || !(r.i > 0 && r.i < FLOW.length) || !r.sk || !tierOpen(job.tier)) return null;
  return { job, i: r.i, sk: r.sk, review: Array.isArray(r.review) ? r.review : [], best: r.best || 0 };
}
function newRun(job, from) {
  return {
    job, i: from ? from.i : 0,
    sk: Object.assign(emptySkills(), from ? JSON.parse(JSON.stringify(from.sk)) : {}),
    review: from ? from.review.slice() : [],
    streak: 0, bestStreak: from ? from.best : 0,
    got: 0, max: 0, prev: null, dead: false, quiet: false, news: [], timers: new Set(),
    /* timers that stop by themselves when the player leaves or the step changes */
    later(fn, ms) { const t = setTimeout(() => { this.timers.delete(t); if (!this.dead) fn(); }, ms); this.timers.add(t); return t; },
    every(fn, ms) { const t = setInterval(() => { if (!this.dead) fn(); }, ms); this.timers.add(t); return t; },
    sleep(ms) { return new Promise((res) => this.later(res, ms)); },
    stop(t) { clearTimeout(t); clearInterval(t); this.timers.delete(t); },
    halt() { this.timers.forEach((t) => { clearTimeout(t); clearInterval(t); }); this.timers.clear(); },
    end() { this.dead = true; this.halt(); Voice.stop(); Mic.abort(); },
    add(skill, got, max) {
      this.sk[skill][0] += got; this.sk[skill][1] += max;
      this.got += got; this.max += max;
      this.streak = got === max ? this.streak + 1 : 0;
      this.bestStreak = Math.max(this.bestStreak, this.streak);
      if (got > 0) UI.float(`+${got}`);
      updateHud();
      if (this.streak >= 3) combo(this.streak);
    },
    /* m: { where, q, a, y (your answer), why, wrong: [other options] } */
    miss(m) {
      const r = { where: m.where, q: Rich.plain(m.q), a: Rich.plain(m.a), y: m.y ? Rich.plain(m.y) : '', why: m.why || '' };
      if (!this.review.some((x) => x.where === r.where && x.q === r.q && x.a === r.a)) this.review.push(r);
      if (m.wrong) Clinic.add(Object.assign({}, r, { wrong: m.wrong.map((w) => Rich.plain(w)) }));
    },
  };
}
function startJob(job, from) {
  Rich.job = job;
  if (G) G.end();
  G = newRun(job, from);
  if (Sound.ctx) Music.start('calm');
  $('#screen-play').style.setProperty('--jc', job.color);
  $('#hud-job').innerHTML = `${logo(job)}<div><b>${esc(job.title)}</b><small>${esc(job.company)}</small></div>`;
  UI.show('play');
  runStage();
}
function combo(n) {
  const c = $('#hud-combo'); if (!c) return;
  c.innerHTML = `${icon('flame')} ${n}`;
  c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump');
}
function updateHud() {
  if (!G) return;
  $('#hud-track').innerHTML = FLOW.map((f, i) => `<li class="pip ${i < G.i ? 'done' : i === G.i ? 'now' : ''}"${i === G.i ? ' aria-current="step"' : ''}><span>${icon(i < G.i ? 'check' : f.icon)}</span><small>${f.name}</small></li>`).join('');
  const has = Object.values(G.sk).some(([, m]) => m > 0), pct = runPct();
  const meter = $('#hud-meter');
  meter.classList.toggle('pass', has && pct >= PASS);
  meter.setAttribute('aria-valuenow', has ? pct : 0);
  $('i', meter).style.width = (has ? pct : 0) + '%';
  $('#hud-score').textContent = has ? pct + '%' : '–';
  const c = $('#hud-combo'); if (G.streak < 3) c.innerHTML = '';
}
/* the card between steps: what you just did, what comes next, the goal */
function runStage() {
  const run = G, f = FLOW[run.i];
  run.halt(); Voice.stop(); Mic.abort(); UI.hidePop();
  if (run.i > 0) { Save.data.run = { job: run.job.id, i: run.i, sk: run.sk, review: run.review, best: run.bestStreak }; Save.save(); }
  run.got = 0; run.max = 0;
  updateHud();
  Music.setMood(f.id === 'interview' ? 'tense' : 'calm');
  const root = $('#stage');
  root.className = 'stage-intro';
  const prev = run.prev;
  const ratio = prev && prev.max ? prev.got / prev.max : 0;
  root.innerHTML = `<div class="step-wrap scroll"><div class="step-card pop-in">
    ${prev ? `<div class="sc-done">${starRow(ratio >= 0.9 ? 3 : ratio >= 0.7 ? 2 : ratio >= 0.4 ? 1 : 0, 'anim')}<b>${prev.name} done: ${prev.got}/${prev.max} points</b><span lang="id">${ratio >= 0.9 ? 'Luar biasa!' : ratio >= 0.7 ? 'Bagus! Pertahankan.' : ratio >= 0.4 ? 'Lumayan. Langkah berikutnya bisa lebih baik.' : 'Jangan menyerah. Baca penjelasannya, ya.'}</span></div>` : ''}
    <div class="sc-ic">${icon(f.icon)}</div>
    <small>Step ${run.i + 1} of ${FLOW.length} · ${f.skills}</small>
    <h2>${f.title}</h2>
    <p lang="id">${f.goal}</p>
    <button class="btn primary big" id="sc-go">${run.i ? 'Continue' : 'Start'} ${icon('next')}</button>
  </div></div>`;
  Sound.play(prev ? 'stage' : 'pop');
  const go = $('#sc-go', root);
  go.onclick = () => {
    if (G !== run || run.dead) return;
    go.disabled = true;
    root.innerHTML = ''; root.className = 'stage-' + f.id;
    STAGE[f.id].run(root, () => {
      if (G !== run || run.dead) return;
      run.halt(); Voice.stop(); Mic.abort();
      run.prev = { name: f.name, got: run.got, max: run.max };
      run.i++;
      if (run.i < FLOW.length) runStage(); else showBoard();
    });
  };
  if (!TOUCH) go.focus({ preventScroll: true });
}
function leaveRun() {
  if (!G) { showBoard(); return; }
  Voice.stop(); Mic.abort();
  const saved = G.i > 0;
  const card = UI.modal(`<div class="center"><h3>Leave this application?</h3>
    <p lang="id">${saved ? `Progresmu tersimpan. Kamu bisa melanjutkan dari awal langkah ${G.i + 1} (${FLOW[G.i].name}).` : 'Kamu belum menyelesaikan satu langkah pun, jadi belum ada yang tersimpan.'}</p>
    <div class="row-btns center"><button class="btn ghost" id="lv-no">Stay</button><button class="btn primary" id="lv-yes">Leave</button></div></div>`, { label: 'Leave this application?' });
  $('#lv-no', card).onclick = () => UI.close();
  $('#lv-yes', card).onclick = () => { UI.close(); showBoard(); };
}

/* ---------- extras ---------- */
function handbook(open) {
  const card = UI.modal(`<div class="hb"><h2>${icon('book')} Career Handbook</h2>
    <div class="hb-tabs">${HANDBOOK.map((h, i) => `<button class="chip" data-i="${i}">${icon(h.icon)} ${esc(h.title.split(' (')[0])}</button>`).join('')}</div>
    <div class="hb-body" id="hb-body" lang="id"></div></div>`, { cls: 'wide', label: 'Career Handbook' });
  const show = (i) => { $('#hb-body', card).innerHTML = `<h3>${esc(HANDBOOK[i].title)}</h3>${HANDBOOK[i].html}`; $$('.hb-tabs .chip', card).forEach((c) => { const on = +c.dataset.i === i; c.classList.toggle('on', on); c.setAttribute('aria-pressed', on); }); };
  $$('.hb-tabs .chip', card).forEach((c) => c.onclick = () => show(+c.dataset.i));
  show(Math.max(0, HANDBOOK.findIndex((h) => h.id === open)));
}
function allVocab() {
  const all = Object.assign({}, GLOSSARY);
  JOBS.forEach((j) => Object.assign(all, j.vocab));
  return all;
}
function wordBank() {
  const all = allVocab();
  const keys = Object.keys(Save.data.words).filter((k) => all[k]).sort();
  const total = Object.keys(all).length;
  UI.modal(`<div class="wb"><h2>${icon('search')} Word Bank</h2>
    <div class="wb-prog"><div class="bar"><i style="width:${Math.round(keys.length / total * 100)}%"></i></div><b>${keys.length}/${total}</b></div>
    <p class="help" lang="id">Ketuk kata bergaris di dalam game untuk mengumpulkannya.</p>
    ${keys.length ? `<div class="wb-list">${keys.map((k) => { const v = all[k]; return `<div class="wb-it"><div><b>${esc(k)}</b> ${UI.say(k)}</div><span>${esc(v.d)}</span><em lang="id">ID: ${esc(v.id)}</em></div>`; }).join('')}</div>` : '<p class="center">No words yet. Tap the <u>underlined words</u> while you play!</p>'}</div>`, { cls: 'wide', label: 'Word Bank' });
}
function badges() {
  UI.modal(`<div class="bd"><h2>${icon('medal')} Badges</h2><div class="bd-grid">${Object.entries(BADGES).map(([id, b]) => `<div class="bd-it ${Save.data.badges[id] ? 'on' : ''}"><span>${icon(Save.data.badges[id] ? b.icon : 'lock')}</span><b>${esc(b.name)}</b><small>${esc(b.d)}</small></div>`).join('')}</div>
    <h3>Career ladder</h3><ol class="ladder">${RANKS.map((r) => `<li class="${Save.data.xp >= r[0] ? 'on' : ''}">${icon(r[2])}<b>${r[1]}</b><small>${r[0]} XP</small></li>`).join('')}</ol></div>`, { cls: 'wide', label: 'Badges' });
}
function settings() {
  const s = Save.data.settings;
  const card = UI.modal(`<div class="set"><h2>${icon('gear')} Settings</h2>
    ${[['muted', 'Mute everything'], ['sound', 'Sound effects'], ['music', 'Music'], ['voice', 'Voices (read aloud)'], ['tr', 'Indonesian translations']].map(([k, l]) => `<label class="sw"><span>${l}</span><input type="checkbox" role="switch" data-k="${k}" ${s[k] ? 'checked' : ''}></label>`).join('')}
    <p class="small">Microphone for speaking practice: ${Mic.supported ? '<b>available</b>. Allow it when the browser asks.' : '<b>not available</b> in this browser. Chrome or Edge can score your pronunciation.'}</p>
    <div class="row-btns"><button class="btn ghost" id="set-prof">${icon('pencil')} Edit profile</button><button class="btn ghost" id="set-help">${icon('help')} How to play</button><button class="btn ghost danger" id="set-reset">${icon('trash')} Reset progress</button></div></div>`, { label: 'Settings', onClose: refreshBoard });
  $$('[data-k]', card).forEach((c) => c.onchange = () => {
    s[c.dataset.k] = c.checked; Save.save();
    if (c.dataset.k === 'tr') UI.setTr(c.checked);
    applyAudio();
  });
  $('#set-prof', card).onclick = () => { UI.close(); profile(false); };
  $('#set-help', card).onclick = () => { UI.close(); guide(); };
  $('#set-reset', card).onclick = () => {
    const c = UI.modal(`<div class="center"><h3>Reset all progress?</h3><p lang="id">Bintang, XP, lencana, dan kata yang terkumpul akan dihapus. Tindakan ini tidak bisa dibatalkan.</p>
      <div class="row-btns center"><button class="btn ghost" id="rs-no">Keep my progress</button><button class="btn danger-fill" id="rs-yes">Reset everything</button></div></div>`, { label: 'Reset all progress?' });
    $('#rs-no', c).onclick = () => UI.close();
    $('#rs-yes', c).onclick = () => { UI.close(); profile(true); };
  };
}
function applyAudio() {
  const s = Save.data.settings;
  if (s.muted || !s.music) Music.stop(); else if (Sound.ctx) Music.start();
  if (s.muted || !s.voice) Voice.stop();
  syncSound();
}
function syncSound() {
  const b = $('#hud-sound'); if (!b) return;
  const m = Save.data.settings.muted;
  b.innerHTML = icon(m ? 'mute' : 'sound');
  b.setAttribute('aria-label', m ? 'Sound is off. Turn sound on' : 'Sound is on. Mute');
  b.setAttribute('aria-pressed', m ? 'true' : 'false');
}

/* Formal or informal? 60-second rush */
function rush() {
  let score = 0, left = 60, deck = shuffle(RUSH), k = 0, lock = false, streak = 0, pending = null, tick = null;
  const missed = [];
  const card = UI.modal(`<div class="rush"><h2>${icon('bolt')} Formal or Informal?</h2>
    <div class="rs-top"><span>Time <b id="rs-t">60</b>s</span><span>Score <b id="rs-s">0</b></span><span>Streak <b id="rs-k">0</b></span></div>
    <div class="rs-time"><i id="rs-bar"></i></div>
    <div class="rs-card" id="rs-c" aria-live="polite"></div>
    <div class="rs-btns"><button class="btn rs-f" id="rs-f">${icon('briefcase')} FORMAL <small>← key</small></button><button class="btn rs-i" id="rs-i">${icon('chat')} INFORMAL <small>→ key</small></button></div>
    <p class="help" id="rs-help" lang="id">Apakah ungkapan ini pantas untuk surat lamaran, telepon resmi, atau wawancara?</p></div>`, { label: 'Formal or Informal?', onClose: () => { stop(); refreshBoard(); } });
  const stop = () => { clearInterval(tick); clearTimeout(pending); document.removeEventListener('keydown', kd); };
  const show = () => { if (k >= deck.length) { deck = shuffle(RUSH); k = 0; } lock = false; const c = $('#rs-c', card); c.className = 'rs-card'; c.innerHTML = `<div class="pop-in">“${esc(deck[k][0])}”</div>`; };
  const answer = (formal) => {
    if (lock || left <= 0) return;
    lock = true;
    const [text, isF, why] = deck[k];
    const ok = !!isF === formal;
    const c = $('#rs-c', card); c.classList.add(ok ? 'ok' : 'no');
    if (ok) { score++; streak++; Sound.play('good'); } else {
      streak = 0; Sound.play('bad');
      if (!missed.some((m) => m[0] === text)) missed.push(deck[k]);
      c.innerHTML = `<div><b>This is ${isF ? 'FORMAL' : 'INFORMAL'}.</b><small lang="id">${esc(why)}</small></div>`;
    }
    $('#rs-s', card).textContent = score; $('#rs-k', card).textContent = streak;
    pending = setTimeout(() => { k++; show(); }, ok ? 260 : 1900);
  };
  const kd = (e) => { if (e.key === 'ArrowLeft') answer(true); if (e.key === 'ArrowRight') answer(false); };
  const end = () => {
    stop();
    const best = score > (Save.data.rushBest || 0);
    if (best) Save.data.rushBest = score;
    Save.save();
    if (score >= 20) award('rush');
    addXP(score * 2);
    missed.forEach(([t, f, why]) => Clinic.add({ where: 'Formal or informal?', q: `“${t}” is…`, a: f ? 'formal' : 'informal', why, wrong: [f ? 'informal' : 'formal'] }));
    const c = $('#rs-c', card); c.className = 'rs-card';
    c.innerHTML = `<div class="pop-in"><b class="rs-final">${score}</b> correct!${best ? ' New best!' : ''}<br><small>+${score * 2} XP</small></div>`;
    $('#rs-help', card).remove();
    $('.rs-btns', card).innerHTML = '<button class="btn primary" id="rs-again">Play again</button>';
    if (missed.length) $('.rush', card).insertAdjacentHTML('beforeend', `<div class="rs-missed"><b>Review</b><ul>${missed.map(([t, f, why]) => `<li><span>“${esc(t)}” = <b>${f ? 'formal' : 'informal'}</b></span><small lang="id">${esc(why)}</small></li>`).join('')}</ul></div>`);
    $('#rs-again', card).onclick = () => { UI.close(); rush(); };
    Sound.play('level');
  };
  document.addEventListener('keydown', kd);
  $('#rs-f', card).onclick = () => answer(true);
  $('#rs-i', card).onclick = () => answer(false);
  tick = setInterval(() => {
    if (document.hidden) return; // the clock waits while the phone is locked
    left--; $('#rs-t', card).textContent = left; $('#rs-bar', card).style.width = (left / 60 * 100) + '%';
    if (left <= 10) Sound.play('tick');
    if (left <= 0) end();
  }, 1000);
  show();
}

/* ---------- boot ---------- */
window.addEventListener('DOMContentLoaded', () => {
  Save.load();
  UI.setTr(Save.data.settings.tr);
  $('#hud-exit').innerHTML = icon('back');
  $('#hud-book').innerHTML = icon('book');
  $('#hud-exit').onclick = leaveRun;
  $('#hud-book').onclick = () => handbook(G ? { ad: 'ad', cv: 'cv', letter: 'letter', call: 'phone', interview: 'interview', offer: 'letter' }[(FLOW[G.i] || FLOW[0]).id] : null);
  $('#hud-tr').onclick = () => UI.setTr(!Save.data.settings.tr);
  $('#hud-sound').onclick = () => { Save.data.settings.muted = !Save.data.settings.muted; Save.save(); applyAudio(); };
  syncSound();
  showTitle();
});
