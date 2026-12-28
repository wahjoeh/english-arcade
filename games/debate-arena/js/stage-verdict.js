'use strict';
/* ============================================================
   STAGE 6 · VERDICT — judges' decision, skill report, and the
   finished analytical exposition the student assembled
   ============================================================ */
function essayParts() {
  return {
    title: G.m.motion.replace(/\.$/, ''),
    thesis: G.hook + ' ' + G.thesis,
    args: G.args.map((a) => paragraphOf(a)),
    reit: G.reit,
  };
}
function essayPlain() {
  const e = essayParts();
  return [e.title.toUpperCase(), '', e.thesis, '', ...e.args.flatMap((p) => [p, '']), e.reit, '', `— ${Save.data.name} (${SIDE[G.side].name})`].join('\n');
}
function essayHtml(struct) {
  const e = essayParts();
  const P = (tag, label, html) => `<p>${struct ? `<span class="tag tag-${tag}">${label}</span> ` : ''}${html}</p>`;
  const H = (t) => (struct ? highlightPersuasion(t) : esc(t));
  return `<h4>${esc(e.title)}</h4>`
    + P('t', 'Thesis', H(e.thesis))
    + G.args.map((a, i) => P('a', `Argument ${i + 1}`, struct ? paragraphHtml(a) : esc(paragraphOf(a)))).join('')
    + P('r', 'Reiteration', H(e.reit))
    + `<div class="essay-by">— ${esc(Save.data.name)} · ${SIDE[G.side].long}</div>`;
}
const SKILL_TIPS = {
  reading: ['Read the sources carefully: prefer data and experts over anonymous opinions, and check which side the evidence supports.', 'Baca teliti: utamakan data dan ahli, bukan opini anonim, dan cek bukti itu mendukung pihak mana.'],
  writing: ['Polish your structure: a clear thesis, P-E-E paragraphs with the right connectives, and a reiteration in new words.', 'Rapikan struktur: thesis jelas, paragraf P-E-E dengan kata penghubung tepat, reiteration dengan kata-kata baru.'],
  critical: ['Sharpen your rebuttals: answer the claim itself with evidence, and learn the fallacy names in the Handbook.', 'Tajamkan sanggahan: jawab klaimnya langsung dengan bukti, dan pelajari nama-nama fallacy di Handbook.'],
  persuasive: ['Speak with confidence: use modals (must), evaluative words (essential) and intensifiers (clearly), without insulting anyone.', 'Bicara dengan yakin: pakai must, essential, clearly, tanpa menghina siapa pun.'],
};
function judgeComment(j, vote, skillPct) {
  if (vote) return skillPct >= 60 ? j.good : `A good debate overall. Next time, ${j.tip}.`;
  return skillPct < 60 ? j.bad : j.good + ' Sadly, the other side was stronger overall.';
}
/* first motion that is open and not won yet */
function nextMotion(current) {
  return MOTIONS.slice().sort((a, b) => a.tier - b.tier).find((x) => x !== current && tierOpen(x.tier) && !Save.data.won[x.id + '-pro'] && !Save.data.won[x.id + '-con']) || null;
}

