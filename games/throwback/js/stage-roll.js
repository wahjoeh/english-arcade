'use strict';
/* ============================================================
   STAGE · CAMERA ROLL — (imaginative twist: spot the fake photos)
   → put the photos in chronological order (tap or drag),
     with a second chance when some are wrong
   → pick the missing time connectors
   ============================================================ */
STAGE.roll = {
  async run(root, next) {
    const g = G, m = g.m;
    root.innerHTML = `<div class="learn card"><h3>${icon('roll')} Camera Roll</h3>
      <p>The glitch mixed up your photos. A recount tells events in <b>time order</b>, so use the <b>time connectors</b> in the captions (<i>First, Then, The next day, Finally…</i>) as clues.</p>
      <div class="tr">Glitch mengacak foto-fotomu. Recount menceritakan peristiwa sesuai urutan waktu, jadi gunakan time connector di caption sebagai petunjuk.</div></div>`;
    if (m.decoys && m.decoys.length) await spotFakes(root, m, g);
    await orderPhotos(root, m, g);
    await connectorQuiz(root, m);
    await UI.next(root);
    next();
  },
};

/* imaginative twist: find the photos that cannot happen in this story world */
function spotFakes(root, m, g) {
  return new Promise((resolve) => {
    const cards = shuffle([...m.events.map((e) => ({ e, fake: false })), ...m.decoys.map((e) => ({ e, fake: true }))]);
    const box = document.createElement('div'); box.className = 'card pop-in fakes';
    box.innerHTML = `<div class="ask-k"><span>${icon('swirl')} Twist · Spot the fakes</span><span class="fk-n">0/${m.decoys.length}</span></div>
      <div class="ask-q">This is an imaginative recount, but it must still make sense in its own world. <b>${m.decoys.length} photos</b> are AI fakes that do not fit the story. Tap them!</div>
      <div class="tr">Ini recount imajinatif, tetapi tetap harus masuk akal di dunianya sendiri. Ketuk ${m.decoys.length} foto palsu yang tidak cocok dengan cerita.</div>
      <div class="pol-grid">${cards.map((c, i) => `<button class="pol-btn no-vw" data-i="${i}">${polaroid(c.e, m, i, { stamp: false })}</button>`).join('')}</div><div class="ask-fb" aria-live="polite"></div>`;
    root.appendChild(box); reveal(box);
    let found = 0, wrong = 0;
    const fb = $('.ask-fb', box);
    $$('.pol-btn', box).forEach((b) => b.onclick = () => {
      const c = cards[+b.dataset.i];
      if (b.disabled || found === m.decoys.length) return;
      if (c.fake) {
        b.disabled = true; b.classList.add('fake'); found++;
        $('.fk-n', box).textContent = `${found}/${m.decoys.length}`;
        Sound.play('delete'); g.combo(true);
        fb.innerHTML = UI.fb(2, 'Fake found! ' + c.e.why);
        if (found === m.decoys.length) {
          const got = Math.max(0, m.decoys.length - wrong * 0.5);
          g.add('reading', got, m.decoys.length);
          $$('.pol-btn', box).forEach((x) => { x.disabled = true; });
          fb.innerHTML += `<div class="row-btns"><button class="btn primary nx">Clean the roll ${icon('next')}</button></div>`;
          $('.nx', fb).onclick = () => { $('.nx', fb).remove(); box.classList.add('answered'); resolve(); };
        }
      } else {
        wrong++; b.disabled = true; b.classList.add('real'); Sound.play('bad'); buzz(60); UI.shake(b); g.combo(false);
        fb.innerHTML = UI.fb(0, 'This photo fits the story: a cat could really do that. Foto ini masuk akal untuk seekor kucing. Cari sesuatu yang TIDAK bisa dilakukan kucing.');
        g.miss('Camera Roll · fakes', 'Spot the photo that does not fit the imaginative recount', m.decoys.map((d) => Rich.plain(d.t)).join(' / '), 'Imaginative recount tetap harus logis di dunia ceritanya.');
      }
      reveal(fb);
    });
  });
}

