'use strict';
/* ============================================================
   STATIONS (1/2): Order in · Prep station · Cook line
   Every station gets G.signal: it aborts when the station is left,
   which removes its listeners and timers.
   ============================================================ */
const STATION = {};

function stageEnd(root, label, next) {
  const b = document.createElement('div'); b.className = 'row-btns center stage-end';
  b.innerHTML = `<button class="btn primary big">${label}</button>`;
  root.appendChild(b);
  const btn = $('button', b);
  btn.onclick = () => { b.remove(); next(); };
  scrollToShow(b);
  return btn;
}
function nextLabel() {
  const nx = G.flow[G.i + 1];
  return nx ? `${Art.st(nx)} Next: ${STATIONS[nx].name} ›` : `${Art.st('post')} Post the tutorial ›`;
}

/* ---------------- 1 · ORDER IN ---------------- */
STATION.order = {
  async run(root, next) {
    const r = G.r, c = r.customer, myG = G;
    root.innerHTML = coach('order', 'Take the order', 'Every procedure text starts with a <b>goal</b> (aim): what you will make or do. It is usually the title: <i>How to Make…, How to Grow…, How to Use…</i>',
      'Procedure text dimulai dengan Goal (tujuan), biasanya berupa judul “How to …”.')
      + `<div class="counter pop-in">
      <div class="cust-wrap"><div class="cust bob" id="cust">${avatar(c.look, { mood: 'smile' })}</div><div class="cust-name">${esc(c.name)}<small>${esc(c.role)}</small></div></div>
      <div class="bubble"><div class="bubble-top"><button class="btn sm primary" id="od-play">${Art.ui('speak')} Play order</button><button class="btn sm ghost" id="od-peek">${Art.ui('eye')} Show text</button></div>
        <div class="bubble-text hidden" id="od-text">“${Rich.html(c.order)}”<div class="tr">${esc(c.orderId)}</div></div>
        <div class="bubble-note small" id="od-note">Dengarkan dulu! Jawab tanpa membuka teks untuk bonus <b>Sharp Ears</b>.</div></div>
    </div>`;
    Sound.play('bell');
    const showText = () => { $('#od-text', root).classList.remove('hidden'); $('#od-peek', root).classList.add('hidden'); };
    let talkT = 0;
    const talk = (on) => { const el = $('#cust', root); if (el) el.classList.toggle('talk', on); };
    const play = () => {
      if (G !== myG) return;
      clearTimeout(talkT); talk(true); talkT = setTimeout(() => talk(false), 12000);
      Voice.say(c.order, { gender: c.g, rate: Save.data.settings.relaxed ? 0.85 : 0.95, onend: () => { clearTimeout(talkT); talk(false); } });
    };
    if (!Voice.ok) { showText(); $('#od-play', root).classList.add('hidden'); $('#od-note', root).textContent = 'Suara dimatikan — baca teks pesanannya.'; }
    else setTimeout(() => { if (G === myG && !myG.signal.aborted && !gamePaused()) play(); }, 700);
    $('#od-play', root).onclick = play;
    $('#od-peek', root).onclick = () => { myG.peeked = true; showText(); };
    const setMood = (m) => { const el = $('#cust', root); if (el) el.innerHTML = avatar(c.look, { mood: m }); };

    const a1 = await ask(root, {
      kicker: 'Listening · Order detail', q: c.q.q, tr: c.q.id, skill: 'listening', where: 'Order · listening',
      opts: c.q.opts.map((o) => ({ t: o.t, s: o.ok ? 2 : 0, why: o.why })),
    });
    if (G !== myG) return;
    if (Voice.ok) {
      if (a1.s === 2 && !G.peeked) { G.add('listening', 1, 1); UI.toast('<span>Sharp ears! +1 bonus</span>', 'gold'); award('ears'); }
      else G.add('listening', 0, 1);
    }
    setMood(a1.s === 2 ? 'happy' : 'frown');
    showText();
    const a2 = await ask(root, {
      kicker: 'Goal · Name your tutorial', q: 'Which title shows the GOAL of your tutorial?', tr: 'Judul mana yang menunjukkan tujuan (goal) tutorialmu?',
      skill: 'reading', where: 'Order · goal',
      opts: r.goals.map((g) => ({ t: g.t, s: g.ok ? 2 : 0, why: g.why })),
    });
    if (G !== myG) return;
    setMood(a2.s === 2 ? 'happy' : 'smile');
    root.insertAdjacentHTML('beforeend', `<div class="goal-card pop-in">${Art.dish(r.id)}<div><span class="tag tag-g">Goal</span><b>${esc(r.goal)}</b></div></div>`);
    stageEnd(root, nextLabel(), next);
  },
};

