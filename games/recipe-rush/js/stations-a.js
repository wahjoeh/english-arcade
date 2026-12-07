'use strict';
/* ============================================================
   STATIONS (1/2): Order in · Prep station · Cook line
   ============================================================ */
const STATION = {};

function learnCard(icon, title, html, tr) {
  return `<div class="learn ticket"><h3>${icon} ${esc(title)}</h3><p>${html}</p>${tr ? `<div class="tr">${esc(tr)}</div>` : ''}</div>`;
}
function stageEnd(root, label, next) {
  const b = document.createElement('div'); b.className = 'row-btns center stage-end';
  b.innerHTML = `<button class="btn primary big">${label}</button>`;
  root.appendChild(b); b.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  $('button', b).onclick = () => { b.remove(); next(); };
}
function nextLabel() {
  const nx = G.flow[G.i + 1];
  return nx ? `${STATIONS[nx].icon} ${STATIONS[nx].name} ›` : '📲 Post the tutorial ›';
}

/* ---------------- 1 · ORDER IN ---------------- */
STATION.order = {
  async run(root, next) {
    const r = G.r, c = r.customer;
    root.innerHTML = `<div class="counter pop-in">
      <div class="cust-wrap"><div class="cust bob" id="cust">${avatar(c.look, { mood: 'smile' })}</div><div class="cust-name">${esc(c.name)}<small>${esc(c.role)}</small></div></div>
      <div class="bubble"><div class="bubble-top"><button class="btn sm primary" id="od-play">🔊 Play order</button><button class="btn sm ghost" id="od-peek">👀 Show text</button></div>
        <div class="bubble-text hidden" id="od-text">“${Rich.html(c.order)}”<div class="tr">${esc(c.orderId)}</div></div>
        <div class="bubble-note small" id="od-note">🎧 Listen first! You get a <b>Sharp Ears</b> bonus if you answer without the text.</div></div>
    </div>` + learnCard('🎯', 'Goal = what the tutorial teaches', 'Every procedure text starts with a <b>goal</b> (aim): what you will make or do. It is usually the title: <i>How to Make…, How to Grow…, How to Use…</i>',
      'Procedure text dimulai dengan Goal (tujuan), biasanya berupa judul “How to …”.');
    Sound.play('bell');
    const showText = () => { $('#od-text', root).classList.remove('hidden'); $('#od-peek', root).classList.add('hidden'); };
    const play = () => { Voice.say(c.order, { gender: c.g, rate: Save.data.settings.relaxed ? 0.85 : 0.95 }); $('#cust', root).classList.add('talk'); setTimeout(() => { const el = $('#cust', root); if (el) el.classList.remove('talk'); }, 3500); };
    if (!Voice.ok) { showText(); $('#od-play', root).classList.add('hidden'); $('#od-note', root).innerHTML = '🔇 Voice is off — read the order instead. <span class="tr" style="display:inline">(Suara mati: baca teks pesanan.)</span>'; }
    else setTimeout(play, 700);
    $('#od-play', root).onclick = play;
    $('#od-peek', root).onclick = () => { G.peeked = true; showText(); };
    const setMood = (m) => { const el = $('#cust', root); if (el) el.innerHTML = avatar(c.look, { mood: m }); };

    const a1 = await ask(root, {
      kicker: '🎧 Listen · Order detail', q: c.q.q, tr: c.q.id, skill: 'listening', where: 'Order · listening',
      opts: c.q.opts.map((o) => ({ t: o.t, s: o.ok ? 2 : 0, why: o.why })),
    });
    if (Voice.ok) {
      if (a1.s === 2 && !G.peeked) { G.add('listening', 1, 1); UI.toast('🎧 Sharp ears! +1 bonus', 'gold'); award('ears'); }
      else G.add('listening', 0, 1);
    }
    setMood(a1.s === 2 ? 'happy' : 'frown');
    showText();
    const a2 = await ask(root, {
      kicker: '🎯 Goal · Name your tutorial', q: 'Which title shows the GOAL of your tutorial?', tr: 'Judul mana yang menunjukkan tujuan (goal) tutorialmu?',
      skill: 'reading', where: 'Order · goal',
      opts: r.goals.map((g) => ({ t: g.t, s: g.ok ? 2 : 0, why: g.why })),
    });
    setMood(a2.s === 2 ? 'happy' : 'smile');
    root.insertAdjacentHTML('beforeend', `<div class="goal-card pop-in"><span class="tag tag-g">Goal</span> <b>${esc(r.goal)}</b></div>`);
    stageEnd(root, nextLabel(), next);
  },
};

