'use strict';
/* ============================================================
   STAGE 5 · THE JOB INTERVIEW
   choose answers (speaking), say them aloud (pronunciation via
   speech recognition), build a STAR answer
   ============================================================ */
STAGE.interview = {
  run(root, done) {
    const job = G.job, iv = job.interview, c = job.contact;
    const flow = [
      { kind: 'q', d: IQ.greet }, { kind: 'q', d: IQ.about }, { kind: 'q', d: iv.whyUs },
      { kind: 'q', d: pick([IQ.strength, IQ.weakness]) }, { kind: 'star' }, { kind: 'q', d: iv.situation },
      ...(iv.extra || []).map((d) => ({ kind: 'q', d })), { kind: 'q', d: pick([IQ.future, IQ.hire]) },
      { kind: 'q', d: IQ.ask }, { kind: 'q', d: IQ.close },
    ];
    let imp = 50, allBest = true;
    const r = job.room;
    root.innerHTML = `<div class="iv">
      <div class="room" style="--wall:${r.wall};--floor:${r.floor};--jc:${job.color}">
        <div class="r-window"></div><div class="r-logo">${job.logo}<small>${esc(job.company)}</small></div>
        <div class="r-decor">${r.decor.map((d) => `<span>${d}</span>`).join('')}</div>
        <div class="r-boss" id="boss">${avatar(c.look, { mood: 'smile' })}</div>
        <div class="r-desk"><div class="r-plate">${esc(fill('{contactFull}'))}<small>${esc(c.title)}</small></div></div>
        <div class="r-me">${avatar(myLook(), { mood: 'smile' })}</div>
        <div class="imp"><span>Impression</span><div class="imp-bar"><i id="imp-i" style="width:50%"></i></div><b id="imp-n">😐</b></div>
        <div class="q-count" id="q-count"></div>
      </div>
      <div class="iv-panel card" id="iv-p"></div></div>`;
    const P = $('#iv-p', root), boss = $('#boss', root);
    const mood = (m) => { boss.innerHTML = avatar(c.look, { mood: m }); boss.classList.remove('nod', 'shake'); void boss.offsetWidth; boss.classList.add(m === 'frown' ? 'shake' : 'nod'); };
    const setImp = (d) => {
      imp = clamp(imp + d, 0, 100);
      $('#imp-i', root).style.width = imp + '%';
      $('#imp-i', root).style.background = imp >= 70 ? '#21b573' : imp >= 45 ? '#ffb703' : '#ef476f';
      $('#imp-n', root).textContent = imp >= 80 ? '🤩' : imp >= 60 ? '🙂' : imp >= 40 ? '😐' : '😟';
    };
    const ask = (q) => new Promise((res) => {
      P.innerHTML = `<div class="iv-q pop-in"><div class="iv-who">${esc(fill('{contact}'))}:</div>${UI.en(fill(q.q), q.tr && fill(q.tr))}<button class="say mini" id="iv-say">🔊</button></div><div id="iv-a"></div>`;
      $('#iv-say', P).onclick = (e) => { e.stopPropagation(); Voice.say(fill(q.q), { gender: c.g, rate: 0.85 }); };
      if (!Voice.say(fill(q.q), { gender: c.g, onend: res })) setTimeout(res, 400);
      setTimeout(res, 2500 + fill(q.q).split(/\s+/).length * 520); // never wait forever for the voice
    });

    let qi = 0;
    const next = () => {
      if (qi >= flow.length) return finish();
      $('#q-count', root).textContent = `Question ${qi + 1} / ${flow.length}`;
      const f = flow[qi++];
      if (f.kind === 'star') star(); else question(f.d);
    };

    const question = async (q) => {
      mood('smile');
      await ask(q);
      const opts = shuffle(q.options);
      const A = $('#iv-a', P);
      A.innerHTML = `<div class="you-say">Your answer:</div><div class="opts">${opts.map((o, i) => `<button class="opt" data-i="${i}">${esc(fill(o.t))}</button>`).join('')}</div><div class="task-fb"></div>`;
      $$('.opt', A).forEach((b) => b.onclick = () => {
        const o = opts[+b.dataset.i], best = q.options.find((x) => x.s === 2);
        $$('.opt', A).forEach((x, i) => { x.disabled = true; if (opts[i].s === 2) x.classList.add('ok'); });
        if (o.s < 2) { b.classList.add(o.s ? 'meh' : 'no'); allBest = false; G.miss('Interview', fill(q.q), fill(best.t), o.why); }
        G.add('speaking', o.s, 2, 'interview');
        mood(o.s === 2 ? 'happy' : o.s === 1 ? 'neutral' : 'frown');
        setImp(o.s === 2 ? 9 : o.s === 1 ? 0 : -12);
        Sound.play(o.s === 2 ? 'good' : o.s === 1 ? 'ok' : 'bad');
        $('.task-fb', A).innerHTML = UI.fb(o.s > 0, esc(o.why), o.s === 1);
        const go = document.createElement('button');
        go.className = 'btn primary'; go.textContent = q.speak ? '🎙️ Now say it out loud ›' : 'Next question ›';
        go.onclick = () => (q.speak ? speakIt(fill(best.t), o.s < 2) : next());
        A.appendChild(go); go.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      });
    };

    /* say the best answer aloud */
    const speakIt = (target, wasWrong) => {
      let best = 0, tries = 0;
      const A = $('#iv-a', P);
      const words = target.split(/\s+/);
      const g = myLook().fem ? 'f' : 'm';
      const canMic = Mic.supported && !Mic.blocked;
      A.innerHTML = `<div class="speak pop-in"><div class="task-k">🎙️ Speaking practice ${wasWrong ? '· say the <b>best</b> answer' : ''}</div>
        <div class="sp-target" id="sp-t">${words.map((w) => `<span>${esc(w)}</span>`).join(' ')}</div>
        <div class="sp-heard" id="sp-h">${canMic ? 'Tap 🎙️ and read the sentence aloud, clearly and not too fast.' : 'Your browser cannot use the microphone here. Listen 🔊, then read the sentence aloud and tap “I said it”.'}</div>
        <div class="row-btns"><button class="btn ghost" id="sp-l">🔊 Listen</button>
        ${canMic ? '<button class="btn mic" id="sp-m">🎙️ Speak</button>' : '<button class="btn mic" id="sp-self">✔ I said it</button>'}
        <button class="btn ghost" id="sp-skip">Skip</button></div><div class="sp-score" id="sp-s"></div></div>`;
      $('#sp-l', A).onclick = () => Voice.say(target, { gender: g, rate: 0.85 });
      const finishSpeak = (pts) => { G.add('speaking', pts, 3, 'interview'); setImp(pts >= 2 ? 5 : 0); next(); };
      $('#sp-skip', A).onclick = () => { Mic.stop(); finishSpeak(best); };
      if (!canMic) { $('#sp-self', A).onclick = () => { Sound.play('good'); finishSpeak(2); }; return; }
      const mic = $('#sp-m', A);
      mic.onclick = () => {
        if (mic.classList.contains('rec')) { Mic.stop(); return; }
        Voice.stop(); Sound.play('mic'); mic.classList.add('rec'); mic.textContent = '⏺ Listening… (tap to stop)';
        $('#sp-h', A).textContent = '…';
        Mic.listen((txt) => { $('#sp-h', A).textContent = '“' + txt + '”'; }, (txt, err) => {
          mic.classList.remove('rec'); mic.textContent = '🎙️ Try again';
          if (err && err !== 'no-speech' && err !== 'aborted') {
            $('#sp-h', A).innerHTML = err === 'not-allowed' ? 'Microphone permission was blocked. Read the sentence aloud, then tap “I said it”.' : 'The microphone did not work (' + esc(err) + '). You can try again or skip.';
            if (err === 'not-allowed' || err === 'network' || err === 'service-not-allowed' || err === 'audio-capture') { Mic.blocked = true; mic.outerHTML = '<button class="btn mic" id="sp-self">✔ I said it</button>'; $('#sp-self', A).onclick = () => { Sound.play('good'); finishSpeak(2); }; }
            return;
          }
          if (!txt) { $('#sp-h', A).textContent = 'I didn\'t hear anything. Try again, a little louder.'; return; }
          tries++;
          const m = speechMatch(target, txt), pct = Math.round(m * 100);
          const heard = new Set(String(txt).toLowerCase().replace(/[^a-z0-9\s']/g, ' ').split(/\s+/));
          $$('#sp-t span', A).forEach((s) => s.classList.toggle('hit', heard.has(s.textContent.toLowerCase().replace(/[^a-z0-9']/g, ''))));
          const pts = pct >= 85 ? 3 : pct >= 65 ? 2 : pct >= 40 ? 1 : 0;
          best = Math.max(best, pts);
          if (pct >= 85) { G.clearVoice = (G.clearVoice || 0) + 1; Save.data.clearVoice = (Save.data.clearVoice || 0) + 1; Save.save(); if (Save.data.clearVoice >= 3) award('voice'); }
          Sound.play(pts >= 2 ? 'good' : 'ok');
          $('#sp-s', A).innerHTML = `<div class="sp-meter"><i style="width:${pct}%"></i></div><b>${pct}%</b> ${pct >= 85 ? 'Excellent pronunciation! 🌟' : pct >= 65 ? 'Good! Green words were clear.' : 'Keep practising. Listen 🔊 and try again.'}
            <button class="btn primary sm" id="sp-ok">${tries >= 3 || pts === 3 ? 'Next question ›' : 'Keep this score ›'}</button>`;
          $('#sp-ok', A).onclick = () => finishSpeak(best);
        });
      };
    };

    /* STAR builder */
    const star = async () => {
      mood('smile');
      await ask(STAR);
      const pool = shuffle([...STAR.chunks.map((x) => Object.assign({ ok: true }, x)), Object.assign({ ok: false, k: 'X' }, STAR.distractor)]);
      const slots = [];
      let errors = 0;
      const A = $('#iv-a', P);
      A.innerHTML = `<div class="task-k">⭐ Build a STAR answer</div><div class="tr" style="display:block">Susun jawaban dengan metode STAR: Situation → Task → Action → Result. Ketuk kalimat sesuai urutan.</div>
        <div class="star-slots">${STAR.chunks.map((x, i) => `<div class="slot" data-i="${i}"><em>${x.k}</em><small>${x.label}</small><span></span></div>`).join('')}</div>
        <div class="star-pool">${pool.map((x, i) => `<button class="chunk" data-i="${i}">${esc(x.t)}</button>`).join('')}</div><div class="task-fb"></div>`;
      $$('.chunk', A).forEach((b) => b.onclick = () => {
        const x = pool[+b.dataset.i], n = slots.length;
        if (!x.ok) { errors++; Sound.play('bad'); b.classList.add('no'); b.disabled = true; G.miss('STAR answer', x.t, 'Do not use this sentence', x.why); $('.task-fb', A).innerHTML = UI.fb(false, esc(x.why)); mood('frown'); setImp(-5); return; }
        if (x.k !== STAR.chunks[n].k) { errors++; Sound.play('bad'); b.classList.add('shake'); setTimeout(() => b.classList.remove('shake'), 500); $('.task-fb', A).innerHTML = UI.fb(false, `Not yet. Slot ${n + 1} needs the <b>${STAR.chunks[n].label}</b>.`); return; }
        slots.push(x); b.disabled = true; b.classList.add('used'); Sound.play('pop');
        const s = $(`.slot[data-i="${n}"]`, A); s.classList.add('full'); $('span', s).textContent = x.t;
        $('.task-fb', A).innerHTML = '';
        if (slots.length === STAR.chunks.length) {
          const got = Math.max(0, 4 - errors);
          G.add('speaking', got, 4, 'interview');
          if (!errors) award('star');
          if (errors) allBest = false;
          mood(errors <= 1 ? 'happy' : 'neutral'); setImp(errors <= 1 ? 8 : 0);
          Sound.play('good');
          $('.task-fb', A).innerHTML = UI.fb(true, 'Situation → Task → Action → Result. A clear, convincing story!', errors > 0);
          const go = document.createElement('button'); go.className = 'btn primary'; go.textContent = 'Next question ›'; go.onclick = next;
          A.appendChild(go); go.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        }
      });
    };

    const finish = async () => {
      if (allBest) award('smooth');
      G.impression = imp;
      mood('smile');
      P.innerHTML = `<div class="iv-q pop-in"><div class="iv-who">${esc(fill('{contact}'))}:</div><div class="en">It was nice to meet you. We will be in touch soon.</div></div>
        <p class="center">🤝 You shake hands and leave the room.</p><button class="btn primary big" id="iv-end">Wait for the result ›</button>`;
      Voice.say('It was nice to meet you. We will be in touch soon.', { gender: c.g });
      $('#iv-end', P).onclick = done;
    };

    setImp(0);
    next();
  },
};
