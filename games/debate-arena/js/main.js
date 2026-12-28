'use strict';
/* ============================================================
   MAIN: title, profile, first-time guide, tournament, side
   draw, match flow with resume, handbook, word bank, badges,
   lightning round
   ============================================================ */
const tierOpen = (t) => t === 1 || Save.data.unlockAll || MOTIONS.some((m) => m.tier === t - 1 && (Save.data.won[m.id + '-pro'] || Save.data.won[m.id + '-con']));
const motionById = (id) => MOTIONS.find((m) => m.id === id);

/* ---------- title ---------- */
function showTitle() {
  Music.stop();
  const name = Save.data.name;
  const rival = motionById('homework').rivals.con.look;
  $('#screen-title').innerHTML = `<div class="title-bg" aria-hidden="true"><div class="beam b1"></div><div class="beam b2"></div><div class="beam b3"></div>${crowdSvg()}</div>
    <div class="title-box pop-in">
      <div class="t-badge">SMA · English · Analytical Exposition</div>
      <h1><span class="t-pro">DEBATE</span> <span class="t-con">ARENA</span></h1>
      ${heroArt(name ? myLook() : LOOKS[0], rival)}
      <p class="t-sub">Pick a side. Hunt for evidence. Build your case. Out-argue your rival in front of three judges.</p>
      <ol class="t-steps">${FLOW.map((f) => `<li>${ic(f.icon)}<span>${f.name}</span></li>`).join('')}</ol>
      <div class="t-btns">
        <button class="btn primary big" id="t-go">${name ? 'Continue as ' + esc(name.split(' ')[0]) : 'Enter the arena'} ${ic('next')}</button>
        ${name ? '<button class="btn ghost" id="t-new">New debater</button>' : ''}
      </div>
      <div class="t-foot" lang="id">Latihan teks eksposisi analitis: thesis, argumen, reiteration, dan bahasa persuasif.</div>
    </div>`;
  UI.show('title');
  $('#t-go').onclick = () => { Sound.init(); Music.start('calm'); if (!Save.data.name) profile(); else enterHall(); };
  const n = $('#t-new'); if (n) n.onclick = () => { Sound.init(); profile(true); };
}
function crowdSvg() {
  let s = '<svg class="t-crowd" viewBox="0 0 1200 160" preserveAspectRatio="xMidYMax slice" aria-hidden="true">', r = 11;
  const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
  for (let row = 0; row < 3; row++) for (let x = -10; x < 1220; x += 26 + rnd() * 10) {
    const y = 70 + row * 32 + rnd() * 6, c = `rgba(0,0,0,${0.35 + row * 0.18})`;
    s += `<circle cx="${x}" cy="${y}" r="11" fill="${c}"/><rect x="${x - 15}" y="${y + 9}" width="30" height="40" rx="12" fill="${c}"/>`;
  }
  return s + '</svg>';
}
/* into the tournament; show the guide the very first time */
function enterHall() {
  showBracket();
  if (!Save.data.guide) guide();
}

/* ---------- profile ---------- */
function profile(fresh = false) {
  let look = fresh ? 0 : Save.data.look || 0;
  const card = UI.modal(`<div class="prof"><h2>${ic('user')} Debater registration</h2>
    <p class="small" lang="id">Ketik namamu dan pilih penampilan untuk podium debat.</p>
    <label>Full name <input id="pf-name" maxlength="28" autocomplete="name" enterkeyhint="done" value="${fresh ? '' : esc(Save.data.name)}" placeholder="e.g. Dewi Anggraini"></label>
    <div class="looks" role="group" aria-label="Choose your look">${LOOKS.map((l, i) => `<button class="look${i === look ? ' on' : ''}" data-i="${i}" aria-label="Look ${i + 1}" aria-pressed="${i === look}">${avatar(l, { bg: '#eef1f8' })}</button>`).join('')}</div>
    ${fresh && Save.data.name ? `<p class="warn">${ic('warn')} A new debater resets your progress. <span lang="id">(Semua progres akan dihapus.)</span></p>` : ''}
    <button class="btn primary big" id="pf-go">Register ${ic('next')}</button></div>`, { close: !!Save.data.name });
  $$('.look', card).forEach((b) => b.onclick = () => { look = +b.dataset.i; $$('.look', card).forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); });
  const inp = $('#pf-name', card);
  if (!window.matchMedia('(pointer: coarse)').matches) inp.focus(); // no surprise keyboard on phones
  const go = () => {
    const nm = inp.value.trim().replace(/\s+/g, ' ').replace(/(^|\s)\w/g, (c) => c.toUpperCase());
    if (nm.length < 2) { inp.classList.add('shake'); inp.focus(); setTimeout(() => inp.classList.remove('shake'), 500); return; }
    if (fresh) Save.data = freshData(Save.data.settings);
    Save.data.name = nm; Save.data.look = look; Save.save();
    UI.close(); Music.start('calm'); enterHall();
  };
  $('#pf-go', card).onclick = go;
  inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
}

