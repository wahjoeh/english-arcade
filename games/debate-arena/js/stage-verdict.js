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

STAGE.verdict = {
  async run(root, next) {
    const m = G.m, side = G.side;
    const pct = (k) => (G.sk[k][1] ? clamp(Math.round((G.sk[k][0] / G.sk[k][1]) * 100), 0, 100) : 0);
    const total = runPct();
    const meterAdj = (G.arena.meter - 50) / 10;
    const votes = JUDGES.map((j) => total + j.off + meterAdj >= PASS);
    const yes = votes.filter(Boolean).length, win = yes >= 2;
    const stars = total >= 90 ? 3 : total >= 75 ? 2 : total >= PASS ? 1 : 0;
    // ---- save progress ----
    const firstWin = win && !Save.data.won[m.id + '-' + side];
    Save.data.matches = (Save.data.matches || 0) + 1;
    Save.data.stars[m.id] = Math.max(Save.data.stars[m.id] || 0, win ? stars : 0);
    Save.data.best[m.id] = Math.max(Save.data.best[m.id] || 0, total);
    if (win) Save.data.won[m.id + '-' + side] = 1;
    Save.save();
    const xp = Math.round(total * 1.5) + (win ? 50 : 0) + (G.coin ? 20 : 0) + (firstWin ? 30 : 0);
    addXP(xp);
    award('first');
    if (win) award('win');
    if (win && yes === 3) award('unani');
    if (Save.data.won[m.id + '-pro'] && Save.data.won[m.id + '-con']) award('both');
    if (total >= 90) award('best');
    if (win && m.tier === 3) award('champ');
    if (MOTIONS.every((x) => Save.data.won[x.id + '-pro'] || Save.data.won[x.id + '-con'])) award('legend');

    const weakest = Object.keys(SKILLS).filter((k) => G.sk[k][1]).sort((a, b) => pct(a) - pct(b))[0];
    const tips = {
      reading: 'Read sources more carefully: prefer data and experts over anonymous opinions, and check which side the evidence supports.',
      writing: 'Polish your structure: a clear thesis, P-E-E paragraphs with the right connectives, and a reiteration in new words.',
      critical: 'Sharpen your rebuttals: answer the claim directly with evidence, and learn the fallacy names in the Handbook.',
      persuasive: 'Speak with confidence: use modals (must), evaluative words (essential) and intensifiers (clearly) — without insulting anyone.',
    };
    const comment = (i) => {
      const good = votes[i];
      const lines = good
        ? ['Clear structure and convincing evidence.', 'Your rebuttals answered the real issue.', 'Persuasive and respectful — well done.']
        : ['I needed stronger evidence and clearer rebuttals.', 'Some arguments were not well supported.', 'Close, but the other side was more convincing.'];
      return lines[i];
    };
    root.innerHTML = `<div class="verdict">
      <div class="vd-head card"><div class="vd-motion">“${esc(m.motion)}”</div><div class="vd-side" style="--sc:${SIDE[side].color}">${SIDE[side].icon} You argued ${SIDE[side].long}</div>
        <h2 class="vd-wait">The adjudicators are deciding…</h2></div>
      <div class="vd-judges">${JUDGES.map((j, i) => `<div class="vj card" data-i="${i}"><div class="vj-av">${avatar(j.look, { mood: 'neutral' })}</div><b>${esc(j.name)}</b><small>${esc(j.role)}</small><div class="vj-vote">?</div><div class="vj-c"></div></div>`).join('')}</div>
      <div class="vd-result"></div>
    </div>`;
    Music.stop();
    for (let i = 0; i < 3; i++) {
      await wait(900);
      const c = $(`.vj[data-i="${i}"]`, root);
      const forSide = votes[i] ? side : other(side);
      c.classList.add('flip', votes[i] ? 'yes' : 'no');
      $('.vj-av', c).innerHTML = avatar(JUDGES[i].look, { mood: votes[i] ? 'happy' : 'neutral' });
      $('.vj-vote', c).innerHTML = `${SIDE[forSide].icon} ${SIDE[forSide].name}`;
      $('.vj-c', c).textContent = '“' + comment(i) + '”';
      Sound.play('gavel');
    }
    await wait(700);
    $('.vd-wait', root).innerHTML = win ? `🏆 VICTORY! <small>${yes === 3 ? 'Unanimous decision 3–0' : 'Split decision 2–1'}</small>` : `😔 DEFEAT <small>${yes === 1 ? 'Split decision 1–2' : 'Unanimous decision 0–3'}</small>`;
    $('.vd-head', root).classList.add(win ? 'won' : 'lost');
    if (win) { Sound.play('fanfare'); UI.confetti(); } else Sound.play('sad');
    if (Save.data.settings.music) setTimeout(() => Music.start('calm'), 2500);
    const res = $('.vd-result', root);
    res.innerHTML = `
      <div class="card vd-score pop-in">
        <div class="vd-total"><div class="ring" style="--p:${total}"><b>${total}%</b></div>
          <div><div class="vd-stars">${[1, 2, 3].map((k) => `<i class="${k <= stars && win ? 'on' : ''}">★</i>`).join('')}</div>
          <div>+${xp} XP ${total >= 90 ? '· 🏅 <b>Best Speaker!</b>' : ''}</div>
          <div class="small">Audience support ${Math.round(G.arena.meter)}% · best combo ×${G.arena.best} · fallacies ${G.arena.fallacyOk}/${G.arena.fallacyN}</div></div></div>
        <div class="vd-skills">${Object.entries(SKILLS).map(([k, s]) => `<div class="sk"><span>${s.icon} ${s.name}<small class="tr">${s.id}</small></span><div class="bar"><i style="width:${pct(k)}%"></i></div><b>${pct(k)}%</b></div>`).join('')}</div>
        <div class="vd-tip">💡 <b>Coach’s tip (${SKILLS[weakest].name}):</b> ${tips[weakest]}</div>
      </div>
      <div class="card essay-card pop-in">
        <div class="ec-h"><h3>📄 Your Analytical Exposition</h3>
          <div class="ec-tools"><label class="sw"><input type="checkbox" id="ec-struct" checked> 🔍 Show structure & language</label>
          <button class="btn sm ghost" id="ec-copy">📋 Copy</button><button class="btn sm ghost" id="ec-print">🖨️ Print</button></div></div>
        <p class="small">This is the text you built in this debate${G.own.thesis || G.own.reit ? ', including your own sentences' : ''}. Weak choices are underlined in red.</p>
        <div class="lx-legend">${legend()}</div>
        <div class="essay" id="essay"></div>
      </div>
      ${G.review.length ? `<details class="card review"><summary>🔁 Review your mistakes (${G.review.length})</summary>${G.review.map((r) => `<div class="rv"><small>${esc(r.where)}</small><div class="rv-q">${esc(r.q)}</div>${r.a ? `<div class="rv-a">✅ ${esc(r.a)}</div>` : ''}${r.why ? `<div class="rv-w">${esc(r.why)}</div>` : ''}</div>`).join('')}</details>` : '<div class="card center">🌟 No mistakes to review — flawless!</div>'}
      <div class="row-btns center">
        <button class="btn ghost big" id="vd-other">🔄 Debate the ${SIDE[other(side)].name} side</button>
        <button class="btn primary big" id="vd-home">Back to the bracket ›</button>
      </div>`;
    const draw = () => { $('#essay', root).innerHTML = essayHtml($('#ec-struct', root).checked); };
    draw();
    $('#ec-struct', root).onchange = draw;
    $('#ec-copy', root).onclick = () => {
      const txt = essayPlain();
      (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => UI.toast('📋 Copied!'), () => { UI.modal(`<h3>Copy your text</h3><textarea class="copybox" rows="14">${esc(txt)}</textarea>`); });
    };
    $('#ec-print', root).onclick = () => {
      const w = window.open('', '_blank');
      if (!w) { UI.toast('Allow pop-ups to print.'); return; }
      w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${esc(m.motion)}</title><style>body{font-family:Georgia,serif;max-width:720px;margin:40px auto;line-height:1.7;color:#111}h4{font-size:1.4em;text-align:center}.tag{font:700 11px sans-serif;text-transform:uppercase;padding:2px 6px;border-radius:4px;background:#eee;margin-right:4px}.essay-by{text-align:right;font-style:italic}mark{background:none;border-bottom:2px solid #f4b400}.pc.bad{text-decoration:underline wavy #d33}</style></head><body>${essayHtml($('#ec-struct', root).checked)}<p style="font:12px sans-serif;color:#777">Debate Arena · ${esc(SIDE[side].long)} · Score ${total}%</p></body></html>`);
      w.document.close(); w.focus(); setTimeout(() => w.print(), 300);
    };
    $('#vd-home', root).onclick = next;
    $('#vd-other', root).onclick = () => { const mm = G.m; G = null; startMatch(mm, other(side), false); };
  },
};