/* ---------------- 2 · PREP STATION ---------------- */
STATION.prep = {
  run(root, next) {
    const r = G.r, myG = G;
    const real = r.items.map((it, k) => Object.assign({ k: 'i' + k }, it));
    const fake = r.decoys.map((it, k) => Object.assign({ k: 'd' + k, type: 'x' }, it));
    const all = shuffle(real.concat(fake));
    const hasTools = real.some((x) => x.type === 't');
    let placed = 0, mistakes = 0;
    const art = (it, cls) => Art.item(it.n, cls) || `<span class="${cls}">${it.icon}</span>`;
    root.innerHTML = coach('prep', hasTools ? `${r.matLabel} & ${r.toolLabel}` : r.matLabel,
      `The second part of a procedure text lists the <b>${esc(r.matLabel.toLowerCase())}</b>${hasTools ? ` and <b>${esc(r.toolLabel.toLowerCase())}</b>` : ''}. Put everything this tutorial needs on the right tray. Leave the things that do not belong on the shelf!`,
      'Bagian kedua procedure text: daftar bahan (materials/ingredients) dan alat (tools). Benda yang tidak dibutuhkan jangan diambil.')
      + `<div class="prep pop-in">
        <div class="shelf"><div class="shelf-h">The messy shelf</div><div class="shelf-items">${all.map((it) => `<button class="item" data-k="${it.k}" aria-pressed="false">${art(it, 'it-ic')}<span class="it-n">${esc(it.n)}</span></button>`).join('')}</div></div>
        <div class="trays ${hasTools ? '' : 'one'}">
          <button class="tray tray-m" data-drop="m"><span class="tray-h">${esc(r.matLabel)}</span><span class="tray-in"></span></button>
          ${hasTools ? `<button class="tray tray-t" data-drop="t"><span class="tray-h">${esc(r.toolLabel)}</span><span class="tray-in"></span></button>` : ''}
          <div class="prep-st">Packed <b id="pp-n">0</b>/${real.length} · Oops <b id="pp-x">0</b> <span class="prep-hint" id="pp-h">Ketuk sebuah benda</span></div>
        </div>
      </div>`;
    const find = (k) => all.find((x) => x.k === k);
    const finish = async () => {
      $$('.item', root).forEach((b) => { b.disabled = true; if (!b.classList.contains('used')) b.classList.add('left'); });
      $$('.tray', root).forEach((b) => { b.disabled = true; });
      $('.trays', root).classList.add('done');
      $('#pp-h', root).textContent = '';
      G.add('vocab', Math.max(0, real.length - mistakes), real.length);
      Sound.play('ding');
      root.insertAdjacentHTML('beforeend', `<div class="fb good pop-in">${UI.mark(2)}<div><b>All packed!</b> ${mistakes ? `(${mistakes} oops)` : 'Perfect prep, zero mistakes!'} Now check the measurements.</div></div>`);
      for (const q of r.qty) {
        await ask(root, {
          kicker: 'Measure it', q: q.q || `Which is correct for the ${r.matLabel.toLowerCase()} list?`, tr: q.qId || 'Mana takaran yang benar untuk daftar bahan?',
          skill: 'vocab', where: 'Prep · measurement',
          opts: [{ t: q.t, s: 2, why: q.why }].concat(q.bad.map((b) => ({ t: b, s: 0, why: q.why }))),
        });
        if (G !== myG) return;
      }
      root.insertAdjacentHTML('beforeend', `<div class="list-card pop-in"><div><span class="tag tag-m">${esc(r.matLabel)}</span><ul>${real.filter((x) => x.type === 'm').map((x) => `<li>${art(x, 'li-ic')}<span>${Rich.auto(x.full || x.n)}</span></li>`).join('')}</ul></div>
        ${hasTools ? `<div><span class="tag tag-m">${esc(r.toolLabel)}</span><ul>${real.filter((x) => x.type === 't').map((x) => `<li>${art(x, 'li-ic')}<span>${Rich.auto(x.full || x.n)}</span></li>`).join('')}</ul></div>` : ''}</div>`);
      stageEnd(root, nextLabel(), next);
    };
    tapDrag(root, {
      itemSel: '.item', targetSel: '.tray', signal: G.signal,
      onSelect(el) { const h = $('#pp-h', root); if (h) h.textContent = el ? `→ ketuk nampan untuk “${find(el.dataset.k).n}”` : 'Ketuk sebuah benda'; },
      onDrop(el, tray) {
        const it = find(el.dataset.k); if (!it || el.classList.contains('used') || G !== myG) return;
        const need = `Is “${it.n}” needed for “${r.goal}”?`;
        if (it.type === 'x') {
          mistakes++; Sound.play('bad'); G.breakCombo(); UI.nope(tray);
          el.classList.add('used', 'trash'); el.disabled = true;
          UI.toast(`<span><b>${esc(it.n)}</b> tidak dibutuhkan. ${esc(it.why)}</span>`, 'bad');
          G.miss('Prep station', need, 'No, leave it on the shelf.', it.why, { opts: [`Yes, it goes in “${r.matLabel}”.`].concat(hasTools ? [`Yes, it goes in “${r.toolLabel}”.`] : []), why: it.why });
        } else if (it.type !== tray.dataset.drop) {
          mistakes++; Sound.play('bad'); G.breakCombo(); UI.nope(el);
          const why = it.type === 'm' ? `“${it.n}” adalah ${r.matLabel === 'Ingredients' ? 'bahan (ingredient)' : 'bahan/kebutuhan (material)'}, bukan alat.` : `“${it.n}” adalah alat (tool), bukan bahan.`;
          UI.toast('<span>Salah nampan! ' + esc(why) + '</span>', 'bad');
          const right = it.type === 'm' ? r.matLabel : r.toolLabel, other = it.type === 'm' ? r.toolLabel : r.matLabel;
          G.miss('Prep station', `In a procedure text, which list does “${it.n}” belong to?`, right, why, { opts: [other || 'Tools', 'Goal', 'Steps'], why });
        } else {
          el.classList.add('used'); el.disabled = true; placed++;
          $('.tray-in', tray).insertAdjacentHTML('beforeend', `<span class="tray-it pop-in" title="${esc(it.n)}">${art(it, 'tr-ic')}<span class="sr">${esc(it.n)}</span></span>`);
          tray.classList.add('gulp'); setTimeout(() => tray.classList.remove('gulp'), 350);
          Sound.play('pop'); G.hit();
          announce(`${it.n}: packed`);
          $('#pp-n', root).textContent = placed;
          if (placed === real.length) finish();
        }
        $('#pp-x', root).textContent = mistakes;
      },
    });
  },
};