/* ---------- first-time guide ---------- */
function guide() {
  let i = 0;
  const card = UI.modal('<div class="guide"></div>', { onClose: () => { Save.data.guide = 1; Save.save(); } });
  const box = $('.guide', card);
  const draw = () => {
    const g = GUIDE[i], last = i === GUIDE.length - 1;
    box.innerHTML = `<div class="gd-art">${medalArt(g.icon)}</div><h2 lang="id">${g.t}</h2><p lang="id">${g.d}</p>
      <div class="gd-dots" aria-label="Step ${i + 1} of ${GUIDE.length}">${GUIDE.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div>
      <div class="row-btns center">${last ? '' : '<button class="btn ghost gd-skip">Lewati</button>'}<button class="btn primary gd-next">${last ? 'Mulai!' : 'Lanjut'} ${ic('next')}</button></div>`;
    $('.gd-next', box).onclick = () => { if (last) UI.close(); else { i++; draw(); } };
    const sk = $('.gd-skip', box); if (sk) sk.onclick = () => UI.close();
  };
  draw();
}

/* ---------- tournament ---------- */
function nextGoal() {
  const won = (t) => MOTIONS.some((m) => m.tier === t && (Save.data.won[m.id + '-pro'] || Save.data.won[m.id + '-con']));
  if (!won(1)) return ['Win one Rookie Cup debate to open the Regional Championship.', 'Menangkan satu debat Rookie Cup untuk membuka babak Regional.'];
  if (!won(2)) return ['Win one Regional debate to open the National Final.', 'Menangkan satu debat Regional untuk membuka National Final.'];
  const left = MOTIONS.filter((m) => !Save.data.won[m.id + '-pro'] && !Save.data.won[m.id + '-con']).length;
  if (left) return [`Win the ${left} motion${left > 1 ? 's' : ''} you have not won yet.`, `Masih ada ${left} mosi yang belum dimenangkan.`];
  const sides = MOTIONS.length * 2 - Object.keys(Save.data.won).length;
  if (sides) return [`Win from both sides: ${sides} to go.`, 'Menangkan setiap mosi dari sisi PRO dan CONTRA.'];
  const stars = MOTIONS.reduce((n, m) => n + (Save.data.stars[m.id] || 0), 0);
  return stars < MOTIONS.length * 3 ? ['Collect three stars on every motion.', 'Kumpulkan tiga bintang di setiap mosi.'] : ['You are a Tournament Legend. Try the Lightning Round!', 'Kamu sudah jadi legenda turnamen!'];
}
function showBracket() {
  if (G) { G.timers.forEach(clearInterval); G = null; }
  Voice.stop();
  Rich.motion = null; Music.setMood('calm');
  const rk = rankOf(Save.data.xp);
  const prog = rk.next ? Math.round((Save.data.xp - rk.from) / (rk.next - rk.from) * 100) : 100;
  const wins = Object.keys(Save.data.won).length;
  const stars = MOTIONS.reduce((n, m) => n + (Save.data.stars[m.id] || 0), 0);
  const goal = nextGoal();
  const rs = Save.data.resume, rm = rs && FLOW[rs.i] && SIDE[rs.side] && motionById(rs.id);
  const miss = Mistakes.list.length;
  const tool = (id, icon, label, cls = '') => `<button class="hbtn tool ${cls}" id="${id}">${icon}<span>${label}</span></button>`;
  $('#screen-board').innerHTML = `<div class="b-hero">
    <header class="b-top">
      <div class="me"><div class="me-av">${avatar(myLook(), { bg: '#e9ecf5' })}</div>
        <div><b>${esc(Save.data.name)}</b><span>${ic(rk.icon)} ${rk.name} · ${Save.data.xp} XP</span><div class="bar" aria-label="Progress to the next rank"><i style="width:${prog}%"></i></div></div></div>
      <div class="b-stats"><span>${ic('trophy')} ${wins}/${MOTIONS.length * 2} wins</span><span>${ic('star')} ${stars}/${MOTIONS.length * 3}</span><span>${ic('words')} ${Object.keys(Save.data.words).length} words</span><span>${ic('medal')} ${Object.keys(Save.data.badges).length}/${Object.keys(BADGES).length}</span></div>
      <div class="b-tools">
        ${tool('b-hb', ic('book'), 'Handbook')}
        ${tool('b-wb', ic('words'), 'Words')}
        ${tool('b-bd', ic('medal'), 'Badges')}
        ${tool('b-tr', '<b class="id-ic">ID</b>', 'Terjemah', 'tr-btn')}
        ${tool('b-set', ic('gear'), 'Settings')}
      </div>
    </header>
    <div class="b-head"><h1>Tournament</h1>
      <div class="b-goal">${ic('target')}<div><b>Next goal:</b> ${goal[0]}<small lang="id">${goal[1]}</small></div></div></div></div>
    <div class="b-wrap">
      ${rm ? `<section class="resume" style="--mc:${rm.color}"><div class="rz-art">${motionArt(rm.id)}</div><div class="rz-b"><small>Unfinished debate</small><b>${esc(rm.title)} · ${SIDE[rs.side].name}</b><span>Round ${rs.i + 1} of ${FLOW.length}: ${FLOW[rs.i].name}</span></div>
        <div class="rz-btns"><button class="btn primary" id="rz-go">${ic('play')} Resume</button><button class="btn ghost" id="rz-x">Discard</button></div></section>` : ''}
      ${miss ? `<button class="practice-card" id="x-prac">${ic('target')}<div><b>Practice my mistakes</b><small>${miss} question${miss > 1 ? 's' : ''} to master</small></div><span class="pc-go">${ic('next')}</span></button>` : ''}
      ${[1, 2, 3].map((t) => {
        const open = tierOpen(t);
        return `<section class="tier t${t} ${open ? '' : 'locked'}"><h3><span>Stage ${t}</span> ${TIERS[t].name} <small>${open ? TIERS[t].sub : ic('lock') + ' ' + TIERS[t].lock}</small></h3>
        <div class="motions">${MOTIONS.filter((m) => m.tier === t).map((m) => {
          const st = Save.data.stars[m.id] || 0, wp = Save.data.won[m.id + '-pro'], wc = Save.data.won[m.id + '-con'];
          return `<button class="mo" data-id="${m.id}" style="--mc:${m.color}" ${open ? '' : 'disabled'}>
            <div class="mo-art">${motionArt(m.id)}${open ? '' : `<span class="mo-lock">${ic('lock')}</span>`}
              <span class="mo-stars" role="img" aria-label="${st} of 3 stars">${[1, 2, 3].map((i) => `<i class="${i <= st ? 'on' : ''}">${ic('star')}</i>`).join('')}</span></div>
            <div class="mo-b"><small>${esc(m.title)}</small><b>“${esc(m.motion)}”</b>
              <div class="mo-vs">${esc(m.rivals.pro.school)} <i>vs</i> ${esc(m.rivals.con.school)}</div>
              <div class="mo-won"><span class="pro ${wp ? 'on' : ''}">${ic(wp ? 'check' : 'up')} PRO</span><span class="con ${wc ? 'on' : ''}">${ic(wc ? 'check' : 'down')} CONTRA</span>${Save.data.best[m.id] != null ? `<em>best ${Save.data.best[m.id]}%</em>` : ''}</div></div></button>`;
        }).join('')}</div></section>`;
      }).join('')}
      <section class="extras">
        <button class="extra" id="x-rush">${ic('bolt')}<div><b>Lightning Round</b><small>Thesis, Argument or Reiteration? · 60 s · best ${Save.data.rushBest || 0}</small></div></button>
        <button class="extra" id="x-hb">${ic('book')}<div><b>Debate Handbook</b><small lang="id">Struktur, ciri bahasa, bukti &amp; fallacy (Bahasa Indonesia)</small></div></button>
      </section>
      <label class="teacher"><input type="checkbox" id="x-unlock" ${Save.data.unlockAll ? 'checked' : ''}> Teacher mode: unlock all motions</label>
      <p class="small center">All schools, people, institutions and statistics in this game are fictional, created for practice.</p>
    </div>`;
  UI.show('board');
  $$('.mo').forEach((b) => b.onclick = () => chooseSide(motionById(b.dataset.id)));
  $('#b-hb').onclick = $('#x-hb').onclick = () => handbook();
  $('#b-wb').onclick = wordBank;
  $('#b-bd').onclick = badges;
  $('#b-set').onclick = settings;
  $('#b-tr').onclick = () => UI.setTr(!Save.data.settings.tr);
  $('#x-rush').onclick = lightning;
  $('#x-unlock').onchange = (e) => { Save.data.unlockAll = e.target.checked; Save.save(); showBracket(); };
  if (rm) {
    $('#rz-go').onclick = resumeMatch;
    $('#rz-x').onclick = () => { Save.data.resume = null; Save.save(); showBracket(); };
  }
  const pr = $('#x-prac'); if (pr) pr.onclick = () => Mistakes.practise(showBracket);
  UI.setTr(Save.data.settings.tr);
}