/* ---------------- 2 · PREP STATION ---------------- */
STATION.prep = {
  run(root, next) {
    const r = G.r;
    const real = r.items.map((it, k) => Object.assign({ k: 'i' + k }, it));
    const fake = r.decoys.map((it, k) => Object.assign({ k: 'd' + k, type: 'x' }, it));
    const all = shuffle(real.concat(fake));
    const hasTools = real.some((x) => x.type === 't');
    let placed = 0, mistakes = 0;
    root.innerHTML = learnCard('🧺', `${r.matLabel}${hasTools ? ' & ' + r.toolLabel : ''}`,
      `The second part of a procedure text lists the <b>${r.matLabel.toLowerCase()}</b>${hasTools ? ` and <b>${r.toolLabel.toLowerCase()}</b>` : ''}. Drag (or tap, then tap a tray) everything this tutorial needs. Leave the things that do not belong on the shelf!`,
      'Bagian kedua procedure text: daftar bahan (materials/ingredients) dan alat (tools). Seret atau ketuk benda lalu ketuk nampannya. Benda yang tidak dibutuhkan jangan diambil!')
      + `<div class="prep pop-in">
        <div class="shelf"><div class="shelf-h">🗄️ The messy shelf</div><div class="shelf-items">${all.map((it) => `<button class="item" data-k="${it.k}"><span class="it-ic">${it.icon}</span><span class="it-n">${esc(it.n)}</span></button>`).join('')}</div></div>
        <div class="trays">
          <div class="tray tray-m" data-drop="m"><div class="tray-h">🥣 ${esc(r.matLabel)}</div><div class="tray-in"></div></div>
          ${hasTools ? `<div class="tray tray-t" data-drop="t"><div class="tray-h">🔧 ${esc(r.toolLabel)}</div><div class="tray-in"></div></div>` : ''}
          <div class="bin">🗑️<small>not needed</small></div>
        </div>
        <div class="prep-st">Packed <b id="pp-n">0</b>/${real.length} · Oops <b id="pp-x">0</b></div>
      </div>`;
    const find = (k) => all.find((x) => x.k === k);
    const finish = async () => {
      $$('.item', root).forEach((b) => { b.disabled = true; if (!b.classList.contains('used')) b.classList.add('left'); });
      G.add('vocab', Math.max(0, real.length - mistakes), real.length);
      Sound.play('ding');
      root.insertAdjacentHTML('beforeend', `<div class="fb good pop-in"><span>✅</span><div>All packed! ${mistakes ? `(${mistakes} oops)` : 'Perfect prep — zero mistakes!'} Now check the measurements on the label.</div></div>`);
      for (const q of r.qty) {
        await ask(root, {
          kicker: '⚖️ Measure it', q: q.q || `Which is correct for the ${r.matLabel.toLowerCase()} list?`, tr: q.qId || 'Mana takaran yang benar untuk daftar bahan?',
          skill: 'vocab', where: 'Prep · measurement',
          opts: [{ t: q.t, s: 2, why: q.why }].concat(q.bad.map((b) => ({ t: b, s: 0, why: q.why }))),
        });
      }
      root.insertAdjacentHTML('beforeend', `<div class="list-card pop-in"><div><span class="tag tag-m">${esc(r.matLabel)}</span><ul>${real.filter((x) => x.type === 'm').map((x) => `<li>${x.icon} ${Rich.auto(x.full || x.n)}</li>`).join('')}</ul></div>
        ${hasTools ? `<div><span class="tag tag-m">${esc(r.toolLabel)}</span><ul>${real.filter((x) => x.type === 't').map((x) => `<li>${x.icon} ${Rich.auto(x.full || x.n)}</li>`).join('')}</ul></div>` : ''}</div>`);
      stageEnd(root, nextLabel(), next);
    };
    tapDrag(root, {
      itemSel: '.item', targetSel: '.tray',
      onDrop(el, tray) {
        const it = find(el.dataset.k); if (!it || el.classList.contains('used')) return;
        if (it.type === 'x') {
          mistakes++; Sound.play('bad'); G.breakCombo(); UI.shake(tray);
          el.classList.add('used', 'trash'); el.disabled = true;
          UI.toast(`❌ <b>${esc(it.n)}</b> — ${esc(it.why)}`, 'bad');
          G.miss('Prep station', `Is “${it.n}” needed for “${r.goal}”?`, 'No — leave it on the shelf.', it.why);
        } else if (it.type !== tray.dataset.drop) {
          mistakes++; Sound.play('bad'); G.breakCombo(); el.classList.add('shake'); setTimeout(() => el.classList.remove('shake'), 450);
          const why = it.type === 'm' ? `“${it.n}” adalah ${r.matLabel === 'Ingredients' ? 'bahan (ingredient)' : 'bahan/kebutuhan (material)'}, bukan alat.` : `“${it.n}” adalah alat (tool), bukan bahan.`;
          UI.toast('↩️ Wrong tray! ' + esc(why), 'bad');
          G.miss('Prep station', `Which tray does “${it.n}” go in?`, it.type === 'm' ? r.matLabel : r.toolLabel, why);
        } else {
          el.classList.add('used'); el.disabled = true; placed++;
          $('.tray-in', tray).insertAdjacentHTML('beforeend', `<span class="tray-it pop-in">${it.icon} ${esc(it.n)}</span>`);
          tray.classList.add('gulp'); setTimeout(() => tray.classList.remove('gulp'), 350);
          Sound.play('pop'); G.hit();
          $('#pp-n', root).textContent = placed;
          if (placed === real.length) finish();
        }
        $('#pp-x', root).textContent = mistakes;
      },
    });
  },
};

