'use strict';
/* ============================================================
   STAGE 6 · THE RESULT
   offer or rejection letter → formal acceptance → report card
   ============================================================ */
const PASS = 60;
const SKILLS = [
  ['reading', '📖', 'Reading & Listening'],
  ['writing', '✍️', 'Writing'],
  ['speaking', '🗣️', 'Speaking'],
  ['vocab', '🔤', 'Vocabulary'],
];
function runPct() {
  let g = 0, m = 0;
  Object.values(G.sk).forEach(([a, b]) => { g += a; m += b; });
  return m ? Math.round(g / m * 100) : 0;
}

STAGE.offer = {
  run(root, done) {
    const job = G.job, c = job.contact;
    const pct = runPct(), pass = pct >= PASS;
    const stars = pct >= 90 ? 3 : pct >= 75 ? 2 : pct >= PASS ? 1 : 0;
    const extra = { start: job.offer.start, pay: job.offer.pay, perks: job.offer.perks, replyBy: job.offer.replyBy, date: job.call.date };

    root.innerHTML = `<div class="inbox-wrap"><div class="inbox card pop-in" id="inbox">
      <div class="ib-h">📥 Inbox <span class="ib-n">1 new</span></div>
      <button class="ib-mail unread" id="ib-open"><div class="ib-av">${job.logo}</div><div class="ib-txt"><b>${esc(fill('{contactFull}'))} · ${esc(job.company)}</b>
        <span>Your application for the position of ${esc(job.title)}</span></div><em>now</em></button>
      <p class="ib-hint">Three days after the interview, an email arrives…</p></div></div>`;
    Sound.play('pop');

    $('#ib-open', root).onclick = () => {
      Sound.play('paper');
      const body = fill(pass ? OFFER_TEXT : REJECT_TEXT, extra);
      root.innerHTML = `<div class="split"><div class="pane-l"><div class="letter result ${pass ? 'yes' : 'no'}" style="--jc:${job.color}">
        <div class="lh"><span class="lh-logo">${job.logo}</span><div><b>${esc(job.company)}</b><small>${esc(job.address.slice(1).join(', '))}</small></div></div>
        <p>Dear ${esc(Save.data.name)},</p>${body.split('\n\n').map((p) => `<p>${Rich.html(p.replace(/\b(pleased to offer|regret)\b/, '[[$1|' + (pass ? 'offer' : 'regret') + ']]'))}</p>`).join('')}
        <p>Yours sincerely,</p><p class="sig">${esc(c.first + ' ' + c.last)}</p><p>${esc(fill('{contactFull}'))}<br>${esc(c.title)}</p>
        ${pass ? '<div class="stamp-ok">HIRED</div>' : ''}</div></div>
        <div class="pane-r"><div class="task card" id="of-task"></div></div></div>`;
      const task = $('#of-task', root);
      if (pass) {
        UI.confetti(); Sound.play('fanfare');
        const opts = shuffle(ACCEPT);
        task.innerHTML = `<div class="task-k">🎉 You got the job!</div>
          <div class="task-q"><div class="en">Reply to accept the offer formally. Which sentence is best?</div><div class="tr">Balas untuk menerima tawaran secara formal. Kalimat mana yang terbaik?</div></div>
          <div class="opts">${opts.map((o, i) => `<button class="opt" data-i="${i}">${esc(fill(o.t, extra))}</button>`).join('')}</div><div class="task-fb"></div>`;
        $$('.opt', task).forEach((b) => b.onclick = () => {
          const o = opts[+b.dataset.i];
          G.acceptBonus = o.s === 2 ? 20 : 0;
          if (o.s < 2) G.miss('Accepting the offer', fill(o.t, extra), fill(ACCEPT[0].t, extra), o.why);
          $$('.opt', task).forEach((x, i) => { x.disabled = true; if (opts[i].s === 2) x.classList.add('ok'); });
          if (o.s < 2) b.classList.add('no');
          Sound.play(o.s === 2 ? 'good' : 'bad');
          $('.task-fb', task).innerHTML = UI.fb(o.s === 2, esc(o.why) + (o.s === 2 ? ' <b>+20 XP bonus</b>' : ''));
          task.insertAdjacentHTML('beforeend', '<button class="btn primary big" id="of-rep">See my report ›</button>');
          $('#of-rep', task).onclick = () => report(pct, stars, pass, done);
        });
      } else {
        Sound.play('sad');
        task.innerHTML = `<div class="task-k">😔 Not this time</div>
          <div class="task-q"><div class="en">Your score was <b>${pct}%</b>. You need <b>${PASS}%</b> to get the job.</div><div class="tr">Jangan menyerah! Lihat laporan untuk tahu apa yang perlu diperbaiki, lalu coba lagi.</div></div>
          <div class="tip">💡 Notice the formal phrase <i>“we regret to inform you that…”</i> — it is how companies say “no” politely.</div>
          <button class="btn primary big" id="of-rep">See my report ›</button>`;
        $('#of-rep', task).onclick = () => report(pct, stars, pass, done);
      }
    };
  },
};

