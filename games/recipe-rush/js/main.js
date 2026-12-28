'use strict';
/* ============================================================
   MAIN: title, profile, first-time guide, channel menu, order
         flow, posting the tutorial + report, handbook, word bank,
         badges, settings, Endless Service arcade, boot
   ============================================================ */
const tierOpen = (t) => t === 1 || Save.data.unlockAll || RECIPES.some((r) => r.tier === t - 1 && Save.data.done[r.id]);
const orderNo = (r) => '#' + String(RECIPES.indexOf(r) + 1).padStart(2, '0');
const starRow = (st, cls = '') => `<span class="stars ${cls}" role="img" aria-label="${st} of 3 stars">${[1, 2, 3].map((i) => `<i class="${i <= st ? 'on' : ''}" style="--i:${i}">${Art.ui('star')}</i>`).join('')}</span>`;

/* ---------- title ---------- */
function showTitle() {
  Music.stop();
  const word = (w, cls) => w.split('').map((ch, i) => `<span class="${cls}" style="--i:${i}">${ch}</span>`).join('');
  const floats = ['ripe bananas', 'egg', 'chilli', 'tea bags', 'scissors', 'kettle', 'mixed fruit', 'pencil', 'garlic', 'smartphone'];
  const chef = Object.assign({}, myLook(), { hat: myLook().hair === 'hijab' ? undefined : 'chef' });
  $('#screen-title').innerHTML = `<div class="t-bg" aria-hidden="true">${floats.map((n, i) => `<span class="t-float" style="--x:${(i * 9.7 + 3) % 94}%;--d:${-(i % 5) * 2.1}s;--s:${11 + (i % 4) * 2}s">${Art.item(n)}</span>`).join('')}</div>
    <div class="title-box pop-in">
      <div class="t-badge">SMA · English · Procedure Text</div>
      <h1 class="logo" aria-label="Recipe Rush!"><span class="l1" aria-hidden="true">${word('RECIPE', 'lt')}</span><span class="l2" aria-hidden="true">${word('RUSH!', 'lt')}</span></h1>
      <div class="hero" aria-hidden="true">
        <div class="hero-chef">${avatar(chef, { mood: 'happy' })}</div>
        <div class="hero-counter"></div>
        <div class="hero-dish d1">${Art.dish('nasigoreng')}</div>
        <div class="hero-dish d2">${Art.dish('esteh')}</div>
      </div>
      <p class="t-sub">Run your own cooking channel: take orders, cook the steps in the right order and film tutorials that go viral!</p>
      <div class="row-btns center"><button class="btn primary big" id="t-go">${Save.data.name ? 'Continue as ' + esc(Save.data.name.split(' ')[0]) : 'Open my kitchen'} ›</button>
      ${Save.data.name ? '<button class="btn ghost" id="t-new">New creator</button>' : ''}</div>
      <ul class="t-steps">${Object.entries(STATIONS).map(([k, f]) => `<li>${Art.st(k)}<span>${f.name}</span></li>`).join('')}</ul>
    </div>`;
  UI.show('title');
  $('#t-go').onclick = () => { Sound.init(); Music.start('calm'); if (Save.data.name) showMenu(); else profile(); };
  const nw = $('#t-new'); if (nw) nw.onclick = () => { Sound.init(); profile(true); };
}

/* ---------- profile ---------- */
function profile(fresh = false) {
  let look = fresh ? 0 : Save.data.look || 0;
  const card = UI.modal(`<div class="prof"><h2>Create your channel</h2>
    <p class="hint">Ketik namamu dan pilih tampilan koki untuk channel tutorialmu.</p>
    <label>Your name <input id="pf-name" maxlength="24" autocomplete="off" value="${fresh ? '' : esc(Save.data.name)}" placeholder="e.g. Nadia Putri"></label>
    <div class="looks" role="group" aria-label="Choose your chef">${LOOKS.map((l, i) => `<button class="look${i === look ? ' on' : ''}" data-i="${i}" aria-label="Chef ${i + 1}" aria-pressed="${i === look}">${avatar(l, { bg: '#fff3d6' })}</button>`).join('')}</div>
    ${fresh && Save.data.name ? '<p class="warn">A new creator resets your progress.</p>' : ''}
    <button class="btn primary big" id="pf-go">Start my channel ›</button></div>`, { close: !!Save.data.name });
  $$('.look', card).forEach((b) => b.onclick = () => { look = +b.dataset.i; $$('.look', card).forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); Sound.play('pop'); });
  const inp = $('#pf-name', card);
  if (!window.matchMedia('(pointer: coarse)').matches) inp.focus();
  const go = () => {
    const nm = inp.value.trim().replace(/\s+/g, ' ').replace(/(^|\s)\S/g, (c) => c.toUpperCase());
    if (nm.length < 2) { UI.nope(inp); inp.focus(); UI.toast('<span>Tulis namamu dulu (minimal 2 huruf).</span>', 'bad'); return; }
    if (fresh) Save.data = freshData(Save.data.settings);
    Save.data.name = nm; Save.data.look = look; Save.save();
    UI.close(); Music.start('calm'); showMenu();
    if (!Save.data.guided && !Save.data.posts) guide();
  };
  $('#pf-go', card).onclick = go;
  inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
}

