'use strict';
/* ============================================================
   STAGE · GLITCH FIX — the auto-caption AI glitched:
   tap & fix tense / connector errors, delete the irrelevant
   sentence, find the event in the wrong place
   ============================================================ */
STAGE.glitch = {
  async run(root, next) {
    const run = G, m = run.m;
    root.innerHTML = `<div class="learn card glitchy"><h3>${icon('glitch')} Glitch Fix <span class="glitch-txt" data-t="AUTO-CAPTION v0.9">AUTO-CAPTION v0.9</span></h3>
      <p>The auto-caption AI broke your recount: <b>tense slips</b> (present or future in a past story), <b>wrong connectors</b>, an <b>event in the wrong place</b>, and an <b>irrelevant sentence</b>. Debug it!</p>
      <div class="tr">AI auto-caption merusak recount-mu: tense yang salah, connector yang salah, peristiwa di posisi yang salah, dan kalimat yang tidak relevan. Perbaiki!</div></div>`;
    const gl = m.glitch;
    const items = [{ k: 'word', g: gl[0] }, { k: 'irr' }, { k: 'word', g: gl[1] }, { k: 'swap' }, ...gl.slice(2).map((x) => ({ k: 'word', g: x }))];
    let clean = true;
    for (let i = 0; i < items.length; i++) {
      const it = items[i], head = `${icon('bug')} Glitch ${i + 1}/${items.length}`;
      const ok = it.k === 'word' ? await fixWord(root, m, it.g, head, run) : it.k === 'irr' ? await findIrrelevant(root, m, head, run) : await findSwap(root, m, head, run);
      if (!ok) clean = false;
    }
    if (clean) award('glitch');
    await UI.next(root);
    next();
  },
};

const NEXT_BTN = () => `<div class="row-btns"><button class="btn primary nx">Next ${icon('next')}</button></div>`;
function nextIn(box, done) {
  const nx = $('.nx', box); nx.focus({ preventScroll: true });
  nx.onclick = () => { nx.remove(); box.classList.add('answered'); done(); };
  reveal($('.ask-fb', box));
}