/* ---------- side draw ---------- */
function chooseSide(m) {
  Rich.motion = m;
  let alive = true;
  const card = UI.modal(`<div class="intro" style="--mc:${m.color}">
    <div class="in-art">${motionArt(m.id)}</div>
    <small>${esc(TIERS[m.tier].name)} · ${esc(m.title)}</small><h2>“${esc(m.motion)}”</h2><div class="tr" lang="id">${esc(m.motionId)}</div>
    <p>${Rich.html(m.context)}</p><p class="tr" lang="id">${esc(m.contextId)}</p>
    ${Save.data.resume ? `<p class="warn">${ic('warn')} Starting here replaces your unfinished debate.</p>` : ''}
    <div class="sides">
      <button class="side-btn pro" data-s="pro">${ic('up')}<b>PRO</b><small>I agree with the motion</small><em>vs ${esc(m.rivals.con.name)}, ${esc(m.rivals.con.school)}</em></button>
      <button class="side-btn con" data-s="con">${ic('down')}<b>CONTRA</b><small>I disagree with the motion</small><em>vs ${esc(m.rivals.pro.name)}, ${esc(m.rivals.pro.school)}</em></button>
    </div>
    <div class="center"><button class="btn ghost coin-btn" id="coin">${ic('coin')}<span>Toss a coin like a real tournament <b>+20&nbsp;XP</b></span></button></div>
    <div class="coin-stage"></div>
    <p class="tr" lang="id">Di turnamen sungguhan, posisi sering diundi. Debater hebat bisa membela kedua sisi!</p></div>`, { cls: 'wide', onClose: () => { alive = false; } });
  const go = (s, coin) => { alive = false; UI.close(); startMatch(m, s, coin); };
  $$('.side-btn', card).forEach((b) => b.onclick = () => go(b.dataset.s, false));
  $('#coin', card).onclick = async () => {
    $$('.side-btn, #coin', card).forEach((b) => b.disabled = true);
    const s = Math.random() < 0.5 ? 'pro' : 'con';
    $('.coin-stage', card).innerHTML = `<div class="coin spin-${s}"><div class="cf pro">${ic('up')}<b>PRO</b></div><div class="cf con">${ic('down')}<b>CONTRA</b></div></div>`;
    reveal($('.coin-stage', card));
    Sound.play('flip');
    await wait(1900);
    if (!alive) return; // closed during the toss
    Sound.play('gavel');
    $('.coin-stage', card).insertAdjacentHTML('beforeend', `<div class="coin-res pop-in">You will argue <b style="color:${SIDE[s].color}">${SIDE[s].name}</b>!</div>`);
    reveal($('.coin-res', card));
    await wait(1300);
    if (!alive) return;
    go(s, true);
  };
}

