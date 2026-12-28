'use strict';
/* ============================================================
   PAST TENSE BEAT — a 3-lane rhythm game. Base verbs fall to a
   procedural beat; hit the lane with the correct V2 on the line.
   Used by the memory stage (STAGE.beat) and the Endless arcade.

   Timing: performance.now() is the game clock. Drums are scheduled
   ahead on the audio clock (minus the speaker latency), so the beat
   you hear is the beat you see. Taps use the time stamp of the touch
   itself, not the time the browser got round to handling it, and
   settings.beatOffset learns how late this device/player taps.
   ============================================================ */
const LANE_KEYS = { a: 0, s: 1, d: 2, j: 0, k: 1, l: 2, arrowleft: 0, arrowdown: 1, arrowup: 1, arrowright: 2, 1: 0, 2: 1, 3: 2 };
const BEAT_PROG = [[45, [69, 72, 76]], [41, [69, 72, 77]], [48, [67, 72, 76]], [43, [67, 71, 74]]]; // Am F C G
const GRADES = [[0.95, 'S'], [0.85, 'A'], [0.7, 'B'], [0.5, 'C'], [0, 'D']];
const gradeOf = (acc) => GRADES.find(([a]) => acc >= a)[1];
const median = (a) => { const b = a.slice().sort((x, y) => x - y); return b.length ? b[b.length >> 1] : 0; };

