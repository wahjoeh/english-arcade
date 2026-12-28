'use strict';
/* ============================================================
   TABLE: a Timeline — pick an IF and a RESULT card, set order and
   comma, play. The result is worked out and saved first (score.js),
   then shown step by step; a tap skips the animation.
   ============================================================ */
const HAND_SECONDS = 30;
const pairSentence = (p) => joinClauses(p.if, p.res, true, false);
function pickEndlessBoss() {
  const c = ['blind', 'rush', 'mirror', 'shuffler', 'paradox'];
  if (R.types.includes(3)) c.push('tide');
  if (R.hasInv) c.push('formal');
  return pick(c);
}

/* pauses of the running animation; a tap ends them all */
const Beat = {
  fast: false, wake: null,
  wait(ms) { if (this.fast) return Promise.resolve(); return new Promise((r) => { const t = setTimeout(done, reduceMotion() ? Math.min(ms, 150) : ms); const self = this; function done() { clearTimeout(t); if (self.wake === done) self.wake = null; r(); } this.wake = done; }); },
  skip() { this.fast = true; if (this.wake) this.wake(); },
};

/* ---------- start ---------- */
function startTimeline(kind) {
  const w = R.world;
  const boss = kind === 'boss' ? w.boss : (kind === 'ante' && R.ante % 3 === 0 ? pickEndlessBoss() : null);
  const T = R.T = {
    kind, boss, target: targetFor(R.mode, kind, w.tier, R.ante, boss), score: 0, hands: 4 + (hasPerk('hand') ? 1 : 0),
    discards: (boss === 'shuffler' ? 0 : boss === 'rush' ? 1 : 3) + (hasPerk('pockets') ? 2 : 0), handSize: 8,
    deck: buildDeck(R.pools, boss), hand: [], sel: { if: null, res: null }, order: 'if-first', comma: true, streak: 0, shieldUsed: false,
    revealed: new Set(), peek: false, end: null, busy: false, timer: null, tLeft: HAND_SECONDS,
  };
  drawCards(T.deck, T.hand, T.handSize, boss);
  R.lastHand = null;
  saveRun();
  openTable(true);
}
/* draw the table for R.T (a new timeline, or one restored from the save) */
function openTable(fresh) {
  const T = R.T, B = T.boss ? BOSSES[T.boss] : null;
  Music.setMood(B ? 'boss' : 'table');
  renderSide(); renderPerks();
  if (B) { Sound.play('boss'); UI.banner('Boss Timeline', B.name, `Target ${fmt(T.target)}`, '#d92a5c', B.icon); }
  else UI.banner(R.mode === 'endless' ? 'Loop ' + R.ante : R.flow[R.stage].name, 'Target ' + fmt(T.target), `${T.hands} hands · ${T.discards} discards`, '#4a2bb8', 'target');
  renderTable();
  if (T.end) { endTimeline(); return; }
  if (!fresh) T.hand.forEach((c) => { c.fresh = false; });
  renderHand();
  if (!Save.data.guide && R.mode === 'world') Coach.start();
  startHandTimer(1700);
}

