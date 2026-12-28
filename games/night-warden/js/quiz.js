'use strict';
/* ============================================================
   QUESTION WIDGET - used by prisoners (dialogue) and by the
   practice room, so a question always looks and checks the same.
   ============================================================ */
function el(tag, cls, html) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html != null) e.innerHTML = html;
  return e;
}

/* hooks: onAnswer(correct, widget), onSkip() for a listening question you cannot hear */
function renderQuestion(box, q, hooks) {
  const w = { q, answered: false, correct: false, chosen: null, check: null, feedback: null };
  box.innerHTML = '';
  const read = el('div', 'q-read'), act = el('div', 'q-act');

  if (q.text) read.appendChild(el('div', 'q-text', q.text));   // a short descriptive text to read
  if (q.media && q.media.faces) {                              // spot the difference: two photos
    const m = el('div', 'q-media');
    q.media.faces.forEach((p, k) => {
      const fig = el('figure');
      const cv = el('canvas'); cv.width = 160; cv.height = 160;
      cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Man ' + q.media.labels[k]);
      drawPortrait(cv, p, {});
      fig.append(cv, el('figcaption', '', 'Man ' + q.media.labels[k]));
      m.appendChild(fig);
    });
    read.appendChild(m);
  }
  if (q.ask) act.appendChild(el('div', 'q-ask', q.ask));

  function answer(correct, chosen, btn) {
    if (w.answered) return;
    w.answered = true; w.correct = correct; w.chosen = chosen;
    for (const b of act.querySelectorAll('.q-opt')) {
      b.setAttribute('aria-disabled', 'true'); b.disabled = true;
      if (b.dataset.ok === '1') { b.classList.add('right'); b.querySelector('.mk').innerHTML = icon('check'); }
    }
    if (btn && !correct) { btn.classList.add('wrong'); btn.querySelector('.mk').innerHTML = icon('cross'); }
    for (const b of act.querySelectorAll('.chip')) b.disabled = true;
    if (w.check) w.check.classList.add('hidden');
    hooks.onAnswer(correct, w);
  }

  if (q.kind === 'choice' || q.kind === 'listen') {
    if (q.kind === 'listen') {
      const row = el('div', 'q-listen');
      const play = el('button', 'btn small q-play', icon('sound') + ' Play again');
      play.onclick = () => speak(q.say);
      row.appendChild(play);
      if (hooks.onSkip) {
        const skip = el('button', 'linkbtn', "Can't listen? <i>Tidak bisa dengar? Ganti soal</i>");
        skip.onclick = () => hooks.onSkip(w);
        row.appendChild(skip);
      }
      act.appendChild(row);
      setTimeout(() => { if (box.isConnected && box.contains(row) && !w.answered) speak(q.say); }, 300);
    }
    const wrap = el('div', 'q-opts');
    q.options.forEach((opt, i) => {
      const b = el('button', 'q-opt', `<span class="k">${i + 1}</span><span class="o">${opt}</span><span class="mk"></span>`);
      b.dataset.ok = opt === q.answer ? '1' : '0';
      b.onclick = () => answer(opt === q.answer, opt, b);
      wrap.appendChild(b);
    });
    act.appendChild(wrap);
  } else if (q.kind === 'pics') {            // choose the right picture
    const wrap = el('div', 'q-opts q-pics');
    q.people.forEach((p, i) => {
      const b = el('button', 'q-opt pic', `<span class="k">${i + 1}</span><span class="mk"></span>`);
      b.dataset.ok = i === q.answerIdx ? '1' : '0';
      b.setAttribute('aria-label', 'Picture ' + (i + 1));
      const cv = el('canvas'); cv.width = 220; cv.height = 220;
      drawPortrait(cv, p, {});
      b.appendChild(cv);
      b.onclick = () => answer(i === q.answerIdx, String(i), b);
      wrap.appendChild(b);
    });
    act.appendChild(wrap);
  } else {                                    // put the words in order
    const ans = el('div', 'q-answer'), pool = el('div', 'q-words');
    const picked = [];
    const check = el('button', 'btn primary q-check', IS_TOUCH ? 'Check' : 'Check (Enter)');
    const draw = () => {
      ans.innerHTML = ''; pool.innerHTML = '';
      if (!picked.length) ans.innerHTML = '<span class="ph">Tap the words in order&hellip; <i>Ketuk kata sesuai urutan</i></span>';
      picked.forEach((wi, k) => {
        const b = el('button', 'chip on'); b.textContent = q.words[wi];
        b.onclick = () => { if (w.answered) return; picked.splice(k, 1); Sound.click(); draw(); };
        ans.appendChild(b);
      });
      q.words.forEach((word, wi) => {
        const b = el('button', 'chip'); b.textContent = word;
        b.disabled = picked.includes(wi);
        b.onclick = () => { if (w.answered) return; picked.push(wi); Sound.blip(); draw(); };
        pool.appendChild(b);
      });
      check.disabled = picked.length !== q.words.length;
    };
    check.onclick = () => {
      if (picked.length !== q.words.length || w.answered) return;
      const said = picked.map((wi) => q.words[wi]).join(' ');
      const ok = orderOk(q, said);
      ans.classList.add(ok ? 'right' : 'wrong');
      answer(ok, said, null);
    };
    w.check = check;
    act.append(ans, pool, check);
    draw();
  }

  w.feedback = el('div', 'q-feedback hidden');
  act.appendChild(w.feedback);
  if (read.childElementCount) box.appendChild(read);
  box.appendChild(act);
  box.classList.toggle('has-read', !!read.childElementCount);
  return w;
}

/* the explanation shown after every answer */
function showFeedback(w, extra = '') {
  const q = w.q, f = w.feedback;
  f.className = 'q-feedback ' + (w.correct ? 'ok' : 'bad');
  if (w.correct) {
    f.innerHTML = `<p class="fb-head">${icon('check')} <b>Correct!</b> <span>Benar!</span>${extra}</p><p class="exp">${q.exp}</p>`;
  } else {
    const why = q.kind === 'order' ? 'Urutan katanya belum tepat.' : (q.why && q.why[w.chosen]) || '';
    const right = q.kind === 'pics' ? `Picture ${q.answerIdx + 1}` : q.answer;
    f.innerHTML = `<p class="fb-head">${icon('cross')} <b>Not yet.</b> <span>Belum tepat.</span>${extra}</p>`
      + (why ? `<p class="why">${why}</p>` : '')
      + `<p class="exp">Jawaban benar: <b>${right}</b><br>${q.exp}</p>`;
  }
}
