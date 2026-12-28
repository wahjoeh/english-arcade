'use strict';
/* ============================================================
   STAGE 5 · THE JOB INTERVIEW
   choose answers (speaking), say them aloud (pronunciation via
   speech recognition), build a STAR answer
   ============================================================ */
STAGE.interview = {
  run(root, done) {
    const run = G, job = run.job, iv = job.interview, c = job.contact;
    const flow = [
      { kind: 'q', d: IQ.greet }, { kind: 'q', d: IQ.about }, { kind: 'q', d: iv.whyUs },
      { kind: 'q', d: pick([IQ.strength, IQ.weakness]) }, { kind: 'star' }, { kind: 'q', d: iv.situation },
      ...(iv.extra || []).map((d) => ({ kind: 'q', d })), { kind: 'q', d: pick([IQ.future, IQ.hire]) },
      { kind: 'q', d: IQ.ask }, { kind: 'q', d: IQ.close },
    ];
    let imp = 50, allBest = true;
    root.innerHTML = `<div class="split iv">
      <div class="pane-l"><div class="room" style="--jc:${job.color}">
        ${scene(job)}
        <div class="r-boss" id="boss">${avatar(c.look, { mood: 'smile' })}</div>
        <div class="r-desk"><div class="r-plate">${esc(fill('{contactFull}'))}<small>${esc(c.title)}</small></div></div>
        <div class="r-me">${avatar(myLook(), { mood: 'smile' })}</div>
        <div class="imp"><span>Impression</span><div class="imp-bar"><i id="imp-i" style="width:50%"></i></div><b id="imp-n"></b></div>
        <div class="q-count" id="q-count"></div>
      </div></div>
      <div class="pane-r scroll"><div class="iv-panel card" id="iv-p"></div></div></div>`;
    const P = $('#iv-p', root), boss = $('#boss', root), pane = P.parentElement;
    const mood = (m) => { boss.innerHTML = avatar(c.look, { mood: m }); boss.classList.remove('nod', 'shake'); void boss.offsetWidth; boss.classList.add(m === 'frown' ? 'shake' : 'nod'); };
    const setImp = (d) => {
      imp = clamp(imp + d, 0, 100);
      const lv = imp >= 80 ? 3 : imp >= 60 ? 2 : imp >= 40 ? 1 : 0;
      $('#imp-i', root).style.width = imp + '%';
      $('#imp-i', root).style.background = ['#ef476f', '#f4a100', '#7cc37a', '#21b573'][lv];
      $('#imp-n', root).innerHTML = `${moodFace(lv)}<span>${['Poor', 'OK', 'Good', 'Great'][lv]}</span>`;
    };
    const bubble = (text, tr) => `<div class="iv-q pop-in"><div class="iv-who">${esc(fill('{contact}'))}</div>${UI.en(text, tr)}<button class="say" id="iv-say" aria-label="Listen again">${icon('sound')}</button></div>`;
    const ask = (q) => {
      freshTask(P, `${bubble(fill(q.q), q.tr && fill(q.tr))}<div id="iv-a"></div>`);
      $('#iv-say', P).onclick = () => Voice.say(fill(q.q), { gender: c.g, rate: 0.85 });
      Voice.say(fill(q.q), { gender: c.g });
      return $('#iv-a', P);
    };

    let qi = 0;
    const next = () => {
      if (qi >= flow.length) { finish(); return; }
      $('#q-count', root).textContent = `Question ${qi + 1} / ${flow.length}`;
      const f = flow[qi++];
      mood('smile');
      if (f.kind === 'star') star(); else question(f.d);
    };

    const question = (q) => {
      const A = ask(q);
      const opts = offerMixed(q.options);
      let answered = false;
      A.innerHTML = `<div class="you-say">Your answer</div><div class="opts">${opts.map((o, i) => `<button class="opt" data-i="${i}" data-key="${i + 1}">${esc(fill(o.t))}</button>`).join('')}</div><div class="task-fb" aria-live="polite"></div>`;
      $$('.opt', A).forEach((b) => b.onclick = () => {
        if (answered) return;
        answered = true;
        Voice.stop();
        const o = opts[+b.dataset.i], best = q.options.find((x) => x.s === 2);
        $$('.opt', A).forEach((x, i) => { x.disabled = true; if (opts[i].s === 2) x.classList.add('ok'); });
        if (o.s < 2) {
          b.classList.add(o.s ? 'meh' : 'no'); allBest = false;
          run.miss({ where: 'Interview · ' + job.company, q: fill(q.q), a: fill(best.t), y: fill(o.t), why: o.why, wrong: shuffle(q.options.filter((x) => x.s < 2)).slice(0, 3).map((x) => fill(x.t)) });
        }
        run.add('speaking', o.s, 2);
        mood(o.s === 2 ? 'happy' : o.s === 1 ? 'neutral' : 'frown');
        setImp(o.s === 2 ? 9 : o.s === 1 ? 0 : -12);
        Sound.play(o.s === 2 ? 'good' : o.s === 1 ? 'ok' : 'bad');
        const fbEl = $('.task-fb', A);
        fbEl.innerHTML = UI.fb(o.s === 2 ? 'good' : o.s === 1 ? 'part' : 'bad', `<span lang="id">${esc(o.why)}</span>`);
        UI.nextBtn(fbEl, q.speak ? 'Now say it out loud' : 'Next question', () => (q.speak ? speakIt(fill(best.t), o.s < 2) : next()));
      });
    };

    /* say the best answer aloud */
    const speakIt = (target, wasWrong) => {
      let best = 0, fails = 0, over = false;
      const A = $('#iv-a', P);
      const words = target.split(/\s+/);
      const g = myLook().fem ? 'f' : 'm';
      const canMic = Mic.supported && !Mic.blocked;
      A.innerHTML = `<div class="speak pop-in"><div class="task-k">${icon('mic')}<span>Speaking practice${wasWrong ? ': say the <b>best</b> answer' : ''}</span></div>
        <div class="sp-target" id="sp-t">${words.map((w) => `<span>${esc(w)}</span>`).join(' ')}</div>
        <div class="sp-heard" id="sp-h" aria-live="polite">${canMic ? '<span lang="id">Ketuk “Speak”, lalu baca kalimatnya dengan jelas dan tidak terlalu cepat.</span>' : '<span lang="id">Mikrofon tidak bisa dipakai di sini. Ketuk “Listen”, baca kalimatnya keras-keras, lalu ketuk “I said it”.</span>'}</div>
        <div class="row-btns">
          <button class="btn ghost" id="sp-l">${icon('sound')} Listen</button>
          <button class="btn mic" id="sp-m"${canMic ? '' : ' hidden'}>${icon('mic')} Speak</button>
          <button class="btn ${canMic ? 'ghost' : 'mic'}" id="sp-self"${canMic ? ' hidden' : ''}>${icon('check')} I said it</button>
          <button class="btn ghost" id="sp-skip">Skip</button></div>
        <div class="sp-score" id="sp-s"></div></div>`;
      pane.scrollTop = 0;
      const heardEl = $('#sp-h', A), mic = $('#sp-m', A), self = $('#sp-self', A);
      const finishSpeak = (pts) => {
        if (over) return;
        over = true; Mic.abort();
        run.add('speaking', pts, 3); setImp(pts >= 2 ? 5 : 0); next();
      };
      const setMic = (rec) => { mic.classList.toggle('rec', rec); mic.innerHTML = rec ? `${icon('stop')} Listening… tap to stop` : `${icon('mic')} Try again`; };
      $('#sp-l', A).onclick = () => Voice.say(target, { gender: g, rate: 0.85 });
      $('#sp-skip', A).onclick = () => finishSpeak(best);
      self.onclick = () => { Sound.play('good'); finishSpeak(Math.max(best, 2)); };
      mic.onclick = () => {
        if (mic.classList.contains('rec')) { Mic.stop(); return; }
        Voice.stop(); Sound.play('mic'); setMic(true);
        heardEl.textContent = 'Listening…';
        Mic.listen((txt) => { if (!run.dead && !over) heardEl.textContent = '“' + txt + '”'; }, (txt, err) => {
          if (run.dead || over) return;
          setMic(false);
          if (err && err !== 'no-speech' && err !== 'aborted') {
            fails++; self.hidden = false;
            const blocked = ['not-allowed', 'network', 'service-not-allowed', 'audio-capture', 'language-not-supported'].includes(err);
            heardEl.innerHTML = `<span lang="id">${err === 'not-allowed' ? 'Izin mikrofon ditolak.' : 'Mikrofon tidak bisa dipakai (' + esc(err) + ').'} ${blocked ? 'Baca keras-keras, lalu ketuk “I said it”.' : 'Coba lagi, atau ketuk “I said it”.'}</span>`;
            if (blocked) { Mic.blocked = true; mic.hidden = true; }
            return;
          }
          if (!txt) { fails++; self.hidden = false; heardEl.innerHTML = '<span lang="id">Suaramu belum terdengar. Coba lagi lebih keras, atau baca lalu ketuk “I said it”.</span>'; return; }
          const m = speechAlign(target, txt), pct = Math.round(m.score * 100);
          $$('#sp-t span', A).forEach((s, i) => s.classList.toggle('hit', !!m.hits[i]));
          const pts = pct >= 85 ? 3 : pct >= 65 ? 2 : pct >= 40 ? 1 : 0;
          if (pct >= 85 && best < 3) { Save.data.clearVoice = (Save.data.clearVoice || 0) + 1; Save.save(); if (Save.data.clearVoice >= 3) award('voice'); }
          if (pts < 2) { fails++; if (fails >= 2) self.hidden = false; }
          best = Math.max(best, pts);
          Sound.play(pts >= 2 ? 'good' : 'ok');
          const sEl = $('#sp-s', A);
          sEl.innerHTML = `<div class="sp-meter"><i style="width:${pct}%"></i></div><div class="sp-line"><b>${pct}%</b> <span>${pct >= 85 ? 'Excellent pronunciation!' : pct >= 65 ? 'Good! Highlighted words were clear.' : 'Keep practising. Listen and try again.'}</span></div>`;
          UI.nextBtn(sEl, pts === 3 ? 'Next question' : `Keep ${best}/3 and go on`, () => finishSpeak(best));
        });
      };
    };

    /* STAR builder */
    const star = () => {
      const A = ask(STAR);
      const pool = shuffle([...STAR.chunks.map((x) => Object.assign({ ok: true }, x)), Object.assign({ ok: false, k: 'X' }, STAR.distractor)]);
      const slots = [];
      let errors = 0;
      const why = 'Urutan STAR: Situation (situasi), Task (tugasmu), Action (tindakanmu), Result (hasilnya).';
      A.innerHTML = `<div class="task-k">${icon('star')}<span>Build a STAR answer</span></div><p class="help" lang="id">Ketuk kalimat sesuai urutan: Situation → Task → Action → Result. Ada satu kalimat jebakan.</p>
        <div class="star-slots">${STAR.chunks.map((x, i) => `<div class="slot${i ? '' : ' want'}" data-i="${i}"><em>${x.k}</em><small>${x.label}</small><span></span></div>`).join('')}</div>
        <div class="task-fb" aria-live="polite"></div>
        <div class="star-pool">${pool.map((x, i) => `<button class="chunk" data-i="${i}" data-key="${i + 1}">${esc(x.t)}</button>`).join('')}</div>`;
      const fbEl = $('.task-fb', A);
      $$('.chunk', A).forEach((b) => b.onclick = () => {
        const x = pool[+b.dataset.i], n = slots.length;
        if (n >= STAR.chunks.length) return;
        const want = STAR.chunks[n];
        if (!x.ok) {
          errors++; Sound.play('bad'); b.classList.add('no'); b.disabled = true;
          run.miss({ where: 'STAR method', q: 'Which sentence should you NOT use in your STAR answer about teamwork?', a: x.t, why: x.why, wrong: shuffle(STAR.chunks).slice(0, 3).map((s) => s.t) });
          fbEl.innerHTML = UI.fb('bad', `<span lang="id">${esc(x.why)}</span>`); mood('frown'); setImp(-5); reveal(fbEl); return;
        }
        if (x.k !== want.k) {
          errors++; Sound.play('bad'); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake');
          run.miss({ where: 'STAR method', q: `In a STAR answer about teamwork, which sentence is the ${want.label}?`, a: want.t, y: x.t, why, wrong: STAR.chunks.filter((s) => s.k !== want.k).map((s) => s.t) });
          fbEl.innerHTML = UI.fb('bad', `Slot ${n + 1} needs the <b>${want.label}</b>.`, 'Not yet.'); reveal(fbEl); return;
        }
        slots.push(x); b.disabled = true; b.classList.add('used'); Sound.play('pop');
        const s = $(`.slot[data-i="${n}"]`, A); s.classList.add('full'); s.classList.remove('want'); $('span', s).textContent = x.t;
        const s2 = $(`.slot[data-i="${n + 1}"]`, A); if (s2) s2.classList.add('want');
        fbEl.innerHTML = '';
        if (slots.length === STAR.chunks.length) {
          run.add('speaking', Math.max(0, 4 - errors), 4);
          if (!errors) award('star'); else allBest = false;
          mood(errors <= 1 ? 'happy' : 'neutral'); setImp(errors <= 1 ? 8 : 0);
          Sound.play('good');
          $('.star-pool', A).remove();
          fbEl.innerHTML = UI.fb(errors ? 'part' : 'good', '<span lang="id">Cerita yang jelas dan meyakinkan.</span>', 'Situation → Task → Action → Result.');
          UI.nextBtn(fbEl, 'Next question', next);
        }
      });
    };

    const finish = () => {
      if (allBest) award('smooth');
      mood('happy');
      $('#q-count', root).textContent = 'Interview finished';
      freshTask(P, `${bubble('It was nice to meet you. We will be in touch soon.', 'Senang bertemu dengan Anda. Kami akan segera menghubungi Anda.')}<p class="center">You shake hands and leave the room.</p>`);
      $('#iv-say', P).onclick = () => Voice.say('It was nice to meet you. We will be in touch soon.', { gender: c.g, rate: 0.85 });
      Voice.say('It was nice to meet you. We will be in touch soon.', { gender: c.g });
      UI.nextBtn(P, 'Wait for the result', done, 'big');
    };

    setImp(0);
    next();
  },
};
