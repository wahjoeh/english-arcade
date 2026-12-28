'use strict';
/* ============================================================
   MECHANIC 6 · WRITE BACK
   The player types a short personal letter; the rule-based
   checker (checker.js) finds each part, the purpose expression,
   the tone and the mechanics, with colour highlights.
   On phones the pad opens as a full "writing mode" that always
   fits the space left above the on-screen keyboard.
   ============================================================ */
const PadMode = {
  box: null,
  open(box) {
    if (this.box) return;
    this.box = box; box.classList.add('focus-mode'); document.body.classList.add('writing');
    this._fit = () => this.fit();
    if (window.visualViewport) { visualViewport.addEventListener('resize', this._fit); visualViewport.addEventListener('scroll', this._fit); }
    window.addEventListener('resize', this._fit);
    this.fit();
  },
  fit() {
    if (!this.box) return;
    if (!this.box.isConnected) return this.close();
    const vv = window.visualViewport, h = vv ? vv.height : window.innerHeight, top = vv ? vv.offsetTop : 0;
    this.box.style.setProperty('--pad-h', Math.round(h) + 'px'); this.box.style.setProperty('--pad-t', Math.round(top) + 'px');
    this.box.classList.toggle('snug', h < 400); this.box.classList.toggle('tight', h < 300);
  },
  close() {
    if (!this.box) return;
    this.box.classList.remove('focus-mode', 'snug', 'tight'); document.body.classList.remove('writing');
    if (window.visualViewport) { visualViewport.removeEventListener('resize', this._fit); visualViewport.removeEventListener('scroll', this._fit); }
    window.removeEventListener('resize', this._fit);
    this.box = null; TapGuard.hit();
  },
};