/* ---------- first-time guide (Bahasa Indonesia, skippable) ---------- */
const GUIDE = [
  { art: () => Art.st('order'), t: 'Terima pesanan', d: 'Setiap pesanan = satu <b>procedure text</b>: <b>Goal</b> (tujuan), <b>Materials/Ingredients</b> (bahan & alat), dan <b>Steps</b> (langkah).' },
  { art: () => Art.st('cook'), t: 'Masak langkahnya', d: 'Di <b>Cook line</b>: ketuk tiket langkah <b>berikutnya</b>, lalu pilih <b>kata kerja</b> yang tepat. Meter panas baru naik setelah kamu menekan <b>Start cooking</b>.' },
  { art: () => Art.st('post'), t: 'Posting & ulangi', d: 'Raih ≥ 55% untuk lulus. Soal yang salah disimpan di <b>Practice my mistakes</b> sampai kamu menguasainya. Tombol <b>ID</b> menampilkan terjemahan.' },
];
function guide() {
  let i = 0;
  const done = () => { Save.data.guided = true; Save.save(); };
  const card = UI.modal('<div class="guide"></div>', { onClose: done });
  const show = () => {
    const g = GUIDE[i];
    $('.guide', card).innerHTML = `<div class="gd-art">${g.art()}</div><h2>${g.t}</h2><p>${g.d}</p>
      <div class="gd-dots" aria-label="Halaman ${i + 1} dari ${GUIDE.length}">${GUIDE.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div>
      <div class="row-btns center"><button class="btn ghost" id="gd-skip">${i < GUIDE.length - 1 ? 'Lewati' : 'Tutup'}</button><button class="btn primary" id="gd-next">${i < GUIDE.length - 1 ? 'Lanjut ›' : 'Ayo mulai!'}</button></div>`;
    $('#gd-skip', card).onclick = () => UI.close();
    $('#gd-next', card).onclick = () => { if (i < GUIDE.length - 1) { i++; show(); } else UI.close(); };
  };
  show();
}

/* ---------- channel menu ---------- */
function suggestion() {
  const open = RECIPES.filter((r) => tierOpen(r.tier));
  return open.find((r) => !Save.data.done[r.id]) || open.find((r) => (Save.data.stars[r.id] || 0) < 3) || null;
}
function showMenu() {
  if (G && G.ac) G.ac.abort();
  G = null; Rich.recipe = null; Music.setMood('calm');
  document.body.classList.remove('typing');
  const rk = rankOf(Save.data.xp);
  const prog = rk.next ? Math.round((Save.data.xp - rk.from) / (rk.next - rk.from) * 100) : 100;
  const doneN = RECIPES.filter((r) => Save.data.done[r.id]).length;
  const nx = suggestion();
  const totalStars = RECIPES.reduce((a, r) => a + (Save.data.stars[r.id] || 0), 0);
  $('#screen-menu').innerHTML = `<header class="m-top">
      <div class="me"><div class="me-av">${avatar(myLook(), { bg: '#fff3d6' })}</div>
        <div><b>${esc(Save.data.name)}</b><span class="handle">${esc(handle())}</span><span class="rk">${rk.name}</span><div class="bar" role="img" aria-label="Progress to the next channel level: ${prog}%"><i style="width:${prog}%"></i></div></div></div>
      <div class="m-stats"><span><b>${fmtNum(Save.data.xp)}</b><small>followers</small></span><span><b>${fmtNum(Save.data.likes || 0)}</b><small>likes</small></span><span><b>${totalStars}/${RECIPES.length * 3}</b><small>stars</small></span><span><b>${doneN}/${RECIPES.length}</b><small>served</small></span></div>
      <div class="m-tools">
        <button class="hbtn" id="m-hb">${Art.ui('book')}<span>Handbook</span></button>
        <button class="hbtn" id="m-wb">${Art.ui('words')}<span>Words ${Object.keys(Save.data.words).length}</span></button>
        <button class="hbtn" id="m-bd">${Art.ui('medal')}<span>Badges ${Object.keys(Save.data.badges).filter((b) => BADGES[b]).length}</span></button>
        <button class="hbtn tr-btn" id="m-tr" aria-pressed="false"><b>ID</b><span>Arti</span></button>
        <button class="hbtn" id="m-set">${Art.ui('gear')}<span>Settings</span></button>
      </div>
    </header>
    <div class="m-wrap">
      ${nx ? `<button class="hero-order" id="m-next" style="--rc:${nx.color}">
        ${Art.dish(nx.id)}<span class="ho-b"><small>${Save.data.done[nx.id] ? 'Earn more stars' : 'Your next order'} · ${esc(nx.customer.name)} is waiting</small><b>${esc(nx.title)}</b><em>${esc(nx.titleId)}</em></span><span class="ho-go">Cook ›</span></button>`
    : '<div class="hero-order done"><span class="ho-b"><b>All orders: 3 stars!</b><small>Try Endless Service to beat your best.</small></span></div>'}
      <div class="quick">
        <button class="extra ex-fix" id="x-practice">${Art.st('fix')}<span><b>Practice my mistakes</b><small>${Practice.count() ? `<em>${Practice.count()}</em> soal menunggu` : 'Belum ada kesalahan tersimpan'}</small></span></button>
        <button class="extra ex-endless" id="x-endless">${Art.ui('infinity', 'uic big')}<span><b>Endless Service</b><small>Quick-fire orders · best ${Save.data.endlessBest || 0}</small></span></button>
      </div>
      <p class="m-help">Setiap pesanan = satu procedure text. Selesaikan satu pesanan di sebuah dapur untuk membuka dapur berikutnya.</p>
      ${[1, 2, 3].map((t) => {
        const open = tierOpen(t), T = TIERS[t];
        return `<section class="tier ${open ? '' : 'locked'}" style="--tc:${T.color}"><h2><span class="tier-n">Kitchen ${t}</span> ${esc(T.name)} <small>${open ? esc(T.sub) : Art.ui('lock') + ' ' + esc(T.lock)}</small></h2>
        <div class="orders">${RECIPES.filter((r) => r.tier === t).map((r) => {
          const st = Save.data.stars[r.id] || 0, tw = r.twist ? TWISTS[r.twist] : null;
          return `<button class="order-tk" data-id="${r.id}" style="--rc:${r.color}" ${open ? '' : 'disabled'}>
            <span class="ot-ic">${Art.dish(r.id)}${open ? '' : `<span class="ot-lock">${Art.ui('lock')}</span>`}</span>
            <span class="ot-b"><small>Order ${orderNo(r)} · ${esc(r.customer.name)}</small><b>${esc(r.title)}</b><em>${esc(r.titleId)}</em>
              <span class="ot-meta">${starRow(st)}${Save.data.best[r.id] != null ? `<span class="ot-best">best ${Save.data.best[r.id]}%</span>` : ''}${tw ? `<span class="twist tw-${r.twist}">${Art.ui(r.twist === 'rush' ? 'bolt' : 'moon')}${tw.name}</span>` : ''}</span></span></button>`;
        }).join('')}</div></section>`;
      }).join('')}
      <div class="row-btns center"><button class="btn ghost sm" id="x-guide">Cara bermain</button></div>
      <label class="teacher"><input type="checkbox" id="x-unlock" ${Save.data.unlockAll ? 'checked' : ''}> Teacher mode: unlock all orders</label>
      <p class="small center">All people, channels, apps and brands in this game are fictional, created for practice.</p>
    </div>`;
  UI.show('menu');
  $$('.order-tk').forEach((b) => b.onclick = () => orderIntro(RECIPES.find((r) => r.id === b.dataset.id)));
  const nb = $('#m-next'); if (nb) nb.onclick = () => orderIntro(nx);
  $('#m-hb').onclick = () => handbook();
  $('#m-wb').onclick = wordBank;
  $('#m-bd').onclick = badges;
  $('#m-set').onclick = settings;
  $('#m-tr').onclick = () => UI.setTr(!Save.data.settings.tr);
  $('#x-endless').onclick = endless;
  $('#x-practice').onclick = () => Practice.run(() => { if ($('#screen-menu').classList.contains('active')) showMenu(); });
  $('#x-guide').onclick = guide;
  $('#x-unlock').onchange = (e) => { Save.data.unlockAll = e.target.checked; Save.save(); showMenu(); };
  UI.setTr(Save.data.settings.tr);
}

