'use strict';
/* ============================================================
   STATIONS (2/2): Connector combo · Fix the recipe · Film it
   ============================================================ */

/* ---------------- 4 · CONNECTOR COMBO ---------------- */
STATION.combo = {
  run(root, next) {
    const r = G.r, steps = r.steps, n = steps.length, last = n - 1, myG = G;
    const decoys = shuffle(Object.keys(CONN_DECOYS)).slice(0, 2);
    const conns = shuffle(['First', 'Then', 'Next', 'After that', 'Finally'].concat(decoys));
    const advSteps = steps.map((s, i) => (s.adv ? i : -1)).filter((i) => i > -1);
    const advChips = shuffle(advSteps.map((i) => steps[i].adv).concat((r.advDecoys || []).map((d) => d.w)));
    const chips = (list, t) => list.map((c) => `<button class="chip-c chip ${t === 'c' ? 'conn' : 'adv'}" data-t="${t}" data-v="${esc(c)}">${esc(c)}</button>`).join('');
    root.innerHTML = coach('combo', 'Snap the steps together',
      'Good tutorials use <b>sequence connectors</b> (<span class="hc">First</span>, <span class="hc">Then</span>, <span class="hc">Next</span>, <span class="hc">After that</span>, <span class="hc">Finally</span>) and <b>adverbs</b> that tell <i>how</i> or <i>how long</i> (<span class="ha">gently</span>, <span class="ha">for five minutes</span>, <span class="ha">until golden</span>). You can use a connector more than once.',
      'Pasang connector urutan di awal setiap langkah dan adverb (cara/waktu) di tempat kosong.')
      + `<div class="combo pop-in">
        <ol class="snap-list">${steps.map((s, i) => {
          const t = lowerFirstWord(s.t);
          let body = esc(t);
          if (s.adv) { const at = s.t.indexOf(s.adv); body = esc(t.slice(0, at)) + `<button class="slot slot-a" data-t="a" data-i="${i}" aria-label="Adverb for step ${i + 1}">adverb</button>` + esc(t.slice(at + s.adv.length)); }
          return `<li class="snap"><button class="slot slot-c" data-t="c" data-i="${i}" aria-label="Connector for step ${i + 1}">?</button>, ${body}</li>`;
        }).join('')}</ol>
        <div class="palette" role="group" aria-label="Chips">
          <div class="pal-h" id="cb-h"></div>
          <div class="pal-row" data-row="c">${chips(conns, 'c')}</div>
          <div class="pal-row hidden" data-row="a">${chips(advChips, 'a')}</div>
          <button class="btn primary big hidden" id="cb-check">Lock the combo</button>
        </div>
      </div>`;
    const slots = $$('.slot', root);
    let active = null, locked = false;
    const empty = () => slots.find((s) => !s.dataset.v);
    const setActive = (slot, scroll = true) => {
      active = slot;
      slots.forEach((s) => s.classList.toggle('active', s === slot));
      const t = slot ? slot.dataset.t : 'c';
      $$('.pal-row', root).forEach((row) => row.classList.toggle('hidden', !slot || row.dataset.row !== t));
      const filled = !empty();
      $('#cb-h', root).textContent = slot ? `Step ${+slot.dataset.i + 1}: pilih ${t === 'c' ? 'connector' : 'adverb (cara / waktu)'}` : 'Semua terisi. Ketuk kotak untuk mengganti, atau kunci jawabanmu.';
      $('#cb-check', root).classList.toggle('hidden', !filled);
      if (slot && scroll) {
        const pal = $('.palette', root).getBoundingClientRect(), box = slot.getBoundingClientRect();
        const hud = $('#hud').getBoundingClientRect().bottom;
        if (box.bottom > pal.top - 8 || box.top < hud + 4) window.scrollBy({ top: box.top - Math.max(hud + 40, pal.top * 0.55), behavior: calm() ? 'auto' : 'smooth' });
      }
    };
    const fill = (slot, chip) => {
      if (locked || G !== myG) return;
      if (chip.dataset.t !== slot.dataset.t) {
        Sound.play('bad'); UI.nope(slot);
        UI.toast(chip.dataset.t === 'a' ? '<span>Itu adverb: taruh di kotak adverb (di dalam kalimat).</span>' : '<span>Itu connector: letaknya di awal langkah.</span>', 'bad');
        return;
      }
      slot.dataset.v = chip.dataset.v; slot.textContent = chip.dataset.v; slot.classList.add('filled', 'pop-in');
      setTimeout(() => slot.classList.remove('pop-in'), 300);
      Sound.play('pop');
      const i = slots.indexOf(slot);
      setActive(slots.slice(i + 1).find((s) => !s.dataset.v) || empty() || null);
    };
    tapDrag(root, {
      itemSel: '.chip-c', targetSel: '.slot', signal: G.signal,
      onTap(chip) { if (active) fill(active, chip); },
      onDrop(chip, slot) { fill(slot, chip); },
    });
    slots.forEach((s) => s.onclick = () => { if (!locked) { Sound.play('tick'); setActive(s, false); } });
    document.addEventListener('keydown', (e) => {
      const k = +e.key;
      if (!(k >= 1 && k <= 9) || !active || gamePaused()) return;
      const row = $(`.pal-row[data-row="${active.dataset.t}"]`, root);
      const chip = row && row.children[k - 1];
      if (chip) fill(active, chip);
    }, { signal: G.signal });
    $('#cb-check', root).onclick = async () => {
      if (locked) return;
      locked = true; active = null;
      $('.palette', root).remove();
      slots.forEach((s) => { s.classList.remove('active'); s.disabled = true; });
      G.conns = [];
      let chain = 0;
      for (const sl of slots) {
        const i = +sl.dataset.i, v = sl.dataset.v, s = steps[i];
        let score, why, right;
        if (sl.dataset.t === 'c') {
          score = connScore(v, i, last); why = connWhy(v, i, last);
          right = i === 0 ? 'First' : i === last ? 'Finally' : 'Then / Next / After that';
          G.conns[i] = score === 2 ? v : defaultConn(i, n);
        } else {
          const okAdv = v === s.adv || (s.advOk || []).includes(v);
          score = okAdv ? 2 : 0; right = s.adv;
          const d = (r.advDecoys || []).find((x) => x.w === v);
          why = okAdv ? '' : d ? d.why : `“${v}” cocok untuk langkah lain. Di sini: “${s.adv}” — ${s.advWhy || ''}`;
          sl.dataset.fixed = okAdv ? v : s.adv;
        }
        G.add('grammar', score / 2, 1);
        sl.scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' });
        if (score === 2) { chain++; G.hit(); sl.classList.add('good'); sl.insertAdjacentHTML('beforeend', ' ' + Art.ui('check')); Sound.play('combo', chain); }
        else {
          chain = 0; G.breakCombo(); sl.classList.add(score ? 'half' : 'bad'); Sound.play(score ? 'ok' : 'bad');
          sl.insertAdjacentHTML('afterend', `<span class="slot-fix">→ ${esc(right)}</span>`);
          sl.closest('li').insertAdjacentHTML('beforeend', `<div class="slot-why ${score ? 'half' : ''}">${esc(why)}</div>`);
          const isConn = sl.dataset.t === 'c';
          const q = isConn ? `Step ${i + 1} of ${n} in “${r.goal}”: _____, ${lowerFirstWord(s.t)}` : s.t.replace(s.adv, '_____');
          const a = isConn ? defaultConn(i, n) : s.adv;
          const opts = isConn ? (i === 0 ? ['Finally', 'Then', decoys[0]] : i === last ? ['First', decoys[0], decoys[1]] : ['First', 'Finally', decoys[0]])
            : shuffle((r.advDecoys || []).map((x) => x.w)).slice(0, 2);
          G.miss('Connector combo', q, a, why, { opts, why: isConn ? (i === 0 ? 'Langkah pertama dibuka dengan First.' : i === last ? 'Langkah terakhir paling tepat diberi Finally.' : 'Langkah tengah memakai Then / Next / After that.') : s.advWhy });
        }
        await wait(calm() ? 30 : 240);
        if (G !== myG || myG.signal.aborted) return;
      }
      if (chain >= slots.length) { UI.banner('PERFECT', `COMBO ×${slots.length}!`, 'Every connector and adverb in place', '#7b3fd0'); UI.confetti(50); }
      root.insertAdjacentHTML('beforeend', `<div class="list-card pop-in"><div><span class="tag tag-s">Steps</span><ol>${steps.map((s, i) => `<li>${highlightSteps(withConn(G.conns[i], s.t))}</li>`).join('')}</ol></div></div>`);
      stageEnd(root, nextLabel(), next);
    };
    setActive(slots[0], false);
  },
};

