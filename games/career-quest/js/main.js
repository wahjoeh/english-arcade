'use strict';
/* ============================================================
   MAIN: title, profile, job board, run flow, extras
   ============================================================ */
const FLOW = [
  { id: 'ad', icon: '📄', name: 'Vacancy', title: 'Read the job ad', skills: 'Reading · Vocabulary' },
  { id: 'cv', icon: '🧾', name: 'CV', title: 'Build your CV', skills: 'Writing · Vocabulary' },
  { id: 'letter', icon: '✉️', name: 'Letter', title: 'Write your application letter', skills: 'Writing · Formal expressions' },
  { id: 'call', icon: '📞', name: 'Call', title: 'Answer the phone call', skills: 'Speaking · Listening' },
  { id: 'interview', icon: '🤝', name: 'Interview', title: 'The job interview', skills: 'Speaking · Interview questions' },
  { id: 'offer', icon: '🏆', name: 'Result', title: 'The decision', skills: 'Offer letter' },
];
const tierOpen = (t) => t === 1 || Save.data.unlockAll || JOBS.some((j) => j.tier === t - 1 && Save.data.hired[j.id]);
const TIERS = { 1: ['Entry Level', 'Part-time & first jobs'], 2: ['Professional', 'Unlock: get hired at any Entry Level job'], 3: ['Career Pro', 'Unlock: get hired at any Professional job'] };

/* ---------- title ---------- */
function showTitle() {
  Music.stop();
  $('#screen-title').innerHTML = `<div class="title-bg"><div class="sun"></div>${skyline()}</div>
    <div class="title-box pop-in">
      <div class="t-badge">SMA · English · Kelas XII</div>
      <h1><span>Career</span> Quest</h1>
      <p class="t-sub">From job ad to job offer — apply, write, call and interview your way to your dream job.</p>
      <div class="t-steps">${FLOW.map((f) => `<span>${f.icon}<small>${f.name}</small></span>`).join('<i>›</i>')}</div>
      <button class="btn primary big" id="t-go">${Save.data.name ? 'Continue as ' + esc(Save.data.name.split(' ')[0]) : 'Start my career'} ›</button>
      ${Save.data.name ? '<button class="btn ghost" id="t-new">New profile</button>' : ''}
      <div class="t-foot">🎧 Sound & 🎙️ microphone recommended · Application letter · CV · Formal expressions · Interview questions</div>
    </div>`;
  UI.show('title');
  $('#t-go').onclick = () => { Sound.init(); Music.start('calm'); if (Save.data.name) showBoard(); else profile(); };
  const n = $('#t-new'); if (n) n.onclick = () => { Sound.init(); profile(true); };
}
function skyline() {
  let x = 0, s = '<svg class="skyline" viewBox="0 0 1200 220" preserveAspectRatio="xMidYMax slice" aria-hidden="true">';
  let r = 7; const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
  let win = '';
  while (x < 1200) {
    const w = 40 + rnd() * 70, h = 60 + rnd() * 150, top = 220 - h;
    s += `<rect x="${x}" y="${top}" width="${w}" height="${h}" rx="3" fill="rgba(255,255,255,${0.1 + rnd() * 0.1})"/>`;
    for (let wy = top + 10; wy < 210; wy += 16) for (let wx = x + 8; wx < x + w - 10; wx += 14) if (rnd() < 0.3) win += `<rect x="${wx}" y="${wy}" width="6" height="8" rx="1"/>`;
    x += w + 4 + rnd() * 10;
  }
  return s + `<g fill="rgba(255,236,170,.75)" class="wins">${win}</g></svg>`;
}