function orderIntro(r) {
  Rich.recipe = r;
  const tw = r.twist ? TWISTS[r.twist] : null;
  const card = UI.modal(`<div class="intro" style="--rc:${r.color}">
    <div class="in-h"><div class="in-ic">${Art.dish(r.id)}</div><div><small>${esc(TIERS[r.tier].name)} · Order ${orderNo(r)}</small><h2>${esc(r.title)}</h2><div class="in-goal">${esc(r.goal)}</div></div></div>
    <div class="in-cust">${avatar(r.customer.look, { mood: 'happy', bg: '#fff3d6' })}<div><b>${esc(r.customer.name)}</b> <small>${esc(r.customer.role)}</small><p>${esc(r.blurb)}</p><div class="tr">${esc(r.blurbId)}</div></div></div>
    ${tw ? `<div class="in-twist tw-${r.twist}"><b>${Art.ui(r.twist === 'rush' ? 'bolt' : 'moon')} ${tw.name}:</b> ${esc(tw.d)}<div class="tr">${esc(tw.id)}</div></div>` : ''}
    <ol class="in-flow">${r.flow.map((f) => `<li>${Art.st(f)}<small>${STATIONS[f].name}</small></li>`).join('')}<li>${Art.st('post')}<small>Post</small></li></ol>
    <div class="sticky-cta"><button class="btn primary big" id="in-go">Accept the order ›</button></div></div>`, { cls: 'wide' });
  $('#in-go', card).onclick = () => { UI.close(); startOrder(r); };
}

