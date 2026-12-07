'use strict';
/* ============================================================
   STAGE 3 · WRITE THE APPLICATION LETTER
   salutation → opening → body (2) → your own sentence →
   closing → complimentary close → name the parts → send
   ============================================================ */
const CONTRACTIONS = /\b(i'm|you're|we're|they're|it's|that's|there's|what's|don't|doesn't|didn't|can't|won't|isn't|aren't|wasn't|weren't|i've|you've|we've|i'll|you'll|we'll|i'd|wouldn't|couldn't|shouldn't|haven't|hasn't|hadn't|let's|gonna|wanna|gotta)\b/i;

function checkSentence(text, job) {
  const raw = text.trim();
  const t = raw.toLowerCase().replace(/[’]/g, "'");
  const words = raw.split(/\s+/).filter(Boolean);
  const toks = t.replace(/[^a-z0-9'\s-]/g, ' ').split(/\s+/).filter(Boolean);
  const informal = INFORMAL_WORDS.filter((w) => toks.includes(w));
  const kw = job.letter.keywords.filter((k) => (k.includes(' ') ? t.includes(k) : toks.includes(k)));
  const link = FORMAL_LINKERS.filter((k) => (k.includes(' ') ? t.includes(k) : toks.includes(k)));
  return [
    { ok: words.length >= 10 && words.length <= 40, t: `10–40 words <small>(${words.length})</small>` },
    { ok: /^[A-Z]/.test(raw) && /[.]$/.test(raw) && !/[!?]$/.test(raw), t: 'Starts with a capital letter, ends with a full stop' },
    { ok: raw.length > 0 && !CONTRACTIONS.test(t), t: 'No short forms (I am, not I\'m)' },
    { ok: raw.length > 0 && !informal.length, t: 'No informal words' + (informal.length ? ` <small>(${esc(informal.join(', '))})</small>` : '') },
    { ok: kw.length > 0, t: 'Mentions something the job needs' + (kw.length ? ` <small>(${esc(kw.slice(0, 3).join(', '))})</small>` : '') },
    { ok: link.length > 0, t: 'Uses a linking word (because, as, during, which…)' },
  ];
}

function letterHTML(job, L) {
  const c = job.contact;
  const inside = job.named ? [fill('{contactFull}'), c.title, ...job.address] : [job.recipient, ...job.address];
  const slot = (id, html, cls = '') => `<div class="lt-part ${cls}${html ? '' : ' empty'}" data-part="${id}">${html || '<span class="ph">…</span>'}</div>`;
  const email = fill('{email}');
  return `<div class="letter" style="--jc:${job.color}">
    ${slot('sender', `${esc(Save.data.name)}<br>Jl. Kenanga No. 8<br>Kota Cendana 40121<br>0812 3456 7890<br>${esc(email)}`, 'right')}
    ${slot('date', esc(job.letterDate), 'right')}
    ${slot('inside', inside.map(esc).join('<br>'))}
    ${slot('salutation', L.salutation && esc(L.salutation))}
    ${slot('opening', L.opening && esc(L.opening), 'para')}
    ${slot('body', L.body && esc(L.body.join(' ') + (L.own ? ' ' + L.own : '')), 'para')}
    ${slot('closing', L.closing && esc(L.closing), 'para')}
    ${slot('close', L.close && esc(L.close))}
    ${slot('signature', L.close ? `<span class="sig">${esc(Save.data.name)}</span><br>${esc(Save.data.name)}` : '')}
  </div>`;
}

STAGE.letter = {
  run(root, done) {
    const job = G.job, L = {};
    G.letter = L;
    const key = job.named ? 'named' : 'unnamed';
    let allBest = true;
    root.innerHTML = `<div class="split"><div class="pane-l" id="lt-l"></div><div class="pane-r"><div class="task card" id="lt-task"></div></div></div>`;
    const P = $('#lt-l', root), task = $('#lt-task', root);
    const draw = (focus) => {
      P.innerHTML = letterHTML(job, L);
      if (focus) { const el = $(`[data-part="${focus}"]`, P); if (el) { el.classList.add('focus'); el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } }
    };

    const choose = ({ part, k, title, tr, options, next, tip, strict = false }) => {
      draw(part);
      const opts = shuffle(options);
      task.innerHTML = `<div class="task-k">✉️ Application letter · ${esc(k)}</div>
        <div class="task-q"><div class="en">${title}</div><div class="tr">${tr}</div></div>
        ${tip ? `<div class="tip">${tip}</div>` : ''}
        <div class="opts">${opts.map((o, i) => `<button class="opt" data-i="${i}">${esc(fill(o.t))}</button>`).join('')}</div><div class="task-fb"></div>`;
      $$('.opt', task).forEach((b) => b.onclick = () => {
        const o = opts[+b.dataset.i], best = options.find((x) => x.s === 2);
        G.add('writing', o.s, 2, 'letter');
        if (o.s < 2) { allBest = false; G.miss('Letter: ' + k, fill(o.t), fill(best.t), o.why); }
        Sound.play(o.s === 2 ? 'good' : o.s === 1 ? 'ok' : 'bad');
        $$('.opt', task).forEach((x, i) => { x.disabled = true; if (opts[i].s === 2) x.classList.add('ok'); });
        if (o.s < 2) b.classList.add(o.s ? 'meh' : 'no');
        const useBest = o.s === 0 || (strict && o.s < 2);
        $('.task-fb', task).innerHTML = UI.fb(o.s > 0, esc(o.why), o.s === 1) + (useBest ? `<div class="fix">✏️ The letter will use: <i>${esc(fill(best.t))}</i></div>` : '');
        const used = fill((useBest ? best : o).t);
        setTimeout(() => { next(used); }, o.s === 2 ? 1300 : 2600);
      });
    };

    const salutation = () => choose({
      part: 'salutation', k: 'Salutation',
      title: job.named ? `The ad names the person to write to: <b>${esc(fill('{contactFull}'))}</b>. How do you start?` : 'The ad does <b>not</b> give a name. How do you start your letter?',
      tr: job.named ? 'Iklan menyebut nama penerima. Bagaimana kamu membuka surat?' : 'Iklan tidak menyebut nama penerima. Bagaimana kamu membuka surat?',
      options: LETTER.salutation[key].map((o) => Object.assign({}, o, { t: o.t.replace('{firstContact}', job.contact.first) })),
      strict: true, next: (t) => { L.salutation = t; opening(); },
    });
    const opening = () => choose({
      part: 'opening', k: 'Opening paragraph', title: 'Choose the best <b>opening sentence</b>.', tr: 'Pilih kalimat pembuka terbaik.',
      options: LETTER.opening, next: (t) => { L.opening = t; body(); },
    });

    const body = () => {
      draw('body');
      const opts = shuffle(job.letter.body);
      let chosen = [];
      task.innerHTML = `<div class="task-k">✉️ Application letter · Body paragraph</div>
        <div class="task-q"><div class="en">Choose <b>two</b> sentences that show you are qualified for the job.</div><div class="tr">Pilih dua kalimat yang menunjukkan kamu memenuhi syarat.</div></div>
        <div class="opts">${opts.map((o, i) => `<button class="opt" data-i="${i}">${esc(o.t)}</button>`).join('')}</div>
        <button class="btn primary" id="bd-go" disabled>Use these two</button><div class="task-fb"></div>`;
      $$('.opt', task).forEach((b) => b.onclick = () => {
        const i = +b.dataset.i;
        if (chosen.includes(i)) chosen = chosen.filter((x) => x !== i); else if (chosen.length < 2) chosen.push(i);
        $$('.opt', task).forEach((x) => x.classList.toggle('on', chosen.includes(+x.dataset.i)));
        $('#bd-go', task).disabled = chosen.length !== 2;
      });
      $('#bd-go', task).onclick = () => {
        $('#bd-go', task).disabled = true;
        let got = 0;
        chosen.forEach((i) => { if (opts[i].ok) got++; else { allBest = false; G.miss('Letter: body', opts[i].t, 'Choose a formal, relevant sentence', opts[i].why); } });
        G.add('writing', got, 2, 'letter');
        $$('.opt', task).forEach((x, i) => { x.disabled = true; x.classList.remove('on'); if (opts[i].ok) x.classList.add('ok'); else if (chosen.includes(i)) x.classList.add('no'); });
        const fbs = opts.filter((o, i) => chosen.includes(i) || o.ok).map((o) => `<li>${o.ok ? '✅' : '❌'} ${esc(o.why)}</li>`).join('');
        Sound.play(got === 2 ? 'good' : got ? 'ok' : 'bad');
        $('.task-fb', task).innerHTML = `<ul class="whys">${fbs}</ul>`;
        L.body = opts.filter((o) => o.ok).map((o) => o.t);
        task.insertAdjacentHTML('beforeend', '<button class="btn primary" id="bd-next">Next ›</button>');
        $('#bd-next', task).onclick = own;
        draw('body');
      };
    };

    /* free writing */
    const own = () => {
      draw('body');
      let helped = false;
      task.innerHTML = `<div class="task-k">✍️ Your turn to write</div>
        <div class="task-q"><div class="en">Add <b>one sentence of your own</b> to the body paragraph. Explain why you are suitable for the job.</div><div class="tr">Tambahkan satu kalimat buatanmu sendiri: jelaskan mengapa kamu cocok untuk pekerjaan ini.</div></div>
        <div class="starters"><span>Sentence starters:</span>${['I believe I am suitable for this position because', 'During my time as', 'In addition, I am', 'I am confident that'].map((s) => `<button class="chip">${esc(s)}</button>`).join('')}</div>
        <textarea id="own" rows="4" maxlength="320" spellcheck="true" placeholder="Write your sentence here…"></textarea>
        <ul class="checks" id="own-ck"></ul>
        <div class="row-btns"><button class="btn ghost" id="own-help">💡 Show me an example</button><button class="btn primary" id="own-go" disabled>Add to my letter</button></div><div class="task-fb"></div>`;
      const ta = $('#own', task);
      const refresh = () => {
        const ck = checkSentence(ta.value, job);
        $('#own-ck', task).innerHTML = ck.map((c) => `<li class="${c.ok ? 'ok' : ''}">${c.ok ? '✔' : '○'} ${c.t}</li>`).join('');
        $('#own-go', task).disabled = ta.value.trim().split(/\s+/).filter(Boolean).length < 5;
      };
      $$('.chip', task).forEach((c) => c.onclick = () => { ta.value = c.textContent + ' '; ta.focus(); refresh(); });
      ta.addEventListener('input', () => { refresh(); if (Math.random() < 0.6) Sound.play('key'); });
      $('#own-help', task).onclick = () => {
        helped = true;
        $('.task-fb', task).innerHTML = `<div class="tip">💡 Example: <i>${esc(job.letter.model)}</i><br><small>Write your own version (using help lowers the score a little).</small></div>`;
      };
      $('#own-go', task).onclick = () => {
        let s = ta.value.trim().replace(/\s+/g, ' ');
        const ck = checkSentence(s, job);
        const passed = ck.filter((c) => c.ok).length;
        const got = helped ? Math.min(passed, 4) : passed;
        G.add('writing', got, 6, 'letter');
        G.ownSentence = s;
        if (passed === 6 && !helped) award('writer');
        ck.filter((c) => !c.ok).forEach((c) => G.miss('Your sentence', s, c.t.replace(/<[^>]+>/g, ''), 'Periksa kembali kalimatmu.'));
        if (!/[.!?]$/.test(s)) s += '.';
        L.own = s.charAt(0).toUpperCase() + s.slice(1);
        draw('body');
        Sound.play(passed >= 5 ? 'good' : passed >= 3 ? 'ok' : 'bad');
        ta.disabled = true; $('#own-go', task).disabled = true; $('#own-help', task).disabled = true;
        $('.task-fb', task).innerHTML = UI.fb(passed >= 4, `Your sentence passed <b>${passed} of 6</b> checks${helped ? ' (with help)' : ''}.`, passed < 6);
        task.insertAdjacentHTML('beforeend', '<button class="btn primary" id="own-next">Next ›</button>');
        $('#own-next', task).onclick = closing;
      };
      refresh(); ta.focus();
    };

    const closing = () => choose({
      part: 'closing', k: 'Closing paragraph', title: 'Choose the best <b>closing paragraph</b>.', tr: 'Pilih paragraf penutup terbaik.',
      options: LETTER.closing, next: (t) => { L.closing = t; closeLine(); },
    });
    const closeLine = () => choose({
      part: 'close', k: 'Complimentary close',
      title: `You started with <b>“${esc(L.salutation)}”</b>. How do you end the letter?`, tr: 'Bagaimana kamu menutup surat?',
      tip: '💡 Salutation and complimentary close must match.',
      options: LETTER.close[key], strict: true,
      next: (t) => { L.close = t; if (allBest) award('letter'); parts(); },
    });

    /* name the parts */
    const parts = () => {
      const quiz = shuffle(LETTER.parts.filter((p) => p.id !== 'signature')).slice(0, 3);
      let k = 0;
      const one = () => {
        const p = quiz[k];
        draw(p.id);
        const opts = shuffle([p, ...shuffle(LETTER.parts.filter((x) => x.id !== p.id)).slice(0, 3)]);
        task.innerHTML = `<div class="task-k">🔍 Letter structure · ${k + 1} of ${quiz.length}</div>
          <div class="task-q"><div class="en">Your letter is finished! What is the <b>highlighted part</b> called?</div><div class="tr">Suratmu selesai! Apa nama bagian yang disorot?</div></div>
          <div class="opts grid2">${opts.map((o, i) => `<button class="opt" data-i="${i}">${esc(o.name)}</button>`).join('')}</div><div class="task-fb"></div>`;
        $$('.opt', task).forEach((b) => b.onclick = () => {
          const o = opts[+b.dataset.i], ok = o.id === p.id;
          G.add('writing', ok ? 1 : 0, 1, 'letter');
          if (!ok) G.miss('Letter structure', 'Highlighted part', p.name);
          Sound.play(ok ? 'good' : 'bad');
          $$('.opt', task).forEach((x, i) => { x.disabled = true; if (opts[i].id === p.id) x.classList.add('ok'); });
          if (!ok) b.classList.add('no');
          $('.task-fb', task).innerHTML = UI.fb(ok, `${esc(p.name)} = <i>${esc(p.tr)}</i>`);
          setTimeout(() => { k++; if (k < quiz.length) one(); else send(); }, ok ? 1100 : 2000);
        });
      };
      one();
    };

    const send = () => {
      draw();
      const how = job.ad.lines.find((l) => l.id === 'apply').t;
      const via = /upload/i.test(how) ? 'upload' : /email/i.test(how) ? 'email' : 'post';
      const VIA = { email: ['by email', '📧 Send email', '📧'], post: ['by post', '📮 Post my letter', '📮'], upload: ['on the careers website', '⬆️ Upload & submit', '🌐'] }[via];
      task.innerHTML = `<div class="task-k">📨 Send your application</div>
        <div class="task-q"><div class="en">Check your letter. When you are ready, send it with your CV ${VIA[0]}.</div><div class="tr">Periksa suratmu, lalu kirim bersama CV.</div></div>
        <div class="attach">${via === 'post' ? '<span>✉️ Application letter (printed)</span><span>📄 CV (printed)</span>' : `<span>📎 ${esc(Save.data.name.split(' ')[0])}_CV.pdf</span><span>📎 Application_Letter.pdf</span>`}</div>
        <button class="btn primary big" id="lt-send">${VIA[1]}</button>`;
      $('#lt-send', task).onclick = async () => {
        $('#lt-send', task).disabled = true;
        $('.letter', P).classList.add('fly');
        Sound.play('whoosh');
        await wait(900);
        task.innerHTML = `<div class="sent pop-in"><div class="sent-ic">${VIA[2]}</div><b>Application sent!</b><p>Now wait for ${esc(job.company)} to reply…</p></div>`;
        await wait(1500);
        done();
      };
    };

    salutation();
  },
};