/* ---------- profile ---------- */
function profile(fresh = false) {
  let look = fresh ? 0 : Save.data.look || 0;
  const card = UI.modal(`<div class="prof"><h2>🪪 Create your profile</h2>
    <p class="tr" style="display:block">Ketik namamu dan pilih penampilan untuk wawancara.</p>
    <label>Full name <input id="pf-name" maxlength="28" value="${fresh ? '' : esc(Save.data.name)}" placeholder="e.g. Dewi Anggraini"></label>
    <div class="looks">${LOOKS.map((l, i) => `<button class="look${i === look ? ' on' : ''}" data-i="${i}">${avatar(l, { bg: '#eef3fb' })}</button>`).join('')}</div>
    ${fresh && Save.data.name ? '<p class="warn">⚠️ A new profile resets your progress.</p>' : ''}
    <button class="btn primary big" id="pf-go">Save profile ›</button></div>`, { close: !!Save.data.name });
  $$('.look', card).forEach((b) => b.onclick = () => { look = +b.dataset.i; $$('.look', card).forEach((x) => x.classList.toggle('on', x === b)); });
  const inp = $('#pf-name', card); inp.focus();
  const go = () => {
    const nm = inp.value.trim().replace(/\s+/g, ' ').replace(/\b\w/g, (m) => m.toUpperCase());
    if (nm.length < 2) { inp.classList.add('shake'); setTimeout(() => inp.classList.remove('shake'), 500); return; }
    if (fresh) { const s = Save.data.settings; Save.data = { name: '', look: 0, xp: 0, stars: {}, best: {}, hired: {}, words: {}, badges: {}, rushBest: 0, clearVoice: 0, settings: s, unlockAll: false }; }
    Save.data.name = nm; Save.data.look = look; Save.save();
    UI.close(); Music.start('calm'); showBoard();
  };
  $('#pf-go', card).onclick = go;
  inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
}

/* ---------- job board ---------- */
function showBoard() {
  G = null; Rich.job = null; Music.setMood('calm');
  const rk = rankOf(Save.data.xp);
  const prog = rk.next ? Math.round((Save.data.xp - rk.from) / (rk.next - rk.from) * 100) : 100;
  const hiredN = Object.keys(Save.data.hired).length;
  $('#screen-board').innerHTML = `
    <header class="b-top">
      <div class="me"><div class="me-av">${avatar(myLook(), { bg: '#e8eef8' })}</div>
        <div><b>${esc(Save.data.name)}</b><span>${rk.icon} ${rk.name} · ${Save.data.xp} XP</span><div class="bar"><i style="width:${prog}%"></i></div></div></div>
      <div class="b-stats"><span>💼 ${hiredN}/${JOBS.length} hired</span><span>📚 ${Object.keys(Save.data.words).length} words</span><span>🏅 ${Object.keys(Save.data.badges).length}/${Object.keys(BADGES).length}</span></div>
      <div class="b-tools">
        <button class="hbtn" id="b-hb" title="Handbook">📖 <span>Handbook</span></button>
        <button class="hbtn" id="b-wb" title="Word Bank">📚 <span>Words</span></button>
        <button class="hbtn" id="b-bd" title="Badges">🏅</button>
        <button class="hbtn tr-btn" id="b-tr" title="Indonesian translation">ID</button>
        <button class="hbtn" id="b-set" title="Settings">⚙️</button>
      </div>
    </header>
    <div class="b-wrap">
      <div class="b-head"><h1>📌 Job Board</h1><p>Choose a vacancy. Every application has 6 steps: ${FLOW.map((f) => f.icon + ' ' + f.name).join(' › ')}</p></div>
      ${[1, 2, 3].map((t) => {
        const open = tierOpen(t);
        return `<section class="tier ${open ? '' : 'locked'}"><h3><span>Tier ${t}</span> ${TIERS[t][0]} <small>${open ? '' : '🔒 ' + TIERS[t][1]}</small></h3>
        <div class="jobs">${JOBS.filter((j) => j.tier === t).map((j) => {
          const st = Save.data.stars[j.id] || 0, hired = Save.data.hired[j.id];
          return `<button class="job" data-id="${j.id}" style="--jc:${j.color}" ${open ? '' : 'disabled'}>
            <div class="j-pin"></div><div class="j-logo">${j.logo}</div>
            <div class="j-body"><small>${esc(j.company)} · ${esc(j.sector)}</small><b>${esc(j.title)}</b><p>${esc(j.blurb)}</p>
            <div class="j-meta"><span>${esc(j.type)}</span>${j.named ? '<span>✉️ named contact</span>' : '<span>✉️ Dear Sir or Madam</span>'}</div></div>
            <div class="j-stars">${[1, 2, 3].map((i) => `<i class="${i <= st ? 'on' : ''}">★</i>`).join('')}${Save.data.best[j.id] != null ? `<small>best ${Save.data.best[j.id]}%</small>` : ''}</div>
            ${hired ? '<div class="j-hired">HIRED</div>' : ''}${open ? '' : '<div class="j-lock">🔒</div>'}</button>`;
        }).join('')}</div></section>`;
      }).join('')}
      <section class="extras">
        <button class="extra" id="x-rush"><span>⚡</span><div><b>Formal or Informal?</b><small>60-second challenge · best ${Save.data.rushBest || 0}</small></div></button>
        <button class="extra" id="x-hb"><span>📖</span><div><b>Handbook</b><small>Letter, CV, phone & interview tips (Bahasa Indonesia)</small></div></button>
      </section>
      <label class="teacher"><input type="checkbox" id="x-unlock" ${Save.data.unlockAll ? 'checked' : ''}> 👩‍🏫 Teacher mode: unlock all jobs</label>
    </div>`;
  UI.show('board');
  $$('.job').forEach((b) => b.onclick = () => jobIntro(JOBS.find((j) => j.id === b.dataset.id)));
  $('#b-hb').onclick = $('#x-hb').onclick = () => handbook();
  $('#b-wb').onclick = wordBank;
  $('#b-bd').onclick = badges;
  $('#b-set').onclick = settings;
  $('#b-tr').onclick = () => UI.setTr(!Save.data.settings.tr);
  $('#x-rush').onclick = rush;
  $('#x-unlock').onchange = (e) => { Save.data.unlockAll = e.target.checked; Save.save(); showBoard(); };
  UI.setTr(Save.data.settings.tr);
}