/* ---------- rendering ---------- */
const isDown = (c) => R.T.boss === 'blind' && !R.T.peek && !R.T.revealed.has(c.uid);
function cardHTML(c, { big = false, down = false } = {}) {
  const kind = c.kind === 'if' ? (c.unless ? 'UNLESS' : c.inv ? 'INVERSION' : 'IF') : 'RESULT';
  const tag = big ? 'div' : 'button';
  return `<${tag} class="card ${c.kind}${big ? ' big' : ''}${down ? ' down' : ''}" data-uid="${c.uid}"${big ? '' : ` aria-pressed="false"${down ? ` aria-label="${kind} card, face down. Tap to listen."` : ''}`}>
    <span class="c-top"><b class="c-kind">${kind}</b><span class="c-chip">+${c.chips}</span></span>
    <span class="c-text">${down ? `${ic('sound', 'inl')} <i>Listen</i>` : esc(c.text)}</span>
    ${hasPerk('goggles') ? `<span class="c-form">${esc(FORM_EN[c.form])}</span>` : ''}${big ? '' : `<span class="c-ok">${ic('check')}</span>`}</${tag}>`;
}
function renderTable() {
  const T = R.T, B = T.boss ? BOSSES[T.boss] : null;
  const timer = T.boss === 'rush' && !Save.data.settings.relaxed;
  $('#stage').innerHTML = `<div class="table${B ? ' is-boss boss-' + T.boss : ''}" data-phase="pick">
    ${B ? `<div class="boss-bar"><span class="bb-ic">${ic(B.icon)}</span><div><b>${esc(B.name)}</b><small>${esc(B.ruleId)}</small></div>${T.boss === 'blind' && !T.peek ? `<button class="btn sm ghost" id="t-peek">${ic('reality', 'inl')} Can’t hear? Reveal</button>` : ''}</div>` : ''}
    ${timer ? `<div class="t-timer" role="timer"><i id="t-tbar"></i><span id="t-tsec">${HAND_SECONDS}s</span></div>` : ''}
    <div class="coach hidden" id="coach"></div>
    <div class="pick">
      <div class="builder" id="builder"></div>
      <div class="hand" id="hand"><div class="hcol if"><h3>IF <small>syarat</small></h3><div class="hlist"></div></div><div class="hcol res"><h3>RESULT <small>hasil</small></h3><div class="hlist"></div></div></div>
    </div>
    <div class="zone" id="zone" aria-live="polite"></div>
    <div class="dock"><button class="btn disc" id="a-disc"></button><button class="btn play" id="a-play">Play ${ic('play', 'inl')}</button><button class="btn play hidden" id="a-next">Next ›</button></div>
    </div>`;
  $('#a-play').onclick = playHand;
  $('#a-disc').onclick = discardSel;
  $('#builder').innerHTML = `<div class="bl-line" id="bl-line" aria-live="polite"></div>
    <div class="bl-tools"><button class="tool" id="a-swap">${ic('swap', 'inl')}<span>Swap</span></button><button class="tool" id="a-comma" aria-pressed="true"></button><button class="tool" id="a-say">${ic('sound', 'inl')}<span>Listen</span></button></div>`;
  $('#a-swap').onclick = swapOrder; $('#a-comma').onclick = toggleComma;
  $('#a-say').onclick = () => { const { ifc, resc } = selCards(); const ws = T.order === 'if-first' ? [ifc, resc] : [resc, ifc]; const t = ws.filter(Boolean); if (!t.length) { hint('Pilih kartu dulu, lalu ketuk Listen.'); return; } Voice.say(t.length === 2 ? joinClauses(t[0].text, t[1].text, T.comma, t[1].kind === 'if') : t[0].text, { rate: 0.9 }); };
  const pk = $('#t-peek'); if (pk) pk.onclick = () => { T.peek = true; pk.remove(); renderHand(); saveRun(); UI.toast('Cards revealed. No listening points in this timeline.'); };
  $('#hand').onclick = (e) => {
    const el = e.target.closest('.card'); if (!el || T.busy || !R || R.T !== T) return;
    const c = T.hand.find((x) => x.uid === +el.dataset.uid); if (c) toggleSel(c);
  };
  $('#zone').onclick = () => { if (T.busy) Beat.skip(); };
}
/* 'pick' = choose cards · 'show' = the hand is being scored · 'read' = result on screen, waiting for Next */
function setPhase(p, next = 'Next ›') {
  const t = $('.table'); if (!t) return;
  t.dataset.phase = p;
  const nx = $('#a-next');
  $('#a-play').classList.toggle('hidden', p !== 'pick'); $('#a-disc').classList.toggle('hidden', p !== 'pick');
  nx.classList.toggle('hidden', p !== 'read'); nx.textContent = next;
}
function renderHand() {
  const T = R.T; if (!$('#hand')) return;
  let k = 0;
  ['if', 'res'].forEach((kind) => {
    const box = $(`.hcol.${kind} .hlist`);
    const cs = T.hand.filter((c) => c.kind === kind);
    box.innerHTML = cs.map((c) => cardHTML(c, { down: isDown(c) })).join('');
    $$('.card', box).forEach((el, i) => {
      const c = cs[i];
      if (T.sel[kind] === c.uid) { el.classList.add('sel'); el.setAttribute('aria-pressed', 'true'); }
      if (c.fresh) { el.classList.add('deal'); el.style.animationDelay = (k * 45) + 'ms'; setTimeout(() => Sound.play('deal'), k * 45); k++; c.fresh = false; }
    });
  });
  updateBuilder(); updateButtons();
}
function selCards() { const T = R.T, f = (k) => T.hand.find((c) => c.uid === T.sel[k]) || null; return { ifc: f('if'), resc: f('res') }; }
/* one card of each kind; a second tap puts it back (in the Blind Lab it plays the card again) */
function toggleSel(c) {
  const T = R.T, down = isDown(c), was = T.sel[c.kind] === c.uid;
  if (down && !Voice.ok) { T.revealed.add(c.uid); renderHand(); }
  T.sel[c.kind] = was && !down ? null : c.uid;
  if (down && Voice.ok) Voice.say(c.text, { rate: 0.9 }); else Sound.play('card');
  $$(`.hcol.${c.kind} .card`).forEach((el) => { const on = +el.dataset.uid === T.sel[c.kind]; el.classList.toggle('sel', on); el.setAttribute('aria-pressed', on); });
  updateBuilder(); updateButtons(); Coach.update();
}
function updateBuilder() {
  const T = R.T, b = $('#bl-line'); if (!b) return;
  const { ifc, resc } = selCards(), ifFirst = T.order === 'if-first';
  const A = ifFirst ? ifc : resc, Bc = ifFirst ? resc : ifc;
  const txt = (c, first, kind) => {
    if (!c) return kind === 'if' ? 'IF …' : 'RESULT …';
    if (isDown(c)) return '▒▒▒▒▒';
    return esc(first ? capFirst(c.text) : c.kind === 'if' ? c.text.replace(/^(If|Unless|Had|Were|Should)\b/, (m) => m.toLowerCase()) : c.text);
  };
  const kA = ifFirst ? 'if' : 'res', kB = ifFirst ? 'res' : 'if';
  b.innerHTML = `<span class="bl-slot ${kA}${A ? '' : ' empty'}">${txt(A, true, kA)}</span><span class="bl-comma ${T.comma ? 'on' : 'off'}">${T.comma ? ',' : ''}</span> <span class="bl-slot ${kB}${Bc ? '' : ' empty'}">${txt(Bc, false, kB)}</span><span class="bl-dot">.</span>`;
  const cm = $('#a-comma'); cm.setAttribute('aria-pressed', T.comma); cm.innerHTML = `<b class="cm-ic">,</b><span>Comma ${T.comma ? 'ON' : 'OFF'}</span>`; cm.classList.toggle('on', T.comma);
}
function updateButtons() {
  const T = R.T, { ifc, resc } = selCards(), p = $('#a-play'), d = $('#a-disc');
  if (p) p.disabled = T.busy || !(ifc && resc);
  if (d) { d.disabled = T.busy || !(ifc || resc) || T.discards <= 0; d.innerHTML = `${ic('discard', 'inl')} Discard <small>${T.discards}</small>`; }
}
const hint = (text) => UI.toast(text, 'warn', 3000);
function swapOrder() { const T = R.T; if (!T || T.busy) return; T.order = T.order === 'if-first' ? 'res-first' : 'if-first'; Sound.play('flip'); updateBuilder(); Coach.update(); }
function toggleComma() { const T = R.T; if (!T || T.busy) return; T.comma = !T.comma; updateBuilder(); Coach.update(); }

