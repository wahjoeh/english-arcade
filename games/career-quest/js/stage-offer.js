'use strict';
/* ============================================================
   STAGE 6 · THE RESULT
   offer or rejection letter → formal acceptance → report card
   ============================================================ */
const PASS = 60;
const SKILLS = [
  ['reading', 'book', 'Reading & Listening'],
  ['writing', 'pencil', 'Writing'],
  ['speaking', 'chat', 'Speaking'],
  ['vocab', 'search', 'Vocabulary'],
];
function runPct() {
  let g = 0, m = 0;
  Object.values(G.sk).forEach(([a, b]) => { g += a; m += b; });
  return m ? Math.round(g / m * 100) : 0;
}

STAGE.offer = {
  run(root, done) {
    const run = G, job = run.job, c = job.contact;
    const pct = runPct(), pass = pct >= PASS;
    const stars = pct >= 90 ? 3 : pct >= 75 ? 2 : pct >= PASS ? 1 : 0;
    const extra = { start: job.offer.start, pay: job.offer.pay, perks: job.offer.perks, replyBy: job.offer.replyBy, date: job.call.date };
    let opened = false;

    root.innerHTML = `<div class="step-wrap scroll"><div class="inbox card pop-in">
      <div class="ib-h">${icon('letter')} Inbox <span class="ib-n">1 new</span></div>
      <button class="ib-mail" id="ib-open">${logo(job)}<div class="ib-txt"><b>${esc(fill('{contactFull}'))} · ${esc(job.company)}</b>
        <span>Your application for the position of ${esc(job.title)}</span></div><em>now</em></button>
      <p class="ib-hint">Three days after the interview, an email arrives. Tap it to open.</p></div></div>`;
    Sound.play('pop');

    $('#ib-open', root).onclick = () => {
      if (opened) return;
      opened = true;
      Sound.play('paper');
      const body = fill(pass ? OFFER_TEXT : REJECT_TEXT, extra);
      const { L, task } = makeSplit(root, 'letter');
      L.innerHTML = `<div class="letter result ${pass ? 'yes' : 'no'}" style="--jc:${job.color}">
        <div class="lh">${logo(job)}<div><b>${esc(job.company)}</b><small>${esc(job.address.slice(1).join(', '))}</small></div></div>
        <p>Dear ${esc(Save.data.name)},</p>${body.split('\n\n').map((p) => `<p>${Rich.html(p.replace(/\b(pleased to offer|regret)\b/, '[[$1|' + (pass ? 'offer' : 'regret') + ']]'))}</p>`).join('')}
        <p>Yours sincerely,</p><p class="sig">${esc(c.first + ' ' + c.last)}</p><p>${esc(fill('{contactFull}'))}<br>${esc(c.title)}</p>
        ${pass ? '<div class="stamp-ok">HIRED</div>' : ''}</div>`;
      if (!pass) {
        Sound.play('sad');
        freshTask(task, `${taskHead('letter', 'Not this time')}
          ${taskQ(`Your score was <b>${pct}%</b>. You need <b>${PASS}%</b> to get the job.`, 'Jangan menyerah! Lihat rapor untuk tahu apa yang perlu diperbaiki, lalu coba lagi.')}
          <div class="tip">${icon('bulb')}<span lang="id">Perhatikan ungkapan formal <i lang="en">“we regret to inform you that…”</i>: begitulah perusahaan menolak dengan sopan.</span></div>`);
        UI.nextBtn(task, 'See my report', () => report(pct, stars, pass, done), 'big');
        return;
      }
      UI.confetti(); Sound.play('fanfare');
      const opts = offerMixed(ACCEPT);
      let answered = false, bonus = 0;
      freshTask(task, `${taskHead('trophy', 'You got the job!')}
        ${taskQ('Reply to accept the offer formally. Which answer is best?', 'Balas untuk menerima tawaran secara formal. Mana yang terbaik?')}
        <div class="opts">${opts.map((o, i) => `<button class="opt" data-i="${i}" data-key="${i + 1}">${esc(fill(o.t, extra))}</button>`).join('')}</div><div class="task-fb" aria-live="polite"></div>`);
      $$('.opt', task).forEach((b) => b.onclick = () => {
        if (answered) return;
        answered = true;
        const o = opts[+b.dataset.i];
        bonus = o.s === 2 ? 20 : 0;
        if (o.s < 2) run.miss({ where: 'Accepting an offer', q: 'Which reply accepts a job offer formally and correctly?', a: fill(ACCEPT[0].t, extra), y: fill(o.t, extra), why: o.why, wrong: ACCEPT.filter((x) => x.s < 2).slice(0, 3).map((x) => fill(x.t, extra)) });
        $$('.opt', task).forEach((x, i) => { x.disabled = true; if (opts[i].s === 2) x.classList.add('ok'); });
        if (o.s < 2) b.classList.add(o.s ? 'meh' : 'no');
        Sound.play(o.s === 2 ? 'good' : o.s === 1 ? 'ok' : 'bad');
        const fbEl = $('.task-fb', task);
        fbEl.innerHTML = UI.fb(o.s === 2 ? 'good' : o.s === 1 ? 'part' : 'bad', `<span lang="id">${esc(o.why)}</span>${o.s === 2 ? ' <b>+20 XP</b>' : ''}`);
        UI.nextBtn(fbEl, 'See my report', () => report(pct, stars, pass, done, bonus), 'big');
      });
    };
  },
};

