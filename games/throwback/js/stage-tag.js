'use strict';
/* ============================================================
   STAGE · TAG IT — label caption cards Orientation / Event /
   Reorientation (tap, drag onto a label, or arrow keys), tap
   WHO / WHERE / WHEN in the orientation, and a vocabulary check
   ============================================================ */
const TAGS = {
  ori: { name: 'Orientation', icon: 'pin', why: 'Ini ORIENTATION: memperkenalkan siapa (who), di mana (where), dan kapan (when).' },
  ev: { name: 'Event', icon: 'clap', why: 'Ini EVENT: satu kejadian dalam urutan cerita (biasanya diawali time connector dan berisi aksi).' },
  reo: { name: 'Reorientation', icon: 'quote', why: 'Ini REORIENTATION: komentar, perasaan, atau pelajaran di akhir, bukan kejadian baru.' },
};
STAGE.tag = {
  async run(root, next) {
    const g = G, m = g.m;
    root.innerHTML = `<div class="learn card"><h3>${icon('tag')} Tag it</h3>
      <p>Every recount has three parts: <span class="tag tag-o">Orientation</span> (who, where, when) → <span class="tag tag-e">Events</span> (in time order) → <span class="tag tag-r">Reorientation</span> (a closing comment or feeling).</p>
      <div class="tr">Setiap recount punya tiga bagian: Orientation (siapa, di mana, kapan) → Events (urut waktu) → Reorientation (komentar/perasaan penutup).</div></div>`;
    await tagDeck(root, m, g);
    await wwwTap(root, m, g);
    const keys = Object.keys(m.vocab);
    if (keys.length) { const k = pick(keys); await ask(root, vocabQ(m, k)); if (!Save.data.words[k]) { Save.data.words[k] = 1; Save.save(); } }
    await UI.next(root);
    next();
  },
};