function discardSel() {
  const T = R.T; if (!T || T.busy || T.discards <= 0) return;
  const { ifc, resc } = selCards(), out = [ifc, resc].filter(Boolean); if (!out.length) return;
  T.discards--; T.hand = T.hand.filter((c) => !out.includes(c)); T.sel = { if: null, res: null };
  Sound.play('whoosh');
  drawCards(T.deck, T.hand, T.handSize, T.boss);
  if (!handPlayable()) T.end = 'stuck';
  saveRun(); setCounter('sd-disc', T.discards);
  if (T.end) { endTimeline(); return; }
  renderHand();
}
const handPlayable = () => R.T.hand.some((c) => c.kind === 'if') && R.T.hand.some((c) => c.kind === 'res');

/* ---------- hand timer (Rush Hour): stands still behind dialogs, banners and in a hidden tab ---------- */
function stopHandTimer(T) { if (T && T.timer) { clearInterval(T.timer); T.timer = null; } }
function startHandTimer(delay = 0) {
  const T = R && R.T; if (!T) return;
  stopHandTimer(T);
  if (T.boss !== 'rush' || Save.data.settings.relaxed) { const el = $('.t-timer'); if (el) el.remove(); return; }
  T.tLeft = HAND_SECONDS;
  let last = performance.now() + delay;
  T.timer = setInterval(() => {
    if (!R || R.T !== T) { clearInterval(T.timer); return; }
    const now = performance.now(), dt = clamp((now - last) / 1000, 0, 0.3);
    if (now > last) last = now;
    if (T.busy || UI.modalOpen() || document.hidden) return;
    if (Save.data.settings.relaxed) { stopHandTimer(T); const el = $('.t-timer'); if (el) el.remove(); return; }
    const before = Math.ceil(T.tLeft); T.tLeft -= dt;
    const bar = $('#t-tbar'), sec = $('#t-tsec');
    if (bar) { bar.style.transform = `scaleX(${clamp(T.tLeft / HAND_SECONDS, 0, 1)})`; bar.classList.toggle('low', T.tLeft <= 6); }
    if (sec) sec.textContent = Math.max(0, Math.ceil(T.tLeft)) + 's';
    if (T.tLeft <= 6 && Math.ceil(T.tLeft) !== before) Sound.play('tick');
    if (T.tLeft <= 0) { stopHandTimer(T); timeUp(); }
  }, 100);
}
function timeUp() {
  const T = R.T; if (T.busy) return;
  T.busy = true; T.hands--; T.streak = 0;
  settle(); saveRun();
  Sound.play('buzz'); UI.shake(); setCounter('sd-hands', T.hands);
  $('#zone').innerHTML = `<div class="glitch-box pop-in">${ic('rush', 'zone-ic')}<h2>TOO SLOW!</h2><p>Waktu habis, satu giliran hangus. Coba baca klausa IF dulu, lalu cari hasil dengan tense yang cocok.</p><p class="small">Timer bisa dimatikan di Settings → Relaxed mode.</p></div>`;
  showNext();
}

