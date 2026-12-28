'use strict';
/* ============================================================
   STAGE · POST IT — the player TYPES the orientation or the
   reorientation; a rule-based checker highlights the language
   features; then the post goes live and the comments react
   ============================================================ */
STAGE.post = {
  async run(root, next) {
    const g = G, m = g.m, P = m.post, isReo = P.kind === 'reo';
    const model = isReo ? m.reo.t : m.ori.t, part = isReo ? 'Reorientation' : 'Orientation';
    const slot = `<div class="slot-here">${icon(isReo ? 'quote' : 'pin')} Your ${part.toUpperCase()} goes here</div>`;
    root.innerHTML = `<div class="learn card"><h3>${icon('post')} Post it</h3>
      <p>Your photo dump is ready. It only needs one more caption: the <b>${part.toLowerCase()}</b>. ${isReo ? 'Close the story with a comment, a feeling or a lesson.' : 'Open the story with WHO, WHERE and WHEN.'}</p>
      <div class="tr">${isReo ? 'Tutup cerita dengan komentar, perasaan, atau pelajaran.' : 'Buka cerita dengan SIAPA, DI MANA, dan KAPAN.'} Tulis dalam bahasa Inggris dengan simple past tense.</div></div>
      <div class="dump card">
        <div class="dump-strip">${m.events.map((e, i) => polaroid(e, m, i, { cap: false })).join('')}</div>
        <details class="dump-more" ${window.innerHeight > 800 ? 'open' : ''}><summary>${icon('news')} Read my draft</summary>
        <div class="dump-text">${isReo ? `<p>${hiText(m.ori.t)}</p>` : slot}${m.events.map((e) => `<p>${hiText(e.t)}</p>`).join('')}${isReo ? slot : `<p>${hiText(m.reo.t)}</p>`}</div></details>
      </div>
      <div class="card compose pop-in">
        <div class="ask-k"><span>${icon('pen')} ${part} · your caption</span><span class="wc">0 words</span></div>
        <div class="ask-q" id="cmp-q">${esc(P.q)}</div><div class="tr">${esc(P.tr)}</div>
        <div class="starters"><small>Starters:</small> ${P.starters.map((s) => `<button class="chip st">${esc(s)}</button>`).join('')}</div>
        <textarea rows="4" maxlength="400" spellcheck="true" autocapitalize="sentences" aria-labelledby="cmp-q" placeholder="Write a caption in English…"></textarea>
        <div class="row-btns cmp-btns"><button class="btn primary chk">${icon('check')} Check</button><button class="btn good use hidden">${icon('post')} Post</button></div>
        <ul class="checks" aria-live="polite"></ul>
        <div class="cmp-live"></div>
        <div class="wb-tools"><button class="chip ex">${icon('bulb')} Show a model <small>(−25%)</small></button><button class="chip skip">Skip (0 pts)</button></div>
        <div class="model hidden"><b>Model:</b> ${hiText(model)}</div>
      </div>
      <div class="feed-post"></div>`;
    const box = $('.compose', root), ta = $('textarea', box), use = $('.use', box);
    let last = null, sawModel = false, t0 = 0, sent = false;
    const live = () => {
      const t = ta.value.trim(), n = words(t).length;
      $('.wc', box).textContent = `${n} word${n === 1 ? '' : 's'}`;
      $('.cmp-live', box).innerHTML = t ? `<div class="live-hl">${hiText(t)}</div><div class="lx-legend">${hlLegend()}</div>` : '';
    };
    // a caption that changed after the check has to be checked again before it can be posted
    const stale = () => { last = null; use.classList.add('hidden'); $('.chk', box).classList.remove('hidden'); };
    ta.addEventListener('input', () => { clearTimeout(t0); t0 = setTimeout(live, 180); stale(); if (Math.random() < 0.5) Sound.play('key'); });
    $$('.st', box).forEach((b) => b.onclick = () => { const v = ta.value.trimEnd(); ta.value = (v ? v + ' ' : '') + b.textContent + ' '; ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); stale(); live(); });
    $('.ex', box).onclick = () => { $('.model', box).classList.toggle('hidden'); sawModel = true; reveal($('.model', box)); };
    $('.chk', box).onclick = () => {
      const t = ta.value.trim();
      if (words(t).length < 3) { UI.shake(ta); UI.toast('Tulis dulu minimal satu kalimat lengkap (8 kata atau lebih).'); ta.focus(); return; }
      live();
      last = checkCaption(t, m);
      $('.checks', box).innerHTML = last.checks.map((c) => `<li class="${c.ok ? 'ok' : 'no'}">${icon(c.ok ? 'check' : 'warn')}<div>${esc(c.label)}${c.ok ? '' : `<small>${esc(c.tip)}</small>`}</div></li>`).join('');
      const good = last.passed === last.total;
      Sound.play(good ? 'good' : 'ok'); if (good) buzz(12);
      use.classList.remove('hidden'); $('.chk', box).classList.toggle('hidden', good);
      use.className = 'btn use ' + (good ? 'good' : 'ghost');
      use.innerHTML = good ? `${icon('post')} Post it!` : `${icon('post')} Post anyway (${last.passed}/${last.total})`;
      ta.blur(); reveal($('.checks', box));
    };
    const finish = async (text) => {
      $$('button, textarea', box).forEach((b) => { b.disabled = true; });
      box.classList.add('answered');
      await postAnimation($('.feed-post', root), m, text || model, isReo, g);
      if (g.dead) return;
      await UI.next(root, 'See my recap');
      next();
    };
    use.onclick = () => {
      if (sent || !last) return; sent = true;
      const pts = Math.round((last.passed / last.total) * 5 * (sawModel ? 0.75 : 1) * 10) / 10;
      g.add('writing', pts, 5);
      g.own = { text: ta.value.trim(), passed: last.passed, total: last.total, kind: P.kind };
      if (last.passed === last.total && !sawModel) award('writer');
      if (last.passed < last.total) g.miss('Post it', P.q, model, 'Yang belum terpenuhi: ' + last.checks.filter((c) => !c.ok).map((c) => c.label).join('; '));
      UI.floatXP(pts, null, null);
      finish(ta.value.trim());
    };
    $('.skip', box).onclick = async () => {
      if (sent) return;
      if (!(await UI.confirm('Skip the writing?', 'Kamu akan mendapat 0 poin untuk menulis. Satu kalimat pendek saja sudah bernilai!', 'Skip', 'Tulis dulu'))) return;
      if (sent || g.dead) return; sent = true;
      g.add('writing', 0, 5); g.miss('Post it', P.q, model, 'Kamu melewati tugas menulis.'); finish(null);
    };
  },
};

