'use strict';
/* ============================================================
   STATIONS (2/2): Connector combo · Fix the recipe · Film it
   ============================================================ */

/* ---------------- 4 · CONNECTOR COMBO ---------------- */
STATION.combo = {
  run(root, next) {
    const r = G.r, steps = r.steps, n = steps.length, last = n - 1;
    const decoys = shuffle(Object.keys(CONN_DECOYS)).slice(0, 2);
    const conns = ['First', 'Then', 'Next', 'After that', 'Finally'].concat(decoys);
    const advSteps = steps.map((s, i) => (s.adv ? i : -1)).filter((i) => i > -1);
    const advChips = shuffle(advSteps.map((i) => steps[i].adv).concat((r.advDecoys || []).map((d) => d.w)));
    root.innerHTML = learnCard('🔗', 'Snap the steps together',
      'Good tutorials use <b>sequence connectors</b> (<span class="hc">First</span>, <span class="hc">Then</span>, <span class="hc">Next</span>, <span class="hc">After that</span>, <span class="hc">Finally</span>) and <b>adverbs</b> that tell <i>how</i> or <i>how long</i> (<span class="ha">gently</span>, <span class="ha">for five minutes</span>, <span class="ha">until golden</span>). Tap a chip, then tap one or more slots (the chip stays selected). You can use a connector more than once.',
      'Pasang connector urutan di awal setiap langkah dan adverb (cara/waktu) di tempat kosong. Ketuk chip, lalu ketuk slot.')
      + `<div class="combo pop-in">
        <div class="palette"><div class="pal-h">🔗 Connectors</div>${conns.map((c) => `<button class="chip-c chip conn" data-t="c" data-v="${esc(c)}">${esc(c)}</button>`).join('')}</div>
        ${advChips.length ? `<div class="palette"><div class="pal-h">🌀 Adverbs</div>${advChips.map((c) => `<button class="chip-c chip adv" data-t="a" data-v="${esc(c)}">${esc(c)}</button>`).join('')}</div>` : ''}
        <ol class="snap-list">${steps.map((s, i) => {
          let body = esc(lowerFirstWord(s.t));
          if (s.adv) { const at = s.t.indexOf(s.adv); const t2 = lowerFirstWord(s.t); body = esc(t2.slice(0, at)) + `<button class="slot slot-a" data-t="a" data-i="${i}">?</button>` + esc(t2.slice(at + s.adv.length)); }
          return `<li class="snap"><button class="slot slot-c" data-t="c" data-i="${i}">?</button>, ${body}</li>`;
        }).join('')}</ol>
        <div class="row-btns center"><button class="btn primary big" id="cb-check" disabled>🔗 Lock the combo</button></div>
      </div>`;
    const slots = $$('.slot', root);
    const refresh = () => { $('#cb-check', root).disabled = slots.some((s) => !s.dataset.v); };
    tapDrag(root, {
      itemSel: '.chip-c', targetSel: '.slot', keep: true,
      onDrop(chip, slot) {
        if (slot.classList.contains('locked')) return;
        if (chip.dataset.t !== slot.dataset.t) {
          Sound.play('bad'); slot.classList.add('shake'); setTimeout(() => slot.classList.remove('shake'), 450);
          UI.toast(chip.dataset.t === 'a' ? '🌀 That is an adverb — put it in an adverb slot (inside the sentence).' : '🔗 That is a connector — it goes at the start of a step.', 'bad');
          return;
        }
        slot.dataset.v = chip.dataset.v; slot.textContent = chip.dataset.v; slot.classList.add('filled', 'pop-in');
        setTimeout(() => slot.classList.remove('pop-in'), 300);
        Sound.play('pop'); refresh();
      },
    });
    // tapping a filled slot with nothing selected clears it
    slots.forEach((s) => s.addEventListener('dblclick', () => { if (s.classList.contains('locked')) return; delete s.dataset.v; s.textContent = '?'; s.classList.remove('filled'); refresh(); }));
    $('#cb-check', root).onclick = async () => {
      $('#cb-check', root).disabled = true;
      $$('.chip-c', root).forEach((c) => c.disabled = true);
      G.conns = [];
      let chain = 0;
      for (const sl of slots) {
        sl.classList.add('locked');
        const i = +sl.dataset.i, v = sl.dataset.v, s = steps[i];
        let ok, why, right;
        if (sl.dataset.t === 'c') {
          why = connWhy(v, i, last); ok = !why;
          right = i === 0 ? 'First' : i === last ? 'Finally' : 'Then / Next / After that';
          G.conns[i] = ok ? v : defaultConn(i, n);
        } else {
          ok = v === s.adv; right = s.adv;
          const d = (r.advDecoys || []).find((x) => x.w === v);
          why = ok ? '' : d ? d.why : `“${v}” cocok untuk langkah lain. Di sini: “${s.adv}” — ${s.advWhy || ''}`;
        }
        G.add('grammar', ok ? 1 : 0, 1);
        if (ok) { chain++; G.hit(); sl.classList.add('good'); Sound.play('combo', chain); }
        else {
          chain = 0; G.breakCombo(); sl.classList.add('bad'); Sound.play('bad');
          sl.insertAdjacentHTML('afterend', `<span class="slot-fix">→ ${esc(right)}</span>`);
          sl.closest('li').insertAdjacentHTML('beforeend', `<div class="slot-why">❌ ${esc(why)}</div>`);
          G.miss('Connector combo', `Step ${i + 1}: “${s.t}”`, right, why);
        }
        await wait(260);
      }
      if (chain >= slots.length) { UI.banner('PERFECT', `COMBO ×${slots.length}!`, 'Every connector and adverb in place', '#9b5de5'); UI.confetti(50); }
      root.insertAdjacentHTML('beforeend', `<div class="list-card pop-in"><span class="tag tag-s">Steps</span><ol>${steps.map((s, i) => `<li>${highlightSteps(withConn(G.conns[i], s.t))}</li>`).join('')}</ol></div>`);
      stageEnd(root, nextLabel(), next);
    };
  },
};