function tagDeck(root, m, g) {
  return new Promise((resolve) => {
    const evs = shuffle(m.events.map((e, i) => ({ t: e.t, tr: e.tr, k: 'ev', ref: 'e' + i }))).slice(0, 3);
    const deck = shuffle([{ t: m.ori.t, tr: m.ori.tr, k: 'ori', ref: 'ori' }, ...evs, { t: m.reo.t, tr: m.reo.tr, k: 'reo', ref: 'reo' }]);
    const box = document.createElement('div'); box.className = 'card pop-in deck';
    box.innerHTML = `<div class="ask-k"><span>${icon('tag')} Tag the captions</span><span class="deck-n"></span></div>
      <div class="tr">Kartu ini bagian apa? Ketuk labelnya, atau seret kartu ke label.</div>
      <div class="deck-stage"></div>
      <div class="deck-btns">${Object.entries(TAGS).map(([k, t]) => `<button class="btn tagbtn tag-${k}" data-k="${k}">${icon(t.icon)}<span>${t.name}</span></button>`).join('')}</div>
      <div class="ask-fb" aria-live="polite"></div>`;
    root.appendChild(box); reveal(box);
    const btns = $$('.tagbtn', box), stage = $('.deck-stage', box), fb = $('.ask-fb', box);
    let i = 0, busy = false, right = 0;
    const hot = (b) => btns.forEach((x) => x.classList.toggle('hot', x === b));
    const answer = (k) => {
      if (busy || i >= deck.length) return; busy = true; hot(null);
      const c = deck[i], ok = k === c.k, card = $('.tag-card', box);
      card.style.transform = '';
      card.classList.add(ok ? 'fly-' + k : 'nope');
      g.combo(ok);
      if (ok) {
        right++; Sound.play('swipe'); setTimeout(() => Sound.play('good'), 80); buzz(12);
        fb.innerHTML = UI.fb(2, `${TAGS[c.k].name}!`);
        setTimeout(advance, 650);
      } else {
        Sound.play('bad'); buzz(60); UI.shake(card);
        g.miss('Tag it', Rich.plain(c.t), TAGS[c.k].name, `Kamu memilih ${TAGS[k].name}. ${TAGS[c.k].why}`, `t:${m.id}:${c.ref}`);
        fb.innerHTML = UI.fb(0, TAGS[c.k].why) + `<div class="row-btns"><button class="btn primary nx">Next card ${icon('next')}</button></div>`;
        const nx = $('.nx', box); nx.focus({ preventScroll: true }); nx.onclick = () => { nx.onclick = null; advance(); };
        reveal(fb);
      }
    };
    /* drag the card onto one of the three labels */
    const drag = (card) => {
      let pid = null, sx = 0, sy = 0, over = null;
      const at = (e) => btns.find((b) => { const r = b.getBoundingClientRect(); return e.clientX >= r.left - 4 && e.clientX <= r.right + 4 && e.clientY >= r.top - 24 && e.clientY <= r.bottom + 30; }) || null;
      card.addEventListener('pointerdown', (e) => { if (busy || e.target.closest('.vw') || (e.pointerType === 'mouse' && e.button)) return; pid = e.pointerId; sx = e.clientX; sy = e.clientY; });
      card.addEventListener('pointermove', (e) => {
        if (pid !== e.pointerId || busy) return;
        const dx = e.clientX - sx, dy = e.clientY - sy;
        if (!card.classList.contains('drag')) { if (Math.hypot(dx, dy) < 10) return; card.classList.add('drag'); try { card.setPointerCapture(pid); } catch (er) { /* ignore */ } }
        card.style.transform = `translate(${dx}px,${dy}px) rotate(${clamp(dx / 14, -12, 12)}deg) scale(.86)`;
        over = at(e); hot(over);
      });
      const end = (e, drop) => { if (pid !== e.pointerId) return; pid = null; const was = card.classList.contains('drag'); card.classList.remove('drag'); if (drop && was && over) answer(over.dataset.k); else { card.style.transform = ''; hot(null); } over = null; };
      card.addEventListener('pointerup', (e) => end(e, true)); card.addEventListener('pointercancel', (e) => end(e, false));
    };
    const show = () => {
      busy = false;
      $('.deck-n', box).textContent = `${i + 1}/${deck.length}`;
      stage.innerHTML = `<div class="tag-card pop-in"><div class="tc-u">${avatarHtml(myAv(), 'sm')}<b>@${esc(Save.data.handle)}</b><small>${esc(m.hashtag)}</small></div><div class="tc-t">${Rich.html(deck[i].t)}</div><div class="tr">${esc(deck[i].tr)}</div></div>${deck.length - i > 1 ? '<div class="tc-stack"></div>' : ''}`;
      fb.innerHTML = '';
      drag($('.tag-card', stage));
    };
    const advance = () => {
      i++;
      if (i < deck.length) { show(); return; }
      g.add('reading', right, deck.length);
      stage.innerHTML = `<div class="deck-done">${icon('tag')} ${right}/${deck.length} tagged correctly</div>`;
      $('.deck-btns', box).remove(); fb.innerHTML = '';
      box.classList.add('answered'); resolve();
    };
    btns.forEach((b) => b.onclick = () => answer(b.dataset.k));
    show();
  });
}

