'use strict';
/* ============================================================
   MAIN: title, first-time guide, assignment board, handbook,
         word bank, badges, 5W Rush mini-game, story start
   ============================================================ */
const DESKS = {
  1: { name: 'Rookie Desk', id: 'Meja Pemula', color: '#2e8b57', note: 'Simple past · saying verbs · 1 rumour' },
  2: { name: 'City Desk', id: 'Meja Kota', color: '#d97a1e', note: 'Passive voice · “according to” · more rumours' },
  3: { name: 'Investigations Desk', id: 'Meja Investigasi', color: '#c8102e', note: 'Past perfect · reported speech · viral hoaxes' },
};

const Main = {
  init() {
    Save.load();
    STORIES.sort((a, b) => a.desk - b.desk || a.order - b.order);
    UI.setTr(!!Save.data.settings.tr);
    Main.soundIcon();
    $('#hud-exit').onclick = () => Main.askLeave();
    $('#hud-notes').onclick = () => Notebook.open();
    $('#hud-book').onclick = () => Main.handbook(true);
    $('#hud-tr').onclick = () => UI.setTr(!Save.data.settings.tr);
    $('#hud-sound').onclick = () => Main.toggleSound();
    $('#hud-menu').onclick = () => Main.hudMenu();
    Main.title();
  },
  soundIcon() { $('#hud-sound').textContent = Save.data.settings.sound ? '🔊' : '🔇'; },
  toggleSound() {
    const s = Save.data.settings; s.sound = !s.sound; s.music = s.sound; s.voice = s.sound; Save.save();
    Main.soundIcon(); if (!s.sound) { Music.stop(); Voice.stop(); } else { Sound.init(); if (G) Music.start(G.phase === 'field' ? 'field' : 'desk'); }
  },
  /* small screens: the less used HUD buttons live in one menu */
  hudMenu() {
    const c = UI.modal(`<h3>Menu</h3><div class="menu-list">
      <button class="btn" id="hm-book">📖 Handbook</button>
      <button class="btn" id="hm-sound">${Save.data.settings.sound ? '🔊 Sound: on' : '🔇 Sound: off'}</button>
      <button class="btn" id="hm-guide">❓ Cara main</button>
      <button class="btn" id="hm-leave">🚪 Leave this story</button></div>`);
    $('#hm-book', c).onclick = () => Main.handbook(true);
    $('#hm-sound', c).onclick = () => { Main.toggleSound(); Main.hudMenu(); };
    $('#hm-guide', c).onclick = () => Guide.open();
    $('#hm-leave', c).onclick = () => Main.askLeave();
  },
  askLeave() {
    if (!G) return Main.select();
    if (G.result) return Main.select(); // already published and saved
    const c = UI.modal(`<h3>Leave this story?</h3><p>Your progress in this story will be lost.</p><div class="tr-always">Progres liputan ini akan hilang.</div><div class="row"><button class="btn ghost" id="lv-no">Stay</button><button class="btn primary" id="lv-yes">Leave</button></div>`);
    $('#lv-no', c).onclick = () => UI.close();
    $('#lv-yes', c).onclick = () => Main.select();
  },
  unlocked(st) {
    if (Save.data.unlockAll || st.order === 1) return true;
    const prev = STORIES.find((x) => x.desk === st.desk && x.order === st.order - 1);
    return !prev || Save.data.best[prev.id] != null;
  },

  /* ---------- title ---------- */
  title() {
    Music.stop();
    Run.end(); Rush.stop(); Review.S = null;
    const r = rankOf(Save.data.xp), nx = nextRank(Save.data.xp);
    const heads = STORIES.map((s) => s.title).concat(TIP_POOL.filter((t) => t.news).map((t) => t.t));
    const fix = Review.count();
    $('#screen-title').innerHTML = `
      <div class="title-bg" aria-hidden="true">
        <i class="t-beam b1"></i><i class="t-beam b2"></i>
        ${Array.from({ length: 8 }, (_, i) => `<div class="flypaper" style="left:${(i * 13.1 + 3) % 100}%;animation-delay:${-i * 2.3}s;animation-duration:${15 + (i % 5) * 3}s;--s:${0.7 + (i % 3) * 0.25}"><b></b><i></i><i></i><i></i></div>`).join('')}
        <div class="t-city far">${FX.skyline(7, { color: '#2a2f45', lit: '#8f8460', height: 140, density: 0.2 })}</div>
        <div class="t-city near">${FX.skyline(2, { color: '#121522', lit: '#ffd66b', height: 120, density: 0.3 })}</div>
      </div>
      <div class="title-card">
        <div class="t-breaking"><span>BREAKING</span><span>NEWS</span></div>
        <h1>The Investigation</h1>
        <div class="t-sub">${UI.en('Be a reporter. Find the facts. Beat the deadline. Write the front page.', 'Jadilah wartawan. Temukan fakta. Kejar tenggat. Tulis berita halaman depan.')}</div>
        <div class="presspass">
          <div class="pp-top">PRESS · THE HARAPAN HERALD <span class="pp-no">STAFF</span></div>
          <div class="pp-body"><button class="pp-photo" id="t-look" title="Change your reporter" aria-label="Ganti tampilan wartawan">${avatar(myLook(), { bg: '#dfe7f2' })}<span>↻ change</span></button><div class="pp-f">
            <label for="t-name">Reporter name</label><input id="t-name" maxlength="24" placeholder="Type your name" autocomplete="off" value="${esc(Save.data.name)}">
            <div class="pp-rank">${r.icon} <b>${r.name}</b> · ${Save.data.xp} XP</div>
            <div class="xpbar"><i style="width:${nx ? 100 * (Save.data.xp - r.xp) / (nx.xp - r.xp) : 100}%"></i></div>
            <small>${nx ? `${nx.xp - Save.data.xp} XP to ${nx.name}` : 'Top rank!'}</small></div></div></div>
        <button class="btn primary huge" id="t-start">🗞️ Start reporting</button>
        <div class="t-menu">
          <button class="btn" id="t-rush">⚡ 5W Rush</button>
          <button class="btn ${fix ? 'hot' : ''}" id="t-fix">🩹 Koreksi${fix ? ` <b class="count">${fix}</b>` : ''}</button>
          <button class="btn" id="t-book">📖 Handbook</button>
          <button class="btn" id="t-words">📚 Word Bank</button>
          <button class="btn" id="t-badges">🏅 Badges</button>
          <button class="btn" id="t-guide">❓ Cara main</button>
        </div>
        <div class="t-opts"><label><input type="checkbox" id="t-tr" ${Save.data.settings.tr ? 'checked' : ''}> Show Indonesian translations</label><label><input type="checkbox" id="t-snd" ${Save.data.settings.sound ? 'checked' : ''}> Sound & voice</label></div>
      </div>
      <div class="ticker" aria-hidden="true"><b>BREAKING</b><div><span>${heads.map(esc).join(' &nbsp;◆&nbsp; ')}</span></div></div>`;
    UI.show('title');
    const nm = $('#t-name');
    nm.oninput = () => { Save.data.name = nm.value.trim(); Save.save(); };
    nm.onkeydown = (e) => { if (e.key === 'Enter') nm.blur(); };
    $('#t-look').onclick = () => {
      Sound.init(); Sound.play('shutter');
      Save.data.look = ((Save.data.look || 0) + 1) % LOOKS.length; Save.save();
      $('#t-look').innerHTML = `${avatar(myLook(), { bg: '#dfe7f2' })}<span>↻ change</span>`;
      $('#t-look').classList.remove('snap'); void $('#t-look').offsetWidth; $('#t-look').classList.add('snap');
    };
    $('#t-start').onclick = () => {
      Sound.init(); Sound.play('sting');
      if (!Save.data.guided && !Object.keys(Save.data.best).length) Guide.open(() => Main.select());
      else Main.select();
    };
    $('#t-rush').onclick = () => Rush.start();
    $('#t-fix').onclick = () => Review.start();
    $('#t-book').onclick = () => Main.handbook();
    $('#t-words').onclick = () => Main.words();
    $('#t-badges').onclick = () => Main.badges();
    $('#t-guide').onclick = () => Guide.open();
    $('#t-tr').onchange = (e) => UI.setTr(e.target.checked);
    $('#t-snd').onchange = (e) => { if (e.target.checked !== Save.data.settings.sound) Main.toggleSound(); };
  },

  /* ---------- assignment board ---------- */
  select() {
    Music.stop();
    Run.end();
    const totalStars = STORIES.reduce((a, s) => a + (Save.data.stars[s.id] || 0), 0);
    const nextUp = STORIES.find((s) => Main.unlocked(s) && Save.data.best[s.id] == null);
    $('#screen-select').innerHTML = `<div class="sel-city" aria-hidden="true">${FX.skyline(5, { color: '#0f1424', lit: '#ffd66b', height: 130, density: 0.25 })}</div><div class="page">
      <div class="page-head"><button class="btn ghost light" id="sel-back">❮ Back</button><div class="sel-title"><small>THE HARAPAN HERALD · NEWSROOM</small><h2>Assignment Board</h2></div><div class="sel-me">${avatar(myLook(), { bg: '#dfe7f2' })}<div><b>${esc(Save.data.name || 'Reporter')}</b><small>${rankOf(Save.data.xp).icon} ${rankOf(Save.data.xp).name}</small></div></div><div class="stars-total">★ ${totalStars}/${STORIES.length * 3}</div></div>
      <div class="w-intro">${UI.en('Choose a story. Every desk teaches new skills. Finish the first story of a desk to unlock the second.', 'Pilih berita. Setiap meja mengajarkan keterampilan baru. Selesaikan berita pertama di setiap meja untuk membuka berita kedua.')}</div>
      <div class="desks">${[1, 2, 3].map((d) => `<div class="desk-col" style="--dc:${DESKS[d].color}"><div class="desk-tab">DESK ${d} <span>${'●'.repeat(d)}${'○'.repeat(3 - d)}</span></div><div class="desk-h"><b>${DESKS[d].name}</b><small>${DESKS[d].note}</small></div>
        ${STORIES.filter((s) => s.desk === d).map((s) => {
          const un = Main.unlocked(s), st = Save.data.stars[s.id] || 0, best = Save.data.best[s.id];
          return `<button class="story-card ${un ? '' : 'locked'} ${s === nextUp ? 'next' : ''}" data-id="${s.id}" ${un ? '' : 'disabled'}>
            <span class="sc-cover">${Art.cover(s)}${un ? '' : '<span class="sc-lock">🔒</span>'}${s === nextUp ? '<span class="sc-new">NEXT</span>' : ''}</span>
            <span class="sc-b"><b>${esc(s.title)}</b><span class="en">${esc(s.blurb)}</span><span class="tr">${esc(s.blurbTr)}</span>
            <span class="sc-meta">⏰ ${clock(s.start)}–${clock(s.deadline)} · 🎙️ ${Object.keys(s.sources).length} sources</span>
            <span class="sc-stars" aria-label="${st} dari 3 bintang">${'★'.repeat(st)}${'☆'.repeat(3 - st)}${best != null ? ` <small>best ${best}/100</small>` : ''}</span></span></button>`;
        }).join('') || '<div class="muted">Coming soon</div>'}</div>`).join('')}</div>
      <label class="teacher"><input type="checkbox" id="sel-all" ${Save.data.unlockAll ? 'checked' : ''}> 👩‍🏫 Teacher mode: unlock all stories</label></div>`;
    UI.show('select');
    $('#sel-back').onclick = () => Main.title();
    $$('.story-card:not(.locked)').forEach((b) => b.onclick = () => Main.play(b.dataset.id));
    $('#sel-all').onchange = (e) => { Save.data.unlockAll = e.target.checked; Save.save(); Main.select(); };
  },

  /* ---------- start a story ---------- */
  play(id) {
    const s = STORIES.find((x) => x.id === id);
    Sound.init(); Run.end();
    Rich.story = s;
    G = {
      story: s, time: s.start, loc: 'hq', phase: 'triage',
      clues: {}, asked: {}, talked: {}, docs: {}, docOpened: {}, photos: {}, visited: {},
      sc: { triage: 0, triageN: 0, qWrong: 0, qRight: 0, docRight: 0, docWrong: 0, boardWrong: 0, calls: 0 },
      xp: 0, badges: [], newWords: 0, late: false, streak: 0, bestStreak: 0, missed: new Set(), qTried: {},
    };
    UI.show('play');
    HUD.update();
    Desk.morning();
  },

  /* ---------- handbook ---------- */
  handbook(inGame) {
    const html = `<div class="handbook"><h2>📖 Reporter's Handbook</h2><div class="hb-tabs">${HANDBOOK.map((h, i) => `<button class="hb-tab ${i ? '' : 'on'}" data-i="${i}">${h.icon} ${h.title}</button>`).join('')}</div><div class="hb-body"></div></div>`;
    let root;
    if (inGame) root = UI.modal(html, { cls: 'wide paperbg' });
    else {
      $('#screen-page').innerHTML = `<div class="page"><div class="page-head"><button class="btn ghost" id="pg-back">❮ Back</button></div>${html}</div>`;
      UI.show('page'); $('#pg-back').onclick = () => Main.title();
      root = $('#screen-page');
    }
    const show = (i) => { $$('.hb-tab', root).forEach((t) => t.classList.toggle('on', +t.dataset.i === i)); $('.hb-body', root).innerHTML = `<h3>${HANDBOOK[i].icon} ${HANDBOOK[i].title}</h3>` + HANDBOOK[i].html; };
    $$('.hb-tab', root).forEach((t) => t.onclick = () => { Sound.play('paper'); show(+t.dataset.i); });
    show(0);
  },

  /* ---------- word bank ---------- */
  words() {
    let total = 0, got = 0;
    const blocks = STORIES.map((s) => {
      const ks = Object.keys(s.vocab); total += ks.length;
      const found = ks.filter((k) => Save.data.words[k]); got += found.length;
      const rows = found.map((k) => { const v = s.vocab[k]; return `<div class="wb-w"><b>${esc(v.w)}</b> <i>${esc(v.pos)}</i> ${UI.say(v.w)}<div>${esc(v.def)}</div><div class="tr-always">🇮🇩 ${esc(v.tr)}</div><div class="ex">“${esc(v.ex)}”</div></div>`; }).join('');
      const left = ks.length - found.length;
      return `<h3 class="wb-h">${s.icon} ${esc(s.title)} <small>${found.length}/${ks.length}</small></h3><div class="wb-grid">${rows}${left ? `<div class="wb-w locked">🔒 ${left} kata belum ditemukan</div>` : ''}</div>`;
    }).join('');
    $('#screen-page').innerHTML = `<div class="page"><div class="page-head"><button class="btn ghost" id="pg-back">❮ Back</button><h2>Word Bank</h2><div class="stars-total">${got}/${total}</div></div>
      <div class="w-intro">${UI.en('Tap the highlighted words in interviews and documents to collect them here.', 'Ketuk kata yang disorot dalam wawancara dan dokumen untuk mengumpulkannya di sini.')}</div>${blocks}</div>`;
    UI.show('page'); $('#pg-back').onclick = () => Main.title();
  },

  /* ---------- badges ---------- */
  badges() {
    $('#screen-page').innerHTML = `<div class="page"><div class="page-head"><button class="btn ghost" id="pg-back">❮ Back</button><h2>Badges</h2><div class="stars-total">${Object.keys(Save.data.badges).filter((k) => BADGES[k]).length}/${Object.keys(BADGES).length}</div></div>
      <div class="badges">${Object.entries(BADGES).map(([k, b]) => `<div class="badge ${Save.data.badges[k] ? 'on' : ''}"><span class="bd-ic">${b.icon}</span><b>${b.name}</b><small>${b.desc}</small>${Save.data.badges[k] ? '<em>✓ earned</em>' : ''}</div>`).join('')}</div>
      <h3>Ranks</h3><div class="ranks">${RANKS.map((r) => `<div class="rank ${Save.data.xp >= r.xp ? 'on' : ''}">${r.icon} <b>${r.name}</b><small>${r.xp} XP</small></div>`).join('')}</div></div>`;
    UI.show('page'); $('#pg-back').onclick = () => Main.title();
  },
};

