'use strict';
/* ============================================================
   WRITE: headline, lead (own writing), background, sources,
          copy desk (vocabulary), layout
   ============================================================ */
const STEPS = [
  { id: 'headline', icon: '🔠', name: 'Headline', goal: 'Pilih judul berita terbaik' },
  { id: 'lead', icon: '✍️', name: 'Newsworthy Event', goal: 'Tulis lead: satu kalimat, past tense, minimal 4 dari 5W+1H' },
  { id: 'background', icon: '🧱', name: 'Background Events', goal: 'Urutkan kejadian, pilih verb, buang opini' },
  { id: 'sources', icon: '🎙️', name: 'Sources', goal: 'Pilih kutipan yang benar dan penting' },
  { id: 'copy', icon: '📚', name: 'Copy Desk', goal: 'Ganti frasa merah dengan kosakata berita' },
  { id: 'layout', icon: '🖼️', name: 'Layout', goal: 'Pilih foto halaman depan, lalu cetak' },
];
/* a finished event needs a past form somewhere in the lead */
const PAST_RE = /\b(was|were|had|did|hit|cut|put|shut|spread|won|left|flew|built|made|took|gave|came|went|fell|burnt|caught|sank|got|saw|found|began|rose|held|became|brought|led|lost|ran|struck|swept|sent|broke|drove|grew|kept|told|said|blew|threw|wrote|forced|\w{2,}ed)\b/i;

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
    const wide = matchMedia('(min-width: 961px)').matches;
    UI.goal(`🎯 Langkah ${i + 1}/${STEPS.length} · ${st.goal}`);
    UI.phase(`<div class="write">
      <ol class="stepper">${STEPS.map((s, j) => `<li class="stp ${j < i ? 'done' : j === i ? 'cur' : ''}" ${j === i ? 'aria-current="step"' : ''}><span>${j < i ? '✓' : s.icon}</span><b>${s.name}</b></li>`).join('')}</ol>
      <div class="w-main"><div class="w-task"></div><details class="w-side" ${wide ? 'open' : ''}><summary>📌 My 5W+1H facts & draft</summary><div class="w-side-in"></div></details></div></div>`);
    Write.side();
    Write[st.id]($('.w-task'));
  },
  next() { Sound.play('paper'); if (G.w.step < STEPS.length - 1) Write.go(G.w.step + 1); },
  /* sidebar: the board facts + draft so far */
  side() {
    const s = G.story, B = G.board, A = G.w.art;
    const facts = WS.map((w) => `<tr><th style="color:${W_INFO[w].c}">${w.toUpperCase()}</th><td>${B.locked[w] ? esc(s.clues[Board.trueKey(w)].t) : '<i class="muted">missing</i>'}</td></tr>`).join('');
    const draft = [A.headline ? `<h4 class="dr-h">${esc(A.headline)}</h4>` : '', A.lead ? `<p><b>KOTA HARAPAN —</b> ${esc(A.lead)}</p>` : '', A.background ? `<p>${esc(A.background.join(' '))}</p>` : '', A.quotes ? A.quotes.map((q) => `<p>${esc(q)}</p>`).join('') : ''].join('');
    $('.w-side-in').innerHTML = `<div class="side-card"><h4>📌 Your 5W+1H</h4><table class="w-sum small">${facts}</table></div>
      <div class="side-card draft"><h4>📝 Draft</h4>${draft || '<p class="muted">Your story will appear here.</p>'}</div>`;
  },
  head(title, en, tr) {
    return `<h2>${title}</h2><div class="w-intro">${UI.en(en, tr)}</div>`;
  },
  /* "next step" button that brings itself into view */
  done(box, html, label) {
    box.innerHTML = `${html}<button class="btn primary big wide nx">${label}</button>`;
    const nx = $('.nx', box);
    nx.onclick = () => { if (nx.disabled) return; nx.disabled = true; Write.next(); };
    nx.focus({ preventScroll: true });
    nx.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  },
  warn(box, html) {
    box.innerHTML = `<div class="warnbox">${html}</div>`;
    box.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  },

  /* ---------- 1. headline ---------- */
  headline(host) {
    const H = G.story.write.headlines;
    let tries = 0;
    host.innerHTML = Write.head('🔠 Choose the headline', 'A good headline is short, true and catches the reader\'s eye. It uses the simple present tense and leaves out small words like “a”, “the” and “is”.', 'Judul yang baik itu singkat, benar, dan menarik perhatian. Memakai simple present dan menghilangkan kata kecil seperti “a”, “the”, dan “is”.')
      + `<div class="headlines">${shuffle(H.map((h, i) => [h, i])).map(([h, i]) => `<button class="hl" data-i="${i}">${esc(h.t)}</button>`).join('')}</div><div class="fb" aria-live="polite"></div>`;
    $$('.hl', host).forEach((b) => b.onclick = () => {
      const h = H[+b.dataset.i];
      tries++;
      const why = `${esc(h.why)}<div class="tr-always">${esc(h.whyTr)}</div>`;
      if (!h.ok) { Sound.play('bad'); b.classList.add('wrong'); b.disabled = true; Review.miss('hl:' + G.story.id); Write.warn($('.fb', host), '✗ ' + why); return; }
      Sound.play('good'); b.classList.add('right'); $$('.hl', host).forEach((x) => x.disabled = true);
      G.sc.headline = tries === 1 ? 1 : tries === 2 ? 0.5 : 0.2;
      if (tries === 1) { Badge.give('headline'); Streak.hit(); }
      XP.add(tries === 1 ? 15 : 5);
      G.w.art.headline = h.t;
      UI.stamp('APPROVED', '#2e8b57', host);
      Write.done($('.fb', host), `<div class="okbox">✓ ${why}</div>`, 'Next: the lead ▶');
      Write.side();
    });
  },

  /* ---------- 2. lead (newsworthy event) ---------- */
  detect(text) {
    const t = ' ' + text.toLowerCase().replace(/\s+/g, ' ') + ' ';
    const K = G.story.write.lead.keys;
    return WS.filter((w) => K[w].some((k) => t.includes(k.toLowerCase())));
  },
  /* problems with a lead the student wrote (empty list = accepted) */
  checkLead(v) {
    const L = G.story.write.lead, out = [];
    const words = v.split(' ').filter(Boolean).length;
    const hits = Write.detect(v);
    const p = (en, id) => out.push(`✗ ${en}<div class="tr-always">${id}</div>`);
    if (words < 10) p('Your sentence is too short (at least 10 words).', 'Kalimatmu terlalu pendek, minimal 10 kata.');
    if (words > 50) p('Too long! A lead is one clear sentence (under 50 words).', 'Terlalu panjang. Lead adalah satu kalimat yang jelas, di bawah 50 kata.');
    if (/\b(i think|in my opinion|i feel|i believe)\b/i.test(v)) p('A news item is objective. Do not write your own opinion (“I think…”).', 'Berita itu objektif. Jangan menulis pendapatmu sendiri.');
    (L.ban || []).forEach(([re, why]) => { if (new RegExp(re, 'i').test(v)) p('Your lead contains a rumour. Only write facts you have verified.', why); });
    if (words >= 5 && !PAST_RE.test(v)) p('Use the simple past tense: the event already happened (was…, were…, verb + -ed).', 'Gunakan simple past: kejadiannya sudah terjadi.');
    if (hits.length < 4) p(`You answered ${hits.length} of the 5W+1H. Add: ${WS.filter((w) => !hits.includes(w)).map((w) => '<b>' + w.toUpperCase() + '</b>').join(', ')}.`, 'Lengkapi lead-mu agar menjawab minimal 4 pertanyaan.');
    if (/[a-z]/.test(v[0] || '')) p('Start with a capital letter.', 'Awali dengan huruf kapital.');
    return out;
  },
  lead(host) {
    const L = G.story.write.lead;
    G.w.leadFails = 0;
    host.innerHTML = Write.head('✍️ Write the newsworthy event (the lead)', 'The first sentence of a news item tells the main event. Write ONE sentence in your own words. Answer at least 4 of the 5W+1H questions. Use the simple past tense.', 'Kalimat pertama berita menyampaikan peristiwa utama. Tulis SATU kalimat dengan kata-katamu sendiri. Jawab minimal 4 dari pertanyaan 5W+1H. Gunakan simple past tense.')
      + `<div class="lead-box"><label class="lead-pre" for="lead-in">KOTA HARAPAN —</label><textarea id="lead-in" rows="4" spellcheck="true" autocapitalize="sentences" enterkeyhint="done" placeholder="e.g. About 200 residents of ... were ... on ... after ..."></textarea>
        <div class="w-chips">${WS.map((w) => `<span class="wchip" data-w="${w}" style="--wc:${W_INFO[w].c}">${w.toUpperCase()}</span>`).join('')}<span class="wc-count"></span></div></div>
        <div class="row lead-actions"><button class="btn ghost" id="lead-help">🧩 Help me: build it with cards</button><button class="btn primary" id="lead-go">Submit lead ▶</button></div><div class="fb" aria-live="polite"></div>`;
    const ta = $('#lead-in', host);
    const upd = () => {
      ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 'px'; // the whole sentence stays visible
      const hits = Write.detect(ta.value);
      $$('.wchip', host).forEach((c) => { const on = hits.includes(c.dataset.w); c.classList.toggle('on', on); c.textContent = c.dataset.w.toUpperCase() + (on ? ' ✓' : ''); });
      const words = ta.value.trim().split(/\s+/).filter(Boolean).length;
      $('.wc-count', host).textContent = words + ' words';
    };
    ta.oninput = () => { upd(); if (Math.random() < 0.5) Sound.play('key'); };
    ta.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); if (!ta.readOnly) $('#lead-go', host).click(); } };
    // keep the box and the submit button above the on-screen keyboard
    ta.onfocus = () => { if (matchMedia('(pointer: coarse)').matches) setTimeout(() => { if (ta.isConnected) $('.lead-box', host).scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 350); };
    upd();
    $('#lead-help', host).onclick = () => Write.leadGuided(host);
    $('#lead-go', host).onclick = () => {
      const v = ta.value.trim().replace(/\s+/g, ' ');
      const probs = Write.checkLead(v);
      if (probs.length) {
        G.w.leadFails++; Sound.play('bad'); Streak.miss();
        ta.blur();
        Write.warn($('.fb', host), probs.join('') + (G.w.leadFails >= 2 ? '<br>💡 Stuck? Use <b>Help me</b> to build it with cards.' : ''));
        return;
      }
      const hits = Write.detect(v);
      const final = /[.!]$/.test(v) ? v : v + '.';
      G.sc.lead = { mode: 'own', hits: hits.length, score: Math.min(1, 0.7 + 0.15 * (hits.length - 4)) };
      G.w.art.lead = final;
      if (hits.length >= 5) Badge.give('own');
      XP.add(20 + hits.length * 5);
      Streak.hit();
      ta.blur();
      Sound.play('good'); UI.stamp('GREAT LEAD!', '#2e8b57', host);
      $('#lead-go', host).disabled = true; $('#lead-help', host).disabled = true; ta.readOnly = true;
      $('.lead-actions', host).classList.add('hidden');
      Write.done($('.fb', host), `<div class="okbox">✓ Your lead answers <b>${hits.map((w) => w.toUpperCase()).join(', ')}</b>.</div>
        <div class="model">📝 <b>Editor's version (for comparison):</b><br>${esc(L.model)} ${UI.say(L.model)}</div>`, 'Next: background events ▶');
      Write.side();
    };
  },
  leadGuided(host) {
    const L = G.story.write.lead;
    const cards = shuffle(L.chunks.map((c, i) => ({ t: c.t, w: c.w, i })).concat([{ t: L.decoy.t, w: 'decoy', i: -1, why: L.decoy.why }]));
    let built = [], tries = 0, locked = false;
    host.innerHTML = Write.head('🧩 Build the lead with cards', 'Tap the cards in the right order to make the first sentence. One card is a trap! Tap a placed card to take it back.', 'Ketuk kartu sesuai urutan yang benar untuk membuat kalimat pertama. Satu kartu adalah jebakan! Ketuk kartu yang sudah dipasang untuk mengambilnya kembali.')
      + `<div class="lead-build"><span class="lead-pre">KOTA HARAPAN —</span> <span class="built"></span></div><div class="chunks"></div>
      <div class="row"><button class="btn ghost" id="lb-reset">↺ Reset</button><button class="btn primary" id="lb-go">Check ▶</button></div><div class="fb" aria-live="polite"></div>`;
    const draw = () => {
      $('.built', host).innerHTML = built.map((c, n) => `<button class="chunk in" data-n="${n}">${esc(c.t)}</button>`).join(' ') || '<span class="muted">…</span>';
      $('.chunks', host).innerHTML = cards.filter((c) => !built.includes(c)).map((c) => `<button class="chunk" data-i="${cards.indexOf(c)}">${esc(c.t)}</button>`).join('');
      $$('.chunks .chunk', host).forEach((b) => b.onclick = () => { if (locked) return; built.push(cards[+b.dataset.i]); Sound.play('pin'); draw(); });
      $$('.built .chunk', host).forEach((b) => b.onclick = () => { if (locked) return; built.splice(+b.dataset.n, 1); Sound.play('click'); draw(); });
    };
    draw();
    $('#lb-reset', host).onclick = () => { built = []; draw(); };
    $('#lb-go', host).onclick = () => {
      tries++;
      const dec = built.find((c) => c.i === -1);
      if (dec) { Sound.play('bad'); Streak.miss(); Write.warn($('.fb', host), `🚫 “${esc(dec.t)}” — ${esc(dec.why)}<div class="tr-always">Itu rumor. Lead hanya berisi fakta yang sudah diverifikasi.</div>`); built = []; draw(); return; }
      const seq = built.map((c) => c.i);
      if (seq.length !== L.chunks.length || !L.orders.some((o) => o.join() === seq.join())) { Sound.play('bad'); Streak.miss(); Write.warn($('.fb', host), '✗ Not quite. Who? → What happened? → When / Where? → Why / how? Try again.<div class="tr-always">Urutannya: siapa → apa yang terjadi → kapan/di mana → mengapa/bagaimana. Pakai semua kartu kecuali jebakan.</div>'); built = []; draw(); return; }
      Sound.play('good'); locked = true;
      const text = built.map((c) => c.t).join(' ');
      G.sc.lead = { mode: 'guided', hits: 4, score: tries === 1 ? 0.5 : 0.35 };
      G.w.art.lead = /[.!]$/.test(text) ? text : text + '.';
      XP.add(10);
      $('#lb-go', host).disabled = true; $('#lb-reset', host).disabled = true;
      Write.done($('.fb', host), '<div class="okbox">✓ Good! Next time, try writing it in your own words for more points.</div>', 'Next: background events ▶');
      Write.side();
    };
  },

  /* ---------- 3. background events ---------- */
  parseVerb: verbOf,
  background(host) {
    const BG = G.story.write.background, sid = G.story.id;
    let order = shuffle(BG.map((b, i) => i));
    if (order.filter((i) => !BG[i].opinion).every((v, k, a) => !k || v > a[k - 1])) order.reverse(); // never start already solved
    const st = G.w.bg = { order, spiked: [], verbs: {}, tries: 0, verbWrong: {}, orderTries: 0, solved: false };
    host.innerHTML = Write.head('🧱 Order the background events', 'Background events explain what happened, step by step. 1) Put the sentences in time order (↑ ↓). 2) Choose the correct verb form. 3) Remove (🗑️) the sentence that is not objective.', 'Background events menjelaskan kejadian langkah demi langkah. 1) Urutkan kalimat sesuai waktu (↑ ↓). 2) Pilih bentuk kata kerja yang benar. 3) Buang (🗑️) kalimat yang tidak objektif.')
      + `<div class="bg-list"></div><div class="spike"></div><div class="row center"><button class="btn primary big" id="bg-go">Check ▶</button></div><div class="fb" aria-live="polite"></div>`;
    const opts = {};
    BG.forEach((b, i) => { if (!b.opinion) opts[i] = shuffle(verbOf(b.t).opts); });
    const draw = (marks = {}) => {
      $('.bg-list', host).innerHTML = st.order.map((i, pos) => {
        const b = BG[i];
        let body;
        if (b.opinion) body = esc(b.t);
        else {
          const p = verbOf(b.t);
          body = `${esc(p.before)}<select data-i="${i}" class="${marks['v' + i] || ''}" aria-label="Verb for sentence ${pos + 1}"><option value="">▾ verb</option>${opts[i].map((o) => `<option ${st.verbs[i] === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>${esc(p.after)}`;
        }
        return `<div class="bg-row ${marks['o' + i] || ''}"><span class="num">${pos + 1}</span><div class="bg-t">${body}${marks['v' + i] === 'bad' && st.verbs[i] ? `<div class="bg-tip">💡 ${esc(b.tip)}</div>` : ''}${marks['v' + i] === 'good' ? ' <span class="bg-ok">✓</span>' : ''}</div>
          <div class="bg-btns"><button data-up="${pos}" ${pos === 0 ? 'disabled' : ''} aria-label="Move up">↑</button><button data-dn="${pos}" ${pos === st.order.length - 1 ? 'disabled' : ''} aria-label="Move down">↓</button><button data-rm="${pos}" title="Remove" aria-label="Remove sentence">🗑️</button></div></div>`;
      }).join('');
      $('.spike', host).innerHTML = st.spiked.length ? `<div class="spike-h">🗑️ Removed (tap to put back)</div>` + st.spiked.map((i) => `<button class="spiked" data-back="${i}">${esc(BG[i].opinion ? BG[i].t : BG[i].t.replace(/\{([^|}]+)[^}]*\}/, '___'))}</button>`).join('') : '';
      $$('select', host).forEach((s) => s.onchange = () => { st.verbs[s.dataset.i] = s.value; Sound.play('click'); s.className = ''; });
      const move = (p, d) => { [st.order[p + d], st.order[p]] = [st.order[p], st.order[p + d]]; Sound.play('click'); draw(); const again = $(`[data-${d < 0 ? 'up' : 'dn'}="${p + d}"]`, host); if (again && !again.disabled) again.focus({ preventScroll: true }); };
      $$('[data-up]', host).forEach((b) => b.onclick = () => move(+b.dataset.up, -1));
      $$('[data-dn]', host).forEach((b) => b.onclick = () => move(+b.dataset.dn, 1));
      $$('[data-rm]', host).forEach((b) => b.onclick = () => { const p = +b.dataset.rm; st.spiked.push(st.order.splice(p, 1)[0]); Sound.play('paper'); draw(); });
      $$('[data-back]', host).forEach((b) => b.onclick = () => { if (st.solved) return; const i = +b.dataset.back; st.spiked = st.spiked.filter((x) => x !== i); st.order.push(i); Sound.play('click'); draw(); });
    };
    draw();
    $('#bg-go', host).onclick = () => {
      const probs = [], marks = {};
      const p = (en, id) => probs.push(`✗ ${en}<div class="tr-always">${id}</div>`);
      const opIdx = BG.findIndex((b) => b.opinion);
      const opinionsIn = st.order.filter((i) => BG[i].opinion);
      const trueOut = st.spiked.filter((i) => !BG[i].opinion);
      if (trueOut.length) p('You removed a factual sentence. Put it back!', 'Kamu membuang kalimat fakta. Kembalikan!');
      if (opinionsIn.length) { p('One sentence is an <b>opinion</b>, not a fact. Remove it with 🗑️.', 'Ada satu kalimat opini. Buang dengan tombol 🗑️.'); opinionsIn.forEach((i) => marks['o' + i] = 'bad'); }
      let verbBad = 0, missing = 0;
      st.order.forEach((i) => {
        if (BG[i].opinion) return;
        const v = st.verbs[i], right = verbOf(BG[i].t).opts[0];
        if (!v) { missing++; marks['v' + i] = 'bad'; } else if (v !== right) { verbBad++; marks['v' + i] = 'bad'; if (!st.verbWrong[i]) Review.miss(`bg:${sid}:${i}`); st.verbWrong[i] = true; } else marks['v' + i] = 'good';
      });
      if (missing) p(`Choose a verb in ${missing} sentence${missing > 1 ? 's' : ''}.`, 'Pilih kata kerja di setiap kalimat.');
      if (verbBad) p(`${verbBad} verb form${verbBad > 1 ? 's are' : ' is'} wrong. Read the tip under the sentence.`, 'Baca petunjuk 💡 di bawah kalimat yang merah.');
      const facts = st.order.filter((i) => !BG[i].opinion);
      const orderOk = !trueOut.length && facts.every((v, k) => k === 0 || v > facts[k - 1]);
      if (!missing && !trueOut.length) {
        st.orderTries++;
        if (!orderOk) { p('The order is not right yet. Look for time words: <i>first, at 2 a.m., later, by 4 a.m., now…</i>', 'Urutannya belum tepat. Perhatikan penanda waktu.'); facts.forEach((v, k) => { if (k > 0 && v < facts[k - 1]) marks['o' + v] = 'bad'; }); Streak.miss(); }
      }
      if (probs.length) { Sound.play('bad'); draw(marks); Write.warn($('.fb', host), probs.join('')); return; }
      Sound.play('good');
      st.solved = true;
      const nVerb = facts.length;
      const verbScore = (nVerb - Object.keys(st.verbWrong).length) / nVerb;
      const orderScore = st.orderTries === 1 ? 1 : st.orderTries === 2 ? 0.6 : 0.3;
      G.sc.bgVerbs = verbScore; G.sc.bgOrder = orderScore;
      if (verbScore === 1 && orderScore === 1) Streak.hit();
      XP.add(Math.round(10 + 10 * verbScore + 10 * orderScore));
      G.w.art.background = facts.map((i) => BG[i].t.replace(/\{([^|}]+)[^}]*\}/, '$1'));
      draw(Object.fromEntries(facts.map((i) => ['v' + i, 'good'])));
      $$('button, select', $('.bg-list', host)).forEach((x) => x.disabled = true);
      UI.stamp('IN ORDER', '#2e8b57', host);
      $('#bg-go', host).disabled = true;
      Write.done($('.fb', host), `<div class="okbox">✓ Clear, factual and in time order. ${opIdx >= 0 ? esc(BG[opIdx].why) : ''}</div>`, 'Next: sources ▶');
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
    // usable and unusable quotes are mixed; sources the student never met go last
    const order = shuffle(avail).concat(Q.map((q, i) => i).filter((i) => !avail.includes(i)));
    host.innerHTML = Write.head('🎙️ Choose your sources', `A news item ends with comments from sources. Choose the ${need === 1 ? 'best quote' : need + ' best quotes'}: they must be true, important and from people you really interviewed.`, 'Berita diakhiri dengan komentar narasumber. Pilih kutipan terbaik: harus benar, penting, dan dari orang yang benar-benar kamu wawancarai.')
      + `<div class="quotes">${order.map((i) => {
        const q = Q[i], S = srcInfo(q.src), ok = avail.includes(i);
        return `<button class="quote ${ok ? '' : 'locked'}" data-i="${i}" ${ok ? '' : 'disabled'}><span class="qt">“${esc(q.t)}”</span><span class="qs-src"><span class="tag t-${S.type}">${S.icon} ${esc(S.name)}</span> <small>${esc(S.role)}</small>${ok ? '' : ' <small class="lock">🔒 You did not interview / read this source</small>'}</span></button>`;
      }).join('')}</div><div class="fb" aria-live="polite"></div><div class="att"></div>`;
    if (need === 0) {
      G.sc.quotes = 0; G.w.art.quotes = [];
      Write.done($('.fb', host), '<div class="warnbox">⚠️ You did not collect any usable quotes. Your story has no sources! (Next time, interview more people.)</div>', 'Continue ▶');
      return;
    }
    $$('.quote:not(.locked)', host).forEach((b) => b.onclick = () => {
      const i = +b.dataset.i, q = Q[i];
      if (st.chosen.length >= need || st.chosen.includes(i)) return;
      if (!q.ok) { Sound.play('bad'); b.classList.add('wrong'); b.disabled = true; st.wrongPicks++; Review.miss(`quote:${G.story.id}:${i}`); Write.warn($('.fb', host), `✗ ${esc(q.why)}<div class="tr-always">${esc(q.whyTr)}</div>`); if (srcInfo(q.src).cred === 0) G.sc.hoaxQuoted = true; return; }
      Sound.play('good'); b.classList.add('right'); st.chosen.push(i); Streak.hit();
      $('.fb', host).innerHTML = `<div class="okbox">✓ Good choice (${st.chosen.length}/${need}).</div>`;
      if (st.chosen.length === need) { $$('.quote', host).forEach((x) => x.disabled = true); Run.later(() => Write.attribution(host, need), 500); }
    });
  },
  attribution(host, need) {
    const Q = G.story.write.quotes, st = G.w.q;
    const box = $('.att', host);
    if (!box) return;
    const out = [];
    const one = (n) => {
      if (n >= st.chosen.length) {
        G.sc.quotes = clamp(1 - st.wrongPicks * 0.25, 0, 1) * 0.5 + clamp(1 - st.attWrong / (st.chosen.length * 2), 0, 1) * 0.5;
        if (need < 2) G.sc.quotes *= 0.6;
        G.w.art.quotes = out;
        XP.add(Math.round(G.sc.quotes * 25));
        const end = document.createElement('div'); box.appendChild(end);
        Write.done(end, '<div class="okbox">✓ Sources done.</div>', 'Next: copy desk ▶');
        Write.side();
        return;
      }
      const qi = st.chosen[n], q = Q[qi], A = q.att;
      const { reported, line } = attParts(q);
      let missed = false;
      const d = document.createElement('div'); d.className = 'att-item';
      d.innerHTML = (reported
        ? `<div class="att-q">Direct: “${esc(q.t)}” <small>— ${esc(srcInfo(q.src).name)}</small></div><div class="att-ask">Change it into <b>reported speech</b>:</div><div class="ck-opts col"></div>`
        : `<div class="att-q">${esc(line).replace('___', '<u>_____</u>')}</div><div class="att-ask">Complete with the right <b>saying verb</b> / attribution:</div><div class="ck-opts"></div>`) + '<div class="att-fb" aria-live="polite"></div>';
      box.appendChild(d);
      shuffle(A.opts.map((o, j) => [o, j])).forEach(([o, j]) => {
        const b = document.createElement('button'); b.className = 'chip'; b.textContent = o;
        b.onclick = () => {
          if (j !== A.a) { Sound.play('bad'); b.classList.add('wrong'); b.disabled = true; st.attWrong++; missed = true; Review.miss(`qt:${G.story.id}:${qi}`); $('.att-fb', d).innerHTML = `<div class="warnbox">${Explain.saying(A, j)}</div>`; return; }
          Sound.play('good'); b.classList.add('right'); $$('button', d).forEach((x) => x.disabled = true);
          if (!missed) Streak.hit();
          $('.att-fb', d).innerHTML = '';
          const final = reported ? o : line.replace('___', o);
          out.push(final);
          $('.att-q', d).innerHTML = reported ? `<s>“${esc(q.t)}”</s><br>✓ ${esc(o)}` : '✓ ' + esc(final);
          $('.ck-opts', d).classList.add('hidden'); $('.att-ask', d).classList.add('hidden');
          one(n + 1);
        };
        $('.ck-opts', d).appendChild(b);
      });
      d.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    };
    one(0);
  },

  /* ---------- 5. copy desk ---------- */
  copy(host) {
    const C = G.story.write.copy;
    let wrong = 0, done = 0;
    host.innerHTML = Write.head('📚 Copy desk: use news vocabulary', 'The sub-editor marked some everyday phrases in red. Replace each one with a precise news word.', 'Sub-editor menandai beberapa frasa sehari-hari dengan merah. Ganti masing-masing dengan kata berita yang tepat.')
      + `<div class="copy">${C.map((c, i) => `<div class="cp" data-i="${i}"><div class="cp-s">${esc(c.s).replace('___', `<span class="redpen">${esc(c.plain)}</span><span class="cp-blank">_____</span>`)}</div><div class="ck-opts"></div><div class="cp-fb" aria-live="polite"></div></div>`).join('')}</div><div class="fb"></div>`;
    $$('.cp', host).forEach((row) => {
      const i = +row.dataset.i, c = C[i];
      let missed = false;
      shuffle(c.opts.map((o, j) => [o, j])).forEach(([o, j]) => {
        const b = document.createElement('button'); b.className = 'chip'; b.textContent = o;
        b.onclick = () => {
          if (j !== c.a) { Sound.play('bad'); b.classList.add('wrong'); b.disabled = true; wrong++; missed = true; Review.miss(`cp:${G.story.id}:${i}`); $('.cp-fb', row).innerHTML = `<div class="warnbox">${Explain.copy(c, j)}</div>`; return; }
          Sound.play('good'); b.classList.add('right'); $$('button', row).forEach((x) => x.disabled = true);
          if (!missed) Streak.hit();
          $('.cp-fb', row).innerHTML = `<div class="tr-always">✓ <b>${esc(o)}</b> = ${esc(c.optsTr[j])}</div>`;
          $('.cp-blank', row).textContent = o; $('.cp-blank', row).classList.add('ok'); row.classList.add('done');
          $('.redpen', row).classList.add('gone');
          $('.ck-opts', row).classList.add('hidden');
          done++;
          if (done === C.length) {
            G.sc.copy = clamp(1 - wrong / C.length, 0, 1);
            if (!wrong) Badge.give('words');
            XP.add(Math.round(G.sc.copy * 20));
            Write.done($('.fb', host), `<div class="okbox">✓ The copy is clean! ${wrong ? '' : 'Perfect vocabulary!'}</div>`, 'Next: layout ▶');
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
      + (ph.length ? `<div class="photos">${ph.map((p) => `<button class="polaroid" data-p="${p.id}" aria-pressed="false"><span class="ph">${Art.place(s.id, p)}</span><small>${esc(p.photo.cap)}</small></button>`).join('')}</div>`
        : `<div class="warnbox">📷 You did not take any photos. The front page will use a plain graphic. (Next time, take photos at the scene!)</div>`)
      + `<div class="fb" aria-live="polite"></div><div class="row center"><button class="btn primary big press-btn" id="print" ${ph.length ? 'disabled' : ''}>🗞️ SEND TO PRINT</button></div>`;
    G.sc.photo = 0; G.w.art.photo = null;
    $$('.polaroid', host).forEach((b) => b.onclick = () => {
      const p = s.places.find((x) => x.id === b.dataset.p);
      $$('.polaroid', host).forEach((x) => { x.classList.toggle('sel', x === b); x.setAttribute('aria-pressed', x === b); });
      G.w.art.photo = p; G.sc.photo = p.photo.fit / 2;
      Sound.play('shutter');
      $('.fb', host).innerHTML = p.photo.fit === 2 ? '<div class="okbox">✓ Perfect! This photo shows the main event.<div class="tr-always">Sempurna: foto ini menunjukkan peristiwa utama.</div></div>' : p.photo.fit === 1 ? '<div class="okbox">👍 Related to the story, but is there a photo that shows the main event?<div class="tr-always">Berhubungan, tetapi adakah foto yang menunjukkan peristiwa utama?</div></div>' : '<div class="warnbox">🤔 This photo does not show the main event very well.<div class="tr-always">Foto ini kurang menunjukkan peristiwa utama.</div></div>';
      $('#print', host).disabled = false;
      $('#print', host).scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    });
    $('#print', host).onclick = () => { $('#print', host).disabled = true; Publish.start(); };
  },
};