/* ---------- a match ---------- */
function newMatch(m, side, coin) {
  return {
    m, side, coin, i: 0, review: [], timers: [], own: {}, args: [], clips: [], streak: 0,
    hook: '', thesis: '', reit: '',
    sk: { reading: [0, 0], writing: [0, 0], critical: [0, 0], persuasive: [0, 0] },
    add(skill, got, max) { this.sk[skill][0] += got; this.sk[skill][1] += max; updateHud(); },
    miss(where, q, a, why, whyId) { if (!this.review.some((r) => r.where === where && r.q === Rich.plain(q))) this.review.push({ where, q: Rich.plain(q), a: Rich.plain(a), why: Rich.plain(why || ''), whyId: whyId || '' }); },
  };
}
function openPlay(m, side) {
  Rich.motion = m;
  $('#screen-play').style.setProperty('--mc', m.color);
  $('#hud-mo').innerHTML = `<b>${esc(m.title)}</b><small class="${side}">${ic(SIDE[side].icon)} ${SIDE[side].name}</small>`;
  UI.show('play');
}
function startMatch(m, side, coin) {
  if (G) G.timers.forEach(clearInterval);
  Voice.stop();
  G = newMatch(m, side, coin);
  Save.data.resume = null; Save.save();
  openPlay(m, side);
  runStage();
}

