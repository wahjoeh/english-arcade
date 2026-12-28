'use strict';
/* ============================================================
   STAGE 2 · THESIS  and  STAGE 4 · REITERATION
   ============================================================ */
function sideCard(extra = '') {
  const S = SIDE[G.side];
  return `<div class="brief card mini"><div class="brief-side" style="--sc:${S.color}">${ic(S.icon)} ${S.long}</div><div class="brief-motion">“${esc(G.m.motion)}”</div>${extra}</div>`;
}
function stageEnd(root, label, next) {
  const b = document.createElement('div'); b.className = 'row-btns center stage-end';
  b.innerHTML = `<button class="btn primary big">${label} ${ic('next')}</button>`;
  root.appendChild(b); reveal(b);
  $('button', b).addEventListener('click', next, { once: true });
}
function legend() {
  return Object.entries(LEX).map(([k, L]) => `<span class="lx lx-${k}">${L.name}</span>`).join('') + '<span class="lx lx-rq">Rhetorical question</span>';
}

STAGE.thesis = {
  async run(root, next) {
    const m = G.m, side = G.side, mine = m[side], theirs = m[other(side)], myG = G;
    root.innerHTML = sideCard() + `<div class="learn card"><h3>${ic('bulb')} What is a thesis?</h3>
      <p>The <b>thesis</b> opens an analytical exposition. It has two parts: a <b>hook</b> that grabs attention, and a <b>position statement</b> that says what you believe, often with a preview of your reasons.</p>
      <p class="tr" lang="id">Thesis = pembuka (hook) + pernyataan posisi yang jelas, sering disertai gambaran singkat alasan-alasanmu.</p></div>`;
    // 1. hook
    const hook = await ask(root, {
      kicker: 'Step 1 of 3 · The hook', icon: 'megaphone', q: 'Choose the best opening line to grab the audience’s attention.', tr: 'Pilih kalimat pembuka terbaik untuk menarik perhatian penonton.',
      skill: 'persuasive', where: 'Thesis · hook',
      memo: `Which is the best opening line (hook) for the motion “${m.motion}”?`,
      opts: m.hooks.map((h) => ({ t: h.t, s: h.ok, why: h.why, whyId: h.whyId })),
    });
    if (G !== myG) return;
    G.hook = hook.opt.s >= 1 ? hook.opt.t : m.hooks.find((h) => h.ok === 2).t;
    // 2. position statement
    await ask(root, {
      kicker: 'Step 2 of 3 · The position statement', icon: 'target', q: `Which sentence is the best thesis for the ${SIDE[side].name} side?`, tr: `Kalimat mana yang paling tepat sebagai thesis untuk pihak ${SIDE[side].name}?`,
      skill: 'writing', where: 'Thesis',
      memo: `Motion: “${m.motion}” Which is the best thesis for the ${SIDE[side].name} side?`,
      opts: [
        { t: mine.thesis, s: 2, why: 'A clear, arguable position for your side, with a preview of three reasons.' },
        { t: theirs.thesis, s: 0, why: `Careful! This thesis argues for ${SIDE[other(side)].name}, the other side.`, whyId: 'Thesis ini membela pihak lawan. Perhatikan kata setuju/tidak setuju.' },
        { t: m.fact, s: 0, why: 'This is a FACT. Nobody can disagree with it, so it cannot be a thesis.', whyId: 'Ini fakta: tidak bisa diperdebatkan, jadi bukan thesis.' },
        { t: m.vague, s: 0, why: 'Too vague: it does not take a position on the motion.', whyId: 'Terlalu umum: tidak mengambil posisi setuju atau tidak setuju.' },
      ],
      after: () => `<div class="lx-legend">${legend()}</div><div class="hl">${highlightPersuasion(mine.thesis)}</div>`,
    });
    if (G !== myG) return;
    G.thesis = mine.thesis;
    // 3. write your own
    const own = await writeBox(root, {
      kicker: 'Step 3 of 3 · Write your own position statement',
      q: `Now write your OWN thesis for the ${SIDE[side].name} side in one or two sentences. Use persuasive language and give your reasons.`,
      tr: 'Tulis thesis-mu sendiri (1–2 kalimat). Gunakan bahasa persuasif (should/must, clearly, essential…) dan sebutkan alasanmu dengan “because …”. Jangan menyalin contoh.',
      starters: ['I strongly believe that', 'It is clear that', 'There is no doubt that', 'should', 'because'],
      kind: 'thesis', model: mine.thesis, where: 'Thesis · writing',
    });
    if (G !== myG) return;
    if (own) G.thesis = own;
    stageEnd(root, 'Build my arguments', next);
  },
};