function report(pct, stars, pass, done) {
  const job = G.job, id = job.id;
  const firstHire = pass && !Object.keys(Save.data.hired).length;
  const prevStars = Save.data.stars[id] || 0;
  const tierWasOpen = JOBS.some((j) => j.tier === job.tier && Save.data.hired[j.id]);
  Save.data.best[id] = Math.max(Save.data.best[id] || 0, pct);
  Save.data.stars[id] = Math.max(prevStars, stars);
  if (pass) Save.data.hired[id] = true;
  Save.save();
  const xp = Math.round(pct * 1.5) + stars * 30 + (G.acceptBonus || 0);
  addXP(xp);
  if (pass && firstHire) award('first');
  if (stars === 3) award('dream');
  if (JOBS.every((j) => Save.data.hired[j.id])) award('legend');
  const rk = rankOf(Save.data.xp);
  const prog = rk.next ? Math.round((Save.data.xp - rk.from) / (rk.next - rk.from) * 100) : 100;
  const unlock = pass && !tierWasOpen && JOBS.some((j) => j.tier === job.tier + 1) && !Save.data.unlockAll;

  const tips = [];
  const p = (k) => { const [a, b] = G.sk[k]; return b ? a / b : 1; };
  if (p('reading') < 0.75) tips.push('📖 Read job ads slowly: look at each section (Requirements, Benefits, How to apply). In the call, ask the caller to repeat.');
  if (p('writing') < 0.75) tips.push('✍️ Review the letter rules: Dear Sir or Madam → Yours faithfully; Dear Ms. X → Yours sincerely. No short forms (I am, not I\'m).');
  if (p('speaking') < 0.75) tips.push('🗣️ Good interview answers are positive, relevant and give an example. Practise the STAR method.');
  if (p('vocab') < 0.75) tips.push('🔤 Open the Word Bank and the Handbook to review abbreviations (exp., pref., req.) and action verbs.');
  if (!tips.length) tips.push('🌟 Excellent work in every skill! Try a harder job on the board.');

  UI.modal(`<div class="report">
    <div class="rp-h ${pass ? 'yes' : 'no'}"><div class="rp-logo">${job.logo}</div><div><small>${esc(job.company)}</small><b>${esc(job.title)}</b><span>${pass ? '✅ HIRED' : '❌ Not hired this time'}</span></div></div>
    <div class="rp-score"><div class="rp-stars">${[1, 2, 3].map((i) => `<span class="${i <= stars ? 'on' : ''}" style="animation-delay:${i * 0.25}s">★</span>`).join('')}</div><div class="rp-pct">${pct}%</div></div>
    <div class="rp-skills">${SKILLS.map(([k, ic, lbl]) => { const [a, b] = G.sk[k]; const v = b ? Math.round(a / b * 100) : 0; return `<div class="rp-sk"><span>${ic} ${lbl}</span><div class="bar"><i style="width:${v}%;background:${v >= 75 ? '#21b573' : v >= 50 ? '#ffb703' : '#ef476f'}"></i></div><b>${b ? v + '%' : '–'}</b></div>`; }).join('')}</div>
    <div class="rp-xp">+${xp} XP · ${rk.icon} <b>${rk.name}</b><div class="bar"><i style="width:${prog}%"></i></div></div>
    ${unlock ? `<div class="rp-unlock">🔓 New jobs unlocked on the board!</div>` : ''}
    <div class="rp-tips"><b>Advice from your career coach</b><ul>${tips.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div>
    ${G.review.length ? `<details class="rp-rev"><summary>📝 Review your mistakes (${G.review.length})</summary><ul>${G.review.map((r) => `<li><em>${esc(r.where)}</em><div>${esc(r.q)}</div><div class="a">✔ ${esc(r.a)}</div>${r.why ? `<small>${esc(r.why)}</small>` : ''}</li>`).join('')}</ul></details>` : ''}
    <div class="row-btns center"><button class="btn ghost" id="rp-again">↻ Try again</button><button class="btn primary" id="rp-board">Job board ›</button></div>
  </div>`, { cls: 'wide', close: false });
  $('#rp-again').onclick = () => { UI.close(); startJob(job); };
  $('#rp-board').onclick = () => { UI.close(); done(); };
}
