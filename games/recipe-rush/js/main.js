'use strict';
/* ============================================================
   MAIN: title, profile, channel menu, order flow, posting the
         tutorial + report, handbook, word bank, badges,
         settings, Endless Service arcade, boot
   ============================================================ */
const tierOpen = (t) => t === 1 || Save.data.unlockAll || RECIPES.some((r) => r.tier === t - 1 && Save.data.done[r.id]);

/* ---------- title ---------- */
function showTitle() {
  Music.stop();
  const word = (w, cls) => w.split('').map((ch, i) => `<span class="${cls}" style="--i:${i}">${ch}</span>`).join('');
  $('#screen-title').innerHTML = `<div class="t-bg">${['🍳', '🧋', '🍌', '🌶️', '✂️', '🧪', '🌱', '📱', '🥚', '🧅', '🍉', '🩹'].map((e, i) => `<span class="t-float" style="--x:${(i * 8.3) % 100}%;--d:${(i % 5) * 1.3}s;--s:${7 + (i % 4)}s">${e}</span>`).join('')}</div>
    <div class="title-box pop-in">
      <div class="t-badge">SMA · English · Procedure Text</div>
      <h1 class="logo"><span class="l1">${word('RECIPE', 'lt')}</span><span class="l2">${word('RUSH!', 'lt')}</span></h1>
      <div class="t-pan">${artHtml({ kind: 'cook', icon: '🍳' })}</div>
      <p class="t-sub">Run a pop-up kitchen channel. Take orders, prep, cook in the right order, fix viewers’ recipes and film tutorials that go viral!</p>
      <div class="t-steps">${Object.values(STATIONS).map((f) => `<span>${f.icon}<small>${f.name}</small></span>`).join('')}</div>
      <button class="btn primary big" id="t-go">${Save.data.name ? 'Continue as ' + esc(Save.data.name.split(' ')[0]) : 'Open my kitchen'} ›</button>
      ${Save.data.name ? '<button class="btn ghost" id="t-new">New creator</button>' : ''}
      <div class="t-foot">🎧 Sound on · Goal · Materials · Steps · Imperatives · Connectors · Adverbs · Measurements</div>
    </div>`;
  UI.show('title');
  $('#t-go').onclick = () => { Sound.init(); Music.start('calm'); if (Save.data.name) showMenu(); else profile(); };
  const n = $('#t-new'); if (n) n.onclick = () => { Sound.init(); profile(true); };
}