/* ---------------- 5 · FIX THE RECIPE ---------------- */
const ERR_TYPES = { safety: 'Unsafe advice', verb: 'Not imperative', order: 'Wrong order', conn: 'Wrong connector', missing: 'Missing material', qty: 'Wrong measurement' };
STATION.fix = {
  run(root, next) {
    const r = G.r, F = r.fix, myG = G;
    const lines = F.lines.map((l, k) => Object.assign({ k, cur: l.t, state: '' }, l));
    const total = lines.filter((l) => l.e).length;
    let found = 0, wrongTaps = 0, perfect = true, open = null, over = false;
    root.innerHTML = coach('fix', 'A viewer needs help!',
      'Viewers send their own versions of recipes, full of mistakes. Tap every line that has an error, then choose the best fix. Look for: verbs that are not imperative, steps in the wrong order, wrong connectors, wrong measurements and materials that are missing from the list.',
      'Ketuk baris yang salah, lalu pilih perbaikannya. Cari: kalimat bukan imperative, urutan salah, connector salah, takaran salah, bahan yang tidak ada di daftar.')
      + `<div class="viewer pop-in"><div class="vw-head">${Art.face(F.by, 'vw-av')}<div><b>${esc(F.by)}</b><small>${esc(F.note)}</small><div class="tr">${esc(F.noteId || '')}</div></div></div>
        <div class="fx-bar"><span>Errors fixed <b id="fx-n">0</b>/${total}</span><span>Wrong taps <b id="fx-w">0</b></span></div>
        <div class="fx-lines" id="fx-lines"></div>
        <div class="row-btns center"><button class="btn sm ghost" id="fx-give">I can’t find more</button></div></div>`;
    const panel = (l, idx) => {
      if (!l.order) l.order = shuffle([{ t: l.e.fix, ok: 1 }].concat(l.e.opts.map((t) => ({ t, ok: 0 }))));
      return `<div class="fx-panel pop-in"><div class="fx-pq">Choose the best fix:</div>${l.order.map((o) => `<button class="fx-opt" data-idx="${idx}" data-o="${o.ok}">${esc(o.t)}</button>`).join('')}</div>`;
    };
    const render = () => {
      $('#fx-lines', root).innerHTML = lines.map((l, idx) => `<button class="fx-line ${l.state} ${l.head ? 'head' : ''} ${open === idx ? 'open' : ''}" data-idx="${idx}"><span class="fx-no" aria-hidden="true">${l.state === 'fixed' ? Art.ui('check') : l.state === 'helped' ? Art.ui('bulb') : l.head ? '' : '•'}</span><span class="fx-t">${l.head ? `<b>${esc(l.cur)}</b>` : esc(l.cur)}</span>${l.badge ? `<span class="fx-badge">${l.badge}</span>` : ''}</button>`
        + (open === idx ? panel(l, idx) : '') + (l.note ? `<div class="fx-why">${esc(l.note)}</div>` : '')).join('');
      $$('.fx-line', root).forEach((el) => el.onclick = () => tap(+el.dataset.idx, el));
      $$('.fx-opt', root).forEach((b) => b.onclick = () => choose(+b.dataset.idx, b.dataset.o === '1', b));
    };
    const tap = (idx, el) => {
      const l = lines[idx];
      if (over || G !== myG || l.state === 'fixed' || l.state === 'helped' || open === idx) return;
      if (open != null) { UI.nope($('.fx-panel', root)); scrollToShow($('.fx-panel', root)); return; }
      if (!l.e) {
        wrongTaps++; perfect = false; Sound.play('bad'); UI.nope(el);
        G.add('reading', 0, 0.5); G.breakCombo();
        UI.toast('<span>Baris itu sudah benar. Cari baris lain.</span>', 'bad');
        $('#fx-w', root).textContent = wrongTaps;
        return;
      }
      Sound.play('pop'); open = idx; G.add('reading', 1, 1); render();
      scrollToShow($('.fx-panel', root));
      const first = $('.fx-opt', root); if (first) first.focus({ preventScroll: true });
    };
    const miss = (l, label, why) => G.miss(label, `Fix this line: “${l.t}”`, l.e.fix, why, { opts: l.e.opts, why: l.e.why });
    const settle = (l, idx, ok) => {
      l.cur = l.e.to || l.e.fix; l.state = ok ? 'fixed' : 'helped'; l.badge = ERR_TYPES[l.e.type] || '';
      l.note = l.e.why;
      if (l.e.type === 'order' && l.e.swap != null) {
        const j = lines.findIndex((x) => x.k === l.e.swap);
        if (j > -1) { if (l.e.otherTo) lines[j].cur = l.e.otherTo; const tmp = lines[idx]; lines[idx] = lines[j]; lines[j] = tmp; }
      }
    };
    const choose = (idx, ok, btn) => {
      const l = lines[idx];
      if (open !== idx) return;
      open = null; found++;
      G.add('grammar', ok ? 1 : 0, 1);
      if (ok) { Sound.play('good'); G.hit(); }
      else { perfect = false; Sound.play('bad'); G.breakCombo(); miss(l, 'Fix the recipe', 'Kamu memilih “' + btn.textContent + '” — ' + l.e.why); }
      settle(l, idx, ok);
      render();
      announce((ok ? 'Benar. ' : 'Belum tepat. ') + l.note);
      $('#fx-n', root).textContent = found;
      if (found >= total) end();
      else scrollToShow($(`.fx-line[data-idx="${lines.indexOf(l)}"]`, root));
    };
    const end = () => {
      over = true;
      $('#fx-give', root).parentElement.remove();
      if (perfect) { award('fixer'); UI.banner('RECIPE DOCTOR', 'All errors fixed!', 'No wrong taps: chef’s kiss', '#0d7a46'); }
      Sound.play('ding');
      stageEnd(root, nextLabel(), next);
    };
    $('#fx-give', root).onclick = () => {
      if (over) return;
      if (open != null) { UI.nope($('.fx-panel', root)); return; }
      lines.filter((l) => l.e && !l.state).forEach((l) => {
        G.add('reading', 0, 1); G.add('grammar', 0, 1); found++;
        miss(l, 'Fix the recipe (missed)', l.e.why);
        settle(l, lines.indexOf(l), false);
      });
      perfect = false; render(); $('#fx-n', root).textContent = found;
      root.insertAdjacentHTML('beforeend', `<div class="fb part pop-in">${UI.mark(1)}<div>Kesalahan yang terlewat ditandai oranye. Baca alasannya.</div></div>`);
      end();
    };
    render();
  },
};

