'use strict';
/* ============================================================
   STAGE 5 · ARENA — the live debate: rebut attacks, deliver
   your arguments persuasively, call out fallacies
   ============================================================ */
STAGE.arena = {
  async run(root, next) {
    const m = G.m, side = G.side, oside = other(side), mine = m[side], theirs = m[oside];
    const me = { name: Save.data.name, school: 'Your team', look: myLook(), g: myLook().fem ? 'f' : 'm' };
    const opp = m.rivals[oside];
    const L = side === 'pro' ? me : opp, R = side === 'pro' ? opp : me;
    const limit = Save.data.settings.relaxed ? 0 : { 1: 40, 2: 34, 3: 28 }[m.tier];
    const A = G.arena = { meter: 50, combo: 0, best: 0, fallacyOk: 0, fallacyN: 0, log: [] };
    const oppArgs = shuffle(theirs.args), falls = shuffle(theirs.fallacies);
    const turns = [
      { k: 'attack', a: oppArgs[0] }, { k: 'strike', i: 0 }, { k: 'fallacy', f: falls[0] },
      { k: 'attack', a: oppArgs[1] }, { k: 'strike', i: 1 }, { k: 'fallacy', f: falls[1] },
      { k: 'attack', a: oppArgs[2] }, { k: 'strike', i: 2 },
    ];
    Music.setMood('tense');
    root.innerHTML = `<div class="arena">
      <div class="ar-top">
        <div class="ar-team pro"><b>PRO</b><span>${esc(L.name)}</span><small>${esc(L.school)}</small></div>
        <div class="ar-meter"><div class="am-lbl"><span>Audience support</span><b class="am-turn">Opening</b></div>
          <div class="am-bar"><i class="am-pro"></i><i class="am-knob">🎤</i></div><div class="am-combo"></div></div>
        <div class="ar-team con"><b>CONTRA</b><span>${esc(R.name)}</span><small>${esc(R.school)}</small></div>
      </div>
      <div class="ar-stage">
        <div class="spot s1"></div><div class="spot s2"></div>
        <div class="ar-banner">“${esc(m.motion)}”</div>
        <div class="pod pod-l ${side === 'pro' ? 'me' : 'them'}"><div class="pod-av">${avatar(L.look, { mood: 'smile' })}</div><div class="pod-desk">PRO</div></div>
        <div class="pod pod-r ${side === 'con' ? 'me' : 'them'}"><div class="pod-av">${avatar(R.look, { mood: 'smile' })}</div><div class="pod-desk">CONTRA</div></div>
        <div class="bubble hidden"></div>
        <div class="crowd">${Array.from({ length: 26 }, (_, i) => `<i style="--d:${(i % 7) * 0.13}s;--h:${16 + (i * 37) % 14}px"></i>`).join('')}</div>
      </div>
      <div class="ar-judges">${JUDGES.map((j, i) => `<div class="jd" data-i="${i}"><div class="jd-av">${avatar(j.look, { mood: 'neutral' })}</div><div class="jd-n">${esc(j.name)}</div><div class="jd-say"></div></div>`).join('')}</div>
      <div class="ar-panel card"></div>
    </div>`;
    const panel = $('.ar-panel', root), bubble = $('.bubble', root);
    const mySide = side === 'pro' ? 'l' : 'r';
    const setMeter = (d) => {
      A.meter = clamp(A.meter + d, 4, 96);
      const proPct = side === 'pro' ? A.meter : 100 - A.meter;
      $('.am-pro', root).style.width = proPct + '%';
      $('.am-knob', root).style.left = proPct + '%';
    };
    const setCombo = () => { $('.am-combo', root).innerHTML = A.combo >= 2 ? `<span class="combo${A.combo >= 3 ? ' fire' : ''}">🔥 Combo ×${A.combo}</span>` : ''; };
    const mood = (who, md) => { const p = $(who === 'me' ? '.pod.me .pod-av' : '.pod.them .pod-av', root); const look = who === 'me' ? me.look : opp.look; p.innerHTML = avatar(look, { mood: md }); };
    const judges = (good) => {
      const lines = good === 2 ? ['Convincing!', 'Strong point.', 'Well reasoned.', 'Nice evidence!'] : good === 1 ? ['Hmm…', 'Partly.', 'Okay…'] : ['Not convinced.', 'Weak…', 'Where is the evidence?', 'Irrelevant.'];
      $$('.jd', root).forEach((j, i) => {
        const r = good === 2 ? 'happy' : good === 1 ? 'neutral' : (i === 2 && Math.random() < 0.4 ? 'neutral' : 'frown');
        $('.jd-av', j).innerHTML = avatar(JUDGES[i].look, { mood: r });
        const say = $('.jd-say', j); say.textContent = pick(lines); say.className = 'jd-say show ' + (good === 2 ? 'g' : good === 1 ? 'p' : 'b');
        setTimeout(() => { say.classList.remove('show'); }, 2200);
      });
    };
    const speak = async (who, text, { html = null, voice = true } = {}) => {
      const isMe = who === 'me';
      const podSide = isMe ? mySide : (mySide === 'l' ? 'r' : 'l');
      $$('.pod', root).forEach((p) => p.classList.toggle('talk', p.classList.contains('pod-' + podSide)));
      bubble.className = 'bubble from-' + podSide + (isMe ? ' mine' : '');
      bubble.innerHTML = `<b>${esc(isMe ? me.name : opp.name)}</b><div class="bt"></div>`;
      const bt = $('.bt', bubble);
      if (voice) Voice.say(text, { gender: isMe ? me.g : opp.g, rate: 1.02 });
      if (html) { bt.innerHTML = html; await wait(400); return; }
      const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduce) { bt.textContent = text; return; }
      for (let k = 0; k <= text.length; k += 3) { bt.textContent = text.slice(0, k); if (k % 12 === 0) Sound.play('key'); await wait(14); }
      bt.textContent = text;
    };
    /* one timed question in the panel */
    const turn = (n, t, { kicker, prompt, tr, opts, skill, where }) => new Promise((resolve) => {
      const list = shuffle(opts);
      $('.am-turn', root).textContent = `Exchange ${n} / ${turns.length}`;
      panel.innerHTML = `<div class="tp-h"><span class="tp-k">${kicker}</span>${limit ? '<div class="timer"><i></i><b></b></div>' : ''}</div>
        <div class="tp-q">${esc(prompt)}</div><div class="tr">${esc(tr)}</div>
        <div class="tp-opts">${list.map((o, i) => `<button class="opt" data-i="${i}"><span class="opt-l">${'ABCD'[i]}</span><span class="opt-t">${esc(o.t)}</span></button>`).join('')}</div><div class="tp-fb"></div>`;
      panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      let left = limit, finished = false;
      const tick = limit ? setInterval(() => {
        left -= 0.1;
        const bar = $('.timer i', panel), lbl = $('.timer b', panel);
        if (bar) { bar.style.width = (left / limit) * 100 + '%'; bar.classList.toggle('low', left < 8); }
        if (lbl) lbl.textContent = Math.ceil(left) + 's';
        if (Math.abs(left - Math.round(left)) < 0.05 && left < 6 && left > 0) Sound.play('tick');
        if (left <= 0) answer(null);
      }, 100) : null;
      if (tick) G.timers.push(tick);
      const answer = (i) => {
        if (finished) return; finished = true; clearInterval(tick);
        const o = i == null ? null : list[i], s = o ? o.s : 0, best = list.find((x) => x.s === 2);
        $$('.opt', panel).forEach((b) => { b.disabled = true; if (list[+b.dataset.i].s === 2) b.classList.add('right'); });
        if (o) $(`.opt[data-i="${i}"]`, panel).classList.add(s === 2 ? 'right' : 'wrong', 'picked');
        const fast = limit && left > limit / 2;
        G.add(skill, s, 2);
        if (s === 2) { A.combo++; A.best = Math.max(A.best, A.combo); setMeter(8 + (fast ? 4 : 0) + Math.min(A.combo, 5)); Sound.play('good'); setTimeout(() => Sound.play('crowd'), 150); }
        else { A.combo = 0; setMeter(o ? -10 : -12); Sound.play('bad'); setTimeout(() => Sound.play('boo'), 150); }
        if (A.combo >= 5) award('combo');
        setCombo(); judges(s);
        if (s < 2) G.miss(where, prompt + (t.q ? ' — “' + t.q + '”' : ''), best.t, o ? `You chose: “${o.t}” — ${o.why}` : 'Time ran out.');
        A.log.push({ k: t.k, s });
        const fb = $('.tp-fb', panel);
        fb.innerHTML = (o ? UI.fb(s, (fast && s === 2 ? '⚡ Fast answer! ' : '') + o.why) : UI.fb(0, '⏰ Time is up! The audience turns to your opponent.'))
          + (s < 2 ? `<div class="fb-best"><b>Best answer:</b> ${esc(best.t)}<br><small>${esc(best.why)}</small></div>` : '')
          + '<div class="row-btns"><button class="btn primary nx">Continue ›</button></div>';
        $('.nx', fb).onclick = () => resolve({ s, o: o || best });
        fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      };
      $$('.opt', panel).forEach((b) => b.onclick = () => answer(+b.dataset.i));
    });

    // ---- opening ----
    panel.innerHTML = `<div class="center"><h3>🎤 The debate is about to begin</h3>
      <p>Your opponent from <b>${esc(opp.school)}</b> is <b>${esc(opp.name)}</b>. Rebut their arguments, deliver yours persuasively and call out any <b>fallacies</b> with a Point of Information.</p>
      <div class="tr">Sanggah argumen lawan, sampaikan argumenmu dengan bahasa persuasif, dan tunjukkan kesesatan berpikir (fallacy) lawan.</div>
      <p class="small">${limit ? `⏱️ You have ${limit} seconds per answer. Fast correct answers win extra audience support.` : '⏱️ Relaxed mode: no timer.'}</p>
      <button class="btn primary big" id="ar-go">Let the debate begin! 🔔</button></div>`;
    await new Promise((r) => { $('#ar-go', panel).onclick = r; });
    Sound.play('gavel');
    panel.innerHTML = '<p class="center small">The chair opens the debate…</p>';
    await speak('me', G.hook + ' ' + G.thesis, { voice: true });
    mood('me', 'happy'); setMeter(3); Sound.play('crowd');
    await wait(900);

    for (let n = 0; n < turns.length; n++) {
      const t = turns[n];
      if (!G) return;
      mood('me', 'smile'); mood('them', 'smile');
      if (t.k === 'attack') {
        await speak('them', t.a.strike);
        t.q = t.a.strike;
        const bad = shuffle(BAD_REBUTTALS).slice(0, 2);
        const r = await turn(n + 1, t, {
          kicker: '🛡️ Rebuttal', prompt: 'Your opponent attacks! Choose the strongest rebuttal.', tr: 'Lawan menyerang! Pilih sanggahan terkuat (yang menjawab klaimnya dengan bukti/logika).',
          skill: 'critical', where: 'Arena · rebuttal',
          opts: [{ t: t.a.reb, s: 2, why: 'You answer their claim directly and support your answer with evidence.' }, { t: t.a.trap, s: 0, why: t.a.trapWhy }].concat(bad.map((b) => ({ t: b.t, s: 0, why: b.why }))),
        });
        await speak('me', r.o.t, { voice: r.s === 2 });
        mood('me', r.s === 2 ? 'happy' : 'frown'); mood('them', r.s === 2 ? 'frown' : 'happy');
      } else if (t.k === 'strike') {
        const a = G.args[t.i];
        $$('.pod', root).forEach((p) => p.classList.toggle('talk', p.classList.contains('me')));
        bubble.className = 'bubble hidden';
        t.q = a.point;
        const r = await turn(n + 1, t, {
          kicker: `⚔️ Your Argument ${t.i + 1}`, prompt: `Your turn! Deliver “${a.point}” — choose the most persuasive wording.`, tr: 'Giliranmu! Pilih kalimat yang paling persuasif: tegas, ada bukti, tetapi tetap sopan.',
          skill: 'persuasive', where: 'Arena · delivery',
          opts: [
            { t: a.arg.strike, s: 2, why: 'Confident and respectful: strong modals or evaluative words plus real evidence.' },
            { t: a.arg.hedge, s: 0, why: 'Too hesitant — “maybe, I guess, kind of” make the judges doubt you, and there is no evidence.' },
            { t: mine.hype, s: 0, why: 'Too aggressive — insults and exaggeration (ad hominem, appeal to emotion) lose the judges’ respect.' },
          ],
        });
        const feats = persuasionScan(r.o.t).filter((f) => f.cat !== 'conn');
        await speak('me', r.o.t, { html: (r.s === 2 ? highlightPersuasion(r.o.t) : esc(r.o.t)) + (r.s === 2 && feats.length ? `<div class="feat-row">${[...new Set(feats.map((f) => (LEX[f.cat] ? LEX[f.cat].icon : '❓') + ' ' + f.w))].join(' · ')}</div>` : '') });
        mood('me', r.s === 2 ? 'happy' : 'frown');
      } else {
        await speak('them', t.f.t);
        t.q = t.f.t;
        A.fallacyN++;
        const right = FALLACIES[t.f.type];
        const others = shuffle(Object.keys(FALLACIES).filter((k) => k !== t.f.type)).slice(0, 3);
        const r = await turn(n + 1, t, {
          kicker: '🚩 Point of Information!', prompt: 'Something is wrong with that argument. Which fallacy did your opponent use?', tr: 'Ada kesalahan logika dalam argumen itu. Fallacy apa yang dipakai lawan?',
          skill: 'critical', where: 'Arena · fallacy',
          opts: [{ t: right.name, s: 2, why: `${right.name}: ${right.d}` }].concat(others.map((k) => ({ t: FALLACIES[k].name, s: 0, why: `${FALLACIES[k].name} means: ${FALLACIES[k].d.toLowerCase()} That is not what happened here.` }))),
        });
        if (r.s === 2) {
          A.fallacyOk++;
          await speak('me', `Point of information! That is a ${right.name.toLowerCase()}. ${right.d}`, { voice: true });
          mood('them', 'wow');
        }
      }
      await wait(250);
    }
    if (A.fallacyN && A.fallacyOk === A.fallacyN) award('fallacy');
    // ---- closing ----
    $('.am-turn', root).textContent = 'Closing';
    panel.innerHTML = '<p class="center">🎤 <b>Closing statement</b> — you deliver your reiteration…</p>';
    await speak('me', G.reit, { html: highlightPersuasion(G.reit) });
    mood('me', 'happy');
    Sound.play('crowd'); setMeter(G.own.reit && G.own.reit.passed >= G.own.reit.total - 1 ? 6 : 3);
    const winning = A.meter >= 50;
    panel.innerHTML = `<div class="center pop-in"><h3>${winning ? '👏 The audience is on your side!' : '😬 The audience leans towards your opponent…'}</h3>
      <p>Audience support: <b>${Math.round(A.meter)}%</b> · Best combo: <b>×${A.best}</b> · Fallacies spotted: <b>${A.fallacyOk}/${A.fallacyN}</b></p>
      <p class="small">But the audience does not decide — the adjudicators do.</p>
      <button class="btn primary big" id="ar-end">To the judges ⚖️</button></div>`;
    Music.setMood('calm');
    $('#ar-end', panel).onclick = next;
  },
};