STAGE.reit = {
  async run(root, next) {
    const m = G.m, side = G.side, mine = m[side], theirs = m[other(side)], myG = G;
    const copy = 'In conclusion, ' + lowerFirst(mine.thesis);
    root.innerHTML = sideCard(`<div class="recap"><div><span class="tag tag-t">Your thesis</span> ${esc(G.thesis)}</div>
      ${G.args.map((a, i) => `<div><span class="tag tag-a">Argument ${i + 1}</span> ${esc(a.point)}</div>`).join('')}</div>`)
      + `<div class="learn card"><h3>${ic('loop')} What is a reiteration?</h3>
      <p>The <b>reiteration</b> closes the text. It <b>restates your thesis in new words</b> and briefly sums up your arguments. It starts with a concluding connective (<i>In conclusion, To sum up, Therefore</i>) and <b>never adds a new argument</b>.</p>
      <p class="tr" lang="id">Reiteration = penegasan ulang thesis dengan kata-kata baru + ringkasan argumen. Jangan menyalin thesis dan jangan menambah argumen baru.</p></div>`;
    await ask(root, {
      kicker: 'Step 1 of 2 · Spot the best reiteration', icon: 'loop', q: 'Which closing paragraph is the best reiteration for your text?', tr: 'Paragraf penutup mana yang paling tepat untuk teksmu?',
      skill: 'writing', where: 'Reiteration',
      memo: `Thesis: “${mine.thesis}” Which is the best reiteration?`,
      opts: [
        { t: mine.reit, s: 2, why: 'It restates the position in new words, sums up the arguments and adds nothing new.' },
        { t: copy, s: 1, why: 'Almost right, but it copies the thesis word for word. Paraphrase it instead.', whyId: 'Hampir benar, tetapi menyalin thesis kata per kata. Seharusnya diparafrase.' },
        { t: mine.reitNew, s: 0, why: 'It adds a NEW idea at the end. A reiteration must not introduce new arguments.', whyId: 'Menambah ide baru di akhir. Reiteration tidak boleh memuat argumen baru.' },
        { t: theirs.reit, s: 0, why: `This conclusion supports ${SIDE[other(side)].name}: it switches sides!`, whyId: 'Kesimpulan ini justru mendukung pihak lawan.' },
      ],
      after: () => `<div class="lx-legend">${legend()}</div><div class="hl">${highlightPersuasion(mine.reit)}</div>`,
    });
    if (G !== myG) return;
    G.reit = mine.reit;
    const own = await writeBox(root, {
      kicker: 'Step 2 of 2 · Write your own reiteration',
      q: 'Write your OWN reiteration. Begin with a concluding connective, restate your position in NEW words and sum up your reasons.',
      tr: 'Tulis reiteration-mu sendiri: mulai dengan In conclusion / To sum up, ulangi posisimu dengan kata-kata baru, lalu rangkum alasanmu.',
      starters: ['In conclusion,', 'To sum up,', 'For these reasons,', 'it is clear that', 'must', 'since'],
      kind: 'reit', model: mine.reit, thesisText: G.thesis, where: 'Reiteration · writing',
    });
    if (G !== myG) return;
    if (own) G.reit = own;
    if (G.own.thesis && G.own.reit && G.own.thesis.passed === G.own.thesis.total && G.own.reit.passed === G.own.reit.total) award('writer');
    stageEnd(root, 'Enter the arena', next);
  },
};