STAGE.verdict = {
  async run(root, next) {
    const m = G.m, side = G.side, myG = G;
    const pct = (k) => (G.sk[k][1] ? clamp(Math.round((G.sk[k][0] / G.sk[k][1]) * 100), 0, 100) : 0);
    const total = runPct();
    const meter = G.arena ? G.arena.meter : 50;
    const meterAdj = (meter - 50) / 10;
    const votes = JUDGES.map((j) => total + j.off + meterAdj >= PASS);
    const yes = votes.filter(Boolean).length, win = yes >= 2;
    const stars = !win ? 0 : total >= 90 ? 3 : total >= 75 ? 2 : 1;
    // ---- save progress (once, before the animation) ----
    const firstWin = win && !Save.data.won[m.id + '-' + side];
    const openBefore = [1, 2, 3].filter(tierOpen).length;
    Save.data.matches = (Save.data.matches || 0) + 1;
    Save.data.stars[m.id] = Math.max(Save.data.stars[m.id] || 0, stars);
    Save.data.best[m.id] = Math.max(Save.data.best[m.id] || 0, total);
    if (win) Save.data.won[m.id + '-' + side] = 1;
    Save.data.resume = null;
    Save.save();
    const unlocked = [1, 2, 3].filter(tierOpen).length > openBefore;
    const xp = Math.round(total * 1.5) + (win ? 50 : 0) + (G.coin ? 20 : 0) + (firstWin ? 30 : 0);
    const promoted = addXP(xp, true);
    const fresh = [];
    const give = (id) => { if (award(id, true)) fresh.push(BADGES[id]); };
    give('first');
    if (win) give('win');
    if (win && yes === 3) give('unani');
    if (Save.data.won[m.id + '-pro'] && Save.data.won[m.id + '-con']) give('both');
    if (total >= 90) give('best');
    if (win && m.tier === 3) give('champ');
    if (MOTIONS.every((x) => Save.data.won[x.id + '-pro'] || Save.data.won[x.id + '-con'])) give('legend');

    const skills = Object.keys(SKILLS).filter((k) => G.sk[k][1]);
    const weakest = skills.slice().sort((a, b) => pct(a) - pct(b))[0] || 'writing';
    root.innerHTML = `<div class="verdict">
      <div class="vd-head card"><div class="vd-motion">“${esc(m.motion)}”</div><div class="vd-side" style="--sc:${SIDE[side].color}">${ic(SIDE[side].icon)} You argued ${SIDE[side].long}</div>
        <h2 class="vd-wait" aria-live="assertive">The adjudicators are deciding…</h2></div>
      <div class="vd-judges">${JUDGES.map((j, i) => `<div class="vj card" data-i="${i}"><div class="vj-av">${avatar(j.look, { mood: 'neutral' })}</div><b>${esc(j.name)}</b><small>${esc(j.role)}</small><div class="vj-vote">?</div><div class="vj-c"></div></div>`).join('')}</div>
      <div class="vd-result"></div>
    </div>`;
    Music.stop();
    for (let i = 0; i < 3; i++) {
      await wait(850);
      if (G !== myG) return;
      const c = $(`.vj[data-i="${i}"]`, root);
      const forSide = votes[i] ? side : other(side);
      c.classList.add('flip', votes[i] ? 'yes' : 'no');
      $('.vj-av', c).innerHTML = avatar(JUDGES[i].look, { mood: votes[i] ? 'happy' : 'neutral' });
      $('.vj-vote', c).innerHTML = `${ic(SIDE[forSide].icon)} ${SIDE[forSide].name}`;
      $('.vj-c', c).textContent = '“' + judgeComment(JUDGES[i], votes[i], pct(JUDGES[i].skill)) + '”';
      Sound.play('gavel');
    }
    await wait(700);
    if (G !== myG) return;
    const decision = win ? (yes === 3 ? 'Unanimous decision 3–0' : 'Split decision 2–1') : (yes === 1 ? 'Split decision 1–2' : 'Unanimous decision 0–3');
    $('.vd-wait', root).innerHTML = `${win ? ic('trophy') + ' VICTORY!' : 'DEFEAT'} <small>${decision}</small>`;
    $('.vd-head', root).classList.add(win ? 'won' : 'lost');
    reveal($('.vd-head', root), 'start');
    if (win) { Sound.play('fanfare'); UI.confetti(); } else Sound.play('sad');
    if (Save.data.settings.music) setTimeout(() => Music.start('calm'), 2500);
    const nm = nextMotion(m), review = G.review;
    const res = $('.vd-result', root);
    res.innerHTML = `
      <div class="card vd-score pop-in">
        <div class="vd-stars" role="img" aria-label="${stars} of 3 stars">${[1, 2, 3].map((k) => `<i class="${k <= stars ? 'on' : ''}" style="--d:${k * 0.35}s">${ic('star')}</i>`).join('')}</div>
        <p class="vd-goal">${win ? (stars === 3 ? 'Perfect: all three stars!' : `Next star at ${stars === 1 ? 75 : 90}%.`) : 'Win the judges to earn stars. You need about 60%.'}</p>
        <div class="vd-total"><div class="ring" style="--p:${total}"><b>${total}%</b></div>
          <div><div class="vd-xp">+${xp} XP</div>
          <div class="small">Audience support ${Math.round(meter)}% · best combo ×${G.arena ? G.arena.best : 0} · fallacies ${G.arena ? G.arena.fallacyOk : 0}/${G.arena ? G.arena.fallacyN : 0}</div></div></div>
        ${promoted ? `<div class="vd-unlock">${ic(promoted.icon)} Promotion! You are now <b>${promoted.name}</b>.</div>` : ''}
        ${fresh.length ? `<div class="vd-badges">${fresh.map((b) => `<div class="vd-badge">${medalArt(b.icon)}<small>${esc(b.name)}</small></div>`).join('')}</div>` : ''}
        ${unlocked ? `<div class="vd-unlock">${ic('lock')} New stage unlocked in the tournament!</div>` : ''}
        <div class="vd-skills">${Object.entries(SKILLS).map(([k, s]) => `<div class="sk${k === weakest ? ' low' : ''}"><span>${s.name}<small lang="id">${s.id}</small></span><div class="bar"><i style="width:${pct(k)}%"></i></div><b>${pct(k)}%</b></div>`).join('')}</div>
        <div class="vd-tip">${ic('bulb')}<div><b>Improve next: ${SKILLS[weakest].name}.</b> ${SKILL_TIPS[weakest][0]}<div class="fb-id" lang="id">${SKILL_TIPS[weakest][1]}</div></div></div>
        <div class="vd-actions">
          ${win && nm ? `<button class="btn primary big" id="vd-next">Next motion ${ic('next')}</button>` : `<button class="btn primary big" id="vd-retry">${ic('loop')} Try again</button>`}
          ${win && nm ? `<button class="btn ghost" id="vd-retry">${ic('loop')} Try again</button>` : ''}
          <button class="btn ghost" id="vd-other">${ic(SIDE[other(side)].icon)} Argue ${SIDE[other(side)].name}</button>
          ${Mistakes.list.length ? `<button class="btn ghost" id="vd-prac">${ic('target')} Practice mistakes (${Mistakes.list.length})</button>` : ''}
          <button class="btn ghost" id="vd-home">${ic('trophy')} Tournament</button>
        </div>
      </div>
      <div class="card essay-card">
        <div class="ec-h"><h3>${ic('doc')} Your Analytical Exposition</h3>
          <div class="ec-tools"><label class="sw"><input type="checkbox" id="ec-struct" checked> Show structure &amp; language</label>
          <button class="btn sm ghost" id="ec-copy">${ic('copy')} Copy</button><button class="btn sm ghost" id="ec-print">${ic('print')} Print</button></div></div>
        <p class="small">This is the text you built in this debate${G.own.thesis || G.own.reit ? ', including your own sentences' : ''}. Weak choices are underlined with a red wave.</p>
        <div class="lx-legend">${legend()}</div>
        <div class="essay" id="essay"></div>
      </div>
      ${review.length ? `<details class="card review"><summary>${ic('loop')} Review your mistakes (${review.length})</summary>${review.map((r) => `<div class="rv"><small>${esc(r.where)}</small><div class="rv-q">${esc(r.q)}</div>${r.a ? `<div class="rv-a">${ic('check')} ${esc(r.a)}</div>` : ''}${r.why ? `<div class="rv-w">${esc(r.why)}</div>` : ''}${r.whyId ? `<div class="fb-id" lang="id">${esc(r.whyId)}</div>` : ''}</div>`).join('')}</details>` : `<div class="card center">${ic('star')} No mistakes to review. Flawless!</div>`}`;
    const draw = () => { $('#essay', root).innerHTML = essayHtml($('#ec-struct', root).checked); };
    draw();
    for (let k = 1; k <= stars; k++) setTimeout(() => { if (G === myG) Sound.play('pop'); }, k * 350 + 100);
    $('#ec-struct', root).onchange = draw;
    $('#ec-copy', root).onclick = () => {
      const txt = essayPlain();
      (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => UI.toast(`${ic('check')} Copied!`), () => { UI.modal(`<h3>Copy your text</h3><textarea class="copybox" rows="14">${esc(txt)}</textarea>`); });
    };
    $('#ec-print', root).onclick = () => {
      const w = window.open('', '_blank');
      if (!w) { UI.toast('Allow pop-ups to print.'); return; }
      w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${esc(m.motion)}</title><style>body{font-family:Georgia,serif;max-width:720px;margin:40px auto;padding:0 16px;line-height:1.7;color:#111}h4{font-size:1.4em;text-align:center}.tag{font:700 11px sans-serif;text-transform:uppercase;padding:2px 6px;border-radius:4px;background:#eee;margin-right:4px}.essay-by{text-align:right;font-style:italic}mark{background:none;border-bottom:2px solid #f4b400}.pc.bad{text-decoration:underline wavy #d33}</style></head><body>${essayHtml($('#ec-struct', root).checked)}<p style="font:12px sans-serif;color:#777">Debate Arena · ${esc(SIDE[side].long)} · Score ${total}%</p></body></html>`);
      w.document.close(); w.focus(); setTimeout(() => w.print(), 300);
    };
    const on = (id, fn) => { const b = $(id, root); if (b) b.addEventListener('click', fn, { once: true }); };
    on('#vd-home', next);
    on('#vd-retry', () => startMatch(m, side, false));
    on('#vd-other', () => startMatch(m, other(side), false));
    on('#vd-next', () => { showBracket(); chooseSide(nm); });
    const pr = $('#vd-prac', root);
    if (pr) pr.onclick = () => Mistakes.practise(() => { if (pr.isConnected) pr.innerHTML = `${ic('target')} Practice mistakes (${Mistakes.list.length})`; });
  },
};
