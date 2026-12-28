'use strict';
/* ============================================================
   FIELD: city map, travel, interviews, documents, photos, notebook
   ============================================================ */
const COST = { question: 8, doc: 10, photo: 5, wrong: 5 };
const HQ = { id: 'hq', name: 'Harapan Herald Newsroom', short: 'Newsroom', icon: '🏢', x: 50, y: 52 };

const Field = {
  iv: null,
  start() {
    G.phase = 'field';
    G.loc = 'hq';
    G.view = 'map';
    Music.stop(); Music.start('field');
    UI.phase('');
    Field.render();
    FX.banner('ON ASSIGNMENT', 'Field Investigation', 'Deadline ' + clock(G.story.deadline) + ' · find the 5W+1H', '#c8102e');
  },
  place(id) { return id === 'hq' ? HQ : G.story.places.find((p) => p.id === id); },
  travelCost(a, b) {
    const d = Math.hypot(a.x - b.x, (a.y - b.y) * 0.64);
    return Math.max(10, Math.round((10 + d * 1.1) / 5) * 5);
  },
  spend(min) {
    const before = G.time;
    G.time += min;
    HUD.update();
    const left = G.story.deadline - G.time;
    if (before < G.story.deadline - 60 && left <= 60 && left > 0) UI.toast('⏰ Only <b>' + dur(left) + '</b> left before the deadline!', 'warn');
    if (G.time >= G.story.deadline && G.phase === 'field') { Field.deadlineHit(); return false; }
    return true;
  },
  deadlineHit() {
    G.phase = 'late'; G.late = true; G.time = G.story.deadline;
    HUD.update();
    Field.stopTravel();
    UI.close();
    Sound.play('ring');
    UI.goal('⏰ Tenggat! Kembali ke kantor redaksi');
    Run.later(() => {
      const c = UI.modal(`<div class="call">${avatar(EDITOR.look, { bg: '#f1e7d2' })}<div><h3>📞 The editor is calling…</h3>${UI.en('It is ' + clock(G.story.deadline) + ' — deadline! Stop everything and come back to the newsroom NOW. We will write with what you have.', 'Sudah tenggat! Hentikan semuanya dan kembali ke kantor SEKARANG. Kita tulis dengan bahan yang ada.')}</div></div><button class="btn primary big wide" id="late-go">Back to the newsroom ▶</button>`, { close: false });
      $('#late-go', c).onclick = () => { UI.close(); Desk.back(); };
    }, 300);
  },

  /* the line under the HUD: which questions already have a fact, and the sources */
  goal() {
    const s = G.story, n = Object.keys(G.talked).length;
    const official = Object.keys(G.talked).some((k) => s.sources[k].type === 'official');
    const has = (w) => Object.keys(G.clues).some((k) => s.clues[k].w === w);
    UI.goal(`<span class="g-lbl">🎯 Cari</span><span class="g-ws">${WS.map((w) => `<i class="${has(w) ? 'on' : ''}" style="--wc:${W_INFO[w].c}">${w}${has(w) ? ' ✓' : ''}</i>`).join('')}</span><span class="g-src ${n >= 3 ? 'ok' : ''}">🎙️ ${n}/3</span><span class="g-src ${official ? 'ok' : ''}">🏛️ ${official ? '✓' : '✗'}</span>`);
  },

  render() {
    const s = G.story, here = Field.place(G.loc);
    UI.phase(`
      <div class="field" data-view="${G.view}">
        <div class="view-tabs" role="tablist">
          <button role="tab" data-v="map" aria-selected="${G.view === 'map'}">🗺️ Peta</button>
          <button role="tab" data-v="loc" aria-selected="${G.view === 'loc'}">${here.icon} ${esc(here.short || here.name)}</button></div>
        <div class="map-wrap"><div class="map">${CITY_MAP}<div class="map-sky" aria-hidden="true"><i></i><i></i><i></i></div><div class="pins"></div><div id="car"><span class="car-av">${avatar(myLook(), { bg: '#dfe7f2' })}</span><span class="car-e">${Art.car()}</span></div></div>
          <div class="map-legend">Tap a place on the map to travel there. Travel, interviews and reading cost time.<div class="tr">Ketuk tempat di peta untuk pergi. Perjalanan, wawancara, dan membaca memakan waktu.</div></div>
          <div class="place-list"></div></div>
        <aside class="loc-panel"></aside>
      </div>`);
    const pins = $('.pins'), list = $('.place-list');
    [HQ].concat(s.places).forEach((p) => {
      const b = document.createElement('button');
      const done = p.id !== 'hq' && Field.placeDone(p);
      b.className = 'pin' + (p.id === 'hq' ? ' hq' : '') + (p.y > 70 ? ' up' : '') + (G.visited[p.id] ? ' visited' : '') + (p.id === G.loc ? ' here' : '');
      b.style.left = p.x + '%'; b.style.top = p.y + '%';
      const cost = p.id === G.loc ? '' : Field.travelCost(here, p);
      b.innerHTML = `<span class="pin-i"><em>${p.icon}</em></span><span class="pin-n"><span class="full">${esc(p.name)}</span><span class="short">${esc(p.short || p.name)}</span>${done ? ' ✓' : ''}</span>${cost ? `<span class="pin-t">${cost} min</span>` : ''}`;
      b.setAttribute('aria-label', p.name + (cost ? ', ' + cost + ' minutes' : ', you are here'));
      b.onclick = () => Field.goto(p.id);
      pins.appendChild(b);
      const row = document.createElement('button');
      row.className = 'place-row' + (p.id === G.loc ? ' here' : '') + (done ? ' done' : '');
      row.innerHTML = `<span class="pr-art">${Art.place(s.id, p)}</span><span class="pr-n"><b>${esc(p.name)}</b><small>${p.id === G.loc ? '📍 You are here' : '🚗 ' + cost + ' min'}${p.id !== 'hq' ? ` · ${p.people.length} 🎙️ ${p.docs.length ? p.docs.length + ' 📄' : ''}` : ` · ${s.hq.docs.length} 📄 trending post`}</small></span><span class="pr-ok">${done ? '✓' : '›'}</span>`;
      row.onclick = () => (p.id === G.loc ? Field.view('loc') : Field.goto(p.id));
      list.appendChild(row);
    });
    const car = $('#car'); car.style.left = here.x + '%'; car.style.top = here.y + '%';
    $$('.view-tabs button').forEach((b) => b.onclick = () => { Sound.play('click'); Field.view(b.dataset.v); });
    Field.goal();
    Field.panel();
  },
  view(v) {
    G.view = v;
    const f = $('.field'); if (!f) return;
    f.dataset.view = v;
    $$('.view-tabs button').forEach((b) => b.setAttribute('aria-selected', b.dataset.v === v));
    $('#phase').scrollTop = 0;
  },
  placeDone(p) {
    return p.people.every((k) => G.talked[k]) && p.docs.every((k) => G.docs[k]) && (!p.photo || G.photos[p.id]);
  },
  goto(id) {
    if (G.phase !== 'field' || G.moving) return;
    if (id === G.loc) return;
    const a = Field.place(G.loc), b = Field.place(id), cost = Field.travelCost(a, b);
    if (id === 'hq') { Field.askReturn(); return; }
    Field.travel(b, cost, () => { G.loc = id; G.visited[id] = true; G.view = 'loc'; Field.render(); });
  },
  stopTravel() {
    clearInterval(Field.iv); Field.iv = null;
    if (G) G.moving = false;
  },
  travel(b, cost, done) {
    G.moving = true;
    Field.view('map'); // watch the car drive
    $('.field').classList.add('moving');
    const car = $('#car');
    Sound.play('car');
    car.classList.add('drive');
    $('.car-e', car).style.transform = `scaleX(${b.x < parseFloat(car.style.left) ? -1 : 1})`;
    requestAnimationFrame(() => { car.style.left = b.x + '%'; car.style.top = b.y + '%'; });
    const t0 = G.time, steps = 10, run = G;
    let i = 0;
    Field.iv = setInterval(() => {
      if (G !== run) { Field.stopTravel(); return; }
      i++; G.time = t0 + Math.round(cost * i / steps); HUD.update(); Sound.play('tick');
      if (i >= steps) {
        G.time = t0; car.classList.remove('drive'); Field.stopTravel();
        const f = $('.field'); if (f) f.classList.remove('moving');
        if (Field.spend(cost)) done();
      }
    }, 90);
  },
  askReturn() {
    if (G.moving) return;
    const s = G.story, n = Object.keys(G.talked).length;
    const official = Object.keys(G.talked).some((k) => s.sources[k].type === 'official');
    const cost = Field.travelCost(Field.place(G.loc), HQ);
    const warn = [];
    if (n < 3) warn.push('You have only interviewed <b>' + n + '</b> source' + (n === 1 ? '' : 's') + ' (the editor wants at least 3).');
    if (!official) warn.push('You have not talked to an <b>official</b> source yet.');
    const missing = WS.filter((w) => !Object.keys(G.clues).some((k) => s.clues[k].w === w));
    if (missing.length) warn.push('No fact yet for: <b>' + missing.map((w) => w.toUpperCase()).join(', ') + '</b>.');
    const c = UI.modal(`<h3>🏢 Return to the newsroom?</h3><p>The trip takes <b>${cost} min</b>. After that, the field work is over and you start writing.</p>
      <div class="tr-always">Setelah kembali, liputan lapangan selesai dan kamu mulai menulis.</div>
      ${warn.length ? `<div class="warnbox">${warn.map((w) => '⚠️ ' + w).join('<br>')}</div>` : '<div class="okbox">✅ You have enough sources. Good work!</div>'}
      <div class="row"><button class="btn ghost" id="r-no">Keep investigating</button><button class="btn primary" id="r-yes">Go back & write ▶</button></div>`);
    $('#r-no', c).onclick = () => UI.close();
    $('#r-yes', c).onclick = () => {
      if (G.moving) return;
      UI.close();
      if (G.loc === 'hq') { G.phase = 'desk'; Desk.back(); return; }
      Field.travel(HQ, cost, () => { G.loc = 'hq'; G.phase = 'desk'; Desk.back(); });
    };
  },

  panel() {
    const s = G.story, p = Field.place(G.loc), host = $('.loc-panel');
    if (!host) return;
    let html = `<div class="scene">${Art.place(s.id, p)}<h2>${p.icon} ${esc(p.name)}</h2></div>`;
    if (p.id === 'hq') {
      html += `<div class="loc-desc">${UI.en('The newsroom is busy. Phones ring and screens show what people are posting online.', 'Ruang redaksi sibuk. Telepon berdering dan layar menampilkan unggahan orang-orang di internet.')}</div>`;
      html += Field.itemsHTML([], s.hq.docs || []);
      html += `<div class="hint">👉 Choose a place on the map to start your investigation.<div class="tr">Pilih tempat di peta untuk mulai menyelidiki.</div></div>`;
      html += `<button class="btn primary wide to-map">🗺️ Open the map</button>`;
    } else {
      html += `<div class="loc-desc">${UI.en(p.desc, p.descTr)}</div>`;
      html += Field.itemsHTML(p.people, p.docs);
      if (p.photo) html += G.photos[p.id] ? `<div class="item done"><span class="thumb">${Art.place(s.id, p)}</span><div><b>📷 Photo taken</b><small>${esc(p.photo.cap)}</small></div></div>`
        : `<button class="item photo-btn"><span class="ii">📷</span><div><b>Take a photo</b><small>For the front page · ${COST.photo} min</small></div></button>`;
      html += `<button class="btn wide to-map">🗺️ Go to another place</button><button class="btn primary wide back-btn">🏢 Return to newsroom & write</button>`;
    }
    host.innerHTML = html;
    $$('.item[data-src]', host).forEach((b) => b.onclick = () => { if (!G.moving) Interview.open(b.dataset.src); });
    $$('.item[data-doc]', host).forEach((b) => b.onclick = () => { if (!G.moving) Docs.open(b.dataset.doc); });
    const ph = $('.photo-btn', host); if (ph) ph.onclick = () => Field.photo(p);
    const bk = $('.back-btn', host); if (bk) bk.onclick = () => Field.askReturn();
    const tm = $('.to-map', host); if (tm) tm.onclick = () => Field.view('map');
  },
  itemsHTML(people, docs) {
    const s = G.story;
    let h = '';
    people.forEach((k) => {
      const p = s.sources[k], T = SOURCE_TYPES[p.type];
      const asked = Object.keys(G.asked[k] || {}).length;
      h += `<button class="item person ${asked === p.qs.length ? 'done' : ''}" data-src="${k}"><span class="face">${avatar(p.look, { bg: '#efe3c8' })}</span>
        <div><b>${esc(p.name)}</b><small>${esc(p.role)}</small><span class="tag t-${p.type}">${T.icon} ${T.name}</span></div>
        <span class="st">${asked ? asked + '/' + p.qs.length : '💬'}</span></button>`;
    });
    docs.forEach((k) => {
      const d = s.docs[k], K = DOC_KINDS[d.kind];
      h += `<button class="item doc ${G.docs[k] ? 'done' : ''}" data-doc="${k}"><span class="ii">${K.icon}</span>
        <div><b>${esc(d.title)}</b><small>${esc(K.name)} · ${esc(d.from)}</small></div><span class="st">${G.docs[k] ? '✓' : G.docOpened[k] ? '…' : COST.doc + 'm'}</span></button>`;
    });
    return h;
  },
  photo(p) {
    if (G.moving || G.photos[p.id] || !Field.spend(COST.photo)) return;
    G.photos[p.id] = true;
    Sound.play('shutter'); UI.flash('#fff');
    UI.toast(`📷 Photo saved: <i>${esc(p.photo.cap)}</i>`);
    Field.refresh();
  },
  /* redraw the panel and pins without losing the scroll position */
  refresh() {
    if (G.phase !== 'field') return;
    const y = $('#phase').scrollTop, py = ($('.loc-panel') || {}).scrollTop || 0;
    Field.render();
    $('#phase').scrollTop = y; const lp = $('.loc-panel'); if (lp) lp.scrollTop = py;
  },

  addClue(key, giver) {
    const c = G.story.clues[key]; if (!c) return;
    const had = G.clues[key];
    if (!had) {
      G.clues[key] = [giver];
      Sound.play('clue');
      UI.toast(`📌 <b>New fact</b> in your notebook:<br><i>${esc(c.t)}</i>`, 'clue');
      XP.add(5);
    } else if (!had.includes(giver)) {
      had.push(giver);
      UI.toast(`✅ <b>Confirmed</b> by a second source:<br><i>${esc(c.t)}</i>`, 'clue');
      XP.add(3);
    }
    HUD.update();
    if (G.phase === 'field') Field.goal();
  },
};