/* ---------------- 6 · FILM IT (free writing) ---------------- */
STATION.film = {
  run(root, next) {
    const r = G.r, F = r.film, myG = G;
    let last = null, sawModel = false, posted = false, keyT = 0;
    const starters = ['First,', 'Then,', 'Next,', 'After that,', 'Finally,'].concat(F.starters || []);
    root.innerHTML = coach('film', 'Write your caption',
      `Your video needs a caption: <b>${esc(F.q)}</b> Type <b>2–3 steps</b>. Start each step with a connector and an imperative verb, add a quantity or an adverb, and end with a full stop.`,
      F.qId)
      + `<div class="film pop-in">
        <div class="phone" aria-hidden="true"><div class="ph-notch"></div><div class="ph-screen"><div class="rec">● REC</div><div class="ph-food">${Art.dish(r.id)}</div><div class="ph-cap" id="fm-live">Your caption appears here…</div></div></div>
        <div class="film-desk">
          <label class="fm-q" for="fm-ta">${esc(F.q)}<span class="tr">${esc(F.qId)}</span></label>
          <div class="starters" role="group" aria-label="Tap to add a word">${starters.map((s) => `<button class="chip st">${esc(s)}</button>`).join('')}</div>
          <textarea id="fm-ta" rows="4" maxlength="400" spellcheck="false" autocapitalize="sentences" placeholder="First, … Then, … Finally, …"></textarea>
          <div class="row-btns fm-btns"><button class="btn primary" id="fm-chk">Check caption</button><button class="btn good hidden" id="fm-post">Use this caption</button></div>
          <div class="fm-prev hidden" id="fm-prev"></div>
          <ul class="checks" id="fm-checks" aria-live="polite"></ul>
          <div class="legend"><span class="hv">verb</span> <span class="hc">connector</span> <span class="hq">quantity</span> <span class="ha">adverb</span> <span class="hx">problem</span></div>
          <div class="row-btns"><button class="btn sm ghost" id="fm-model">${Art.ui('bulb')} Show a model (−25%)</button><button class="btn sm ghost" id="fm-skip">Skip (0 pts)</button></div>
          <div class="model hidden" id="fm-m"><b>Model:</b> ${highlightSteps(F.model)}</div>
        </div></div>`;
    const ta = $('#fm-ta', root);
    const live = () => {
      const v = ta.value.trim();
      $('#fm-live', root).innerHTML = v ? highlightSteps(ta.value) : 'Your caption appears here…';
      const p = $('#fm-prev', root); p.classList.toggle('hidden', !v); p.innerHTML = v ? highlightSteps(ta.value) : '';
    };
    const edited = () => { live(); $('#fm-post', root).classList.add('hidden'); last = null; };
    ta.addEventListener('input', () => { edited(); if (Date.now() - keyT > 60) { Sound.play('key'); keyT = Date.now(); } });
    /* keep the box above the on-screen keyboard */
    const lift = () => { if (document.activeElement === ta && document.body.classList.contains('typing')) window.scrollTo({ top: window.scrollY + $('.fm-q', root).getBoundingClientRect().top - 6, behavior: calm() ? 'auto' : 'smooth' }); };
    ta.addEventListener('focus', () => {
      if (!window.matchMedia('(pointer: coarse)').matches) return;
      document.body.classList.add('typing');
      setTimeout(lift, 320);
    });
    /* the keyboard finishes opening after the focus: line the box up again */
    if (window.visualViewport) window.visualViewport.addEventListener('resize', () => setTimeout(lift, 60), { signal: G.signal });
    ta.addEventListener('blur', () => setTimeout(() => { if (document.activeElement !== ta) document.body.classList.remove('typing'); }, 200));
    myG.signal.addEventListener('abort', () => document.body.classList.remove('typing'));
    $$('.st', root).forEach((b) => {
      b.addEventListener('pointerdown', (e) => { if (document.activeElement === ta) e.preventDefault(); });
      b.onclick = () => { const v = ta.value.replace(/\s+$/, ''); ta.value = (v ? v + ' ' : '') + b.textContent + ' '; edited(); };
    });
    $('#fm-model', root).onclick = () => { $('#fm-m', root).classList.toggle('hidden'); sawModel = true; scrollToShow($('#fm-m', root)); };
    $('#fm-chk', root).onclick = () => {
      const t = ta.value.trim();
      if (t.split(/\s+/).length < 4) { UI.nope(ta); UI.toast('<span>Tulis dulu minimal satu kalimat lengkap (4 kata atau lebih).</span>', 'bad'); return; }
      last = checkCaption(t, r);
      $('#fm-checks', root).innerHTML = last.checks.map((c) => `<li class="${c.ok ? 'ok' : 'no'}">${UI.mark(c.ok ? 2 : 0)}<span>${esc(c.label)}${c.ok ? '' : `<small>${esc(c.tip)}</small>`}</span></li>`).join('');
      $('#fm-prev', root).classList.remove('hidden'); $('#fm-prev', root).innerHTML = last.html;
      const good = last.passed === last.total;
      Sound.play(good ? 'good' : 'ok');
      const p = $('#fm-post', root); p.classList.remove('hidden');
      p.textContent = good ? 'Use this caption ›' : `Use it anyway (${last.passed}/${last.total}) ›`;
      ta.blur();
      scrollToShow($('#fm-checks', root));
    };
    const finish = () => {
      posted = true; ta.blur();
      $$('.film-desk button, .film-desk textarea', root).forEach((b) => b.disabled = true);
      stageEnd(root, `${Art.st('post')} Post the tutorial ›`, next);
    };
    /* a caption that failed the checks becomes a practice question */
    const practise = () => {
      const s = splitSentences(F.model)[0];
      const m = /^([A-Za-z ]+?), (\w+)(.*)$/.exec(s);
      if (!m) return;
      const [, c, v, rest] = m;
      Practice.add({ k: 'Writing', q: 'Which step is written like a procedure text?', a: s, opts: [`${c}, ${ingForm(v)}${rest}`, `${c}, you must to ${v}${rest}`, `${c}, ${sForm(v)}${rest}`],
        why: 'Langkah diawali connector + kata kerja perintah bentuk dasar (V1), diakhiri titik.' });
    };
    $('#fm-post', root).onclick = () => {
      if (posted || !last || G !== myG) return;
      const pts = Math.round((last.passed / last.total) * 6 * (sawModel ? 0.75 : 1) * 10) / 10;
      G.add('writing', pts, 6);
      G.caption = ta.value.trim();
      if (last.passed === last.total) { award('caption'); Sound.play('snap'); }
      else { G.miss('Film it · caption', F.q, F.model, 'Caption-mu belum memenuhi: ' + last.checks.filter((c) => !c.ok).map((c) => c.label).join('; ')); practise(); }
      UI.floatXP(pts, null, null, 'pts');
      finish();
    };
    $('#fm-skip', root).onclick = () => { if (posted || G !== myG) return; G.add('writing', 0, 6); G.miss('Film it · caption', F.q, F.model, 'Kamu melewati tugas menulis.'); finish(); };
  },
};
