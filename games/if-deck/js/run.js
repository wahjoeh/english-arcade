'use strict';
/* ============================================================
   RUN: a world run or an Endless Loop run — flow, saving and
        resuming, status bar, perk bar, run info, report
   ============================================================ */
const WORLD_FLOW = [
  { k: 'tl', kind: 'small', name: 'Small Timeline' },
  { k: 'rift', n: 'A', name: 'Coin Rift' },
  { k: 'shop', name: 'Shop' },
  { k: 'tl', kind: 'big', name: 'Big Timeline' },
  { k: 'rift', n: 'B', name: 'Coin Rift' },
  { k: 'shop', name: 'Shop' },
  { k: 'tl', kind: 'boss', name: 'Boss Timeline' },
];
const ENDLESS_FLOW = [{ k: 'tl', kind: 'ante', name: 'Timeline' }, { k: 'rift', n: 'E', name: 'Coin Rift' }, { k: 'shop', name: 'Shop' }];
const REWARD = { small: 3, big: 4, boss: 5, ante: 4 };

const worldById = (id) => WORLDS.find((w) => w.id === id);
const pairById = (pid) => { const [w, i] = String(pid).split(':'), W = worldById(w); return W && W.pairs[+i]; };
function tierOpen(t) { return t === 1 || Save.data.unlockAll || WORLDS.some((w) => w.tier === t - 1 && Save.data.cleared[w.id]); }
const playableWorlds = () => WORLDS.filter((w) => w.tier < 4 && tierOpen(w.tier));
const hasPerk = (id) => !!(R && R.perks.some((p) => p.id === id));

/* the pairs and mini-challenge sources a run uses */
function runPools(world, mode) {
  if (mode === 'endless') { const ws = playableWorlds(); return { main: ws.flatMap((w) => w.pairs), rift: [], src: ws }; }
  if (world.pool === 'all') { const ws = WORLDS.filter((w) => w.tier < 4); return { main: ws.flatMap((w) => w.pairs), rift: [], src: [world].concat(ws) }; }
  return { main: world.pairs, rift: world.rift.flatMap((id) => worldById(id).pairs), src: [world] };
}

function newRun(world, mode) {
  const pools = runPools(world, mode);
  const all = pools.main.concat(pools.rift);
  R = {
    world, mode, flow: mode === 'endless' ? ENDLESS_FLOW : WORLD_FLOW, stage: -1, ante: 1,
    coins: 4, perks: [], levels: { 0: 1, 1: 1, 2: 1, 3: 1, mix: 1 }, lastHand: null,
    sk: { grammar: [0, 0], reading: [0, 0], listening: [0, 0], writing: [0, 0], vocab: [0, 0] },
    review: [], used: new Set(),
    stats: { logic: 0, glitch: 0, hands: 0, best: 0, total: 0, cleared: 0, echo: 0 },
    rewind: 1, T: null, rift: null, shop: null, rerollCost: 2, over: false, pools,
    types: [0, 1, 2, 3, 'mix'].filter((k) => all.some((p) => typeKey(p.t) === k)),
    hasUnless: all.some((p) => /^Unless\b/.test(p.if)), hasInv: all.some((p) => IF_INV.test(p.if)),
    add(skill, got, max) { this.sk[skill][0] += got; this.sk[skill][1] += max; },
    miss(where, q, a, why) { if (this.review.length < 40 && !this.review.some((r) => r.q === q)) this.review.push({ where, q, a, why }); },
  };
}