function jobIntro(job) {
  Rich.job = job;
  const card = UI.modal(`<div class="intro" style="--jc:${job.color}">
    <div class="in-h"><div class="in-logo">${job.logo}</div><div><small>${esc(job.company)} · ${esc(job.sector)}</small><h2>${esc(job.title)}</h2></div></div>
    <p>${esc(job.blurb)}</p>
    <div class="in-focus">🎯 Language focus: <b>${esc(job.focus)}</b></div>
    <ol class="in-steps">${FLOW.map((f) => `<li><span>${f.icon}</span><b>${f.title}</b><small>${f.skills}</small></li>`).join('')}</ol>
    <p class="tr" style="display:block">Kamu butuh skor minimal ${PASS}% untuk diterima. Ketuk kata bergaris untuk melihat artinya.</p>
    <button class="btn primary big" id="in-go">Apply for this job ›</button></div>`, { cls: 'wide' });
  $('#in-go', card).onclick = () => { UI.close(); startJob(job); };
}

/* ---------- a run ---------- */
function startJob(job) {
  Rich.job = job;
  G = {
    job, i: 0, review: [], timers: [],
    sk: { reading: [0, 0], writing: [0, 0], speaking: [0, 0], vocab: [0, 0] },
    add(skill, got, max) { this.sk[skill][0] += got; this.sk[skill][1] += max; updateHud(); },
    miss(where, q, a, why) { if (!this.review.some((r) => r.where === where && r.q === q)) this.review.push({ where, q: Rich.plain(q), a: Rich.plain(a), why }); },
  };
  $('#screen-play').style.setProperty('--jc', job.color);
  $('#hud-job').innerHTML = `<span class="hj-logo">${job.logo}</span><div><b>${esc(job.title)}</b><small>${esc(job.company)}</small></div>`;
  UI.show('play');
  runStage();
}
function updateHud() {
  if (!G) return;
  $('#hud-track').innerHTML = FLOW.map((f, i) => `<div class="pip ${i < G.i ? 'done' : i === G.i ? 'now' : ''}"><span>${i < G.i ? '✓' : f.icon}</span><small>${f.name}</small></div>`).join('<i class="pip-line"></i>');
  $('#hud-score').textContent = runPct() + '%';
}
function runStage() {
  const f = FLOW[G.i];
  updateHud();
  Music.setMood(f.id === 'interview' ? 'tense' : 'calm');
  UI.banner(`Step ${G.i + 1} of ${FLOW.length}`, f.title, f.skills, G.job.color);
  const root = $('#stage');
  root.innerHTML = ''; root.className = 'stage-' + f.id;
  window.scrollTo(0, 0);
  STAGE[f.id].run(root, () => {
    if (!G) return;
    Voice.stop(); Mic.stop();
    G.i++;
    if (G.i < FLOW.length) runStage(); else showBoard();
  });
}
function leaveRun() {
  UI.modal(`<div class="center"><h3>Leave this application?</h3><p>Your progress for this job will be lost.</p>
    <div class="row-btns center"><button class="btn ghost" id="lv-no">Stay</button><button class="btn primary" id="lv-yes">Leave</button></div></div>`);
  $('#lv-no').onclick = () => UI.close();
  $('#lv-yes').onclick = () => { UI.close(); if (G) G.timers.forEach(clearInterval); Voice.stop(); Mic.stop(); showBoard(); };
}