/* the sentence with the wrong phrase replaced (keeps the punctuation that followed it) */
function fixedSentence(g, mark) {
  const tokens = words(g.t), span = findSpan(tokens, g.bad);
  const punct = (tokens[span[1] - 1].match(/[^A-Za-z0-9’']+$/) || [''])[0];
  const before = tokens.slice(0, span[0]).join(' '), after = tokens.slice(span[1]).join(' ');
  return (before ? hiText(before) + ' ' : '') + mark(g.fix + (g.fix.endsWith(punct) ? '' : punct)) + (after ? ' ' + hiText(after) : '');
}

/* tap the wrong word(s), then choose the fix */
function fixWord(root, m, g, head, run) {
  return new Promise((resolve) => {
    const tokens = words(g.t), span = findSpan(tokens, g.bad);
    const inBad = (i) => i >= span[0] && i < span[1];
    const box = document.createElement('div'); box.className = 'card pop-in gfix';
    box.innerHTML = `<div class="ask-k"><span>${head} · Tense &amp; connectors</span></div>
      <div class="ask-q">Tap the glitched word(s) in this caption.</div><div class="tr">Ketuk kata yang salah (glitch) di caption ini.</div>
      <div class="g-sent no-vw">${tokens.map((t, i) => `<button class="tok" data-i="${i}">${esc(t)}</button>`).join(' ')}</div>
      <div class="g-opts"></div><div class="ask-fb" aria-live="polite"></div>`;
    root.appendChild(box); reveal(box);
    Sound.play('glitch');
    let stage = 0, score = 0;
    const markBad = (cls) => { for (let i = span[0]; i < span[1]; i++) $(`.tok[data-i="${i}"]`, box).classList.add(cls); };
    $$('.tok', box).forEach((b) => b.onclick = () => {
      if (stage) return; stage = 1;
      $$('.tok', box).forEach((x) => { x.disabled = true; });
      const ok = inBad(+b.dataset.i);
      if (ok) { score++; Sound.play('pop'); buzz(12); markBad('bug'); run.combo(true); }
      else { Sound.play('bad'); buzz(60); b.classList.add('no'); UI.shake(b); markBad('bug'); run.combo(false); }
      $('.g-opts', box).innerHTML = `<div class="g-lbl">${ok ? 'Bug found! ' : `The bug was “${esc(g.bad)}”. `}Replace it with:</div>${shuffle(g.opts).map((o) => `<button class="chip g-o" data-w="${esc(o)}">${esc(o)}</button>`).join('')}`;
      reveal($('.g-opts', box));
      $$('.g-o', box).forEach((c) => c.onclick = () => {
        if (stage > 1) return; stage = 2;
        const right = c.dataset.w === g.fix;
        if (right) { score++; Sound.play('fix'); buzz(12); c.classList.add('right'); run.combo(true); } else { Sound.play('bad'); buzz(60); c.classList.add('wrong'); UI.shake(c); run.combo(false); }
        $$('.g-o', box).forEach((x) => { x.disabled = true; if (x.dataset.w === g.fix) x.classList.add('right'); });
        $('.g-sent', box).innerHTML = fixedSentence(g, (w) => `<span class="fixed">${esc(w)}</span>`);
        $('.g-sent', box).classList.add('clean');
        run.add('grammar', score, 2);
        if (score < 2) run.miss('Glitch Fix', g.t, `${g.bad} → ${g.fix}`, g.why, `g:${m.id}:${m.glitch.indexOf(g)}`);
        $('.ask-fb', box).innerHTML = UI.fb(score === 2 ? 2 : score ? 1 : 0, g.why) + NEXT_BTN();
        nextIn(box, () => resolve(score === 2));
        if (score === 2) { const r = box.getBoundingClientRect(); UI.floatXP(2, r.right - 60, Math.max(80, r.top + 30)); }
      });
    });
  });
}

/* story list helper */
function storyRows(m, evOrder, extra) {
  const rows = [{ k: 'ori', t: m.ori.t }];
  evOrder.forEach((ei) => { rows.push({ k: 'ev', t: m.events[ei].t, ei }); if (extra && extra.after === ei) rows.push({ k: 'irr', t: extra.t }); });
  rows.push({ k: 'reo', t: m.reo.t });
  return rows;
}

function findIrrelevant(root, m, head, run) {
  return new Promise((resolve) => {
    // the extra sentence sits after a random event, so its place gives nothing away
    const after = rand(m.events.length);
    const rows = storyRows(m, m.events.map((_, i) => i), { after, t: m.irr.t });
    const box = document.createElement('div'); box.className = 'card pop-in gpick';
    box.innerHTML = `<div class="ask-k"><span>${head} · Irrelevant sentence</span></div>
      <div class="ask-q">The AI added a sentence that does <b>not</b> belong to this recount. Tap it to delete it.</div>
      <div class="tr">AI menambahkan satu kalimat yang tidak relevan dengan recount ini. Ketuk untuk menghapusnya.</div>
      <div class="g-list no-vw">${rows.map((r, i) => `<button class="g-row" data-i="${i}">${esc(Rich.plain(r.t))}</button>`).join('')}</div><div class="ask-fb" aria-live="polite"></div>`;
    root.appendChild(box); reveal(box);
    let done = false;
    $$('.g-row', box).forEach((b) => b.onclick = () => {
      if (done) return; done = true;
      const r = rows[+b.dataset.i], ok = r.k === 'irr';
      const target = $$('.g-row', box).find((x) => rows[+x.dataset.i].k === 'irr');
      run.add('reading', ok ? 2 : 0, 2); run.combo(ok);
      if (ok) Sound.play('delete'); else { Sound.play('bad'); buzz(60); UI.shake(b); b.classList.add('no'); run.miss('Glitch Fix · irrelevant', 'Delete the sentence that does not belong', m.irr.t, m.irr.why, 'i:' + m.id); }
      target.classList.add('deleted');
      $$('.g-row', box).forEach((x) => { x.disabled = true; });
      $('.ask-fb', box).innerHTML = UI.fb(ok ? 2 : 0, (ok ? 'Deleted! ' : 'Kalimat yang kamu ketuk masih bagian dari cerita. ') + m.irr.why) + NEXT_BTN();
      nextIn(box, () => resolve(ok));
    });
  });
}

function findSwap(root, m, head, run) {
  return new Promise((resolve) => {
    const ord = m.events.map((_, i) => i).filter((i) => i !== m.swap.from);
    ord.splice(m.swap.to, 0, m.swap.from);
    const rows = storyRows(m, ord);
    const box = document.createElement('div'); box.className = 'card pop-in gpick';
    box.innerHTML = `<div class="ask-k"><span>${head} · Wrong order</span></div>
      <div class="ask-q">One event is in the wrong place. Tap the event that breaks the time order.</div>
      <div class="tr">Satu peristiwa berada di posisi yang salah. Ketuk peristiwa yang merusak urutan waktu.</div>
      <div class="g-list no-vw">${rows.map((r, i) => `<button class="g-row ${r.k}" data-i="${i}">${hiText(r.t)}</button>`).join('')}</div><div class="ask-fb" aria-live="polite"></div>`;
    root.appendChild(box); reveal(box);
    let done = false;
    $$('.g-row', box).forEach((b) => b.onclick = () => {
      if (done) return; done = true;
      const r = rows[+b.dataset.i], ok = r.ei === m.swap.from;
      run.add('reading', ok ? 2 : 0, 2); run.combo(ok);
      if (ok) Sound.play('fix'); else { Sound.play('bad'); buzz(60); UI.shake(b); b.classList.add('no'); run.miss('Glitch Fix · order', 'Find the event in the wrong place', Rich.plain(m.events[m.swap.from].t), m.swap.why, 'o:' + m.id); }
      $$('.g-row', box).forEach((x) => { x.disabled = true; if (rows[+x.dataset.i].ei === m.swap.from) x.classList.add('moving'); });
      setTimeout(() => {
        $('.g-list', box).innerHTML = storyRows(m, m.events.map((_, i) => i)).map((x) => `<div class="g-row ${x.k} ${x.ei === m.swap.from ? 'landed' : ''}">${hiText(x.t)}</div>`).join('');
      }, 650);
      $('.ask-fb', box).innerHTML = UI.fb(ok ? 2 : 0, (ok ? 'Moved back into place! ' : 'Bukan yang itu. ') + m.swap.why) + NEXT_BTN();
      nextIn(box, () => resolve(ok));
    });
  });
}