/* The match is stored at the start of every round, so a reload or
   an accidental exit costs at most the current round. */
function snapshot() {
  if (!G || G.i === 0 || FLOW[G.i].id === 'verdict') return;
  // a deep copy: points earned later in this round must not leak into the saved start-of-round state
  Save.data.resume = JSON.parse(JSON.stringify({
    id: G.m.id, side: G.side, coin: G.coin, i: G.i, sk: G.sk, review: G.review, own: G.own,
    hook: G.hook, thesis: G.thesis, reit: G.reit, clips: G.clips.map((c) => ({ id: c.id, v: c.v })),
    args: G.args.map((a) => ({ point: a.point, ev: a.evObj.id, exp: a.exp, conn: a.conn, ok: a.ok })),
  }));
  Save.save();
}
function restoreMatch(r) {
  const m = motionById(r.id);
  if (!m || !SIDE[r.side] || !(r.i > 0 && r.i < FLOW.length - 1)) return null;
  const g = newMatch(m, r.side, !!r.coin);
  g.i = r.i;
  Object.keys(g.sk).forEach((k) => { if (r.sk && r.sk[k]) g.sk[k] = r.sk[k].slice(0, 2); });
  g.review = (r.review || []).slice(); g.own = Object.assign({}, r.own);
  g.hook = r.hook || ''; g.thesis = r.thesis || ''; g.reit = r.reit || '';
  g.clips = (r.clips || []).map((c) => { const s = findEv(m, c.id); return s ? { id: c.id, v: c.v, t: s.t, src: s.doc.src } : null; }).filter(Boolean);
  g.args = (r.args || []).map((a) => ({ point: a.point, arg: m[r.side].args.find((x) => x.point === a.point), evObj: findEv(m, a.ev), exp: a.exp, conn: a.conn, ok: a.ok }));
  if (g.args.some((a) => !a.arg || !a.evObj) || (r.i > 2 && g.args.length !== 3)) return null;
  return g;
}
function resumeMatch() {
  const g = Save.data.resume && restoreMatch(Save.data.resume);
  if (!g) { Save.data.resume = null; Save.save(); UI.toast('That saved debate could not be restored.'); showBracket(); return; }
  Sound.init(); Music.start('calm');
  G = g;
  openPlay(g.m, g.side);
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
  const f = FLOW[G.i];
  $('#hud-track').innerHTML = `<div class="trk" role="list" aria-label="Rounds">${FLOW.map((x, i) => `<div role="listitem" class="pip ${i < G.i ? 'done' : i === G.i ? 'now' : ''}" aria-label="${x.name}${i < G.i ? ' (done)' : i === G.i ? ' (current)' : ''}"><span>${ic(i < G.i ? 'check' : x.icon)}</span><small>${x.name}</small></div>`).join('')}</div>
    <div class="trk-goal"><b>Round ${G.i + 1}/${FLOW.length}</b> <span class="g-en">${f.goal}</span><span class="g-id" lang="id">${f.goalId}</span></div>`;
  $('#hud-score').textContent = runPct() + '%';
}
function runStage() {
  const f = FLOW[G.i];
  updateHud();
  snapshot();
  Music.setMood(f.id === 'arena' ? 'tense' : 'calm');
  // the verdict has its own drumroll, so no banner over the judges
  if (f.id !== 'verdict') UI.banner(`Round ${G.i + 1} of ${FLOW.length}`, f.title, f.goal, f.goalId, SIDE[G.side].color, f.icon);
  const root = $('#stage');
  root.innerHTML = ''; root.className = 'stage-' + f.id;
  window.scrollTo(0, 0);
  const myG = G, idx = G.i;
  STAGE[f.id].run(root, () => {
    if (!G || G !== myG || G.i !== idx) return;
    Voice.stop(); G.timers.forEach(clearInterval); G.timers = [];
    G.i++;
    if (G.i < FLOW.length) runStage(); else showBracket();
  });
}
function leaveRun() {
  if (!G) { showBracket(); return; }
  if (FLOW[G.i].id === 'verdict') { showBracket(); return; } // the result is already saved
  const saved = G.i > 0;
  UI.modal(`<div class="center"><h3>Leave this debate?</h3><p>${saved ? 'You can resume it later from the start of this round.' : 'This round is not saved yet.'}</p>
    <p class="small" lang="id">${saved ? 'Kamu bisa melanjutkan dari awal ronde ini.' : 'Ronde pertama belum tersimpan.'}</p>
    <div class="row-btns center"><button class="btn ghost" id="lv-no">Stay</button><button class="btn primary" id="lv-yes">Leave</button></div></div>`);
  $('#lv-no').onclick = () => UI.close();
  $('#lv-yes').onclick = () => { UI.close(); showBracket(); };
}