/* ---------- extras ---------- */
function handbook(open) {
  const card = UI.modal(`<div class="hb"><h2>📖 Career Handbook</h2>
    <div class="hb-tabs">${HANDBOOK.map((h, i) => `<button class="chip${(open ? h.id === open : i === 0) ? ' on' : ''}" data-i="${i}">${h.icon} ${esc(h.title.split(' (')[0])}</button>`).join('')}</div>
    <div class="hb-body" id="hb-body"></div></div>`, { cls: 'wide' });
  const show = (i) => { $('#hb-body', card).innerHTML = `<h3>${HANDBOOK[i].icon} ${esc(HANDBOOK[i].title)}</h3>${HANDBOOK[i].html}`; $$('.hb-tabs .chip', card).forEach((c) => c.classList.toggle('on', +c.dataset.i === i)); };
  $$('.hb-tabs .chip', card).forEach((c) => c.onclick = () => show(+c.dataset.i));
  show(Math.max(0, HANDBOOK.findIndex((h) => h.id === open)));
}
function wordBank() {
  const keys = Object.keys(Save.data.words).sort();
  const all = Object.keys(GLOSSARY).length;
  UI.modal(`<div class="wb"><h2>📚 Word Bank <small>${keys.length} collected</small></h2>
    <p class="tr" style="display:block">Ketuk kata bergaris di dalam game untuk mengumpulkannya. Ada ${all}+ kata karier untuk dikumpulkan.</p>
    ${keys.length ? `<div class="wb-list">${keys.map((k) => { const v = Rich.vocabFor(k) || JOBS.map((j) => j.vocab && j.vocab[k]).find(Boolean); return v ? `<div class="wb-it"><b>${esc(k)}</b> ${UI.say(k)}<span>${esc(v.d)}</span><em>🇮🇩 ${esc(v.id)}</em></div>` : ''; }).join('')}</div>` : '<p class="center">No words yet. Tap the <span class="vw">underlined words</span> while you play!</p>'}</div>`, { cls: 'wide' });
}
function badges() {
  UI.modal(`<div class="bd"><h2>🏅 Badges</h2><div class="bd-grid">${Object.entries(BADGES).map(([id, b]) => `<div class="bd-it ${Save.data.badges[id] ? 'on' : ''}"><span>${b.icon}</span><b>${esc(b.name)}</b><small>${esc(b.d)}</small></div>`).join('')}</div>
    <h3>Career ladder</h3><div class="ladder">${RANKS.map((r) => `<span class="${Save.data.xp >= r[0] ? 'on' : ''}">${r[2]} ${r[1]}<small>${r[0]} XP</small></span>`).join('')}</div></div>`, { cls: 'wide' });
}
function settings() {
  const s = Save.data.settings;
  const card = UI.modal(`<div class="set"><h2>⚙️ Settings</h2>
    ${[['sound', '🔊 Sound effects'], ['music', '🎵 Music'], ['voice', '🗣️ Voices (text-to-speech)'], ['tr', '🇮🇩 Indonesian translations']].map(([k, l]) => `<label class="sw"><input type="checkbox" data-k="${k}" ${s[k] ? 'checked' : ''}> ${l}</label>`).join('')}
    <p class="small">🎙️ Microphone for speaking practice: ${Mic.supported ? '<b>available</b> (Chrome / Edge). Allow the microphone when the browser asks.' : '<b>not available in this browser</b> — use Chrome or Edge to get pronunciation scores.'}</p>
    <button class="btn ghost" id="set-prof">✏️ Edit profile</button> <button class="btn ghost danger" id="set-reset">Reset all progress</button></div>`);
  $$('[data-k]', card).forEach((c) => c.onchange = () => {
    s[c.dataset.k] = c.checked; Save.save();
    if (c.dataset.k === 'music') { if (c.checked) Music.start(); else Music.stop(); }
    if (c.dataset.k === 'tr') UI.setTr(c.checked);
    if (c.dataset.k === 'voice' && !c.checked) Voice.stop();
    syncSound();
  });
  $('#set-prof', card).onclick = () => { UI.close(); profile(false); };
  $('#set-reset', card).onclick = () => { if (confirm('Reset all progress? This cannot be undone.')) { UI.close(); profile(true); } };
}
function syncSound() { const b = $('#hud-sound'); if (b) b.textContent = Save.data.settings.sound ? '🔊' : '🔇'; }