/* ---------------- interviews ---------------- */
// voice of an interview source: female only when the portrait is female
const srcG = (p) => (p.look && p.look.fem ? 'f' : 'm');

const Interview = {
  open(k) {
    const s = G.story, p = s.sources[k], T = SOURCE_TYPES[p.type];
    const c = UI.modal(`<div class="iv">
      <div class="iv-head"><div class="iv-face">${avatar(p.look, { bg: '#efe3c8' })}</div>
        <div><h3>${esc(p.name)}</h3><div class="sub">${esc(p.role)}</div><span class="tag t-${p.type}">${T.icon} ${T.name} · ${esc(T.id)}</span></div></div>
      <div class="bubble">${UI.en(p.greet.t, p.greet.tr)} ${UI.say(p.greet.t, srcG(p))}</div>
      <div class="iv-help">Read the goal, tap a question, and complete it. Each question takes <b>${COST.question} min</b>; a wrong word costs ${COST.wrong} min.<div class="tr">Baca tujuannya, ketuk pertanyaan, lalu lengkapi dengan kata yang tepat.</div></div>
      <div class="qs"></div><button class="btn wide" id="iv-done">✓ Finish the interview</button></div>`, { cls: 'wide', onClose: () => Field.refresh() });
    $('#iv-done', c).onclick = () => UI.close();
    Interview.list(k, c);
  },
  list(k, c) {
    const p = G.story.sources[k], box = $('.qs', c);
    box.innerHTML = '';
    p.qs.forEach((q, i) => {
      const done = G.asked[k] && G.asked[k][i];
      const d = document.createElement('div'); d.className = 'q' + (done ? ' done' : '');
      const filled = q.q.replace('___', `<u>${done ? esc(q.opts[q.a]) : '_____'}</u>`);
      d.innerHTML = `<button class="q-text" ${done ? 'disabled' : 'aria-expanded="false"'}><span class="need">🎯 Cari tahu: ${esc(q.need)}</span><span class="q-s">${done ? '✓' : '❓'} ${filled}</span></button>` +
        (done ? `<div class="reply">${UI.en(q.r, q.tr)} ${UI.say(q.r, srcG(p))}${q.clue ? '<span class="got">📌 fact</span>' : ''}${q.waste ? '<span class="got waste">✗ not useful</span>' : ''}</div>`
          : `<div class="opts hidden"></div><div class="q-fb" aria-live="polite"></div>`);
      box.appendChild(d);
      if (done) return;
      const opts = $('.opts', d), head = $('.q-text', d);
      head.onclick = (e) => {
        if (e.detail > 1) return; // a double tap would open and close again
        $$('.q .opts', box).forEach((o) => { if (o !== opts) { o.classList.add('hidden'); o.previousElementSibling.setAttribute('aria-expanded', 'false'); } });
        opts.classList.toggle('hidden'); head.setAttribute('aria-expanded', !opts.classList.contains('hidden')); Sound.play('click');
        d.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      };
      shuffle(q.opts.map((o, j) => [o, j])).forEach(([o, j]) => {
        const b = document.createElement('button'); b.className = 'chip'; b.textContent = o;
        b.onclick = () => Interview.ask(k, i, j, b, c, d);
        opts.appendChild(b);
      });
    });
    const left = p.qs.filter((q, i) => !(G.asked[k] && G.asked[k][i])).length;
    if (!left) box.insertAdjacentHTML('beforeend', '<div class="okbox">✓ You asked every question.</div>');
  },
  ask(k, i, j, btn, c, row) {
    if (G.phase !== 'field' || (G.asked[k] && G.asked[k][i])) return;
    const s = G.story, q = s.sources[k].qs[i], tried = k + i;
    if (j !== q.a) {
      btn.classList.add('wrong'); btn.disabled = true; Sound.play('bad');
      G.sc.qWrong++; G.qTried[tried] = true;
      Review.miss(`q:${s.id}:${k}:${i}`);
      $('.q-fb', row).innerHTML = `<div class="warnbox">${Explain.question(q.opts[j], q.need)} <small>(−${COST.wrong} min)</small></div>`;
      row.classList.add('shake'); setTimeout(() => row.classList.remove('shake'), 400);
      Field.spend(COST.wrong);
      return;
    }
    if (!Field.spend(COST.question)) return;
    Sound.play('good');
    G.asked[k] = G.asked[k] || {}; G.asked[k][i] = true;
    G.talked[k] = true;
    G.sc.qRight++;
    XP.add(2);
    if (!G.qTried[tried]) Streak.hit();
    Interview.list(k, c);
    const r = $$('.q', c)[i];
    typeIn($('.reply .en', r));
    if (Save.data.settings.voice) Voice.say(q.r, undefined, undefined, srcG(s.sources[k]));
    r.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    if (q.clue) Field.addClue(q.clue, k);
    if (q.waste) UI.toast('😅 That question did not help your story.', 'bad');
    Field.goal();
  },
};