/* ---------- an order (level run) ---------- */
function startOrder(r) {
  if (G && G.ac) G.ac.abort();
  Rich.recipe = r;
  G = {
    r, flow: r.flow.slice(), i: 0, review: [], ac: null, signal: null, combo: 0, maxCombo: 0, burnt: 0, peeked: false, conns: null, caption: null, posted: false,
    sk: { listening: [0, 0], vocab: [0, 0], reading: [0, 0], grammar: [0, 0], writing: [0, 0] },
    add(skill, got, max) { this.sk[skill][0] += got; this.sk[skill][1] += max; updateHud(); },
    /* a missed item goes on the report and, with wrong options, into practice */
    miss(where, q, a, why, quiz) {
      const qq = Rich.plain(q);
      if (!this.review.some((x) => x.where === where && x.q === qq)) this.review.push({ where, q: qq, a: Rich.plain(a), why: Rich.plain(why || '') });
      if (quiz) Practice.add({ k: where, q, a, opts: quiz.opts, why: quiz.why });
    },
    hit() {
      this.combo++; this.maxCombo = Math.max(this.maxCombo, this.combo);
      if (this.combo >= 3) Sound.play('combo', this.combo);
      if (this.combo > 0 && this.combo % 5 === 0) UI.floatXP(this.combo, null, window.innerHeight * 0.3, 'in a row!');
      updateHud();
    },
    breakCombo() { this.combo = 0; updateHud(); },
  };
  $('#screen-play').style.setProperty('--rc', r.color);
  $('#hud-or').innerHTML = `<span class="ho-ic">${Art.dish(r.id)}</span><div><b>${esc(r.title)}</b><small id="hud-step"></small></div>`;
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
    const name = f === 'post' ? 'Post' : STATIONS[f].name;
    return `<li class="pip ${i < G.i ? 'done' : i === G.i ? 'now' : ''}" ${i === G.i ? 'aria-current="step"' : ''}><span>${i < G.i ? Art.ui('check') : Art.st(f)}</span><small>${name}</small></li>`;
  }).join('');
  const cur = G.flow[G.i];
  const step = $('#hud-step');
  if (step) step.textContent = cur ? `${G.i + 1}/${pips.length} · ${STATIONS[cur].name}` : 'Posting';
  $('#hud-score').textContent = max0(G) ? runPct() + '%' : '–';
}
const max0 = (g) => Object.values(g.sk).some(([, m]) => m > 0);
function runStation() {
  const id = G.flow[G.i], S = STATIONS[id];
  if (G.ac) G.ac.abort();
  G.ac = new AbortController(); G.signal = G.ac.signal;
  updateHud();
  Music.setMood('calm');
  UI.banner(`Station ${G.i + 1} of ${G.flow.length}`, S.title, S.skills, G.r.color);
  announce(`Station ${G.i + 1} of ${G.flow.length}: ${S.title}. ${S.tip}`);
  UI.clearToasts();
  /* inside the Game Hub a Home pill sits bottom-left: keep the sticky bars above it */
  document.body.classList.toggle('in-hub', !!document.getElementById('arcade-pill'));
  const root = $('#stage');
  root.innerHTML = ''; root.className = 'st-' + id;
  window.scrollTo(0, 0);
  const myG = G;
  STATION[id].run(root, () => {
    if (G !== myG) return;
    Voice.stop();
    G.i++;
    if (G.i < G.flow.length) runStation(); else postVideo();
  });
}
function leaveRun() {
  if (!G || G.i >= G.flow.length) { showMenu(); return; }
  Voice.stop();
  UI.modal(`<div class="center"><h3>Leave this order?</h3><p>The customer is still waiting… your progress in this order will be lost.</p><p class="hint">Kemajuan di pesanan ini akan hilang.</p>
    <div class="row-btns center"><button class="btn ghost" id="lv-no">Stay</button><button class="btn primary" id="lv-yes">Leave</button></div></div>`);
  $('#lv-no').onclick = () => UI.close();
  $('#lv-yes').onclick = () => { UI.close(); Voice.stop(); showMenu(); };
}

/* ---------- the finished procedure text ---------- */
function procedureHtml(r, conns) {
  const mats = r.items.filter((x) => x.type === 'm'), tools = r.items.filter((x) => x.type === 't');
  return `<div class="proc"><p><span class="tag tag-g">Goal</span> <b>${esc(r.goal)}</b></p>
    ${mats.length ? `<p><span class="tag tag-m">${esc(r.matLabel)}</span> ${mats.map((x) => highlightSteps(x.full || x.n)).join(' · ')}</p>` : ''}
    ${tools.length ? `<p><span class="tag tag-m">${esc(r.toolLabel)}</span> ${tools.map((x) => esc(x.full || x.n)).join(' · ')}</p>` : ''}
    <div><span class="tag tag-s">Steps</span><ol>${r.steps.map((s, i) => `<li>${highlightSteps(withConn((conns && conns[i]) || defaultConn(i, r.steps.length), s.t))}</li>`).join('')}</ol></div>
    ${r.note ? `<p class="proc-note">${esc(r.note)}</p>` : ''}</div>`;
}
function procedurePlain(r, conns) {
  const mats = r.items.filter((x) => x.type === 'm'), tools = r.items.filter((x) => x.type === 't');
  return [r.goal.toUpperCase(), '', r.matLabel + ':', ...mats.map((x) => '- ' + (x.full || x.n)), ...(tools.length ? ['', r.toolLabel + ':', ...tools.map((x) => '- ' + (x.full || x.n))] : []),
    '', 'Steps:', ...r.steps.map((s, i) => (i + 1) + '. ' + withConn((conns && conns[i]) || defaultConn(i, r.steps.length), s.t)), ...(r.note ? ['', r.note] : []), '', '— ' + handle()].join('\n');
}