/* ---------- extras ---------- */
function handbook(open) {
  const card = UI.modal(`<div class="hb"><h2>${ic('book')} Debate Handbook</h2>
    <div class="hb-tabs" role="tablist">${HANDBOOK.map((h, i) => `<button class="chip" role="tab" data-i="${i}">${ic(h.icon)} ${esc(h.title)}</button>`).join('')}</div>
    <div class="hb-body" id="hb-body"></div></div>`, { cls: 'wide' });
  const show = (i) => { $('#hb-body', card).innerHTML = `<h3>${esc(HANDBOOK[i].title)}</h3>${HANDBOOK[i].html}`; $$('.hb-tabs .chip', card).forEach((c) => { c.classList.toggle('on', +c.dataset.i === i); c.setAttribute('aria-selected', +c.dataset.i === i); }); };
  $$('.hb-tabs .chip', card).forEach((c) => c.onclick = () => show(+c.dataset.i));
  show(Math.max(0, HANDBOOK.findIndex((h) => h.id === open)));
}
function wordBank() {
  const keys = Object.keys(Save.data.words).sort();
  UI.modal(`<div class="wb"><h2>${ic('words')} Word Bank <small>${keys.length} collected</small></h2>
    <p class="small" lang="id">Ketuk kata bergaris di dalam game untuk mengumpulkannya.</p>
    ${keys.length ? `<div class="wb-list">${keys.map((k) => { const v = Rich.vocabFor(k); return v ? `<div class="wb-it"><b>${esc(k)}</b> ${UI.say(k)}<span>${esc(v.d)}</span><em lang="id">${esc(v.id)}</em></div>` : ''; }).join('')}</div>` : '<p class="center">No words yet. Tap the <span class="vw">underlined words</span> while you play!</p>'}
    <h3>Glossary of key terms</h3><div class="wb-list">${Object.entries(GLOSSARY).slice(0, 8).map(([k, v]) => `<div class="wb-it"><b>${Rich.html('[[' + k + ']]')}</b><span>${esc(v.d)}</span></div>`).join('')}</div></div>`, { cls: 'wide' });
}
function badges() {
  UI.modal(`<div class="bd"><h2>${ic('medal')} Badges</h2><div class="bd-grid">${Object.entries(BADGES).map(([id, b]) => `<div class="bd-it ${Save.data.badges[id] ? 'on' : ''}">${medalArt(b.icon, !!Save.data.badges[id])}<b>${esc(b.name)}</b><small>${esc(b.d)}</small><small class="bd-st">${Save.data.badges[id] ? 'Unlocked' : 'Locked'}</small></div>`).join('')}</div>
    <h3>Debater ranks</h3><div class="ladder">${RANKS.map((r) => `<span class="${Save.data.xp >= r[0] ? 'on' : ''}">${ic(Save.data.xp >= r[0] ? r[2] : 'lock')} ${r[1]}<small>${r[0]} XP</small></span>`).join('')}</div></div>`, { cls: 'wide' });
}
function settings() {
  const s = Save.data.settings;
  const card = UI.modal(`<div class="set"><h2>${ic('gear')} Settings</h2>
    ${[['sound', 'Sound effects'], ['music', 'Music'], ['voice', 'Voices (read aloud)'], ['tr', 'Indonesian translations'], ['relaxed', 'Relaxed mode: no timer in the Arena']].map(([k, l]) => `<label class="sw"><input type="checkbox" data-k="${k}" ${s[k] ? 'checked' : ''}> ${l}</label>`).join('')}
    <div class="row-btns"><button class="btn ghost" id="set-prof">${ic('pencil')} Edit profile</button><button class="btn ghost" id="set-guide">${ic('help')} Show the guide</button><button class="btn ghost danger" id="set-reset">Reset all progress</button></div></div>`);
  $$('[data-k]', card).forEach((c) => c.onchange = () => {
    s[c.dataset.k] = c.checked; Save.save();
    if (c.dataset.k === 'music') { if (c.checked) Music.start(); else Music.stop(); }
    if (c.dataset.k === 'tr') UI.setTr(c.checked);
    if (c.dataset.k === 'voice' && !c.checked) Voice.stop();
    syncSound();
  });
  $('#set-prof', card).onclick = () => { UI.close(); profile(false); };
  $('#set-guide', card).onclick = () => { UI.close(); guide(); };
  $('#set-reset', card).onclick = () => {
    const b = $('#set-reset', card);
    if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = 'Tap again to erase everything'; return; }
    UI.close(); profile(true);
  };
}
function syncSound() { const b = $('#hud-sound'); if (b) { b.innerHTML = ic(Save.data.settings.sound ? 'sound' : 'mute'); b.setAttribute('aria-pressed', !Save.data.settings.sound); } }