/* ---------------- documents ---------------- */
const Docs = {
  render(d) {
    const lines = d.body.split('\n');
    const trLines = (d.tr || '').split('\n');
    if (d.kind === 'social') {
      return `<div class="doc-social"><div class="sp-head"><span class="sp-av">${esc(d.from.replace('@', '').slice(0, 1).toUpperCase())}</span><div><b>${esc(d.from)}</b><small>${esc(d.time || '')} · 🌐</small></div><span class="sp-badge">unverified</span></div>
        <div class="sp-body">${Rich.html(d.body)}</div><div class="tr">${esc(d.tr)}</div>${d.meta ? `<div class="sp-meta">${esc(d.meta)}</div>` : ''}<div class="sp-act">♡ Like · 💬 Comment · ↗ Share</div></div>`;
    }
    if (d.kind === 'chat') {
      return `<div class="doc-chat"><div class="ch-head">💬 ${esc(d.title)} <small>${esc(d.from)}</small></div>${lines.filter((l) => l.trim()).map((l, n) => {
        const m = l.match(/^([^:]{1,30}):\s*(.*)$/); const who = m ? m[1] : ''; const msg = m ? m[2] : l;
        return `<div class="ch-msg ${n % 2 ? 'me' : ''}">${who ? `<b>${esc(who)}</b>` : ''}${Rich.html(msg)}</div>`;
      }).join('')}<div class="tr">${esc(d.tr).replace(/\n/g, '<br>')}</div></div>`;
    }
    const cls = { press: 'doc-press', notice: 'doc-notice', report: 'doc-report', email: 'doc-email', letter: 'doc-letter' }[d.kind];
    return `<div class="${cls} paper"><div class="dp-from">${esc(d.from)}</div><h3>${esc(d.title)}</h3>${d.time ? `<div class="dp-time">${esc(d.time)}</div>` : ''}
      <div class="dp-body">${lines.map((l) => l.trim() ? `<p>${Rich.html(l)}</p>` : '').join('')}</div><div class="tr">${trLines.map((l) => esc(l)).join('<br>')}</div></div>`;
  },
  open(k) {
    const d = G.story.docs[k];
    const first = !G.docs[k] && !G.docOpened[k];
    if (first) { if (!Field.spend(COST.doc)) return; G.docOpened[k] = true; }
    Sound.play('paper');
    const c = UI.modal(`<div class="docwrap">${Docs.render(d)}<div class="dp-say">${UI.say(d.body)} <span>Listen</span></div></div><div class="check"></div>`, { cls: 'wide', onClose: () => Field.refresh() });
    Docs.check(k, c);
  },
  check(k, c) {
    const d = G.story.docs[k], box = $('.check', c);
    if (G.docs[k]) { box.innerHTML = `<div class="okbox">✓ You noted this fact: <i>${esc(G.story.clues[d.clue].t)}</i></div><button class="btn primary wide" id="dc-ok">Close</button>`; $('#dc-ok', c).onclick = () => UI.close(); return; }
    box.innerHTML = `<div class="ck-q">🔎 <b>Reporter's check:</b> ${esc(d.check.q)}</div><div class="ck-opts"></div><div class="ck-fb" aria-live="polite"></div>`;
    shuffle(d.check.opts.map((o, j) => [o, j])).forEach(([o, j]) => {
      const b = document.createElement('button'); b.className = 'chip'; b.textContent = o;
      b.onclick = () => {
        if (G.phase !== 'field' || G.docs[k]) return;
        if (j === d.check.a) {
          Sound.play('good'); G.docs[k] = true; G.sc.docRight++; XP.add(3);
          if (!G.qTried['doc:' + k]) Streak.hit();
          Field.addClue(d.clue, k);
          Docs.check(k, c);
        } else {
          b.classList.add('wrong'); b.disabled = true; Sound.play('bad'); G.sc.docWrong++; G.qTried['doc:' + k] = true;
          Review.miss(`doc:${G.story.id}:${k}`);
          $('.ck-fb', box).innerHTML = `<div class="warnbox">✗ ${esc(d.check.why)} <small>(−${COST.wrong} min)</small></div>`;
          Field.spend(COST.wrong);
        }
      };
      $('.ck-opts', box).appendChild(b);
    });
  },
};