/* Formal or informal? 60-second rush */
function rush() {
  let score = 0, left = 60, deck = shuffle(RUSH), k = 0, lock = false, streak = 0;
  const card = UI.modal(`<div class="rush"><h2>⚡ Formal or Informal?</h2>
    <div class="rs-top"><span>⏱ <b id="rs-t">60</b>s</span><span>Score <b id="rs-s">0</b></span><span>🔥 <b id="rs-k">0</b></span></div>
    <div class="rs-card" id="rs-c"></div>
    <div class="rs-btns"><button class="btn rs-f" id="rs-f">👔 FORMAL <small>←</small></button><button class="btn rs-i" id="rs-i">👕 INFORMAL <small>→</small></button></div>
    <p class="tr" style="display:block">Apakah ungkapan ini pantas untuk surat lamaran, telepon resmi, atau wawancara?</p></div>`, { onClose: () => { clearInterval(t); document.removeEventListener('keydown', kd); } });
  const show = () => { if (k >= deck.length) { deck = shuffle(RUSH); k = 0; } $('#rs-c', card).innerHTML = `<div class="pop-in">“${esc(deck[k][0])}”</div>`; };
  const answer = (formal) => {
    if (lock || left <= 0) return;
    const ok = !!deck[k][1] === formal;
    if (ok) { score++; streak++; Sound.play('good'); } else { streak = 0; Sound.play('bad'); }
    $('#rs-s', card).textContent = score; $('#rs-k', card).textContent = streak;
    const c = $('#rs-c', card); c.classList.add(ok ? 'ok' : 'no');
    lock = true; setTimeout(() => { c.classList.remove('ok', 'no'); lock = false; k++; show(); }, ok ? 250 : 700);
  };
  const kd = (e) => { if (e.key === 'ArrowLeft') answer(true); if (e.key === 'ArrowRight') answer(false); };
  document.addEventListener('keydown', kd);
  $('#rs-f', card).onclick = () => answer(true);
  $('#rs-i', card).onclick = () => answer(false);
  const t = setInterval(() => {
    left--; $('#rs-t', card).textContent = left; if (left <= 10) Sound.play('tick');
    if (left <= 0) {
      clearInterval(t); document.removeEventListener('keydown', kd);
      const best = score > (Save.data.rushBest || 0);
      if (best) Save.data.rushBest = score; Save.save();
      if (score >= 20) award('rush');
      addXP(score * 2);
      $('#rs-c', card).innerHTML = `<div class="pop-in"><b>${score}</b> correct!${best ? ' 🏆 New best!' : ''}<br><small>+${score * 2} XP</small></div>`;
      $('.rs-btns', card).innerHTML = '<button class="btn primary" id="rs-again">Play again</button>';
      $('#rs-again', card).onclick = () => { UI.close(); rush(); };
      Sound.play('level');
    }
  }, 1000);
  show();
}

/* ---------- boot ---------- */
window.addEventListener('DOMContentLoaded', () => {
  Save.load();
  UI.setTr(Save.data.settings.tr);
  $('#hud-exit').onclick = leaveRun;
  $('#hud-book').onclick = () => handbook(G ? { ad: 'ad', cv: 'cv', letter: 'letter', call: 'phone', interview: 'interview', offer: 'letter' }[FLOW[G.i].id] : null);
  $('#hud-tr').onclick = () => UI.setTr(!Save.data.settings.tr);
  $('#hud-sound').onclick = () => { Save.data.settings.sound = !Save.data.settings.sound; Save.save(); syncSound(); if (!Save.data.settings.sound) { Music.stop(); Voice.stop(); } else if (Save.data.settings.music) Music.start(); };
  syncSound();
  showTitle();
});
