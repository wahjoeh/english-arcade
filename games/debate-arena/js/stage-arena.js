'use strict';
/* ============================================================
   STAGE 5 · ARENA — the live debate: rebut attacks, deliver
   your arguments persuasively, call out fallacies.
   Every await is followed by an "are we still in this match?"
   check, and the timer pauses while a pop-up is open or the
   tab is hidden.
   ============================================================ */
const ARENA_TIME = { 1: 60, 2: 50, 3: 40 };

STAGE.arena = {
  async run(root, next) {
    const m = G.m, side = G.side, oside = other(side), mine = m[side], theirs = m[oside], myG = G;
    const alive = () => G === myG;
    const me = { name: Save.data.name, school: 'Your team', look: myLook(), g: myLook().fem ? 'f' : 'm' };
    const opp = m.rivals[oside];
    const L = side === 'pro' ? me : opp, R = side === 'pro' ? opp : me;
    const limit = Save.data.settings.relaxed ? 0 : ARENA_TIME[m.tier];
    const A = G.arena = { meter: 50, combo: 0, best: 0, fallacyOk: 0, fallacyN: 0, log: [] };
    const oppArgs = shuffle(theirs.args), falls = shuffle(theirs.fallacies);
    const turns = [
      { k: 'attack', a: oppArgs[0] }, { k: 'strike', i: 0 }, { k: 'fallacy', f: falls[0] },
      { k: 'attack', a: oppArgs[1] }, { k: 'strike', i: 1 }, { k: 'fallacy', f: falls[1] },
      { k: 'attack', a: oppArgs[2] }, { k: 'strike', i: 2 },
    ];
    const TURN_ICON = { attack: 'shield', strike: 'megaphone', fallacy: 'flag' };
    Music.setMood('tense');
    root.innerHTML = `<div class="arena">
      <div class="ar-top">
        <div class="ar-team pro"><b>PRO</b><span>${esc(L.name)}</span><small>${esc(L.school)}</small></div>
        <div class="ar-meter"><div class="am-lbl"><span>Audience support</span><b class="am-turn">Opening</b></div>
          <div class="am-bar" role="meter" aria-label="Your audience support" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50"><i class="am-pro"></i><i class="am-knob">${ic('mic')}</i></div>
          <div class="am-nums"><span class="am-l">50%</span><span class="am-combo"></span><span class="am-r">50%</span></div></div>
        <div class="ar-team con"><b>CONTRA</b><span>${esc(R.name)}</span><small>${esc(R.school)}</small></div>
      </div>
      <div class="ar-dots" aria-hidden="true">${turns.map((t) => `<i class="${t.k}">${ic(TURN_ICON[t.k])}</i>`).join('')}</div>
      <div class="ar-stage">
        ${hallSvg()}
        <div class="pod pod-l ${side === 'pro' ? 'me' : 'them'}"><div class="pod-av">${avatar(L.look, { mood: 'smile' })}</div>${podiumSvg('pro')}</div>
        <div class="pod pod-r ${side === 'con' ? 'me' : 'them'}"><div class="pod-av">${avatar(R.look, { mood: 'smile' })}</div>${podiumSvg('con')}</div>
        <div class="bubble hidden" title="Tap to show the whole line"></div>
        <div class="crowd">${Array.from({ length: 22 }, (_, i) => `<i style="--d:${(i % 7) * 0.13}s;--h:${14 + (i * 37) % 14}px"></i>`).join('')}</div>
      </div>
      <div class="ar-judges">${JUDGES.map((j, i) => `<div class="jd" data-i="${i}"><div class="jd-av">${avatar(j.look, { mood: 'neutral' })}</div><div class="jd-n">${esc(j.name)}</div><div class="jd-say"></div></div>`).join('')}</div>
      <div class="ar-panel card"></div>
    </div>`;
    const panel = $('.ar-panel', root), bubble = $('.bubble', root);
    const mySide = side === 'pro' ? 'l' : 'r';
    let skipTyping = false;
    bubble.onclick = () => { skipTyping = true; };
    const setMeter = (d) => {
      A.meter = clamp(A.meter + d, 4, 96);
      const proPct = side === 'pro' ? A.meter : 100 - A.meter;
      $('.am-pro', root).style.width = proPct + '%';
      $('.am-knob', root).style.left = proPct + '%';
      $('.am-l', root).textContent = Math.round(proPct) + '%';
      $('.am-r', root).textContent = (100 - Math.round(proPct)) + '%';
      $('.am-bar', root).setAttribute('aria-valuenow', Math.round(A.meter));
    };
    const setCombo = () => { $('.am-combo', root).innerHTML = A.combo >= 2 ? `<span class="combo${A.combo >= 3 ? ' fire' : ''}">${ic('flame')} Combo ×${A.combo}</span>` : ''; };
    const mood = (who, md) => { const p = $(who === 'me' ? '.pod.me .pod-av' : '.pod.them .pod-av', root); const look = who === 'me' ? me.look : opp.look; p.innerHTML = avatar(look, { mood: md }); };
    const judges = (good) => {
      const lines = good === 2 ? ['Convincing!', 'Strong point.', 'Well reasoned.', 'Nice evidence!'] : good === 1 ? ['Hmm…', 'Partly.', 'Okay…'] : ['Not convinced.', 'Weak…', 'Proof?', 'Irrelevant.'];
      const talker = rand(3);
      $$('.jd', root).forEach((j, i) => {
        const r = good === 2 ? 'happy' : good === 1 ? 'neutral' : (i === 2 && Math.random() < 0.4 ? 'neutral' : 'frown');
        $('.jd-av', j).innerHTML = avatar(JUDGES[i].look, { mood: r });
        const say = $('.jd-say', j); say.className = 'jd-say';
        if (i === talker) { say.textContent = pick(lines); say.classList.add('show', good === 2 ? 'g' : good === 1 ? 'p' : 'b'); }
        setTimeout(() => { say.classList.remove('show'); }, 2200);
      });
    };
    const speak = async (who, text, { html = null, voice = true } = {}) => {
      if (!alive()) return;
      const isMe = who === 'me';
      const podSide = isMe ? mySide : (mySide === 'l' ? 'r' : 'l');
      $$('.pod', root).forEach((p) => p.classList.toggle('talk', p.classList.contains('pod-' + podSide)));
      bubble.className = 'bubble from-' + podSide + (isMe ? ' mine' : '');
      bubble.innerHTML = `<b>${esc(isMe ? me.name : opp.name)}</b><div class="bt" aria-hidden="true"></div>`;
      UI.announce((isMe ? me.name : opp.name) + ' says: ' + text);
      const bt = $('.bt', bubble);
      skipTyping = false;
      if (voice) Voice.say(text, { gender: isMe ? me.g : opp.g, rate: 1.02 });
      if (html) { bt.innerHTML = html; await wait(400); return; }
      if (!reducedMotion()) {
        for (let k = 0; k <= text.length && !skipTyping; k += 3) {
          bt.textContent = text.slice(0, k); if (k % 12 === 0) Sound.play('key');
          await wait(14);
          if (!alive()) return;
        }
      }
      bt.textContent = text;
    };
    /* one timed question in the panel */
    const turn = (n, t, { kicker, icon, claim, prompt, tr, opts, skill, where, memo }) => new Promise((resolve) => {
      if (!alive()) return;
      const list = shuffle(opts);
      $('.am-turn', root).textContent = `Exchange ${n} / ${turns.length}`;
      $$('.ar-dots i', root).forEach((d, i) => d.classList.toggle('now', i === n - 1));
      panel.innerHTML = `<div class="tp-h"><span class="tp-k">${ic(icon)} ${kicker}</span>${limit ? `<div class="timer" role="timer" aria-label="Time left"><i></i></div><b class="tp-s">${limit}s</b>` : ''}</div>
        ${claim ? `<blockquote class="tp-claim"><small>${esc(opp.name)} says:</small>“${esc(claim)}” ${UI.say(claim, opp.g)}</blockquote>` : ''}
        <div class="tp-q">${esc(prompt)}</div><div class="tr" lang="id">${esc(tr)}</div>
        <div class="tp-opts">${list.map((o, i) => `<button class="opt" data-i="${i}"><span class="opt-l">${'ABCD'[i]}</span><span class="opt-t">${esc(o.t)}</span></button>`).join('')}</div><div class="tp-fb"></div>`;
      reveal(panel, 'start');
      let left = limit, finished = false, lastSec = limit;
      const tick = limit ? setInterval(() => {
        if (!alive()) { clearInterval(tick); return; }
        if (UI.modalOpen || document.hidden) return;
        left -= 0.1;
        const bar = $('.timer i', panel), lbl = $('.tp-s', panel);
        if (bar) { bar.style.width = Math.max(0, (left / limit) * 100) + '%'; bar.classList.toggle('low', left < 10); }
        const sec = Math.max(0, Math.ceil(left - 0.001));
        if (lbl) lbl.textContent = sec + 's';
        if (sec !== lastSec) { lastSec = sec; if (sec <= 5 && sec > 0) Sound.play('tick'); }
        if (left <= 0) answer(null);
      }, 100) : null;
      if (tick) myG.timers.push(tick);
      const answer = (i) => {
        if (finished || !alive()) return; finished = true; clearInterval(tick);
        const o = i == null ? null : list[i], s = o ? o.s : 0, best = list.find((x) => x.s === 2);
        markOptions($$('.opt', panel), list, i);
        const fast = limit && left > limit / 2;
        G.add(skill, s, 2);
        if (s === 2) { A.combo++; A.best = Math.max(A.best, A.combo); setMeter(8 + (fast ? 4 : 0) + Math.min(A.combo, 5)); Sound.play('good'); setTimeout(() => Sound.play('crowd'), 150); }
        else { A.combo = 0; setMeter(o ? -10 : -12); Sound.play('bad'); setTimeout(() => Sound.play('boo'), 150); }
        if (A.combo >= 5) award('combo');
        setCombo(); judges(s);
        if (s < 2) {
          G.miss(where, prompt + (t.q ? ' — “' + t.q + '”' : ''), best.t, o ? `You chose: “${o.t}” — ${o.why}` : 'Time ran out.', o ? o.whyId : 'Waktu habis.');
          Mistakes.add(memo, list);
        }
        A.log.push({ k: t.k, s });
        const fb = $('.tp-fb', panel);
        fb.innerHTML = (o ? UI.fb(s, (fast && s === 2 ? 'Fast answer! ' : '') + o.why, o.whyId) : UI.fb(0, 'Time is up! The audience turns to your opponent.', 'Waktu habis. Baca klaimnya dulu, lalu cari jawaban yang menanggapinya.'))
          + (s < 2 ? `<div class="fb-best"><b>Best answer:</b> ${esc(best.t)}<br><small>${esc(best.why)}</small></div>` : '')
          + `<div class="row-btns end"><button class="btn primary nx">Continue ${ic('next')}</button></div>`;
        UI.announce((s === 2 ? 'Correct. ' : 'Not quite. ') + (o ? o.why : 'Time is up.'));
        $('.nx', fb).onclick = () => { $('.nx', fb).parentNode.remove(); resolve({ s, o: o || best }); };
        if (!UI.modalOpen) $('.nx', fb).focus({ preventScroll: true });
        reveal(fb);
      };
      $$('.opt', panel).forEach((b) => b.onclick = () => answer(+b.dataset.i));
    });

    // ---- opening ----
    panel.innerHTML = `<div class="center"><h3>The debate is about to begin</h3>
      <p>Your opponent from <b>${esc(opp.school)}</b> is <b>${esc(opp.name)}</b>. There are 8 exchanges:</p>
      <ul class="ar-plan"><li>${ic('shield')}<div><b>Rebuttal</b><small lang="id">Sanggah klaim lawan dengan alasan atau bukti.</small></div></li>
        <li>${ic('megaphone')}<div><b>Your argument</b><small lang="id">Pilih cara bicara yang yakin, ada bukti, dan sopan.</small></div></li>
        <li>${ic('flag')}<div><b>Point of Information</b><small lang="id">Tebak kesalahan logika (fallacy) lawan.</small></div></li></ul>
      <p class="small">${limit ? `${ic('clock')} ${limit} seconds per answer. Fast correct answers win extra support. The clock stops when you open the Handbook.` : `${ic('clock')} Relaxed mode: no timer.`}</p>
      <button class="btn primary big" id="ar-go">Let the debate begin! ${ic('next')}</button></div>`;
    await new Promise((r) => { $('#ar-go', panel).onclick = r; });
    if (!alive()) return;
    Sound.play('gavel');
    panel.innerHTML = '<p class="center small">The chair opens the debate…</p>';
    reveal($('.ar-stage', root), 'center');
    await speak('me', G.hook + ' ' + G.thesis, { voice: true });
    if (!alive()) return;
    mood('me', 'happy'); setMeter(3); Sound.play('crowd');
    await wait(1200);

    for (let n = 0; n < turns.length; n++) {
      if (!alive()) return;
      const t = turns[n];
      mood('me', 'smile'); mood('them', 'smile');
      if (t.k === 'attack') {
        reveal($('.ar-stage', root), 'center');
        await speak('them', t.a.strike);
        await wait(500);
        if (!alive()) return;
        t.q = t.a.strike;
        const opts = [
          { t: t.a.reb, s: 2, why: 'You answer their claim directly and support your answer with evidence or logic.' },
          { t: t.a.trap, s: 0, why: t.a.trapWhy, whyId: t.a.trapWhyId },
          { t: t.a.miss, s: 0, why: 'It may be true, but it does not answer their claim.', whyId: t.a.missWhyId },
        ];
        if (m.tier > 1) { const b = pick(BAD_REBUTTALS); opts.push({ t: b.t, s: 0, why: b.why, whyId: b.whyId }); }
        const r = await turn(n + 1, t, {
          kicker: 'Rebuttal', icon: 'shield', claim: t.a.strike, prompt: 'Which rebuttal answers this claim best?', tr: 'Sanggahan mana yang paling tepat menjawab klaim ini (dengan bukti atau logika)?',
          skill: 'critical', where: 'Arena · rebuttal', opts,
          memo: `Your opponent says: “${t.a.strike}” Which rebuttal is the strongest?`,
        });
        if (!alive()) return;
        reveal($('.ar-stage', root), 'center');
        await speak('me', r.o.t, { voice: r.s === 2 });
        if (!alive()) return;
        mood('me', r.s === 2 ? 'happy' : 'frown'); mood('them', r.s === 2 ? 'frown' : 'happy');
        await wait(r.s === 2 ? 1300 : 900);
      } else if (t.k === 'strike') {
        const a = G.args[t.i];
        $$('.pod', root).forEach((p) => p.classList.toggle('talk', p.classList.contains('me')));
        bubble.className = 'bubble hidden';
        t.q = a.point;
        const r = await turn(n + 1, t, {
          kicker: `Your argument ${t.i + 1}`, icon: 'megaphone', prompt: `Your turn! How will you say “${a.point}”`, tr: 'Giliranmu! Pilih cara paling persuasif: tegas, ada bukti, tetapi tetap sopan.',
          skill: 'persuasive', where: 'Arena · delivery',
          memo: `Which is the most persuasive way to say: “${a.point}”`,
          opts: [
            { t: a.arg.strike, s: 2, why: 'Confident and respectful: strong words plus real evidence.' },
            { t: a.arg.hedge, s: 0, why: 'Too hesitant: “maybe, I guess, kind of” make the judges doubt you.', whyId: 'Terlalu ragu-ragu (maybe, I guess, kind of), sehingga juri tidak yakin.' },
            { t: a.arg.hype, s: 0, why: 'Too aggressive: insults and exaggeration lose the judges’ respect.', whyId: 'Terlalu menyerang dan berlebihan. Juri tidak menghargai hinaan.' },
          ],
        });
        if (!alive()) return;
        const feats = persuasionScan(r.o.t).filter((f) => f.cat !== 'conn');
        reveal($('.ar-stage', root), 'center');
        await speak('me', r.o.t, { html: (r.s === 2 ? highlightPersuasion(r.o.t) : esc(r.o.t)) + (r.s === 2 && feats.length ? `<div class="feat-row">${[...new Set(feats.map((f) => f.w))].map(esc).join(' · ')}</div>` : '') });
        if (!alive()) return;
        mood('me', r.s === 2 ? 'happy' : 'frown');
        await wait(1500);
      } else {
        reveal($('.ar-stage', root), 'center');
        await speak('them', t.f.t);
        await wait(500);
        if (!alive()) return;
        t.q = t.f.t;
        A.fallacyN++;
        const right = FALLACIES[t.f.type];
        const others = shuffle(Object.keys(FALLACIES).filter((k) => k !== t.f.type)).slice(0, m.tier > 1 ? 3 : 2);
        const r = await turn(n + 1, t, {
          kicker: 'Point of Information!', icon: 'flag', claim: t.f.t, prompt: 'Something is wrong here. Which fallacy is it?', tr: 'Ada kesalahan logika dalam argumen itu. Fallacy apa yang dipakai lawan?',
          skill: 'critical', where: 'Arena · fallacy',
          memo: `Which fallacy is this? “${t.f.t}”`,
          opts: [{ t: right.name, s: 2, why: `${right.name}: ${right.d}` }].concat(others.map((k) => ({ t: FALLACIES[k].name, s: 0, why: `${FALLACIES[k].name} means: ${lowerFirst(FALLACIES[k].d)} That is not what happened here.`, whyId: `Yang benar: ${right.name} (${right.id}). ${right.idd}` }))),
        });
        if (!alive()) return;
        if (r.s === 2) {
          A.fallacyOk++;
          reveal($('.ar-stage', root), 'center');
          await speak('me', `Point of information! That is a ${right.name.toLowerCase()}. ${right.d}`, { voice: true });
          if (!alive()) return;
          mood('them', 'wow');
          await wait(1200);
        }
      }
      await wait(250);
    }
    if (!alive()) return;
    if (A.fallacyN && A.fallacyOk === A.fallacyN) award('fallacy');
    // ---- closing ----
    $('.am-turn', root).textContent = 'Closing';
    $$('.ar-dots i', root).forEach((d) => d.classList.remove('now'));
    panel.innerHTML = '<p class="center"><b>Closing statement:</b> you deliver your reiteration…</p>';
    reveal($('.ar-stage', root), 'center');
    await speak('me', G.reit, { html: highlightPersuasion(G.reit) });
    if (!alive()) return;
    mood('me', 'happy');
    Sound.play('crowd'); setMeter(G.own.reit && G.own.reit.passed >= G.own.reit.total - 1 ? 6 : 3);
    const winning = A.meter >= 50;
    panel.innerHTML = `<div class="center pop-in"><h3>${winning ? 'The audience is on your side!' : 'The audience leans towards your opponent…'}</h3>
      <p>Audience support: <b>${Math.round(A.meter)}%</b> · Best combo: <b>×${A.best}</b> · Fallacies spotted: <b>${A.fallacyOk}/${A.fallacyN}</b></p>
      <p class="small">But the audience does not decide: the adjudicators do.</p>
      <button class="btn primary big" id="ar-end">To the judges ${ic('scales')}</button></div>`;
    reveal(panel);
    Music.setMood('calm');
    $('#ar-end', panel).addEventListener('click', next, { once: true });
  },
};