/* ---------- posting the tutorial + report ---------- */
const COMMENTS = {
  hi: [['@rara.kpop', 'Made this today and it worked!! Your steps are sooo clear.'], ['@dimas_ojol', 'Simple, quick, no confusing steps. Followed!'], ['@bu_tini_warung', 'Mantap, Nak! Very neat tutorial.'], ['@kevin.ekskul', 'Chef!! The combo at the end lol'], ['@salsa_osis', 'Saving this for my practical exam, thank you!']],
  mid: [['@yuni.bakes', 'Nice! Maybe add how long for each step?'], ['@arif.gaming', 'Pretty good tutorial, watched it twice.'], ['@mbak_rina', 'Clear enough, but step 3 was a bit fast.']],
  lo: [['@confused.cat', 'Wait… what comes after step 2?'], ['@pak_budi_rt05', 'The order of the steps is a bit messy, Nak.'], ['@nana.nyam', 'I tried it and… it didn’t work. Remake please!']],
};
const ADVICE = {
  listening: 'Putar pesanan sekali lagi dan jawab tanpa membuka teks. Perhatikan angka dan kata NOT.',
  vocab: 'Ulangi kata kerja dan takaran: a pinch of, two cloves of, a pair of. Buka Handbook → Takaran.',
  reading: 'Pikirkan urutan logis: apa yang harus siap dulu sebelum langkah berikutnya?',
  grammar: 'Imperative = V1 langsung (Boil, bukan Boiling/Boiled). First → Then/Next → Finally.',
  writing: 'Setiap kalimat: connector + kata kerja V1 + takaran/adverb + titik.',
};
function postVideo() {
  const r = G.r, myG = G;
  if (G.posted) return;
  G.posted = true;
  if (G.ac) G.ac.abort();
  G.i = G.flow.length; updateHud();
  const total = runPct(), pass = total >= PASS;
  const stars = total >= 90 ? 3 : total >= 75 ? 2 : pass ? 1 : 0;
  const first = pass && !Save.data.done[r.id];
  const oldBest = Save.data.best[r.id];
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
  const weakest = Object.keys(SKILLS).filter((k) => pct(k) != null && pct(k) < 90).sort((a, b) => pct(a) - pct(b))[0];
  const pool = stars >= 2 ? COMMENTS.hi : stars === 1 ? COMMENTS.mid : COMMENTS.lo;
  const comments = shuffle(pool).slice(0, 3);
  const nxt = RECIPES[RECIPES.indexOf(r) + 1];
  const canNext = pass && nxt && tierOpen(nxt.tier);
  const need = stars === 3 ? '' : stars === 2 ? '90% untuk 3 bintang' : stars === 1 ? '75% untuk 2 bintang' : `${PASS}% untuk lulus`;
  const root = $('#stage');
  root.className = 'st-post'; root.innerHTML = '';
  window.scrollTo(0, 0);
  root.innerHTML = `<div class="post-wrap">
    <div class="res-head ${pass ? 'win' : 'lose'}">${starRow(stars, 'res-stars')}
      <h2>${pass ? (stars === 3 ? 'VIRAL!' : 'Posted!') : 'Flop…'}</h2><p>${pass ? 'The customer loved it and your tutorial is online.' : `You need ${PASS}% to serve this order. Try again — you’ve got this!`}</p>
      <div class="res-score"><b>${total}%</b><span>${need ? 'Butuh ' + need : 'Nilai sempurna untuk bintang!'}${oldBest != null && total > oldBest ? ' · New best!' : ''}</span></div>
      <div class="res-nums"><span><b>+${xp}</b><small>followers</small></span><span><b>×${G.maxCombo}</b><small>best combo</small></span><span><b>${G.burnt}</b><small>burnt</small></span></div>
      <div class="row-btns center res-btns">
        ${canNext ? `<button class="btn primary big" id="rp-next" aria-label="Next order: ${esc(nxt.title)}">Next order ›</button>` : ''}
        <button class="btn ${canNext ? 'ghost' : 'primary big'}" id="rp-again">${Art.ui('replay')} ${pass ? 'Replay' : 'Try again'}</button>
        ${Practice.count() ? `<button class="btn good" id="rp-practice">Practice mistakes (${Practice.count()})</button>` : ''}
        <button class="btn ghost" id="rp-menu">${Art.ui('home')} Orders</button>
      </div></div>
    <div class="post-side">
      <div class="phone big"><div class="ph-notch"></div><div class="ph-screen post-screen">
        <div class="upl" id="ps-upl"><div>Uploading your tutorial…</div><div class="bar"><i id="ps-bar" style="width:0%"></i></div></div>
        <div class="ph-food">${Art.dish(r.id)}</div>
        <div class="ph-cap"><b>${esc(handle())}</b> ${esc(r.goal)} ${G.caption ? '— ' + esc(G.caption.slice(0, 90)) + (G.caption.length > 90 ? '…' : '') : ''} #tutorial #procedure</div>
        <div class="ph-side"><span>${Art.ui('heart')}<small id="ps-likes">0</small></span><span>${Art.ui('chat')}<small>${comments.length}</small></span><span>${Art.ui('eye')}<small id="ps-views">0</small></span></div>
        <div class="hearts" id="ps-hearts" aria-hidden="true"></div>
      </div></div>
      <div class="comments">${comments.map(([h, c]) => `<div class="cm">${Art.face(h)}<div><b>${h}</b> ${esc(c)}</div></div>`).join('')}</div>
    </div></div>
    <div class="report ticket"><h3>Skill report</h3>
      <div class="skills">${Object.entries(SKILLS).map(([k, s]) => { const p = pct(k); return p == null ? '' : `<div class="sk"><span>${s.name}<small>${s.id}</small></span><div class="bar"><i style="width:${p}%;--c:${p >= 75 ? '#1fbf75' : p >= 50 ? '#ffc93c' : '#ff5a5f'}"></i></div><b>${p}%</b></div>`; }).join('')}</div>
      ${weakest ? `<div class="advice"><b>Yang perlu dilatih: ${SKILLS[weakest].name}.</b> ${ADVICE[weakest]}</div>` : ''}
      <h3>Mistakes to learn from ${G.review.length ? `(${G.review.length})` : ''}</h3>
      ${G.review.length ? `<div class="review">${G.review.map((m) => `<div class="rv"><small>${esc(m.where)}</small><div>${esc(m.q)}</div><div class="rv-a">${Art.ui('check')} ${esc(m.a)}</div>${m.why ? `<div class="rv-w">${esc(m.why)}</div>` : ''}</div>`).join('')}</div>` : '<p>No mistakes at all. Perfect service!</p>'}
      <h3>Your procedure text</h3>${procedureHtml(r, G.conns)}
      <div class="row-btns"><button class="btn ghost sm" id="rp-copy">Copy text</button><button class="btn ghost sm" id="rp-print">Print</button></div>
      ${G.caption ? `<h3>Your caption</h3><div class="proc">${highlightSteps(G.caption)}</div>` : ''}
    </div>`;
  announce(`${pass ? 'Posted' : 'Not passed'}. Score ${total} percent, ${stars} stars.`);
  $('#rp-menu').onclick = showMenu;
  $('#rp-again').onclick = () => startOrder(r);
  const nb = $('#rp-next'); if (nb) nb.onclick = () => orderIntro(nxt);
  const pb = $('#rp-practice'); if (pb) pb.onclick = () => Practice.run(() => { if (pb.isConnected) { if (Practice.count()) pb.textContent = `Practice mistakes (${Practice.count()})`; else pb.remove(); } });
  $('#rp-copy').onclick = () => {
    const t = procedurePlain(r, myG.conns);
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(() => UI.toast('<span>Copied!</span>'), () => UI.toast('<span>Copy failed</span>', 'bad'));
    else UI.toast('<span>Copy is not available here</span>', 'bad');
  };
  $('#rp-print').onclick = () => window.print();
  // upload + counters animation
  uploadAnim(myG, { views, likes, pass, stars });
}
async function uploadAnim(myG, { views, likes, pass, stars }) {
  const bar = $('#ps-bar'), up = $('#ps-upl'), v = $('#ps-views'), l = $('#ps-likes'), hearts = $('#ps-hearts');
  const alive = () => G === myG && bar.isConnected;
  Sound.play('whoosh');
  for (let p = 0; p <= 100; p += 20) { if (!alive()) return; bar.style.width = p + '%'; await wait(90); }
  if (!alive()) return;
  up.classList.add('done');
  if (pass) { Sound.play(stars === 3 ? 'fanfare' : 'level'); UI.confetti(stars === 3 ? 120 : 60); } else Sound.play('sad');
  const t0 = performance.now(), dur = calm() ? 1 : 1600;
  const tick = () => {
    if (!alive()) return;
    const k = Math.min(1, (performance.now() - t0) / dur), e = 1 - Math.pow(1 - k, 3);
    v.textContent = fmtNum(views * e); l.textContent = fmtNum(likes * e);
    if (pass && !calm() && hearts.children.length < 14 && Math.random() < 0.25) {
      const h = document.createElement('i'); h.innerHTML = Art.ui('heart'); h.style.left = (58 + rand(28)) + '%'; h.style.color = pick(['#ff5a5f', '#ffc93c', '#fff']);
      hearts.appendChild(h); setTimeout(() => h.remove(), 1600); if (Math.random() < 0.3) Sound.play('heart');
    }
    if (k < 1) requestAnimationFrame(tick); else Sound.play('cash');
  };
  requestAnimationFrame(tick);
}