function runBeat(root, o) {
  return new Promise((resolve) => {
    const endless = !!o.endless, relaxed = !!o.relaxed;
    let bpm = o.bpm || (relaxed ? 76 : 92);
    const baseFall = relaxed ? 3.1 : 2.25;
    const fallNow = () => (endless ? Math.max(1.15, (relaxed ? 2.8 : 2.3) - (bpm - (o.bpm || 88)) / 90) : baseFall);
    const PERF = relaxed ? 0.11 : 0.08, GOOD = relaxed ? 0.25 : 0.18;
    const OFF = clamp(+Save.data.settings.beatOffset || 0, -0.1, 0.2); // seconds; + = this player taps late
    const total = endless ? Infinity : o.count;
    const COUNT_IN = 4, EVERY = 2, still = calm();
    let deck = [], lastVerb = '';
    const nextVerb = () => {
      if (!deck.length) deck = shuffle(o.verbs);
      let v = deck.pop();
      if (v === lastVerb && deck.length) { deck.unshift(v); v = deck.pop(); }
      lastVerb = v; return v;
    };
    root.innerHTML = `<div class="bt ${endless ? 'endless' : ''}">
      <div class="bt-top">
        <div class="bt-score"><small>SCORE</small><b id="bt-sc">0</b></div>
        <div class="bt-combo"><b id="bt-cb">0</b><small>COMBO</small><span id="bt-mult">×1</span></div>
        <div class="bt-hp"><small>${relaxed && !endless ? 'RELAXED · NO FAIL' : `${icon('battery')} BATTERY`}</small><div class="bt-bar"><i id="bt-hp"></i></div></div>
      </div>
      <div class="bt-why" id="bt-why" aria-live="polite"><span>Tekan jalur berisi <b>V2</b> tepat saat kata menyentuh garis.</span></div>
      <div class="bt-field" id="bt-field">
        <div class="bt-lane l0"></div><div class="bt-lane l1"></div><div class="bt-lane l2"></div>
        <div class="bt-glow"></div><div class="bt-line"></div>
        <div class="bt-judge" id="bt-judge"></div>
        <div class="bt-count" id="bt-count"></div>
        <div class="bt-paused hidden" id="bt-paused"><b>Paused</b><button class="btn primary" id="bt-resume">${icon('play')} Resume</button><button class="btn ghost sm" id="bt-quit">End this round</button></div>
      </div>
      <div class="bt-pads">${[0, 1, 2].map((i) => `<button class="bt-pad p${i}" data-l="${i}" aria-label="Lane ${i + 1}"><span class="pad-w">·</span><kbd>${'ASD'[i]}</kbd></button>`).join('')}</div>
      <div class="bt-foot"><span>${endless ? 'Speed <b id="bt-bpm">' + bpm + '</b> BPM' : 'Notes left <b id="bt-left">' + total + '</b>'}</span><button class="btn sm ghost" id="bt-pause">${icon('pause')} Pause</button></div>
    </div>`;
    const E = (id) => $('#' + id, root);
    const field = E('bt-field'), pads = $$('.bt-pad', root), padW = pads.map((p) => $('.pad-w', p));
    const elSc = E('bt-sc'), elCb = E('bt-cb'), elMult = E('bt-mult'), elHp = E('bt-hp'), elLeft = E('bt-left'), elBpm = E('bt-bpm'), elJudge = E('bt-judge'), elCount = E('bt-count'), elWhy = E('bt-why'), elGlow = $('.bt-glow', root);
    const S = { score: 0, combo: 0, maxCombo: 0, hp: 100, perfect: 0, good: 0, miss: 0, made: 0, judged: 0, missed: [], maxBpm: bpm };
    const beats = [], notes = [], taps = [];
    const now = () => performance.now() / 1000;
    /* a short animation that restarts cleanly without forcing a layout */
    const fx = (el, frames, ms) => { if (el.animate) el.animate(frames, { duration: ms, easing: 'ease-out' }); };
    let H = field.clientHeight || 300;
    const ro = window.ResizeObserver ? new ResizeObserver(() => { H = field.clientHeight || H; }) : null; if (ro) ro.observe(field);
    let nextBeatT = now() + 0.5, beatIdx = 0, running = true, done = false, raf = 0, pausedAt = 0, target = null, endAt = 0, resumeAt = 0, resumeN = 0, earlyTold = 0;

    /* audio clock = game clock + drift. currentTime moves in steps, so keep the highest recent difference. */
    let drift = null;
    function syncAudio(t) {
      const c = Sound.ctx; if (!c || c.state !== 'running') { drift = null; return; }
      const d = c.currentTime - t;
      drift = drift == null || d > drift || d < drift - 0.12 ? d : drift - 0.00004;
    }

    function makeNote(t) {
      const verb = nextVerb();
      const opts = beatOptions(verb);
      notes.push({ t, verb, opts, lane: opts.findIndex((x) => x.ok), fall: fallNow(), el: null, judged: false });
      S.made++;
      if (endless && S.made % 8 === 0) { bpm = Math.min(176, bpm + 6); S.maxBpm = bpm; }
    }
    function genBeats(t) {
      while (nextBeatT < t + fallNow() + 0.3) {
        beats.push({ t: nextBeatT, i: beatIdx, bpm, played: false, shown: false });
        if (beatIdx >= COUNT_IN && (beatIdx - COUNT_IN) % EVERY === 0 && S.made < total) makeNote(nextBeatT);
        beatIdx++;
        nextBeatT += 60 / bpm;
      }
    }
    function playBeat(b, when) {
      if (b.i < COUNT_IN) { Sound.drum(b.i === COUNT_IN - 1 ? 'go' : 'tick', when); return; }
      const k = b.i - COUNT_IN, inBar = k % 4, bar = Math.floor(k / 4) % 4;
      const spb = 60 / b.bpm;
      if (inBar === 0 || inBar === 2) Sound.drum('kick', when);
      if (inBar === 1 || inBar === 3) { Sound.drum('snare', when); if (b.bpm > 120) Sound.drum('clap', when); }
      Sound.drum('hat', when); Sound.drum(k % 8 === 7 ? 'ohat' : 'hat', when + spb / 2);
      if (inBar === 3 && k % 8 === 7) Sound.drum('kick', when + spb / 2);
      const [root0, ch] = BEAT_PROG[bar];
      if (inBar === 0) { Sound.bass(root0 - 12, spb * 1.6, when); Sound.pad(ch, spb * 3.8, when); }
      if (inBar === 2) Sound.bass(root0 - 5, spb * 0.9, when);
      if (inBar === 3) Sound.bass(root0 - 12, spb * 0.45, when + spb / 2);
      if (S.combo >= 10 && inBar % 2 === 1) Sound.bass(ch[inBar === 1 ? 1 : 2], spb * 0.3, when + spb / 2); // the tune gets fuller on a combo
    }
    function chordNote(lane, t) {
      const b = beats.find((x) => x.t > t - 0.2) || { i: COUNT_IN };
      return BEAT_PROG[Math.floor(Math.max(0, b.i - COUNT_IN) / 4) % 4][1][lane] + 12;
    }
    function hud() {
      elSc.textContent = S.score.toLocaleString('en-US');
      elCb.textContent = S.combo;
      const mult = Math.min(4, 1 + Math.floor(S.combo / 10));
      elMult.textContent = '×' + mult; elMult.className = 'm' + mult;
      field.classList.toggle('hot', S.combo >= 10);
      elHp.style.transform = `scaleX(${S.hp / 100})`;
      elHp.classList.toggle('low', S.hp < 30);
      if (elLeft) elLeft.textContent = Math.max(0, total - S.judged);
      if (elBpm) elBpm.textContent = bpm;
    }
    function judgeText(txt, cls) {
      elJudge.className = 'bt-judge ' + cls; elJudge.textContent = txt;
      fx(elJudge, [{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1.12)', offset: 0.2 }, { opacity: 1, transform: 'scale(1)', offset: 0.7 }, { opacity: 0, transform: 'translateY(-14px)' }], 620);
    }
    /* the strip above the field explains the last miss (it stays until the next one) */
    function showWhy(n, chosen) {
      const opt = chosen != null ? n.opts[chosen] : null;
      elWhy.className = 'bt-why bad';
      elWhy.innerHTML = `<b>${esc(n.verb)} → ${esc(VERBS[n.verb].p)}</b><span>${opt && !opt.ok ? esc(opt.why) : 'Terlambat! Tekan tepat saat kata menyentuh garis.'}</span>`;
      fx(elWhy, [{ transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], 200);
    }
    function stat(verb, ok) {
      const v = Save.data.vstats[verb] || [0, 0];
      v[ok ? 0 : 1]++; Save.data.vstats[verb] = v;
    }
    function burst(lane) {
      if (still) return;
      fx($$('.bt-lane', field)[lane], [{ backgroundColor: 'rgba(163,230,53,.45)' }, { backgroundColor: 'rgba(163,230,53,0)' }], 320);
    }
    function judge(n, lane, dt) {
      n.judged = true; S.judged++;
      const ok = lane === n.lane;
      if (ok) {
        const perfect = Math.abs(dt) <= PERF;
        S.combo++; S.maxCombo = Math.max(S.maxCombo, S.combo);
        const mult = Math.min(4, 1 + Math.floor((S.combo - 1) / 10));
        S.score += (perfect ? 300 : 120) * mult;
        if (perfect) S.perfect++; else S.good++;
        if (!relaxed || endless) S.hp = Math.min(100, S.hp + (perfect ? 3 : 1));
        judgeText(perfect ? 'PERFECT' : dt < 0 ? 'GOOD · a bit early' : 'GOOD · a bit late', perfect ? 'perf' : 'good');
        Sound.play('hit', chordNote(lane, n.t)); buzz(12); burst(lane);
        if (n.el) { n.el.classList.add('hit'); $$('.bt-segs span', n.el)[lane].classList.add('ok'); fx(n.el.firstChild, [{ transform: 'translateX(-50%) scale(1)' }, { transform: 'translateX(-50%) scale(1.5)', opacity: 0 }], 340); }
        if (elWhy.classList.contains('bad') && S.combo >= 3) { elWhy.className = 'bt-why'; elWhy.innerHTML = '<span>Bagus! Pertahankan combo-mu.</span>'; }
        if (S.combo % 10 === 0) { judgeText(S.combo + ' COMBO!', 'perf'); fx(field, [{ boxShadow: 'inset 0 0 70px rgba(251,191,36,.8)' }, { boxShadow: 'inset 0 0 0 rgba(251,191,36,0)' }], 700); Sound.play('like'); }
        stat(n.verb, true);
      } else {
        S.miss++; S.combo = 0;
        if (!relaxed || endless) S.hp = Math.max(0, S.hp - (lane == null ? 10 : 14));
        judgeText(lane == null ? 'TOO LATE' : 'WRONG FORM', 'miss');
        Sound.play('miss'); buzz(70);
        if (!still) fx(field, [{ transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(-3px)' }, { transform: 'none' }], 260);
        if (n.el) { n.el.classList.add('missed'); const sp = $$('.bt-segs span', n.el); if (lane != null) sp[lane].classList.add('no'); sp[n.lane].classList.add('ok'); }
        showWhy(n, lane);
        if (!S.missed.some((x) => x.verb === n.verb)) S.missed.push({ verb: n.verb, chosen: lane != null ? n.opts[lane].w : null, why: lane != null ? n.opts[lane].why : '' });
        stat(n.verb, false);
        Drill.miss('b:' + n.verb);
      }
      hud();
      const el = n.el; if (el) setTimeout(() => el.remove(), ok ? 340 : 620);
      if (S.hp <= 0 && (!relaxed || endless)) finish(true);
    }
    function updatePads() {
      const t = running ? notes.find((n) => !n.judged) || null : null;
      if (t === target) return;
      target = t;
      padW.forEach((p, i) => { p.textContent = t ? t.opts[i].w : '·'; p.className = 'pad-w' + (t && t.opts[i].w.length > 9 ? ' long' : ''); });
    }
    /* at = when the finger/key went down (event time stamp), not when the handler ran */
    function hit(lane, at) {
      if (!running || done || resumeAt) return;
      fx(pads[lane], [{ transform: 'scale(.92)', filter: 'brightness(1.8)' }, { transform: 'none', filter: 'none' }], 180);
      let t = now(); const ev = at / 1000;
      if (ev > 0 && ev <= t && t - ev < 0.25) t = ev;
      let best = null, soon = null;
      notes.forEach((n) => {
        if (n.judged) return;
        const d = t - n.t - OFF;
        if (Math.abs(d) <= GOOD && (!best || Math.abs(d) < Math.abs(t - best.t - OFF))) best = n;
        else if (d < 0 && d > -1.2 && !soon) soon = n;
      });
      if (best) { if (lane === best.lane) taps.push(t - best.t); judge(best, lane, t - best.t - OFF); }
      else {
        Sound.drum('hat');
        if (soon) {
          judgeText('WAIT FOR THE LINE', 'early');
          if (!earlyTold++) { elWhy.className = 'bt-why'; elWhy.innerHTML = '<b>Terlalu cepat!</b><span>Tunggu sampai kata menyentuh garis, lalu tekan. (Tidak mengurangi baterai.)</span>'; }
        }
      }
    }
    function loop() {
      if (!running || done) return;
      if (!root.isConnected) { cleanup(); return; }
      if (UI.open) { pause(); return; }
      const t = now();
      if (resumeAt) { // 3-2-1 after a pause
        const left = Math.ceil((resumeAt - t) / 0.55);
        if (left > 0) { if (left !== resumeN) { resumeN = left; elCount.textContent = left; Sound.play('tick'); fx(elCount, [{ opacity: 1, transform: 'scale(1.2)' }, { opacity: 0.4, transform: 'scale(1)' }], 520); } draw(t); raf = requestAnimationFrame(loop); return; }
        resumeAt = 0; resumeN = 0; elCount.textContent = '';
      }
      genBeats(t); syncAudio(t);
      const lat = Sound.latency, look = 0.16 + lat;
      for (const b of beats) {
        if (!b.played && b.t - t < look) {
          b.played = true;
          if (drift != null && Sound.on) { const when = b.t + drift - lat - Sound.ctx.currentTime; if (when > -0.05) playBeat(b, Math.max(0.002, when)); }
        }
        if (!b.shown && t >= b.t) {
          b.shown = true;
          if (!still && t - b.t < 0.2) fx(elGlow, [{ opacity: 1 }, { opacity: 0 }], 260);
          if (b.i < COUNT_IN) { elCount.textContent = b.i === COUNT_IN - 1 ? 'GO!' : String(COUNT_IN - 1 - b.i); fx(elCount, [{ opacity: 0, transform: 'scale(.5)' }, { opacity: 1, transform: 'scale(1.1)', offset: 0.25 }, { opacity: 0, transform: 'scale(1)' }], 560); if (b.i === COUNT_IN - 1) setTimeout(() => { if (!resumeAt) elCount.textContent = ''; }, 540); }
        }
      }
      while (beats.length > 48 && beats[0].shown && beats[0].played) beats.shift();
      draw(t);
      for (const n of notes) if (!n.judged && t > n.t + GOOD + Math.max(0, OFF)) { judge(n, null, t - n.t); if (done) return; }
      for (let i = notes.length - 1; i >= 0; i--) if (notes[i].judged && notes[i].t < t - 2) notes.splice(i, 1);
      updatePads();
      if (!endless && S.judged >= total) {
        if (!endAt) endAt = t + 0.9;
        if (t >= endAt) { finish(false); return; }
      }
      raf = requestAnimationFrame(loop);
    }
    function draw(t) {
      const lineY = H - 34;
      for (const n of notes) {
        if (n.judged) continue;
        const start = n.t - n.fall;
        if (t < start) continue;
        if (!n.el) {
          n.el = document.createElement('div'); n.el.className = 'bt-note';
          n.el.innerHTML = `<span class="bt-base">${esc(n.verb)}</span><div class="bt-segs">${n.opts.map((x) => `<span${x.w.length > 9 ? ' class="long"' : ''}>${esc(x.w)}</span>`).join('')}</div>`;
          field.appendChild(n.el);
        }
        n.el.style.transform = `translate3d(0,${((t - start) / n.fall * lineY - 26).toFixed(1)}px,0)`;
      }
    }
    function pause() {
      if (!running || done) return;
      const t = now();
      running = false; pausedAt = resumeAt ? resumeAt : t; resumeAt = 0; resumeN = 0; elCount.textContent = ''; cancelAnimationFrame(raf);
      Sound.cutBeat();
      beats.forEach((b) => { if (b.t > pausedAt) b.played = false; });
      if (o.onPause) o.onPause(true);
      field.classList.add('hide'); target = null; padW.forEach((p) => { p.textContent = '·'; }); // no free reading time
      E('bt-paused').classList.remove('hidden');
    }
    function resume() {
      if (running || done || UI.open) return;
      const lead = 1.65, t = now(), dt = t + lead - pausedAt;
      beats.forEach((b) => { b.t += dt; }); notes.forEach((n) => { n.t += dt; });
      nextBeatT += dt; if (endAt) endAt += dt;
      resumeAt = t + lead;
      if (o.onPause) o.onPause(false);
      field.classList.remove('hide');
      E('bt-paused').classList.add('hidden');
      if (document.activeElement && root.contains(document.activeElement)) document.activeElement.blur();
      running = true; raf = requestAnimationFrame(loop);
    }
    function onKey(e) {
      if (e.repeat || UI.open) return;
      const k = String(e.key).toLowerCase();
      if (k === ' ' || k === 'p') { e.preventDefault(); if (running) pause(); else resume(); return; }
      if (k === 'escape') { e.preventDefault(); if (running) pause(); return; }
      if (k in LANE_KEYS && !e.ctrlKey && !e.metaKey && !e.altKey) { if (running) e.preventDefault(); hit(LANE_KEYS[k], e.timeStamp); }
    }
    const onKeyUp = (e) => { if (e.key === ' ' && root.contains(e.target)) e.preventDefault(); }; // Space must not also "click" a focused button
    function onVis() { if (document.hidden) pause(); }
    function cleanup() {
      if (done) return;
      done = true; running = false; cancelAnimationFrame(raf);
      if (ro) ro.disconnect();
      const s = $('.screen.beating'); if (s) s.classList.remove('beating');
      Sound.cutBeat();
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('keyup', onKeyUp, true);
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('blur', onBlur);
    }
    function onBlur() { if (!document.hasFocus()) pause(); }
    function finish(failed, quit = false) {
      if (done) return;
      cleanup();
      // learn this player's usual tap delay (half a step at a time, only from enough correct taps)
      let shift = 0;
      if (taps.length >= 8) {
        const m = median(taps); shift = m - OFF;
        if (Math.abs(shift) > 0.015) Save.data.settings.beatOffset = Math.round(clamp(OFF + shift * 0.6, -0.1, 0.2) * 1000) / 1000;
      }
      Save.save();
      const n = endless ? Math.max(1, S.judged) : total;
      const acc = clamp((S.perfect + 0.8 * S.good) / n, 0, 1);
      resolve(Object.assign({}, S, { failed, quit, acc, grade: gradeOf(acc), total: n, shift, endless }));
    }
    pads.forEach((p) => p.addEventListener('pointerdown', (e) => { e.preventDefault(); Sound.init(); hit(+p.dataset.l, e.timeStamp); }));
    pads.forEach((p) => p.addEventListener('contextmenu', (e) => e.preventDefault()));
    $$('.bt-lane', field).forEach((l, i) => l.addEventListener('pointerdown', (e) => { e.preventDefault(); hit(i, e.timeStamp); }));
    E('bt-pause').onclick = () => (running ? pause() : resume());
    E('bt-resume').onclick = resume;
    E('bt-quit').onclick = () => finish(true, true);
    document.addEventListener('keydown', onKey);
    document.addEventListener('keyup', onKeyUp, true);
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('blur', onBlur);
    if (o.onCleanup) o.onCleanup(cleanup);
    hud();
    const scr = root.closest('.screen'); if (scr) { scr.scrollTop = 0; scr.classList.add('beating'); }
    raf = requestAnimationFrame(loop);
  });
}

/* how-to card shared by the stage and the arcade */
function beatHowTo() {
  return `<div class="bt-how"><div class="bt-demo"><span class="bt-base">go</span><div class="bt-segs"><span>goed</span><span class="ok">went</span><span>gone</span></div><i></i></div>
    <p>Verbs fall to the beat. When a verb touches the line, hit the lane with its <b>simple past (V2)</b> form.</p>
    <p class="tr on">Saat kata kerja menyentuh garis, tekan jalur yang berisi bentuk lampau (V2) yang benar. Hindari V1, V3, dan bentuk yang salah eja.</p>
    <p class="keys"><kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> or <kbd>←</kbd> <kbd>↓</kbd> <kbd>→</kbd> on a keyboard · tap the pads on a phone · <kbd>Space</kbd> = pause</p></div>`;
}
/* result card shared by both modes */
function beatResult(res, title) {
  const missN = res.miss + (res.failed && Number.isFinite(res.total) ? Math.max(0, res.total - res.judged) : 0);
  return `<div class="bt-grade g${res.grade}">${res.grade}</div>
      <h3>${title}</h3>
      <div class="bt-stats"><span><b>${res.score.toLocaleString('en-US')}</b>score</span><span><b>×${res.maxCombo}</b>max combo</span><span><b>${res.endless ? res.maxBpm : Math.round(res.acc * 100) + '%'}</b>${res.endless ? 'top BPM' : 'accuracy'}</span></div>
      <div class="bt-jd"><span class="perf">PERFECT ${res.perfect}</span><span class="good">GOOD ${res.good}</span><span class="miss">MISS ${missN}</span></div>
      ${Math.abs(res.shift) > 0.03 ? `<p class="bt-tune">${icon('clock')} Kamu biasanya menekan ${Math.round(Math.abs(res.shift) * 1000)} ms ${res.shift > 0 ? 'terlambat' : 'terlalu cepat'}. Timing sudah disesuaikan untuk ronde berikutnya.</p>` : ''}
      ${res.missed.length ? `<h4>Verbs to review</h4><ul class="bt-rev">${res.missed.slice(0, 8).map((x) => `<li><b>${x.verb} → ${VERBS[x.verb].p}</b> <small>(${esc(VERBS[x.verb].id)})</small>${x.chosen ? `<br><small>You hit “${esc(x.chosen)}”: ${esc(x.why)}</small>` : ''}</li>`).join('')}</ul>` : res.judged ? '<p class="center">Every verb on point!</p>' : ''}`;
}

STAGE.beat = {
  async run(root, next) {
    const g = G, m = g.m, relaxed = Save.data.settings.relaxed;
    const count = relaxed ? 12 : 14, bpm = relaxed ? 76 : m.twist === 'timed' ? 100 : [84, 84, 92, 98][m.tier];
    root.innerHTML = `<div class="card pop-in bt-intro"><div class="ask-k"><span>${icon('beat')} Past Tense Beat · ${count} notes · ${bpm} BPM ${relaxed ? '· relaxed' : ''}</span></div>
      <h3>Drop the past tense!</h3>${beatHowTo()}
      <div class="bt-verbs"><small>In this round:</small>${m.verbs.map((v) => `<span>${v}</span>`).join('')}</div>
      <div class="row-btns center"><button class="btn primary big" id="bt-go">${icon('play')} Start the beat</button></div></div>`;
    await new Promise((r) => { $('#bt-go', root).onclick = r; });
    let best = null, missed = [], tries = 0;
    for (;;) {
      tries++;
      Sound.init(); Music.stop();
      const box = document.createElement('div'); root.innerHTML = ''; root.appendChild(box);
      const res = await runBeat(box, { verbs: m.verbs, count, bpm, relaxed, onCleanup: (f) => g.cleanup.push(f), onPause: (p) => { g.held = p; } });
      if (G !== g) return;
      g.held = false;
      Music.start();
      if (!best || res.acc > best.acc) best = res;
      res.missed.forEach((x) => { if (!missed.some((y) => y.verb === x.verb)) missed.push(x); });
      if (!res.failed && res.miss === 0) award('fc');
      Sound.play(res.acc >= 0.7 ? 'level' : 'sad');
      if (res.acc >= 0.85) UI.confetti(50);
      const canRetry = tries < 3 && best.acc < 0.95;
      root.innerHTML = `<div class="card pop-in bt-res">${beatResult(res, res.quit ? 'Round ended' : res.failed ? 'Battery died!' : res.miss === 0 ? 'FULL COMBO!' : 'Round clear!')}
        ${res.failed && !res.quit ? '<p class="note">Baterai habis karena terlalu banyak miss. Coba lagi, atau nyalakan Relaxed mode di Settings kalau terlalu cepat.</p>' : ''}
        ${tries > 1 ? `<p class="note">Nilai yang dipakai: percobaan terbaikmu (${Math.round(best.acc * 100)}%).</p>` : ''}</div>`;
      const again = await new Promise((r) => {
        const b = document.createElement('div'); b.className = 'row-btns center stage-end';
        b.innerHTML = `${canRetry ? `<button class="btn ${res.acc < 0.7 ? 'primary' : 'ghost'} bt-again">${icon('replay')} Try again</button>` : ''}<button class="btn ${canRetry && res.acc < 0.7 ? 'ghost' : 'primary'} big bt-cont">Next stage ${icon('next')}</button>`;
        root.appendChild(b); $('.bt-cont', b).focus({ preventScroll: true });
        $('.bt-cont', b).onclick = () => r(false); if (canRetry) $('.bt-again', b).onclick = () => r(true);
      });
      if (G !== g) return;
      if (!again) break;
    }
    g.add('grammar', Math.round(best.acc * 6 * 10) / 10, 6);
    g.beat = { grade: best.grade };
    missed.forEach((x) => g.miss('Past Tense Beat', `Past tense of “${x.verb}”`, `${x.verb} → ${VERBS[x.verb].p}`, x.chosen ? x.why : 'Belum sempat ditekan tepat waktu.'));
    next();
  },
};
