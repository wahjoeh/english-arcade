'use strict';
/* ============================================================
   DESK: morning tip triage, editor briefing, 5W+1H fact board
   ============================================================ */
const Desk = {
  /* ---------- morning: news triage ---------- */
  morning() {
    G.phase = 'triage';
    Music.start('desk');
    const s = G.story;
    const pool = shuffle(TIP_POOL);
    const notNews = pool.filter((t) => !t.news).slice(0, 2);
    const news = pool.filter((t) => t.news).slice(0, 1);
    G.tips = shuffle(notNews.concat(news)).concat([Object.assign({ news: true, main: true }, s.tip)]);
    G.tipI = 0;
    $('#phase').innerHTML = `<div class="newsroom">
      <div class="nr-head"><h2>📮 Morning News Desk</h2><p>${UI.en('Tips are coming in. Which ones are really news? Sort them before the editor arrives.', 'Kabar-kabar mulai masuk. Mana yang benar-benar berita? Pilah sebelum redaktur datang.')}</p></div>
      <div class="tips-stack"></div><div class="tip-progress"></div></div>`;
    Desk.nextTip();
    FX.banner(clock(s.start) + ' · THE HARAPAN HERALD', 'Morning News Desk', 'Which tips are really news?', '#14213d');
  },
  nextTip() {
    const host = $('.tips-stack'), tip = G.tips[G.tipI];
    $('.tip-progress').innerHTML = G.tips.map((t, i) => `<i class="${i < G.tipI ? 'done' : i === G.tipI ? 'cur' : ''}"></i>`).join('');
    if (!tip) { Desk.brief(); return; }
    const ch = tip.main ? ({ phone: '📞 Phone call', email: '✉️ Email', social: '📱 Social media', radio: '📻 Police radio' }[tip.channel] || '📞 Tip') : pick(['✉️ Email', '📞 Phone call', '📱 Message', '📠 Fax']);
    if (tip.main) Sound.play('ring');
    host.innerHTML = `<div class="tip-card ${tip.main ? 'main' : ''}">
      <div class="tc-top"><span>${ch}</span><span>${tip.main ? esc(tip.time) : clock(6 * 60 + rand(50))}</span></div>
      ${tip.main ? `<div class="tc-from">From: ${esc(tip.from)}</div>` : ''}
      <div class="tc-text">${UI.en(tip.t, tip.tr)} ${UI.say(tip.t)}</div>
      <div class="tc-ask">Is this <b>newsworthy</b>?</div>
      <div class="row"><button class="btn bad-btn" data-a="0">🗑️ Not news</button><button class="btn good-btn" data-a="1">📰 It's news!</button></div>
      <div class="tc-step2"></div></div>`;
    const card = $('.tip-card', host);
    let firstTry = true;
    $$('[data-a]', card).forEach((b) => b.onclick = () => {
      const yes = b.dataset.a === '1';
      if (yes !== tip.news) {
        Sound.play('bad'); b.classList.add('wrong'); b.disabled = true; firstTry = false;
        UI.toast(tip.news ? '🤔 Think again: this affects people or is unusual.' : `🤔 Is it really news? ${esc(tip.why)}`, 'bad');
        return;
      }
      Sound.play('good');
      $$('[data-a]', card).forEach((x) => x.disabled = true);
      if (!tip.news) {
        if (firstTry) G.sc.triage++;
        G.sc.triageN++;
        UI.stamp('SPIKED', '#555', card);
        $('.tc-step2', card).innerHTML = `<div class="okbox">✓ Correct. ${esc(tip.why)}</div>`;
        setTimeout(() => { card.classList.add('fly-l'); setTimeout(() => { G.tipI++; Desk.nextTip(); }, 350); }, 1100);
        return;
      }
      // step 2: which news value?
      const wrongs = shuffle(Object.keys(NEWS_VALUES).filter((v) => v !== tip.value && !(tip.ok || []).includes(v))).slice(0, 2);
      const opts = shuffle([tip.value].concat(wrongs));
      const s2 = $('.tc-step2', card);
      s2.innerHTML = `<div class="tc-ask">Which <b>news value</b> makes it newsworthy?</div><div class="values">${opts.map((v) => `<button class="value" data-v="${v}"><span>${NEWS_VALUES[v].icon}</span><b>${NEWS_VALUES[v].name}</b><small>${esc(NEWS_VALUES[v].en)}</small></button>`).join('')}</div>`;
      $$('.value', s2).forEach((vb) => vb.onclick = () => {
        if (vb.dataset.v !== tip.value) { Sound.play('bad'); vb.classList.add('wrong'); vb.disabled = true; firstTry = false; return; }
        Sound.play('good'); vb.classList.add('right');
        if (firstTry) G.sc.triage++;
        G.sc.triageN++;
        $$('.value', s2).forEach((x) => x.disabled = true);
        UI.stamp(tip.main ? 'FRONT PAGE!' : 'NEWS', '#c8102e', card);
        if (tip.main) FX.confetti(50);
        setTimeout(() => { card.classList.add('fly-r'); setTimeout(() => { G.tipI++; Desk.nextTip(); }, 350); }, tip.main ? 1300 : 1000);
      });
    });
  },
  brief() {
    G.phase = 'brief';
    if (G.sc.triage === G.tips.length) Badge.give('triage');
    XP.add(G.sc.triage * 4);
    const host = $('#phase');
    host.innerHTML = `<div class="newsroom brief"><div class="nr-head"><h2>🗞️ Editor's Briefing</h2></div><div class="brief-host"></div></div>`;
    dialogue($('.brief-host'), G.story.brief.map((b, i) => Object.assign({}, b, i === G.story.brief.length - 1 ? { end: 'Start investigating ▶' } : {})), () => {
      Sound.play('sting');
      Field.start();
      UI.toast('🗺️ Choose a place on the map. Check the <b>social media post</b> in the newsroom too!');
    });
  },

  /* ---------- back at the newsroom ---------- */
  back() {
    G.phase = 'desk';
    G.returnTime = Math.min(G.time, G.story.deadline);
    Music.stop(); Music.start('desk');
    HUD.update();
    const s = G.story, n = Object.keys(G.talked).length;
    const official = Object.keys(G.talked).some((k) => s.sources[k].type === 'official');
    const left = s.deadline - G.returnTime;
    if (left >= 60) Badge.give('clock');
    if (n === Object.keys(s.sources).length) Badge.give('sources');
    const lines = [];
    lines.push(G.late ? { t: 'You are late! Next time watch the clock. Now, let\'s see what you found.', tr: 'Kamu terlambat! Lain kali perhatikan jam. Sekarang, mari lihat apa yang kamu temukan.' }
      : { t: `You are back with ${dur(left)} to spare. Good! Let's see what you found.`, tr: `Kamu kembali dengan sisa waktu ${dur(left)}. Bagus! Mari lihat apa yang kamu temukan.` });
    lines.push({ t: `You interviewed ${n} source${n === 1 ? '' : 's'}${official ? ', including an official' : ', but no official'} and found ${Object.keys(G.clues).length} facts.`, tr: `Kamu mewawancarai ${n} narasumber${official ? ', termasuk pejabat resmi' : ', tetapi tanpa pejabat resmi'} dan menemukan ${Object.keys(G.clues).length} fakta.` });
    lines.push({ t: 'Pin the right fact under each question on the board: who, what, when, where, why and how. Be careful: not every fact is true, and not every fact belongs on the board!', tr: 'Sematkan fakta yang benar di bawah setiap pertanyaan di papan: siapa, apa, kapan, di mana, mengapa, dan bagaimana. Hati-hati: tidak semua fakta benar, dan tidak semua fakta pantas di papan!', end: 'Go to the board ▶' });
    $('#phase').innerHTML = `<div class="newsroom brief"><div class="nr-head"><h2>🏢 Back at the Newsroom</h2></div><div class="brief-host"></div></div>`;
    dialogue($('.brief-host'), lines, () => Board.start());
  },
};