/* ---------- first-time guide (Indonesian, skippable) ---------- */
const Guide = {
  PAGES: [
    ['hq', 'Kamu wartawan baru!', 'Pagi hari kabar-kabar masuk ke redaksi. Pilah dulu: mana yang <b>benar-benar berita</b>, dan apa <b>nilai beritanya</b>?'],
    ['flood:village', 'Liputan lapangan', 'Pilih tempat di <b>peta</b>. Wawancarai narasumber dengan <b>kata tanya yang tepat</b> dan baca dokumen. Setiap tindakan memakan waktu, jadi kembali sebelum <b>tenggat</b>.'],
    ['fire:police', 'Periksa fakta', 'Sematkan fakta di papan <b>5W+1H</b>. Tolak rumor! Unggahan tanpa sumber yang jelas belum tentu benar.'],
    ['robots:hall', 'Tulis dan terbitkan', 'Susun <b>headline → lead → background events → sources</b>. Tombol <b>ID</b> menampilkan terjemahan, dan kata bergaris kuning bisa diketuk.'],
  ],
  open(done) {
    let i = 0;
    const finish = () => { Save.data.guided = true; Save.save(); UI.dismiss(); if (done) done(); };
    const show = () => {
      const [art, h, t] = Guide.PAGES[i];
      const c = UI.modal(`<div class="guide"><div class="gd-art">${Art.scene(art, h)}</div><h3>${h}</h3><p>${t}</p>
        <div class="gd-dots">${Guide.PAGES.map((_, j) => `<i class="${j === i ? 'on' : ''}"></i>`).join('')}</div>
        <div class="row center"><button class="btn ghost" id="gd-skip">Lewati</button><button class="btn primary" id="gd-next">${i < Guide.PAGES.length - 1 ? 'Lanjut ▶' : 'Siap liputan! ▶'}</button></div></div>`, { close: false });
      $('#gd-skip', c).onclick = finish;
      $('#gd-next', c).onclick = (e) => { if (e.detail > 1) return; Sound.play('paper'); if (++i < Guide.PAGES.length) show(); else finish(); };
    };
    show();
  },
};

