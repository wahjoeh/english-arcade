'use strict';
/* ============================================================
   STAGE 1 · READ THE VACANCY
   a) tap the line of the ad that answers each question (reading)
   b) decode the ad's abbreviations (vocabulary)
   ============================================================ */
const STAGE = {};

/* document on one side, task on the other (stacked on phones) */
function makeSplit(root, docName) {
  root.innerHTML = `<div class="split">
    <div class="pane-l scroll"></div>
    <div class="split-bar"><button class="peek" aria-pressed="false">${icon('expand')}<span>Bigger ${docName}</span></button></div>
    <div class="pane-r scroll"><div class="task card"></div></div></div>`;
  const split = $('.split', root), peek = $('.peek', root);
  peek.onclick = () => {
    const big = split.classList.toggle('doc-big');
    peek.setAttribute('aria-pressed', big);
    peek.innerHTML = `${icon(big ? 'shrink' : 'expand')}<span>${big ? 'Bigger task' : 'Bigger ' + docName}</span>`;
  };
  return { split, L: $('.pane-l', root), task: $('.task', root) };
}
/* small heading above every task, with progress dots */
function taskHead(ic, label, k, n) {
  return `<div class="task-k">${icon(ic)}<span>${label}</span>${n ? `<span class="dots" role="img" aria-label="${k + 1} of ${n}">${Array.from({ length: n }, (_, i) => `<i class="${i < k ? 'done' : i === k ? 'now' : ''}"></i>`).join('')}</span>` : ''}</div>`;
}
const taskQ = (en, id) => `<div class="task-q"><div class="en">${en}</div><div class="tr" lang="id">${id}</div></div>`;
/* a new task starts at the top of its pane */
function freshTask(task, html) { task.innerHTML = html; const p = task.closest('.scroll'); if (p) p.scrollTop = 0; }

function adHTML(job, { tappable = false } = {}) {
  const ad = job.ad;
  const secs = [];
  ad.lines.forEach((l) => { let s = secs.find((x) => x.name === l.sec); if (!s) secs.push(s = { name: l.sec, lines: [] }); s.lines.push(l); });
  return `<article class="ad" style="--jc:${job.color}">
    <div class="ad-mast">${esc(ad.masthead)}</div>
    <div class="ad-top">${logo(job)}<div><div class="ad-co">${esc(job.company)}</div><h2>${esc(ad.headline)}</h2></div></div>
    <p class="ad-intro">${Rich.html(ad.intro)}</p>
    ${secs.map((s) => `<div class="ad-sec"><h4>${esc(s.name)}</h4>${s.lines.map((l) => `<div class="ad-line${tappable ? ' tap' : ''}" data-line="${l.id}"${tappable ? ' tabindex="0" role="button"' : ''}>${s.lines.length > 1 && /Respons|Requir|Benef/.test(s.name) ? '<i>•</i> ' : ''}${Rich.html(l.t)}</div>`).join('')}</div>`).join('')}
  </article>`;
}