/* the longest run of photos that is already in the right relative order */
function inOrder(a) {
  const best = a.map((_, i) => [i]);
  let top = [];
  a.forEach((v, i) => {
    for (let j = 0; j < i; j++) if (a[j] < v && best[j].length + 1 > best[i].length) best[i] = [...best[j], i];
    if (best[i].length > top.length) top = best[i];
  });
  return new Set(top);
}

/* the ordering puzzle: tap a photo to drop it in the next slot, or drag it onto a slot */
function orderPhotos(root, m, g) {
  return new Promise((resolve) => {
    const n = m.events.length;
    const order = shuffleNew(m.events.map((_, i) => i));
    const slots = new Array(n).fill(null);
    const box = document.createElement('div'); box.className = 'card pop-in roll';
    box.innerHTML = `<div class="ask-k"><span>${icon('roll')} Rebuild the photo dump</span></div>
      <div class="ask-q">Tap the photos in the order they happened. <small class="only-mouse">(You can also drag them onto the timeline.)</small></div>
      <div class="tr">Ketuk foto sesuai urutan kejadian. Ketuk slot di timeline untuk mengembalikan foto.</div>
      <div class="tl">${slots.map((_, i) => `<button class="tl-slot" data-s="${i}"></button>`).join('')}</div>
      <div class="pol-grid">${order.map((ei, k) => `<button class="pol-btn" data-e="${ei}">${polaroid(m.events[ei], m, k, { stamp: !!m.events[ei].stamp })}<span class="pol-badge"></span></button>`).join('')}</div>
      <div class="row-btns rl-row"><button class="btn primary" id="rl-chk" disabled>${icon('check')} Check the order</button></div><div class="ask-fb" aria-live="polite"></div>`;
    root.appendChild(box); reveal(box);
    let locked = false, tries = 0, score = 0;
    const short = (i) => m.events[i].c.replace(/,$/, '');
    const render = () => {
      $$('.tl-slot', box).forEach((s, i) => {
        const ei = slots[i];
        s.classList.toggle('full', ei != null);
        s.setAttribute('aria-label', ei != null ? `Slot ${i + 1}: ${short(ei)}. Tap to take it out` : `Slot ${i + 1}: empty`);
        s.innerHTML = (ei != null ? Art.img(m.events[ei].art) : '') + `<span class="tl-n">${i + 1}</span>`;
      });
      $$('.pol-btn', box).forEach((b) => {
        const k = slots.indexOf(+b.dataset.e);
        b.classList.toggle('used', k >= 0); b.setAttribute('aria-pressed', k >= 0);
        $('.pol-badge', b).textContent = k >= 0 ? k + 1 : '';
      });
      $('#rl-chk', box).disabled = slots.some((x) => x == null);
    };
    const clearMarks = () => $$('.tl-slot', box).forEach((s) => s.classList.remove('ok', 'no'));
    const place = (ei, at) => {
      if (locked) return;
      clearMarks();
      const cur = slots.indexOf(ei);
      if (cur >= 0) slots[cur] = null;
      if (at == null || slots[at] != null) at = slots.indexOf(null);
      if (at < 0) return;
      slots[at] = ei; Sound.play('shutter'); render();
      if (slots.every((x) => x != null)) reveal($('.rl-row', box));
    };
    $$('.tl-slot', box).forEach((s) => s.onclick = () => { if (locked) return; const i = +s.dataset.s; if (slots[i] != null) { slots[i] = null; clearMarks(); Sound.play('swipe'); render(); } });
    $$('.pol-btn', box).forEach((b) => {
      const ei = +b.dataset.e;
      let sx = 0, sy = 0, ghost = null, dragging = false, pid = null, skip = false;
      b.addEventListener('dragstart', (e) => e.preventDefault());
      b.addEventListener('pointerdown', (e) => { if (locked) return; sx = e.clientX; sy = e.clientY; dragging = false; pid = e.pointerId; });
      b.addEventListener('pointermove', (e) => {
        if (pid !== e.pointerId || locked) return;
        if (!dragging && Math.hypot(e.clientX - sx, e.clientY - sy) > 12 && e.pointerType === 'mouse') {
          dragging = true; ghost = document.createElement('div'); ghost.className = 'drag-ghost'; ghost.innerHTML = Art.img(m.events[ei].art);
          document.body.appendChild(ghost); try { b.setPointerCapture(e.pointerId); } catch (er) { /* ignore */ }
        }
        if (dragging && ghost) { ghost.style.left = e.clientX + 'px'; ghost.style.top = e.clientY + 'px'; }
      });
      const end = (e, drop) => {
        if (pid !== e.pointerId) return; pid = null;
        if (ghost) ghost.remove(); ghost = null;
        if (dragging && drop) {
          const el = document.elementFromPoint(e.clientX, e.clientY);
          const slot = el && el.closest('.tl-slot');
          if (slot && box.contains(slot)) place(ei, +slot.dataset.s);
          skip = true; setTimeout(() => { skip = false; }, 50);
        }
        dragging = false;
      };
      b.addEventListener('pointerup', (e) => end(e, true));
      b.addEventListener('pointercancel', (e) => end(e, false));
      b.onclick = (e) => {
        if (skip || locked || e.target.closest('.vw')) return; // an underlined word opens its meaning instead
        const cur = slots.indexOf(ei);
        if (cur >= 0) { slots[cur] = null; clearMarks(); Sound.play('swipe'); render(); } else place(ei, null);
      };
    });
    $('#rl-chk', box).onclick = () => {
      if (locked) return;
      tries++;
      const good = inOrder(slots), all = slots.every((x, i) => x === i), fb = $('.ask-fb', box);
      const right = all ? n : Math.min(good.size, n - 1);
      score = Math.max(score, right / n * 4 * (tries === 1 ? 1 : 0.7));
      $$('.tl-slot', box).forEach((s, i) => s.classList.add(slots[i] === i ? 'ok' : 'no'));
      Sound.play(all ? 'good' : right >= n / 2 ? 'ok' : 'bad');
      g.combo(all);
      if (!all) {
        buzz(60); UI.shake($('.tl', box));
        g.miss('Camera Roll · order', 'Put the photos in chronological order', m.events.map((e, i) => short(i)).join(' → '), 'Ikuti time connector dan jamnya.', 'o:' + m.id);
        if (tries === 1) {
          const bad = slots.filter((x, i) => !good.has(i)), keep = slots.findIndex((x, i) => x !== i); // the right beginning stays
          fb.innerHTML = UI.fb(1, `${right}/${n} foto sudah berurutan. ${keep ? `Awalnya benar sampai foto ${keep}.` : 'Foto pertamanya belum tepat.'} Baca lagi connector ini: ${bad.map((x) => `“${short(x)}”`).join(', ')}. Coba susun sekali lagi!`)
            + `<div class="row-btns"><button class="btn primary rl-fix">${icon('replay')} Fix the order</button></div>`;
          $('#rl-chk', box).classList.add('hidden');
          $('.rl-fix', fb).onclick = () => { slots.fill(null, keep); fb.innerHTML = ''; clearMarks(); $('#rl-chk', box).classList.remove('hidden'); render(); reveal($('.tl', box), 'start'); };
          reveal(fb);
          return;
        }
      }
      locked = true;
      const got = Math.round(score * 10) / 10;
      g.add('reading', got, 4);
      if (all) { UI.floatXP(got, null, null); UI.hearts(window.innerWidth / 2, window.innerHeight / 2); }
      $('.rl-row', box).remove(); $('.pol-grid', box).classList.add('shut');
      fb.innerHTML = UI.fb(all ? 2 : 1, all ? 'Perfect order! Time connector menunjukkan urutannya.' : 'Here is the real order. Perhatikan time connector di awal tiap kalimat:')
        + `<ol class="story-list">${m.events.map((e) => `<li>${Art.img(e.art, photoAlt(e))}<div><span class="pol-stamp in">${esc(e.time)}</span> ${hiText(e.t)}<div class="tr">${esc(e.tr)}</div></div></li>`).join('')}</ol>`
        + `<div class="lx-legend">${hlLegend(['conn', 'past'])}</div>`
        + `<div class="row-btns"><button class="btn primary nx">Next ${icon('next')}</button></div>`;
      $('.nx', box).onclick = () => { box.classList.add('answered'); $('.nx', box).remove(); resolve(); };
      reveal(fb, 'start');
    };
    render();
  });
}

