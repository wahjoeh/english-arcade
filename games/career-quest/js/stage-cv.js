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
    return `<section class="cv-sec" data-sec="${id}"><h5>${s.icon} ${s.label}</h5><ul>${items || '<li class="empty">…</li>'}</ul></section>`;
  };
  return `<div class="cv-paper" style="--jc:${job.color}">
    <header class="cv-head"><div class="cv-photo">${avatar(myLook(), { bg: '#e8eef8' })}</div>
      <div><h2>${esc(Save.data.name)}</h2><div class="cv-role">Curriculum Vitae · applying for <b>${esc(job.title)}</b></div></div></header>
    <div class="cv-cols"><div>${sec('personal')}${sec('education')}${sec('skills')}${sec('interests')}</div>
    <div>${sec('experience')}${sec('achievements')}</div></div>
    <button class="cv-bin" data-sec="bin">🗑️ Not for a CV <b>${(st.placed.bin || []).length}</b></button>
  </div>`;
}

STAGE.cv = {
  run(root, done) {
    const job = G.job;
    const st = { placed: {} };
    G.cv = st;
    const pickN = (pref, n) => shuffle(Object.keys(FACTS).filter((k) => k.startsWith(pref))).slice(0, n);
    const deck = shuffle([...pickN('p_', 2), 'ed_sma', 'ed_smp', ...pickN('e_', 1), ...pickN('s_', 2), ...pickN('a_', 1), ...pickN('i_', 1), ...pickN('b_', 2)]);
    let di = 0;
    root.innerHTML = `<div class="split"><div class="pane-l" id="cv-l"></div><div class="pane-r"><div class="task card" id="cv-task"></div></div></div>`;
    const L = $('#cv-l', root), task = $('#cv-task', root);
    const draw = () => { L.innerHTML = cvPaper(job, st); };

    /* a) sorting */
    const showCard = () => {
      const f = FACTS[deck[di]];
      task.innerHTML = `<div class="task-k">🧾 Build your CV · card ${di + 1} of ${deck.length}</div>
        <div class="task-q"><div class="en">Where does this information go? Tap a section of your CV — or the bin.</div><div class="tr">Informasi ini masuk ke bagian mana? Ketuk bagian CV — atau tempat sampah.</div></div>
        <div class="fact-card pop-in">${esc(fill(f.t))}${f.d ? `<small>${esc(f.d)}</small>` : ''}</div>
        <div class="sec-btns">${CV_SECTIONS.map((s) => `<button class="btn sm" data-sec="${s.id}">${s.icon} ${s.label}</button>`).join('')}<button class="btn sm bin" data-sec="bin">🗑️ Bin</button></div>
        <div class="task-fb"></div>`;
      $$('[data-sec]', task).forEach((b) => b.onclick = () => place(b.dataset.sec));
      $$('[data-sec]', L).forEach((b) => { b.classList.add('drop'); b.onclick = () => place(b.dataset.sec); });
    };
    const place = (secId) => {
      if (task.dataset.lock) return;
      const id = deck[di], f = FACTS[id];
      const ok = f.sec === secId;
      G.add('writing', ok ? 1 : 0, 1, 'cv');
      (st.placed[f.sec] = st.placed[f.sec] || []).push(id);
      draw();
      const target = $(`[data-sec="${f.sec}"]`, L); if (target) { target.classList.add(ok ? 'flash-ok' : 'flash-bad'); }
      if (ok) { Sound.play(f.sec === 'bin' ? 'paper' : 'good'); $('.task-fb', task).innerHTML = UI.fb(true, esc(f.why)); }
      else { Sound.play('bad'); G.miss('CV sections', fill(f.t), CV_SECTIONS.find((s) => s.id === f.sec) ? CV_SECTIONS.find((s) => s.id === f.sec).label : 'Bin (not for a CV)', f.why); $('.task-fb', task).innerHTML = UI.fb(false, esc(f.why) + `<br><small>${esc(SEC_HINT[f.sec])}</small>`); }
      task.dataset.lock = 1; $$('.sec-btns button', task).forEach((b) => b.disabled = true);
      setTimeout(() => { delete task.dataset.lock; di++; if (di < deck.length) showCard(); else tailorExp(); }, ok ? 1000 : 2400);
    };

    /* b/c) tailoring */
    const wants = () => `<div class="wants"><b>🎯 What ${esc(job.company)} wants:</b><ul>${job.ad.lines.filter((l) => /Requir|Respons/.test(l.sec)).map((l) => `<li>${Rich.html(l.t)}</li>`).join('')}</ul></div>`;
    const tailor = ({ key, pool, weights, title, tr, after }) => {
      let chosen = [];
      task.innerHTML = `<div class="task-k">✂️ Tailor your CV</div>
        <div class="task-q"><div class="en">${title}</div><div class="tr">${tr}</div></div>${wants()}
        <div class="pick-list">${pool.map((id) => `<button class="pick" data-id="${id}"><b>${esc(fill(FACTS[id].t))}</b>${FACTS[id].d ? `<span>${esc(FACTS[id].d)}</span>` : ''}</button>`).join('')}</div>
        <button class="btn primary" id="tl-go" disabled>Put these 3 on my CV</button><div class="task-fb"></div>`;
      $$('.pick', task).forEach((b) => b.onclick = () => {
        if (task.dataset.lock) return;
        const id = b.dataset.id;
        if (chosen.includes(id)) chosen = chosen.filter((x) => x !== id);
        else if (chosen.length < 3) chosen.push(id);
        else { UI.toast('You can choose only 3. Tap one to remove it first.'); return; }
        $$('.pick', task).forEach((x) => x.classList.toggle('on', chosen.includes(x.dataset.id)));
        $('#tl-go', task).disabled = chosen.length !== 3;
      });
      $('#tl-go', task).onclick = () => {
        task.dataset.lock = 1; $('#tl-go', task).disabled = true;
        const w = (id) => weights[id] || 0;
        const max = Object.values(weights).sort((a, b) => b - a).slice(0, 3).reduce((a, b) => a + b, 0);
        const got = Math.min(max, chosen.reduce((a, id) => a + w(id), 0));
        G.add('writing', got, max, 'cv');
        st[key] = chosen; draw();
        $$('.pick', task).forEach((x) => {
          const v = w(x.dataset.id);
          if (chosen.includes(x.dataset.id)) x.insertAdjacentHTML('beforeend', `<em class="tag ${v === 2 ? 'g' : v === 1 ? 'y' : 'r'}">${v === 2 ? 'Perfect match' : v === 1 ? 'Useful' : 'Not relevant here'}</em>`);
          else if (v === 2) x.insertAdjacentHTML('beforeend', '<em class="tag g ghost">Best match – missed</em>');
        });
        const perfect = got === max;
        chosen.filter((id) => !w(id)).forEach((id) => G.miss('Tailoring', fill(FACTS[id].t), 'Not relevant for ' + job.title, 'Pilih pengalaman/keterampilan yang sesuai iklan.'));
        Sound.play(perfect ? 'good' : got / max >= 0.6 ? 'ok' : 'bad');
        $('.task-fb', task).innerHTML = UI.fb(got / max >= 0.6, perfect ? 'Perfect! Your CV matches the job ad.' : `Match: ${Math.round(got / max * 100)}%. A CV should show what <i>this</i> employer needs.`, !perfect);
        task.insertAdjacentHTML('beforeend', '<button class="btn primary" id="tl-next">Next ›</button>');
        $('#tl-next', task).onclick = () => { delete task.dataset.lock; after(perfect); };
        $('#tl-next', task).scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      };
    };
    let perfectExp = false;
    const tailorExp = () => {
      st.exp = []; draw();
      tailor({
        key: 'exp', pool: shuffle(Object.keys(FACTS).filter((k) => k.startsWith('e_'))), weights: job.cv.exp,
        title: 'Your CV has space for <b>three</b> experiences. Choose the three that best match this job.',
        tr: 'CV-mu hanya muat tiga pengalaman. Pilih tiga yang paling sesuai dengan pekerjaan ini.',
        after: (p) => { perfectExp = p; tailorSkills(); },
      });
    };
    const tailorSkills = () => {
      st.skills = []; draw();
      tailor({
        key: 'skills', pool: shuffle(Object.keys(FACTS).filter((k) => k.startsWith('s_'))), weights: job.cv.skills,
        title: 'Now choose your <b>three</b> most useful skills for this job.',
        tr: 'Sekarang pilih tiga keterampilan paling berguna untuk pekerjaan ini.',
        after: (p) => { if (p && perfectExp) award('tailor'); verbs(); },
      });
    };

    /* d) action verbs */
    const verbs = () => {
      const items = shuffle(VERB_ITEMS).slice(0, 2);
      let k = 0;
      const one = () => {
        const it = items[k], opts = shuffle(it.options.map((o, i) => ({ o, ok: i === 0 })));
        let first = true;
        task.innerHTML = `<div class="task-k">💪 Action verbs · ${k + 1} of ${items.length}</div>
          <div class="task-q"><div class="en">Strong CV lines start with an <b>action verb</b>. Complete the line:</div><div class="tr">Baris CV yang kuat diawali kata kerja aksi. Lengkapi barisnya:</div></div>
          <div class="cloze">${esc(it.stem).replace('___', '<span class="blank">_____</span>')}</div>
          <div class="opts row">${opts.map((x, i) => `<button class="opt" data-i="${i}">${esc(x.o)}</button>`).join('')}</div><div class="task-fb"></div>`;
        $$('.opt', task).forEach((b) => b.onclick = () => {
          const x = opts[+b.dataset.i];
          if (x.ok) {
            G.add('vocab', first ? 1 : 0, 1, 'cv'); Sound.play('good'); b.classList.add('ok');
            $('.blank', task).textContent = x.o; $('.blank', task).classList.add('filled');
            $('.task-fb', task).innerHTML = UI.fb(true, esc(it.why), !first);
            $$('.opt', task).forEach((o) => o.disabled = true);
            setTimeout(() => { k++; if (k < items.length) one(); else order(); }, 1500);
          } else {
            if (first) G.miss('Action verbs', it.stem.replace('___', '_____'), it.options[0], it.why);
            first = false; b.classList.add('no'); b.disabled = true; Sound.play('bad');
            $('.task-fb', task).innerHTML = UI.fb(false, esc(it.why));
          }
        });
      };
      one();
    };

    /* e) order */
    const order = () => {
      const opts = shuffle([['reverse chronological order (newest first)', true], ['chronological order (oldest first)', false], ['alphabetical order', false]]);
      task.innerHTML = `<div class="task-k">📅 One last rule</div>
        <div class="task-q"><div class="en">In a CV, education and experience are usually listed in…</div><div class="tr">Di CV, pendidikan dan pengalaman biasanya ditulis dengan urutan…</div></div>
        <div class="opts">${opts.map((o, i) => `<button class="opt" data-i="${i}">${esc(o[0])}</button>`).join('')}</div><div class="task-fb"></div>`;
      $$('.opt', task).forEach((b) => b.onclick = () => {
        const ok = opts[+b.dataset.i][1];
        G.add('writing', ok ? 1 : 0, 1, 'cv');
        if (!ok) G.miss('CV order', 'Education & experience order', 'reverse chronological (newest first)');
        Sound.play(ok ? 'good' : 'bad');
        $$('.opt', task).forEach((o, i) => { o.disabled = true; if (opts[i][1]) o.classList.add('ok'); });
        if (!ok) b.classList.add('no');
        st.placed.education = ['ed_sma', 'ed_smp']; draw();
        $('.task-fb', task).innerHTML = UI.fb(ok, 'Newest first: SMA (2023–2026) above SMP (2020–2023). Your CV is ready!');
        task.insertAdjacentHTML('beforeend', '<button class="btn primary big" id="cv-done">💾 Save my CV ›</button>');
        $('#cv-done', task).onclick = () => { Sound.play('paper'); done(); };
      });
    };

    draw(); showCard();
  },
};
