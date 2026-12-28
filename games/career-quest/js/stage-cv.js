'use strict';
/* ============================================================
   STAGE 2 · BUILD YOUR CV
   a) sort facts into CV sections, bin what doesn't belong (writing)
   b) tailor: choose the 3 most relevant experiences (writing)
   c) tailor: choose the 3 most relevant skills (writing)
   d) action verbs (vocabulary)
   e) reverse chronological order (writing)
   ============================================================ */
const yearEnd = (t) => { const m = String(t).match(/(\d{4})\)?\s*$/) || String(t).match(/(\d{4})(?!.*\d{4})/); return m ? +m[1] : 0; };
const secName = (id) => (id === 'bin' ? 'Bin (not for a CV)' : CV_SECTIONS.find((s) => s.id === id).label);

function cvPaper(job, st) {
  const sec = (id) => {
    let items = '';
    if (id === 'experience' && st.exp) {
      items = st.exp.slice().sort((a, b) => yearEnd(FACTS[b].t) - yearEnd(FACTS[a].t)).map((f) => `<li class="exp"><b>${esc(FACTS[f].t)}</b><span>${esc(FACTS[f].d)}</span></li>`).join('');
    } else if (id === 'skills' && st.skills) {
      items = st.skills.map((f) => `<li>${esc(fill(FACTS[f].t))}</li>`).join('');
    } else {
      items = (st.placed[id] || []).map((f) => `<li>${esc(fill(FACTS[f].t))}</li>`).join('');
    }
    const s = CV_SECTIONS.find((x) => x.id === id);
    return `<section class="cv-sec${items ? ' has' : ''}" data-sec="${id}"><h5>${icon(s.icon)} ${s.label}</h5><ul>${items || '<li class="empty">…</li>'}</ul></section>`;
  };
  return `<div class="cv-paper" style="--jc:${job.color}">
    <header class="cv-head"><div class="cv-photo">${avatar(myLook(), { bg: '#e8eef8' })}</div>
      <div><h2>${esc(Save.data.name)}</h2><div class="cv-role">Curriculum Vitae · applying for <b>${esc(job.title)}</b></div></div></header>
    <div class="cv-cols"><div>${sec('personal')}${sec('education')}${sec('skills')}${sec('interests')}</div>
    <div>${sec('experience')}${sec('achievements')}</div></div>
    <div class="cv-bin" data-sec="bin">${icon('trash')} Not for a CV <b>${(st.placed.bin || []).length}</b></div>
  </div>`;
}