/* ---------- saving: the run is stored after every step, so closing the page never loses it ---------- */
const packCard = (c) => c.pid + (c.kind === 'if' ? '|i' : '|r');
const unpackCard = (s) => { const [pid, k] = String(s).split('|'), p = pairById(pid); return p ? makeCard(p, k === 'i' ? 'if' : 'res') : null; };
function saveRun() {
  if (!R || R.over) return;
  const T = R.T;
  Save.data.run = {
    v: 1, w: R.world.id, m: R.mode, st: R.stage, an: R.ante, c: R.coins, pk: R.perks.map((p) => p.id), lv: R.levels, sk: R.sk, rv: R.review, us: [...R.used], s: R.stats, rw: R.rewind, rr: R.rerollCost,
    shop: R.shop && { p: R.shop.perks.map((x) => [x.p.id, x.sold ? 1 : 0]), l: R.shop.lenses.map((x) => [x.k, x.sold ? 1 : 0]) },
    rift: R.rift,
    T: T && { kind: T.kind, boss: T.boss, target: T.target, score: T.score, hands: T.hands, discards: T.discards, deck: T.deck.map(packCard), hand: T.hand.map(packCard), order: T.order, comma: T.comma, streak: T.streak, shield: T.shieldUsed, peek: T.peek, end: T.end },
  };
  Save.save();
}
function loadRun() {
  const S = Save.data.run;
  try {
    const w = worldById(S.w);
    newRun(w, S.m === 'endless' ? 'endless' : 'world');
    const perk = (id) => PERKS.find((p) => p.id === id);
    Object.assign(R, { stage: S.st, ante: S.an, coins: S.c, perks: S.pk.map(perk).filter(Boolean), levels: Object.assign(R.levels, S.lv), sk: Object.assign(R.sk, S.sk), review: S.rv || [], used: new Set(S.us), stats: Object.assign(R.stats, S.s), rewind: S.rw, rerollCost: S.rr || 2, rift: S.rift || null });
    if (S.shop) R.shop = { perks: S.shop.p.map(([id, sold]) => ({ p: perk(id), sold: !!sold })).filter((x) => x.p), lenses: S.shop.l.map(([k, sold]) => ({ k, sold: !!sold })) };
    if (!R.flow[R.stage]) throw new Error('bad stage');
    if (S.T) {
      const T = S.T;
      R.T = { kind: T.kind, boss: T.boss, target: T.target, score: T.score, hands: T.hands, discards: T.discards, handSize: 8, deck: T.deck.map(unpackCard).filter(Boolean), hand: T.hand.map(unpackCard).filter(Boolean),
        sel: { if: null, res: null }, order: T.order, comma: T.comma, streak: T.streak, shieldUsed: T.shield, revealed: new Set(), peek: T.peek, end: T.end, busy: false, timer: null, tLeft: HAND_SECONDS };
    }
    return true;
  } catch (e) { R = null; Save.data.run = null; Save.save(); return false; }
}
function dropRun() { Save.data.run = null; Save.save(); }
const runLabel = (S) => { const w = worldById(S.w), f = (S.m === 'endless' ? ENDLESS_FLOW : WORLD_FLOW)[S.st]; return `${S.m === 'endless' ? 'Endless Loop · Loop ' + S.an : w ? w.name : '?'} · ${f ? f.name : ''}`; };
function resumeRun() {
  if (!Save.data.run || !loadRun()) { UI.toast('Run lama tidak bisa dibuka lagi. Mulai run baru, ya.', 'warn'); showMap(); return; }
  Rich.world = R.mode === 'endless' ? null : R.world;
  Threads.setPalette(R.world.palette, 1.2);
  UI.show('run'); Music.start('table');
  enterStage(true);
}