/* ---------------- 3 · COOK LINE ---------------- */
const VERB_FX = { chop: '🔪', cut: '✂️', slice: '🔪', peel: '🍌', stir: '🥄', mix: '🥄', pour: '🫗', fry: '🍳', boil: '♨️', heat: '🔥', add: '➕', put: '🫳', fill: '🧊',
  fold: '📄', glue: '🧴', draw: '✏️', tap: '👆', type: '⌨️', open: '📲', press: '👆', soak: '💧', plant: '🌱', wash: '🚿', rinse: '🚿', cover: '🩹', hold: '🚰',
  crack: '🥚', dip: '🍌', drain: '🧻', serve: '🍽️', check: '🔍', rate: '⭐', remove: '🫳', place: '🫳', push: '👉', drizzle: '🍯', compare: '⚖️', think: '💭', take: '✋' };
const VERB_SND = { chop: 'chop', cut: 'chop', slice: 'chop', peel: 'chop', stir: 'stir', mix: 'stir', pour: 'pour', fill: 'pour', drizzle: 'pour', fry: 'sizzle', heat: 'sizzle',
  boil: 'sizzle', crack: 'squish', dip: 'squish', tap: 'tap', type: 'tap', press: 'tap', open: 'tap', check: 'tap', rate: 'tap', glue: 'squish', hold: 'pour', rinse: 'pour', wash: 'pour' };
function artHtml(r) {
  const k = r.kind || 'cook';
  return `<div class="art art-${k}"><div class="art-base"></div><div class="food">${r.icon}</div><div class="steam"><i></i><i></i><i></i></div><div class="act-fx"></div><div class="smoke"></div></div>`;
}
function caseLike(word, model) { return /^[A-Z]/.test(model) ? cap1(word) : word.toLowerCase(); }

