'use strict';
/* ============================================================
   STAGE 3 · ARGUMENTS — build three P-E-E paragraphs:
   Point → Evidence → Explanation + a sequencing connective
   ============================================================ */
function paragraphOf(a, idx) {
  const ev = a.evObj;
  return `${a.conn} ${lowerFirst(a.point)} ${cite(ev)}${/[.!?”]$/.test(Rich.plain(ev.t)) ? '' : '.'} ${a.exp}`;
}
function paragraphHtml(a) {
  return `<span class="pc pc-c">${esc(a.conn)}</span> <span class="pc pc-p${a.ok.point ? '' : ' bad'}">${esc(lowerFirst(a.point))}</span> <span class="pc pc-e${a.ok.ev ? '' : ' bad'}">${esc(cite(a.evObj))}</span> <span class="pc pc-x${a.ok.exp ? '' : ' bad'}">${esc(a.exp)}</span>`;
}

STAGE.args = {
  async run(root, next) {
    const m = G.m, side = G.side, mine = m[side], theirs = m[other(side)];
    G.args = [];
    const unused = mine.args.slice();
    root.innerHTML = sideCard() + `<div class="learn card"><h3>🧱 Build your argument wall</h3>
      <p>Each argument paragraph follows <b class="pc-p-t">P</b>oint → <b class="pc-e-t">E</b>vidence → <b class="pc-x-t">E</b>xplanation, and starts with a <b class="pc-c-t">connective</b> that shows its order.</p>
      <div class="tr">Setiap paragraf argumen: Point (alasan) → Evidence (bukti) → Explanation (penjelasan), diawali kata penghubung urutan (Firstly, Moreover, Finally…).</div></div>
      <div class="wall">${[0, 1, 2].map((i) => `<div class="brick" data-i="${i}"><div class="brick-h">Argument ${i + 1}</div><div class="brick-b"><span class="small">Not built yet</span></div></div>`).join('')}</div>
      <div class="arg-work"></div>`;
    const work = $('.arg-work', root);
    for (let i = 0; i < 3; i++) {
      work.innerHTML = '';
      $$('.brick', root).forEach((b) => b.classList.toggle('now', +b.dataset.i === i));
      const head = document.createElement('h3'); head.className = 'arg-head'; head.textContent = `🧱 Argument ${i + 1} of 3`;
      work.appendChild(head);
      // POINT
      const otherPoint = pick(theirs.args).point;
      const pr = await ask(work, {
        kicker: '🅿️ Point', q: `Choose a clear POINT (topic sentence) for Argument ${i + 1}.`, tr: 'Pilih POINT (kalimat utama) yang mendukung thesis-mu.',
        skill: 'critical', where: `Argument ${i + 1} · point`,
        opts: unused.map((a) => ({ t: a.point, s: 2, why: 'A clear reason that supports your thesis.', a }))
          .concat([{ t: otherPoint, s: 0, why: `This point supports ${SIDE[other(side)].name}, not your side!` }, { t: m.offTopic, s: 0, why: 'Off-topic — it has nothing to do with the motion.' }]),
      });
      const arg = pr.opt.a || unused[0];
      unused.splice(unused.indexOf(arg), 1);
      const built = { arg, point: arg.point, ok: { point: pr.s === 2 } };
      if (pr.s < 2) UI.toast(`We will use your team’s point: <b>${esc(arg.point)}</b>`);
      // EVIDENCE
      const good = findEv(m, arg.ev);
      const wrongSide = shuffle(m.docs.flatMap((d) => d.s.filter((s) => s.side === other(side) && !s.weak)))[0];
      const weak = shuffle(m.docs.flatMap((d) => d.s.filter((s) => s.weak && s.side === side)))[0] || shuffle(m.docs.flatMap((d) => d.s.filter((s) => s.weak)))[0];
      const irr = shuffle(m.docs.flatMap((d) => d.s.filter((s) => s.side === 'none' && !s.weak)))[0];
      const clipped = (id) => (G.clips.some((c) => c.id === id) ? ' 📎' : '');
      const er = await ask(work, {
        kicker: '🅴 Evidence', q: `Which evidence best supports: “${arg.point}”`, tr: 'Bukti mana yang paling mendukung point ini?',
        skill: 'critical', where: `Argument ${i + 1} · evidence`,
        opts: [
          { t: good.t + clipped(good.id), s: 2, why: 'Relevant, reliable evidence that directly supports the point.', id: good.id },
          { t: wrongSide.t + clipped(wrongSide.id), s: 0, why: `Reliable, but it supports ${SIDE[other(side)].name}!`, id: wrongSide.id },
          { t: weak.t + clipped(weak.id), s: 0, why: 'Weak evidence: ' + weak.why, id: weak.id },
          { t: irr.t + clipped(irr.id), s: 0, why: 'Irrelevant: ' + irr.why, id: irr.id },
        ],
      });
      if (er.s === 2 && G.clips.some((c) => c.id === good.id)) { G.add('reading', 1, 0); UI.toast('📎 Bonus: you found this evidence during Research!', 'gold'); }
      built.evObj = findEv(m, er.opt.id); built.ok.ev = er.s === 2;
      // EXPLANATION
      const otherExp = pick(mine.args.filter((a) => a !== arg)).exp;
      const xr = await ask(work, {
        kicker: '🅴 Explanation', q: 'Which sentence best EXPLAINS how the evidence proves your point?', tr: 'Kalimat mana yang paling baik menjelaskan hubungan bukti dengan point-mu?',
        skill: 'writing', where: `Argument ${i + 1} · explanation`,
        opts: [
          { t: arg.exp, s: 2, why: 'It explains WHY the evidence matters and links it back to the point.' },
          { t: arg.badExp, s: 0, why: 'Circular reasoning: it just repeats the point without explaining anything.' },
          { t: otherExp, s: 0, why: 'This explanation belongs to a different argument.' },
        ],
      });
      built.exp = xr.opt.t; built.ok.exp = xr.s === 2;
      // CONNECTIVE
      const C = CONNECTIVES[i];
      const right = pick(C.ok), wrongs = shuffle(C.bad).slice(0, 2);
      const cr = await ask(work, {
        kicker: '🔗 Connective', q: `Which connective should begin Argument ${i + 1}?`, tr: `Kata penghubung apa yang tepat untuk mengawali argumen ke-${i + 1}?`,
        skill: 'writing', where: `Argument ${i + 1} · connective`,
        opts: [{ t: right, s: 2, why: i === 0 ? 'It introduces the first argument.' : i === 1 ? 'It adds another argument to the first one.' : 'It signals the last argument.' }]
          .concat(wrongs.map((w) => ({ t: w, s: 0, why: CONN_WHY[w] || 'It does not fit this position.' }))),
      });
      built.conn = cr.s === 2 ? cr.opt.t : right;
      G.args.push(built);
      const brick = $(`.brick[data-i="${i}"]`, root);
      brick.classList.remove('now'); brick.classList.add('built');
      $('.brick-b', brick).innerHTML = `<p class="para">${paragraphHtml(built)}</p>`;
      Sound.play('stamp');
      brick.scrollIntoView({ behavior: 'smooth', block: 'center' });
      await wait(900);
    }
    work.innerHTML = `<div class="card pop-in center"><h3>🧱 Your argument wall is complete!</h3>
      <div class="pc-legend"><span class="pc pc-c">connective</span> <span class="pc pc-p">point</span> <span class="pc pc-e">evidence</span> <span class="pc pc-x">explanation</span> <span class="pc bad">weak choice</span></div></div>`;
    stageEnd(work, 'Write my reiteration ›', next);
  },
};