/* Lightning Round: is it a Thesis, an Argument or a Reiteration? */
function lightningDeck() {
  const d = [];
  MOTIONS.forEach((m) => ['pro', 'con'].forEach((s) => {
    d.push([m[s].thesis, 't']); d.push([m[s].reit, 'r']);
    m[s].args.forEach((a) => d.push([a.point, 'a']));
  }));
  return shuffle(d);
}
function lightning() {
  let score = 0, left = 60, deck = lightningDeck(), k = 0, lock = false, streak = 0;
  const NAMES = { t: 'a <b>Thesis</b>', a: 'an <b>Argument</b>', r: 'a <b>Reiteration</b>' };
  const HINT = { t: 'Thesis menyatakan posisi dan memberi gambaran alasan.', a: 'Argumen membahas SATU alasan saja.', r: 'Reiteration diawali "In conclusion / To sum up" dan menegaskan ulang posisi.' };
  let t = null;
  const kd = (e) => { const a = { 1: 't', 2: 'a', 3: 'r' }[e.key]; if (a) answer(a); };
  const stop = () => { clearInterval(t); document.removeEventListener('keydown', kd); };
  const card = UI.modal(`<div class="rush"><h2>${ic('bolt')} Lightning Round</h2>
    <div class="rs-top"><span>${ic('clock')} <b id="rs-t">60</b>s</span><span>Score <b id="rs-s">0</b></span><span>${ic('flame')} <b id="rs-k">0</b></span></div>
    <div class="rs-card" id="rs-c" aria-live="polite"></div>
    <div class="rs-btns"><button class="btn rs-t" data-a="t">${ic('bulb')} Thesis <small>1</small></button><button class="btn rs-a" data-a="a">${ic('bricks')} Argument <small>2</small></button><button class="btn rs-r" data-a="r">${ic('loop')} Reiteration <small>3</small></button></div>
    <p class="small" lang="id">Kalimat ini bagian mana dari analytical exposition? Thesis (posisi + gambaran alasan), Argument (satu alasan), atau Reiteration (penegasan ulang di akhir)?</p></div>`, { onClose: stop });
  const show = () => { if (k >= deck.length) { deck = lightningDeck(); k = 0; } $('#rs-c', card).innerHTML = `<div class="pop-in">“${esc(deck[k][0])}”</div>`; };
  const answer = (a) => {
    if (lock || left <= 0) return;
    const ok = deck[k][1] === a, right = deck[k][1];
    if (ok) { score++; streak++; Sound.play('good'); } else { streak = 0; Sound.play('bad'); }
    $('#rs-s', card).textContent = score; $('#rs-k', card).textContent = streak;
    const c = $('#rs-c', card); c.classList.add(ok ? 'ok' : 'no');
    c.insertAdjacentHTML('beforeend', ok ? `<small class="rs-ans good">${ic('check')} Correct</small>` : `<small class="rs-ans">${ic('cross')} It is ${NAMES[right]}<br><span lang="id">${HINT[right]}</span></small>`);
    lock = true; setTimeout(() => { c.classList.remove('ok', 'no'); lock = false; k++; if (left > 0 && c.isConnected) show(); }, ok ? 350 : 1900);
  };
  document.addEventListener('keydown', kd);
  $$('.rs-btns .btn', card).forEach((b) => b.onclick = () => answer(b.dataset.a));
  t = setInterval(() => {
    // the clock waits while the tab is hidden
    if (document.hidden) return;
    if (!card.isConnected || !$('#rs-t', card)) { stop(); return; }
    left--; $('#rs-t', card).textContent = left; if (left <= 10 && left > 0) Sound.play('tick');
    if (left <= 0) {
      stop();
      const best = score > (Save.data.rushBest || 0);
      if (best) Save.data.rushBest = score; Save.save();
      if (score >= 20) award('rush');
      addXP(score * 2);
      $('#rs-c', card).className = 'rs-card';
      $('#rs-c', card).innerHTML = `<div class="pop-in"><b class="rs-big">${score}</b> correct!${best ? ' New best!' : ''}<br><small>+${score * 2} XP</small></div>`;
      $('.rs-btns', card).innerHTML = '<button class="btn primary" id="rs-again">Play again</button>';
      $('#rs-again', card).onclick = () => { UI.close(); lightning(); };
      Sound.play('level');
    }
  }, 1000);
  show();
}

/* ---------- boot ---------- */
window.addEventListener('DOMContentLoaded', () => {
  Save.load();
  $('#hud-exit').innerHTML = ic('back');
  $('#hud-book').innerHTML = ic('book');
  UI.setTr(Save.data.settings.tr);
  $('#hud-exit').onclick = leaveRun;
  $('#hud-book').onclick = () => handbook(G ? FLOW[G.i].hb : null);
  $('#hud-tr').onclick = () => UI.setTr(!Save.data.settings.tr);
  $('#hud-sound').onclick = () => { Save.data.settings.sound = !Save.data.settings.sound; Save.save(); syncSound(); if (!Save.data.settings.sound) { Music.stop(); Voice.stop(); } else if (Save.data.settings.music) Music.start(); };
  syncSound();
  showTitle();
});