function report(pct, stars, pass, done, bonus = 0) {
  const run = G, job = run.job, id = job.id;
  const firstHire = pass && !Object.keys(Save.data.hired).length;
  const prevStars = Save.data.stars[id] || 0;
  const tierWasOpen = JOBS.some((j) => j.tier === job.tier && Save.data.hired[j.id]);
  const newBest = pct > (Save.data.best[id] || 0);
  Save.data.best[id] = Math.max(Save.data.best[id] || 0, pct);
  Save.data.stars[id] = Math.max(prevStars, stars);
  if (pass) Save.data.hired[id] = true;
  if (Save.data.run && Save.data.run.job === id) Save.data.run = null;
  Save.save();
  run.quiet = true; run.news = [];
  const comboXP = Math.min(30, run.bestStreak * 2);
  const xp = Math.round(pct * 1.5) + stars * 30 + bonus + comboXP;
  addXP(xp);
  if (pass && firstHire) award('first');
  if (stars === 3) award('dream');
  if (JOBS.every((j) => Save.data.hired[j.id])) award('legend');
  const rk = rankOf(Save.data.xp);
  const prog = rk.next ? Math.round((Save.data.xp - rk.from) / (rk.next - rk.from) * 100) : 100;
  if (pass && !tierWasOpen && JOBS.some((j) => j.tier === job.tier + 1) && !Save.data.unlockAll) run.news.push(`${icon('unlock')} <span><b>New jobs unlocked</b> on the board!</span>`);
  const nextJob = JOBS.slice().sort((a, b) => a.tier - b.tier).find((j) => j.id !== id && !Save.data.hired[j.id] && tierOpen(j.tier));

  const tips = [];
  const p = (k) => { const [a, b] = run.sk[k]; return b ? a / b : 1; };
  if (p('reading') < 0.75) tips.push(['book', 'Baca iklan lowongan per bagian (Requirements, Benefits, How to apply). Saat ditelepon, jangan malu minta diulang.']);
  if (p('writing') < 0.75) tips.push(['pencil', 'Ulangi aturan surat: Dear Sir or Madam → Yours faithfully; Dear Ms. X → Yours sincerely. Jangan pakai singkatan (I am, bukan I’m).']);
  if (p('speaking') < 0.75) tips.push(['chat', 'Jawaban wawancara yang baik itu positif, relevan, dan memberi contoh. Latih metode STAR.']);
  if (p('vocab') < 0.75) tips.push(['search', 'Buka Word Bank dan Handbook untuk mengulang singkatan (exp., pref., req.) dan action verbs.']);
  if (!tips.length) tips.push(['sparkle', pct >= 90 ? 'Hebat di semua keterampilan! Coba pekerjaan yang lebih menantang.' : 'Sudah bagus. Kejar 90% untuk 3 bintang.']);
  const nMiss = Clinic.count();
  const C = 2 * Math.PI * 52;

  const card = UI.modal(`<div class="report">
    <div class="rp-h ${pass ? 'yes' : 'no'}">${logo(job)}<div><small>${esc(job.company)}</small><b>${esc(job.title)}</b></div><span class="rp-stamp">${pass ? 'HIRED' : 'NOT YET'}</span></div>
    <div class="rp-score">
      <div class="rp-ring" role="img" aria-label="Score ${pct} percent. ${PASS} percent needed.">
        <svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" class="bg"/><circle cx="60" cy="60" r="52" class="fg ${pass ? 'yes' : 'no'}" id="rp-arc" style="stroke-dasharray:${C};stroke-dashoffset:${C}"/><path class="mark" d="M60 1v15" transform="rotate(${PASS * 3.6} 60 60)"/></svg>
        <div><b id="rp-pct">0%</b><small>pass ${PASS}%</small></div></div>
      <div class="rp-side"><div class="rp-stars" role="img" aria-label="${stars} of 3 stars">${[1, 2, 3].map(() => `<i>${icon('star')}</i>`).join('')}</div>
        <p>${pass ? (stars === 3 ? 'Outstanding!' : stars === 2 ? 'Great work!' : 'You are hired!') : 'So close. Try again!'}</p>${newBest ? '<em>New best score</em>' : ''}</div>
    </div>
    <div class="rp-skills">${SKILLS.map(([k, ic, lbl]) => { const [a, b] = run.sk[k]; const v = b ? Math.round(a / b * 100) : 0; return `<div class="rp-sk"><span>${icon(ic)} ${lbl}</span><div class="bar"><i data-w="${v}" style="width:0;background:${v >= 75 ? '#178a56' : v >= 50 ? '#c98200' : '#d62d57'}"></i></div><b>${b ? v + '%' : '–'}</b></div>`; }).join('')}</div>
    <div class="rp-xp"><div><b>+${xp} XP</b> ${icon(rk.icon)} ${rk.name}${run.bestStreak >= 3 ? ` <span class="rp-combo">${icon('flame')} best combo ${run.bestStreak}</span>` : ''}</div><div class="bar"><i data-w="${prog}" style="width:0"></i></div></div>
    ${run.news.length ? `<ul class="rp-news">${run.news.map((n) => `<li>${n}</li>`).join('')}</ul>` : ''}
    <div class="rp-tips"><b>What to improve</b><ul lang="id">${tips.map(([ic, t]) => `<li>${icon(ic)}<span>${t}</span></li>`).join('')}</ul></div>
    ${run.review.length ? `<details class="rp-rev"><summary>Review your mistakes (${run.review.length})</summary><ul>${run.review.map((r) => `<li><em>${esc(r.where)}</em><div>${esc(r.q)}</div>${r.y ? `<div class="y">${icon('close')} ${esc(r.y)}</div>` : ''}<div class="a">${icon('check')} ${esc(r.a)}</div>${r.why ? `<small lang="id">${esc(r.why)}</small>` : ''}</li>`).join('')}</ul></details>` : ''}
    <div class="rp-actions modal-foot">
      ${nMiss ? `<button class="btn gold" id="rp-fix">${icon('clinic')} Practise my mistakes (${nMiss})</button>` : ''}
      ${nextJob && pass ? `<button class="btn primary" id="rp-next">Next job ${icon('next')}</button>` : ''}
      <button class="btn ${pass ? 'ghost' : 'primary'}" id="rp-again">${icon('refresh')} Try again</button>
      <button class="btn ghost" id="rp-board">Job board</button>
    </div>
  </div>`, { cls: 'wide report-card', close: false, label: 'Your report card' });
  run.quiet = false;

  /* reveal: arc and bars fill, the score counts up, stars pop one by one */
  const timers = [];
  const starEls = $$('.rp-stars i', card);
  timers.push(setTimeout(() => {
    $('#rp-arc', card).style.strokeDashoffset = C * (1 - pct / 100);
    $$('[data-w]', card).forEach((b) => { b.style.width = b.dataset.w + '%'; });
  }, 60));
  const t0 = performance.now(), el = $('#rp-pct', card);
  const count = (t) => { const k = calm() ? 1 : clamp((t - t0) / 900, 0, 1); el.textContent = Math.round(pct * k) + '%'; if (k < 1 && el.isConnected) requestAnimationFrame(count); };
  requestAnimationFrame(count);
  starEls.slice(0, stars).forEach((s, i) => timers.push(setTimeout(() => { s.classList.add('on'); Sound.play(i === 2 ? 'level' : 'pop'); }, calm() ? 0 : 500 + i * 380)));
  if (pass) timers.push(setTimeout(() => UI.confetti(stars * 30), 600));

  const leave = () => { timers.forEach(clearTimeout); UI.close(); };
  $('#rp-again', card).onclick = () => { leave(); startJob(job); };
  $('#rp-board', card).onclick = () => { leave(); done(); };
  if ($('#rp-next', card)) $('#rp-next', card).onclick = () => { leave(); done(); jobIntro(nextJob); };
  if ($('#rp-fix', card)) $('#rp-fix', card).onclick = () => { leave(); done(); Clinic.open(refreshBoard); };
}
