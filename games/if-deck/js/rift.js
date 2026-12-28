'use strict';
/* ============================================================
   COIN RIFT: mini-challenges between timelines that earn coins
   fix · verb · link · comma · reality · echo · write · word
   Each mini resolves with a score 0..1 after "Next". The same
   minis are used by the Repair Bay (practice.js).
   ============================================================ */
const RIFT_PLAN = {
  A: () => shuffle(['verb', 'reality', 'word', pick(['fix', 'fix', 'link', 'comma'])]),
  B: () => shuffle(['echo', pick(['fix', 'link', 'comma']), 'reality']).concat(['write']),
  E: () => shuffle(['fix', 'verb', 'link', 'reality', 'echo', 'word', 'write']).slice(0, 2),
};

/* ---------- items are named "kind:world:index", so runs and mistakes can be saved ---------- */
function itemByRef(ref) {
  const [kind, wid, key] = String(ref).split(':'), w = worldById(wid);
  if (!w || !MINI[kind]) return null;
  if (kind === 'word') { const v = (w.vocab || {})[key]; return v ? { ref, kind, key, v } : null; }
  if (kind === 'link' || kind === 'comma') { const p = w.pairs[+key]; return p ? { ref, kind, p } : null; }
  const x = (w[kind] || [])[+key];
  return x ? Object.assign({ ref, kind, _w: w }, x) : null;
}
function refsOf(kind, worlds) {
  return worlds.flatMap((w) => (kind === 'word' ? Object.keys(w.vocab || {}) : kind === 'link' || kind === 'comma' ? w.pairs.map((p, i) => i) : (w[kind] || []).map((x, i) => i)).map((k) => `${kind}:${w.id}:${k}`));
}
/* choose an unused item of a kind from the run's worlds */
function riftItem(kind) {
  let all = refsOf(kind, R.pools.src);
  if (!all.length) all = refsOf(kind, playableWorlds());
  const fresh = all.filter((r) => !R.used.has(r)), ref = pick(fresh.length ? fresh : all);
  if (!ref) return null;
  R.used.add(ref);
  return ref;
}

async function openRift(which, resumed) {
  const run = R;
  Music.setMood('menu');
  if (!resumed || !R.rift) {
    R.rift = { plan: (RIFT_PLAN[which] || RIFT_PLAN.E)(), i: 0, ref: null, streak: 0, marks: [] };
    saveRun();
    UI.banner('Coin Rift', 'Earn coins for the Shop', `${R.rift.plan.length} challenges`, '#7a3fd0', 'rift');
  }
  const F = R.rift, plan = F.plan;
  renderSide(); renderPerks();
  $('#stage').innerHTML = `<div class="rift"><div class="panel-head">${ic('rift')}<h2>COIN RIFT</h2></div>
    <p class="id-note">Jawab benar = $3, ditambah $1 kalau benar beruntun.</p>
    <div class="rift-dots">${plan.map((k, i) => `<span class="rd ${F.marks[i] || ''}">${ic(MINIS[k].icon)}<small>${esc(MINIS[k].name)}</small></span>`).join('')}</div>
    <div class="rift-body" id="rift-body"></div></div>`;
  const alive = () => R === run && !R.over && R.rift === F && !!$('#rift-body');
  while (F.i < plan.length) {
    const k = plan[F.i], dots = $$('.rd');
    dots.forEach((d, j) => d.classList.toggle('now', j === F.i));
    let item = F.ref && itemByRef(F.ref);
    if (!item) { F.ref = riftItem(k); item = F.ref && itemByRef(F.ref); saveRun(); }
    if (!item) { F.i++; F.ref = null; continue; }
    const s = await runMini($('#rift-body'), item, (sc) => {
      // paid as soon as the answer is checked, so closing the page on the feedback loses nothing
      if (!alive()) return '';
      R.add(MINIS[k].skill, sc, 1);
      if (k === 'echo' && sc >= 1) { R.stats.echo++; if (R.stats.echo >= 3) award('ears'); }
      let coins = 0;
      if (sc >= 1) { F.streak++; coins = 3 + (F.streak >= 2 ? 1 : 0); } else { F.streak = 0; coins = sc >= 0.5 ? 1 : 0; Mist.add(item.ref); }
      F.marks[F.i] = sc >= 1 ? 'ok' : sc > 0 ? 'part' : 'no'; dots[F.i].classList.add(F.marks[F.i]);
      R.coins += coins; F.i++; F.ref = null; saveRun();
      if (coins) { setCounter('sd-coins', R.coins); setTimeout(() => Sound.play('coin'), 260); if (R.coins >= 20) award('rich'); }
      return coins ? `<div class="earn">${ic('coin', 'inl')} +$${coins}${F.streak >= 2 ? ` <small>streak ×${F.streak}</small>` : ''}</div>` : '';
    });
    if (!alive()) return;
    void s;
  }
  $$('.rd').forEach((d) => d.classList.remove('now'));
  $('#rift-body').innerHTML = `<div class="rift-end pop-in">${ic('coin', 'zone-ic')}<h3>Rift closed</h3><p>You have <b class="gold">$${R.coins}</b> to spend.</p><button class="btn gold big" id="rf-go">Enter the Shop ›</button></div>`;
  UI.guard(300);
  $('#rf-go').onclick = () => { if (alive()) nextStage(); };
}