/* ---------- 5W Rush: 60-second classification sprint ---------- */
const Rush = {
  R: null,
  stop() { if (Rush.R) clearInterval(Rush.R.iv); Rush.R = null; },
  start() {
    Sound.init(); Rush.stop();
    const pool = RUSH_POOL.map(([t, w]) => ({ t, w }));
    // lead cards like "after …" or "… by …" can answer two questions, so they stay out
    STORIES.forEach((s) => s.write.lead.chunks.forEach((c) => { if (WS.includes(c.w) && !/^after\b| by /i.test(c.t)) pool.push({ t: c.t.replace(/[.,]$/, ''), w: c.w }); }));
    const R = Rush.R = { pool: shuffle(pool), i: 0, score: 0, combo: 0, time: 60, miss: [], iv: null };
    $('#screen-page').innerHTML = `<div class="page rush"><div class="page-head"><button class="btn ghost" id="pg-back">❮ Back</button><h2>⚡ 5W Rush</h2><div class="stars-total">Best: ${Save.data.rushBest}</div></div>
      <div class="rush-intro">${UI.en('A phrase appears. Which question does it answer? Who, what, when, where, why or how? You have 60 seconds!', 'Sebuah frasa muncul. Pertanyaan apa yang dijawabnya? Who, what, when, where, why, atau how? Waktumu 60 detik!')}<button class="btn primary huge" id="rush-go">Start ▶</button></div>
      <div class="rush-game hidden"><div class="rush-top"><span id="r-clock">⏱️ <b id="r-time">60</b></span><span>Score <b id="r-score">0</b></span><span id="r-combo"></span></div>
      <div class="rush-card" id="r-card"></div><div class="rush-fb" id="r-fb" aria-live="polite"></div><div class="rush-btns">${WS.map((w, i) => `<button class="rbtn" data-w="${w}" style="--wc:${W_INFO[w].c}">${w.toUpperCase()}<small>${i + 1}</small></button>`).join('')}</div></div></div>`;
    UI.show('page');
    $('#pg-back').onclick = () => { Rush.stop(); Music.stop(); Main.title(); };
    $('#rush-go').onclick = () => {
      $('.rush-intro').classList.add('hidden'); $('.rush-game').classList.remove('hidden');
      UI.fresh($('.rush-game'));
      Music.start('field');
      Rush.show(R);
      R.iv = setInterval(() => {
        if (document.hidden) return;
        R.time--; $('#r-time').textContent = R.time;
        if (R.time <= 10) { Sound.play('tick'); $('#r-clock').classList.add('low'); }
        if (R.time <= 0) Rush.end(R);
      }, 1000);
    };
    $$('.rbtn').forEach((b) => b.onclick = () => Rush.answer(R, b.dataset.w, b));
  },
  show(R) { if (R.i >= R.pool.length) { R.pool = shuffle(R.pool); R.i = 0; } const c = $('#r-card'); c.textContent = R.pool[R.i].t; c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); },
  answer(R, w, btn) {
    if (Rush.R !== R || !R.iv || R.time <= 0 || !btn) return;
    const it = R.pool[R.i], fb = $('#r-fb');
    if (w === it.w) { R.combo++; R.score += R.combo >= 5 ? 2 : 1; Sound.play('good'); btn.classList.add('flash-ok'); fb.innerHTML = ''; }
    else {
      R.combo = 0; R.miss.push(it); Sound.play('bad'); btn.classList.add('flash-bad'); $('#r-card').classList.add('shake');
      Review.miss('rush:' + it.w + ':' + it.t);
      fb.innerHTML = `✗ “${esc(it.t)}” → <b style="color:${W_INFO[it.w].c}">${it.w.toUpperCase()}</b> <span>(${esc(W_INFO[it.w].id)})</span>`;
    }
    setTimeout(() => { btn.classList.remove('flash-ok', 'flash-bad'); const c = $('#r-card'); if (c) c.classList.remove('shake'); }, 300);
    $('#r-score').textContent = R.score;
    $('#r-combo').textContent = R.combo >= 3 ? `🔥 x${R.combo}` : '';
    R.i++; Rush.show(R);
  },
  end(R) {
    Rush.stop(); Music.stop();
    const best = R.score > Save.data.rushBest;
    if (best) { Save.data.rushBest = R.score; Save.save(); }
    XP.add(R.score * 2);
    if (R.score >= 20) Badge.give('rush');
    Sound.play('fanfare');
    if (R.score >= 10) FX.confetti(R.score >= 20 ? 110 : 60);
    const c = UI.modal(`<h2>⚡ Time's up!</h2><div class="rp-total"><b>${R.score}</b> points ${best ? '· 🎉 New best!' : ''}</div><p>+${R.score * 2} XP</p>
      ${R.miss.length ? `<h4>Check these again:</h4><table class="w-sum">${R.miss.slice(0, 8).map((m) => `<tr><th style="color:${W_INFO[m.w].c}">${m.w.toUpperCase()}</th><td>${esc(m.t)}</td></tr>`).join('')}</table>` : '<div class="okbox">No mistakes. Amazing!</div>'}
      <div class="row center"><button class="btn ghost" id="ru-menu">Menu</button>${R.miss.length ? '<button class="btn" id="ru-fix">🩹 Latih kesalahan</button>' : ''}<button class="btn primary" id="ru-again">Play again</button></div>`, { close: false });
    $('#ru-menu', c).onclick = () => { UI.close(); Main.title(); };
    $('#ru-again', c).onclick = () => { UI.close(); Rush.start(); };
    const fx = $('#ru-fix', c); if (fx) fx.onclick = () => { UI.close(); Review.start(R.miss.map((m) => 'rush:' + m.w + ':' + m.t)); };
  },
};
/* number keys answer in 5W Rush */
document.addEventListener('keydown', (e) => {
  const R = Rush.R, n = '123456'.indexOf(e.key);
  if (!R || !R.iv || n < 0 || e.ctrlKey || e.metaKey || document.body.dataset.screen !== 'page') return;
  Rush.answer(R, WS[n], $$('.rbtn')[n]);
});

/* start as soon as the page is parsed: waiting for "load" left the screen blank while web fonts downloaded */
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', Main.init);
else Main.init();