/* ---------- 5W+1H board ---------- */
const Board = {
  start() {
    G.phase = 'board';
    const s = G.story;
    G.board = { place: {}, sel: null, tries: 0, firstOk: {}, wrongPins: 0, fakePinned: false };
    Board.render();
    FX.banner('BACK AT THE NEWSROOM', 'Fact Check: 5W+1H', 'Pin true facts. Reject rumours.', '#6b4a2a');
  },
  trueKey(w) { const s = G.story; return Object.keys(s.clues).find((k) => s.clues[k].w === w && !s.clues[k].fake); },
  render() {
    const s = G.story, B = G.board;
    const placed = new Set(Object.values(B.place));
    const tray = Object.keys(G.clues).filter((k) => !placed.has(k));
    const calls = s.deadline - G.returnTime;
    $('#phase').innerHTML = `<div class="board-wrap">
      <div class="board-head"><h2>📌 The 5W+1H Board</h2><p>${UI.en('Tap a fact card, then tap the question it answers. Then press “Check facts”.', 'Ketuk kartu fakta, lalu ketuk pertanyaan yang dijawabnya. Lalu tekan “Check facts”.')}</p></div>
      <div class="cork">
        <div class="slots">${WS.map((w) => {
          const k = B.place[w], ok = B.firstOk[w] !== undefined && B.locked && B.locked[w];
          const missing = !G.clues[Board.trueKey(w)];
          return `<div class="slot ${k ? 'filled' : ''} ${ok ? 'locked' : ''} ${B.just === w ? 'just' : ''}" data-w="${w}" style="--wc:${W_INFO[w].c}">
            <div class="slot-h"><b>${w.toUpperCase()}</b><span>${W_INFO[w].q}</span><span class="tr">${W_INFO[w].id}</span></div>
            ${k ? Board.card(k, true) : `<div class="slot-empty">${missing && !B.locked?.[w] ? `<span>Drop a fact here</span><button class="call-btn" data-call="${w}" ${calls < 20 ? 'disabled' : ''} title="If you did not find this fact, call a source">📞 Call a source (20 min)</button>` : '<span>Drop a fact here</span>'}</div>`}
          </div>`;
        }).join('')}</div>
        <div class="tray"><div class="tray-h">🗂️ Your facts <small>(${tray.length} left${calls > 0 ? ` · ${dur(calls)} before deadline` : ''})</small></div><div class="tray-cards">${tray.map((k) => Board.card(k)).join('') || '<span class="muted">All facts are on the board.</span>'}</div></div>
      </div>
      <div class="row center"><button class="btn primary big" id="b-check">🔎 Check facts</button></div></div>`;
    $$('.tray .fact').forEach((c) => c.onclick = () => { Sound.play('click'); B.sel = c.dataset.k === B.sel ? null : c.dataset.k; $$('.fact').forEach((x) => x.classList.toggle('sel', x.dataset.k === B.sel)); });
    $$('.slot').forEach((sl) => sl.onclick = (e) => {
      if (e.target.closest('.call-btn')) return;
      const w = sl.dataset.w;
      if (B.locked && B.locked[w]) return;
      if (B.sel) { B.place[w] = B.sel; B.sel = null; B.just = w; Sound.play('pin'); Board.render(); B.just = null; }
      else if (B.place[w]) { delete B.place[w]; Sound.play('click'); Board.render(); }
    });
    $$('.call-btn').forEach((b) => b.onclick = (e) => {
      e.stopPropagation();
      const w = b.dataset.call, k = Board.trueKey(w);
      G.returnTime += 20; G.time = G.returnTime; HUD.update(); G.sc.calls++;
      Sound.play('ring');
      const giver = Object.keys(s.sources).find((src) => s.sources[src].qs.some((q) => q.clue === k)) || Object.keys(s.docs).find((d) => s.docs[d].clue === k);
      Field.addClue(k, giver);
      Board.render();
    });
    $('#b-check').onclick = Board.check;
  },
  card(k, inSlot) {
    const c = G.story.clues[k];
    const givers = G.clues[k] || [];
    const sel = G.board.sel === k ? ' sel' : '';
    return `<div class="fact${sel}${inSlot ? ' pinned' : ''}" data-k="${k}"><i class="tack"></i><div>${esc(c.t)}</div>
      <div class="f-src">${givers.map((g) => { const S = srcInfo(g); return `<span class="tag t-${S.type}" title="${esc(S.typeName)}">${S.icon} ${esc(S.name.split(' ')[0])}</span>`; }).join('')}${givers.length > 1 ? '<span class="conf">✓✓ confirmed</span>' : ''}</div></div>`;
  },
  check() {
    const s = G.story, B = G.board;
    B.locked = B.locked || {};
    const pending = WS.filter((w) => B.place[w] && !B.locked[w]);
    const stillOpen = WS.filter((w) => !B.locked[w] && G.clues[Board.trueKey(w)]);
    if (!pending.length && stillOpen.length) { UI.toast('📌 Pin a fact under ' + stillOpen.map((w) => w.toUpperCase()).join(', ') + ' first.', 'warn'); return; }
    B.tries++;
    const msgs = [];
    WS.forEach((w) => {
      if (B.locked[w]) return;
      const k = B.place[w]; if (!k) return;
      const c = s.clues[k];
      if (k === Board.trueKey(w)) {
        B.locked[w] = true; if (B.firstOk[w] === undefined) B.firstOk[w] = B.tries === 1;
      } else {
        B.firstOk[w] = false; G.sc.boardWrong++;
        if (c.fake) { B.fakePinned = true; msgs.push(`🚫 <b>${w.toUpperCase()}</b>: “${esc(c.t)}” — <b>RUMOUR!</b> ${esc(c.why)}`); }
        else if (c.w === null) msgs.push(`📎 <b>${w.toUpperCase()}</b>: “${esc(c.t)}” — ${esc(c.why)}`);
        else msgs.push(`↔️ <b>${w.toUpperCase()}</b>: “${esc(c.t)}” answers <b>${c.w.toUpperCase()}</b>, not ${w.toUpperCase()}.`);
        delete B.place[w];
      }
    });
    const missing = WS.filter((w) => !B.locked[w] && !G.clues[Board.trueKey(w)]);
    Board.render();
    const allDone = WS.every((w) => B.locked[w] || missing.includes(w));
    if (msgs.length) { Sound.play('bad'); UI.modal(`<h3>🧐 The editor checks your board…</h3><div class="fb-list">${msgs.map((m) => `<p>${m}</p>`).join('')}</div><button class="btn primary" onclick="UI.close()">Fix it</button>`); }
    else if (allDone) {
      Sound.play('good');
      WS.forEach((w) => { if (B.locked[w]) UI.stamp('✓', '#2e8b57', $(`.slot[data-w="${w}"]`)); });
      FX.confetti(70);
      Board.finish(missing);
    } else {
      Sound.play('good');
      UI.toast('✓ Correct so far! Now pin facts under ' + WS.filter((w) => !B.locked[w] && !missing.includes(w)).map((w) => w.toUpperCase()).join(', ') + '.');
    }
  },
  finish(missing) {
    const B = G.board;
    G.sc.board = WS.reduce((a, w) => a + (B.locked[w] ? (B.firstOk[w] ? 1 : 0.5) : 0), 0) / 6;
    G.sc.missing = missing;
    G.sc.fakePinned = B.fakePinned;
    if (G.sc.board === 1) Badge.give('factcheck');
    XP.add(Math.round(G.sc.board * 30));
    setTimeout(() => {
      const c = UI.modal(`<h3>✅ Facts verified!</h3>${missing.length ? `<div class="warnbox">⚠️ Missing: ${missing.map((w) => w.toUpperCase()).join(', ')}. Your story will be weaker without it.</div>` : '<div class="okbox">All six questions are answered. That is a complete story!</div>'}
        <table class="w-sum">${WS.map((w) => `<tr><th style="color:${W_INFO[w].c}">${w.toUpperCase()}</th><td>${B.locked[w] ? esc(G.story.clues[Board.trueKey(w)].t) : '<i>— missing —</i>'}</td></tr>`).join('')}</table>
        <button class="btn primary big" id="to-write">✍️ Start writing ▶</button>`, { close: false });
      $('#to-write', c).onclick = () => { UI.close(); Write.start(); };
    }, 900);
  },
};