STAGE.ad = {
  run(root, done) {
    const run = G, job = run.job;
    const { split, L, task } = makeSplit(root, 'ad');
    L.innerHTML = adHTML(job, { tappable: true });
    const qs = job.ad.questions;
    let qi = 0, tries = 0, locked = false;
    const lineText = (id) => Rich.plain(job.ad.lines.find((l) => l.id === id).t);
    const where = 'Job ad · ' + job.company;

    const ask = () => {
      const q = qs[qi]; tries = 0; locked = false;
      freshTask(task, `${taskHead('ad', 'Read the job ad', qi, qs.length)}
        <div class="task-q with-say"><div><div class="en">${Rich.html(q.q)}</div><div class="tr" lang="id">${esc(q.tr)}</div></div>${UI.say(q.q)}</div>
        <div class="task-hint">Tap the line in the ad that answers the question.</div><div class="task-fb" aria-live="polite"></div>`);
      $$('.ad-line', root).forEach((l) => l.classList.remove('wrong'));
    };
    const nextQ = () => { qi++; if (qi < qs.length) ask(); else abbr(); };
    const solved = (el, state, pts) => {
      locked = true;
      const q = qs[qi];
      el.classList.add('found'); reveal(el, 'center');
      $('.task-fb', task).innerHTML = UI.fb(state, `<span lang="id">${esc(q.why || '')}</span>`, state === 'bad' ? 'Look at the highlighted line.' : pts === 2 ? 'Well read!' : 'Correct.');
      UI.nextBtn($('.task-fb', task), qi < qs.length - 1 ? 'Next question' : 'Next task', () => { el.classList.remove('found'); el.classList.add('done'); nextQ(); });
    };
    $$('.ad-line', root).forEach((el) => {
      el.addEventListener('click', (e) => {
        if (e.target.closest('[data-vw]') || locked || qi >= qs.length) return;
        const q = qs[qi], answers = [].concat(q.a);
        if (answers.includes(el.dataset.line)) {
          const pts = tries === 0 ? 2 : tries === 1 ? 1 : 0;
          run.add('reading', pts, 2);
          Sound.play('good'); split.classList.remove('doc-big');
          solved(el, pts === 2 ? 'good' : 'part', pts);
        } else {
          tries++; el.classList.remove('wrong'); void el.offsetWidth; el.classList.add('wrong'); Sound.play('bad');
          const right = $(`.ad-line[data-line="${answers[0]}"]`, root);
          if (tries >= 3) {
            run.add('reading', 0, 2);
            run.miss({ where, q: q.q, a: lineText(answers[0]), why: q.why, wrong: shuffle(job.ad.lines.filter((l) => !answers.includes(l.id))).slice(0, 3).map((l) => l.t) });
            solved(right, 'bad', 0);
          } else {
            const sec = job.ad.lines.find((l) => l.id === el.dataset.line).sec;
            $('.task-fb', task).innerHTML = UI.fb('bad', `<span lang="id">Baris itu ada di bagian “${esc(sec)}” (${AD_SEC_ID[sec] || 'bagian lain'}). Cari kata kunci dari pertanyaan. Sisa kesempatan: ${3 - tries}.</span>`, 'Not that line.');
            reveal($('.task-fb', task));
          }
        }
      });
    });

    /* b) abbreviations */
    const abbr = () => {
      const pairs = shuffle(job.ad.abbr).slice(0, 4);
      const right = shuffle(pairs.map((p) => p[1]));
      const fails = {};
      let sel = null, matched = 0;
      locked = true;
      freshTask(task, `${taskHead('search', 'Job ads love short forms')}
        ${taskQ('Match each abbreviation from the ad with its meaning.', 'Ketuk singkatan di kiri, lalu ketuk artinya di kanan.')}
        <div class="match"><div class="m-col">${pairs.map((p) => `<button class="m-it ab" data-k="${esc(p[0])}">${esc(p[0])}</button>`).join('')}</div>
        <div class="m-col">${right.map((m, i) => `<button class="m-it mean" data-m="${esc(m)}" data-key="${i + 1}">${esc(m)}</button>`).join('')}</div></div><div class="task-fb" aria-live="polite"></div>`);
      // highlight the abbreviations in the ad
      $$('.ad-line', root).forEach((l) => { l.classList.remove('done'); if (pairs.some((p) => l.textContent.includes(p[0]))) l.classList.add('has-abbr'); });
      const first = $('.ad-line.has-abbr', root); if (first) reveal(first, 'start');
      const fb = () => $('.task-fb', task);
      const choose = (b) => { $$('.ab', task).forEach((x) => { x.classList.remove('sel'); x.setAttribute('aria-pressed', 'false'); }); if (b) { b.classList.add('sel'); b.setAttribute('aria-pressed', 'true'); } sel = b; };
      $$('.ab', task).forEach((b) => b.onclick = () => { if (!b.classList.contains('ok')) choose(b); });
      choose($('.ab', task));
      $$('.mean', task).forEach((b) => b.onclick = () => {
        if (b.classList.contains('ok') || !sel) return;
        const pair = pairs.find((p) => p[0] === sel.dataset.k);
        const meaning = (p) => `<b>${esc(p[0])}</b> = ${esc(p[1])}${ABBR_ID[p[0]] ? ` <span lang="id">(${esc(ABBR_ID[p[0]])})</span>` : ''}`;
        if (pair[1] === b.dataset.m) {
          sel.classList.remove('sel'); sel.classList.add('ok'); b.classList.add('ok'); Sound.play('good');
          run.add('vocab', fails[pair[0]] ? 0 : 1, 1); matched++;
          fb().innerHTML = UI.fb('good', meaning(pair), 'Match!');
          if (matched < pairs.length) { choose($$('.ab', task).find((x) => !x.classList.contains('ok'))); return; }
          sel = null;
          $$('.ad-line', root).forEach((l) => l.classList.remove('has-abbr'));
          fb().innerHTML = UI.fb('good', 'You understand the vacancy. Time to prepare your CV!', 'All matched!');
          UI.nextBtn(fb(), 'Build my CV', done, 'big');
        } else {
          fails[pair[0]] = (fails[pair[0]] || 0) + 1; Sound.play('bad');
          b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake');
          run.miss({ where: 'Abbreviations', q: `In a job ad, what does “${pair[0]}” mean?`, a: pair[1], why: ABBR_ID[pair[0]] ? `${pair[0]} = ${pair[1]} (${ABBR_ID[pair[0]]}).` : '', wrong: shuffle(Array.from(new Set(JOBS.flatMap((j) => j.ad.abbr.map((x) => x[1]))))).filter((m) => m !== pair[1]).slice(0, 3) });
          const line = job.ad.lines.find((l) => l.t.includes(pair[0]));
          fb().innerHTML = UI.fb('bad', fails[pair[0]] >= 2
            ? `${meaning(pair)}. <span lang="id">Sekarang ketuk artinya.</span>`
            : `<span lang="id">“${esc(pair[0])}” bukan “${esc(b.dataset.m)}”. Lihat konteksnya di iklan:</span> <i>“${esc(line ? Rich.plain(line.t) : '')}”</i>`);
          reveal(fb());
        }
      });
    };
    ask();
  },
};
