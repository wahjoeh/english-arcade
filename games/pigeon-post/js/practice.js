'use strict';
/* ============================================================
   PRACTICE MY MISTAKES ("Kotak Latihan")
   Every missed item is remembered by a key and asked again until
   it has been answered right twice in a row. Never touches stars.
   Keys:  q:day.task.i  question     f:day.task.part  mend fix
          d:day.task    who is it for i:flaw | i:ok    inspection
          p:part        letter part   w:check          Write Back
          r:bin         Sorting Rush
   ============================================================ */
const Mist = {
  miss(key) {
    if (!key) return;
    const all = Save.data.mist, m = all[key] || { n: 0 };
    all[key] = { n: m.n + 1, c: 0, t: Date.now() }; Save.save();
  },
  /* returns true when the item has just been mastered */
  hit(key) {
    const m = Save.data.mist[key]; if (!m) return false;
    m.c = (m.c || 0) + 1;
    const done = m.c >= 2;
    if (done) { delete Save.data.mist[key]; Save.data.fixed = (Save.data.fixed || 0) + 1; if (Save.data.fixed >= 10) award('mender'); }
    Save.save();
    return done;
  },
  list(keys) {
    const all = Save.data.mist;
    return Object.keys(all).filter((k) => (!keys || keys.includes(k)) && this.make(k)).sort((a, b) => (all[a].c || 0) - (all[b].c || 0) || all[b].n - all[a].n || (all[a].t || 0) - (all[b].t || 0));
  },
  task(ref) { const [d, t] = ref.split('.'), day = DAYS.find((x) => x.id === d); return day && day.tasks[+t] ? { day, task: day.tasks[+t] } : null; },
  /* key -> { kicker, q, tr, opts, notes, letter?, voice?, show? } or null if the content no longer exists */
  make(key) {
    const [kind, ref] = [key.slice(0, 1), key.slice(2)];
    if (kind === 'q') {
      const x = this.task(ref), q = x && x.task.qs && x.task.qs[+ref.split('.')[2]]; if (!q) return null;
      return { day: x.day, kicker: '📖 Day ' + x.day.n, q: q.q, tr: q.qId, opts: q.opts, notes: !!q.notes, letter: x.task.letter || null, voice: x.task.type === 'voice' ? x.task : null };
    }
    if (kind === 'd') {
      const x = this.task(ref); if (!x || x.task.type !== 'deliver') return null;
      const others = shuffle(Object.keys(VILLAGERS).filter((v) => v !== x.task.to)).slice(0, 3);
      return { day: x.day, kicker: '🗺️ Read & Deliver', q: 'Who is this letter for?', tr: 'Untuk siapa surat ini?', letter: x.task.letter,
        opts: [x.task.to, ...others].map((v) => ({ t: VILLAGERS[v].name + ' · ' + VILLAGERS[v].job, ok: v === x.task.to, why: v === x.task.to ? x.task.clue : VILLAGERS[v].aboutId + ' Tidak cocok dengan petunjuk di surat.' })) };
    }
    if (kind === 'f') {
      const x = this.task(ref), p = x && x.task.type === 'mend' && x.task.letter.parts[+ref.split('.')[2]]; if (!p || !p.fix) return null;
      const seg = (p.t.match(/\{([^}]+)\}/) || [])[1] || '';
      return { day: x.day, kicker: '🩹 Mend the Letter', q: `What should replace “${seg}”?`, tr: 'Apa pengganti yang tepat?', show: letterText(p.t, { fault: true }), opts: p.fix.opts };
    }
    if (kind === 'i') {
      if (ref !== 'ok' && !FLAWS[ref]) return null;
      const pool = []; DAYS.forEach((d) => d.tasks.forEach((t) => { if (t.type === 'inspect') t.letters.forEach((L) => { if (ref === 'ok' || flawCan(L, ref)) pool.push(L); }); }));
      const L = ref === 'ok' ? cloneL(pick(pool)) : applyFlaw(pick(pool), ref);
      const can = Object.keys(FLAWS).filter((f) => f !== ref && (ref === 'ok' || f !== 'no-date' || L.form === 'letter'));
      const names = shuffle(can).slice(0, ref === 'ok' ? 3 : 2);
      const opts = [...(ref === 'ok' ? [] : [ref]), ...names].map((f) => ({ t: 'RETURN · ' + FLAWS[f].name, ok: f === ref, why: f === ref ? FLAWS[f].why : 'Bukan itu masalahnya. ' + (ref === 'ok' ? 'Surat ini sudah benar.' : 'Cek lagi setiap bagiannya.') }));
      opts.push({ t: 'SEND · Nothing is wrong', ok: ref === 'ok', why: ref === 'ok' ? 'Benar: sapaan akrab, salam penutup informal, nama, dan urutannya tepat.' : 'Masih ada yang salah di surat ini.' });
      return { kicker: '🔍 Inspection Desk', q: 'Check this letter. What do you do?', tr: 'Periksa surat ini. Apa yang kamu lakukan?', opts, letter: L };
    }
    if (kind === 'p') {
      if (!PARTS[ref]) return null;
      const pool = []; DAYS.forEach((d) => d.tasks.forEach((t) => { if (t.type === 'anatomy') t.letter.parts.forEach((p, i) => { if (p.p === ref) pool.push([t.letter, i]); }); }));
      if (!pool.length) return null;
      const [L, i] = pick(pool), others = shuffle(ORDER.filter((k) => k !== ref && k !== 'address')).slice(0, 3);
      return { kicker: '🧩 Letter Anatomy', q: 'Which part of the letter is the highlighted line?', tr: 'Bagian surat apakah baris yang disorot?', letter: L, mark: i,
        opts: [ref, ...others].map((k) => ({ t: PARTS[k].name, ok: k === ref, why: PARTS[k].d })) };
    }
    if (kind === 'w') {
      const list = WRITE_DRILLS[ref]; if (!list) return null;
      const q = pick(list);
      return { kicker: '✍️ Write Back', q: q.q, tr: q.qId, opts: q.opts, notes: true };
    }
    if (kind === 'r') {
      if (!BINS[ref]) return null;
      const c = pick(RUSH_CARDS.filter((x) => x[1] === ref)), others = shuffle(Object.keys(BINS).filter((k) => k !== ref)).slice(0, 3);
      return { kicker: '⚡ Sorting Rush', q: 'What is this letter for?', tr: 'Surat ini untuk apa?', show: '“' + esc(c[0]) + '”',
        opts: [ref, ...others].map((k) => ({ t: BINS[k].name, ok: k === ref, why: k === ref ? 'Tepat: ini surat ' + BINS[k].id + '.' : 'Bukan surat ' + BINS[k].id + '.' })) };
    }
    return null;
  },
};

