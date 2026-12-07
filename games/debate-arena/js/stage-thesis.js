'use strict';
/* ============================================================
   STAGE 2 · THESIS  and  STAGE 4 · REITERATION
   ============================================================ */
function sideCard(extra = '') {
  const S = SIDE[G.side];
  return `<div class="brief card mini"><div class="brief-side" style="--sc:${S.color}">${S.icon} ${S.long}</div><div class="brief-motion">“${esc(G.m.motion)}”</div>${extra}</div>`;
}
function stageEnd(root, label, next) {
  const b = document.createElement('div'); b.className = 'row-btns center stage-end';
  b.innerHTML = `<button class="btn primary big">${label}</button>`;
  root.appendChild(b); b.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  $('button', b).onclick = next;
}

STAGE.thesis = {
  async run(root, next) {
    const m = G.m, side = G.side, mine = m[side], theirs = m[other(side)];
    root.innerHTML = sideCard() + `<div class="learn card"><h3>💡 What is a thesis?</h3>
      <p>The <b>thesis</b> opens an analytical exposition. It has two parts: a <b>hook</b> that grabs attention, and a <b>position statement</b> that clearly says what you believe — often with a preview of your reasons.</p>
      <div class="tr">Thesis = pembuka (hook) + pernyataan posisi yang jelas, sering disertai gambaran singkat alasan-alasanmu.</div></div>`;
    // 1. hook
    const hook = await ask(root, {
      kicker: '🎣 Step 1 · The hook', q: 'Choose the best opening line to grab the audience’s attention.', tr: 'Pilih kalimat pembuka terbaik untuk menarik perhatian penonton.',
      skill: 'persuasive', where: 'Thesis · hook',
      opts: m.hooks.map((h) => ({ t: h.t, s: h.ok, why: h.why })),
    });
    G.hook = hook.opt.s >= 1 ? hook.opt.t : m.hooks.find((h) => h.ok === 2).t;
    // 2. position statement
    await ask(root, {
      kicker: '🎯 Step 2 · The position statement', q: `Which sentence is the best thesis for the ${SIDE[side].name} side?`, tr: `Kalimat mana yang paling tepat sebagai thesis untuk pihak ${SIDE[side].name}?`,
      skill: 'writing', where: 'Thesis',
      opts: [
        { t: mine.thesis, s: 2, why: 'A clear, arguable position for your side, with a preview of three reasons.' },
        { t: theirs.thesis, s: 0, why: `Careful! This thesis argues for ${SIDE[other(side)].name} — the other side.` },
        { t: m.fact, s: 0, why: 'This is a FACT. Nobody can disagree with it, so it cannot be a thesis.' },
        { t: m.vague, s: 0, why: 'Too vague — it does not take a position on the motion.' },
      ],
      after: () => `<div class="lx-legend">${legend()}</div><div class="hl">${highlightPersuasion(mine.thesis)}</div>`,
    });
    G.thesis = mine.thesis;
    // 3. write your own
    const own = await writeBox(root, {
      kicker: '✍️ Step 3 · Write your own position statement',
      q: `Now write your OWN thesis for the ${SIDE[side].name} side in one or two sentences. Use persuasive language and preview your reasons.`,
      tr: 'Tulis thesis-mu sendiri (1–2 kalimat). Gunakan bahasa persuasif (should/must, clearly, essential…) dan sebutkan alasanmu dengan “because …”.',
      starters: ['I strongly believe that', 'It is clear that', 'There is no doubt that', 'should', 'because'],
      kind: 'thesis', model: mine.thesis, where: 'Thesis · writing',
    });
    if (own) G.thesis = own;
    stageEnd(root, 'Build my arguments ›', next);
  },
};

STAGE.reit = {
  async run(root, next) {
    const m = G.m, side = G.side, mine = m[side], theirs = m[other(side)];
    const copy = 'In conclusion, ' + lowerFirst(mine.thesis);
    root.innerHTML = sideCard(`<div class="recap"><div><span class="tag tag-t">Your thesis</span> ${esc(G.thesis)}</div>
      ${G.args.map((a, i) => `<div><span class="tag tag-a">Argument ${i + 1}</span> ${esc(a.point)}</div>`).join('')}</div>`)
      + `<div class="learn card"><h3>🔁 What is a reiteration?</h3>
      <p>The <b>reiteration</b> closes the text. It <b>restates your thesis in new words</b> and briefly sums up your arguments. It starts with a concluding connective (<i>In conclusion, To sum up, Therefore</i>) and <b>never adds a new argument</b>.</p>
      <div class="tr">Reiteration = penegasan ulang thesis dengan kata-kata baru + ringkasan argumen. Jangan menyalin thesis dan jangan menambah argumen baru.</div></div>`;
    await ask(root, {
      kicker: '🔁 Step 1 · Spot the best reiteration', q: 'Which closing paragraph is the best reiteration for your text?', tr: 'Paragraf penutup mana yang paling tepat?',
      skill: 'writing', where: 'Reiteration',
      opts: [
        { t: mine.reit, s: 2, why: 'It restates the position in new words, sums up the arguments and adds nothing new.' },
        { t: copy, s: 1, why: 'Almost right, but it copies the thesis word for word. Paraphrase it instead.' },
        { t: mine.reitNew, s: 0, why: 'It adds a NEW idea at the end. A reiteration must not introduce new arguments.' },
        { t: theirs.reit, s: 0, why: `This conclusion supports ${SIDE[other(side)].name} — it switches sides!` },
      ],
      after: () => `<div class="lx-legend">${legend()}</div><div class="hl">${highlightPersuasion(mine.reit)}</div>`,
    });
    G.reit = mine.reit;
    const own = await writeBox(root, {
      kicker: '✍️ Step 2 · Write your own reiteration',
      q: 'Write your OWN reiteration. Begin with a concluding connective, restate your position in NEW words and sum up your reasons.',
      tr: 'Tulis reiteration-mu sendiri: mulai dengan In conclusion / To sum up, ulangi posisimu dengan kata-kata baru, dan rangkum alasanmu.',
      starters: ['In conclusion,', 'To sum up,', 'For these reasons,', 'it is clear that', 'must', 'since'],
      kind: 'reit', model: mine.reit, thesisText: G.thesis, where: 'Reiteration · writing',
    });
    if (own) G.reit = own;
    if (G.own.thesis && G.own.reit && G.own.thesis.passed === G.own.thesis.total && G.own.reit.passed === G.own.reit.total) award('writer');
    stageEnd(root, 'Enter the arena 🎤', next);
  },
};

function legend() {
  return Object.entries(LEX).map(([k, L]) => `<span class="lx lx-${k}">${L.icon} ${L.name}</span>`).join('') + '<span class="lx lx-rq">❓ Rhetorical question</span>';
}
