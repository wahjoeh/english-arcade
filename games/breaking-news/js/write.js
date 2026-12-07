'use strict';
/* ============================================================
   WRITE: headline, lead (own writing), background, sources,
          copy desk (vocabulary), layout
   ============================================================ */
const STEPS = [
  { id: 'headline', icon: '🔠', name: 'Headline' },
  { id: 'lead', icon: '✍️', name: 'Newsworthy Event' },
  { id: 'background', icon: '🧱', name: 'Background Events' },
  { id: 'sources', icon: '🎙️', name: 'Sources' },
  { id: 'copy', icon: '📚', name: 'Copy Desk' },
  { id: 'layout', icon: '🖼️', name: 'Layout' },
];

const Write = {
  start() {
    G.phase = 'write';
    G.w = { step: 0, art: {} };
    Write.go(0);
    FX.banner('THE NEWSROOM', 'Write the Story', 'Headline · Lead · Background · Sources', '#2e8b57');
  },
  go(i) {
    G.w.step = i;
    const st = STEPS[i];
    $('#phase').innerHTML = `<div class="write">
      <div class="stepper">${STEPS.map((s, j) => `<div class="stp ${j < i ? 'done' : j === i ? 'cur' : ''}"><span>${j < i ? '✓' : s.icon}</span><b>${s.name}</b></div>`).join('')}</div>
      <div class="w-main"><div class="w-task"></div><aside class="w-side"></aside></div></div>`;
    Write.side();
    Write[st.id]($('.w-task'));
  },
  next() { Sound.play('paper'); if (G.w.step < STEPS.length - 1) Write.go(G.w.step + 1); },
  /* sidebar: the board facts + draft so far */
  side() {
    const s = G.story, B = G.board, A = G.w.art;
    const facts = WS.map((w) => `<tr><th style="color:${W_INFO[w].c}">${w.toUpperCase()}</th><td>${B.locked[w] ? esc(s.clues[Board.trueKey(w)].t) : '<i class="muted">missing</i>'}</td></tr>`).join('');
    const draft = [A.headline ? `<h4 class="dr-h">${esc(A.headline)}</h4>` : '', A.lead ? `<p><b>KOTA HARAPAN —</b> ${esc(A.lead)}</p>` : '', A.background ? `<p>${esc(A.background.join(' '))}</p>` : '', A.quotes ? A.quotes.map((q) => `<p>${esc(q)}</p>`).join('') : ''].join('');
    $('.w-side').innerHTML = `<div class="side-card"><h4>📌 Your 5W+1H</h4><table class="w-sum small">${facts}</table></div>
      <div class="side-card draft"><h4>📝 Draft</h4>${draft || '<p class="muted">Your story will appear here.</p>'}</div>`;
  },
  head(title, en, tr) {
    return `<h2>${title}</h2><div class="w-intro">${UI.en(en, tr)}</div>`;
  },

  /* ---------- 1. headline ---------- */
  headline(host) {
    const H = G.story.write.headlines;
    let tries = 0;
    host.innerHTML = Write.head('🔠 Choose the headline', 'A good headline is short, true and catches the reader\'s eye. It uses the simple present tense and leaves out small words like “a”, “the” and “is”.', 'Judul yang baik itu singkat, benar, dan menarik perhatian. Memakai simple present dan menghilangkan kata kecil seperti “a”, “the”, dan “is”.')
      + `<div class="headlines">${shuffle(H.map((h, i) => [h, i])).map(([h, i]) => `<button class="hl" data-i="${i}">${esc(h.t)}</button>`).join('')}</div><div class="fb"></div>`;
    $$('.hl', host).forEach((b) => b.onclick = () => {
      const h = H[+b.dataset.i];
      tries++;
      if (!h.ok) { Sound.play('bad'); b.classList.add('wrong'); b.disabled = true; $('.fb', host).innerHTML = `<div class="warnbox">✗ ${esc(h.why)}</div>`; return; }
      Sound.play('good'); b.classList.add('right'); $$('.hl', host).forEach((x) => x.disabled = true);
      G.sc.headline = tries === 1 ? 1 : tries === 2 ? 0.5 : 0.2;
      if (tries === 1) Badge.give('headline');
      XP.add(tries === 1 ? 15 : 5);
      G.w.art.headline = h.t;
      UI.stamp('APPROVED', '#2e8b57', host);
      $('.fb', host).innerHTML = `<div class="okbox">✓ ${esc(h.why)}</div><button class="btn primary big" id="nx">Next: the lead ▶</button>`;
      $('#nx', host).onclick = Write.next;
      Write.side();
    });
  },

  /* ---------- 2. lead (newsworthy event) ---------- */
  detect(text) {
    const t = ' ' + text.toLowerCase().replace(/\s+/g, ' ') + ' ';
    const K = G.story.write.lead.keys;
    return WS.filter((w) => K[w].some((k) => t.includes(k.toLowerCase())));
  },
  lead(host) {
    const L = G.story.write.lead;
    G.w.leadFails = 0;
    host.innerHTML = Write.head('✍️ Write the newsworthy event (the lead)', 'The first sentence of a news item tells the main event. Write ONE sentence in your own words. Answer at least 4 of the 5W+1H questions. Use the simple past tense.', 'Kalimat pertama berita menyampaikan peristiwa utama. Tulis SATU kalimat dengan kata-katamu sendiri. Jawab minimal 4 dari pertanyaan 5W+1H. Gunakan simple past tense.')
      + `<div class="lead-box"><div class="lead-pre">KOTA HARAPAN —</div><textarea id="lead-in" rows="4" spellcheck="true" placeholder="e.g. About 200 residents of ... were ... on ... after ..."></textarea>
        <div class="w-chips">${WS.map((w) => `<span class="wchip" data-w="${w}" style="--wc:${W_INFO[w].c}">${w.toUpperCase()}</span>`).join('')}<span class="wc-count"></span></div></div>
        <div class="row"><button class="btn ghost" id="lead-help">🧩 Help me: build it with cards</button><button class="btn primary" id="lead-go">Submit lead ▶</button></div><div class="fb"></div>`;
    const ta = $('#lead-in', host);
    const upd = () => {
      const hits = Write.detect(ta.value);
      $$('.wchip', host).forEach((c) => c.classList.toggle('on', hits.includes(c.dataset.w)));
      const words = ta.value.trim().split(/\s+/).filter(Boolean).length;
      $('.wc-count', host).textContent = words + ' words';
    };
    ta.oninput = () => { upd(); if (Math.random() < 0.5) Sound.play('key'); };
    upd();
    $('#lead-help', host).onclick = () => Write.leadGuided(host);
    $('#lead-go', host).onclick = () => {
      const v = ta.value.trim().replace(/\s+/g, ' ');
      const words = v.split(' ').filter(Boolean).length;
      const hits = Write.detect(v);
      const probs = [];
      if (words < 10) probs.push('Your sentence is too short (at least 10 words).');
      if (words > 50) probs.push('Too long! A lead is one clear sentence (under 50 words).');
      if (/\b(i think|in my opinion|i feel|i believe)\b/i.test(v)) probs.push('A news item is objective. Do not write your own opinion (“I think…”).');
      if (hits.length < 4) probs.push(`You answered ${hits.length} of the 5W+1H. Add: ${WS.filter((w) => !hits.includes(w)).map((w) => '<b>' + w.toUpperCase() + '</b>').join(', ')}.`);
      if (/[a-z]/.test(v[0] || '')) probs.push('Start with a capital letter.');
      if (probs.length) {
        G.w.leadFails++; Sound.play('bad');
        $('.fb', host).innerHTML = `<div class="warnbox">${probs.map((p) => '✗ ' + p).join('<br>')}${G.w.leadFails >= 2 ? '<br>💡 Stuck? Use <b>Help me</b> to build it with cards.' : ''}</div>`;
        return;
      }
      const final = /[.!]$/.test(v) ? v : v + '.';
      G.sc.lead = { mode: 'own', hits: hits.length, score: Math.min(1, 0.7 + 0.15 * (hits.length - 4)) };
      G.w.art.lead = final;
      if (hits.length >= 5) Badge.give('own');
      XP.add(20 + hits.length * 5);
      Sound.play('good'); UI.stamp('GREAT LEAD!', '#2e8b57', host);
      $('.fb', host).innerHTML = `<div class="okbox">✓ Your lead answers <b>${hits.map((w) => w.toUpperCase()).join(', ')}</b>.</div>
        <div class="model">📝 <b>Editor's version (for comparison):</b><br>${esc(L.model)} ${UI.say(L.model)}</div><button class="btn primary big" id="nx">Next: background events ▶</button>`;
      $('#lead-go', host).disabled = true; $('#lead-help', host).disabled = true; ta.readOnly = true;
      $('#nx', host).onclick = Write.next;
      Write.side();
    };
  },
  leadGuided(host) {
    const L = G.story.write.lead;
    const cards = shuffle(L.chunks.map((c, i) => ({ t: c.t, w: c.w, i })).concat([{ t: L.decoy.t, w: 'decoy', i: -1, why: L.decoy.why }]));
    let built = [], tries = 0;
    host.innerHTML = Write.head('🧩 Build the lead with cards', 'Tap the cards in the right order to make the first sentence. One card is a trap!', 'Ketuk kartu sesuai urutan yang benar untuk membuat kalimat pertama. Satu kartu adalah jebakan!')
      + `<div class="lead-build"><span class="lead-pre">KOTA HARAPAN —</span> <span class="built"></span></div><div class="chunks"></div>
      <div class="row"><button class="btn ghost" id="lb-reset">↺ Reset</button><button class="btn primary" id="lb-go">Check ▶</button></div><div class="fb"></div>`;
    const draw = () => {
      $('.built', host).innerHTML = built.map((c) => `<span class="chunk in" style="--wc:${(W_INFO[c.w] || {}).c || '#999'}">${esc(c.t)}</span>`).join(' ') || '<span class="muted">…</span>';
      $('.chunks', host).innerHTML = cards.filter((c) => !built.includes(c)).map((c) => `<button class="chunk" data-i="${cards.indexOf(c)}">${esc(c.t)}</button>`).join('');
      $$('.chunks .chunk', host).forEach((b) => b.onclick = () => { built.push(cards[+b.dataset.i]); Sound.play('pin'); draw(); });
    };
    draw();
    $('#lb-reset', host).onclick = () => { built = []; draw(); };
    $('#lb-go', host).onclick = () => {
      tries++;
      const dec = built.find((c) => c.i === -1);
      if (dec) { Sound.play('bad'); $('.fb', host).innerHTML = `<div class="warnbox">🚫 “${esc(dec.t)}” — ${esc(dec.why)}</div>`; built = []; draw(); return; }
      const seq = built.map((c) => c.i);
      if (seq.length !== L.chunks.length || !L.orders.some((o) => o.join() === seq.join())) { Sound.play('bad'); $('.fb', host).innerHTML = '<div class="warnbox">✗ Not quite. Who? → What happened? → When? → Why/how? Try again.</div>'; built = []; draw(); return; }
      Sound.play('good');
      const text = built.map((c) => c.t).join(' ');
      G.sc.lead = { mode: 'guided', hits: 4, score: tries === 1 ? 0.5 : 0.35 };
      G.w.art.lead = /[.!]$/.test(text) ? text : text + '.';
      XP.add(10);
      $('.fb', host).innerHTML = `<div class="okbox">✓ Good! Next time, try writing it in your own words for more points.</div><button class="btn primary big" id="nx">Next: background events ▶</button>`;
      $('#lb-go', host).disabled = true; $('#lb-reset', host).disabled = true;
      $('#nx', host).onclick = Write.next;
      Write.side();
    };
  },

  /* ---------- 3. background events ---------- */
  parseVerb(t) {
    const m = t.match(/\{([^}]+)\}/);
    return { before: t.slice(0, m.index), after: t.slice(m.index + m[0].length), opts: m[1].split('|') };
  },
  background(host) {
    const BG = G.story.write.background;
    const st = G.w.bg = { order: shuffle(BG.map((b, i) => i)), spiked: [], verbs: {}, tries: 0, verbWrong: {}, orderTries: 0 };
    host.innerHTML = Write.head('🧱 Order the background events', 'Background events explain what happened, step by step. 1) Put the sentences in time order (↑ ↓). 2) Choose the correct verb form. 3) Remove (🗑️) the sentence that is not objective.', 'Background events menjelaskan kejadian langkah demi langkah. 1) Urutkan kalimat sesuai waktu (↑ ↓). 2) Pilih bentuk kata kerja yang benar. 3) Buang (🗑️) kalimat yang tidak objektif.')
      + `<div class="bg-list"></div><div class="spike"></div><div class="row center"><button class="btn primary big" id="bg-go">Check ▶</button></div><div class="fb"></div>`;
    const opts = {};
    BG.forEach((b, i) => { if (!b.opinion) opts[i] = shuffle(Write.parseVerb(b.t).opts); });
    const draw = (marks = {}) => {
      $('.bg-list', host).innerHTML = st.order.map((i, pos) => {
        const b = BG[i];
        let body;
        if (b.opinion) body = esc(b.t);
        else {
          const p = Write.parseVerb(b.t);
          body = `${esc(p.before)}<select data-i="${i}" class="${marks['v' + i] || ''}"><option value="">▾ verb</option>${opts[i].map((o) => `<option ${st.verbs[i] === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>${esc(p.after)}`;
        }
        return `<div class="bg-row ${marks['o' + i] || ''}"><span class="num">${pos + 1}</span><div class="bg-t">${body}</div>
          <div class="bg-btns"><button data-up="${pos}" ${pos === 0 ? 'disabled' : ''}>↑</button><button data-dn="${pos}" ${pos === st.order.length - 1 ? 'disabled' : ''}>↓</button><button data-rm="${pos}" title="Remove">🗑️</button></div></div>`;
      }).join('');
      $('.spike', host).innerHTML = st.spiked.length ? `<div class="spike-h">🗑️ Removed (tap to put back)</div>` + st.spiked.map((i) => `<button class="spiked" data-back="${i}">${esc(BG[i].opinion ? BG[i].t : BG[i].t.replace(/\{([^|}]+)[^}]*\}/, '___'))}</button>`).join('') : '';
      $$('select', host).forEach((s) => s.onchange = () => { st.verbs[s.dataset.i] = s.value; Sound.play('click'); s.className = ''; });
      $$('[data-up]', host).forEach((b) => b.onclick = () => { const p = +b.dataset.up; [st.order[p - 1], st.order[p]] = [st.order[p], st.order[p - 1]]; Sound.play('click'); draw(); });
      $$('[data-dn]', host).forEach((b) => b.onclick = () => { const p = +b.dataset.dn; [st.order[p + 1], st.order[p]] = [st.order[p], st.order[p + 1]]; Sound.play('click'); draw(); });
      $$('[data-rm]', host).forEach((b) => b.onclick = () => { const p = +b.dataset.rm; st.spiked.push(st.order.splice(p, 1)[0]); Sound.play('paper'); draw(); });
      $$('[data-back]', host).forEach((b) => b.onclick = () => { const i = +b.dataset.back; st.spiked = st.spiked.filter((x) => x !== i); st.order.push(i); Sound.play('click'); draw(); });
    };
    draw();
    $('#bg-go', host).onclick = () => {
      const probs = [], marks = {};
      const opIdx = BG.findIndex((b) => b.opinion);
      const opinionsIn = st.order.filter((i) => BG[i].opinion);
      const trueOut = st.spiked.filter((i) => !BG[i].opinion);
      if (trueOut.length) probs.push('You removed a factual sentence. Put it back!');
      if (opinionsIn.length) { probs.push('One sentence is an <b>opinion</b>, not a fact. Remove it with 🗑️.'); opinionsIn.forEach((i) => marks['o' + i] = 'bad'); }
      let verbBad = 0, missing = 0;
      st.order.forEach((i) => {
        if (BG[i].opinion) return;
        const v = st.verbs[i], right = Write.parseVerb(BG[i].t).opts[0];
        if (!v) { missing++; marks['v' + i] = 'bad'; } else if (v !== right) { verbBad++; marks['v' + i] = 'bad'; st.verbWrong[i] = true; } else marks['v' + i] = 'good';
      });
      if (missing) probs.push(`Choose a verb in ${missing} sentence${missing > 1 ? 's' : ''}.`);
      if (verbBad) probs.push(`${verbBad} verb form${verbBad > 1 ? 's are' : ' is'} wrong. ${G.story.desk === 1 ? 'Finished events use the simple past.' : 'Check: simple past, passive (was/were + V3) or past perfect (had + V3).'}`);
      const facts = st.order.filter((i) => !BG[i].opinion);
      let orderOk = !trueOut.length && facts.every((v, k) => k === 0 || v > facts[k - 1]);
      if (!missing && !trueOut.length) {
        st.orderTries++;
        if (!orderOk) { probs.push('The order is not right yet. Look for time words: <i>first, at 2 a.m., later, by 4 a.m., now…</i>'); facts.forEach((v, k) => { if (k > 0 && v < facts[k - 1]) marks['o' + v] = 'bad'; }); }
      }
      if (probs.length) { Sound.play('bad'); draw(marks); $('.fb', host).innerHTML = `<div class="warnbox">${probs.map((p) => '✗ ' + p).join('<br>')}</div>`; return; }
      Sound.play('good');
      const nVerb = facts.length;
      const verbScore = (nVerb - Object.keys(st.verbWrong).length) / nVerb;
      const orderScore = st.orderTries === 1 ? 1 : st.orderTries === 2 ? 0.6 : 0.3;
      G.sc.bgVerbs = verbScore; G.sc.bgOrder = orderScore;
      XP.add(Math.round(10 + 10 * verbScore + 10 * orderScore));
      G.w.art.background = facts.map((i) => BG[i].t.replace(/\{([^|}]+)[^}]*\}/, '$1'));
      draw(Object.fromEntries(facts.map((i) => ['v' + i, 'good'])));
      $$('button, select', $('.bg-list', host)).forEach((x) => x.disabled = true);
      UI.stamp('IN ORDER', '#2e8b57', host);
      $('.fb', host).innerHTML = `<div class="okbox">✓ Clear, factual and in time order. ${opIdx >= 0 ? esc(BG[opIdx].why) : ''}</div><button class="btn primary big" id="nx">Next: sources ▶</button>`;
      $('#bg-go', host).disabled = true;
      $('#nx', host).onclick = Write.next;
      Write.side();
    };
  },

  /* ---------- 4. sources (quotes) ---------- */
  available(q) { return !!(G.talked[q.src] || G.docs[q.src] || G.docOpened[q.src]); },
  sources(host) {
    const Q = G.story.write.quotes;
    const avail = Q.map((q, i) => i).filter((i) => Write.available(Q[i]));
    const okAvail = avail.filter((i) => Q[i].ok);
    const need = Math.min(2, okAvail.length);
    const st = G.w.q = { chosen: [], wrongPicks: 0, attWrong: 0, attDone: 0 };
    host.innerHTML = Write.head('🎙️ Choose your sources', `A news item ends with comments from sources. Choose the ${need === 1 ? 'best quote' : need + ' best quotes'}: they must be true, important and from people you really interviewed.`, 'Berita diakhiri dengan komentar narasumber. Pilih kutipan terbaik: harus benar, penting, dan dari orang yang benar-benar kamu wawancarai.')
      + `<div class="quotes">${Q.map((q, i) => {
        const S = srcInfo(q.src), ok = avail.includes(i);
        return `<button class="quote ${ok ? '' : 'locked'}" data-i="${i}" ${ok ? '' : 'disabled'}><div class="qt">“${esc(q.t)}”</div><div class="qs-src"><span class="tag t-${S.type}">${S.icon} ${esc(S.name)}</span> <small>${esc(S.role)}</small>${ok ? '' : ' <small class="lock">🔒 You did not interview / read this source</small>'}</div></button>`;
      }).join('')}</div><div class="fb"></div><div class="att"></div>`;
    if (need === 0) {
      $('.fb', host).innerHTML = `<div class="warnbox">⚠️ You did not collect any usable quotes. Your story has no sources! (Next time, interview more people.)</div><button class="btn primary" id="nx">Continue ▶</button>`;
      G.sc.quotes = 0; G.w.art.quotes = [];
      $('#nx', host).onclick = Write.next; return;
    }
    $$('.quote:not(.locked)', host).forEach((b) => b.onclick = () => {
      const i = +b.dataset.i, q = Q[i];
      if (st.chosen.length >= need || st.chosen.includes(i)) return;
      if (!q.ok) { Sound.play('bad'); b.classList.add('wrong'); b.disabled = true; st.wrongPicks++; $('.fb', host).innerHTML = `<div class="warnbox">✗ ${esc(q.why)}</div>`; if (srcInfo(q.src).cred === 0) G.sc.hoaxQuoted = true; return; }
      Sound.play('good'); b.classList.add('right'); st.chosen.push(i);
      $('.fb', host).innerHTML = `<div class="okbox">✓ Good choice (${st.chosen.length}/${need}).</div>`;
      if (st.chosen.length === need) { $$('.quote', host).forEach((x) => x.disabled = true); setTimeout(() => Write.attribution(host, need), 500); }
    });
  },
  attribution(host, need) {
    const Q = G.story.write.quotes, st = G.w.q;
    const box = $('.att', host);
    const out = [];
    const one = (n) => {
      if (n >= st.chosen.length) {
        G.sc.quotes = clamp(1 - st.wrongPicks * 0.25, 0, 1) * 0.5 + clamp(1 - st.attWrong / (st.chosen.length * 2), 0, 1) * 0.5;
        if (need < 2) G.sc.quotes *= 0.6;
        G.w.art.quotes = out;
        XP.add(Math.round(G.sc.quotes * 25));
        box.innerHTML += `<div class="okbox">✓ Sources done.</div><button class="btn primary big" id="nx">Next: copy desk ▶</button>`;
        $('#nx', host).onclick = Write.next;
        Write.side();
        return;
      }
      const q = Q[st.chosen[n]], A = q.att;
      const reported = /^reported/i.test(A.line.trim());
      const endQ = /\{q\}”\s*\.?\s*$/.test(A.line);
      const line = A.line.replace('{q}', reported || endQ ? q.t : q.t.replace(/\.$/, ',')).replace(/([.!?])”\.$/, '$1”');
      const d = document.createElement('div'); d.className = 'att-item';
      d.innerHTML = reported
        ? `<div class="att-q">Direct: “${esc(q.t)}” <small>— ${esc(srcInfo(q.src).name)}</small></div><div class="att-ask">Change it into <b>reported speech</b>:</div><div class="ck-opts col"></div>`
        : `<div class="att-q">${esc(line).replace('___', '<u>_____</u>')}</div><div class="att-ask">Complete with the right <b>saying verb</b> / attribution:</div><div class="ck-opts"></div>`;
      box.appendChild(d);
      shuffle(A.opts.map((o, j) => [o, j])).forEach(([o, j]) => {
        const b = document.createElement('button'); b.className = 'chip'; b.textContent = o;
        b.onclick = () => {
          if (j !== A.a) { Sound.play('bad'); b.classList.add('wrong'); b.disabled = true; st.attWrong++; return; }
          Sound.play('good'); b.classList.add('right'); $$('button', d).forEach((x) => x.disabled = true);
          const final = reported ? o : line.replace('___', o);
          out.push(final);
          $('.att-q', d).innerHTML = reported ? `<s>“${esc(q.t)}”</s><br>✓ ${esc(o)}` : '✓ ' + esc(final);
          one(n + 1);
        };
        $('.ck-opts', d).appendChild(b);
      });
      d.scrollIntoView({ behavior: 'smooth', block: 'center' });
    };
    one(0);
  },

  /* ---------- 5. copy desk ---------- */
  copy(host) {
    const C = G.story.write.copy;
    let wrong = 0, done = 0;
    host.innerHTML = Write.head('📚 Copy desk: use news vocabulary', 'The sub-editor marked some everyday phrases in red. Replace each one with a precise news word.', 'Sub-editor menandai beberapa frasa sehari-hari dengan merah. Ganti masing-masing dengan kata berita yang tepat.')
      + `<div class="copy">${C.map((c, i) => `<div class="cp" data-i="${i}"><div class="cp-s">${esc(c.s).replace('___', `<span class="redpen">${esc(c.plain)}</span><span class="cp-blank">_____</span>`)}</div><div class="ck-opts"></div></div>`).join('')}</div><div class="fb"></div>`;
    $$('.cp', host).forEach((row) => {
      const c = C[+row.dataset.i];
      shuffle(c.opts.map((o, j) => [o, j])).forEach(([o, j]) => {
        const b = document.createElement('button'); b.className = 'chip'; b.textContent = o;
        b.onclick = () => {
          if (j !== c.a) { Sound.play('bad'); b.classList.add('wrong'); b.disabled = true; wrong++; return; }
          Sound.play('good'); b.classList.add('right'); $$('button', row).forEach((x) => x.disabled = true);
          $('.cp-blank', row).textContent = o; $('.cp-blank', row).classList.add('ok'); row.classList.add('done');
          done++;
          if (done === C.length) {
            G.sc.copy = clamp(1 - wrong / C.length, 0, 1);
            if (!wrong) Badge.give('words');
            XP.add(Math.round(G.sc.copy * 20));
            $('.fb', host).innerHTML = `<div class="okbox">✓ The copy is clean! ${wrong ? '' : 'Perfect vocabulary!'}</div><button class="btn primary big" id="nx">Next: layout ▶</button>`;
            $('#nx', host).onclick = Write.next;
          }
        };
        $('.ck-opts', row).appendChild(b);
      });
    });
  },

  /* ---------- 6. layout ---------- */
  layout(host) {
    const s = G.story;
    const ph = s.places.filter((p) => G.photos[p.id]);
    host.innerHTML = Write.head('🖼️ Choose the front-page photo', 'Pick the photo that best shows the main event. Then send your story to print!', 'Pilih foto yang paling menggambarkan peristiwa utama. Lalu kirim beritamu ke percetakan!')
      + (ph.length ? `<div class="photos">${ph.map((p) => `<button class="polaroid" data-p="${p.id}"><div class="ph sky-${p.sky}">${FX.sceneDeco(p.sky)}${p.art}</div><small>${esc(p.photo.cap)}</small></button>`).join('')}</div>`
        : `<div class="warnbox">📷 You did not take any photos. The front page will use a plain graphic. (Next time, take photos at the scene!)</div>`)
      + `<div class="fb"></div><div class="row center"><button class="btn primary big press-btn" id="print" ${ph.length ? 'disabled' : ''}>🗞️ SEND TO PRINT</button></div>`;
    G.sc.photo = 0; G.w.art.photo = null;
    $$('.polaroid', host).forEach((b) => b.onclick = () => {
      const p = s.places.find((x) => x.id === b.dataset.p);
      $$('.polaroid', host).forEach((x) => x.classList.toggle('sel', x === b));
      G.w.art.photo = p; G.sc.photo = p.photo.fit / 2;
      Sound.play('shutter');
      $('.fb', host).innerHTML = p.photo.fit === 2 ? '<div class="okbox">✓ Perfect! This photo shows the main event.</div>' : p.photo.fit === 1 ? '<div class="okbox">👍 Related to the story, but is there a photo that shows the main event?</div>' : '<div class="warnbox">🤔 This photo does not show the main event very well.</div>';
      $('#print', host).disabled = false;
    });
    $('#print', host).onclick = () => Publish.start();
  },
};
