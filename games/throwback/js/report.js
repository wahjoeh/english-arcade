'use strict';
/* ============================================================
   REPORT — "memory restored": stars, XP, what to improve, one-tap
   next step, the full recount with labelled structure, mistakes
   ============================================================ */
function recountParts() {
  const m = G.m, own = G.own;
  return {
    ori: own && own.kind === 'ori' ? own.text : Rich.plain(m.ori.t), oriOwn: !!(own && own.kind === 'ori'),
    events: m.events.map((e) => Rich.plain(e.t)),
    reo: own && own.kind === 'reo' ? own.text : Rich.plain(m.reo.t), reoOwn: !!(own && own.kind === 'reo'),
  };
}
function recountPlain() {
  const p = recountParts();
  return [G.m.title.toUpperCase(), '', p.ori, '', ...p.events, '', p.reo, '', `— @${Save.data.handle} ${G.m.hashtag}`].join('\n');
}
/* what to play after this memory: the next new one, else the one with the fewest stars */
function nextMemory(cur) {
  const open = MEMORIES.filter((m) => tierOpen(m.tier) && m !== cur), st = (m) => Save.data.stars[m.id] || 0;
  return open.find((m) => !st(m)) || open.filter((m) => st(m) < 3).sort((a, b) => st(a) - st(b))[0] || null;
}