MECH.write = {
  async run(root, task, next) {
    const names = task.name ? [].concat(task.name) : null, nm = names ? names[0] : 'Rina';
    const toV = task.to ? VILLAGERS[task.to] : null, purposes = purposeList(task), max = 6;
    const live = G, alive = () => G === live && box.isConnected;
    root.insertAdjacentHTML('beforeend', taskHead('write', task.task, task.taskId,
      `<div class="pp-tags">${purposes.map((p) => `<span class="pill">${PURPOSES[p].icon} ${esc(PURPOSES[p].name)} · <i>${esc(PURPOSES[p].ex)}</i></span>`).join('')}<span class="pill">📏 ${task.min}–${task.max} words</span></div>`));
    const box = document.createElement('div'); box.className = 'writer card pop-in form-' + task.form;
    const GROUPS = [['👋', 'Greeting', STARTERS.greeting, 'line'], ['💬', 'Opening', STARTERS.opening, 'text'],
      ['🎯', 'Purpose', [].concat(...purposes.map((p) => STARTERS.purpose[p] || [])), 'text'], ['🔚', 'Closing', STARTERS.closing, 'text'], ['💌', 'Sign-off', STARTERS.close, 'close']];
    const FORM = { postcard: '🏞️ Postcard', card: '🎴 Card', note: '🗒️ Note', letter: '✉️ Letter' };
    box.innerHTML = `<div class="wr-to">${toV ? face(task.to) : coco()}<div><small>To</small><b>${esc(toV ? toV.name : task.toName || nm)}</b><small>${task.form === 'email' ? `✉️ ${esc((toV ? toV.name : nm).toLowerCase().replace(/[^a-z]/g, ''))}@lumi.post` : FORM[task.form] || ''}</small></div>
        <button class="btn sm ghost pad-done">Done</button></div>
      <details class="pad-task"><summary>🎯 Task</summary><p>${esc(task.task)}</p></details>
      <div class="starters"><div class="st-tabs" role="group" aria-label="Sentence starters">${GROUPS.map((g, i) => `<button class="chip st-tab${i ? '' : ' on'}" data-i="${i}">${g[0]} ${g[1]}</button>`).join('')}</div><div class="st-row"></div></div>
      <div class="pad"><textarea rows="9" maxlength="1600" spellcheck="true" autocapitalize="sentences" aria-label="Your letter" placeholder="Hi ${esc(nm)},&#10;How are you? …&#10;&#10;Love,&#10;${esc(firstName())}"></textarea>
        <div class="space"><i></i></div></div>
      <div class="wb-tools"><span class="wc" aria-live="off">0 words</span><button class="btn sm ghost ex">💡 Model letter</button><button class="btn sm primary pad-chk">✔ Check</button></div>
      <div class="model hidden"><b>Model (another student's letter)</b><div class="model-t">${highlightReply(task.model, task)}</div><small>Contoh ini mengurangi sedikit poin menulismu (×0,75). Tulis suratmu SENDIRI, jangan disalin.</small></div>
      <div class="wr-res" aria-live="polite"></div>
      <div class="row-btns wr-btns"><button class="btn ghost skip">Skip (0 pts)</button><button class="btn primary chk">✔ Check my letter</button><button class="btn good send hidden">📨 Send it!</button></div>`;
    root.appendChild(box);
    const ta = $('textarea', box), sendB = $('.send', box), D = (Save.data.run && Save.data.run.draft) || null;
    let last = null, sawModel = false, saveT = 0;
    if (D && D.ref === taskRef()) { ta.value = D.text || ''; sawModel = !!D.model; if (ta.value) UI.toast('📝 Your draft is back.'); }
    const keep = () => { clearTimeout(saveT); saveT = 0; if (Save.data.run && G === live) { Save.data.run.draft = { ref: taskRef(), text: ta.value, model: sawModel }; Save.save(); } };
    G.cleanup.push(() => { clearTimeout(saveT); PadMode.close(); window.removeEventListener('pagehide', keep); });
    window.addEventListener('pagehide', keep);
    const stale = () => { last = null; sendB.classList.add('hidden'); };
    const wc = () => {
      const n = words(ta.value).length, el = $('.wc', box);
      el.textContent = n < task.min ? `${n} words · min ${task.min}` : `${n} / ${task.max} words`;
      el.classList.toggle('over', n > task.max); el.classList.toggle('ok', n >= task.min && n <= task.max);
      $('.space i', box).style.width = Math.min(100, n / task.max * 100) + '%';
      $('.space', box).classList.toggle('full', n > task.max);
    };
    ta.addEventListener('input', () => { wc(); stale(); if (Math.random() < 0.4) Sound.play('key'); if (!saveT) saveT = setTimeout(keep, 1200); });
    ta.addEventListener('focus', () => { if (window.innerWidth < 760 || window.innerHeight < 500) PadMode.open(box); });
    $('.pad-done', box).onclick = () => { ta.blur(); PadMode.close(); keep(); UI.scrollTo($('.pad', box), 'center'); };
    /* sentence starters: one row, chosen by tab; buttons never steal the focus (keyboard stays open) */
    const insert = (s, kind) => {
      const pos = document.activeElement === ta || ta.selectionStart ? ta.selectionStart : ta.value.length;
      const before = ta.value.slice(0, pos), after = ta.value.slice(ta.selectionEnd > pos ? ta.selectionEnd : pos);
      let ins = s;
      if (kind === 'line') ins = (before && !/\n$/.test(before) ? '\n' : '') + s + '\n';
      else if (kind === 'close') ins = (before && !/\n$/.test(before) ? '\n' : '') + s + '\n' + (after.trim() ? '' : firstName());
      else ins = (before && !/\s$/.test(before) ? ' ' : '') + s + ' ';
      ta.value = before + ins + after;
      const cur = (before + ins).length; ta.focus(); ta.setSelectionRange(cur, cur); wc(); stale(); keep();
    };
    const tab = (i) => {
      $$('.st-tab', box).forEach((b) => b.classList.toggle('on', +b.dataset.i === i));
      const g = GROUPS[i];
      $('.st-row', box).innerHTML = g[2].map((s, k) => `<button class="chip st" data-k="${k}">${esc(s.replace('{name}', nm))}</button>`).join('');
      $$('.st', box).forEach((b) => { b.onclick = () => insert(g[2][+b.dataset.k].replace('{name}', nm), g[3]); });
    };
    tab(0);
    $('.starters', box).addEventListener('pointerdown', (e) => { if (e.target.closest('button') && document.activeElement === ta) e.preventDefault(); });
    $('.starters', box).addEventListener('mousedown', (e) => { if (document.activeElement === ta) e.preventDefault(); });
    $$('.st-tab', box).forEach((b) => { b.onclick = () => tab(+b.dataset.i); });
    $('.ex', box).onclick = () => { const open = $('.model', box).classList.toggle('hidden') === false; if (open) { sawModel = true; keep(); ta.blur(); PadMode.close(); UI.scrollTo($('.model', box)); } };
    const check = () => {
      const t = ta.value.trim();
      if (words(t).length < 5) { UI.shake($('.pad', box)); UI.toast('✍️ Write a little more first! <small>Tulis dulu suratmu.</small>'); return; }
      ta.blur(); PadMode.close(); keep();
      last = checkReply(t, task);
      last.copied = copyRatio(t, task.model) > 0.6;
      const ratio = last.passed / last.total;
      $('.wr-res', box).innerHTML = `<div class="score-pill ${ratio >= 0.85 ? 'good' : ratio >= 0.6 ? 'part' : 'bad'}">${last.passed}/${last.total} checks</div>
        ${last.copied ? '<div class="fb part"><span>🟡</span><div>Sebagian besar surat ini sama dengan contoh. Ganti dengan kalimatmu sendiri supaya poinnya penuh.</div></div>' : ''}
        <ul class="checks">${last.checks.slice().sort((a, b) => a.ok - b.ok).map((c) => `<li class="${c.ok ? 'ok' : 'no'}">${c.ok ? '✅' : '⚠️'} ${esc(c.label)}${c.ok ? '' : `<small>${esc(c.tip)}</small>`}</li>`).join('')}</ul>
        ${last.hints.length ? `<div class="hints"><b>💡 Tips (tidak mengurangi poin)</b><ul>${last.hints.map((h) => `<li>${h}</li>`).join('')}</ul></div>` : ''}
        <div class="hl-legend">${HL_LEGEND.map(([k, l]) => `<mark class="${k}">${l}</mark>`).join('')}</div>
        <div class="hl-preview">${highlightReply(t, task)}</div>`;
      Sound.play(ratio >= 0.85 ? 'good' : 'ok');
      sendB.classList.remove('hidden');
      sendB.textContent = ratio >= 0.85 ? '📨 Send it!' : `📨 Send anyway (${last.passed}/${last.total})`;
      $('.chk', box).textContent = '✔ Check again';
      UI.scrollTo($('.wr-res', box), 'start');
    };
    $('.chk', box).onclick = check; $('.pad-chk', box).onclick = check;
    wc();
    const result = await new Promise((resolve) => {
      sendB.onclick = () => { if (last) resolve('send'); };
      $('.skip', box).onclick = () => {
        const m = UI.modal(`<div class="center">${coco('sad', 'xl')}<h3>Skip this letter?</h3><p>Kamu mendapat 0 poin untuk Writing hari ini.</p><div class="row-btns center"><button class="btn ghost" id="sk-y">Skip</button><button class="btn primary" id="sk-n">Keep writing</button></div></div>`);
        $('#sk-n', m).onclick = () => UI.close();
        $('#sk-y', m).onclick = () => { UI.close(); resolve('skip'); };
      };
    });
    $$('button, textarea', box).forEach((b) => { b.disabled = true; });
    box.classList.add('answered');
    if (result === 'skip') {
      G.add('writing', 0, max);
      G.miss('Write Back', task.task, task.model, 'Kamu melewati tugas menulis ini.');
    } else {
      const ratio = last.passed / last.total;
      G.add('writing', Math.round(ratio * max * (sawModel || last.copied ? 0.75 : 1) * 10) / 10, max);
      last.checks.forEach((c) => { if (c.ok) Mist.hit('w:' + c.id); else G.miss('Write Back', c.label, '', c.tip, 'w:' + c.id); });
      if (last.passed === last.total && !last.copied) award('writer');
      streak(ratio >= 0.85, null);
      if (ratio >= 0.85) { addCoins(sawModel ? 2 : 5, box); if (task.to) addHeart(task.to); }
      const bird = document.createElement('div'); bird.className = 'fly-bird'; bird.innerHTML = cocoFly();
      document.body.appendChild(bird); Sound.play('flap'); setTimeout(() => Sound.play('coo'), 500); setTimeout(() => bird.remove(), 2200);
      const mood = ratio >= 0.85 ? 'love' : ratio >= 0.6 ? 'happy' : 'confused', who = task.to || null;
      const react = document.createElement('div'); react.className = 'react card pop-in';
      react.innerHTML = `${who ? face(who, { mood, size: 'xl' }) : coco(mood, 'xl')}
        <div class="bubble"><b>${esc(who ? VILLAGERS[who].name : 'Coco')}:</b> “${esc(pick(REACT[mood]))}”<small>${mood === 'love' ? 'Suratmu lengkap dan hangat!' : mood === 'happy' ? 'Bagus! Perbaiki bagian bertanda ⚠️ lain kali.' : 'Suratmu masih kurang beberapa bagian penting — lihat daftar ⚠️.'}</small></div>`;
      await wait(900);
      if (!alive()) return;
      root.appendChild(react);
    }
    taskEnd(root, 'See my shift report ›', next);
  },
};