/* ---------------- 5 · FIX THE RECIPE ---------------- */
const ERR_TYPES = { safety: '⛑️ Unsafe / wrong advice', verb: '🔤 Not imperative', order: '🔢 Wrong order', conn: '🔗 Wrong connector', missing: '🧺 Missing material', qty: '⚖️ Wrong measurement' };
STATION.fix = {
  run(root, next) {
    const r = G.r, F = r.fix;
    const lines = F.lines.map((l, k) => Object.assign({ k, cur: l.t, state: '' }, l));
    const total = lines.filter((l) => l.e).length;
    let found = 0, wrongTaps = 0, perfect = true, open = null;
    root.innerHTML = learnCard('🩹', 'A viewer needs help!',
      'Viewers send their own versions of recipes — full of mistakes. Tap every line that has an error, then choose the best fix. Look for: verbs that are not imperative, steps in the wrong order, wrong connectors, wrong measurements and materials that are missing from the list.',
      'Ketuk baris yang salah, lalu pilih perbaikannya. Cari: kalimat bukan imperative, urutan salah, connector salah, takaran salah, bahan yang tidak ada di daftar.')
      + `<div class="viewer pop-in"><div class="vw-head"><div class="vw-av">${F.icon || '😅'}</div><div><b>${esc(F.by)}</b><small>${esc(F.note)}</small><div class="tr">${esc(F.noteId || '')}</div></div></div>
        <div class="fx-lines" id="fx-lines"></div>
        <div class="fx-bar"><span>Errors fixed <b id="fx-n">0</b>/${total}</span><span>Wrong taps <b id="fx-w">0</b></span><button class="btn sm ghost" id="fx-give">🏳️ I can’t find more</button></div></div>`;
    const render = () => {
      $('#fx-lines', root).innerHTML = lines.map((l, idx) => `<div class="fx-line ${l.state}" data-idx="${idx}"><span class="fx-no">${l.head ? '' : '•'}</span><span class="fx-t">${l.head ? `<b>${esc(l.cur)}</b>` : esc(l.cur)}</span>${l.badge ? `<span class="fx-badge">${l.badge}</span>` : ''}</div>`
        + (open === idx ? panel(l) : '')).join('');
      $$('.fx-line', root).forEach((el) => el.onclick = () => tap(+el.dataset.idx, el));
      $$('.fx-opt', root).forEach((b) => b.onclick = () => choose(+b.dataset.idx, b.dataset.o === '1', b));
    };
    const panel = (l) => {
      const idx = lines.indexOf(l);
      const opts = shuffle([{ t: l.e.fix, ok: 1 }].concat(l.e.opts.map((t) => ({ t, ok: 0 }))));
      return `<div class="fx-panel pop-in"><div class="fx-pq">🛠️ Choose the best fix:</div>${opts.map((o) => `<button class="fx-opt" data-idx="${idx}" data-o="${o.ok}">${esc(o.t)}</button>`).join('')}</div>`;
    };
    const tap = (idx, el) => {
      const l = lines[idx];
      if (l.state === 'fixed' || l.state === 'helped' || open != null) return;
      if (!l.e) {
        wrongTaps++; perfect = false; Sound.play('bad'); el.classList.add('shake'); setTimeout(() => el.classList.remove('shake'), 450);
        G.add('reading', 0, 0.5); G.breakCombo();
        UI.toast('👍 That line is already correct. <span class="tr" style="display:inline">Baris ini sudah benar.</span>', 'bad');
        $('#fx-w', root).textContent = wrongTaps;
        return;
      }
      Sound.play('pop'); open = idx; G.add('reading', 1, 1); render();
    };
    const choose = (idx, ok, btn) => {
      const l = lines[idx];
      open = null; found++;
      G.add('grammar', ok ? 1 : 0, 1);
      l.cur = l.e.to || l.e.fix; l.state = ok ? 'fixed' : 'helped'; l.badge = ERR_TYPES[l.e.type] || '';
      if (ok) { Sound.play('good'); G.hit(); }
      else { perfect = false; Sound.play('bad'); G.breakCombo(); G.miss('Fix the recipe', `“${l.t}”`, l.e.fix, 'Kamu memilih “' + btn.textContent + '” — ' + l.e.why); }
      if (l.e.type === 'order' && l.e.swap != null) {
        const j = lines.findIndex((x) => x.k === l.e.swap);
        if (j > -1) { if (l.e.otherTo) lines[j].cur = l.e.otherTo; const tmp = lines[idx]; lines[idx] = lines[j]; lines[j] = tmp; }
      }
      render();
      const el = $(`.fx-line[data-idx="${lines.indexOf(l)}"]`, root);
      if (el) el.insertAdjacentHTML('afterend', `<div class="fx-why pop-in">${ok ? '✅' : '❌'} ${esc(l.e.why)}</div>`);
      $('#fx-n', root).textContent = found;
      if (found >= total) end();
    };
    const end = () => {
      $('#fx-give', root).disabled = true;
      if (perfect && found === total) { award('fixer'); UI.banner('RECIPE DOCTOR', 'All errors fixed!', 'No wrong taps — chef’s kiss', '#3ddc97'); }
      Sound.play('ding');
      stageEnd(root, nextLabel(), next);
    };
    $('#fx-give', root).onclick = () => {
      if (open != null) return;
      lines.filter((l) => l.e && !l.state).forEach((l) => {
        G.add('reading', 0, 1); G.add('grammar', 0, 1); found++;
        l.cur = l.e.to || l.e.fix; l.state = 'helped'; l.badge = ERR_TYPES[l.e.type] || '';
        G.miss('Fix the recipe (missed)', `“${l.t}”`, l.e.fix, l.e.why);
      });
      perfect = false; render(); $('#fx-n', root).textContent = found;
      root.insertAdjacentHTML('beforeend', `<div class="fb part pop-in"><span>🟡</span><div>The missed errors are shown in orange. Read the “why” in the report at the end.</div></div>`);
      end();
    };
    render();
  },
};

