'use strict';
/* ============================================================
   STAGE 4 · THE PHONE CALL
   formal telephone expressions (speaking) + listening for the
   interview details, which are hidden in the transcript
   ============================================================ */
const MASK_KEYS = ['day', 'date', 'time', 'place', 'bring'];

const clock = (secs) => String(Math.floor(secs / 60)).padStart(2, '0') + ':' + String(secs % 60).padStart(2, '0');

STAGE.call = {
  run(root, done) {
    const run = G, job = run.job, hr = job.hr;
    const canHear = Voice.ok;
    let reveal_ = !canHear, peeked = false;
    const masked = (str) => {
      const h = esc(fill(str.replace(/\{(\w+)\}/g, (m, k) => (MASK_KEYS.includes(k) ? `⟦${k}⟧` : m))));
      return h.replace(/⟦(\w+)⟧/g, (m, k) => `<span class="mask${reveal_ ? ' open' : ''}" data-k="${k}"><span class="m-txt">${esc(fill('{' + k + '}'))}</span><span class="m-hide" aria-label="hidden: listen">${icon('wave')}</span></span>`);
    };
    root.innerHTML = `<div class="split call ringing">
      <div class="pane-l"><div class="phone" id="phone"></div></div>
      <div class="pane-r"><div class="card chat-card">
        <div class="chat-head"><div class="task-k">${icon('phone')}<span>Phone call${canHear ? ': listen, the details are hidden!' : ''}</span></div>${canHear ? `<button class="btn sm ghost" id="peek-words">${icon('help')} Can’t hear?</button>` : ''}</div>
        <div class="chat scroll" id="chat" role="log" aria-live="polite"></div><div id="call-opts" class="scroll"></div></div></div></div>`;
    const split = $('.split', root), phone = $('#phone', root), chat = $('#chat', root), optBox = $('#call-opts', root);
    let secs = 0, tmr = null, answered = false;
    const down = () => { chat.scrollTop = chat.scrollHeight; };
    const showWords = () => { reveal_ = true; $$('.mask', chat).forEach((m) => m.classList.add('open')); };
    const peekBtn = $('#peek-words', root);
    if (peekBtn) peekBtn.onclick = () => {
      peeked = true; showWords(); peekBtn.remove();
      UI.toast(`${icon('alert')} <span lang="id">Kata tersembunyi ditampilkan. Skor mendengarkan maksimal 3 dari 4.</span>`);
    };

    const ringing = () => {
      phone.innerHTML = `<div class="ph-ring"><div class="ph-av ring">${avatar(hr.look, { bg: '#dbe7ff' })}</div>
        <div class="ph-name">${esc(job.company)}</div><div class="ph-sub">Incoming call…</div>
        <div class="ph-btns"><button class="ph-b no" id="ph-dec"><span>${icon('close')}</span>Decline</button><button class="ph-b yes" id="ph-ans"><span>${icon('phone')}</span>Answer</button></div></div>`;
      Sound.play('ring');
      const again = run.every(() => { if (!UI.modalOpen && !document.hidden) Sound.play('ring'); }, 2200);
      $('#ph-dec', phone).onclick = () => { UI.toast('It could be about your job application! Answer it.'); };
      $('#ph-ans', phone).onclick = () => { if (answered) return; answered = true; run.stop(again); inCall(); };
      chat.innerHTML = '<div class="sys">Two days after you sent your application, your phone rings…</div>';
    };
    const inCall = () => {
      split.classList.remove('ringing');
      phone.innerHTML = `<div class="ph-in"><div class="ph-av">${avatar(hr.look, { bg: '#dbe7ff' })}</div><div class="ph-id"><div class="ph-name">${esc(hr.first + ' ' + hr.last)}</div>
        <div class="ph-sub">${esc(job.company)} · <span id="ph-t">00:00</span></div></div><div class="wave" id="wave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div></div>`;
      tmr = run.every(() => { secs++; const t = $('#ph-t', phone); if (t) t.textContent = clock(secs); }, 1000);
      step(0);
    };
    const wave = (on) => { const w = $('#wave', phone); if (w) w.classList.toggle('on', on); };
    const hrSay = (str, { rate = 0.95 } = {}) => new Promise((res) => {
      const b = document.createElement('div'); b.className = 'bub hr';
      b.innerHTML = `<div class="bub-av">${avatar(hr.look)}</div><div class="bub-t"><div class="en">${masked(str)}</div></div><button class="say" aria-label="Listen again">${icon('sound')}</button>`;
      chat.appendChild(b); down();
      let fin = false; const ok = () => { if (!fin) { fin = true; res(); } };
      const speak = (r, cb) => {
        wave(true);
        const end = () => { wave(false); if (cb && !run.dead) cb(); };
        if (!Voice.say(fill(str), { gender: hr.g, rate: r, onend: end })) { wave(false); if (cb) run.later(cb, 500); }
      };
      $('.say', b).onclick = () => speak(0.82);
      speak(rate, () => run.later(ok, 200));
      run.later(ok, 2500 + fill(str).split(/\s+/).length * 520 / rate); // never wait forever for the voice
    });
    const me = (t) => { const b = document.createElement('div'); b.className = 'bub me'; b.innerHTML = `<div class="bub-t">${esc(t)}</div><div class="bub-av">${avatar(myLook())}</div>`; chat.appendChild(b); down(); };

    const step = async (i) => {
      if (i >= CALL.length) { hangup(); return; }
      const s = CALL[i];
      optBox.innerHTML = '<div class="listening">' + icon('wave') + ' ' + esc(hr.first) + ' is speaking…</div>';
      await hrSay(s.hr, { rate: s.fast ? 1.12 : 0.95 });
      if (run.dead) return;
      if (s.tr) $$('.bub.hr .bub-t', chat).pop().insertAdjacentHTML('beforeend', `<div class="tr" lang="id">${esc(fill(s.tr.replace(/\{(day|date|time|place|bring)\}/g, '…')))}</div>`);
      const opts = offerMixed(s.options);
      let chosen = false;
      optBox.innerHTML = `<div class="you-say">What do you say? <span>${i + 1}/${CALL.length}</span></div><div class="opts">${opts.map((o, k) => `<button class="opt" data-k="${k}" data-key="${k + 1}">${esc(fill(o.t))}</button>`).join('')}</div>`;
      optBox.scrollTop = 0; down();
      $$('.opt', optBox).forEach((b) => b.onclick = () => {
        if (chosen) return;
        chosen = true;
        const o = opts[+b.dataset.k];
        run.add('speaking', o.s, 2);
        if (o.s < 2) run.miss({ where: 'Phone call · ' + job.company, q: `The caller says: “${fill(s.hr)}” What do you reply?`, a: fill(s.options.find((x) => x.s === 2).t), y: fill(o.t), why: o.why, wrong: s.options.filter((x) => x.s < 2).map((x) => fill(x.t)) });
        me(fill(o.t));
        Sound.play(o.s === 2 ? 'good' : o.s === 1 ? 'ok' : 'bad');
        const fb = document.createElement('div');
        fb.innerHTML = UI.fb(o.s === 2 ? 'good' : o.s === 1 ? 'part' : 'bad', `<span lang="id">${esc(o.why)}</span>`);
        chat.appendChild(fb.firstChild); down();
        optBox.innerHTML = '';
        UI.nextBtn(optBox, 'Continue', async () => {
          optBox.innerHTML = '';
          if (o.repeat && s.repeat) await hrSay(s.repeat, { rate: 0.78 });
          if (o.reply && !run.dead) await hrSay(o.reply);
          if (!run.dead) step(i + 1);
        });
      });
    };

    const hangup = () => {
      run.stop(tmr); Sound.play('hangup');
      phone.innerHTML = `<div class="ph-in ended"><div class="ph-av">${avatar(hr.look, { bg: '#e6e6e6' })}</div><div class="ph-id"><div class="ph-name">Call ended</div><div class="ph-sub">${clock(secs)}</div></div></div>`;
      notes();
    };

    const notes = () => {
      const qz = job.call.quiz;
      const fields = [['when', 'calendar', 'Day and date', 2], ['time', 'clock', 'Time', 2], ['place', 'pin', 'Place', 3], ['bring', 'bag', 'Bring', 3]];
      const sel = {};
      const sh = {}; fields.forEach(([k]) => { sh[k] = shuffle(qz[k].map((t, i) => ({ t, ok: i === 0 }))); });
      split.classList.add('notes');
      let saved = false;
      optBox.innerHTML = `<div class="notepad pop-in"><div class="np-h">${icon('pencil')} Write down the interview details</div><p class="help" lang="id">Catat detail yang kamu dengar.${canHear ? ' Tekan tombol suara di percakapan untuk mendengar lagi.' : ''}</p>
        ${fields.map(([k, ic, lbl]) => `<div class="np-row" role="group" aria-label="${lbl}"><div class="np-l">${icon(ic)} ${lbl}</div><div class="np-opts">${sh[k].map((o, i) => `<button class="chip" data-f="${k}" data-i="${i}" aria-pressed="false">${esc(o.t)}</button>`).join('')}</div></div>`).join('')}
        <button class="btn primary wide-btn" id="np-go" disabled>Save to my calendar (0/4)</button><div class="task-fb" aria-live="polite"></div></div>`;
      optBox.scrollTop = 0;
      const go = $('#np-go', optBox);
      $$('.chip', optBox).forEach((c) => c.onclick = () => {
        if (saved) return;
        sel[c.dataset.f] = +c.dataset.i; Sound.play('pop');
        $$(`.chip[data-f="${c.dataset.f}"]`, optBox).forEach((x) => { x.classList.toggle('on', x === c); x.setAttribute('aria-pressed', x === c); });
        const n = Object.keys(sel).length;
        go.disabled = n < fields.length;
        go.textContent = n < fields.length ? `Save to my calendar (${n}/4)` : 'Save to my calendar';
      });
      go.onclick = () => {
        if (saved) return;
        saved = true;
        let got = 0;
        const wrong = [];
        fields.forEach(([k, , lbl, line]) => {
          const ok = sh[k][sel[k]].ok;
          if (ok) got++;
          else {
            wrong.push(`${lbl}: <b>${esc(qz[k][0])}</b>`);
            run.miss({ where: 'Listening · ' + job.company, q: `The caller said: “${fill(CALL[line].hr)}” Which note is correct? (${lbl})`, a: qz[k][0], y: sh[k][sel[k]].t, why: k === 'time' ? 'a.m. = sebelum pukul 12 siang, p.m. = sesudahnya.' : 'Perhatikan angka, nama hari, dan nama tempat yang bunyinya mirip.', wrong: qz[k].slice(1) });
          }
          $$(`.chip[data-f="${k}"]`, optBox).forEach((x, i) => { x.disabled = true; x.classList.remove('on'); if (sh[k][i].ok) x.classList.add('ok'); else if (i === sel[k]) x.classList.add('no'); });
        });
        const pts = peeked ? Math.min(got, 3) : got;
        run.add('reading', pts, fields.length);
        if (got === fields.length && !peeked && canHear) award('ears');
        showWords();
        Sound.play(got === fields.length ? 'good' : got >= 2 ? 'ok' : 'bad');
        go.remove();
        const fbEl = $('.task-fb', optBox);
        fbEl.innerHTML = UI.fb(got === 4 ? 'good' : got >= 2 ? 'part' : 'bad', `<span lang="id">${wrong.length ? 'Yang benar: ' + wrong.join(' · ') : 'Semua detail tercatat dengan tepat.'}</span>`, `${got} of ${fields.length} details correct.`) +
          `<div class="cal pop-in"><b>${icon('calendar')} ${esc(qz.when[0])} · ${esc(qz.time[0])}</b><span>Interview at ${esc(job.company)} · ${esc(qz.place[0])}</span><span>Bring: ${esc(qz.bring[0])}</span></div>`;
        UI.nextBtn(fbEl, 'Go to the interview', done, 'big');
        reveal($('.fb', fbEl), 'start');
      };
    };

    ringing();
  },
};
