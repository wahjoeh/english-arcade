'use strict';
/* ============================================================
   STAGE 1 · RESEARCH — read three sources, clip evidence for
   your side, judge reliability (reading + critical thinking)
   ============================================================ */
const STAGE = {};
const CLIPS = 5;

STAGE.research = {
  run(root, next) {
    const m = G.m, side = G.side, S = SIDE[side], myG = G;
    let tab = 0, done = false;
    const seen = new Set([0]);
    G.clips = [];
    root.innerHTML = `
      <div class="brief card">
        <div class="brief-side" style="--sc:${S.color}">${ic(S.icon)} You are <b>${S.long}</b></div>
        <div class="brief-motion">“${esc(m.motion)}”</div>
        <p>Read the three sources. Tap a sentence to clip it as ${Rich.html('[[evidence]]')} for <b>your side</b>.
          Strong evidence = <b>facts, data, experts</b> that support <b>${S.name}</b>. You have <b>${CLIPS} clips</b>.</p>
        <p class="tr" lang="id">Baca ketiga sumber. Ketuk kalimat untuk dijadikan bukti bagi pihakmu (${S.name}). Bukti kuat = fakta, data, atau pendapat ahli. Hindari opini anonim, kalimat yang tidak relevan, dan bukti untuk pihak lawan.</p>
      </div>
      <div class="rs-grid">
        <div class="rs-docs card">
          <div class="rs-tabs" role="tablist">${m.docs.map((d, i) => `<button class="rs-tab${i === 0 ? ' on' : ''}" role="tab" data-i="${i}">${ic(d.kind === 'news' ? 'doc' : d.kind === 'report' ? 'research' : 'user')}<span>${d.kind === 'news' ? 'News' : d.kind === 'report' ? 'Report' : 'Forum'}</span></button>`).join('')}</div>
          <div class="rs-doc"></div>
        </div>
        <aside class="rs-folder card">
          <h3>${ic('clip')} Evidence folder</h3>
          <div class="rs-cards"><p class="small empty">No evidence yet. Tap a sentence in a source.</p></div>
        </aside>
      </div>
      <div class="rs-bar">
        <div class="rs-note" role="status"></div>
        <div class="rs-bar-row">
          <div class="rs-clips" aria-label="Clips used"></div>
          <button class="btn primary rs-done" disabled>Finish research</button>
        </div>
      </div>
      <div class="rs-after"></div>`;
    const docBox = $('.rs-doc', root);
    const showDoc = (i) => {
      tab = i; seen.add(i);
      $$('.rs-tab', root).forEach((b) => { b.classList.toggle('on', +b.dataset.i === i); b.setAttribute('aria-selected', +b.dataset.i === i); });
      const d = m.docs[i];
      const sent = (s) => {
        const c = G.clips.find((x) => x.id === s.id);
        return `<span class="sent${c ? ' clipped v-' + c.v : ''}${done ? ' locked' : ''}" role="button" tabindex="${done ? -1 : 0}" aria-pressed="${!!c}" data-id="${s.id}">${Rich.html(s.t)}</span>`;
      };
      let body;
      if (d.kind === 'news') body = `<div class="doc news"><div class="np-mast">${esc(d.src)}</div><h2>${esc(d.title)}</h2><div class="np-meta">${esc(d.meta)}</div><p>${d.s.map(sent).join(' ')}</p></div>`;
      else if (d.kind === 'report') body = `<div class="doc report"><div class="rp-h">${ic('research')}<div><b>${esc(d.src)}</b><small>${esc(d.meta)}</small></div></div><h2>${esc(d.title)}</h2><ul>${d.s.map((s) => `<li>${sent(s)}</li>`).join('')}</ul></div>`;
      else body = `<div class="doc forum"><div class="fm-h">${esc(d.src)} <small>${esc(d.meta)}</small></div><h3>${esc(d.title)}</h3>${d.s.map((s) => { const [u, ...rest] = s.t.split(': '); return `<div class="post"><div class="post-u">${esc(u)}</div>${sent(Object.assign({}, s, { t: rest.join(': ') }))}</div>`; }).join('')}</div>`;
      const nx = m.docs[(i + 1) % m.docs.length];
      docBox.innerHTML = body + `<div class="row-btns end"><button class="btn sm ghost rs-next">Next source: ${esc(nx.src)} ${ic('next')}</button></div>`;
      $('.rs-next', docBox).onclick = () => { showDoc((i + 1) % m.docs.length); reveal($('.rs-docs', root), 'start'); };
      $$('.sent', docBox).forEach((el) => el.onclick = (e) => { if (e.target.closest('[data-vw]')) return; clip(el.dataset.id, el); });
    };
    const verdict = (s) => {
      if (s.side === 'none') return { v: 'irr', label: 'Irrelevant', why: 'It does not support either side. ' + s.why, whyId: 'Tidak mendukung pihak mana pun, jadi bukan bukti.' };
      if (s.side !== side) return { v: 'wrong', label: 'Wrong side', why: `This supports ${SIDE[s.side].name}, not you! ` + s.why, whyId: 'Kalimat ini mendukung pihak lawan, bukan pihakmu.' };
      if (s.weak) return { v: 'weak', label: 'Weak', why: 'It supports your side, but it is weak: ' + s.why, whyId: FLAWS[s.flaw] ? FLAWS[s.flaw].id : 'Buktinya lemah.' };
      return { v: 'strong', label: 'Strong', why: 'Strong evidence for your side. ' + s.why, whyId: '' };
    };
    const VERDICT_ICON = { strong: 'check', weak: 'warn', wrong: 'cross', irr: 'half' };
    const renderFolder = () => {
      const strong = G.clips.filter((c) => c.v === 'strong').length;
      $('.rs-clips', root).innerHTML = Array.from({ length: CLIPS }, (_, i) => { const c = G.clips[i]; return `<i class="clip-tok${c ? ' used v-' + c.v : ''}">${ic(c ? VERDICT_ICON[c.v] : 'clip')}</i>`; }).join('') + `<span class="rs-count"><b>${strong}</b> strong</span>`;
      $('.rs-cards', root).innerHTML = G.clips.length ? G.clips.map((c) => `<div class="ev-card v-${c.v}"><div class="ev-h"><span class="ev-tag">${ic(VERDICT_ICON[c.v])} ${c.label}</span><small>${esc(c.src)}</small></div><div class="ev-t">${esc(unpost(c.t))}</div><div class="ev-why">${esc(Rich.plain(c.why))}</div></div>`).join('') : '<p class="small empty">No evidence yet. Tap a sentence in a source.</p>';
      $('.rs-done', root).disabled = !G.clips.length || done;
    };
    let noteTimer = 0;
    const note = (html, cls = '', el = null) => {
      const n = $('.rs-note', root); if (!n) return;
      n.className = 'rs-note show ' + cls; n.innerHTML = html;
      clearTimeout(noteTimer); noteTimer = setTimeout(() => { n.className = 'rs-note'; }, 7000);
      // keep the tapped sentence visible above the bar on small screens
      if (el) requestAnimationFrame(() => {
        const bar = $('.rs-bar', root); if (!bar) return;
        const hidden = el.getBoundingClientRect().bottom - bar.getBoundingClientRect().top + 8;
        const room = el.getBoundingClientRect().top - $('#hud').offsetHeight - 8;
        if (hidden > 0 && room > 0) window.scrollBy({ top: Math.min(hidden, room), behavior: reducedMotion() ? 'auto' : 'smooth' });
      });
    };
    const clip = (id, el) => {
      if (done || G !== myG) return;
      const already = G.clips.find((c) => c.id === id);
      if (already) { note(`${ic(VERDICT_ICON[already.v])}<div><b>${already.label}</b> (already clipped) ${esc(Rich.plain(already.why))}</div>`, 'v-' + already.v); return; }
      if (G.clips.length >= CLIPS) { note(`${ic('clip')}<div>No clips left. Press <b>Finish research</b>.</div>`); return; }
      const s = findEv(m, id), v = verdict(s);
      G.clips.push(Object.assign({ id, t: s.t, src: s.doc.src }, v));
      Sound.play('clip'); setTimeout(() => Sound.play(v.v === 'strong' ? 'good' : 'bad'), 120);
      el.classList.add('clipped', 'v-' + v.v); el.setAttribute('aria-pressed', 'true');
      const r = el.getBoundingClientRect();
      UI.floatXP(v.v === 'strong' ? 2 : -1, r.left + 30, r.top, 'pts');
      note(`${ic(VERDICT_ICON[v.v])}<div><b>${v.label}.</b> ${esc(Rich.plain(v.why))}${v.whyId ? `<div class="fb-id" lang="id">${esc(v.whyId)}</div>` : ''}</div>`, 'v-' + v.v, el);
      renderFolder();
      if (G.clips.length >= CLIPS) setTimeout(finish, 1800);
    };
    const finish = async () => {
      if (done || G !== myG) return; done = true;
      renderFolder(); showDoc(tab);
      const strong = G.clips.filter((c) => c.v === 'strong').length, bad = G.clips.length - strong;
      const pts = clamp(Math.min(strong, 3) * 2 - bad, 0, 6);
      G.add('reading', pts, 6);
      if (bad === 0 && strong >= 3) award('fact');
      const allStrong = m.docs.flatMap((d) => d.s.filter((s) => s.side === side && !s.weak).map((s) => Object.assign({ doc: d }, s)));
      const missed = allStrong.filter((s) => !G.clips.some((c) => c.id === s.id));
      G.clips.filter((c) => c.v !== 'strong').forEach((c) => {
        G.miss('Research', `Clip strong evidence for ${SIDE[side].name}`, missed[0] ? missed[0].t : '', `You clipped: “${unpost(c.t)}” — ${c.why}`, c.whyId);
        const labels = { strong: `Strong evidence for ${SIDE[side].name}`, weak: 'Weak evidence: do not rely on it', wrong: `It supports ${SIDE[other(side)].name}, the other side`, irr: 'Irrelevant to the motion’s argument' };
        Mistakes.add(`You argue ${SIDE[side].name}. What is this sentence? “${unpost(c.t)}”`,
          Object.entries(labels).map(([k, t]) => ({ t, s: k === c.v ? 2 : 0, why: c.why, whyId: c.whyId })));
      });
      $('.rs-bar', root).remove();
      const after = $('.rs-after', root);
      after.innerHTML = `<div class="card rs-sum pop-in"><h3>${ic('research')} Research report</h3>
        <div class="rs-score"><span class="big">${strong}</span> strong · <span class="big bad">${bad}</span> weak / wrong / irrelevant → <b>${pts}/6</b> reading points</div>
        ${missed.length ? `<p>Strong evidence you did not clip:</p><ul class="rs-missed">${missed.map((s) => `<li>“${esc(Rich.plain(s.t))}” <small>— ${esc(s.doc.src)}</small></li>`).join('')}</ul>` : '<p><b>You found every piece of strong evidence for your side!</b></p>'}
        <p class="tr" lang="id">Bukti kuat yang belum kamu ambil tetap akan muncul di tahap Arguments.</p></div>`;
      reveal(after.firstElementChild, 'start');
      // Q1: why is a forum post weak?
      const posts = m.docs.flatMap((d) => d.s.filter((s) => s.weak && s.flaw && s.flaw !== 'off'));
      const post = pick(posts);
      const wrongFlaws = shuffle(Object.keys(FLAWS).filter((k) => k !== post.flaw && k !== 'off')).slice(0, 2).concat('off');
      await ask(after, {
        kicker: 'Source check', icon: 'research', q: `Why is this post WEAK evidence? “${unpost(post.t)}”`, tr: 'Mengapa unggahan ini merupakan bukti yang LEMAH?',
        skill: 'critical', where: 'Research',
        opts: [{ t: FLAWS[post.flaw].t, s: 2, why: 'Yes. ' + post.why }]
          .concat(wrongFlaws.map((k) => ({ t: FLAWS[k].t, s: 0, why: 'That is not the main problem with this post. ' + post.why, whyId: FLAWS[post.flaw].id }))),
      });
      if (G !== myG) return;
      // Q2: fact vs opinion
      const fct = pick(allStrong);
      await ask(after, {
        kicker: 'Fact or opinion?', icon: 'scales', q: 'Which sentence is a FACT that can be checked?', tr: 'Kalimat mana yang merupakan FAKTA (bisa dibuktikan)?',
        skill: 'reading', where: 'Research',
        memo: `${m.title}: which sentence is a FACT that can be checked?`,
        opts: [{ t: fct.t, s: 2, why: 'A fact: it reports data or a finding from a named source, so you can check it.' }]
          .concat(m.opinions.map((o) => ({ t: o, s: 0, why: 'This is an opinion. It may sound formal, but nobody can prove it.', whyId: 'Ini opini: pendapat atau perasaan yang tidak bisa dibuktikan, walaupun terdengar formal.' }))),
      });
      if (G !== myG) return;
      stageEnd(after, 'Forge my thesis', next);
    };
    $$('.rs-tab', root).forEach((b) => b.onclick = () => showDoc(+b.dataset.i));
    $('.rs-note', root).onclick = (e) => { e.currentTarget.className = 'rs-note'; };
    $('.rs-note', root).title = 'Tap to close';
    $('.rs-done', root).onclick = () => {
      // one reminder if a source has not been opened yet
      if (seen.size < m.docs.length && !$('.rs-done', root).dataset.warned) {
        $('.rs-done', root).dataset.warned = '1';
        note(`${ic('warn')}<div>You have not opened every source yet. Press <b>Finish research</b> again to finish anyway.<div class="fb-id" lang="id">Masih ada sumber yang belum kamu buka.</div></div>`, 'v-weak');
        return;
      }
      finish();
    };
    showDoc(0);
    renderFolder();
  },
};