/* ---------- starting a run: the briefing ---------- */
function startRun(world, mode = 'world') {
  Rich.world = mode === 'endless' ? null : world;
  const B = BOSSES[world.boss];
  const old = Save.data.run ? `<p class="warn">${ic('warn', 'inl')} Kamu masih punya run tersimpan (${esc(runLabel(Save.data.run))}). Memulai run baru akan menggantinya.</p>` : '';
  const card = mode === 'endless'
    ? UI.modal(`<div class="brief"><div class="br-h" style="--wc:#9bf6ff">${ic('omni')}<div><small>Arcade</small><h2>Endless Loop</h2></div></div>
      <p>One timeline per loop. The target grows every time, and every third loop is a <b>boss</b>. How far can you go?</p>
      <p class="id-note">Satu timeline per loop. Target terus naik, dan setiap loop ke-3 adalah boss. Kartu diambil dari semua world yang sudah terbuka.</p>
      <div class="br-meta"><span>${ic('trophy', 'inl')} Best: Loop ${Save.data.endless.ante || 0} · ${fmt(Save.data.endless.score || 0)} pts</span><span>${ic('timeline', 'inl')} Cards from ${playableWorlds().length} world(s)</span></div>${old}
      <div class="m-go"><button class="btn play big" id="br-go">Start ›</button></div></div>`, { cls: 'wide' })
    : UI.modal(`<div class="brief"><div class="br-h" style="--wc:${world.color}">${ic(world.icon)}<div><small>${esc(TIERS[world.tier].name)}</small><h2>${esc(world.name)}</h2><b>${esc(world.sub)}</b></div></div>
      <div class="br-rule"><small>Rumus</small><code>${esc(world.learn.f)}</code><p class="id-note">${esc(world.learn.id)}</p>
        ${world.learn.ex.map(([en, id]) => `<div class="br-ex">${UI.say(en)} <span>${esc(en)}<small>${esc(id)}</small></span></div>`).join('')}</div>
      ${UI.en(world.intro, world.introId)}
      <div class="br-flow" aria-label="Alur run">${WORLD_FLOW.map((f) => `<span class="k-${f.k}">${ic(f.k === 'tl' ? (f.kind === 'boss' ? B.icon : 'timeline') : f.k === 'rift' ? 'rift' : 'shop')}<small>${esc(f.name.replace(' Timeline', ''))}</small></span>`).join('')}</div>
      <div class="br-boss">${ic(B.icon)}<div><b>Boss: ${esc(B.name)}</b><small>${esc(B.ruleId)}</small></div></div>${old}
      <div class="m-go"><button class="btn play big" id="br-go">Start ›</button></div></div>`, { cls: 'wide' });
  $('#br-go', card).onclick = () => {
    UI.close(); newRun(world, mode);
    Threads.setPalette(world.palette, 1.2);
    UI.show('run'); Music.start('table'); Music.setMood('table');
    nextStage();
  };
}

function nextStage() {
  if (!R || R.over) return;
  R.stage++; R.rift = null; R.shop = null;
  if (R.mode === 'endless' && R.stage >= R.flow.length) { R.stage = 0; R.ante++; }
  if (R.mode === 'world' && R.stage >= R.flow.length) { finishRun(true); return; }
  enterStage(false);
}
function enterStage(resumed) {
  const s = R.flow[R.stage];
  UI.guard(); window.scrollTo(0, 0);
  if (s.k === 'tl') { if (resumed && R.T) openTable(false); else startTimeline(s.kind); } else if (s.k === 'rift') openRift(s.n, resumed); else openShop(resumed);
}