/* one "missing connector" question for event i (null when its opening is a clock time or a date) */
function connectorQ(m, i) {
  const e = m.events[i], role = CONNECTORS[e.c]; if (!role) return null;
  const rest = Rich.plain(e.t).slice(e.c.length).trim(), n = m.events.length;
  // "Then," could still close a recount, so the last event is tested against opening connectors only
  const wrongRoles = { start: ['middle', 'end'], middle: ['start', 'end'], end: ['start', 'start'] }[role];
  const pool = (r) => Object.keys(CONNECTORS).filter((c) => CONNECTORS[c] === r);
  const d1 = pick(pool(wrongRoles[0])), d2 = pick(pool(wrongRoles[1]).filter((c) => c !== d1));
  const pos = i === 0 ? 'the FIRST event' : i === n - 1 ? 'the LAST event' : `event ${i + 1} of ${n}`;
  const posId = i === 0 ? 'peristiwa pertama' : i === n - 1 ? 'peristiwa terakhir' : `peristiwa ke-${i + 1} dari ${n}`;
  return {
    kicker: `${icon('clock')} Connector glitch`, skill: 'vocab', where: 'Camera Roll · connectors', ref: `c:${m.id}:${i}`,
    q: `The AI erased a connector in ${pos}: “____ ${rest}” Which one fits?`,
    tr: 'Pilih time connector yang tepat untuk posisi peristiwa ini.',
    opts: [
      { t: e.c, s: 2, why: `“${e.c}” ${ROLE_ID[role]}.` },
      { t: d1, s: 0, why: `“${d1}” ${ROLE_ID[CONNECTORS[d1]]}, padahal ini ${posId}.` },
      { t: d2, s: 0, why: `“${d2}” ${ROLE_ID[CONNECTORS[d2]]}, padahal ini ${posId}.` },
    ],
  };
}
/* "which event came right after …?" (for memories told with dates and clock times) */
function sequenceQ(m, i) {
  const n = m.events.length, s = (k) => Rich.plain(m.events[k].t).slice(m.events[k].c.length).trim().replace(/^./, (c) => c.toUpperCase());
  const others = shuffle(m.events.map((_, k) => k).filter((k) => k !== i && k !== i + 1)).slice(0, 2);
  return {
    kicker: `${icon('clock')} What happened next?`, skill: 'reading', where: 'Camera Roll · order', ref: `o:${m.id}`,
    q: `Which event came right AFTER this one? “${Rich.plain(m.events[i].t)}”`, tr: 'Peristiwa mana yang terjadi tepat SESUDAH kalimat ini?',
    opts: [i + 1, ...others].filter((k) => k < n).map((k) => ({ t: s(k), s: k === i + 1 ? 2 : 0, why: k === i + 1 ? `Benar: “${m.events[k].c.replace(/,$/, '')}” (${m.events[k].time}).` : `Ini peristiwa ke-${k + 1} (“${m.events[k].c.replace(/,$/, '')}”), bukan yang tepat sesudahnya.` })),
  };
}

/* the AI erased some connectors: pick the right one */
async function connectorQuiz(root, m) {
  const qs = shuffle(m.events.map((_, i) => i).filter((i) => CONNECTORS[m.events[i].c])).slice(0, 2).sort((a, b) => a - b).map((i) => connectorQ(m, i));
  while (qs.length < 2) qs.push(sequenceQ(m, qs.length ? rand(m.events.length - 2) + 1 : 0));
  for (const q of qs) await ask(root, q);
}
