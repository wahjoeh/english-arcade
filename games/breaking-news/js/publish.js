'use strict';
/* ============================================================
   PUBLISH: printing press, TV broadcast, front page, report card
   ============================================================ */
const Publish = {
  start() {
    if (G.phase === 'publish') return;
    G.phase = 'publish';
    Music.stop();
    Publish.score();
    Sound.play('press');
    UI.goal('🎯 Beritamu sedang dicetak…');
    UI.phase(`<div class="press">${Art.press()}<h2>Printing…</h2><p>The presses are rolling!</p></div>`);
    Run.later(() => Publish.tv(), 2400);
  },
  score() {
    const s = G.story, sc = G.sc;
    const n = Object.keys(G.talked).length;
    const official = Object.keys(G.talked).some((k) => s.sources[k].type === 'official');
    const trueFound = WS.filter((w) => G.clues[Board.trueKey(w)]).length;
    const left = s.deadline - G.returnTime;
    const cat = {
      sense: { name: 'News sense', icon: '📮', max: 10, v: 7 * (sc.triage / Math.max(1, G.tips.length)) + 3 * (sc.photo || 0), note: 'tip sorting & photo' },
      invest: { name: 'Investigation', icon: '🎙️', max: 15, v: 5 * Math.min(n, 3) / 3 + (official ? 2 : 0) + 8 * Math.max(0, trueFound - sc.calls * 0.5) / 6, note: `${n} sources, ${trueFound}/6 key facts` },
      accuracy: { name: 'Accuracy', icon: '🔍', max: 20, v: 16 * (sc.board || 0) + (sc.fakePinned || sc.hoaxQuoted ? 0 : 4), note: sc.fakePinned || sc.hoaxQuoted ? 'you tried to use a rumour' : 'no rumours used' },
      structure: { name: 'Structure', icon: '🧱', max: 20, v: 12 * (sc.lead ? sc.lead.score : 0) + 8 * (sc.bgOrder || 0), note: sc.lead && sc.lead.mode === 'own' ? 'lead in your own words' : 'lead built with cards' },
      language: { name: 'Language', icon: '✍️', max: 25, v: 5 * (sc.headline || 0) + 6 * (sc.bgVerbs || 0) + 7 * (sc.quotes || 0) + 7 * (sc.copy || 0), note: 'headline, verbs, quotes, vocabulary' },
      deadline: { name: 'Deadline', icon: '⏰', max: 10, v: G.late ? 0 : left >= 60 ? 10 : 4 + 6 * left / 60, note: G.late ? 'late!' : dur(left) + ' to spare' },
    };
    let total = 0;
    Object.values(cat).forEach((c) => { c.v = Math.round(clamp(c.v, 0, c.max)); total += c.v; });
    const stars = total >= 88 ? 3 : total >= 72 ? 2 : total >= 55 ? 1 : 0;
    G.result = { cat, total, stars };
    const id = s.id, prevStars = Save.data.stars[id] || 0;
    G.result.newBest = Save.data.best[id] != null && total > Save.data.best[id];
    Save.data.stars[id] = Math.max(prevStars, stars);
    Save.data.best[id] = Math.max(Save.data.best[id] || 0, total);
    Save.save();
    XP.add(40 + stars * 30 + (stars > prevStars ? 20 : 0));
    Badge.give('first');
    if (stars === 3) Badge.give('star3');
    if (s.desk === 3 && !sc.fakePinned && !sc.hoaxQuoted) Badge.give('hoax');
    if (STORIES.every((x) => (Save.data.stars[x.id] || 0) === 3)) Badge.give('pulitzer');
  },

  /* the story's photo, or a plain graphic with the newsroom when none was taken */
  picture(cls) {
    const s = G.story, A = G.w.art;
    return A.photo ? Art.place(s.id, A.photo, cls) : Art.scene('hq', 'The Harapan Herald newsroom', cls);
  },

  /* ---------- TV ---------- */
  tv() {
    const s = G.story, A = G.w.art, run = G;
    const others = shuffle(TIP_POOL.filter((t) => t.news)).slice(0, 4).map((t) => t.t);
    // the anchor reads the headline, the lead and the first background event
    const spoken = [A.headline + '.', A.lead].concat((A.background || []).slice(0, 1));
    const who = Save.data.name ? `Our reporter ${Save.data.name}` : 'Our reporter';
    UI.goal('📺 Beritamu disiarkan di TV!');
    UI.phase(`<div class="tv">
      <div class="tv-screen">
        <div class="tv-bg"><div class="tv-logo">HTV<small>HARAPAN</small></div><div class="tv-city"></div></div>
        <div class="tv-anchor">${avatar(ANCHOR.look)}<div class="desk"></div></div>
        <div class="tv-live"><i></i> LIVE</div>
        <div class="tv-photo">${Publish.picture()}</div>
        <div class="tv-l3"><div class="bn">BREAKING NEWS</div><div class="hl">${esc(A.headline)}</div></div>
        <div class="tv-ticker"><span>${[A.headline].concat(others).map(esc).join(' &nbsp;◆&nbsp; ')}</span></div>
      </div>
      <div class="tv-cap">🎙️ <i>Good evening. This is Harapan Evening News. Breaking news tonight.</i> ${spoken.map((t, i) => `<span data-l="${i}">${esc(t)}</span>`).join(' ')} <i>${esc(who)} has the full story in tomorrow's Harapan Herald.</i></div>
      <div class="row center"><button class="btn ghost" id="tv-skip">Skip ▶</button></div></div>`);
    Sound.play('sting');
    let gone = false;
    const done = () => { if (gone || G !== run) return; gone = true; Voice.stop(); Publish.paper(); };
    $('#tv-skip').onclick = done;
    const read = (i) => {
      if (gone || G !== run) return;
      $$('.tv-cap span').forEach((x) => x.classList.toggle('on', +x.dataset.l === i));
      if (i >= spoken.length) { Run.later(done, 1500); return; }
      Voice.say(spoken[i], 0.95, () => Run.later(() => read(i + 1), 250));
    };
    Run.later(() => {
      if (gone || !$('.tv-anchor')) return;
      $('.tv-anchor').classList.add('talk');
      if (Voice.ok) read(0);
      else Run.later(done, 9000);
    }, 1500);
    Run.later(() => { if (!gone && !(Voice.ok && Voice.speaking())) done(); }, 45000);
  },

  /* ---------- newspaper ---------- */
  paper() {
    const s = G.story, A = G.w.art, R = G.result;
    Sound.play('paper');
    const d = new Date();
    const date = d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    const other = STORIES.filter((x) => x.id !== s.id).slice(0, 3);
    UI.goal('🎯 Halaman depanmu! Cek strukturnya, lalu lihat penilaian redaktur');
    UI.phase(`<div class="paper-wrap">
      <article class="newspaper">
        <header class="masthead"><div class="mh-side">No. ${1000 + rand(8999)}<br>Rp5.000</div><h1>The Harapan Herald</h1><div class="mh-side r">${esc(date)}<br>Kota Harapan</div></header>
        <div class="mh-line">FACTS FIRST · SINCE 1952</div>
        <h2 class="np-head">${esc(A.headline)}</h2>
        <div class="np-by"><span class="np-av">${avatar(myLook(), { bg: '#e8e0cc' })}</span>By <b>${esc(Save.data.name || 'Junior Reporter')}</b>, Harapan Herald reporter</div>
        <div class="np-cols">
          <div class="np-main">
            <figure class="np-photo"><div class="ph">${Publish.picture()}</div>${A.photo ? `<figcaption>${esc(A.photo.photo.cap)} <i>(Photo: ${esc(Save.data.name || 'Herald')})</i></figcaption>` : `<figcaption>${esc(s.title)}</figcaption>`}</figure>
            <p class="np-lead"><b>KOTA HARAPAN —</b> ${esc(A.lead)}</p>
            ${(A.background || []).length ? `<p>${esc(A.background.join(' '))}</p>` : ''}
            ${(A.quotes || []).map((q) => `<p>${esc(q)}</p>`).join('')}
          </div>
          <aside class="np-side"><h4>INSIDE TODAY</h4>${other.map((o) => `<div class="np-teaser">${o.icon} ${esc(o.title)}</div>`).join('')}<h4>WEATHER</h4><div class="np-teaser">⛅ 31°C · light rain later</div>
            <div class="np-labels"><h4>STRUCTURE</h4><span class="lb nw">1. Newsworthy event</span><span class="lb bg">2. Background events</span><span class="lb src">3. Sources</span></div></aside>
        </div>
        <div class="np-stars" aria-label="${R.stars} dari 3 bintang">${'★'.repeat(R.stars)}${'☆'.repeat(3 - R.stars)}</div>
      </article>
      <div class="row center np-actions"><button class="btn" id="np-labels" aria-pressed="false">🏷️ Show structure labels</button><button class="btn" id="np-say">🔊 Read aloud</button><button class="btn primary big" id="np-go">Editor's report ▶</button></div></div>`);
    $('#np-labels').onclick = () => { const on = $('.newspaper').classList.toggle('labels'); $('#np-labels').setAttribute('aria-pressed', on); Sound.play('click'); if (on) $('.np-labels').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
    $('#np-say').onclick = () => Voice.say(`${A.headline}. ${A.lead} ${(A.background || []).join(' ')} ${(A.quotes || []).join(' ')}`);
    $('#np-go').onclick = () => { Voice.stop(); Publish.report(); };
  },

  /* ---------- report card ---------- */
  report() {
    const s = G.story, R = G.result;
    const msg = R.stars === 3 ? 'Front-page perfect! Readers loved it.' : R.stars === 2 ? 'Solid reporting. A few fixes and it would be perfect.' : R.stars === 1 ? 'We printed it, but it needed a lot of editing.' : 'This story needs much more work. Try again!';
    const msgTr = R.stars === 3 ? 'Sempurna untuk halaman depan! Pembaca menyukainya.' : R.stars === 2 ? 'Liputan yang bagus. Sedikit perbaikan lagi pasti sempurna.' : R.stars === 1 ? 'Sudah dicetak, tapi perlu banyak penyuntingan.' : 'Berita ini perlu banyak perbaikan. Coba lagi!';
    const views = Math.round((R.total * R.total * 3.1 + rand(900)) / 10) * 10;
    const idx = STORIES.indexOf(s);
    const nextS = STORIES.slice(idx + 1).find((x) => Main.unlocked(x));
    const tips = [];
    const tip = (en, id) => tips.push(`${esc(en)}<div class="tr-always">${esc(id)}</div>`);
    if (G.sc.fakePinned || G.sc.hoaxQuoted) tip('Check where each fact comes from. Social-media posts and anonymous messages need confirmation.', 'Periksa asal setiap fakta. Unggahan media sosial dan pesan anonim perlu dikonfirmasi.');
    if (G.sc.lead && G.sc.lead.mode === 'guided') tip('Try writing the lead in your own words next time (who + what + when + where + why).', 'Lain kali coba tulis lead dengan kata-katamu sendiri.');
    if (G.late) tip('Watch the clock: skip questions that do not help your story.', 'Perhatikan jam: lewati pertanyaan yang tidak membantu beritamu.');
    if (G.sc.qWrong >= 3) tip('Read the goal first, then pick the question word: when = time, where = place, why = reason, how = way.', 'Baca tujuannya dulu, baru pilih kata tanyanya.');
    if ((G.sc.bgVerbs || 0) < 1) tip('Review verb forms: simple past, passive (was/were + V3) and past perfect (had + V3).', 'Ulangi bentuk kata kerja: simple past, pasif, dan past perfect.');
    if ((G.sc.copy || 0) < 1) tip('Review the story words in your Word Bank.', 'Ulangi kosakata berita di Word Bank.');
    if (Object.keys(G.talked).length < 3) tip('Interview at least three sources, including an official.', 'Wawancarai minimal tiga narasumber, termasuk pejabat resmi.');
    const next = R.stars < 3 ? [55, 72, 88][R.stars] : 0;
    const missed = Array.from(G.missed).filter((id) => Review.all()[id] && Review.build(id));
    UI.goal('');
    UI.phase(`<div class="report">
      <div class="rp-card">
        <div class="rp-head">${avatar(EDITOR.look, { bg: '#f1e7d2' })}<div><h2>Editor's Report</h2><div class="sub">${esc(s.icon + ' ' + s.title)}</div>${UI.en(msg, msgTr)}</div></div>
        <div class="rp-stars" aria-label="${R.stars} dari 3 bintang">${[0, 1, 2].map((i) => `<span class="${i < R.stars ? 'on' : ''}" style="animation-delay:${0.3 + i * 0.35}s">★</span>`).join('')}</div>
        <div class="rp-total"><b>0</b>/100 <small>· 👁️ ${views.toLocaleString('en')} readers online</small>${R.newBest ? '<em class="rp-best">New best!</em>' : ''}</div>
        ${next ? `<div class="rp-next-star">${next - R.total} poin lagi untuk bintang ke-${R.stars + 1}</div>` : ''}
        <div class="rp-cats">${Object.values(R.cat).map((c) => `<div class="rp-cat ${c.v / c.max < 0.7 ? 'weak' : ''}"><span>${c.icon} ${c.name}<small>${esc(c.note)}</small></span><div class="bar"><i style="width:${100 * c.v / c.max}%"></i></div><b>${c.v}/${c.max}</b></div>`).join('')}</div>
        <div class="rp-xp">⭐ +${G.xp} XP this story · ${rankOf(Save.data.xp).icon} ${rankOf(Save.data.xp).name} (${Save.data.xp} XP)${G.bestStreak > 2 ? ` · 🔥 best streak ×${G.bestStreak}` : ''}${G.newWords ? ` · 📚 ${G.newWords} new words` : ''}</div>
        ${G.badges.length ? `<div class="rp-badges">${G.badges.map((b) => `<span title="${esc(BADGES[b].desc)}">${BADGES[b].icon} ${esc(BADGES[b].name)}</span>`).join('')}</div>` : ''}
        ${tips.length ? `<div class="rp-tips"><b>💡 Editor's tips</b><ul>${tips.map((t) => `<li>${t}</li>`).join('')}</ul></div>` : ''}
        ${missed.length ? `<button class="btn wide rp-fix" id="rp-fix">🩹 Latih ${missed.length} jawaban yang tadi salah</button>` : ''}
        <div class="row center"><button class="btn ghost" id="rp-again">↺ Play again</button><button class="btn" id="rp-board">📋 Assignments</button>${nextS ? `<button class="btn primary" id="rp-next">Next story: ${esc(nextS.title)} ▶</button>` : ''}</div>
      </div></div>`);
    // count the score up while the stars pop
    const out = $('.rp-total b');
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) out.textContent = R.total;
    else {
      let t = 0; const step = () => { if (!out.isConnected) return; t = Math.min(1, t + 0.03); out.textContent = Math.round(R.total * (1 - (1 - t) ** 3)); if (t < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
      Run.later(() => { out.textContent = R.total; }, 1500);
    }
    if (R.stars) Run.later(() => Sound.play('fanfare'), 400);
    if (R.stars >= 2) Run.later(() => FX.confetti(R.stars === 3 ? 140 : 70), 900);
    $('#rp-again').onclick = () => Main.play(s.id);
    $('#rp-board').onclick = () => Main.select();
    if (nextS) $('#rp-next').onclick = () => Main.play(nextS.id);
    const fx = $('#rp-fix'); if (fx) fx.onclick = () => { Run.end(); Review.start(missed); };
  },
};