/* ---------- extras ---------- */
function handbook(open) {
  const card = UI.modal(`<div class="hb"><h2>Chef’s Handbook <small>Procedure Text</small></h2>
    <div class="hb-tabs" role="tablist">${HANDBOOK.map((h, i) => `<button class="chip" role="tab" data-i="${i}">${esc(h.title)}</button>`).join('')}</div>
    <div class="hb-body" id="hb-body"></div></div>`, { cls: 'wide' });
  const show = (i) => { $('#hb-body', card).innerHTML = `<h3>${esc(HANDBOOK[i].title)}</h3>${HANDBOOK[i].html}`; $$('.hb-tabs .chip', card).forEach((c) => { c.classList.toggle('on', +c.dataset.i === i); c.setAttribute('aria-selected', +c.dataset.i === i); }); };
  $$('.hb-tabs .chip', card).forEach((c) => c.onclick = () => show(+c.dataset.i));
  show(Math.max(0, HANDBOOK.findIndex((h) => h.id === open)));
}
function wordBank() {
  const keys = Object.keys(Save.data.words).sort();
  UI.modal(`<div class="wb"><h2>Word Bank <small>${keys.length} collected</small></h2>
    <p class="hint">Ketuk kata bergaris di dalam game (daftar bahan, langkah) untuk mengumpulkannya.</p>
    ${keys.length ? `<div class="wb-list">${keys.map((k) => { const v = Rich.vocabFor(k); return v ? `<div class="wb-it"><b>${esc(k)}</b> ${UI.say(k)}<span>${esc(v.d)}</span><em>${esc(v.id)}</em></div>` : ''; }).join('')}</div>` : '<p class="center">No words yet. Tap the <span class="vw">underlined words</span> while you play!</p>'}
    <h3>Kitchen verbs & measurement words</h3><div class="wb-list">${Object.keys(GLOSSARY).map((k) => `<div class="wb-it"><b>${Rich.span(esc(k), k)}</b> ${UI.say(k)}<span>${esc(GLOSSARY[k].d)}</span></div>`).join('')}</div></div>`, { cls: 'wide' });
}
function badges() {
  UI.modal(`<div class="bd"><h2>Badges</h2><div class="bd-grid">${Object.entries(BADGES).map(([id, b]) => `<div class="bd-it ${Save.data.badges[id] ? 'on' : ''}">${Art.medal(id)}<b>${esc(b.name)}</b><small>${esc(b.d)}</small><span class="bd-s">${Save.data.badges[id] ? 'Unlocked' : 'Locked'}</span></div>`).join('')}</div>
    <h3>Channel levels (followers)</h3><div class="ladder">${RANKS.map((r) => `<span class="${Save.data.xp >= r[0] ? 'on' : ''}">${r[1]}<small>${r[0]}</small></span>`).join('')}</div></div>`, { cls: 'wide' });
}
function settings() {
  const s = Save.data.settings;
  const card = UI.modal(`<div class="set"><h2>Settings</h2>
    ${[['sound', 'Sound effects'], ['music', 'Music'], ['voice', 'Voices (spoken orders and steps)'], ['tr', 'Indonesian translations'], ['relaxed', 'Relaxed mode: no timers (no heat meter, no Endless timer)']].map(([k, l]) => `<label class="sw"><input type="checkbox" data-k="${k}" ${s[k] ? 'checked' : ''}> ${l}</label>`).join('')}
    <div class="row-btns"><button class="btn sm ghost" id="set-guide">Cara bermain</button><button class="btn sm ghost" id="set-prof">Edit profile</button><button class="btn sm ghost danger" id="set-reset">Reset all progress</button></div></div>`);
  $$('[data-k]', card).forEach((c) => c.onchange = () => {
    s[c.dataset.k] = c.checked; Save.save();
    if (c.dataset.k === 'music') { if (c.checked) Music.start(); else Music.stop(); }
    if (c.dataset.k === 'sound' && !c.checked) Music.stop();
    if (c.dataset.k === 'sound' && c.checked && s.music) Music.start();
    if (c.dataset.k === 'tr') UI.setTr(c.checked);
    if (c.dataset.k === 'voice' && !c.checked) Voice.stop();
    syncSound();
  });
  $('#set-guide', card).onclick = () => { UI.close(); guide(); };
  $('#set-prof', card).onclick = () => { UI.close(); profile(false); };
  $('#set-reset', card).onclick = () => {
    const c2 = UI.modal(`<div class="center"><h3>Reset all progress?</h3><p>Semua bintang, followers, dan lencana akan hilang. Ini tidak bisa dibatalkan.</p>
      <div class="row-btns center"><button class="btn ghost" id="rs-no">Cancel</button><button class="btn primary" id="rs-yes">Yes, reset</button></div></div>`);
    $('#rs-no', c2).onclick = () => UI.close();
    $('#rs-yes', c2).onclick = () => { UI.close(); profile(true); };
  };
}
function syncSound() {
  const b = $('#hud-sound'); if (!b) return;
  const on = Save.data.settings.sound;
  b.innerHTML = Art.ui(on ? 'sound' : 'mute');
  b.setAttribute('aria-label', on ? 'Sound is on' : 'Sound is off');
}