/* ---------- status bar ---------- */
function renderSide() {
  if (!R) return;
  const s = R.flow[R.stage] || {}, T = s.k === 'tl' ? R.T : null, w = R.world;
  const pct = T ? clamp(T.score / T.target * 100, 0, 100) : 0;
  $('#side').innerHTML = `<div class="hud" style="--wc:${R.mode === 'endless' ? '#9bf6ff' : w.color}">
    <div class="hud-top"><span class="hud-ic">${ic(R.mode === 'endless' ? 'omni' : w.icon)}</span>
      <div class="hud-name"><b>${R.mode === 'endless' ? 'Endless Loop ' + R.ante : esc(w.name)}</b><small>${esc(s.name || '')}</small>
        <div class="pips" aria-label="Step ${R.stage + 1} of ${R.flow.length}">${R.flow.map((f, i) => `<i class="${i < R.stage ? 'done' : i === R.stage ? 'now' : ''}${f.kind === 'boss' ? ' boss' : ''}"></i>`).join('')}</div></div>
      <span class="hud-coin" title="Coins">${ic('coin', 'inl')}<b id="sd-coins">${R.coins}</b></span>
      <button class="hbtn tr-btn${Save.data.settings.tr ? ' on' : ''}" id="sd-tr" aria-pressed="${!!Save.data.settings.tr}" aria-label="Terjemahan Indonesia">ID</button>
      <button class="hbtn" id="sd-menu">${ic('menu', 'inl')}<span>Menu</span></button></div>
    ${T ? `<div class="hud-goal"><div class="goal"><i id="sd-bar" style="transform:scaleX(${pct / 100})"></i><span>${ic('target', 'inl')} <b id="sd-score">${fmt(T.score)}</b> / <b id="sd-target">${fmt(T.target)}</b></span></div>
      <div class="cnt blue"><b id="sd-hands">${T.hands}</b><small>hands</small></div><div class="cnt red"><b id="sd-disc">${T.discards}</b><small>discards</small></div></div>` : ''}</div>`;
  $('#sd-menu').onclick = runMenu;
  $('#sd-tr').onclick = () => UI.setTr(!Save.data.settings.tr);
}
function showGoal(from, to) {
  const T = R.T, bar = $('#sd-bar'); if (bar) { bar.style.transform = `scaleX(${clamp(to / T.target, 0, 1)})`; bar.classList.toggle('full', to >= T.target); }
  countUp($('#sd-score'), from, to, Beat.fast ? 0 : 500, false);
}
function setCounter(id, v) { const el = $('#' + id); if (el) { el.textContent = v; UI.bump(el); } }
function runMenu() {
  const s = Save.data.settings, endless = R.mode === 'endless';
  const card = UI.modal(`<div class="menu"><h2>Menu</h2>
    <button class="mi" id="mn-info">${ic('info')}<span><b>Run info</b><small>Level tipe kalimat, perk, dan aturan poin</small></span></button>
    <button class="mi" id="mn-book">${ic('book')}<span><b>Handbook</b><small>Rumus dan contoh conditional</small></span></button>
    <button class="mi" id="mn-snd">${ic(s.sound ? 'sound' : 'mute')}<span><b>Sound: ${s.sound ? 'ON' : 'OFF'}</b><small>Musik, efek, dan suara pembaca</small></span></button>
    <button class="mi" id="mn-set">${ic('gear')}<span><b>Settings</b><small>Relaxed mode, terjemahan, suara</small></span></button>
    <button class="mi" id="mn-map">${ic('map')}<span><b>Save &amp; go to the map</b><small>Run tersimpan, bisa dilanjutkan nanti</small></span></button>
    <button class="mi" id="mn-end">${ic('exit')}<span><b>End this run</b><small>${endless ? 'Simpan rekor dan lihat laporan' : 'Akhiri run dan lihat laporan'}</small></span></button></div>`);
  $('#mn-info', card).onclick = runInfo; $('#mn-book', card).onclick = () => handbook(); $('#mn-set', card).onclick = settings;
  $('#mn-snd', card).onclick = () => { toggleSound(); runMenu(); };
  $('#mn-map', card).onclick = () => { UI.close(); leaveRun(); };
  $('#mn-end', card).onclick = async () => { if (await UI.ask('End this run?', 'Run ini akan berakhir dan tidak bisa dilanjutkan.', 'End run', 'Keep playing')) finishRun(false, true); };
}
function leaveRun() { if (!R) return; stopHandTimer(R.T); Voice.stop(); saveRun(); Beat.skip(); R = null; showMap(); }

/* ---------- perk bar ---------- */
function renderPerks() {
  const bar = $('#perkbar'); if (!bar || !R) return;
  bar.classList.toggle('hidden', !R.perks.length);
  bar.innerHTML = R.perks.map((p) => `<button class="perk r-${p.rar}" data-p="${p.id}" aria-label="${esc(p.name)}: ${esc(p.d)}">${ic(p.icon)}<small>${esc(p.name)}</small></button>`).join('');
  $$('.perk[data-p]', bar).forEach((b) => b.onclick = () => perkInfo(R.perks.find((p) => p.id === b.dataset.p)));
}
function perkInfo(p) {
  if (!p) return;
  const busy = R.T && (R.T.busy || R.T.end), value = Math.floor(p.price / 2);
  const card = UI.modal(`<div class="pk-info"><div class="pk-big r-${p.rar}">${ic(p.icon)}</div><h3>${esc(p.name)}</h3><small class="rar r-${p.rar}">${RARITY[p.rar].name}</small>
    <p>${esc(p.d)}</p><p class="id-note">${esc(p.dId)}</p>
    <button class="btn red" id="pk-sell" ${busy ? 'disabled' : ''}>Sell for $${value}</button></div>`);
  $('#pk-sell', card).onclick = () => {
    if (!R.perks.includes(p)) return;
    R.perks = R.perks.filter((x) => x !== p); R.coins += value;
    Sound.play('coin'); UI.close(); renderPerks(); setCounter('sd-coins', R.coins); saveRun();
    if (R.T && !R.T.busy && $('#hand')) renderHand();
    if (R.flow[R.stage] && R.flow[R.stage].k === 'shop' && R.shop) renderShop();
  };
}
function runInfo() {
  UI.modal(`<div class="ri"><h2>Run info</h2><p class="id-note">Level tipe kalimat naik jika kamu membeli Lens di Shop.</p>
    <div class="ri-list">${R.types.map((k) => { const H = HANDS[k], st = handStats(k, R.levels[k]); return `<div class="ri-row" style="--hc:${H.color}">${ic(H.icon)}<div><b>${H.name}</b> <small>${H.label} · Lv ${R.levels[k]}</small><code>${esc(H.f)}</code></div><span class="ri-cm"><b class="chips">${st.chips}</b>×<b class="mult">${st.mult}</b></span></div>`; }).join('')}</div>
    <div class="ri-extra"><span>Koma benar: <b>+${COMMA_POINTS} poin</b></span><span>Koma salah: <b>poin ½</b></span><span>LOGIC: <b>×${hasPerk('brain') ? 4 : 3} mult</b></span><span>Inversi: <b>+${INV_POINTS} poin</b></span><span>Setiap kata di kartu: <b>+1 poin</b></span></div>
    ${R.perks.length ? `<h3>Your perks</h3>${R.perks.map((p) => `<div class="ri-perk">${ic(p.icon, 'inl')} <b>${esc(p.name)}</b> — ${esc(p.d)}<small>${esc(p.dId)}</small></div>`).join('')}` : ''}</div>`, { cls: 'wide' });
}

