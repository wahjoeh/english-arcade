'use strict';
/* ============================================================
   STAGE 1 · RESEARCH — read three sources, clip evidence for
   your side, judge reliability (reading + critical thinking)
   ============================================================ */
const STAGE = {};
const CLIPS = 5;

STAGE.research = {
  run(root, next) {
    const m = G.m, side = G.side, S = SIDE[side];
    let tab = 0, done = false;
    G.clips = [];
    root.innerHTML = `
      <div class="brief card">
        <div class="brief-side" style="--sc:${S.color}">${S.icon} You are <b>${S.long}</b></div>
        <div class="brief-motion">“${esc(m.motion)}”</div>
        <p>Read the three sources. Tap a sentence to clip it as ${Rich.html('[[evidence]]')} for <b>your side</b>.
          Strong evidence = <b>facts, data, experts</b> that support <b>${S.name}</b>. You have <b>${CLIPS} clips</b> — choose wisely!</p>
        <div class="tr">Baca ketiga sumber. Ketuk kalimat untuk dijadikan bukti bagi pihakmu (${S.name}). Bukti kuat = fakta, data, pendapat ahli. Hindari opini anonim, kalimat yang tidak relevan, dan bukti untuk pihak lawan.</div>
      </div>
      <div class="rs-grid">
        <div class="rs-docs card">
          <div class="rs-tabs">${m.docs.map((d, i) => `<button class="rs-tab${i === 0 ? ' on' : ''}" data-i="${i}">${d.icon} ${esc(d.src)}</button>`).join('')}</div>
          <div class="rs-doc"></div>
        </div>
        <aside class="rs-folder card">
          <h3>📁 Evidence folder</h3>
          <div class="rs-clips">${'<i class="clip-tok">📎</i>'.repeat(CLIPS)}</div>
          <div class="rs-cards"><p class="small empty">No evidence yet. Tap a sentence in a source.</p></div>
          <button class="btn primary rs-done" disabled>Finish research ›</button>
        </aside>
      </div>
      <div class="rs-after"></div>`;
    const docBox = $('.rs-doc', root);
    const showDoc = (i) => {
      tab = i;
      $$('.rs-tab', root).forEach((b) => b.classList.toggle('on', +b.dataset.i === i));
      const d = m.docs[i];
      const sent = (s) => {
        const c = G.clips.find((x) => x.id === s.id);
        return `<span class="sent${c ? ' clipped v-' + c.v : ''}${done ? ' locked' : ''}" data-id="${s.id}">${Rich.html(s.t)}</span>`;
      };
      let body;
      if (d.kind === 'news') body = `<div class="doc news"><div class="np-mast">${esc(d.src)}</div><h2>${esc(d.title)}</h2><div class="np-meta">${esc(d.meta)}</div><p>${d.s.map(sent).join(' ')}</p></div>`;
      else if (d.kind === 'report') body = `<div class="doc report"><div class="rp-h"><span>📊</span><div><b>${esc(d.src)}</b><small>${esc(d.meta)}</small></div></div><h2>${esc(d.title)}</h2><ul>${d.s.map((s) => `<li>${sent(s)}</li>`).join('')}</ul></div>`;
      else body = `<div class="doc forum"><div class="fm-h">💬 ${esc(d.src)} <small>${esc(d.meta)}</small></div><h3>${esc(d.title)}</h3>${d.s.map((s) => { const [u, ...rest] = s.t.split(': '); return `<div class="post"><div class="post-u">${esc(u)}</div>${sent(Object.assign({}, s, { t: rest.join(': ') }))}</div>`; }).join('')}</div>`;
      docBox.innerHTML = body;
      $$('.sent', docBox).forEach((el) => el.onclick = (e) => { if (e.target.closest('[data-vw]')) return; clip(el.dataset.id, el); });
    };
    const verdict = (s) => {
      if (s.side === 'none') return { v: 'irr', label: 'Irrelevant', why: 'It does not support either side. ' + s.why };
      if (s.side !== side) return { v: 'wrong', label: 'Wrong side', why: `This supports ${SIDE[s.side].name}, not you! ` + s.why };
      if (s.weak) return { v: 'weak', label: 'Weak', why: 'Supports your side, but it is weak: ' + s.why };
      return { v: 'strong', label: 'Strong', why: 'Strong evidence for your side. ' + s.why };
    };
    const renderFolder = () => {
      $('.rs-clips', root).innerHTML = Array.from({ length: CLIPS }, (_, i) => `<i class="clip-tok${i < G.clips.length ? ' used' : ''}">📎</i>`).join('');
      $('.rs-cards', root).innerHTML = G.clips.length ? G.clips.map((c) => `<div class="ev-card v-${c.v} pop-in"><div class="ev-h"><span class="ev-tag">${c.label}</span><small>${esc(c.src)}</small></div><div class="ev-t">${esc(Rich.plain(c.t))}</div><div class="ev-why">${esc(Rich.plain(c.why))}</div></div>`).join('') : '<p class="small empty">No evidence yet. Tap a sentence in a source.</p>';
      $('.rs-done', root).disabled = !G.clips.length || done;
    };
    const clip = (id, el) => {
      if (done) return;
      if (G.clips.some((c) => c.id === id)) { UI.toast('📎 Already in your folder.'); return; }
      if (G.clips.length >= CLIPS) { UI.toast('No clips left — press <b>Finish research</b>.'); return; }
      const s = findEv(m, id), v = verdict(s);
      G.clips.push(Object.assign({ id, t: s.t, src: s.doc.src }, v));
      Sound.play('clip'); setTimeout(() => Sound.play(v.v === 'strong' ? 'good' : 'bad'), 120);
      el.classList.add('clipped', 'v-' + v.v);
      const r = el.getBoundingClientRect();
      if (v.v === 'strong') UI.floatXP(2, r.left + 30, r.top, 'pts'); else UI.floatXP(-1, r.left + 30, r.top, 'pts');
      renderFolder();
      if (G.clips.length >= CLIPS) setTimeout(finish, 700);
    };
    const finish = async () => {
      if (done) return; done = true;
      renderFolder(); showDoc(tab);
      const strong = G.clips.filter((c) => c.v === 'strong').length, bad = G.clips.length - strong;
      const pts = clamp(Math.min(strong, 3) * 2 - bad, 0, 6);
      G.add('reading', pts, 6);
      if (bad === 0 && strong >= 3) award('fact');
      const allStrong = m.docs.flatMap((d) => d.s.filter((s) => s.side === side && !s.weak).map((s) => Object.assign({ doc: d }, s)));
      const missed = allStrong.filter((s) => !G.clips.some((c) => c.id === s.id));
      G.clips.filter((c) => c.v !== 'strong').forEach((c) => G.miss('Research', 'Clip strong evidence for ' + SIDE[side].name, missed[0] ? missed[0].t : '', `You clipped: “${Rich.plain(c.t)}” — ${c.why}`));
      const after = $('.rs-after', root);
      after.innerHTML = `<div class="card rs-sum pop-in"><h3>🗂️ Research report</h3>
        <div class="rs-score"><span class="big">${strong}</span> strong · <span class="big bad">${bad}</span> weak / wrong / irrelevant → <b>${pts}/6</b> reading points</div>
        ${missed.length ? `<p>💡 Strong evidence you did not clip:</p><ul class="rs-missed">${missed.map((s) => `<li>“${esc(Rich.plain(s.t))}” <small>— ${esc(s.doc.src)}</small></li>`).join('')}</ul>` : '<p>🌟 You found every piece of strong evidence for your side!</p>'}
        <div class="tr">Bukti kuat yang belum kamu ambil tetap akan muncul di tahap Arguments.</div></div>`;
      // Q1: least reliable source
      const forum = m.docs.find((d) => d.kind === 'forum');
      await ask(after, {
        kicker: '🔎 Source check', q: 'Which source is the LEAST reliable for a debate?', tr: 'Sumber mana yang paling TIDAK dapat dipercaya untuk debat?',
        skill: 'critical', where: 'Research',
        opts: m.docs.map((d) => ({ t: `${d.icon} ${d.src} — ${d.meta}`, s: d === forum ? 2 : 0, why: d === forum ? 'Correct! Anonymous forum posts are personal opinions. Nobody can check who wrote them or whether they are true.' : d.kind === 'news' ? 'A newspaper names its reporter and quotes people and data — it is fairly reliable.' : 'A research report collects data from many people — it is one of the most reliable sources.' })),
      });
      // Q2: fact vs opinion
      const facts = allStrong.slice(0, 6), weak = m.docs.flatMap((d) => d.s.filter((s) => s.weak && s.side !== 'none'));
      const fct = pick(facts), ops = shuffle(weak).slice(0, 2);
      await ask(after, {
        kicker: '⚖️ Fact or opinion?', q: 'Which sentence is a FACT that can be checked?', tr: 'Kalimat mana yang merupakan FAKTA (bisa dibuktikan)?',
        skill: 'reading', where: 'Research',
        opts: [{ t: fct.t, s: 2, why: 'A fact: it gives specific data or a checkable finding from a named source.' }].concat(ops.map((o) => ({ t: o.t.replace(/^@\S+:\s*/, ''), s: 0, why: 'This is an opinion or an unsupported claim. ' + o.why }))),
      });
      const b = document.createElement('div'); b.className = 'row-btns center';
      b.innerHTML = '<button class="btn primary big">Forge my thesis ›</button>';
      after.appendChild(b); b.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      $('button', b).onclick = next;
    };
    $$('.rs-tab', root).forEach((b) => b.onclick = () => showDoc(+b.dataset.i));
    $('.rs-done', root).onclick = finish;
    showDoc(0);
  },
};