STAGE.cv = {
  run(root, done) {
    const run = G, job = run.job;
    const st = { placed: {} };
    const pickN = (pref, n) => shuffle(Object.keys(FACTS).filter((k) => k.startsWith(pref))).slice(0, n);
    const deck = shuffle([...pickN('p_', 2), 'ed_sma', 'ed_smp', ...pickN('e_', 1), ...pickN('s_', 2), ...pickN('a_', 1), ...pickN('i_', 1), ...pickN('b_', 2)]);
    let di = 0, locked = false;
    const { L, task } = makeSplit(root, 'CV');
    const draw = (secId, flash) => {
      const y = L.scrollTop;
      L.innerHTML = cvPaper(job, st);
      L.scrollTop = y;
      const target = secId && $(`[data-sec="${secId}"]`, L);
      if (target) { if (flash) target.classList.add(flash); reveal(target); }
    };

    /* a) sorting */
    const showCard = () => {
      const f = FACTS[deck[di]];
      locked = false;
      const count = (id) => (st.placed[id] || []).length;
      freshTask(task, `${taskHead('cv', `Build your CV · card ${di + 1} of ${deck.length}`)}
        <div class="bar thin"><i style="width:${di / deck.length * 100}%"></i></div>
        ${taskQ('Where does this information go?', 'Informasi ini masuk ke bagian mana? Ketuk bagiannya, atau buang ke tempat sampah.')}
        <div class="fact-card pop-in">${esc(fill(f.t))}${f.d ? `<small>${esc(f.d)}</small>` : ''}</div>
        <div class="sec-btns">${CV_SECTIONS.map((s, i) => `<button class="secb" data-sec="${s.id}" data-key="${i + 1}">${icon(s.icon)}<span>${s.label}</span>${count(s.id) ? `<em>${count(s.id)}</em>` : ''}</button>`).join('')}<button class="secb bin" data-sec="bin" data-key="7">${icon('trash')}<span>Bin: not for a CV</span></button></div>
        <div class="task-fb" aria-live="polite"></div>`);
      $$('.secb', task).forEach((b) => b.onclick = () => place(b.dataset.sec));
    };
    const place = (secId) => {
      if (locked || di >= deck.length) return;
      locked = true;
      const f = FACTS[deck[di]];
      const ok = f.sec === secId;
      run.add('writing', ok ? 1 : 0, 1);
      (st.placed[f.sec] = st.placed[f.sec] || []).push(deck[di]);
      draw(f.sec, ok ? 'flash-ok' : 'flash-bad');
      $$('.secb', task).forEach((b) => { b.disabled = true; if (b.dataset.sec === f.sec) b.classList.add('ok'); else if (b.dataset.sec === secId) b.classList.add('no'); });
      const next = () => { di++; if (di < deck.length) showCard(); else tailorExp(); };
      if (ok) {
        Sound.play(f.sec === 'bin' ? 'paper' : 'good');
        $('.task-fb', task).innerHTML = UI.fb('good', `<span lang="id">${esc(f.why)}</span>`);
        reveal($('.task-fb', task));
        run.later(next, 1600);
      } else {
        Sound.play('bad');
        run.miss({ where: 'CV sections', q: `Where does “${fill(f.t)}” go on a CV?`, a: secName(f.sec), y: secName(secId), why: f.why, wrong: shuffle([...CV_SECTIONS.map((s) => s.id), 'bin'].filter((x) => x !== f.sec)).slice(0, 3).map(secName) });
        $('.task-fb', task).innerHTML = UI.fb('bad', `<span lang="id">${esc(f.why)}<br><small>${esc(SEC_HINT[f.sec])}</small></span>`, `It goes to ${secName(f.sec)}.`);
        UI.nextBtn($('.task-fb', task), 'Got it', next);
      }
    };

    /* b/c) tailoring */
    const wants = () => `<details class="wants"${window.innerHeight > 700 ? ' open' : ''}><summary>${icon('target')} What ${esc(job.company)} wants</summary><ul>${job.ad.lines.filter((l) => /Requir|Respons/.test(l.sec)).map((l) => `<li>${Rich.html(l.t)}</li>`).join('')}</ul></details>`;
    const tailor = ({ key, pool, weights, title, tr, after }) => {
      let chosen = [], sent = false;
      freshTask(task, `${taskHead('scissors', 'Tailor your CV')}
        ${taskQ(title, tr)}${wants()}
        <div class="pick-list">${pool.map((id) => `<button class="pick" data-id="${id}" aria-pressed="false"><b>${esc(fill(FACTS[id].t))}</b>${FACTS[id].d ? `<span>${esc(FACTS[id].d)}</span>` : ''}</button>`).join('')}</div>
        <div class="task-foot"><button class="btn primary" id="tl-go" disabled>Choose 3 (0/3)</button></div><div class="task-fb" aria-live="polite"></div>`);
      const go = $('#tl-go', task);
      $$('.pick', task).forEach((b) => b.onclick = () => {
        if (sent) return;
        const id = b.dataset.id;
        if (chosen.includes(id)) chosen = chosen.filter((x) => x !== id);
        else if (chosen.length < 3) chosen.push(id);
        else { UI.toast('You can choose only 3. Tap one to remove it first.'); return; }
        Sound.play('pop');
        $$('.pick', task).forEach((x) => { const on = chosen.includes(x.dataset.id); x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
        go.disabled = chosen.length !== 3;
        go.textContent = chosen.length === 3 ? 'Put these 3 on my CV' : `Choose 3 (${chosen.length}/3)`;
      });
      go.onclick = () => {
        if (sent) return;
        sent = true; go.parentElement.remove();
        const w = (id) => weights[id] || 0;
        const max = Object.values(weights).sort((a, b) => b - a).slice(0, 3).reduce((a, b) => a + b, 0);
        const got = Math.min(max, chosen.reduce((a, id) => a + w(id), 0));
        run.add('writing', got, max);
        st[key] = chosen; draw(key === 'exp' ? 'experience' : 'skills', 'flash-ok');
        $$('.pick', task).forEach((x) => {
          const v = w(x.dataset.id);
          if (chosen.includes(x.dataset.id)) { x.classList.add(v === 2 ? 'ok' : v === 1 ? 'meh' : 'no'); x.insertAdjacentHTML('beforeend', `<em class="tag ${v === 2 ? 'g' : v === 1 ? 'y' : 'r'}">${v === 2 ? 'Perfect match' : v === 1 ? 'Useful' : 'Not relevant here'}</em>`); }
          else if (v === 2) x.insertAdjacentHTML('beforeend', '<em class="tag g ghost">Best match (missed)</em>');
          x.disabled = true;
        });
        const perfect = got === max;
        const best = Object.keys(weights).sort((a, b) => weights[b] - weights[a])[0];
        chosen.filter((id) => !w(id)).forEach((id) => run.miss({ where: 'Tailoring · ' + job.title, q: `Which ${key === 'exp' ? 'experience' : 'skill'} is the most useful for a ${job.title}?`, a: fill(FACTS[best].t), y: fill(FACTS[id].t), why: 'Pilih pengalaman dan keterampilan yang sesuai dengan tugas dan syarat di iklan.', wrong: shuffle(pool.filter((x) => !w(x))).slice(0, 3).map((x) => fill(FACTS[x].t)) }));
        const ratio = got / max;
        Sound.play(perfect ? 'good' : ratio >= 0.6 ? 'ok' : 'bad');
        $('.task-fb', task).innerHTML = UI.fb(perfect ? 'good' : ratio >= 0.6 ? 'part' : 'bad', perfect ? 'Your CV matches the job ad.' : `A CV should show what <i>this</i> employer needs. <span lang="id">Bandingkan dengan syarat di iklan.</span>`, perfect ? 'Perfect!' : `Match: ${Math.round(ratio * 100)}%`);
        UI.nextBtn($('.task-fb', task), 'Next', () => after(perfect));
      };
    };
    let perfectExp = false;
    const tailorExp = () => {
      st.exp = []; draw('experience');
      tailor({
        key: 'exp', pool: shuffle(Object.keys(FACTS).filter((k) => k.startsWith('e_'))), weights: job.cv.exp,
        title: 'Your CV has space for <b>three</b> experiences. Choose the three that best match this job.',
        tr: 'CV-mu hanya muat tiga pengalaman. Pilih tiga yang paling sesuai dengan pekerjaan ini.',
        after: (p) => { perfectExp = p; tailorSkills(); },
      });
    };
    const tailorSkills = () => {
      st.skills = []; draw('skills');
      tailor({
        key: 'skills', pool: shuffle(Object.keys(FACTS).filter((k) => k.startsWith('s_'))), weights: job.cv.skills,
        title: 'Now choose your <b>three</b> most useful skills for this job.',
        tr: 'Sekarang pilih tiga keterampilan paling berguna untuk pekerjaan ini.',
        after: (p) => { if (p && perfectExp) award('tailor'); verbs(); },
      });
    };

    /* d) action verbs */
    const verbs = () => {
      const items = shuffle(VERB_ITEMS).slice(0, 3);
      let k = 0;
      const one = () => {
        const it = items[k], opts = shuffle(it.options.map((o, i) => ({ o, ok: i === 0 })));
        let first = true, solved = false;
        freshTask(task, `${taskHead('bolt', 'Action verbs', k, items.length)}
          ${taskQ('Strong CV lines start with an <b>action verb</b>. Complete the line:', 'Baris CV yang kuat diawali kata kerja aksi. Lengkapi barisnya:')}
          <div class="cloze">${esc(it.stem).replace('___', '<span class="blank">_____</span>')}</div>
          <div class="opts row">${opts.map((x, i) => `<button class="opt" data-i="${i}" data-key="${i + 1}">${esc(x.o)}</button>`).join('')}</div><div class="task-fb" aria-live="polite"></div>`);
        $$('.opt', task).forEach((b) => b.onclick = () => {
          if (solved) return;
          const x = opts[+b.dataset.i];
          if (x.ok) {
            solved = true;
            run.add('vocab', first ? 1 : 0, 1); Sound.play('good'); b.classList.add('ok');
            $('.blank', task).textContent = x.o; $('.blank', task).classList.add('filled');
            $$('.opt', task).forEach((o) => o.disabled = true);
            $('.task-fb', task).innerHTML = UI.fb(first ? 'good' : 'part', `<span lang="id">${esc(it.why)}</span>`);
            UI.nextBtn($('.task-fb', task), 'Next', () => { k++; if (k < items.length) one(); else order(); });
          } else {
            if (first) run.miss({ where: 'Action verbs', q: it.stem.replace('___', '_____'), a: it.options[0], y: x.o, why: it.why, wrong: it.options.slice(1) });
            first = false; b.classList.add('no'); b.disabled = true; Sound.play('bad');
            $('.task-fb', task).innerHTML = UI.fb('bad', `<span lang="id">${esc(it.why)}</span>`, 'Try another one.');
            reveal($('.task-fb', task));
          }
        });
      };
      one();
    };

    /* e) order */
    const order = () => {
      const opts = shuffle([['reverse chronological order (newest first)', true], ['chronological order (oldest first)', false], ['alphabetical order', false]]);
      const why = 'CV ditulis dari yang TERBARU ke yang lama: SMA (2023–2026) di atas SMP (2020–2023).';
      let answered = false;
      freshTask(task, `${taskHead('calendar', 'One last rule')}
        ${taskQ('In a CV, education and experience are usually listed in…', 'Di CV, pendidikan dan pengalaman biasanya ditulis dengan urutan…')}
        <div class="opts">${opts.map((o, i) => `<button class="opt" data-i="${i}" data-key="${i + 1}">${esc(o[0])}</button>`).join('')}</div><div class="task-fb" aria-live="polite"></div>`);
      $$('.opt', task).forEach((b) => b.onclick = () => {
        if (answered) return;
        answered = true;
        const ok = opts[+b.dataset.i][1];
        run.add('writing', ok ? 1 : 0, 1);
        if (!ok) run.miss({ where: 'CV order', q: 'In a CV, education and experience are usually listed in…', a: 'reverse chronological order (newest first)', y: opts[+b.dataset.i][0], why, wrong: ['chronological order (oldest first)', 'alphabetical order'] });
        Sound.play(ok ? 'good' : 'bad');
        $$('.opt', task).forEach((o, i) => { o.disabled = true; if (opts[i][1]) o.classList.add('ok'); });
        if (!ok) b.classList.add('no');
        st.placed.education = ['ed_sma', 'ed_smp']; draw('education', 'flash-ok');
        $('.task-fb', task).innerHTML = UI.fb(ok ? 'good' : 'bad', `<span lang="id">${why}</span>`, ok ? 'Newest first. Your CV is ready!' : 'Newest first.');
        UI.nextBtn($('.task-fb', task), 'Save my CV', () => { Sound.play('paper'); done(); }, 'big');
      });
    };

    draw(); showCard();
  },
};