const WWW = {
  who: { q: (m) => (m.kind === 'factual' ? 'WHO or WHAT is the story about?' : 'WHO took part?'), id: 'SIAPA/APA pelakunya', why: 'WHO = partisipan/pelaku dalam cerita' },
  where: { q: () => 'WHERE did it happen?', id: 'DI MANA terjadinya', why: 'WHERE = tempat kejadian, biasanya at/in/to + tempat' },
  when: { q: () => 'WHEN did it happen?', id: 'KAPAN terjadinya', why: 'WHEN = waktu kejadian: hari, tanggal, tahun, last week…' },
};
/* tap a word in the orientation that answers WHO / WHERE / WHEN */
function wwwTap(root, m, g) {
  return new Promise((resolve) => {
    const tokens = words(Rich.plain(m.ori.t));
    const spans = { who: m.ori.who.flatMap((p) => allSpans(tokens, p)), where: allSpans(tokens, m.ori.where), when: allSpans(tokens, m.ori.when) };
    const inSpan = (k, i) => spans[k].some(([a, b]) => i >= a && i < b);
    const box = document.createElement('div'); box.className = 'card pop-in www';
    box.innerHTML = `<div class="ask-k"><span>${icon('pin')} Orientation scan</span></div>
      <div class="ask-q www-q"></div><div class="tr www-tr"></div>
      <div class="www-sent no-vw">${tokens.map((t, i) => `<button class="tok" data-i="${i}">${esc(t)}</button>`).join(' ')}</div>
      <div class="www-legend"><span class="w-who">WHO</span><span class="w-where">WHERE</span><span class="w-when">WHEN</span></div>
      <div class="ask-fb" aria-live="polite"></div>`;
    root.appendChild(box); reveal(box);
    const order = ['who', 'where', 'when'];
    let step = 0, busy = false;
    const paint = (k) => spans[k].forEach(([a, b]) => { for (let i = a; i < b; i++) $(`.tok[data-i="${i}"]`, box).classList.add('w-' + k); });
    const ask1 = () => {
      const k = order[step];
      $('.www-q', box).innerHTML = `Tap a word that tells <b class="w-${k}">${k.toUpperCase()}</b>: ${esc(WWW[k].q(m))}`;
      $('.www-tr', box).textContent = `Ketuk satu kata yang menunjukkan ${WWW[k].id}.`;
      busy = false;
    };
    $$('.tok', box).forEach((b) => b.onclick = () => {
      if (busy || step >= order.length) return;
      busy = true;
      const k = order[step], i = +b.dataset.i, ok = inSpan(k, i);
      g.add('reading', ok ? 1 : 0, 1); g.combo(ok);
      paint(k);
      const shown = [m.ori.who.join(' / '), m.ori.where, m.ori.when][step], fb = $('.ask-fb', box);
      const go = () => {
        if (step < order.length) { ask1(); return; }
        $('.www-q', box).innerHTML = 'Orientation complete: <b class="w-who">who</b> + <b class="w-where">where</b> + <b class="w-when">when</b>';
        $('.www-tr', box).textContent = 'Orientation lengkap menjawab siapa, di mana, dan kapan.';
        box.classList.add('answered'); resolve();
      };
      step++;
      if (ok) { Sound.play('good'); b.classList.add('pop'); fb.innerHTML = UI.fb(2, `${k.toUpperCase()}: “${shown}”`); setTimeout(go, 850); }
      else {
        Sound.play('bad'); buzz(60); UI.shake(b);
        g.miss('Tag it · orientation', `Which words tell ${k.toUpperCase()}? “${Rich.plain(m.ori.t)}”`, shown, `${WWW[k].why}. Kamu mengetuk “${tokens[i]}”.`, `w:${m.id}:${k}`);
        fb.innerHTML = UI.fb(0, `Belum tepat. ${WWW[k].why}: “${shown}”.`) + `<div class="row-btns"><button class="btn primary nx">Got it ${icon('next')}</button></div>`;
        const nx = $('.nx', fb); nx.focus({ preventScroll: true }); nx.onclick = () => { nx.remove(); go(); }; reveal(fb);
      }
    });
    ask1();
  });
}

function vocabQ(m, k) {
  const v = m.vocab[k];
  const pool = MEMORIES.filter((x) => x !== m).flatMap((x) => Object.entries(x.vocab)).filter(([w, y]) => w !== k && y.id !== v.id).map(([, y]) => y.id);
  const wrong = [...new Set(shuffle(pool))].slice(0, 2);
  return {
    kicker: `${icon('words')} Word check`, skill: 'vocab', where: 'Tag it · vocabulary', ref: `v:${m.id}:${k}`,
    q: `In this memory, what does “${k}” mean?\n“${v.ex}”`, tr: `Apa arti kata “${k}” dalam memori ini?`,
    opts: [{ t: v.id, s: 2, why: `“${k}” = ${v.id}. ${v.d}` }, ...wrong.map((w) => ({ t: w, s: 0, why: `Bukan. “${k}” = ${v.id}. ${v.d}` }))],
  };
}