/* the post goes live: likes count up, comments roll in */
async function postAnimation(el, m, caption, isReo, g) {
  Sound.play('post');
  const pct = runPct();
  const likes = Math.round(followers() * (0.25 + pct / 140)) + rand(30);
  const fans = shuffle(FANS);
  const gen = shuffle(GENERIC_COMMENTS[pct >= 85 ? 'high' : pct >= 60 ? 'mid' : 'low']);
  const comments = [...m.comments.slice(0, 2), [fans[0], gen[0]], m.comments[2], [fans[1], gen[1]]].filter(Boolean);
  const me = `<b>@${esc(Save.data.handle)}</b>`;
  el.innerHTML = `<div class="ig card pop-in">
    <div class="ig-h">${avatarHtml(myAv(), 'sm')}<div>${me}<small>${esc(m.title)} · just now</small></div></div>
    <div class="ig-car" tabindex="0" aria-label="Photo carousel">${m.events.map((e, i) => polaroid(e, m, i, { cap: false })).join('')}</div>
    <div class="ig-acts"><span class="ig-like">${icon('heart')}</span>${icon('chat')}${icon('share')}<span class="ig-dots-n">${m.events.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</span></div>
    <div class="ig-likes"><b class="lk">0</b> likes</div>
    <div class="ig-cap">${me} ${isReo ? `<span class="more">${esc(Rich.plain(m.ori.t))} …</span><br>${esc(caption)}` : `${esc(caption)} <span class="more">…</span>`} <span class="hash">${esc(m.hashtag)} #throwback #recount</span></div>
    <div class="ig-cm"></div></div>`;
  reveal(el, 'start');
  const car = $('.ig-car', el), dots = $$('.ig-dots-n i', el);
  car.addEventListener('scroll', () => { const k = Math.round(car.scrollLeft / car.clientWidth); dots.forEach((d, i) => d.classList.toggle('on', i === k)); }, { passive: true });
  const heart = $('.ig-like', el), lk = $('.lk', el);
  await wait(450); if (g.dead) return;
  heart.innerHTML = icon('heart', 'solid'); heart.classList.add('pop');
  const r = heart.getBoundingClientRect(); UI.hearts(r.left + 10, r.top);
  const steps = 20;
  for (let i = 1; i <= steps; i++) { lk.textContent = fmtNum(Math.round(likes * i / steps)); if (i % 4 === 0) Sound.play('like'); await wait(45); if (g.dead) return; }
  g.likes = likes;
  const cm = $('.ig-cm', el);
  for (const [u, t] of comments) {
    await wait(380); if (g.dead) return;
    cm.insertAdjacentHTML('beforeend', `<div class="cm pop-in">${avatarHtml(u, 'xs')}<div><b>${esc(u)}</b> ${esc(t)}</div></div>`);
    Sound.play('notif');
  }
}