function showReport(root) {
  const run = G, m = run.m;
  const pct = (k) => (run.sk[k][1] ? clamp(Math.round((run.sk[k][0] / run.sk[k][1]) * 100), 0, 100) : null);
  const total = runPct();
  const stars = total >= 90 ? 3 : total >= 75 ? 2 : total >= PASS ? 1 : 0;
  const firstClear = stars > 0 && !Save.data.stars[m.id];
  const openBefore = [1, 2, 3].filter(tierOpen);
  let timeBonus = 0;
  if (run.timer) {
    clearInterval(run.timer.iv);
    if (run.timer.left > 0) { timeBonus = Math.round(run.timer.left / 2); award('speed'); }
  }
  Save.data.run = null;
  Save.data.plays = (Save.data.plays || 0) + 1;
  Save.data.stars[m.id] = Math.max(Save.data.stars[m.id] || 0, stars);
  Save.data.best[m.id] = Math.max(Save.data.best[m.id] || 0, total);
  Save.save();
  const xp = Math.round(total * 1.5) + (firstClear ? 30 : 0) + timeBonus;
  addXP(xp);
  award('first');
  if (stars === 3) award('triple');
  if (Save.data.stars.krakatoa && Save.data.stars.sumpah) award('history');
  if (m.id === 'cat' && stars) award('cat');
  if (MEMORIES.every((x) => Save.data.stars[x.id])) award('legend');
  const opened = [1, 2, 3].filter((t) => tierOpen(t) && !openBefore.includes(t))[0];
  const p = recountParts();
  const tips = {
    reading: 'Baca ulang time connector dan bagian teks: Orientation (who/where/when) → Events → Reorientation.',
    grammar: 'Latih V2 di Endless Beat dan cek tabel irregular verbs di Handbook. Ingat: was/were + V-ing untuk past continuous.',
    listening: 'Putar voice note sekali lagi dengan kecepatan 0.8× dan catat angka, nama, dan waktu.',
    writing: 'Pakai checklist: simple past, I/we, perasaan/komentar (reorientation) atau who-where-when (orientation), kapital & titik.',
    vocab: 'Ketuk kata bergaris untuk mengumpulkan kosakata di Word Bank, dan hafalkan fungsi tiap connector.',
  };
  const weakest = Object.keys(SKILLS).filter((k) => run.sk[k][1]).sort((a, b) => pct(a) - pct(b))[0];
  const need = stars === 0 ? PASS : stars === 1 ? 75 : stars === 2 ? 90 : 0;
  const nm = nextMemory(m), drill = Drill.count;
  root.className = 'stage-report';
  root.innerHTML = `<div class="rep">
    <div class="rep-head card pop-in ${stars ? 'won' : 'lost'}">
      <div class="rep-stack">${[1, m.events.length - 1, 2].map((k, i) => polaroid(m.events[k], m, k, { cap: false, cls: 'r' + i })).join('')}</div>
      <h2>${stars ? 'Memory restored!' : 'Still a bit glitchy…'}</h2>
      ${starsHtml(stars, 'big pops')}
      <div class="rep-t">${esc(m.title)} <span class="kind">${icon(KINDS[m.kind].icon)} ${KINDS[m.kind].name}</span></div>
      <div class="rep-score"><div class="ring" style="--p:${total}"><b>${total}%</b></div>
        <div><div class="rep-xp">+${xp} XP${firstClear ? ' <small>first clear +30</small>' : ''}${timeBonus ? ` <small>speed bonus +${timeBonus}</small>` : ''}</div>
          <div class="small">${icon('heart')} ${fmtNum(run.likes || 0)} likes · ${icon('fire')} best streak ${run.bestStreak}${run.beat ? ` · ${icon('beat')} beat ${run.beat.grade}` : ''}</div>
          ${need ? `<div class="small">${stars ? `Raih ${need}% untuk ${stars + 1} bintang.` : `Raih ${PASS}% untuk memulihkan memori ini.`}</div>` : '<div class="small">Tiga bintang. Sempurna!</div>'}</div></div>
      ${opened ? `<div class="rep-open">${icon('lock')} Tier ${opened} terbuka: <b>${esc(TIERS[opened].name)}</b></div>` : ''}
      <div class="row-btns center rep-go">${nm && stars ? `<button class="btn primary big" id="rp-next">Next: ${esc(nm.title)} ${icon('next')}</button>` : `<button class="btn primary big" id="rp-again2">${icon('replay')} Try again</button>`}
        ${drill ? `<button class="btn ghost" id="rp-drill">${icon('target')} Fix ${drill} mistake${drill > 1 ? 's' : ''}</button>` : ''}<button class="btn ghost" id="rp-feed">Feed</button></div>
    </div>
    <div class="card rep-skills"><h3>Your skills</h3>${Object.entries(SKILLS).map(([k, s]) => { const v = pct(k); return v == null ? '' : `<div class="sk"><span>${icon(s.icon)} ${s.name}<small class="tr">${s.id}</small></span><div class="bar"><i style="width:${v}%"></i></div><b>${v}%</b></div>`; }).join('')}
      ${weakest && pct(weakest) < 100 ? `<div class="tip">${icon('bulb')}<div><b>To improve · ${SKILLS[weakest].name}:</b> ${esc(tips[weakest])}</div></div>` : ''}</div>
    ${run.review.length ? `<div class="card rep-miss"><h3>${icon('replay')} Review your mistakes (${run.review.length})</h3>${run.review.map((r) => `<div class="mi"><small>${esc(r.where)}</small><div>${esc(r.q)}</div><div class="mi-a">${icon('check')} ${esc(r.a)}</div>${r.why ? `<div class="mi-w">${esc(r.why)}</div>` : ''}</div>`).join('')}</div>` : `<div class="card center">${icon('target')} No mistakes. Flawless restore!</div>`}
    <div class="card rep-text"><h3>${icon('news')} Your recount</h3>
      <h4>${esc(m.title)}</h4>
      <p><span class="tag tag-o">Orientation</span>${p.oriOwn ? ' <small class="own">your caption</small>' : ''} ${hiText(p.ori)}</p>
      ${p.events.map((t, i) => `<p><span class="tag tag-e">Event ${i + 1}</span> ${hiText(t)}</p>`).join('')}
      <p><span class="tag tag-r">Reorientation</span>${p.reoOwn ? ' <small class="own">your caption</small>' : ''} ${hiText(p.reo)}</p>
      <div class="lx-legend">${hlLegend()}</div>
      <div class="row-btns"><button class="btn ghost sm" id="rp-copy">${icon('copy')} Copy text</button><button class="btn ghost sm" id="rp-say">${icon('sound')} Listen</button></div></div>
    <div class="row-btns center rep-end"><button class="btn ghost" id="rp-again">${icon('replay')} Replay</button><button class="btn ghost" id="rp-feed2">Back to my feed</button></div>
  </div>`;
  $('#screen-play').scrollTop = 0;
  if (stars) { Sound.play('fanfare'); UI.confetti(); for (let i = 0; i < stars; i++) setTimeout(() => { if (G === run) Sound.play('hit', 72 + i * 4); }, 500 + i * 320); } else Sound.play('sad');
  $('#rp-copy', root).onclick = () => {
    const txt = recountPlain();
    if (navigator.clipboard) navigator.clipboard.writeText(txt).then(() => UI.toast('Copied to clipboard.'), () => UI.toast('Tidak bisa menyalin di browser ini.')); else UI.toast('Tidak bisa menyalin di browser ini.');
  };
  let reading = 0;
  $('#rp-say', root).onclick = (e) => {
    const b = e.currentTarget, lines = [p.ori, ...p.events, p.reo], idle = () => { if (b.isConnected) b.innerHTML = `${icon('sound')} Listen`; };
    if (reading) { reading = 0; Voice.stop(); idle(); return; }
    if (!Voice.ok) { UI.toast('Voices are off. Nyalakan di Settings.'); return; }
    // line by line, so every line can use its own ready-made clip
    const my = reading = Date.now(); b.innerHTML = `${icon('pause')} Stop`;
    const step = (i) => { if (reading !== my || G !== run) return; if (i >= lines.length) { reading = 0; idle(); return; } Voice.say(lines[i], { gender: 'f', rate: 0.92, onend: () => setTimeout(() => step(i + 1), 220) }); };
    step(0);
  };
  const go = (f) => () => { reading = 0; Voice.stop(); endRun(); f(); };
  $$('#rp-again, #rp-again2', root).forEach((b) => { b.onclick = go(() => startMemory(m)); });
  $$('#rp-feed, #rp-feed2', root).forEach((b) => { b.onclick = go(showFeed); });
  const nx = $('#rp-next', root); if (nx) nx.onclick = go(() => { showFeed(); memoryIntro(nm); });
  const dr = $('#rp-drill', root); if (dr) dr.onclick = go(showDrill);
}
