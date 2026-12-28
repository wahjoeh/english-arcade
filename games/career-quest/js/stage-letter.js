'use strict';
/* ============================================================
   STAGE 3 · WRITE THE APPLICATION LETTER
   salutation → opening → body (2) → your own sentence →
   closing → complimentary close → name the parts → send
   ============================================================ */
function letterHTML(job, L) {
  const c = job.contact;
  const inside = job.named ? [fill('{contactFull}'), c.title, ...job.address] : [job.recipient, ...job.address];
  const slot = (id, html, cls = '') => `<div class="lt-part ${cls}${html ? '' : ' empty'}" data-part="${id}">${html || '<span class="ph"></span>'}</div>`;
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
    const run = G, job = run.job, L = {};
    const key = job.named ? 'named' : 'unnamed';
    let allBest = true;
    const { split, L: P, task } = makeSplit(root, 'letter');
    const draw = (focus) => {
      const y = P.scrollTop;
      P.innerHTML = letterHTML(job, L);
      P.scrollTop = y;
      if (focus) { const el = $(`[data-part="${focus}"]`, P); if (el) { el.classList.add('focus'); reveal(el, 'center'); } }
    };
    const fillName = (t) => fill(t, { contactHonor: job.contact.honor, contactLast: job.contact.last, contactFirstName: job.contact.first });

    const choose = ({ part, k, title, tr, options, next, tip, strict = false }) => {
      draw(part);
      const opts = offerMixed(options, 4);
      const best = options.find((x) => x.s === 2);
      let answered = false;
      freshTask(task, `${taskHead('letter', 'Application letter · ' + k)}
        ${taskQ(title, tr)}
        ${tip ? `<div class="tip">${icon('bulb')}<span>${tip}</span></div>` : ''}
        <div class="opts">${opts.map((o, i) => `<button class="opt" data-i="${i}" data-key="${i + 1}">${esc(fillName(o.t))}</button>`).join('')}</div><div class="task-fb" aria-live="polite"></div>`);
      $$('.opt', task).forEach((b) => b.onclick = () => {
        if (answered) return;
        answered = true;
        const o = opts[+b.dataset.i];
        run.add('writing', o.s, 2);
        if (o.s < 2) { allBest = false; run.miss({ where: `Letter: ${k} · ${job.company}`, q: Rich.plain(tr), a: fillName(best.t), y: fillName(o.t), why: o.why, wrong: options.filter((x) => x.s < 2).map((x) => fillName(x.t)) }); }
        Sound.play(o.s === 2 ? 'good' : o.s === 1 ? 'ok' : 'bad');
        $$('.opt', task).forEach((x, i) => { x.disabled = true; if (opts[i].s === 2) x.classList.add('ok'); });
        if (o.s < 2) b.classList.add(o.s ? 'meh' : 'no');
        const useBest = o.s === 0 || (strict && o.s < 2);
        const used = fillName((useBest ? best : o).t);
        $('.task-fb', task).innerHTML = UI.fb(o.s === 2 ? 'good' : o.s === 1 ? 'part' : 'bad', `<span lang="id">${esc(o.why)}</span>${useBest ? `<div class="fix">The letter will use: <i>${esc(used)}</i></div>` : ''}`);
        L[part] = used; draw(part);
        UI.nextBtn($('.task-fb', task), 'Next', next);
      });
    };

    const salutation = () => choose({
      part: 'salutation', k: 'Salutation',
      title: job.named ? `The ad names the person to write to: <b>${esc(fill('{contactFull}'))}</b>. How do you start?` : 'The ad does <b>not</b> give a name. How do you start your letter?',
      tr: job.named ? `Iklan menyebut nama penerima (${fill('{contactFull}')}). Bagaimana kamu membuka surat?` : 'Iklan tidak menyebut nama penerima. Bagaimana kamu membuka surat?',
      options: LETTER.salutation[key], strict: true, next: () => opening(),
    });
    const opening = () => choose({
      part: 'opening', k: 'Opening paragraph', title: 'Choose the best <b>opening sentence</b>.', tr: 'Pilih kalimat pembuka surat lamaran yang terbaik.',
      options: LETTER.opening, next: () => body(),
    });

    const body = () => {
      draw('body');
      const pool = job.letter.body;
      const opts = offerBody(pool);
      let chosen = [], sent = false;
      freshTask(task, `${taskHead('letter', 'Application letter · Body paragraph')}
        ${taskQ('Choose <b>two</b> sentences that show you are qualified for the job.', 'Pilih dua kalimat yang menunjukkan kamu memenuhi syarat.')}
        <div class="opts">${opts.map((o, i) => `<button class="opt" data-i="${i}" data-key="${i + 1}" aria-pressed="false">${esc(o.t)}</button>`).join('')}</div>
        <div class="task-foot"><button class="btn primary" id="bd-go" disabled>Choose 2 (0/2)</button></div><div class="task-fb" aria-live="polite"></div>`);
      const go = $('#bd-go', task);
      $$('.opt', task).forEach((b) => b.onclick = () => {
        if (sent) return;
        const i = +b.dataset.i;
        if (chosen.includes(i)) chosen = chosen.filter((x) => x !== i);
        else if (chosen.length < 2) chosen.push(i);
        else { UI.toast('You can choose only 2. Tap one to remove it first.'); return; }
        Sound.play('pop');
        $$('.opt', task).forEach((x) => { const on = chosen.includes(+x.dataset.i); x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
        go.disabled = chosen.length !== 2;
        go.textContent = chosen.length === 2 ? 'Use these two' : `Choose 2 (${chosen.length}/2)`;
      });
      go.onclick = () => {
        if (sent) return;
        sent = true; go.parentElement.remove();
        let got = 0;
        chosen.forEach((i) => {
          if (opts[i].ok) { got++; return; }
          allBest = false;
          run.miss({ where: 'Letter: body · ' + job.company, q: `Which sentence is suitable in the body of your letter for the ${job.title} job?`, a: pool.find((x) => x.ok).t, y: opts[i].t, why: opts[i].why, wrong: pool.filter((x) => !x.ok).map((x) => x.t) });
        });
        run.add('writing', got, 2);
        $$('.opt', task).forEach((x, i) => { x.disabled = true; x.classList.remove('on'); if (opts[i].ok) x.classList.add('ok'); else if (chosen.includes(i)) x.classList.add('no'); });
        const whys = opts.filter((o, i) => chosen.includes(i) || o.ok).map((o) => `<li class="${o.ok ? 'ok' : 'no'}">${icon(o.ok ? 'check' : 'close')}<span lang="id">${esc(o.why)}</span></li>`).join('');
        Sound.play(got === 2 ? 'good' : got ? 'ok' : 'bad');
        // the letter always goes out with two good sentences: the ones picked, topped up if needed
        const good = chosen.filter((i) => opts[i].ok).map((i) => opts[i].t);
        opts.filter((o) => o.ok && !good.includes(o.t)).forEach((o) => { if (good.length < 2) good.push(o.t); });
        L.body = good; draw('body');
        $('.task-fb', task).innerHTML = UI.fb(got === 2 ? 'good' : got ? 'part' : 'bad', `<ul class="whys">${whys}</ul>`, got === 2 ? 'Both are strong!' : `${got} of 2 were strong.`);
        UI.nextBtn($('.task-fb', task), 'Next', own);
      };
    };

    /* free writing */
    const own = () => {
      draw('body');
      let helped = false, sent = false;
      freshTask(task, `${taskHead('pencil', 'Your turn to write')}
        ${taskQ('Add <b>one sentence of your own</b>. Why are you suitable for the job?', 'Tambahkan satu kalimat buatanmu sendiri: mengapa kamu cocok untuk pekerjaan ini?')}
        <div class="starters">${['I believe I am suitable for this position because', 'During my time as', 'In addition, I am', 'I am confident that'].map((s) => `<button class="chip">${esc(s)}</button>`).join('')}</div>
        <label class="sr-only" for="own">Your sentence</label>
        <textarea id="own" rows="3" maxlength="320" spellcheck="true" placeholder="Tap a starter above or write here…" enterkeyhint="done"></textarea>
        <div class="row-btns own-btns"><button class="btn ghost" id="own-help">${icon('bulb')} Example</button><button class="btn primary" id="own-go" disabled>Add to my letter</button></div>
        <ul class="checks" id="own-ck"></ul><div class="task-fb" aria-live="polite"></div>`);
      const ta = $('#own', task), go = $('#own-go', task), help = $('#own-help', task);
      const refresh = () => {
        $('#own-ck', task).innerHTML = checkSentence(ta.value, job).map((c) => `<li class="${c.ok ? 'ok' : ''}">${icon(c.ok ? 'check' : 'close')}<span>${c.t}</span></li>`).join('');
        go.disabled = ta.value.trim().split(/\s+/).filter(Boolean).length < 5;
      };
      $$('.chip', task).forEach((c) => c.onclick = () => { if (sent) return; ta.value = c.textContent + ' '; ta.focus(); refresh(); });
      ta.addEventListener('input', () => { refresh(); Sound.play('key'); });
      ta.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); if (!go.disabled) go.click(); } });
      help.onclick = () => {
        helped = true;
        $('.task-fb', task).innerHTML = `<div class="tip">${icon('bulb')}<span>Example: <i>${esc(job.letter.model)}</i><br><small lang="id">Tulis versimu sendiri. Memakai contoh mengurangi skor sedikit.</small></span></div>`;
        reveal($('.task-fb', task));
      };
      go.onclick = () => {
        if (sent) return;
        sent = true; ta.blur();
        let s = ta.value.trim().replace(/\s+/g, ' ');
        const ck = checkSentence(s, job);
        const passed = ck.filter((c) => c.ok).length;
        const got = helped ? Math.min(passed, 4) : passed;
        run.add('writing', got, 6);
        if (passed === 6 && !helped) award('writer');
        const failed = ck.filter((c) => !c.ok);
        failed.forEach((c) => run.miss({ where: 'Your sentence', q: s, a: c.t.replace(/<small>.*?<\/small>/g, '').trim(), why: c.id }));
        if (!/[.!?]$/.test(s)) s += '.';
        L.own = s.charAt(0).toUpperCase() + s.slice(1);
        draw('body');
        Sound.play(passed >= 5 ? 'good' : passed >= 3 ? 'ok' : 'bad');
        ta.disabled = true; go.disabled = true; help.disabled = true;
        $('.task-fb', task).innerHTML = UI.fb(passed === 6 ? 'good' : passed >= 4 ? 'part' : 'bad', failed.length ? `<ul class="whys">${failed.map((c) => `<li class="no">${icon('close')}<span lang="id">${esc(c.id)}</span></li>`).join('')}</ul>` : '<span lang="id">Kalimatmu rapi, formal, dan relevan.</span>', `${passed} of 6 checks passed${helped ? ' (with help)' : ''}.`);
        UI.nextBtn($('.task-fb', task), 'Next', closing);
      };
      refresh(); if (!TOUCH) ta.focus();
    };

    const closing = () => choose({
      part: 'closing', k: 'Closing paragraph', title: 'Choose the best <b>closing paragraph</b>.', tr: 'Pilih paragraf penutup surat lamaran yang terbaik.',
      options: LETTER.closing, next: () => closeLine(),
    });
    const closeLine = () => choose({
      part: 'close', k: 'Complimentary close',
      title: `You started with <b>“${esc(L.salutation)}”</b>. How do you end the letter?`, tr: `Surat dibuka dengan “${L.salutation}”. Bagaimana kamu menutupnya?`,
      tip: 'Salutation and complimentary close must match.',
      options: LETTER.close[key], strict: true,
      next: () => { if (allBest) award('letter'); parts(); },
    });

    /* name the parts */
    const parts = () => {
      const quiz = shuffle(LETTER.parts.filter((p) => p.id !== 'signature')).slice(0, 3);
      let k = 0;
      split.classList.add('quiz');
      const one = () => {
        const p = quiz[k];
        const opts = shuffle([p, ...shuffle(LETTER.parts.filter((x) => x.id !== p.id)).slice(0, 3)]);
        let answered = false;
        freshTask(task, `${taskHead('search', 'Letter structure', k, quiz.length)}
          ${taskQ('Your letter is finished! What is the <b>highlighted part</b> called?', 'Suratmu selesai! Apa nama bagian yang disorot?')}
          <div class="opts grid2">${opts.map((o, i) => `<button class="opt" data-i="${i}" data-key="${i + 1}">${esc(o.name)}</button>`).join('')}</div><div class="task-fb" aria-live="polite"></div>`);
        draw(p.id);
        $$('.opt', task).forEach((b) => b.onclick = () => {
          if (answered) return;
          answered = true;
          const o = opts[+b.dataset.i], ok = o.id === p.id;
          run.add('writing', ok ? 1 : 0, 1);
          if (!ok) run.miss({ where: 'Letter structure', q: `In an application letter, which part is this: “${p.why}”`, a: p.name, y: o.name, why: `${p.name} = ${p.tr}.`, wrong: shuffle(LETTER.parts.filter((x) => x.id !== p.id)).slice(0, 3).map((x) => x.name) });
          Sound.play(ok ? 'good' : 'bad');
          $$('.opt', task).forEach((x, i) => { x.disabled = true; if (opts[i].id === p.id) x.classList.add('ok'); });
          if (!ok) b.classList.add('no');
          $('.task-fb', task).innerHTML = UI.fb(ok ? 'good' : 'bad', `<b>${esc(p.name)}</b> = <span lang="id">${esc(p.tr)}. ${esc(p.why)}</span>`);
          UI.nextBtn($('.task-fb', task), 'Next', () => { k++; if (k < quiz.length) one(); else send(); });
        });
      };
      one();
    };

    const send = () => {
      draw(); P.scrollTop = 0;
      const how = job.ad.lines.find((l) => l.id === 'apply').t;
      const via = /upload/i.test(how) ? 'upload' : /email/i.test(how) ? 'email' : 'post';
      const VIA = { email: ['by email', 'Send email', 'send'], post: ['by post', 'Post my letter', 'letter'], upload: ['on the careers website', 'Upload and submit', 'send'] }[via];
      let sent = false;
      freshTask(task, `${taskHead('send', 'Send your application')}
        ${taskQ(`Check your letter. When you are ready, send it with your CV ${VIA[0]}.`, 'Periksa suratmu, lalu kirim bersama CV.')}
        <div class="attach">${via === 'post' ? `<span>${icon('letter')} Application letter (printed)</span><span>${icon('cv')} CV (printed)</span>` : `<span>${icon('clip')} ${esc(Save.data.name.split(' ')[0])}_CV.pdf</span><span>${icon('clip')} Application_Letter.pdf</span>`}</div>
        <button class="btn primary big wide-btn" id="lt-send">${icon(VIA[2])} ${VIA[1]}</button>`);
      $('#lt-send', task).onclick = async () => {
        if (sent) return;
        sent = true; $('#lt-send', task).disabled = true;
        $('.letter', P).classList.add('fly');
        Sound.play('whoosh');
        await run.sleep(800);
        freshTask(task, `<div class="sent pop-in">${icon(VIA[2], 'huge')}<b>Application sent!</b><p>Now wait for ${esc(job.company)} to reply…</p></div>`);
        UI.nextBtn(task, 'Continue', done, 'big');
      };
    };

    salutation();
  },
};