/* ---------- playing a pair ---------- */
/* after a hand: is the timeline over? If not, refill the hand. Runs before the animation so a reload keeps the result. */
function settle() {
  const T = R.T; T.sel = { if: null, res: null };
  if (T.score >= T.target) { T.end = 'won'; return; }
  if (T.hands <= 0) { T.end = 'hands'; return; }
  if (T.boss === 'shuffler') { T.deck = shuffle(T.deck.concat(T.hand)); T.hand = []; }
  drawCards(T.deck, T.hand, T.handSize, T.boss);
  if (!handPlayable()) T.end = 'stuck';
}
async function playHand() {
  const run = R, T = R && R.T; if (!T || T.busy || T.end) return;
  const { ifc, resc } = selCards();
  if (!ifc || !resc) return;
  if (T.boss === 'mirror' && T.order === 'if-first') { hint('The Mirror: kartu RESULT harus di depan. Tekan <b>Swap</b>.'); UI.shake($('#builder')); Sound.play('bad'); return; }
  T.busy = true; Beat.fast = false; stopHandTimer(T); Coach.stop();
  const res = scorePair({ ifc, resc, order: T.order, comma: T.comma, streak: T.streak, boss: T.boss, perks: R.perks, levels: R.levels });
  const first = T.order === 'if-first' ? ifc : resc, second = first === ifc ? resc : ifc, order = T.order, comma = T.comma;
  const sentence = joinClauses(first.text, second.text, comma, second.kind === 'if');
  const blind = T.boss === 'blind' && !T.peek, before = T.score;

  /* ----- result first: score, statistics, mistakes, new cards ----- */
  T.hand = T.hand.filter((c) => c !== ifc && c !== resc);
  T.hands--; R.stats.hands++; Save.data.totals.hands++;
  let shielded = false, why = '';
  if (res.type == null) {
    T.streak = 0; R.stats.glitch++; Save.data.totals.glitch++;
    if (hasPerk('shield') && !T.shieldUsed) { T.shieldUsed = true; T.hands++; shielded = true; }
    R.add('grammar', 0, 1); if (blind) R.add('listening', 0, 1);
    why = glitchWhy(ifc.form, resc.form);
    const fixA = pairSentence(ifc.pair), fixB = pairSentence(resc.pair);
    R.miss('Card play · glitch', sentence, fixA + (fixB !== fixA ? '  /  ' + fixB : ''), why);
    Mist.add('link:' + ifc.pid);
  } else {
    T.streak++;
    R.add('grammar', 1, 1); R.add('grammar', res.commaOk ? 1 : 0, 1); if (blind) R.add('listening', 1, 1);
    if (!res.commaOk) {
      why = order === 'if-first' ? 'Klausa if di DEPAN → pakai koma sebelum klausa hasil.' : 'Klausa if di BELAKANG → TIDAK pakai koma.';
      R.miss('Card play · comma', sentence, joinClauses(first.text, second.text, !comma, second.kind === 'if'), why);
      Mist.add('comma:' + ifc.pid);
    }
    if (res.logic) { R.stats.logic++; Save.data.totals.logic++; if (R.stats.logic >= 5) award('logic5'); }
    if (order === 'res-first' && res.commaOk) { Save.data.totals.mirror++; if (Save.data.totals.mirror >= 15) award('mirror'); }
    T.score += res.total;
    R.stats.best = Math.max(R.stats.best, res.total); R.stats.total += res.total;
    if (res.total > (Save.data.bestHand || 0)) Save.data.bestHand = res.total;
    if (res.total >= 1000) award('big');
  }
  settle(); saveRun();

  /* ----- then the show ----- */
  const alive = () => R === run && R.T === T && !!$('#zone');
  setPhase('show'); updateButtons(); window.scrollTo(0, 0);
  setCounter('sd-hands', T.hands);
  const zone = $('#zone');
  zone.innerHTML = `<div class="played"><div class="pl-cards">${cardHTML(first, { big: true })}<span class="pl-joint" aria-hidden="true"></span>${cardHTML(second, { big: true })}</div>
    <div class="pl-out" id="pl-out"></div><p class="skip">Ketuk untuk mempercepat</p></div>`;
  Sound.play('slam');
  if (Save.data.settings.readAloud) Voice.say(sentence, { rate: 0.95 });
  await Beat.wait(620); if (!alive()) return;
  if (res.type == null) { showGlitch(ifc, resc, sentence, why, shielded); return; }

  const H = HANDS[res.key], out = $('#pl-out');
  $('.pl-cards', zone).classList.add('joined'); Sound.play('snap');
  out.innerHTML = `<div class="pl-sent">${highlightSentence(analyze(sentence))}</div>
    <div class="pl-type" style="--hc:${H.color}">${ic(H.icon)}<div><b>${H.name}</b><small>${esc(TYPE_LABEL[res.type])} · ${esc(H.f)}</small></div></div>
    <div class="pl-calc"><span class="chips"><small>Points</small><b id="pl-chips">${res.base.chips}</b></span><i>×</i><span class="mult"><small>Mult</small><b id="pl-mult">${res.base.mult}</b></span></div>
    <div class="pl-ev" id="pl-ev"></div><div class="pl-total" id="pl-total"></div><div class="pl-note" id="pl-note"></div>`;
  UI.bump($('.pl-type', out), 'pop-in');
  await Beat.wait(420); if (!alive()) return;
  let i = 0;
  for (const st of res.steps) {
    const s = document.createElement('span'); s.className = 'ev ev-' + st.cls; s.textContent = st.text; $('#pl-ev').appendChild(s);
    $('#pl-chips').textContent = fmt(st.chips); $('#pl-mult').textContent = Math.round(st.mult * 10) / 10;
    if (!Beat.fast) {
      UI.bump($(['mult', 'xmult', 'logic'].includes(st.cls) ? '#pl-mult' : '#pl-chips'));
      if (st.perk) UI.bump($(`#perkbar [data-p="${st.perk}"]`), 'wiggle');
      if (st.cls === 'logic') { Sound.play('logic'); UI.bump(zone, 'flash'); } else if (st.cls === 'bad') Sound.play('bad'); else if (st.cls === 'xmult') Sound.play('xmult'); else if (st.cls === 'mult') Sound.play('mult'); else Sound.chip(i * 4);
    }
    i++;
    await Beat.wait(st.cls === 'logic' ? 620 : 330); if (!alive()) return;
  }
  const tEl = $('#pl-total');
  if (res.zero) {
    tEl.innerHTML = '<span class="zero">0</span>'; Sound.play('bad');
  } else {
    tEl.innerHTML = '<span id="pl-tn">0</span>'; Sound.play('total');
    await countUp($('#pl-tn'), 0, res.total, Beat.fast ? 0 : 600); if (!alive()) return;
    if (res.total >= T.target * 0.5) { tEl.classList.add('fire'); if (!Beat.fast) { Sound.play('fire'); UI.shake(); } }
  }
  const notes = [];
  if (res.zero === 'tide') notes.push(['bad', 'The Regret Tide: hanya Type 3 (had + V3 → would have + V3) yang mendapat skor di sini.']);
  if (res.zero === 'paradox') notes.push(['bad', 'The Paradox Engine: tense-nya benar, tetapi maknanya tidak nyambung, jadi skornya 0.']);
  if (!res.commaOk) notes.push(['bad', why]);
  if (res.logic) notes.push(['good', `<span class="lang">ID</span> ${esc(ifc.pid === resc.pid ? ifc.pair.id : 'Pasangan yang masuk akal!')}`]);
  else if (!res.zero) notes.push(['tip', 'Tense benar, tetapi maknanya belum nyambung. Pasangan yang masuk akal memberi <b>LOGIC ×3</b>.']);
  $('#pl-note').innerHTML = notes.map(([c, t]) => `<p class="note ${c}">${t}</p>`).join('');
  UI.announce(`${H.name}. ${res.total} points.`);
  showGoal(before, T.score);
  showNext();
}
function showGlitch(ifc, resc, sentence, why, saved) {
  const T = R.T, fixA = pairSentence(ifc.pair), fixB = pairSentence(resc.pair);
  Sound.play('glitch'); UI.glitchFx();
  $('.pl-cards').classList.add('clash');
  $('#pl-out').innerHTML = `<div class="glitch-box pop-in"><h2 class="glitch-t">TIMELINE GLITCH</h2>
    <div class="pl-sent bad">${esc(sentence)}</div>
    <div class="forms"><span class="fm if">${esc(FORM_EN[ifc.form])}</span><b>≠</b><span class="fm res">${esc(FORM_EN[resc.form])}</span></div>
    <p class="why">${why}</p>
    <div class="gfix"><small>Pasangan yang benar:</small><div>${ic('check', 'inl')} ${esc(fixA)}</div>${fixB !== fixA ? `<div>${ic('check', 'inl')} ${esc(fixB)}</div>` : ''}</div>
    <p class="small">${saved ? `${ic('shield', 'inl')} Glitch Shield menyelamatkan giliranmu!` : `Satu giliran hangus. Sisa giliran: ${T.hands}.`} Soal ini masuk ke Repair Bay.</p></div>`;
  UI.announce('Glitch. ' + why.replace(/<[^>]+>/g, ''));
  showNext('Got it ›');
}
/* wait for the player to read, then go on */
function showNext(label) {
  const T = R.T;
  setPhase('read', label);
  const sk = $('.skip'); if (sk) sk.remove();
  UI.guard(Beat.fast ? 350 : 200);
  const nx = $('#a-next'); nx.focus({ preventScroll: true });
  nx.onclick = () => {
    if (!R || R.T !== T || nx.classList.contains('hidden')) return;
    Voice.stop(); Beat.fast = false; T.busy = false; UI.guard(200);
    if (T.end) { endTimeline(); return; }
    if (T.boss === 'shuffler') UI.toast('The Shuffler reshuffles your hand!');
    setPhase('pick'); $('#zone').innerHTML = ''; renderHand(); startHandTimer(300); window.scrollTo(0, 0);
  };
}

