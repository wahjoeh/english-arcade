'use strict';
/* ============================================================
   STAGE 3 · ARGUMENTS — build three P-E-E paragraphs:
   Point → Evidence → Explanation + a sequencing connective
   ============================================================ */
function paragraphOf(a) {
  const ev = a.evObj;
  return `${a.conn} ${lowerFirst(a.point)} ${cite(ev)}${/[.!?”]$/.test(Rich.plain(ev.t)) ? '' : '.'} ${a.exp}`;
}
function paragraphHtml(a) {
  return `<span class="pc pc-c">${esc(a.conn)}</span> <span class="pc pc-p${a.ok.point ? '' : ' bad'}">${esc(lowerFirst(a.point))}</span> <span class="pc pc-e${a.ok.ev ? '' : ' bad'}">${esc(cite(a.evObj))}</span> <span class="pc pc-x${a.ok.exp ? '' : ' bad'}">${esc(a.exp)}</span>`;
}

STAGE.args = {
  async run(root, next) {
    const m = G.m, side = G.side, mine = m[side], theirs = m[other(side)], myG = G;
    G.args = [];
    const unused = mine.args.slice();
    root.innerHTML = sideCard() + `<div class="learn card"><h3>${ic('bricks')} Build your argument wall</h3>
      <p>Each argument paragraph follows <b class="pc-p-t">P</b>oint → <b class="pc-e-t">E</b>vidence → <b class="pc-x-t">E</b>xplanation, and starts with a <b class="pc-c-t">connective</b> that shows its order.</p>
      <p class="tr" lang="id">Setiap paragraf argumen: Point (alasan) → Evidence (bukti) → Explanation (penjelasan), diawali kata penghubung urutan (Firstly, Moreover, Finally…).</p></div>
      <div class="wall">${[0, 1, 2].map((i) => `<div class="brick" data-i="${i}"><div class="brick-h">Argument ${i + 1}</div><div class="brick-b"><span class="small">Not built yet</span></div></div>`).join('')}</div>
      <div class="arg-work"></div>`;
    const work = $('.arg-work', root);
    for (let i = 0; i < 3; i++) {
      work.innerHTML = '';
      $$('.brick', root).forEach((b) => b.classList.toggle('now', +b.dataset.i === i));
      const head = document.createElement('h3'); head.className = 'arg-head'; head.innerHTML = `${ic('bricks')} Argument ${i + 1} of 3 <span class="pee" aria-hidden="true"><i>P</i><i>E</i><i>E</i><i>C</i></span>`;
      work.appendChild(head);
      const step = (k) => $$('.pee i', head).forEach((x, j) => { x.className = j < k ? 'done' : j === k ? 'now' : ''; });
      // POINT
      step(0);
      const otherPoint = pick(theirs.args).point;
      const pr = await ask(work, {
        kicker: 'P · Point', icon: 'target', q: `Choose a clear POINT (topic sentence) for Argument ${i + 1}.`, tr: 'Pilih POINT (kalimat utama) yang mendukung thesis-mu.',
        skill: 'critical', where: `Argument ${i + 1} · point`,
        memo: `You argue ${SIDE[side].name}: “${m.motion}” Which sentence is a good POINT for your argument?`,
        opts: unused.map((a) => ({ t: a.point, s: 2, why: 'A clear reason that supports your thesis.', a }))
          .concat([
            { t: otherPoint, s: 0, why: `This point supports ${SIDE[other(side)].name}, not your side!`, whyId: 'Point ini mendukung pihak lawan.' },
            { t: m.notPoint, s: 0, why: 'This only gives information about the topic. It is not a reason for your side.', whyId: 'Ini hanya informasi tentang topik, bukan alasan yang mendukung thesis.' },
          ]),
      });
      if (G !== myG) return;
      const arg = pr.opt.a || unused[0];
      unused.splice(unused.indexOf(arg), 1);
      const built = { arg, point: arg.point, ok: { point: pr.s === 2 } };
      if (pr.s < 2) UI.toast(`We will use your team’s point: <b>${esc(arg.point)}</b>`);
      // EVIDENCE
      step(1);
      const good = findEv(m, arg.ev);
      const all = m.docs.flatMap((d) => d.s);
      const wrongSide = pick(all.filter((s) => s.side === other(side) && !s.weak));
      const weak = pick(all.filter((s) => s.weak && s.side === side)) || pick(all.filter((s) => s.weak));
      const irr = pick(all.filter((s) => s.side === 'none' && !s.weak));
      const clipped = (id) => (G.clips.some((c) => c.id === id) ? ` ${ic('clip')}` : '');
      const evOpt = (s, score, why, whyId) => ({ t: unpost(s.t), html: esc(unpost(s.t)) + clipped(s.id), s: score, why, whyId, id: s.id });
      // tier 1 offers three choices, later stages offer four
      const evOpts = [
        evOpt(good, 2, 'Relevant, reliable evidence that directly supports the point.'),
        evOpt(wrongSide, 0, `Reliable, but it supports ${SIDE[other(side)].name}!`, 'Sumbernya bagus, tetapi mendukung pihak lawan.'),
        evOpt(weak, 0, 'Weak evidence: ' + weak.why, FLAWS[weak.flaw] ? FLAWS[weak.flaw].id : 'Buktinya lemah.'),
      ];
      if (m.tier > 1) evOpts.push(evOpt(irr, 0, 'Irrelevant: ' + irr.why, 'Tidak mendukung point ini; hanya informasi tambahan.'));
      const er = await ask(work, {
        kicker: 'E · Evidence', icon: 'research', q: `Which evidence best supports: “${arg.point}”`, tr: 'Bukti mana yang paling mendukung point ini? (Ikon klip = sudah kamu ambil saat Research.)',
        skill: 'critical', where: `Argument ${i + 1} · evidence`,
        memo: `Which evidence best supports this point? “${arg.point}”`,
        opts: evOpts,
      });
      if (G !== myG) return;
      if (er.s === 2 && G.clips.some((c) => c.id === good.id)) { G.add('reading', 1, 0); UI.toast(`${ic('clip')} Bonus: you found this evidence during Research!`, 'gold'); }
      built.evObj = findEv(m, er.opt.id); built.ok.ev = er.s === 2;
      // EXPLANATION
      step(2);
      const otherExp = pick(mine.args.filter((a) => a !== arg)).exp;
      const xOpts = [
        { t: arg.exp, s: 2, why: 'It explains WHY the evidence matters and links it back to the point.' },
        { t: arg.badExp, s: 0, why: 'Circular reasoning: it only repeats the point and explains nothing.', whyId: 'Berputar-putar: hanya mengulang point dengan kata lain, tanpa menjelaskan.' },
        { t: arg.overExp, s: 0, why: 'It goes much further than the evidence can show.', whyId: 'Berlebihan: kesimpulannya jauh melampaui apa yang ditunjukkan bukti.' },
      ];
      if (m.tier > 1) xOpts.push({ t: otherExp, s: 0, why: 'This explanation belongs to a different argument.', whyId: 'Penjelasan ini milik argumen yang lain.' });
      const xr = await ask(work, {
        kicker: 'E · Explanation', icon: 'bulb', q: 'Which sentence best EXPLAINS how the evidence proves your point?', tr: 'Kalimat mana yang paling baik menjelaskan hubungan bukti dengan point-mu?',
        skill: 'writing', where: `Argument ${i + 1} · explanation`,
        memo: `Point: “${arg.point}” Which sentence explains it best?`,
        opts: xOpts,
      });
      if (G !== myG) return;
      built.exp = xr.opt.t; built.ok.exp = xr.s === 2;
      // CONNECTIVE
      step(3);
      const C = CONNECTIVES[i];
      const right = pick(C.ok), wrongs = shuffle(C.bad).slice(0, 2);
      const cr = await ask(work, {
        kicker: 'Connective', icon: 'next', q: `Which connective should begin Argument ${i + 1}?`, tr: `Kata penghubung apa yang tepat untuk mengawali argumen ke-${i + 1}?`,
        skill: 'writing', where: `Argument ${i + 1} · connective`,
        opts: [{ t: right, s: 2, why: i === 0 ? 'It introduces the first argument.' : i === 1 ? 'It adds another argument to the first one.' : 'It signals the last argument.' }]
          .concat(wrongs.map((w) => ({ t: w, s: 0, why: CONN_WHY[w][0], whyId: CONN_WHY[w][1] }))),
      });
      if (G !== myG) return;
      built.conn = cr.s === 2 ? cr.opt.t : right;
      G.args.push(built);
      const brick = $(`.brick[data-i="${i}"]`, root);
      brick.classList.remove('now'); brick.classList.add('built');
      $('.brick-b', brick).innerHTML = `<p class="para">${paragraphHtml(built)}</p>`;
      Sound.play('stamp');
      reveal(brick, 'center');
      await wait(1100);
      if (G !== myG) return;
    }
    work.innerHTML = `<div class="card pop-in center"><h3>Your argument wall is complete!</h3>
      <div class="pc-legend"><span class="pc pc-c">connective</span> <span class="pc pc-p">point</span> <span class="pc pc-e">evidence</span> <span class="pc pc-x">explanation</span> <span class="pc bad">weak choice</span></div></div>`;
    stageEnd(work, 'Write my reiteration', next);
  },
};