/* ---------------- notebook ---------------- */
const Notebook = {
  open() {
    if (!G) return;
    const s = G.story;
    const facts = Object.keys(G.clues).map((k) => {
      const c = s.clues[k];
      return `<div class="nb-fact"><div>${esc(c.t)}</div><div class="nb-src">${G.clues[k].map((g) => { const S = srcInfo(g); return `<span class="tag t-${S.type}" title="${esc(S.typeName)}">${S.icon} ${esc(S.name)}</span>`; }).join('')}</div></div>`;
    }).join('') || '<p class="muted">No facts yet. Interview people and read documents.</p>';
    const people = Object.keys(G.talked).map((k) => { const p = s.sources[k]; return `<div class="nb-person">${avatar(p.look)}<div><b>${esc(p.name)}</b><small>${esc(p.role)}</small></div></div>`; }).join('') || '<p class="muted">Nobody yet.</p>';
    const photos = s.places.filter((p) => G.photos[p.id]).map((p) => `<div class="polaroid small"><div class="ph">${Art.place(s.id, p)}</div><small>${esc(p.photo.cap)}</small></div>`).join('') || '<p class="muted">No photos yet.</p>';
    const words = Object.keys(s.vocab).map((k) => Save.data.words[k] ? `<span class="nb-word">${esc(s.vocab[k].w)} <small>${esc(s.vocab[k].tr)}</small></span>` : `<span class="nb-word locked">？？？</span>`).join('');
    UI.modal(`<div class="notebook"><h2>📒 Reporter's Notebook</h2><div class="nb-sub">${esc(s.title)}</div>
      <h4>📌 Facts (${Object.keys(G.clues).length})</h4>${facts}
      <h4>🎙️ Sources (${Object.keys(G.talked).length})</h4><div class="nb-people">${people}</div>
      <h4>📷 Photos</h4><div class="nb-photos">${photos}</div>
      <h4>📚 Story words <small>(tap highlighted words in texts to collect them)</small></h4><div class="nb-words">${words}</div></div>`, { cls: 'wide paperbg', onClose: () => { if (G && G.phase === 'field') Field.refresh(); } });
  },
};

/* ---------------- HUD ---------------- */
const HUD = {
  update() {
    if (!G) return;
    const s = G.story;
    $('#hud-story').innerHTML = `<span class="hs-i">${s.icon}</span><span class="hs-t">${esc(s.title)}</span>`;
    $('#hud-time').textContent = clock(G.time);
    $('#hud-dead').textContent = clock(s.deadline);
    const f = clamp((G.time - s.start) / (s.deadline - s.start), 0, 1);
    $('#hud-bar i').style.width = (f * 100) + '%';
    $('#hud-clock').classList.toggle('late', s.deadline - G.time <= 60);
    $('#hud-clues').textContent = Object.keys(G.clues).length;
  },
};