/* ---------- end of run: report ---------- */
const SKILL_TIP = {
  grammar: 'Buka Handbook lalu ulangi pasangan tense di Repair Bay.', reading: 'Ingat: Type 2 dan 3 selalu kebalikan dari kenyataan.',
  listening: 'Putar Echo sekali lagi dengan tombol Slow, lalu dengarkan kata kerjanya.', writing: 'Pakai rumus di kotak Target sebelum menulis.', vocab: 'Baca Word Bank dan ketuk kata bergaris saat bermain.',
};
function finishRun(won, quit = false) {
  if (!R || R.over) return;
  stopHandTimer(R.T); Voice.stop(); Beat.skip(); R.over = true; Save.data.run = null;
  const w = R.world;
  let got = 0, max = 0; Object.values(R.sk).forEach(([g, m]) => { got += g; max += m; });
  const acc = max ? got / max : 0;
  let stars = 0, xp, headline, sub;
  if (R.mode === 'world') {
    stars = won ? (acc >= 0.9 ? 3 : acc >= 0.7 ? 2 : 1) : 0;
    if (won) {
      Save.data.cleared[w.id] = 1; award('world');
      if (R.stats.glitch === 0) award('clean');
      if (w.id === 'omni') award('omni');
    }
    Save.data.stars[w.id] = Math.max(Save.data.stars[w.id] || 0, stars);
    Save.data.best[w.id] = Math.max(Save.data.best[w.id] || 0, Math.round(R.stats.total));
    if (Object.values(Save.data.stars).filter((s) => s >= 3).length >= 3) award('three');
    xp = (won ? 40 : 10) + R.stats.cleared * 10 + R.stats.logic * 5 + Math.round(got * 2);
    headline = won ? 'WORLD SECURED' : quit ? 'RUN ENDED' : 'REALITY COLLAPSED';
    sub = won ? `You beat ${BOSSES[w.boss].name} and saved ${w.name}!` : quit ? `You left ${w.name}. Come back any time!` : `${w.name} slipped away… but every glitch teaches something.`;
  } else {
    const E = Save.data.endless, best = R.stats.cleared > 0 && (R.ante > (E.ante || 0) || (R.ante === E.ante && R.stats.total > (E.score || 0)));
    if (best) { E.ante = R.ante; E.score = Math.round(R.stats.total); }
    if (R.ante >= 5) award('ante5');
    xp = 10 + R.stats.cleared * 12 + R.stats.logic * 4 + Math.round(got * 2);
    headline = `LOOP ${R.ante}`; sub = best ? 'New Endless record!' : `Best: Loop ${E.ante} · ${fmt(E.score)} pts`;
  }
  Save.data.runs++; Save.save(); addXP(xp);
  const good = won || R.mode === 'endless';
  Threads.setPalette(won ? ['#05230f', '#1b8a4a', '#f5d547'] : ['#1a0408', '#6e0f1f', '#ff4d5e'], 0.6);
  Music.setMood('menu'); Sound.play(won ? 'fanfare' : 'sad');
  if (won) { UI.confetti(90); for (let i = 1; i <= stars; i++) setTimeout(() => Sound.play('good'), 500 + i * 350); }
  const next = won && R.mode === 'world' ? WORLDS.find((x) => x.tier >= w.tier && x !== w && !Save.data.cleared[x.id] && tierOpen(x.tier)) : null;
  const skills = Object.entries(R.sk).filter(([, v]) => v[1] > 0).map(([k, [g, m]]) => ({ k, p: Math.round((g / m) * 100) }));
  const weak = skills.slice().sort((a, b) => a.p - b.p)[0];
  const due = Mist.list().length;
  $('#screen-report').innerHTML = `<div class="report pop-in">
    <div class="rp-ic">${ic(R.mode === 'endless' ? 'omni' : won ? w.icon : 'glitch')}</div>
    <h1 class="rp-h ${good ? 'win' : 'lose'}">${headline}</h1>
    <p class="rp-sub">${esc(sub)}</p>
    ${R.mode === 'world' && won ? `<div class="rp-stars" role="img" aria-label="${stars} dari 3 bintang">${[1, 2, 3].map((i) => `<i class="${i <= stars ? 'on' : ''}" style="animation-delay:${0.4 + i * 0.35}s">${ic('star')}</i>`).join('')}</div>
      <p class="small">${stars === 3 ? 'Sempurna! Akurasimu 90% ke atas.' : `Akurasi ${Math.round(acc * 100)}%. Untuk bintang ${stars + 1}, capai ${stars === 2 ? 90 : 70}%.`}</p>` : ''}
    <div class="row-btns center">
      ${next ? `<button class="btn play" id="rp-next">${ic(next.icon, 'inl')} Next: ${esc(next.name)} ›</button>` : ''}
      <button class="btn ${next ? 'ghost' : 'play'}" id="rp-again">${won ? 'Play again' : 'Try again'}</button>
      ${due ? `<button class="btn gold" id="rp-fix">${ic('repair', 'inl')} Practice my mistakes <small>${due}</small></button>` : ''}
      <button class="btn ghost" id="rp-map">${ic('map', 'inl')} Map</button></div>
    <div class="rp-stats">
      <div><small>Total score</small><b>${fmt(R.stats.total)}</b></div><div><small>Best hand</small><b>${fmt(R.stats.best)}</b></div>
      <div><small>LOGIC pairs</small><b>${R.stats.logic}</b></div><div><small>Glitches</small><b>${R.stats.glitch}</b></div>
      <div><small>Accuracy</small><b>${Math.round(acc * 100)}%</b></div><div><small>XP</small><b>+${xp}</b></div></div>
    <h3>Skills</h3><div class="rp-skills">${skills.map(({ k, p }) => `<div class="sk">${ic(SKILLS[k].icon)}<span><b>${SKILLS[k].name}</b><small>${SKILLS[k].id}</small></span><div class="bar"><i style="width:${p}%"></i></div><b>${p}%</b></div>`).join('') || '<p class="small">No skill data yet.</p>'}</div>
    ${weak && weak.p < 90 ? `<div class="rp-tip">${ic('bulb')}<p><b>Fokus berikutnya: ${SKILLS[weak.k].name}.</b> ${SKILL_TIP[weak.k]}</p></div>` : ''}
    <h3>Mistakes to review <small>${R.review.length}</small></h3>
    ${R.review.length ? `<div class="rp-review">${R.review.map((r) => `<div class="rv"><small>${esc(r.where)}</small><div class="rv-q">${esc(r.q)}</div>${r.a ? `<div class="rv-a">${ic('check', 'inl')} ${esc(r.a)}</div>` : ''}${r.why ? `<div class="rv-why">${r.why}</div>` : ''}</div>`).join('')}</div>` : '<p class="small">No mistakes. Flawless timeline!</p>'}</div>`;
  UI.show('report'); UI.guard(500);
  const runW = R.world, runMode = R.mode;
  $('#rp-again').onclick = () => startRun(runW, runMode);
  if (next) $('#rp-next').onclick = () => startRun(next, 'world');
  if (due) $('#rp-fix').onclick = () => { R = null; openRepair(); };
  $('#rp-map').onclick = () => { R = null; showMap(); };
}