/* ---------- end of a timeline ---------- */
function endTimeline() {
  const T = R.T; T.busy = true; stopHandTimer(T);
  if (T.end === 'won') timelineWon(); else timelineLost(T.end === 'stuck' ? 'Tidak ada lagi pasangan IF + RESULT di tangan atau dek.' : 'Giliranmu habis.');
}
function timelineWon() {
  const T = R.T;
  setPhase('end');
  Sound.play('fanfare'); UI.confetti(50); award('first');
  const rows = [['Timeline cleared', REWARD[T.kind]]];
  if (T.hands > 0) rows.push([`${T.hands} unused hand${T.hands > 1 ? 's' : ''} × $1`, T.hands]);
  if (hasPerk('magnet')) rows.push(['Coin Magnet', 2]);
  const saving = Math.min(5, Math.floor(R.coins / 5)); if (saving) rows.push(['Saving bonus ($1 for every $5 kept)', saving]);
  const total = rows.reduce((n, r) => n + r[1], 0);
  $('#zone').innerHTML = `<div class="cashout pop-in">${ic('trophy', 'zone-ic')}<h2>TIMELINE SECURED</h2><div class="co-score">${fmt(T.score)} <small>/ ${fmt(T.target)}</small></div>
    ${rows.map((r) => `<div class="co-row"><span>${esc(r[0])}</span><b>+$${r[1]}</b></div>`).join('')}
    <button class="btn gold big" id="co-go">${T.kind === 'boss' ? 'See your report' : `Take $${total}`} ›</button></div>`;
  UI.guard(400); $('#co-go').focus({ preventScroll: true });
  $('#co-go').onclick = () => {
    if (!R || R.T !== T) return;
    R.stats.cleared++; R.coins += total; Sound.play('coin'); setTimeout(() => Sound.play('coin'), 120);
    if (R.coins >= 20) award('rich');
    R.T = null; nextStage();
  };
}
function timelineLost(reason) {
  const T = R.T, need = T.target - T.score;
  setPhase('end');
  Sound.play('sad');
  const tips = [];
  if (R.stats.glitch) tips.push('Cek tense dulu: present → present/will, past → would, had + V3 → would have + V3.');
  tips.push('Cari pasangan yang maknanya nyambung: LOGIC memberi ×3 Mult.');
  tips.push(R.perks.length ? 'Beli Lens untuk tipe kalimat yang paling sering kamu mainkan.' : 'Beli Perk atau Lens di Shop agar skormu naik.');
  $('#zone').innerHTML = `<div class="lost pop-in">${ic('glitch', 'zone-ic')}<h2 class="glitch-t">REALITY COLLAPSED</h2>
    <p>${esc(reason)} <b>${fmt(T.score)}</b> / ${fmt(T.target)} (kurang ${fmt(need)})</p>
    <ul class="why">${tips.map((t) => `<li>${t}</li>`).join('')}</ul>
    <div class="row-btns center">${R.rewind > 0 ? `<button class="btn gold" id="ls-rw">${ic('rewind', 'inl')} Rewind this timeline <small>(1 per run)</small></button>` : ''}<button class="btn ${R.rewind > 0 ? 'ghost' : 'red'}" id="ls-end">End run ›</button></div></div>`;
  UI.guard(500);
  const rw = $('#ls-rw'); if (rw) rw.onclick = () => { if (R.T !== T) return; R.rewind--; Sound.play('whoosh'); startTimeline(T.kind); };
  $('#ls-end').onclick = () => finishRun(false);
}