/* ---------------- 6 · FILM IT (free writing) ---------------- */
STATION.film = {
  run(root, next) {
    const r = G.r, F = r.film;
    let last = null, sawModel = false, posted = false, keyT = 0;
    root.innerHTML = learnCard('🎬', 'Write your caption',
      `Your video needs a caption: <b>${esc(F.q)}</b> Type <b>2–3 steps</b>. Start each step with a connector and an imperative verb, add a quantity or an adverb, and end with a full stop.`,
      F.qId)
      + `<div class="film pop-in">
        <div class="phone"><div class="ph-notch"></div><div class="ph-screen"><div class="rec">● REC</div><div class="ph-food">${r.icon}</div><div class="ph-cap" id="fm-live">Your caption appears here…</div><div class="ph-side"><span>❤️</span><span>💬</span><span>↗️</span></div></div></div>
        <div class="film-desk">
          <div class="starters"><small>Tap to add:</small> ${['First,', 'Then,', 'Next,', 'After that,', 'Finally,'].concat(F.starters || []).map((s) => `<button class="chip st">${esc(s)}</button>`).join('')}</div>
          <textarea id="fm-ta" rows="4" maxlength="400" spellcheck="true" placeholder="First, … Then, … Finally, …"></textarea>
          <div class="wb-tools"><span class="legend"><span class="hv">verb</span> <span class="hc">connector</span> <span class="hq">quantity</span> <span class="ha">adverb</span> <span class="hx">problem</span></span><button class="btn sm ghost" id="fm-model">💡 Show a model (−25%)</button></div>
          <div class="model hidden" id="fm-m"><b>Model:</b> ${highlightSteps(F.model)}</div>
          <ul class="checks" id="fm-checks"></ul>
          <div class="row-btns"><button class="btn primary" id="fm-chk">✔ Check caption</button><button class="btn good hidden" id="fm-post">🚀 Use this caption</button><button class="btn ghost" id="fm-skip">Skip (0 pts)</button></div>
        </div></div>`;
    const ta = $('#fm-ta', root);
    const live = () => { $('#fm-live', root).innerHTML = ta.value.trim() ? highlightSteps(ta.value) : 'Your caption appears here…'; };
    ta.addEventListener('input', () => { live(); $('#fm-post', root).classList.add('hidden'); if (Date.now() - keyT > 60) { Sound.play('key'); keyT = Date.now(); } });
    $$('.st', root).forEach((b) => b.onclick = () => { const v = ta.value.replace(/\s+$/, ''); ta.value = (v ? v + ' ' : '') + b.textContent + ' '; ta.focus(); live(); });
    $('#fm-model', root).onclick = () => { $('#fm-m', root).classList.toggle('hidden'); sawModel = true; };
    $('#fm-chk', root).onclick = () => {
      const t = ta.value.trim();
      if (t.split(/\s+/).length < 4) { ta.classList.add('shake'); setTimeout(() => ta.classList.remove('shake'), 500); return; }
      last = checkCaption(t, r);
      $('#fm-checks', root).innerHTML = last.checks.map((c) => `<li class="${c.ok ? 'ok' : 'no'}">${c.ok ? '✅' : '⚠️'} ${esc(c.label)}${c.ok ? '' : `<small>${esc(c.tip)}</small>`}</li>`).join('')
        + `<li class="pv">🔍 ${last.html}</li>`;
      const good = last.passed === last.total;
      Sound.play(good ? 'good' : 'ok');
      const p = $('#fm-post', root); p.classList.remove('hidden');
      p.textContent = good ? '🚀 Use this caption' : `Use it anyway (${last.passed}/${last.total}) ›`;
    };
    const finish = () => { posted = true; $$('button, textarea', root).forEach((b) => b.disabled = true); stageEnd(root, '📲 Post the tutorial ›', next); };
    $('#fm-post', root).onclick = () => {
      if (posted || !last) return;
      const pts = Math.round((last.passed / last.total) * 6 * (sawModel ? 0.75 : 1) * 10) / 10;
      G.add('writing', pts, 6);
      G.caption = ta.value.trim();
      if (last.passed === last.total) { award('caption'); Sound.play('snap'); }
      else G.miss('Film it · caption', F.q, F.model, 'Caption-mu belum memenuhi: ' + last.checks.filter((c) => !c.ok).map((c) => c.label).join('; '));
      UI.floatXP(pts, null, null, 'pts');
      finish();
    };
    $('#fm-skip', root).onclick = () => { if (posted) return; G.add('writing', 0, 6); G.miss('Film it · caption', F.q, F.model, 'Kamu melewati tugas menulis.'); finish(); };
  },
};