const Practice = {
  run: 0,
  async start(keys) {
    cleanupDay(); G = null; Village.unmount();
    const my = ++this.run, scr = $('#screen-drill');
    const queue = Mist.list(keys).slice(0, 8);
    if (!queue.length) { showHub(); UI.toast('🌱 Nothing to practise right now. Great!'); return; }
    let right = 0, mastered = 0, asked = 0, total = queue.length; const again = {};
    scr.innerHTML = `<header class="rush-top drill-top"><button class="hbtn" id="dr-x">❮ <span>Village</span></button><h2>🌱 Practice my mistakes</h2><span class="dr-n" aria-live="polite"></span></header>
      <div class="d-bar dr-bar"><i style="width:0"></i></div><p class="small dr-help">Jawab benar 2× berturut-turut dan soalnya keluar dari daftar. Tidak mengubah bintangmu.</p><main id="drill"></main>`;
    UI.show('drill'); Music.setMood('calm');
    $('#dr-x').onclick = () => { this.run++; Voice.stop(); showHub(); };
    const root = $('#drill');
    while (queue.length) {
      const key = queue.shift(), it = Mist.make(key);
      if (!it) { total--; continue; }
      asked++;
      Rich.day = it.day || null;
      $('.dr-n', scr).textContent = `${Math.min(asked, total)} / ${total}`;
      $('.dr-bar i', scr).style.width = ((asked - 1) / total * 100) + '%';
      root.innerHTML = ''; window.scrollTo(0, 0);
      if (it.letter) {
        const h = renderLetter(it.letter);
        root.insertAdjacentHTML('beforeend', `<details class="card reread dr-letter" open><summary>📜 The letter</summary>${h}</details>`);
        if (it.mark != null) { const lp = $(`.lp[data-i="${it.mark}"]`, root); if (lp) { lp.classList.add('spot'); const lt = $('.dr-letter .ltr', root); lt.scrollTop = Math.max(0, lp.offsetTop - 60); } }
      }
      if (it.show) root.insertAdjacentHTML('beforeend', `<div class="fc dr-show">${it.show}</div>`);
      if (it.voice) this.voice(root, it.voice);
      const before = !!Save.data.mist[key];
      const r = await ask(root, { kicker: it.kicker, q: it.q, tr: it.tr, opts: it.opts, notes: it.notes, key });
      if (my !== this.run) return;
      Voice.stop();
      if (r.s === 2) { right++; if (before && !Save.data.mist[key]) mastered++; } else {
        again[key] = (again[key] || 0) + 1;
        if (again[key] < 3) { queue.push(key); total++; } // comes back at the end of this round
      }
    }
    $('.dr-bar i', scr).style.width = '100%';
    const left = Mist.list().length, coins = mastered * 2;
    addXP(right * 4); if (coins) addCoins(coins);
    Sound.play(mastered ? 'fanfare' : 'chime'); if (mastered) UI.confetti(40);
    root.innerHTML = `<div class="card center pop-in dr-end">${coco(mastered ? 'love' : 'happy', 'xl')}
      <h2>${mastered ? `${mastered} mistake${mastered > 1 ? 's' : ''} mastered!` : 'Good practice!'}</h2>
      <p>${right} right answer${right === 1 ? '' : 's'} · +${right * 4} XP${coins ? ` · +${coins} 🪙` : ''}</p>
      <p>${left ? `Masih ada <b>${left}</b> soal di daftar latihanmu. Jawab benar sekali lagi supaya hilang.` : 'Daftar latihanmu kosong. Hebat!'}</p>
      <div class="row-btns center"><button class="btn ghost" id="dr-hub">🏘️ Village</button>${left ? '<button class="btn primary" id="dr-more">Practice again ›</button>' : ''}</div></div>`;
    TapGuard.hit(); window.scrollTo(0, 0);
    $('.dr-n', scr).textContent = '';
    $('#dr-hub').onclick = showHub;
    const m = $('#dr-more'); if (m) m.onclick = () => this.start();
  },
  voice(root, t) {
    const V = VILLAGERS[t.from], box = document.createElement('div');
    box.className = 'card dr-voice';
    box.innerHTML = `${face(t.from)}<div><b>${esc(V.name)}</b><small>voice message</small></div>${Voice.ok ? '<button class="btn sm primary dv-p">▶ Play</button>' : ''}<details ${Voice.ok ? '' : 'open'}><summary>📝 Transcript</summary><p>${Rich.html(t.msg)}</p></details>`;
    root.appendChild(box);
    const p = $('.dv-p', box); if (p) p.onclick = () => Voice.say(t.msg, { gender: V.g, pitch: V.pitch, rate: 0.9 });
  },
};