/* ---------- Endless Service: rapid orders until 3 dishes burn ---------- */
function endlessDeck() {
  const d = [];
  RECIPES.forEach((r) => {
    const n = r.steps.length;
    r.steps.forEach((s, i) => {
      const [b, v, a] = splitVerb(s);
      d.push({ k: 'Verb', r: r.id, q: `${b}_____${a}`, a: caseLike(s.v, v), opts: s.opts.map((o) => caseLike(o, v)), why: () => s.why, wrongWhy: (o) => (verbMeaning(o) ? `“${o}” artinya ${verbMeaning(o)}. ` : '') + s.why });
      if (i === 0 || i === n - 1 || i === 2) {
        const right = i === 0 ? 'First' : i === n - 1 ? 'Finally' : pick(CONN.mid);
        const decoy = shuffle(Object.keys(CONN_DECOYS));
        const wrong = i === 0 ? ['Finally', pick(['Then', decoy[0]])] : i === n - 1 ? ['First', decoy[0]] : [pick(['First', 'Finally']), decoy[0]];
        if (wrong.length < 3 && i === n - 1) wrong.push(decoy[1]);
        d.push({ k: 'Connector', r: r.id, q: `Step ${i + 1} of ${n} · “${r.goal}”: _____, ${lowerFirstWord(s.t)}`, a: right, opts: wrong, why: () => 'Langkah pertama: First · tengah: Then / Next / After that · terakhir: Finally.', wrongWhy: (o) => connWhy(o, i, n - 1) });
      }
      const lead = new RegExp('^' + s.v + '\\b', 'i');
      if (lead.test(s.t) && i % 2 === 0) {
        const wrong = shuffle([s.t.replace(lead, cap1(ingForm(s.v))), s.t.replace(lead, cap1(sForm(s.v))), 'You must to ' + lowerFirstWord(s.t)]).slice(0, 2);
        d.push({ k: 'Imperative', r: r.id, q: 'Which one is a correct procedure step?', a: s.t, opts: wrong, why: () => 'Imperative diawali kata kerja bentuk dasar (V1), tanpa -ing, -s, atau “You must to”.', wrongWhy: () => 'Imperative diawali kata kerja bentuk dasar (V1), tanpa -ing, -s, atau “You must to”.' });
      }
    });
    (r.qty || []).forEach((q) => d.push({ k: 'Measure', r: r.id, q: q.q || `Which is correct? (${r.title})`, a: q.t, opts: q.bad.slice(0, 2), why: () => q.why, wrongWhy: () => q.why }));
  });
  return shuffle(d);
}
function endless() {
  const relaxed = Save.data.settings.relaxed;
  let deck = endlessDeck(), k = 0, served = 0, burnt = 0, streak = 0, lock = false, left = 0, lim = 8, over = false, cur = null, opts = [], nextT = 0, t = 0;
  const kd = (e) => { const n = +e.key; if (n >= 1 && n <= opts.length) answer(n - 1); };
  const stop = () => { over = true; clearInterval(t); clearTimeout(nextT); document.removeEventListener('keydown', kd); Music.setMood('calm'); };
  const card = UI.modal(`<div class="endless"><h2>Endless Service</h2>
    <div class="es-top"><span>Served <b id="es-s">0</b></span><span>Streak <b id="es-k">0</b></span><span class="es-burn" id="es-b" role="img"></span></div>
    <div class="es-timer${relaxed ? ' hidden' : ''}"><i id="es-t"></i></div>
    <div id="es-c"></div>
    <div class="es-btns" id="es-o"></div>
    <p class="hint">Tiga hidangan gosong = selesai. Tombol 1–3 juga bisa dipakai.</p></div>`,
  { cls: 'wide', sticky: true, onClose: () => { stop(); if ($('#screen-menu').classList.contains('active')) showMenu(); } });
  Music.setMood('rush');
  const lives = () => {
    const b = $('#es-b', card);
    b.innerHTML = [0, 1, 2].map((i) => `<i class="${i < burnt ? 'on' : ''}">${Art.ui('flame')}</i>`).join('');
    b.setAttribute('aria-label', `${3 - burnt} dishes left`);
  };
  const show = () => {
    if (over) return;
    if (k >= deck.length) { deck = endlessDeck(); k = 0; }
    cur = deck[k]; opts = shuffle([cur.a].concat(cur.opts)); lock = false;
    lim = Math.max(3.5, 9 - served * 0.25) + (cur.q.length + opts.join('').length) / 40; left = lim;
    $('#es-t', card).style.width = '100%'; $('#es-t', card).classList.remove('low');
    $('#es-c', card).innerHTML = `<div class="es-tk slide-in"><small>${cur.k}</small>${Art.dish(cur.r)}<div>${esc(cur.q)}</div></div>`;
    $('#es-o', card).innerHTML = opts.map((o, i) => `<button class="opt es-opt" data-i="${i}"><span class="opt-l">${i + 1}</span><span class="opt-t">${esc(o)}</span></button>`).join('');
    $$('.es-opt', card).forEach((b) => b.onclick = () => answer(+b.dataset.i));
  };
  const reveal = () => $$('.es-opt', card).forEach((b) => { b.disabled = true; if (opts[+b.dataset.i] === cur.a) { b.classList.add('right'); $('.opt-l', b).innerHTML = Art.ui('check'); } });
  const next = () => { k++; if (burnt >= 3) end(); else show(); };
  const burn = (why) => {
    burnt++; streak = 0; Sound.play('burnt'); UI.shake($('#es-c', card)); lives();
    Practice.add({ k: 'Endless · ' + cur.k, q: cur.q, a: cur.a, opts: cur.opts, why: cur.why() });
    $('#es-c', card).insertAdjacentHTML('beforeend', `<div class="es-ans"><b>${esc(cur.a)}</b><small>${esc(why || '')}</small></div>`);
    announce(why);
    const btn = document.createElement('button'); btn.className = 'btn primary es-next'; btn.textContent = burnt >= 3 ? 'See the result ›' : 'Next order ›';
    btn.onclick = next; $('#es-o', card).appendChild(btn); btn.focus({ preventScroll: true }); scrollToShow(btn);
  };
  const answer = (i) => {
    if (lock || over) return;
    lock = true;
    const ok = opts[i] === cur.a;
    reveal();
    if (ok) { served++; streak++; Sound.play('good'); if (streak >= 3) Sound.play('combo', streak); nextT = setTimeout(next, 450); }
    else { const b = $$('.es-opt', card)[i]; b.classList.add('wrong'); $('.opt-l', b).innerHTML = Art.ui('cross'); burn(cur.wrongWhy(opts[i])); }
    $('#es-s', card).textContent = served; $('#es-k', card).textContent = streak;
  };
  const end = () => {
    stop();
    const best = served > (Save.data.endlessBest || 0);
    if (best) Save.data.endlessBest = served;
    Save.save();
    if (served >= 15) award('endless');
    addXP(served * 3);
    $('.es-timer', card).classList.add('hidden');
    $('#es-c', card).innerHTML = `<div class="es-over pop-in">Kitchen closed!<b>${served}</b> dishes served${best && served ? ' · New best!' : ''}<small>+${served * 3} followers</small></div>`;
    $('#es-o', card).innerHTML = `<button class="btn primary big" id="es-again">${Art.ui('replay')} Play again</button>${Practice.count() ? `<button class="btn good" id="es-prac">Practice mistakes (${Practice.count()})</button>` : ''}`;
    $('#es-again', card).onclick = () => { UI.close(); endless(); };
    const p = $('#es-prac', card); if (p) p.onclick = () => Practice.run(() => { if ($('#screen-menu').classList.contains('active')) showMenu(); });
    Sound.play(served >= 10 ? 'fanfare' : 'level');
  };
  document.addEventListener('keydown', kd);
  t = setInterval(() => {
    if (over || lock || relaxed || document.hidden) return;
    left -= 0.1;
    const bar = $('#es-t', card); if (bar) { bar.style.width = clamp(left / lim * 100, 0, 100) + '%'; bar.classList.toggle('low', left < 2); }
    if (left <= 0) { lock = true; reveal(); $('#es-s', card).textContent = served; burn('Waktu habis! ' + cur.why()); $('#es-k', card).textContent = 0; }
  }, 100);
  lives(); show();
}

/* ---------- boot ---------- */
window.addEventListener('DOMContentLoaded', () => {
  Save.load();
  UI.setTr(Save.data.settings.tr);
  $('#hud-exit').onclick = leaveRun;
  $('#hud-exit').innerHTML = Art.ui('back');
  $('#hud-book').innerHTML = Art.ui('book');
  $('#hud-book').onclick = () => handbook(G && G.flow[G.i] ? STATIONS[G.flow[G.i]].hb : null);
  $('#hud-tr').onclick = () => UI.setTr(!Save.data.settings.tr);
  $('#hud-sound').onclick = () => { Save.data.settings.sound = !Save.data.settings.sound; Save.save(); syncSound(); if (!Save.data.settings.sound) { Music.stop(); Voice.stop(); } else if (Save.data.settings.music) Music.start(); };
  syncSound();
  showTitle();
});