/* one mini in a box. onScore(score) runs once when the answer is checked and may return extra html. */
function runMini(body, item, onScore) {
  body.innerHTML = '';
  const box = document.createElement('div'); box.className = 'mini card-panel pop-in mini-' + item.kind; body.appendChild(box);
  box._score = onScore;
  UI.guard(250);
  if (body.getBoundingClientRect().top < 0) window.scrollTo(0, 0);
  return MINI[item.kind](box, item);
}
const logMiss = (...a) => { if (R && !R.over) R.miss(...a); };
/* shared footer: feedback + Next button; resolves the promise */
function miniFinish(box, s, html, resolve) {
  const extra = box._score ? box._score(s) || '' : '';
  const f = document.createElement('div'); f.className = 'mini-fb';
  f.innerHTML = UI.fb(s, html) + `<div class="row-btns">${extra}<button class="btn play nx">Next ›</button></div>`;
  box.appendChild(f);
  Sound.play(s >= 1 ? 'good' : s > 0 ? 'ok' : 'bad');
  if (s < 1) UI.shake(box); else if (!reduceMotion()) UI.bump(box, 'glow');
  UI.guard(250);
  const nx = $('.nx', f); nx.focus({ preventScroll: true });
  f.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'nearest' });
  nx.onclick = () => { Voice.stop(); resolve(s); };
}
const miniHead = (k, instr, tr) => `<div class="mini-k">${ic(MINIS[k].icon, 'inl')} ${esc(MINIS[k].name)}</div><div class="mini-q">${esc(instr)}</div>${tr ? `<div class="mini-id">${esc(tr)}</div>` : ''}`;
/* the meaning the sentence must have, so only one repair is right (the type number is only shown in the first worlds) */
const CLUE = { 0: 'fakta atau kebiasaan yang selalu terjadi', 1: 'kemungkinan nyata di masa depan', 2: 'khayalan tentang sekarang', 3: 'masa lalu yang tidak terjadi', m32: 'masa lalu → akibat sekarang', m23: 'sifat sekarang → akibat di masa lalu', mix: 'campuran waktu' };
const clueHTML = (it) => `<div class="clue">${ic('target', 'inl')} <span>Makna: <b>${CLUE[it.t]}</b>${it._w && it._w.tier <= 2 ? ` (Type ${it.t})` : ''}</span></div>`;
function optsHTML(list) { return `<div class="mini-opts">${list.map((o, i) => `<button class="opt" data-i="${i}"><span class="opt-l">${'ABCDE'[i]}</span><span>${o.html || esc(Rich.plain(o.t))}</span></button>`).join('')}</div>`; }
/* wire the options: marks right / wrong, then calls done(option) once */
function chooseOne(box, list, done) {
  $$('.opt', box).forEach((b) => b.onclick = () => {
    if (box.dataset.done) return; box.dataset.done = 1;
    const o = list[+b.dataset.i];
    $$('.opt', box).forEach((x) => { x.disabled = true; if (list[+x.dataset.i].ok) { x.classList.add('right'); $('.opt-l', x).innerHTML = ic('check'); } });
    if (!o.ok) { b.classList.add('wrong'); $('.opt-l', b).innerHTML = ic('cross'); }
    done(o);
  });
}
/* number keys 1–5 choose an option */
document.addEventListener('keydown', (e) => {
  if (!/^[1-5]$/.test(e.key) || UI.modalOpen() || /^(input|textarea)$/i.test(e.target.tagName || '')) return;
  const mini = $('.screen.active .mini'); if (!mini) return;
  const o = $$('.opt:not(:disabled)', mini)[+e.key - 1]; if (o) o.click();
});
/* keep a text box and its button visible when the phone keyboard opens */
function keepInView(el) { el.addEventListener('focus', () => setTimeout(() => { if (el.isConnected) el.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 320)); }

const MINI = {
  /* tap the wrong verb, then choose the repair */
  fix(box, it) {
    return new Promise((resolve) => {
      const at = it.s.indexOf(it.wrong), parts = [[it.s.slice(0, at), 0], [it.wrong, 1], [it.s.slice(at + it.wrong.length), 0]], toks = [];
      parts.forEach(([str, bad]) => (str.match(/[A-Za-z’'%°0-9-]+|[^\sA-Za-z’'%°0-9-]+/g) || []).forEach((t) => toks.push({ t, bad, w: /[A-Za-z0-9]/.test(t) })));
      const fixed = it.s.replace(it.wrong, it.fix);
      box.innerHTML = miniHead('fix', 'One verb form in this sentence is glitched. Tap it, then repair it.', 'Ada satu bentuk kata kerja yang salah. Ketuk kata itu, lalu perbaiki.') + clueHTML(it)
        + `<div class="fix-s">${toks.map((x, i) => (x.w ? `<button class="tok" data-k="${i}">${esc(x.t)}</button>` : `<span class="punct">${esc(x.t)}</span>`)).join(' ')}</div><div class="fix-opts"></div>`;
      let tapOk = null;
      const btns = $$('.tok', box), badBtns = () => btns.filter((b) => toks[+b.dataset.k].bad);
      btns.forEach((b) => b.onclick = () => {
        if (tapOk !== null) return;
        tapOk = !!toks[+b.dataset.k].bad;
        btns.forEach((x) => { x.disabled = true; });
        badBtns().forEach((x) => x.classList.add('found'));
        if (!tapOk) { b.classList.add('nope'); Sound.play('bad'); } else Sound.play('good');
        $('.fix-opts', box).innerHTML = `<p class="small">${tapOk ? 'Ketemu! Sekarang pilih bentuk yang benar:' : 'Bukan kata itu. Yang salah sudah ditandai. Pilih bentuk yang benar:'}</p>`
          + `<div class="mini-opts row">${shuffle(it.opts).map((o) => `<button class="opt sm" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>`;
        UI.guard(200);
        $('.fix-opts', box).scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        $$('.fix-opts .opt', box).forEach((ob) => ob.onclick = () => {
          if (box.dataset.done) return; box.dataset.done = 1;
          const fixOk = ob.dataset.o === it.fix;
          $$('.fix-opts .opt', box).forEach((x) => { x.disabled = true; if (x.dataset.o === it.fix) x.classList.add('right'); });
          if (!fixOk) ob.classList.add('wrong');
          badBtns().forEach((x, i) => { if (i) x.remove(); else { x.textContent = it.fix; x.classList.add('fixed'); } });
          const s = (tapOk ? 0.5 : 0) + (fixOk ? 0.5 : 0);
          if (s < 1) logMiss('Fix the Glitch', it.s, fixed, it.why);
          miniFinish(box, s, `${esc(fixed)}<br>${esc(it.why)}`, resolve);
        });
      });
    });
  },
  /* type the verb in brackets (contractions accepted) */
  verb(box, it) {
    return new Promise((resolve) => {
      let k = 0;
      const html = esc(it.s).replace(/\{([^}]+)\}([.,?!]?)/g, (m, v, pu) => `<span class="vb-wrap"><input class="vb" data-i="${k++}" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" aria-label="Isi bentuk kata kerja ${v}"><small>(${v})</small>${pu}</span>`);
      box.innerHTML = miniHead('verb', 'Type the correct form of the verb in brackets.', 'Ketik bentuk kata kerja yang benar. Bentuk singkat (won’t, would’ve) juga diterima.') + clueHTML(it)
        + `<div class="verb-s">${html}</div><div class="row-btns"><button class="btn play" id="vb-chk">Check</button></div>`;
      const ins = $$('.vb', box), hints = (it.s.match(/\{([^}]+)\}/g) || []).map((x) => x.length);
      ins.forEach((inp, i) => { inp.style.width = Math.max(9, hints[i] + 7) + 'ch'; keepInView(inp); inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); check(); } }); });
      if (window.matchMedia && window.matchMedia('(pointer:fine)').matches) ins[0].focus();
      const check = () => {
        if (box.dataset.done) return;
        const empty = ins.find((i) => !i.value.trim());
        if (empty) { UI.shake(empty); empty.focus(); return; }
        box.dataset.done = 1;
        let ok = 0;
        ins.forEach((inp, i) => {
          const good = verbOk(inp.value, it.ans[i], it.t); if (good) ok++;
          inp.disabled = true; inp.classList.add(good ? 'ok' : 'bad');
          if (!good) inp.insertAdjacentHTML('afterend', `<b class="vb-ans">${esc(it.ans[i][0])}</b>`);
        });
        $('#vb-chk', box).remove();
        const s = ok / ins.length;
        let j = 0; const full = it.s.replace(/\{[^}]+\}/g, () => it.ans[j++][0]);
        if (s < 1) logMiss('Type the Verb', it.s.replace(/\{([^}]+)\}/g, '___ ($1)'), full, it.why);
        miniFinish(box, s, `${esc(full)}<br>${esc(it.why)}`, resolve);
      };
      $('#vb-chk', box).onclick = check;
    });
  },
  /* which verb form can follow this if-clause? */
  link(box, it) {
    return new Promise((resolve) => {
      const f = pairForms(it.p), label = { pres: 'V1 / V-s (present)', will: 'will + V1', would: 'would + V1', wh: 'would have + V3', past: 'V2 (past simple)' };
      const right = f.r === 'imp' ? 'will' : f.r;
      const wrong = Object.keys(label).filter((k) => k !== right && comboType(f.i, k) == null);
      const list = shuffle([{ k: right, ok: 1 }].concat(shuffle(wrong).slice(0, 3).map((k) => ({ k })))).map((o) => Object.assign(o, { t: label[o.k] }));
      const full = pairSentence(it.p), type = comboType(f.i, f.r);
      box.innerHTML = miniHead('link', 'Which verb form can the RESULT clause have?', 'Bentuk kata kerja mana yang cocok untuk klausa hasilnya?')
        + `<div class="link-s"><span class="bl-slot if">${esc(it.p.if)}</span><b>, </b><span class="bl-slot res empty">…?</span></div>` + optsHTML(list);
      chooseOne(box, list, (o) => {
        $('.link-s', box).innerHTML = highlightSentence(analyze(full));
        const why = o.ok ? `<b>${TYPE_LABEL[type]}</b>: ${esc(HANDS[typeKey(type)].use)}.` : glitchWhy(f.i, o.k);
        if (!o.ok) logMiss('Tense Link', it.p.if + ', …', full, why);
        miniFinish(box, o.ok ? 1 : 0, why, resolve);
      });
    });
  },
  /* comma or no comma? */
  comma(box, it) {
    return new Promise((resolve) => {
      const ifFirst = Math.random() < 0.5, a = ifFirst ? it.p.if : it.p.res, b = ifFirst ? it.p.res : it.p.if;
      const list = [true, false].map((c) => ({ t: joinClauses(a, b, c, !ifFirst), ok: c === ifFirst ? 1 : 0 }));
      if (Math.random() < 0.5) list.reverse();
      list.forEach((o) => { o.html = esc(o.t).replace(',', '<mark>,</mark>'); });
      box.innerHTML = miniHead('comma', 'Which sentence has the right punctuation?', 'Kalimat mana yang tanda bacanya benar?') + optsHTML(list);
      chooseOne(box, list, (o) => {
        const why = ifFirst ? 'Klausa if di DEPAN → pakai koma sebelum klausa hasil.' : 'Klausa if di BELAKANG → tanpa koma.';
        if (!o.ok) logMiss('Comma Check', o.t, list.find((x) => x.ok).t, why);
        miniFinish(box, o.ok ? 1 : 0, why, resolve);
      });
    });
  },
  /* meaning: what is really true? */
  reality(box, it) {
    return new Promise((resolve) => {
      const list = shuffle([{ t: it.a, ok: 1 }].concat(it.no.map(([t, why]) => ({ t, why }))));
      box.innerHTML = miniHead('reality', it.q, 'Baca kalimatnya. Apa yang sebenarnya terjadi / benar?')
        + `<div class="reality-s">${UI.say(Rich.plain(it.s))} <span>${Rich.html(it.s)}</span></div>` + optsHTML(list);
      chooseOne(box, list, (o) => {
        if (!o.ok) logMiss('Reality Check', Rich.plain(it.s) + ' — ' + it.q, Rich.plain(it.a), esc(o.why + ' ' + it.why));
        miniFinish(box, o.ok ? 1 : 0, (o.ok ? '' : esc(o.why) + '<br>') + esc(it.why), resolve);
      });
    });
  },
  /* listen, then identify the type or the meaning */
  echo(box, it) {
    return new Promise((resolve) => {
      const types = (it._w && it._w.echoTypes) || [0, 1, 2, 3, 'mix'];
      const isType = it.ask === 'type';
      const list = isType ? types.map((t) => ({ t: t === 'mix' ? 'Mixed' : 'Type ' + t, ok: t === it.type ? 1 : 0, key: t }))
        : shuffle([{ t: it.a, ok: 1 }].concat(it.no.map(([t, why]) => ({ t, why }))));
      const canHear = Voice.ok;
      box.innerHTML = miniHead('echo', isType ? 'Listen. Which conditional type do you hear?' : it.q, isType ? 'Dengarkan. Kalimat itu termasuk tipe berapa?' : 'Dengarkan kalimatnya, lalu jawab.')
        + `<div class="echo-ctl"><button class="btn big echo-play" id="ec-play">${ic('sound', 'inl')} Play</button><button class="btn ghost" id="ec-slow">${ic('slow', 'inl')} Slow</button></div>
        ${canHear ? '<div class="center"><button class="lnk" id="ec-read">Tidak bisa mendengar? Tampilkan teks</button></div>' : ''}
        <div class="echo-tx${canHear ? ' hidden' : ''}">${canHear ? '' : '<small>Suara mati atau tidak tersedia. Baca teksnya.</small><br>'}<b>${esc(it.s)}</b></div>`
        + optsHTML(list);
      const play = (rate) => { const b = $('#ec-play', box); if (b) UI.bump(b, 'pulse'); Voice.say(it.s, { rate }); };
      $('#ec-play', box).onclick = () => play(0.95); $('#ec-slow', box).onclick = () => play(0.7);
      const rd = $('#ec-read', box); if (rd) rd.onclick = () => { $('.echo-tx', box).classList.remove('hidden'); rd.remove(); };
      if (canHear) setTimeout(() => { if (!box.dataset.done && box.isConnected && !UI.modalOpen()) play(0.95); }, 600);
      chooseOne(box, list, (o) => {
        const tx = $('.echo-tx', box); tx.classList.remove('hidden'); tx.innerHTML = '<small>Transcript</small><br>' + highlightSentence(analyze(it.s));
        let html;
        if (isType) html = `<b>${it.type === 'mix' ? 'Mixed' : 'Type ' + it.type}</b>: <code>${esc(HANDS[it.type].f)}</code> — ${esc(HANDS[it.type].use)}.`;
        else html = o.ok ? 'Pendengaranmu tajam!' : esc(o.why);
        if (!o.ok) logMiss('Echo', it.s, isType ? typeName(it.type) : Rich.plain(it.a), isType ? 'Lihat bentuk kata kerja di kedua klausa untuk menentukan tipenya.' : esc(o.why));
        miniFinish(box, o.ok ? 1 : 0, html, resolve);
      });
    });
  },
  /* write your own conditional — rule-based checker with highlights */
  write(box, it) {
    return new Promise((resolve) => {
      const target = it.type === 'mixed' ? 'mixed conditional' : it.type === 'any' ? 'conditional apa saja' : 'Type ' + it.type + (it.inv ? ' (inversi, tanpa if)' : '');
      box.innerHTML = miniHead('write', it.p, it.pId)
        + `<div class="wr-target">${ic('target', 'inl')} <span>Target: <b>${esc(target)}</b><code>${esc(it.inv ? { 1: 'Should + S + V1, will + V1', 2: 'Were + S, would + V1', 3: 'Had + S + V3, would have + V3' }[it.type] : TYPE_FORMULA[it.type] || '')}</code></span></div>
        <div class="starters">${it.starters.map((s) => `<button class="chip st">${esc(s)}</button>`).join('')}</div>
        <textarea rows="3" maxlength="240" spellcheck="true" autocapitalize="sentences" enterkeyhint="done" aria-label="Tulis kalimatmu dalam bahasa Inggris" placeholder="Type your sentence in English…"></textarea>
        <div class="row-btns wr-go"><button class="btn play chk">Check my sentence</button><button class="btn gold use hidden">Done ›</button><span class="wc">0 words</span></div>
        <div class="wr-hl hidden" role="status"></div><ul class="checks"></ul>
        <div class="wr-tools"><button class="btn sm ghost ex">${ic('bulb', 'inl')} Lihat contoh (nilai ½)</button><button class="btn sm ghost skip">Lewati</button></div>
        <div class="model hidden"><b>Contoh:</b> ${highlightSentence(analyze(it.model))}</div>`;
      const ta = $('textarea', box), use = $('.use', box);
      let last = null, sawModel = false, done = false;
      const wc = () => { $('.wc', box).textContent = (ta.value.match(/[A-Za-z’'-]+/g) || []).length + ' words'; };
      keepInView(ta);
      ta.addEventListener('input', () => { wc(); use.classList.add('hidden'); });
      ta.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); e.stopPropagation(); $('.chk', box).click(); } });
      $$('.st', box).forEach((b) => b.onclick = () => { const v = ta.value.trimEnd(); ta.value = (v ? v + ' ' : '') + b.textContent + ' '; ta.focus(); use.classList.add('hidden'); wc(); });
      $('.ex', box).onclick = () => { $('.model', box).classList.toggle('hidden'); sawModel = true; };
      $('.chk', box).onclick = () => {
        const t = ta.value.trim();
        if ((t.match(/[A-Za-z]+/g) || []).length < 3) { UI.shake(ta); UI.toast('Tulis satu kalimat lengkap dulu.', 'warn'); return; }
        last = checkWriting(t, it.type, { need: it.need, must: it.must, inv: it.inv });
        const bad = last.checks.filter((c) => !c.ok), good = !bad.length;
        const hl = $('.wr-hl', box); hl.classList.remove('hidden');
        hl.innerHTML = `<div class="wr-sent">${last.html}</div><small>${last.a.cond ? `<span class="h-if">if</span> ${esc(FORM_EN[last.a.ifForm] || last.a.ifForm)} · <span class="h-res">result</span> ${esc(FORM_EN[last.a.resForm] || last.a.resForm)} → <b>${last.a.type != null ? esc(TYPE_LABEL[last.a.type]) : 'tense tidak cocok'}</b>` : 'Belum ada struktur conditional.'}</small>`;
        $('.checks', box).innerHTML = bad.map((c) => `<li class="no">${ic('warn', 'inl')} <span>${esc(c.tip)}<small>${esc(c.label)}</small></span></li>`).join('')
          + `<li class="ok">${ic('check', 'inl')} <span>${last.passed} dari ${last.total} syarat terpenuhi${good ? '. Kalimatmu benar!' : ''}</span></li>`
          + (good && last.offTopic ? `<li class="tipli">${ic('bulb', 'inl')} <span>Kalimatnya benar. Pastikan isinya juga menjawab tugas di atas.</span></li>` : '');
        Sound.play(good ? 'good' : 'ok');
        use.classList.remove('hidden');
        use.textContent = good ? 'Done ›' : `Selesai saja (${last.passed}/${last.total}) ›`;
        use.classList.toggle('ghost', !good); use.classList.toggle('gold', good);
        ta.blur(); hl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      };
      const finish = (s, html) => {
        if (done) return; done = true;
        $$('button, textarea', box).forEach((b) => { b.disabled = true; });
        $('.wr-tools', box).remove(); $('.wr-go', box).remove(); $('.model', box).classList.add('hidden');
        miniFinish(box, s, html, resolve);
      };
      use.onclick = () => {
        const all = last.passed === last.total, s = Math.round((all ? 1 : Math.min(0.75, last.passed / last.total)) * (sawModel ? 0.5 : 1) * 100) / 100;
        if (all && !sawModel) award('writer');
        const tips = last.checks.filter((c) => !c.ok).map((c) => c.tip).join(' ');
        if (!all) logMiss('Write Your Multiverse', ta.value.trim(), it.model, esc(tips));
        finish(s, `${all ? 'Kalimatmu memenuhi semua syarat' + (sawModel ? ' (contoh dilihat: nilai ½)' : '') + '.' : esc(tips)}<br><small>Contoh: ${esc(it.model)}</small>`);
      };
      $('.skip', box).onclick = () => { logMiss('Write Your Multiverse', it.p, it.model, 'Tugas menulis dilewati.'); finish(0, `Tugas dilewati. Contoh jawaban: <b>${esc(it.model)}</b>`); };
    });
  },
  /* vocabulary: pick the Indonesian meaning */
  word(box, it) {
    return new Promise((resolve) => {
      const pool = shuffle([...new Set(WORLDS.flatMap((w) => Object.values(w.vocab || {}).map((v) => v.id)))].filter((t) => t !== it.v.id && !t.split(', ').some((x) => it.v.id.includes(x))));
      const list = shuffle([it.v.id].concat(pool.slice(0, 3))).map((t) => ({ t, ok: t === it.v.id ? 1 : 0 }));
      box.innerHTML = miniHead('word', `What does “${it.key}” mean?`, 'Apa arti kata ini dalam bahasa Indonesia?')
        + `<div class="word-card"><b>${esc(it.key)}</b> ${UI.say(it.key)}<div class="word-ex">“${esc(it.v.ex)}” ${UI.say(it.v.ex)}</div></div>` + optsHTML(list);
      chooseOne(box, list, (o) => {
        if (!Save.data.words[it.key]) { Save.data.words[it.key] = 1; Save.save(); if (Object.keys(Save.data.words).length >= 25) award('words'); }
        const en = Object.values(WORLDS.reduce((m, w) => Object.assign(m, w.vocab), {})).find((v) => v.id === o.t);
        const other = !o.ok && en ? Object.keys(WORLDS.reduce((m, w) => Object.assign(m, w.vocab), {})).find((k) => WORLDS.some((w) => w.vocab && w.vocab[k] === en)) : '';
        const why = `<b>${esc(it.key)}</b> = ${esc(it.v.id)}.${other ? ` “${esc(o.t)}” adalah arti dari <b>${esc(other)}</b>.` : ''}<br><i>${esc(it.v.d)}</i>`;
        if (!o.ok) logMiss('Word Warp', it.key, it.v.id, why);
        miniFinish(box, o.ok ? 1 : 0, why, resolve);
      });
    });
  },
};