/* ---------- profile ---------- */
function profile(fresh = false) {
  let look = fresh ? 0 : Save.data.look || 0;
  const card = UI.modal(`<div class="prof"><h2>🧑‍🍳 Create your channel</h2>
    <p class="tr" style="display:block">Ketik namamu dan pilih tampilan koki untuk channel tutorialmu.</p>
    <label>Your name <input id="pf-name" maxlength="24" value="${fresh ? '' : esc(Save.data.name)}" placeholder="e.g. Nadia Putri"></label>
    <div class="looks">${LOOKS.map((l, i) => `<button class="look${i === look ? ' on' : ''}" data-i="${i}">${avatar(l, { bg: '#fff3d6' })}</button>`).join('')}</div>
    ${fresh && Save.data.name ? '<p class="warn">⚠️ A new creator resets your progress.</p>' : ''}
    <button class="btn primary big" id="pf-go">Start my channel ›</button></div>`, { close: !!Save.data.name });
  $$('.look', card).forEach((b) => b.onclick = () => { look = +b.dataset.i; $$('.look', card).forEach((x) => x.classList.toggle('on', x === b)); Sound.play('pop'); });
  const inp = $('#pf-name', card); inp.focus();
  const go = () => {
    const nm = inp.value.trim().replace(/\s+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
    if (nm.length < 2) { inp.classList.add('shake'); setTimeout(() => inp.classList.remove('shake'), 500); return; }
    if (fresh) Save.data = freshData(Save.data.settings);
    Save.data.name = nm; Save.data.look = look; Save.save();
    UI.close(); Music.start('calm'); showMenu();
  };
  $('#pf-go', card).onclick = go;
  inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
}

/* ---------- channel menu ---------- */
function showMenu() {
  G = null; Rich.recipe = null; Music.setMood('calm');
  const rk = rankOf(Save.data.xp);
  const prog = rk.next ? Math.round((Save.data.xp - rk.from) / (rk.next - rk.from) * 100) : 100;
  const doneN = Object.keys(Save.data.done).length;
  $('#screen-menu').innerHTML = `<header class="m-top">
      <div class="me"><div class="me-av">${avatar(myLook(), { bg: '#fff3d6' })}</div>
        <div><b>${esc(Save.data.name)}</b><span class="handle">${esc(handle())}</span><span class="rk">${rk.icon} ${rk.name}</span><div class="bar"><i style="width:${prog}%"></i></div></div></div>
      <div class="m-stats"><span><b>${fmtNum(Save.data.xp)}</b><small>followers</small></span><span><b>${fmtNum(Save.data.likes || 0)}</b><small>likes</small></span><span><b>${Save.data.posts || 0}</b><small>videos</small></span><span><b>${doneN}/${RECIPES.length}</b><small>orders</small></span></div>
      <div class="m-tools">
        <button class="hbtn" id="m-hb" title="Handbook">📖 <span>Handbook</span></button>
        <button class="hbtn" id="m-wb" title="Word Bank">📚 <span>${Object.keys(Save.data.words).length}</span></button>
        <button class="hbtn" id="m-bd" title="Badges">🏅 <span>${Object.keys(Save.data.badges).length}/${Object.keys(BADGES).length}</span></button>
        <button class="hbtn tr-btn" id="m-tr" title="Indonesian translation">ID</button>
        <button class="hbtn" id="m-set" title="Settings">⚙️</button>
      </div>
    </header>
    <div class="m-head"><h1>🎫 Today’s orders</h1><p>Every order = one procedure text. Serve it, film it, post it, gain followers!</p>
      <p class="tr" style="display:block">Setiap pesanan = satu procedure text. Selesaikan pesanan di satu bagian untuk membuka bagian berikutnya.</p></div>
    <div class="m-wrap">
      ${[1, 2, 3].map((t) => {
        const open = tierOpen(t), T = TIERS[t];
        return `<section class="tier ${open ? '' : 'locked'}" style="--tc:${T.color}"><h3><span class="tier-ic">${T.icon}</span> <span class="tier-n">Kitchen ${t}</span> ${esc(T.name)} <small>${open ? esc(T.sub) : '🔒 ' + esc(T.lock)}</small></h3>
        <div class="orders">${RECIPES.filter((r) => r.tier === t).map((r, k) => {
          const st = Save.data.stars[r.id] || 0, tw = r.twist ? TWISTS[r.twist] : null;
          return `<button class="order-tk" data-id="${r.id}" style="--rc:${r.color};--rot:${[-2, 1.5, -1, 2][k % 4]}deg" ${open ? '' : 'disabled'}>
            <span class="tk-clip"></span>
            <div class="ot-ic">${r.icon}</div>
            <div class="ot-b"><small>Order #${String(RECIPES.indexOf(r) + 1).padStart(2, '0')} · ${esc(r.customer.name)}</small><b>${esc(r.title)}</b><em>${esc(r.titleId)}</em>
              <div class="ot-st">${r.flow.map((f) => STATIONS[f].icon).join(' ')}</div>
              ${tw ? `<span class="twist tw-${r.twist}">${tw.icon} ${tw.name}</span>` : ''}</div>
            <div class="ot-stars">${[1, 2, 3].map((i) => `<i class="${i <= st ? 'on' : ''}">★</i>`).join('')}${Save.data.best[r.id] != null ? `<small>best ${Save.data.best[r.id]}%</small>` : ''}</div>
            ${open ? '' : '<div class="ot-lock">🔒</div>'}</button>`;
        }).join('')}</div></section>`;
      }).join('')}
      <section class="extras">
        <button class="extra ex-endless" id="x-endless"><span>♾️</span><div><b>Endless Service</b><small>Rapid verb, connector & measurement orders until 3 dishes burn · best ${Save.data.endlessBest || 0}</small></div></button>
        <button class="extra" id="x-hb"><span>📖</span><div><b>Chef’s Handbook</b><small>Social function, structure, language features, common mistakes (Bahasa Indonesia)</small></div></button>
      </section>
      <label class="teacher"><input type="checkbox" id="x-unlock" ${Save.data.unlockAll ? 'checked' : ''}> 👩‍🏫 Teacher mode: unlock all orders</label>
      <p class="small center">ℹ️ All people, channels, apps and brands in this game are fictional, created for practice.</p>
    </div>`;
  UI.show('menu');
  $$('.order-tk').forEach((b) => b.onclick = () => orderIntro(RECIPES.find((r) => r.id === b.dataset.id)));
  $('#m-hb').onclick = $('#x-hb').onclick = () => handbook();
  $('#m-wb').onclick = wordBank;
  $('#m-bd').onclick = badges;
  $('#m-set').onclick = settings;
  $('#m-tr').onclick = () => UI.setTr(!Save.data.settings.tr);
  $('#x-endless').onclick = endless;
  $('#x-unlock').onchange = (e) => { Save.data.unlockAll = e.target.checked; Save.save(); showMenu(); };
  UI.setTr(Save.data.settings.tr);
}

function orderIntro(r) {
  Rich.recipe = r;
  const tw = r.twist ? TWISTS[r.twist] : null;
  const card = UI.modal(`<div class="intro" style="--rc:${r.color}">
    <div class="in-h"><div class="in-ic">${r.icon}</div><div><small>${esc(TIERS[r.tier].name)} · Order #${String(RECIPES.indexOf(r) + 1).padStart(2, '0')}</small><h2>${esc(r.title)}</h2><div class="in-goal">${esc(r.goal)}</div></div></div>
    <div class="in-cust">${avatar(r.customer.look, { mood: 'happy', bg: '#fff3d6' })}<div><b>${esc(r.customer.name)}</b> <small>${esc(r.customer.role)}</small><p>${esc(r.blurb)}</p><div class="tr">${esc(r.blurbId)}</div></div></div>
    ${tw ? `<div class="in-twist tw-${r.twist}">${tw.icon} <b>${tw.name}:</b> ${esc(tw.d)}<div class="tr">${esc(tw.id)}</div></div>` : ''}
    <div class="in-flow">${r.flow.map((f, i) => `<span><b>${i + 1}</b>${STATIONS[f].icon}<small>${STATIONS[f].name}</small></span>`).join('')}<span><b>✓</b>📲<small>Post</small></span></div>
    <button class="btn primary big" id="in-go">Accept the order ›</button></div>`, { cls: 'wide' });
  $('#in-go', card).onclick = () => { UI.close(); startOrder(r); };
}

/* ---------- an order (level run) ---------- */
function startOrder(r) {
  Rich.recipe = r;
  G = {
    r, flow: r.flow.slice(), i: 0, review: [], timers: [], combo: 0, maxCombo: 0, burnt: 0, peeked: false, conns: null, caption: null,
    sk: { listening: [0, 0], vocab: [0, 0], reading: [0, 0], grammar: [0, 0], writing: [0, 0] },
    add(skill, got, max) { this.sk[skill][0] += got; this.sk[skill][1] += max; updateHud(); },
    miss(where, q, a, why) { const qq = Rich.plain(q); if (!this.review.some((x) => x.where === where && x.q === qq)) this.review.push({ where, q: qq, a: Rich.plain(a), why: Rich.plain(why || '') }); },
    hit() {
      this.combo++; this.maxCombo = Math.max(this.maxCombo, this.combo);
      if (this.combo >= 3) Sound.play('combo', this.combo);
      if (this.combo > 0 && this.combo % 5 === 0) UI.floatXP(this.combo, null, window.innerHeight * 0.3, '× COMBO!');
      updateHud();
    },
    breakCombo() { this.combo = 0; updateHud(); },
  };
  $('#screen-play').style.setProperty('--rc', r.color);
  $('#hud-or').innerHTML = `<span class="ho-ic">${r.icon}</span><div><b>${esc(r.title)}</b><small>${esc(r.customer.name)}</small></div>`;
  UI.show('play');
  runStation();
}
function runPct() {
  if (!G) return 0;
  let got = 0, max = 0;
  Object.values(G.sk).forEach(([g, mx]) => { got += g; max += mx; });
  return max ? clamp(Math.round((got / max) * 100), 0, 100) : 0;
}
function updateHud() {
  if (!G) return;
  const pips = G.flow.concat(['post']);
  $('#hud-track').innerHTML = pips.map((f, i) => {
    const S = f === 'post' ? { icon: '📲', name: 'Post' } : STATIONS[f];
    return `<div class="pip ${i < G.i ? 'done' : i === G.i ? 'now' : ''}"><span>${i < G.i ? '✓' : S.icon}</span><small>${S.name}</small></div>`;
  }).join('<i class="pip-line"></i>');
  $('#hud-score').textContent = runPct() + '%';
  const c = $('#hud-combo'); c.textContent = '🔥×' + G.combo; c.classList.toggle('lit', G.combo >= 3);
  const ck = $('#ck-combo'); if (ck) { ck.textContent = 'COMBO ×' + G.combo; ck.classList.toggle('lit', G.combo >= 3); ck.classList.remove('bump'); void ck.offsetWidth; ck.classList.add('bump'); }
}
function runStation() {
  const id = G.flow[G.i], S = STATIONS[id];
  updateHud();
  Music.setMood('calm');
  UI.banner(`Station ${G.i + 1} of ${G.flow.length}`, S.icon + ' ' + S.title, S.skills, G.r.color);
  const root = $('#stage');
  root.innerHTML = ''; root.className = 'st-' + id;
  window.scrollTo(0, 0);
  const myG = G;
  STATION[id].run(root, () => {
    if (!G || G !== myG) return;
    Voice.stop(); G.timers.forEach(clearInterval); G.timers = [];
    G.i++;
    if (G.i < G.flow.length) runStation(); else postVideo();
  });
}
function leaveRun() {
  if (!G || G.i >= G.flow.length) { showMenu(); return; }
  UI.modal(`<div class="center"><h3>Leave this order?</h3><p>The customer is still waiting… your progress in this order will be lost.</p>
    <div class="row-btns center"><button class="btn ghost" id="lv-no">Stay</button><button class="btn primary" id="lv-yes">Leave</button></div></div>`);
  $('#lv-no').onclick = () => UI.close();
  $('#lv-yes').onclick = () => { UI.close(); if (G) G.timers.forEach(clearInterval); Voice.stop(); G = null; Music.setMood('calm'); showMenu(); };
}

/* ---------- the finished procedure text ---------- */
function procedureHtml(r, conns) {
  const mats = r.items.filter((x) => x.type === 'm'), tools = r.items.filter((x) => x.type === 't');
  return `<div class="proc"><p><span class="tag tag-g">Goal</span> <b>${esc(r.goal)}</b></p>
    ${mats.length ? `<p><span class="tag tag-m">${esc(r.matLabel)}</span> ${mats.map((x) => highlightSteps(x.full || x.n)).join(' · ')}</p>` : ''}
    ${tools.length ? `<p><span class="tag tag-m">${esc(r.toolLabel)}</span> ${tools.map((x) => esc(x.full || x.n)).join(' · ')}</p>` : ''}
    <div><span class="tag tag-s">Steps</span><ol>${r.steps.map((s, i) => `<li>${highlightSteps(withConn((conns && conns[i]) || defaultConn(i, r.steps.length), s.t))}</li>`).join('')}</ol></div>
    ${r.note ? `<p class="proc-note">📝 ${esc(r.note)}</p>` : ''}</div>`;
}
function procedurePlain(r, conns) {
  const mats = r.items.filter((x) => x.type === 'm'), tools = r.items.filter((x) => x.type === 't');
  return [r.goal.toUpperCase(), '', r.matLabel + ':', ...mats.map((x) => '- ' + (x.full || x.n)), ...(tools.length ? ['', r.toolLabel + ':', ...tools.map((x) => '- ' + (x.full || x.n))] : []),
    '', 'Steps:', ...r.steps.map((s, i) => (i + 1) + '. ' + withConn((conns && conns[i]) || defaultConn(i, r.steps.length), s.t)), ...(r.note ? ['', r.note] : []), '', '— ' + handle()].join('\n');
}

/* ---------- posting the tutorial + report ---------- */
const COMMENTS = {
  hi: [['@rara.kpop', 'Made this today and it worked!! Your steps are sooo clear 😍'], ['@dimas_ojol', 'Simple, quick, no confusing steps. Followed!'], ['@bu_tini_warung', 'Mantap, Nak! Very neat tutorial 👍'], ['@kevin.ekskul', 'Chef!! 🔥🔥🔥 The combo at the end lol'], ['@salsa_osis', 'Saving this for my practical exam, thank you!']],
  mid: [['@yuni.bakes', 'Nice! Maybe add how long for each step?'], ['@arif.gaming', 'Pretty good tutorial, watched it twice'], ['@mbak_rina', 'Clear enough, but step 3 was a bit fast 😅']],
  lo: [['@confused.cat', 'Wait… what comes after step 2? 😵'], ['@pak_budi_rt05', 'The order of the steps is a bit messy, Nak.'], ['@nana.nyam', 'I tried it and… it didn’t work 😭 Remake please!']],
};
async function postVideo() {
  const r = G.r, myG = G;
  G.timers.forEach(clearInterval); G.timers = [];
  G.i = G.flow.length; updateHud();
  const total = runPct(), pass = total >= PASS;
  const stars = total >= 90 ? 3 : total >= 75 ? 2 : pass ? 1 : 0;
  const first = pass && !Save.data.done[r.id];
  Save.data.stars[r.id] = Math.max(Save.data.stars[r.id] || 0, stars);
  Save.data.best[r.id] = Math.max(Save.data.best[r.id] || 0, total);
  if (pass) Save.data.done[r.id] = 1;
  const views = Math.round((total * 90 + G.maxCombo * 250 + rand(400) + 300) * (1 + r.tier * 0.5) * (stars + 1));
  const likes = Math.round(views * (0.04 + total / 900));
  const xp = Math.round(total * 1.5) + (pass ? 40 : 0) + (first ? 30 : 0) + Math.min(G.maxCombo, 15) * 2 + (pass && r.twist ? 25 : 0) * (r.twist === 'rush' ? 2 : 1);
  Save.data.posts = (Save.data.posts || 0) + 1; Save.data.views = (Save.data.views || 0) + views; Save.data.likes = (Save.data.likes || 0) + likes;
  Save.save();
  addXP(xp);
  award('first');
  if (stars === 3) award('three');
  if (pass && r.twist === 'rush') award('rush');
  if (pass && r.twist === 'blackout') award('dark');
  [1, 2, 3].forEach((t) => { if (RECIPES.filter((x) => x.tier === t).every((x) => Save.data.done[x.id])) award('t' + t); });
  if (RECIPES.every((x) => Save.data.stars[x.id] === 3)) award('legend');

  const pct = (k) => (G.sk[k][1] ? clamp(Math.round((G.sk[k][0] / G.sk[k][1]) * 100), 0, 100) : null);
  const pool = stars >= 2 ? COMMENTS.hi : stars === 1 ? COMMENTS.mid : COMMENTS.lo;
  const comments = shuffle(pool).slice(0, 3);
  const root = $('#stage');
  root.className = 'st-post'; root.innerHTML = '';
  window.scrollTo(0, 0);
  root.innerHTML = `<div class="post-wrap">
    <div class="phone big"><div class="ph-notch"></div><div class="ph-screen post-screen">
      <div class="upl" id="ps-upl"><div>📲 Uploading your tutorial…</div><div class="bar"><i id="ps-bar" style="width:0%"></i></div></div>
      <div class="ph-food">${r.icon}</div>
      <div class="ph-cap"><b>${esc(handle())}</b> ${esc(r.goal)} ${G.caption ? '— ' + esc(G.caption.slice(0, 90)) + (G.caption.length > 90 ? '…' : '') : ''} #tutorial #procedure</div>
      <div class="ph-side"><span>❤️<small id="ps-likes">0</small></span><span>💬<small>${comments.length}</small></span><span>👁️<small id="ps-views">0</small></span></div>
      <div class="hearts" id="ps-hearts"></div>
    </div></div>
    <div class="post-side">
      <div class="res-head ${pass ? 'win' : 'lose'}"><div class="res-stars">${[1, 2, 3].map((i) => `<i class="${i <= stars ? 'on' : ''}" style="--i:${i}">★</i>`).join('')}</div>
        <h2>${pass ? (stars === 3 ? 'VIRAL! 🚀' : 'Posted! 🎉') : 'Flop… 😬'}</h2><p>${pass ? 'The customer loved it and your tutorial is online.' : `You need ${PASS}% to serve this order. Try again — you’ve got this!`}</p>
        <div class="tr">${pass ? 'Pelanggan puas dan tutorialmu sudah tayang.' : `Butuh ${PASS}% untuk lulus. Coba lagi!`}</div>
        <div class="res-nums"><span><b>${total}%</b><small>score</small></span><span><b>+${xp}</b><small>followers</small></span><span><b>${fmtNum(views)}</b><small>views</small></span><span><b>×${G.maxCombo}</b><small>best combo</small></span><span><b>${G.burnt}</b><small>burnt</small></span></div></div>
      <div class="comments">${comments.map(([h, c]) => `<div class="cm"><b>${h}</b> ${esc(c)}</div>`).join('')}</div>
    </div></div>
    <div class="report ticket"><h3>📊 Skill report</h3>
      <div class="skills">${Object.entries(SKILLS).map(([k, s]) => { const p = pct(k); return p == null ? '' : `<div class="sk"><span>${s.icon} ${s.name}<small>${s.id}</small></span><div class="bar"><i style="width:${p}%;--c:${p >= 75 ? '#3ddc97' : p >= 50 ? '#ffc93c' : '#ff5a5f'}"></i></div><b>${p}%</b></div>`; }).join('')}</div>
      <h3>📄 Your procedure text</h3>${procedureHtml(r, G.conns)}
      <div class="row-btns"><button class="btn ghost sm" id="rp-copy">📋 Copy text</button><button class="btn ghost sm" id="rp-print">🖨️ Print</button></div>
      ${G.caption ? `<h3>🎬 Your caption</h3><div class="proc">${highlightSteps(G.caption)}</div>` : ''}
      <h3>🩹 Mistakes to learn from ${G.review.length ? `(${G.review.length})` : ''}</h3>
      ${G.review.length ? `<div class="review">${G.review.map((m) => `<div class="rv"><small>${esc(m.where)}</small><div>${esc(m.q)}</div><div class="rv-a">✅ ${esc(m.a)}</div>${m.why ? `<div class="rv-w">💡 ${esc(m.why)}</div>` : ''}</div>`).join('')}</div>` : '<p>🎉 No mistakes at all. Perfect service!</p>'}
      <div class="row-btns center"><button class="btn ghost" id="rp-menu">🏠 Orders</button><button class="btn ghost" id="rp-again">🔁 Replay</button>${(() => { const nx = RECIPES[RECIPES.indexOf(r) + 1]; return nx && tierOpen(nx.tier) ? `<button class="btn primary" id="rp-next">Next order: ${nx.icon} ${esc(nx.title)} ›</button>` : ''; })()}</div>
    </div>`;
  $('#rp-menu').onclick = showMenu;
  $('#rp-again').onclick = () => startOrder(r);
  const nb = $('#rp-next'); if (nb) nb.onclick = () => orderIntro(RECIPES[RECIPES.indexOf(r) + 1]);
  $('#rp-copy').onclick = () => { const t = procedurePlain(r, myG.conns); if (navigator.clipboard) navigator.clipboard.writeText(t).then(() => UI.toast('📋 Copied!'), () => UI.toast('Copy failed')); };
  $('#rp-print').onclick = () => window.print();
  // upload + counters animation
  Sound.play('whoosh');
  for (let p = 0; p <= 100; p += 10) { const b = $('#ps-bar'); if (!b || G !== myG) return; b.style.width = p + '%'; await wait(90); }
  const up = $('#ps-upl'); if (up) up.classList.add('done');
  Sound.play('snap');
  if (pass) { Sound.play(stars === 3 ? 'fanfare' : 'level'); UI.confetti(stars === 3 ? 140 : 70); } else Sound.play('sad');
  const t0 = performance.now(), dur = 1800;
  const tick = () => {
    if (G !== myG) return;
    const k = Math.min(1, (performance.now() - t0) / dur), e = 1 - Math.pow(1 - k, 3);
    const v = $('#ps-views'), l = $('#ps-likes'); if (!v) return;
    v.textContent = fmtNum(views * e); l.textContent = fmtNum(likes * e);
    if (pass && Math.random() < 0.35) { const h = document.createElement('i'); h.textContent = pick(['❤️', '💖', '🔥', '😍']); h.style.left = (60 + rand(30)) + '%'; $('#ps-hearts').appendChild(h); setTimeout(() => h.remove(), 1600); if (Math.random() < 0.4) Sound.play('heart'); }
    if (k < 1) requestAnimationFrame(tick); else Sound.play('cash');
  };
  requestAnimationFrame(tick);
}

/* ---------- extras ---------- */
function handbook(open) {
  const card = UI.modal(`<div class="hb"><h2>📖 Chef’s Handbook <small>Procedure Text</small></h2>
    <div class="hb-tabs">${HANDBOOK.map((h, i) => `<button class="chip${(open ? h.id === open : i === 0) ? ' on' : ''}" data-i="${i}">${h.icon} ${esc(h.title)}</button>`).join('')}</div>
    <div class="hb-body" id="hb-body"></div></div>`, { cls: 'wide' });
  const show = (i) => { $('#hb-body', card).innerHTML = `<h3>${HANDBOOK[i].icon} ${esc(HANDBOOK[i].title)}</h3>${HANDBOOK[i].html}`; $$('.hb-tabs .chip', card).forEach((c) => c.classList.toggle('on', +c.dataset.i === i)); };
  $$('.hb-tabs .chip', card).forEach((c) => c.onclick = () => show(+c.dataset.i));
  show(Math.max(0, HANDBOOK.findIndex((h) => h.id === open)));
}
function wordBank() {
  const keys = Object.keys(Save.data.words).sort();
  UI.modal(`<div class="wb"><h2>📚 Word Bank <small>${keys.length} collected</small></h2>
    <p class="tr" style="display:block">Ketuk kata bergaris di dalam game (kartu resep, daftar bahan) untuk mengumpulkannya.</p>
    ${keys.length ? `<div class="wb-list">${keys.map((k) => { const v = Rich.vocabFor(k); return v ? `<div class="wb-it"><b>${esc(k)}</b> ${UI.say(k)}<span>${esc(v.d)}</span><em>🇮🇩 ${esc(v.id)}</em></div>` : ''; }).join('')}</div>` : '<p class="center">No words yet. Tap the <span class="vw">underlined words</span> while you play!</p>'}
    <h3>Kitchen verbs & measurement words</h3><div class="wb-list">${Object.keys(GLOSSARY).map((k) => `<div class="wb-it"><b>${Rich.span(esc(k), k)}</b> ${UI.say(k)}<span>${esc(GLOSSARY[k].d)}</span></div>`).join('')}</div></div>`, { cls: 'wide' });
}
function badges() {
  UI.modal(`<div class="bd"><h2>🏅 Badges</h2><div class="bd-grid">${Object.entries(BADGES).map(([id, b]) => `<div class="bd-it ${Save.data.badges[id] ? 'on' : ''}"><span>${b.icon}</span><b>${esc(b.name)}</b><small>${esc(b.d)}</small></div>`).join('')}</div>
    <h3>Channel levels (followers)</h3><div class="ladder">${RANKS.map((r) => `<span class="${Save.data.xp >= r[0] ? 'on' : ''}">${r[2]} ${r[1]}<small>${r[0]}</small></span>`).join('')}</div></div>`, { cls: 'wide' });
}
function settings() {
  const s = Save.data.settings;
  const card = UI.modal(`<div class="set"><h2>⚙️ Settings</h2>
    ${[['sound', '🔊 Sound effects'], ['music', '🎵 Music'], ['voice', '🗣️ Voices (text-to-speech)'], ['tr', '🇮🇩 Indonesian translations'], ['relaxed', '🐢 Relaxed mode: no timers (no heat rush, no Endless timer)']].map(([k, l]) => `<label class="sw"><input type="checkbox" data-k="${k}" ${s[k] ? 'checked' : ''}> ${l}</label>`).join('')}
    <p class="small">${'speechSynthesis' in window ? '🗣️ Text-to-speech is available in this browser.' : '⚠️ This browser has no text-to-speech — listening texts are shown as text.'}</p>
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

/* ---------- Endless Service: rapid orders until 3 dishes burn ---------- */
function endlessDeck() {
  const d = [];
  RECIPES.forEach((r) => {
    const n = r.steps.length;
    r.steps.forEach((s, i) => {
      const [b, v, a] = splitVerb(s);
      d.push({ k: '🔪 Verb', icon: r.icon, q: `${b}_____${a}`, a: caseLike(s.v, v), opts: s.opts.map((o) => caseLike(o, v)), why: s.why });
      if (i === 0 || i === n - 1 || i === 2) {
        const pos = i === 0 ? 'start' : i === n - 1 ? 'end' : 'mid';
        const right = pos === 'start' ? 'First' : pos === 'end' ? 'Finally' : pick(CONN.mid);
        const wrong = shuffle((pos === 'start' ? ['Finally', 'Then'] : pos === 'end' ? ['First', 'Next'] : ['First', 'Finally']).concat([pick(Object.keys(CONN_DECOYS))])).slice(0, 2);
        d.push({ k: '🔗 Connector', icon: r.icon, q: `Step ${i + 1} of ${n} · “${r.goal}”: _____, ${lowerFirstWord(s.t)}`, a: right, opts: wrong, why: connWhy(wrong[0], i, n - 1) || 'Langkah pertama: First · tengah: Then/Next/After that · terakhir: Finally.' });
      }
      if (new RegExp('^' + s.v + '\\b', 'i').test(s.t) && i % 2 === 0) {
        const lo = lowerFirstWord(s.t);
        d.push({ k: '📣 Imperative', icon: r.icon, q: 'Which one is a correct procedure step?', a: s.t, opts: ['You must to ' + lo, 'You will ' + lo], why: 'Procedure text memakai kalimat perintah (imperative) yang langsung diawali kata kerja V1 — tanpa “You must to / You will”.' });
      }
    });
    (r.qty || []).forEach((q) => d.push({ k: '⚖️ Measure', icon: r.icon, q: 'Pick the correct measurement.', a: q.t, opts: q.bad.slice(0, 2), why: q.why }));
  });
  return shuffle(d);
}
function endless() {
  const relaxed = Save.data.settings.relaxed;
  let deck = endlessDeck(), k = 0, served = 0, burnt = 0, streak = 0, lock = false, left = 0, lim = 8, over = false, cur = null, opts = [];
  const card = UI.modal(`<div class="endless"><h2>♾️ Endless Service</h2>
    <div class="es-top"><span>🍽️ Served <b id="es-s">0</b></span><span>🔥 <b id="es-k">0</b></span><span class="es-burn" id="es-b">⚪⚪⚪</span></div>
    <div class="es-timer${relaxed ? ' hidden' : ''}"><i id="es-t"></i></div>
    <div class="es-card" id="es-c"></div>
    <div class="es-btns" id="es-o"></div>
    <p class="tr" style="display:block">Jawab pesanan secepatnya: kata kerja, connector, takaran, atau kalimat imperative. Tiga hidangan gosong = game over. Tombol 1–3 juga bisa dipakai.</p></div>`,
  { cls: 'wide', onClose: () => { over = true; clearInterval(t); document.removeEventListener('keydown', kd); Music.setMood('calm'); } });
  Music.setMood('rush');
  const show = () => {
    if (k >= deck.length) { deck = endlessDeck(); k = 0; }
    cur = deck[k]; opts = shuffle([cur.a].concat(cur.opts));
    lim = Math.max(3.5, 9 - served * 0.25); left = lim;
    $('#es-c', card).innerHTML = `<div class="es-tk slide-in"><small>${cur.k}</small><span class="es-ic">${cur.icon}</span><div>${esc(cur.q)}</div></div>`;
    $('#es-o', card).innerHTML = opts.map((o, i) => `<button class="btn es-opt" data-i="${i}"><small>${i + 1}</small> ${esc(o)}</button>`).join('');
    $$('.es-opt', card).forEach((b) => b.onclick = () => answer(+b.dataset.i));
  };
  const burn = (why) => {
    burnt++; streak = 0; Sound.play('burnt'); UI.shake($('#es-c', card));
    $('#es-b', card).textContent = '🔥'.repeat(burnt) + '⚪'.repeat(Math.max(0, 3 - burnt));
    $('#es-c', card).insertAdjacentHTML('beforeend', `<div class="es-ans">✅ ${esc(cur.a)}<small>${esc(why || '')}</small></div>`);
  };
  const answer = (i) => {
    if (lock || over) return;
    lock = true;
    const ok = opts[i] === cur.a;
    $$('.es-opt', card).forEach((b) => { b.disabled = true; if (opts[+b.dataset.i] === cur.a) b.classList.add('right'); });
    if (ok) { served++; streak++; Sound.play('good'); if (streak >= 3) Sound.play('combo', streak); }
    else { $$('.es-opt', card)[i].classList.add('wrong'); burn(cur.why); }
    $('#es-s', card).textContent = served; $('#es-k', card).textContent = streak;
    setTimeout(() => { lock = false; k++; if (burnt >= 3) end(); else show(); }, ok ? 380 : 2000);
  };
  const end = () => {
    over = true; clearInterval(t); document.removeEventListener('keydown', kd);
    const best = served > (Save.data.endlessBest || 0);
    if (best) Save.data.endlessBest = served; Save.save();
    if (served >= 15) award('endless');
    addXP(served * 3);
    Music.setMood('calm');
    $('#es-c', card).innerHTML = `<div class="es-over pop-in">🧯 Kitchen closed!<b>${served}</b> dishes served${best ? ' · 🏆 New best!' : ''}<small>+${served * 3} followers</small></div>`;
    $('#es-o', card).innerHTML = '<button class="btn primary" id="es-again">🔁 Play again</button>';
    $('#es-again', card).onclick = () => { UI.close(); endless(); };
    Sound.play(served >= 10 ? 'fanfare' : 'level');
  };
  const kd = (e) => { const n = +e.key; if (n >= 1 && n <= opts.length) answer(n - 1); };
  document.addEventListener('keydown', kd);
  const t = setInterval(() => {
    if (over || lock || relaxed) return;
    left -= 0.1;
    const bar = $('#es-t', card); if (bar) { bar.style.width = clamp(left / lim * 100, 0, 100) + '%'; bar.classList.toggle('low', left < 2); }
    if (left <= 0) { lock = true; $$('.es-opt', card).forEach((b) => { b.disabled = true; if (opts[+b.dataset.i] === cur.a) b.classList.add('right'); }); burn('⏰ Too slow! ' + (cur.why || '')); setTimeout(() => { lock = false; k++; if (burnt >= 3) end(); else show(); }, 2000); }
  }, 100);
  show();
}

/* ---------- boot ---------- */
window.addEventListener('DOMContentLoaded', () => {
  Save.load();
  UI.setTr(Save.data.settings.tr);
  $('#hud-exit').onclick = leaveRun;
  $('#hud-book').onclick = () => handbook(G && G.flow[G.i] ? STATIONS[G.flow[G.i]].hb : null);
  $('#hud-tr').onclick = () => UI.setTr(!Save.data.settings.tr);
  $('#hud-sound').onclick = () => { Save.data.settings.sound = !Save.data.settings.sound; Save.save(); syncSound(); if (!Save.data.settings.sound) { Music.stop(); Voice.stop(); } else if (Save.data.settings.music) Music.start(); };
  syncSound();
  showTitle();
});