STATION.cook = {
  run(root, next) {
    const r = G.r, steps = r.steps, n = steps.length;
    const relaxed = Save.data.settings.relaxed, rush = r.twist === 'rush', dark = r.twist === 'blackout';
    const hear = Voice.ok;
    const rate = rush ? 4.2 : 2.6; // heat %/s
    let done = 0, heat = 0, busy = false, alarmed = false, finished = false;
    const tries = new Array(n).fill(0);
    const pool = steps.map((_, i) => i);
    let rail = [];
    const kindWord = r.kind === 'cook' ? ['🔥 Heat', 'BURNT!'] : ['💥 Chaos', 'RUINED!'];
    root.innerHTML = learnCard('🔥', 'Steps: the right order, the right verb',
      `The third part of a procedure text is the <b>steps</b>. Each step is an <b>imperative sentence</b> that starts with an <b>action verb</b>. Tap the ticket that comes <b>next</b>, then pick its verb. ${relaxed ? '' : `Be quick — the ${kindWord[0].slice(3).toLowerCase()} meter keeps rising!`}${dark ? ' <b>Blackout:</b> the tickets are dark — press 🔊 to hear them.' : ''}`,
      'Bagian ketiga: langkah-langkah (steps) berupa kalimat perintah yang diawali kata kerja. Ketuk tiket langkah berikutnya, lalu pilih kata kerjanya.')
      + `<div class="line pop-in ${dark ? 'dark' : ''} ${rush ? 'rush' : ''}">
        <div class="line-top"><div class="heat"><b class="heat-l">${kindWord[0]}</b><div class="heat-bar"><i id="ck-heat"></i></div></div>
          <div class="combo-badge" id="ck-combo">COMBO ×0</div><div class="step-count">Step <b id="ck-n">1</b>/${n}</div></div>
        <div class="rail"><div class="rail-label">${dark ? '🌑 LIGHTS OUT · listen with 🔊, then serve the NEXT step' : '🎫 ORDER RAIL · tap the NEXT step'}</div><div class="tickets" id="ck-rail"></div></div>
        <div class="cook-mid">${artHtml(r)}<div class="verb-pick" id="ck-vp"><div class="vp-wait">👆 Pick a ticket from the rail</div></div></div>
        <div class="recipe-card"><h4>📋 Recipe card</h4><ol id="ck-card"></ol></div>
      </div>`;
    const art = $('.art', root);
    const drawHeat = () => {
      const h = $('#ck-heat', root); if (!h) return;
      h.style.width = clamp(heat, 0, 100) + '%';
      h.parentElement.classList.toggle('hot', heat > 75);
      art.classList.toggle('hot', heat > 75);
      if (heat > 75 && !alarmed) { alarmed = true; Sound.play('alarm'); } if (heat < 60) alarmed = false;
    };
    const burn = () => {
      G.burnt++; Sound.play('burnt'); UI.shake(document.body, true);
      art.classList.add('burnt'); setTimeout(() => art.classList.remove('burnt'), 1600);
      UI.toast(`💨 <b>${kindWord[1]}</b> Too slow or too many mistakes! Burnt dishes: ${G.burnt}`, 'bad');
      G.add('reading', 0, 1); G.breakCombo();
      heat = 35; drawHeat();
    };
    const addHeat = (v) => { heat += v; if (relaxed) heat = Math.min(heat, 95); if (heat >= 100) burn(); drawHeat(); };
    const timer = setInterval(() => { if (!relaxed && !busy && !finished) { heat += rate * 0.2; if (heat >= 100) burn(); drawHeat(); } }, 200);
    G.timers.push(timer);
    if (dark) Music.setMood('dark'); else if (rush) Music.setMood('rush');

    const fillRail = () => {
      rail = rail.filter((i) => i >= done && pool.includes(i));
      if (!rail.includes(done) && done < n) rail.push(done);
      const others = shuffle(pool.filter((i) => i > done && !rail.includes(i)));
      while (rail.length < Math.min(3, n - done) && others.length) rail.push(others.pop());
      rail = shuffle(rail);
      $('#ck-rail', root).innerHTML = rail.map((i, j) => {
        const s = steps[i], [b, , a] = splitVerb(s);
        const hint = tries[done] >= 2 && i === done ? ' hint' : '';
        if (dark) return `<div class="tk dark${hear ? '' : ' torch'}${hint} slide-in" data-i="${i}" style="--d:${j * 0.08}s"><button class="say tk-say" data-say="${esc(s.t)}" data-g="${r.customer.g}" title="Listen">🔊</button><span class="tk-t">${hear ? `Ticket ${'ABC'[j]}` : esc(s.t)}</span><span class="tk-go">Serve ›</span></div>`;
        return `<div class="tk${hint} slide-in" data-i="${i}" style="--d:${j * 0.08}s"><span class="tk-pin"></span><span class="tk-t">${esc(b)}<b class="blank">_____</b>${esc(a)}</span></div>`;
      }).join('');
      $$('.tk', root).forEach((t) => t.onclick = (e) => { if (e.target.closest('[data-say]')) return; choose(+t.dataset.i, t); });
    };
    const choose = (i, el) => {
      if (busy || finished) return;
      if (i !== done) {
        tries[done]++; Sound.play('bad'); el.classList.add('shake'); setTimeout(() => el.classList.remove('shake'), 450);
        G.breakCombo(); addHeat(18);
        UI.toast('⏳ Not yet! Another step must happen first. <span class="tr" style="display:inline">Pikirkan: apa yang harus dilakukan lebih dulu?</span>', 'bad');
        if (tries[done] === 2) { const right = $(`.tk[data-i="${done}"]`, root); if (right) right.classList.add('hint'); }
        return;
      }
      G.add('reading', tries[done] === 0 ? 1 : 0, 1);
      if (tries[done]) G.miss('Cook line · order', `Which step comes after “${done ? steps[done - 1].t : 'the start'}”?`, steps[done].t, 'Urutan langkah harus logis: ' + (steps[done].orderWhy || 'pikirkan apa yang perlu disiapkan lebih dulu.'));
      busy = true; el.classList.add('picked'); Sound.play('whoosh');
      verbPick(steps[i]);
    };
    const verbPick = (s) => {
      const [b, v, a] = splitVerb(s);
      const opts = shuffle([s.v].concat(s.opts));
      let wrong = 0;
      const vp = $('#ck-vp', root);
      vp.innerHTML = `<div class="vp-k">🔪 Pick the action verb</div><div class="vp-q">${esc(b)}<b class="blank">_____</b>${esc(a)}</div>
        <div class="vp-opts">${opts.map((o) => `<button class="vbtn" data-v="${esc(o)}">${esc(caseLike(o, v))}</button>`).join('')}</div><div class="vp-fb"></div>`;
      $$('.vbtn', vp).forEach((btn) => btn.onclick = () => {
        if (btn.disabled) return;
        if (btn.dataset.v.toLowerCase() === s.v.toLowerCase()) {
          G.add('vocab', wrong ? 0 : 1, 1);
          $$('.vbtn', vp).forEach((x) => x.disabled = true); btn.classList.add('right');
          const key = s.v.toLowerCase();
          Sound.play(VERB_SND[key] || 'pop'); G.hit();
          $('.act-fx', art).textContent = VERB_FX[key] || '✨';
          art.classList.remove('act'); void art.offsetWidth; art.classList.add('act');
          addHeat(-24);
          $('#ck-card', root).insertAdjacentHTML('beforeend', `<li class="pop-in">${Rich.auto(s.t)}${s.id ? `<div class="tr">${esc(s.id)}</div>` : ''}</li>`);
          pool.splice(pool.indexOf(done), 1);
          done++;
          setTimeout(() => {
            busy = false;
            if (done >= n) return finish();
            $('#ck-n', root).textContent = done + 1;
            vp.innerHTML = '<div class="vp-wait">👆 Next ticket!</div>';
            fillRail();
          }, 650);
        } else {
          wrong++; btn.disabled = true; btn.classList.add('wrong'); Sound.play('bad'); G.breakCombo(); addHeat(12);
          $('.vp-fb', vp).innerHTML = UI.fb(0, `“${btn.dataset.v}” is not right here. ${s.why}`);
          G.miss('Cook line · action verb', s.t.replace(v, '_____'), s.v, s.why);
        }
      });
    };
    const finish = () => {
      finished = true; clearInterval(timer);
      Music.setMood('calm');
      art.classList.add('plated'); $('.act-fx', art).textContent = '🍽️';
      $('#ck-rail', root).innerHTML = '<div class="rail-done">✅ All tickets served!</div>';
      $('#ck-vp', root).innerHTML = `<div class="order-up pop-in">ORDER UP! 🛎️<small>${G.burnt ? `Burnt: ${G.burnt}` : 'Nothing burnt!'} · best combo ×${G.maxCombo}</small></div>`;
      Sound.play('ding');
      if (!relaxed && G.burnt === 0) award('noburn');
      if (G.maxCombo >= 8) award('combo8');
      stageEnd(root, nextLabel(), next);
    };
    drawHeat(); fillRail();
    if (dark) { Sound.play('lightsoff'); UI.toast('🌑 Blackout! The lights are out — listen to each ticket.', ''); }
  },
};
