'use strict';
/* ============================================================
   MAIN: title, profile, tournament bracket, side draw, match
         flow, handbook, word bank, badges, lightning round
   ============================================================ */
const tierOpen = (t) => t === 1 || Save.data.unlockAll || MOTIONS.some((m) => m.tier === t - 1 && (Save.data.won[m.id + '-pro'] || Save.data.won[m.id + '-con']));

/* ---------- title ---------- */
function showTitle() {
  Music.stop();
  $('#screen-title').innerHTML = `<div class="title-bg"><div class="beam b1"></div><div class="beam b2"></div><div class="beam b3"></div>${crowdSvg()}</div>
    <div class="title-box pop-in">
      <div class="t-badge">SMA · English · Analytical Exposition</div>
      <h1><span class="t-pro">DEBATE</span> <span class="t-con">ARENA</span></h1>
      <div class="t-vs"><span class="pro">👍 PRO</span><b>VS</b><span class="con">CONTRA 👎</span></div>
      <p class="t-sub">Pick a side. Hunt for evidence. Build your case. Out-argue your rival in front of the judges.</p>
      <div class="t-steps">${FLOW.map((f) => `<span>${f.icon}<small>${f.name}</small></span>`).join('<i>›</i>')}</div>
      <button class="btn primary big" id="t-go">${Save.data.name ? 'Continue as ' + esc(Save.data.name.split(' ')[0]) : 'Enter the arena'} ›</button>
      ${Save.data.name ? '<button class="btn ghost" id="t-new">New debater</button>' : ''}
      <div class="t-foot">🎧 Sound on · Thesis · Arguments · Reiteration · Persuasive language · Reading · Writing · Critical thinking</div>
    </div>`;
  UI.show('title');
  $('#t-go').onclick = () => { Sound.init(); Music.start('calm'); if (Save.data.name) showBracket(); else profile(); };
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

/* ---------- profile ---------- */
function profile(fresh = false) {
  let look = fresh ? 0 : Save.data.look || 0;
  const card = UI.modal(`<div class="prof"><h2>🪪 Debater registration</h2>
    <p class="tr" style="display:block">Ketik namamu dan pilih penampilan untuk podium debat.</p>
    <label>Full name <input id="pf-name" maxlength="28" value="${fresh ? '' : esc(Save.data.name)}" placeholder="e.g. Dewi Anggraini"></label>
    <div class="looks">${LOOKS.map((l, i) => `<button class="look${i === look ? ' on' : ''}" data-i="${i}">${avatar(l, { bg: '#eef1f8' })}</button>`).join('')}</div>
    ${fresh && Save.data.name ? '<p class="warn">⚠️ A new debater resets your progress.</p>' : ''}
    <button class="btn primary big" id="pf-go">Register ›</button></div>`, { close: !!Save.data.name });
  $$('.look', card).forEach((b) => b.onclick = () => { look = +b.dataset.i; $$('.look', card).forEach((x) => x.classList.toggle('on', x === b)); });
  const inp = $('#pf-name', card); inp.focus();
  const go = () => {
    const nm = inp.value.trim().replace(/\s+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
    if (nm.length < 2) { inp.classList.add('shake'); setTimeout(() => inp.classList.remove('shake'), 500); return; }
    if (fresh) Save.data = freshData(Save.data.settings);
    Save.data.name = nm; Save.data.look = look; Save.save();
    UI.close(); Music.start('calm'); showBracket();
  };
  $('#pf-go', card).onclick = go;
  inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
}

/* ---------- tournament bracket ---------- */
function showBracket() {
  G = null; Rich.motion = null; Music.setMood('calm');
  const rk = rankOf(Save.data.xp);
  const prog = rk.next ? Math.round((Save.data.xp - rk.from) / (rk.next - rk.from) * 100) : 100;
  const wins = Object.keys(Save.data.won).length;
  $('#screen-board').innerHTML = `<div class="b-hero">
    <header class="b-top">
      <div class="me"><div class="me-av">${avatar(myLook(), { bg: '#e9ecf5' })}</div>
        <div><b>${esc(Save.data.name)}</b><span>${rk.icon} ${rk.name} · ${Save.data.xp} XP</span><div class="bar"><i style="width:${prog}%"></i></div></div></div>
      <div class="b-stats"><span>🏆 ${wins}/${MOTIONS.length * 2} wins</span><span>📚 ${Object.keys(Save.data.words).length} words</span><span>🏅 ${Object.keys(Save.data.badges).length}/${Object.keys(BADGES).length}</span></div>
      <div class="b-tools">
        <button class="hbtn" id="b-hb" title="Handbook">📖 <span>Handbook</span></button>
        <button class="hbtn" id="b-wb" title="Word Bank">📚 <span>Words</span></button>
        <button class="hbtn" id="b-bd" title="Badges">🏅</button>
        <button class="hbtn tr-btn" id="b-tr" title="Indonesian translation">ID</button>
        <button class="hbtn" id="b-set" title="Settings">⚙️</button>
      </div>
    </header>
      <div class="b-head"><h1>🏟️ Tournament Bracket</h1><p>Choose a motion, pick a side, and argue your case. Every debate has 6 rounds: ${FLOW.map((f) => f.icon + ' ' + f.name).join(' › ')}</p>
        <p class="tr" style="display:block">Pilih mosi, tentukan pihak (PRO/CONTRA), lalu menangkan debat. Menangkan satu mosi untuk membuka babak berikutnya.</p></div></div>
    <div class="b-wrap">
      ${[1, 2, 3].map((t) => {
        const open = tierOpen(t);
        return `<section class="tier t${t} ${open ? '' : 'locked'}"><h3><span>Stage ${t}</span> ${TIERS[t].name} <small>${open ? TIERS[t].sub : '🔒 ' + TIERS[t].lock}</small></h3>
        <div class="motions">${MOTIONS.filter((m) => m.tier === t).map((m) => {
          const st = Save.data.stars[m.id] || 0, wp = Save.data.won[m.id + '-pro'], wc = Save.data.won[m.id + '-con'];
          return `<button class="mo" data-id="${m.id}" style="--mc:${m.color}" ${open ? '' : 'disabled'}>
            <div class="mo-ic">${m.icon}</div>
            <div class="mo-b"><small>${esc(m.title)}</small><b>“${esc(m.motion)}”</b>
              <div class="mo-vs">${esc(m.rivals.pro.school)} <i>vs</i> ${esc(m.rivals.con.school)}</div>
              <div class="mo-won"><span class="${wp ? 'on' : ''}">👍 PRO ${wp ? '✓' : ''}</span><span class="${wc ? 'on' : ''}">👎 CONTRA ${wc ? '✓' : ''}</span></div></div>
            <div class="mo-stars">${[1, 2, 3].map((i) => `<i class="${i <= st ? 'on' : ''}">★</i>`).join('')}${Save.data.best[m.id] != null ? `<small>best ${Save.data.best[m.id]}%</small>` : ''}</div>
            ${open ? '' : '<div class="mo-lock">🔒</div>'}</button>`;
        }).join('')}</div></section>`;
      }).join('')}
      <section class="extras">
        <button class="extra" id="x-rush"><span>⚡</span><div><b>Lightning Round</b><small>Thesis, Argument or Reiteration? · 60 s · best ${Save.data.rushBest || 0}</small></div></button>
        <button class="extra" id="x-hb"><span>📖</span><div><b>Debate Handbook</b><small>Structure, language features, evidence & fallacies (Bahasa Indonesia)</small></div></button>
      </section>
      <label class="teacher"><input type="checkbox" id="x-unlock" ${Save.data.unlockAll ? 'checked' : ''}> 👩‍🏫 Teacher mode: unlock all motions</label>
      <p class="small center">ℹ️ All schools, people, institutions and statistics in this game are fictional, created for practice.</p>
    </div>`;
  UI.show('board');
  $$('.mo').forEach((b) => b.onclick = () => chooseSide(MOTIONS.find((m) => m.id === b.dataset.id)));
  $('#b-hb').onclick = $('#x-hb').onclick = () => handbook();
  $('#b-wb').onclick = wordBank;
  $('#b-bd').onclick = badges;
  $('#b-set').onclick = settings;
  $('#b-tr').onclick = () => UI.setTr(!Save.data.settings.tr);
  $('#x-rush').onclick = lightning;
  $('#x-unlock').onchange = (e) => { Save.data.unlockAll = e.target.checked; Save.save(); showBracket(); };
  UI.setTr(Save.data.settings.tr);
}

/* ---------- side draw ---------- */
function chooseSide(m) {
  Rich.motion = m;
  const card = UI.modal(`<div class="intro" style="--mc:${m.color}">
    <div class="in-h"><div class="in-ic">${m.icon}</div><div><small>${esc(TIERS[m.tier].name)} · ${esc(m.title)}</small><h2>“${esc(m.motion)}”</h2><div class="tr" style="display:block">${esc(m.motionId)}</div></div></div>
    <p>${Rich.html(m.context)}</p><div class="tr">${esc(m.contextId)}</div>
    <div class="sides">
      <button class="side-btn pro" data-s="pro"><span>👍</span><b>PRO</b><small>I agree with the motion</small><em>vs ${esc(m.rivals.con.name)}, ${esc(m.rivals.con.school)}</em></button>
      <button class="side-btn con" data-s="con"><span>👎</span><b>CONTRA</b><small>I disagree with the motion</small><em>vs ${esc(m.rivals.pro.name)}, ${esc(m.rivals.pro.school)}</em></button>
    </div>
    <div class="center"><button class="btn ghost coin-btn" id="coin">🪙 Toss a coin like a real tournament <b>+20 XP</b></button></div>
    <div class="coin-stage"></div>
    <p class="tr" style="display:block">Di turnamen sungguhan, posisi sering diundi. Debater hebat bisa membela kedua sisi!</p></div>`, { cls: 'wide' });
  $$('.side-btn', card).forEach((b) => b.onclick = () => { UI.close(); startMatch(m, b.dataset.s, false); });
  $('#coin', card).onclick = async () => {
    $$('.side-btn, #coin', card).forEach((b) => b.disabled = true);
    const s = Math.random() < 0.5 ? 'pro' : 'con';
    $('.coin-stage', card).innerHTML = `<div class="coin spin-${s}"><div class="cf pro">👍<b>PRO</b></div><div class="cf con">👎<b>CONTRA</b></div></div>`;
    Sound.play('flip');
    await wait(1900);
    Sound.play('gavel');
    $('.coin-stage', card).insertAdjacentHTML('beforeend', `<div class="coin-res pop-in">You will argue <b style="color:${SIDE[s].color}">${SIDE[s].name}</b>!</div>`);
    await wait(1300);
    UI.close(); startMatch(m, s, true);
  };
}

/* ---------- a match ---------- */
function startMatch(m, side, coin) {
  Rich.motion = m;
  G = {
    m, side, coin, i: 0, review: [], timers: [], own: {}, args: [], clips: [],
    sk: { reading: [0, 0], writing: [0, 0], critical: [0, 0], persuasive: [0, 0] },
    add(skill, got, max) { this.sk[skill][0] += got; this.sk[skill][1] += max; updateHud(); },
    miss(where, q, a, why) { if (!this.review.some((r) => r.where === where && r.q === Rich.plain(q))) this.review.push({ where, q: Rich.plain(q), a: Rich.plain(a), why: Rich.plain(why || '') }); },
  };
  $('#screen-play').style.setProperty('--mc', m.color);
  $('#hud-mo').innerHTML = `<span class="hj-ic">${m.icon}</span><div><b>${esc(m.title)}</b><small style="color:${SIDE[side].color}">${SIDE[side].icon} ${SIDE[side].name}</small></div>`;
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
  $('#hud-track').innerHTML = FLOW.map((f, i) => `<div class="pip ${i < G.i ? 'done' : i === G.i ? 'now' : ''}"><span>${i < G.i ? '✓' : f.icon}</span><small>${f.name}</small></div>`).join('<i class="pip-line"></i>');
  $('#hud-score').textContent = runPct() + '%';
}
function runStage() {
  const f = FLOW[G.i];
  updateHud();
  Music.setMood(f.id === 'arena' ? 'tense' : 'calm');
  UI.banner(`Round ${G.i + 1} of ${FLOW.length}`, f.title, f.skills, SIDE[G.side].color);
  const root = $('#stage');
  root.innerHTML = ''; root.className = 'stage-' + f.id;
  window.scrollTo(0, 0);
  const myG = G;
  STAGE[f.id].run(root, () => {
    if (!G || G !== myG) return;
    Voice.stop(); G.timers.forEach(clearInterval); G.timers = [];
    G.i++;
    if (G.i < FLOW.length) runStage(); else showBracket();
  });
}
function leaveRun() {
  UI.modal(`<div class="center"><h3>Leave this debate?</h3><p>Your progress in this match will be lost.</p>
    <div class="row-btns center"><button class="btn ghost" id="lv-no">Stay</button><button class="btn primary" id="lv-yes">Leave</button></div></div>`);
  $('#lv-no').onclick = () => UI.close();
  $('#lv-yes').onclick = () => { UI.close(); if (G) G.timers.forEach(clearInterval); Voice.stop(); G = null; Music.setMood('calm'); showBracket(); };
}

/* ---------- extras ---------- */
function handbook(open) {
  const card = UI.modal(`<div class="hb"><h2>📖 Debate Handbook</h2>
    <div class="hb-tabs">${HANDBOOK.map((h, i) => `<button class="chip${(open ? h.id === open : i === 0) ? ' on' : ''}" data-i="${i}">${h.icon} ${esc(h.title)}</button>`).join('')}</div>
    <div class="hb-body" id="hb-body"></div></div>`, { cls: 'wide' });
  const show = (i) => { $('#hb-body', card).innerHTML = `<h3>${HANDBOOK[i].icon} ${esc(HANDBOOK[i].title)}</h3>${HANDBOOK[i].html}`; $$('.hb-tabs .chip', card).forEach((c) => c.classList.toggle('on', +c.dataset.i === i)); };
  $$('.hb-tabs .chip', card).forEach((c) => c.onclick = () => show(+c.dataset.i));
  show(Math.max(0, HANDBOOK.findIndex((h) => h.id === open)));
}
function wordBank() {
  const keys = Object.keys(Save.data.words).sort();
  UI.modal(`<div class="wb"><h2>📚 Word Bank <small>${keys.length} collected</small></h2>
    <p class="tr" style="display:block">Ketuk kata bergaris di dalam game untuk mengumpulkannya.</p>
    ${keys.length ? `<div class="wb-list">${keys.map((k) => { const v = Rich.vocabFor(k); return v ? `<div class="wb-it"><b>${esc(k)}</b> ${UI.say(k)}<span>${esc(v.d)}</span><em>🇮🇩 ${esc(v.id)}</em></div>` : ''; }).join('')}</div>` : '<p class="center">No words yet. Tap the <span class="vw">underlined words</span> while you play!</p>'}
    <h3>Glossary of key terms</h3><div class="wb-list">${Object.entries(GLOSSARY).slice(0, 8).map(([k, v]) => `<div class="wb-it"><b>${Rich.html('[[' + k + ']]')}</b><span>${esc(v.d)}</span></div>`).join('')}</div></div>`, { cls: 'wide' });
}
function badges() {
  UI.modal(`<div class="bd"><h2>🏅 Badges</h2><div class="bd-grid">${Object.entries(BADGES).map(([id, b]) => `<div class="bd-it ${Save.data.badges[id] ? 'on' : ''}"><span>${b.icon}</span><b>${esc(b.name)}</b><small>${esc(b.d)}</small></div>`).join('')}</div>
    <h3>Debater ranks</h3><div class="ladder">${RANKS.map((r) => `<span class="${Save.data.xp >= r[0] ? 'on' : ''}">${r[2]} ${r[1]}<small>${r[0]} XP</small></span>`).join('')}</div></div>`, { cls: 'wide' });
}
function settings() {
  const s = Save.data.settings;
  const card = UI.modal(`<div class="set"><h2>⚙️ Settings</h2>
    ${[['sound', '🔊 Sound effects'], ['music', '🎵 Music'], ['voice', '🗣️ Voices (text-to-speech)'], ['tr', '🇮🇩 Indonesian translations'], ['relaxed', '🐢 Relaxed mode: no timer in the Arena']].map(([k, l]) => `<label class="sw"><input type="checkbox" data-k="${k}" ${s[k] ? 'checked' : ''}> ${l}</label>`).join('')}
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
  const NAMES = { t: 'Thesis', a: 'Argument', r: 'Reiteration' };
  const card = UI.modal(`<div class="rush"><h2>⚡ Lightning Round</h2>
    <div class="rs-top"><span>⏱ <b id="rs-t">60</b>s</span><span>Score <b id="rs-s">0</b></span><span>🔥 <b id="rs-k">0</b></span></div>
    <div class="rs-card" id="rs-c"></div>
    <div class="rs-btns"><button class="btn rs-t" data-a="t">💡 Thesis <small>1</small></button><button class="btn rs-a" data-a="a">🧱 Argument <small>2</small></button><button class="btn rs-r" data-a="r">🔁 Reiteration <small>3</small></button></div>
    <p class="tr" style="display:block">Kalimat ini bagian mana dari analytical exposition? Thesis (posisi + preview alasan), Argument (satu alasan), atau Reiteration (penegasan ulang di akhir)?</p></div>`, { onClose: () => { clearInterval(t); document.removeEventListener('keydown', kd); } });
  const show = () => { if (k >= deck.length) { deck = lightningDeck(); k = 0; } $('#rs-c', card).innerHTML = `<div class="pop-in">“${esc(deck[k][0])}”</div>`; };
  const answer = (a) => {
    if (lock || left <= 0) return;
    const ok = deck[k][1] === a;
    if (ok) { score++; streak++; Sound.play('good'); } else { streak = 0; Sound.play('bad'); }
    $('#rs-s', card).textContent = score; $('#rs-k', card).textContent = streak;
    const c = $('#rs-c', card); c.classList.add(ok ? 'ok' : 'no');
    if (!ok) c.insertAdjacentHTML('beforeend', `<small class="rs-ans">It is a <b>${NAMES[deck[k][1]]}</b></small>`);
    lock = true; setTimeout(() => { c.classList.remove('ok', 'no'); lock = false; k++; show(); }, ok ? 250 : 1100);
  };
  const kd = (e) => { const a = { 1: 't', 2: 'a', 3: 'r' }[e.key]; if (a) answer(a); };
  document.addEventListener('keydown', kd);
  $$('.rs-btns .btn', card).forEach((b) => b.onclick = () => answer(b.dataset.a));
  const t = setInterval(() => {
    left--; $('#rs-t', card).textContent = left; if (left <= 10 && left > 0) Sound.play('tick');
    if (left <= 0) {
      clearInterval(t); document.removeEventListener('keydown', kd);
      const best = score > (Save.data.rushBest || 0);
      if (best) Save.data.rushBest = score; Save.save();
      if (score >= 20) award('rush');
      addXP(score * 2);
      $('#rs-c', card).innerHTML = `<div class="pop-in"><b>${score}</b> correct!${best ? ' 🏆 New best!' : ''}<br><small>+${score * 2} XP</small></div>`;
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
  UI.setTr(Save.data.settings.tr);
  $('#hud-exit').onclick = leaveRun;
  $('#hud-book').onclick = () => handbook(G ? FLOW[G.i].hb : null);
  $('#hud-tr').onclick = () => UI.setTr(!Save.data.settings.tr);
  $('#hud-sound').onclick = () => { Save.data.settings.sound = !Save.data.settings.sound; Save.save(); syncSound(); if (!Save.data.settings.sound) { Music.stop(); Voice.stop(); } else if (Save.data.settings.music) Music.start(); };
  syncSound();
  showTitle();
});