/* ---------------- 3 · COOK LINE ---------------- */
const VERB_SND = { chop: 'chop', cut: 'chop', slice: 'chop', peel: 'chop', stir: 'stir', mix: 'stir', pour: 'pour', fill: 'pour', drizzle: 'pour', fry: 'sizzle', heat: 'sizzle',
  boil: 'sizzle', crack: 'squish', dip: 'squish', tap: 'tap', type: 'tap', press: 'tap', open: 'tap', check: 'tap', rate: 'tap', glue: 'squish', hold: 'pour', rinse: 'pour', wash: 'pour' };
function caseLike(word, model) { return /^[A-Z]/.test(model) ? cap1(word) : word.toLowerCase(); }
/* which steps must be finished before step i can be done (default: the one before) */
const needsOf = (steps, i) => steps[i].needs || (i > 0 ? [i - 1] : []);

STATION.cook = {
  run(root, next) {
    const r = G.r, steps = r.steps, n = steps.length, myG = G;
    const relaxed = Save.data.settings.relaxed, rush = r.twist === 'rush', dark = r.twist === 'blackout';
    const hear = Voice.ok;
    const rate = rush ? 4.2 : 2.4; // heat %/s
    const done = steps.map(() => false);
    let count = 0, heat = 0, busy = false, alarmed = false, finished = false, started = relaxed, speaking = 0, streak = 0, best = 0, tries = 0, rail = [], picking = -1;
    const kindWord = r.kind === 'cook' ? ['Heat', 'BURNT!'] : r.kind === 'aid' ? ['Hurry', 'TOO SLOW!'] : ['Chaos', 'RUINED!'];
    const ready = (i) => !done[i] && needsOf(steps, i).every((j) => done[j]);
    const order = []; // steps in the order the student did them
    root.innerHTML = coach('cook', 'Cook the steps',
      `The third part of a procedure text is the <b>steps</b>. Each step is an <b>imperative sentence</b> that starts with an <b>action verb</b>. Tap the ticket that comes <b>next</b>, then pick its verb. ${relaxed ? '' : `Be quick: the ${kindWord[0].toLowerCase()} meter keeps rising!`}${dark ? ' <b>Blackout:</b> the tickets are dark. Listen to them.' : ''}`,
      'Bagian ketiga: langkah-langkah (steps) berupa kalimat perintah yang diawali kata kerja. Ketuk tiket langkah berikutnya, lalu pilih kata kerjanya.')
      + `<div class="line pop-in ${dark ? 'dark' : ''} ${rush ? 'rush' : ''}">
        <div class="line-top"><div class="heat ${relaxed ? 'off' : ''}"><b class="heat-l">${Art.ui(dark ? 'moon' : rush ? 'bolt' : 'flame')}${kindWord[0]}</b><div class="heat-bar" role="meter" aria-label="${kindWord[0]}" aria-valuemin="0" aria-valuemax="100"><i id="ck-heat"></i></div></div>
          <div class="combo-badge" id="ck-combo">×0</div><div class="step-count">Step <b id="ck-n">1</b>/${n}</div></div>
        <div class="stage-wrap"><div class="scene-box" id="ck-scene">${Scene.draw(r, done)}</div><div class="smoke" aria-hidden="true"></div>
          ${relaxed ? '' : `<div class="ready-cover" id="ck-ready"><button class="btn primary big" id="ck-go">${Art.ui('flame')} Start cooking</button><small>Meter baru naik setelah kamu mulai</small></div>`}</div>
        <div class="dock" id="ck-dock"></div>
        <details class="recipe-card"><summary>Recipe card <b id="ck-card-n">0</b>/${n}</summary><ol id="ck-card"></ol></details>
      </div>`;
    const wrap = $('.stage-wrap', root), dock = $('#ck-dock', root);
    const drawHeat = () => {
      const h = $('#ck-heat', root); if (!h) return;
      h.style.width = clamp(heat, 0, 100) + '%';
      h.parentElement.setAttribute('aria-valuenow', Math.round(clamp(heat, 0, 100)));
      h.parentElement.classList.toggle('hot', heat > 75);
      wrap.classList.toggle('hot', heat > 75);
      if (heat > 75 && !alarmed) { alarmed = true; Sound.play('alarm'); } if (heat < 60) alarmed = false;
    };
    const burn = () => {
      G.burnt++; Sound.play('burnt'); UI.shake(wrap, true);
      wrap.classList.add('burnt'); setTimeout(() => wrap.classList.remove('burnt'), 1600);
      UI.toast(`<span><b>${kindWord[1]}</b> Terlalu lama atau terlalu banyak salah.</span>`, 'bad');
      G.add('reading', 0, 1); streak = 0; G.breakCombo();
      heat = 35; drawHeat(); drawCombo();
    };
    const addHeat = (v) => { if (relaxed) return; heat = Math.max(0, heat + v); if (heat >= 100) burn(); drawHeat(); };
    const timer = setInterval(() => {
      if (relaxed || !started || busy || finished || gamePaused() || Date.now() < speaking) return;
      heat += rate * 0.2; if (heat >= 100) burn(); drawHeat();
    }, 200);
    G.signal.addEventListener('abort', () => clearInterval(timer));
    const drawCombo = () => { const c = $('#ck-combo', root); c.textContent = '×' + streak; c.classList.toggle('lit', streak >= 3); c.setAttribute('aria-label', 'Combo ' + streak); };
    const good = () => { streak++; best = Math.max(best, streak); G.hit(); drawCombo(); };
    const bad = () => { streak = 0; G.breakCombo(); drawCombo(); };
    if (dark) Music.setMood('dark'); else if (rush) Music.setMood('rush');

    const listen = (i, btn) => {
      speaking = Date.now() + 9000; // the meter waits while a ticket is read
      btn.classList.add('playing');
      Voice.say(steps[i].t, { gender: r.customer.g, onend: () => { speaking = 0; btn.classList.remove('playing'); } });
    };
    const blank = (s) => { const [b, , a] = splitVerb(s); return `${esc(b)}<b class="blank">_____</b>${esc(a)}`; };
    /* the rail: up to three tickets, at least one of them can be done now */
    const fillRail = () => {
      picking = -1;
      rail = rail.filter((i) => !done[i]);
      const left = steps.map((_, i) => i).filter((i) => !done[i]);
      if (!rail.some(ready)) { const first = left.find(ready); if (rail.length >= 3) rail.pop(); rail.push(first); }
      const others = shuffle(left.filter((i) => !rail.includes(i)));
      while (rail.length < Math.min(3, left.length)) rail.push(others.pop());
      rail = shuffle(rail);
      dock.innerHTML = `<div class="rail"><div class="rail-label">${dark ? 'LIGHTS OUT · listen, then cook the NEXT step' : 'ORDER RAIL · tap the NEXT step'}</div><div class="tickets">${rail.map((i, j) => {
        const hint = tries >= 2 && ready(i) ? ' hint' : '';
        if (dark) return `<div class="tk dark${hint} slide-in" data-i="${i}" style="--d:${j * 0.08}s">${hear ? `<button class="tk-say" data-listen="${i}" aria-label="Listen to ticket ${'ABC'[j]}">${Art.ui('speak')}</button><span class="tk-t">Ticket ${'ABC'[j]}</span>` : `<span class="tk-t">${blank(steps[i])}</span>`}<button class="tk-go" data-cook="${i}">Cook this ›</button></div>`;
        return `<button class="tk${hint} slide-in" data-i="${i}" data-cook="${i}" style="--d:${j * 0.08}s"><span class="tk-num">${j + 1}</span><span class="tk-t">${blank(steps[i])}</span></button>`;
      }).join('')}</div></div>`;
      $$('[data-listen]', dock).forEach((b) => b.onclick = () => listen(+b.dataset.listen, b));
      $$('[data-cook]', dock).forEach((b) => b.onclick = () => choose(+b.dataset.cook, b.closest('.tk')));
    };
    const start = () => {
      if (started) return;
      started = true; const c = $('#ck-ready', root); if (c) c.remove();
      if (dark) { Sound.play('lightsoff'); }
    };
    const choose = (i, el) => {
      if (busy || finished || picking >= 0) return;
      start();
      if (!ready(i)) {
        tries++; Sound.play('bad'); UI.nope(el); bad(); addHeat(18);
        const need = needsOf(steps, i).find((j) => !done[j]);
        UI.toast(`<span>Belum waktunya. Ada langkah yang harus dikerjakan lebih dulu${tries >= 2 && need != null ? ' (lihat tiket yang menyala)' : ''}.</span>`, 'bad');
        if (tries === 2) $$('.tk', dock).forEach((t) => { if (ready(+t.dataset.i)) t.classList.add('hint'); });
        return;
      }
      G.add('reading', tries === 0 ? 1 : 0, 1);
      if (tries) {
        const prev = order.length ? steps[order[order.length - 1]].t : '';
        const wrong = shuffle(steps.map((_, j) => j).filter((j) => j !== i && !done[j] && !ready(j))).slice(0, 2).map((j) => steps[j].t);
        const why = 'Urutan langkah harus logis: ' + (steps[i].orderWhy || 'pikirkan apa yang perlu disiapkan lebih dulu.');
        G.miss('Cook line · order', prev ? `What do you do next, after “${prev}”` : `Which step comes FIRST in “${r.goal}”?`, steps[i].t, why, { opts: wrong, why });
      }
      picking = i; Sound.play('whoosh');
      verbPick(i);
    };
    const verbPick = (i) => {
      const s = steps[i];
      const [, v] = splitVerb(s);
      const opts = shuffle([s.v].concat(s.opts));
      let wrong = 0;
      dock.innerHTML = `<div class="verb-pick pop-in"><div class="vp-k">Pick the action verb</div><div class="vp-q">${blank(s)}</div>
        <div class="vp-opts">${opts.map((o, k) => `<button class="vbtn" data-v="${esc(o)}"><small>${k + 1}</small>${esc(caseLike(o, v))}</button>`).join('')}</div><div class="vp-fb" aria-live="polite"></div></div>`;
      $$('.vbtn', dock).forEach((btn) => btn.onclick = () => {
        if (btn.disabled || busy) return;
        if (btn.dataset.v.toLowerCase() === s.v.toLowerCase()) {
          busy = true;
          G.add('vocab', wrong ? 0 : 1, 1);
          $$('.vbtn', dock).forEach((x) => x.disabled = true); btn.classList.add('right');
          const key = s.v.toLowerCase();
          Sound.play(VERB_SND[key] || 'pop'); good();
          addHeat(-24);
          done[i] = true; order.push(i); count++; tries = 0;
          const box = $('#ck-scene', root);
          Scene.act(box, r, s.v);
          $('.vp-fb', dock).innerHTML = `<div class="vp-ok">${UI.mark(2)} ${Rich.auto(s.t)}${s.id ? `<div class="tr">${esc(s.id)}</div>` : ''}</div>`;
          announce('Correct: ' + s.t);
          $('#ck-card', root).insertAdjacentHTML('beforeend', `<li>${Rich.auto(s.t)}${s.id ? `<div class="tr">${esc(s.id)}</div>` : ''}</li>`);
          $('#ck-card-n', root).textContent = count;
          setTimeout(() => { if (myG.signal.aborted) return; box.innerHTML = Scene.draw(r, done); Scene.act(box, r, s.v); box.firstElementChild.classList.add('fresh'); }, calm() ? 0 : 420);
          setTimeout(() => {
            if (myG.signal.aborted) return;
            busy = false;
            if (count >= n) { finish(); return; }
            $('#ck-n', root).textContent = count + 1;
            fillRail();
          }, 1150);
        } else {
          wrong++; btn.disabled = true; btn.classList.add('wrong'); Sound.play('bad'); bad(); addHeat(12); UI.nope(btn);
          const m = verbMeaning(btn.dataset.v);
          const why = (m ? `“${cap1(btn.dataset.v)}” artinya ${m}. ` : '') + s.why;
          $('.vp-fb', dock).innerHTML = UI.fb(0, why);
          G.miss('Cook line · action verb', s.t.replace(v, '_____'), v, why, { opts: s.opts.map((o) => caseLike(o, v)), why: s.why });
        }
      });
    };
    const finish = () => {
      finished = true; clearInterval(timer);
      Music.setMood('calm');
      $('#ck-scene', root).innerHTML = Scene.draw(r, done, { plated: true });
      dock.innerHTML = `<div class="order-up pop-in">ORDER UP!<small>${G.burnt ? `Burnt: ${G.burnt}` : 'Nothing burnt!'} · best combo ×${best}</small></div>`;
      $('.recipe-card', root).open = true;
      Sound.play('ding'); UI.confetti(36);
      if (!relaxed && G.burnt === 0) award('noburn');
      if (best >= 8) award('combo8');
      G.maxCombo = Math.max(G.maxCombo, best);
      stageEnd(dock, nextLabel(), next);
    };
    /* keys 1–3 pick a ticket or a verb */
    document.addEventListener('keydown', (e) => {
      const k = +e.key;
      if (!(k >= 1 && k <= 3) || gamePaused() || e.repeat) return;
      const list = picking >= 0 && !busy ? $$('.vbtn', dock) : $$('[data-cook]', dock);
      if (list[k - 1]) list[k - 1].click();
    }, { signal: G.signal });
    const goBtn = $('#ck-go', root);
    if (goBtn) goBtn.onclick = start;
    drawHeat(); fillRail();
  },
};
