'use strict';
/* ============================================================
   STAGE 4 · THE PHONE CALL
   formal telephone expressions (speaking) + listening for the
   interview details, which are hidden in the transcript
   ============================================================ */
const MASK_KEYS = ['day', 'date', 'time', 'place', 'bring'];

STAGE.call = {
  run(root, done) {
    const job = G.job, hr = job.hr;
    const canHear = Voice.ok;
    let reveal = !canHear;
    const masked = (str) => {
      let h = esc(fill(str.replace(/\{(\w+)\}/g, (m, k) => (MASK_KEYS.includes(k) ? `⟦${k}⟧` : m))));
      return h.replace(/⟦(\w+)⟧/g, (m, k) => `<span class="mask${reveal ? ' open' : ''}" data-k="${k}"><span class="m-txt">${esc(fill('{' + k + '}'))}</span><span class="m-hide">🔊 ▮▮▮▮▮</span></span>`);
    };
    root.innerHTML = `<div class="split call">
      <div class="pane-l"><div class="phone" id="phone"></div></div>
      <div class="pane-r"><div class="card chat-card"><div class="task-k">📞 Phone call ${canHear ? '· 🎧 listen carefully: the details are hidden!' : ''}</div><div class="chat" id="chat"></div><div id="call-opts"></div></div></div></div>`;
    const phone = $('#phone', root), chat = $('#chat', root), optBox = $('#call-opts', root);
    let secs = 0, tmr = null;

    const ringing = () => {
      phone.innerHTML = `<div class="ph-ring"><div class="ph-av ring">${avatar(hr.look, { bg: '#dbe7ff' })}</div>
        <div class="ph-name">${esc(job.company)}</div><div class="ph-sub">Incoming call…</div>
        <div class="ph-btns"><button class="ph-b no" id="ph-dec">✕</button><button class="ph-b yes" id="ph-ans">📞</button></div></div>`;
      Sound.play('ring');
      const again = setInterval(() => Sound.play('ring'), 2200); G.timers.push(again);
      $('#ph-dec', phone).onclick = () => { UI.toast('📵 Hmm… it could be about your job application! Answer it.'); };
      $('#ph-ans', phone).onclick = () => { clearInterval(again); inCall(); };
      chat.innerHTML = `<div class="sys">Two days after you sent your application, your phone rings…</div>`;
    };
    const inCall = () => {
      phone.innerHTML = `<div class="ph-in"><div class="ph-av">${avatar(hr.look, { bg: '#dbe7ff' })}</div><div class="ph-name">${esc(hr.first + ' ' + hr.last)}</div>
        <div class="ph-sub">${esc(job.company)} · <span id="ph-t">00:00</span></div><div class="wave" id="wave"><i></i><i></i><i></i><i></i><i></i></div>
        <div class="ph-btns"><button class="ph-b no" id="ph-end" disabled>📞</button></div></div>`;
      tmr = setInterval(() => { secs++; const t = $('#ph-t', phone); if (t) t.textContent = String(Math.floor(secs / 60)).padStart(2, '0') + ':' + String(secs % 60).padStart(2, '0'); }, 1000);
      G.timers.push(tmr);
      step(0);
    };
    const hrSay = (str, { rate = 0.95 } = {}) => new Promise((res) => {
      const b = document.createElement('div'); b.className = 'bub hr';
      b.innerHTML = `<div class="bub-av">${avatar(hr.look)}</div><div class="bub-t"><div class="en">${masked(str)}</div><button class="say mini" title="Listen again">🔊</button></div>`;
      chat.appendChild(b); chat.scrollTop = chat.scrollHeight;
      const speak = (r, cb) => { $('#wave', phone) && $('#wave', phone).classList.add('on'); if (!Voice.say(fill(str), { gender: hr.g, rate: r, onend: () => { $('#wave', phone) && $('#wave', phone).classList.remove('on'); if (cb) cb(); } })) { $('#wave', phone) && $('#wave', phone).classList.remove('on'); if (cb) setTimeout(cb, 700); } };
      $('.say', b).onclick = (e) => { e.stopPropagation(); speak(0.85); };
      let fin = false; const ok = () => { if (!fin) { fin = true; res(); } };
      speak(rate, ok);
      setTimeout(ok, 2500 + fill(str).split(/\s+/).length * 520 / rate); // never wait forever for the voice
    });
    const me = (t) => { const b = document.createElement('div'); b.className = 'bub me'; b.innerHTML = `<div class="bub-t">${esc(t)}</div><div class="bub-av">${avatar(myLook())}</div>`; chat.appendChild(b); chat.scrollTop = chat.scrollHeight; };

    const step = async (i) => {
      if (i >= CALL.length) return hangup();
      const s = CALL[i];
      optBox.innerHTML = '';
      await hrSay(s.hr, { rate: s.fast ? 1.12 : 0.95 });
      if (s.tr) chat.lastChild.querySelector('.bub-t').insertAdjacentHTML('beforeend', `<div class="tr">${esc(fill(s.tr.replace(/\{(day|date|time|place|bring)\}/g, '…')))}</div>`);
      const opts = shuffle(s.options);
      optBox.innerHTML = `<div class="you-say">What do you say?</div><div class="opts">${opts.map((o, k) => `<button class="opt" data-k="${k}">${esc(fill(o.t))}</button>`).join('')}</div>`;
      $$('.opt', optBox).forEach((b) => b.onclick = async () => {
        const o = opts[+b.dataset.k];
        $$('.opt', optBox).forEach((x) => x.disabled = true);
        G.add('speaking', o.s, 2, 'call');
        if (o.s < 2) G.miss('Phone call', fill(o.t), fill(s.options.find((x) => x.s === 2).t), o.why);
        me(fill(o.t));
        Sound.play(o.s === 2 ? 'good' : o.s === 1 ? 'ok' : 'bad');
        const fb = document.createElement('div'); fb.innerHTML = UI.fb(o.s > 0, esc(o.why), o.s === 1); chat.appendChild(fb.firstChild); chat.scrollTop = chat.scrollHeight;
        optBox.innerHTML = '';
        await wait(900);
        if (o.repeat && s.repeat) await hrSay(s.repeat, { rate: 0.78 });
        if (o.reply) await hrSay(o.reply);
        step(i + 1);
      });
    };

    const hangup = () => {
      clearInterval(tmr); Sound.play('hangup');
      phone.innerHTML = `<div class="ph-ring ended"><div class="ph-av">${avatar(hr.look, { bg: '#e6e6e6' })}</div><div class="ph-name">Call ended</div><div class="ph-sub">${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}</div></div>`;
      notes();
    };

    const notes = () => {
      const qz = job.call.quiz;
      const fields = [['when', '📅 Day & date'], ['time', '⏰ Time'], ['place', '📍 Place'], ['bring', '🎒 Bring']];
      const sel = {};
      const sh = {}; fields.forEach(([k]) => { sh[k] = shuffle(qz[k].map((t, i) => ({ t, ok: i === 0 }))); });
      optBox.innerHTML = `<div class="notepad pop-in"><div class="np-h">📝 Write down the interview details</div><div class="tr">Catat detail wawancara yang kamu dengar. ${canHear ? 'Kamu boleh menekan 🔊 untuk mendengarkan lagi.' : ''}</div>
        ${fields.map(([k, lbl]) => `<div class="np-row"><div class="np-l">${lbl}</div><div class="np-opts">${sh[k].map((o, i) => `<button class="chip" data-f="${k}" data-i="${i}">${esc(o.t)}</button>`).join('')}</div></div>`).join('')}
        <button class="btn primary" id="np-go" disabled>Save to my calendar</button><div class="task-fb"></div></div>`;
      $$('.chip', optBox).forEach((c) => c.onclick = () => {
        sel[c.dataset.f] = +c.dataset.i;
        $$(`.chip[data-f="${c.dataset.f}"]`, optBox).forEach((x) => x.classList.toggle('on', x === c));
        $('#np-go', optBox).disabled = Object.keys(sel).length < fields.length;
      });
      $('#np-go', optBox).onclick = () => {
        let got = 0;
        fields.forEach(([k, lbl]) => {
          const ok = sh[k][sel[k]].ok; if (ok) got++;
          else G.miss('Listening', lbl.replace(/^\S+\s/, ''), qz[k][0]);
          $$(`.chip[data-f="${k}"]`, optBox).forEach((x, i) => { x.disabled = true; if (sh[k][i].ok) x.classList.add('ok'); else if (i === sel[k]) x.classList.add('no'); });
        });
        G.add('reading', got, fields.length, 'call');
        if (got === fields.length) award('ears');
        reveal = true; $$('.mask', chat).forEach((m) => m.classList.add('open'));
        Sound.play(got === fields.length ? 'good' : got >= 2 ? 'ok' : 'bad');
        $('#np-go', optBox).remove();
        $('.task-fb', optBox).innerHTML = UI.fb(got >= 3, `You noted <b>${got} of ${fields.length}</b> details correctly. The hidden words in the call are now shown.`, got === 3) +
          `<div class="cal pop-in"><b>📅 ${esc(qz.when[0])} · ${esc(qz.time[0])}</b><span>Interview at ${esc(job.company)} · ${esc(qz.place[0])}</span><span>Bring: ${esc(qz.bring[0])}</span></div>` +
          `<button class="btn primary big" id="call-next">Go to the interview ›</button>`;
        $('#call-next', optBox).onclick = done;
        $('#call-next', optBox).scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      };
    };

    ringing();
  },
};