/* ---------- first game: four short steps in Indonesian, shown above the cards ---------- */
const Coach = {
  on: false, step: 0,
  start() { this.on = true; this.step = 0; this.draw(); },
  stop() { if (!this.on) return; this.on = false; Save.data.guide = 1; Save.save(); const c = $('#coach'); if (c) c.classList.add('hidden'); const t = $('.table'); if (t) delete t.dataset.coach; },
  update() {
    if (!this.on || this.step === 0) return;
    const { ifc, resc } = selCards();
    const s = !ifc ? 1 : !resc ? 2 : 3;
    if (s !== this.step || s === 3) { this.step = s; this.draw(); }
  },
  draw() {
    const T = R.T, c = $('#coach'); if (!c) return;
    const { ifc, resc } = selCards(), clash = ifc && resc && comboType(ifc.form, resc.form) == null;
    const commaOk = T.comma === (T.order === 'if-first');
    const txt = [
      `<b>Tujuanmu:</b> capai <b>${fmt(T.target)} poin</b> sebelum ${T.hands} giliran habis. Lihat bar target di atas.`,
      'Pilih satu kartu <b class="k-if">IF</b> (syarat) di kolom kiri.',
      'Sekarang pilih kartu <b class="k-res">RESULT</b> yang <b>tense-nya cocok</b> dan <b>maknanya nyambung</b>.',
      clash ? 'Hmm, tense kedua kartu ini belum cocok. Coba RESULT yang lain.' : commaOk ? 'Kalimatmu sudah jadi! IF di depan = pakai koma. Tekan <b>Play</b>.' : 'Cek koma: IF di depan pakai koma, IF di belakang tanpa koma. Lalu tekan <b>Play</b>.',
    ][this.step];
    c.classList.remove('hidden'); $('.table').dataset.coach = this.step;
    c.innerHTML = `${ic('av0', 'coach-ic')}<div><small>Langkah ${this.step + 1} dari 4</small><p>${txt}</p></div><div class="coach-b">${this.step === 0 ? '<button class="btn sm play" id="ch-ok">Oke</button>' : ''}<button class="lnk" id="ch-skip">Lewati</button></div>`;
    const ok = $('#ch-ok'); if (ok) ok.onclick = () => { this.step = 1; this.update(); this.draw(); };
    $('#ch-skip').onclick = () => this.stop();
  },
};

/* keyboard: Enter = play / next · D discard · S swap · C comma · L listen · 1–9 pick a card */
document.addEventListener('keydown', (e) => {
  if (!R || !R.T || document.body.dataset.screen !== 'run' || UI.modalOpen() || e.ctrlKey || e.metaKey || e.altKey || !$('#hand')) return;
  if (/^(input|textarea|select)$/i.test(e.target.tagName || '')) return;
  const T = R.T, k = e.key.toLowerCase(), onBtn = e.target.closest && e.target.closest('button');
  if (T.busy) { if ((k === 'enter' || k === ' ') && $('.table').dataset.phase === 'show') { e.preventDefault(); Beat.skip(); } return; }
  if (k === 'enter' && (!onBtn || onBtn.classList.contains('card'))) { const { ifc, resc } = selCards(); if (ifc && resc) { e.preventDefault(); playHand(); } }
  else if (k === 'd') discardSel(); else if (k === 's') swapOrder(); else if (k === 'c') toggleComma(); else if (k === 'l') $('#a-say').click();
  else if (/^[1-9]$/.test(k)) { const c = $$('#hand .card')[+k - 1]; if (c) c.click(); }
});
