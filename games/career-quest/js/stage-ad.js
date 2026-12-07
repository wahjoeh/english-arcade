'use strict';
/* ============================================================
   STAGE 1 · READ THE VACANCY
   a) tap the line of the ad that answers each question (reading)
   b) decode the ad's abbreviations (vocabulary)
   ============================================================ */
const STAGE = {};

function adHTML(job, { tappable = false } = {}) {
  const ad = job.ad;
  const secs = [];
  ad.lines.forEach((l) => { let s = secs.find((x) => x.name === l.sec); if (!s) secs.push(s = { name: l.sec, lines: [] }); s.lines.push(l); });
  return `<article class="ad" style="--jc:${job.color}">
    <div class="ad-mast">${esc(ad.masthead)}</div>
    <div class="ad-top"><div class="ad-logo">${job.logo}</div><div><div class="ad-co">${esc(job.company)}</div><h2>${esc(ad.headline)}</h2></div></div>
    <p class="ad-intro">${Rich.html(ad.intro)}</p>
    ${secs.map((s) => `<div class="ad-sec"><h4>${esc(s.name)}</h4>${s.lines.map((l) => `<div class="ad-line${tappable ? ' tap' : ''}" data-line="${l.id}">${s.lines.length > 1 && /Respons|Requir|Benef/.test(s.name) ? '<i>•</i> ' : ''}${Rich.html(l.t)}</div>`).join('')}</div>`).join('')}
  </article>`;
}

STAGE.ad = {
  run(root, done) {
    const job = G.job;
    root.innerHTML = `<div class="split">
      <div class="pane-l">${adHTML(job, { tappable: true })}</div>
      <div class="pane-r"><div class="task card" id="ad-task"></div></div></div>`;
    const qs = job.ad.questions;
    let qi = 0, tries = 0;
    const task = $('#ad-task', root);

    const ask = () => {
      const q = qs[qi]; tries = 0;
      task.innerHTML = `<div class="task-k">📄 Read the job ad · Question ${qi + 1} of ${qs.length}</div>
        <div class="task-q">${UI.en(q.q, q.tr)} ${UI.say(q.q)}</div>
        <div class="task-hint">👆 Tap the line in the ad that answers the question.</div><div class="task-fb"></div>`;
      $$('.ad-line', root).forEach((l) => l.classList.remove('wrong'));
    };
    $$('.ad-line', root).forEach((el) => {
      el.addEventListener('click', (e) => {
        if (e.target.closest('[data-vw]') || qi >= qs.length || task.dataset.lock) return;
        const q = qs[qi];
        if (el.dataset.line === q.a) {
          const pts = tries === 0 ? 2 : tries === 1 ? 1 : 0;
          G.add('reading', pts, 2, 'ad');
          el.classList.add('found'); Sound.play('good');
          $('.task-fb', task).innerHTML = UI.fb(true, pts === 2 ? 'Correct! Well read.' : 'Correct.', pts < 2);
          task.dataset.lock = 1;
          setTimeout(() => { delete task.dataset.lock; el.classList.remove('found'); el.classList.add('done'); qi++; if (qi < qs.length) ask(); else abbr(); }, 1100);
        } else {
          tries++; el.classList.add('wrong'); Sound.play('bad');
          setTimeout(() => el.classList.remove('wrong'), 600);
          if (tries >= 3) {
            const right = $(`.ad-line[data-line="${q.a}"]`, root);
            right.classList.add('found');
            G.add('reading', 0, 2, 'ad');
            G.miss('Job ad', Rich.plain(q.q), Rich.plain(job.ad.lines.find((l) => l.id === q.a).t));
            $('.task-fb', task).innerHTML = UI.fb(false, 'Look at the highlighted line. That is the answer.');
            task.dataset.lock = 1;
            setTimeout(() => { delete task.dataset.lock; right.classList.remove('found'); qi++; if (qi < qs.length) ask(); else abbr(); }, 2200);
          } else $('.task-fb', task).innerHTML = UI.fb(false, 'Not that line. Try again!');
        }
      });
    });

    /* b) abbreviations */
    const abbr = () => {
      const pairs = shuffle(job.ad.abbr).slice(0, 4);
      const right = shuffle(pairs.map((p) => p[1]));
      let sel = null, matched = 0; const missed = new Set();
      task.innerHTML = `<div class="task-k">🔤 Job ads love short forms</div>
        <div class="task-q"><div class="en">Match each abbreviation from the ad with its meaning.</div><div class="tr">Cocokkan setiap singkatan di iklan dengan artinya.</div></div>
        <div class="match"><div class="m-col">${pairs.map((p) => `<button class="m-it ab" data-k="${esc(p[0])}">${esc(p[0])}</button>`).join('')}</div>
        <div class="m-col">${right.map((m) => `<button class="m-it mean" data-m="${esc(m)}">${esc(m)}</button>`).join('')}</div></div><div class="task-fb"></div>`;
      // highlight the abbreviations in the ad
      $$('.ad-line', root).forEach((l) => { pairs.forEach((p) => { if (l.textContent.includes(p[0])) l.classList.add('has-abbr'); }); });
      $$('.ab', task).forEach((b) => b.onclick = () => { if (b.classList.contains('ok')) return; $$('.ab', task).forEach((x) => x.classList.remove('sel')); b.classList.add('sel'); sel = b; });
      $$('.mean', task).forEach((b) => b.onclick = () => {
        if (!sel || b.classList.contains('ok')) { if (!sel) $('.task-fb', task).innerHTML = UI.fb(false, 'First tap an abbreviation on the left.', true); return; }
        const pair = pairs.find((p) => p[0] === sel.dataset.k);
        if (pair[1] === b.dataset.m) {
          sel.classList.remove('sel'); sel.classList.add('ok'); b.classList.add('ok'); Sound.play('good');
          G.add('vocab', missed.has(pair[0]) ? 0 : 1, 1, 'ad'); matched++; sel = null;
          $('.task-fb', task).innerHTML = UI.fb(true, `<b>${esc(pair[0])}</b> = ${esc(pair[1])}`);
          if (matched === pairs.length) {
            $$('.ad-line', root).forEach((l) => l.classList.remove('has-abbr'));
            setTimeout(() => {
              $('.task-fb', task).innerHTML = UI.fb(true, 'You understand the vacancy. Time to prepare your CV!');
              task.insertAdjacentHTML('beforeend', '<button class="btn primary big" id="ad-next">Build my CV ›</button>');
              $('#ad-next', task).onclick = done;
            }, 500);
          }
        } else {
          missed.add(pair[0]); Sound.play('bad'); b.classList.add('shake'); setTimeout(() => b.classList.remove('shake'), 500);
          G.miss('Abbreviations', pair[0], pair[1]);
          $('.task-fb', task).innerHTML = UI.fb(false, `“${esc(pair[0])}” doesn't mean “${esc(b.dataset.m)}”. Look at how it is used in the ad.`);
        }
      });
    };
    ask();
  },
};
