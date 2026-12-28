'use strict';
/* ============================================================
   STAGE · VOICE NOTE — a friend's voice note about the same day:
   listening questions + spot the detail they remembered
   differently. Play, pause, go back 5 seconds, slow it down.
   ============================================================ */
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
STAGE.voice = {
  async run(root, next) {
    const g = G, m = g.m, v = m.voice, canTalk = Voice.ok;
    const secs = Math.round(words(v.t).length / 2.6), N = 34, r = Art.seeded(v.t.length);
    let transcript = !canTalk, plays = 0, rate = 0.95, state = 'idle', raf = 0, started = false;
    root.innerHTML = `<div class="learn card"><h3>${icon('voice')} Voice Note</h3>
      <p><b>${esc(v.from)}</b> sent you a voice note about the same day. Listen, answer the questions, and find what ${esc(v.from)} remembered <b>differently</b> from your post.</p>
      <div class="tr">${esc(v.from)} mengirim voice note tentang hari yang sama. Dengarkan, jawab pertanyaan, dan temukan detail yang berbeda dari postinganmu.</div></div>
      <div class="chat card pop-in">
        <div class="chat-h">${avatarHtml(Art.voiceFace(v.from))}<div><b>${esc(v.from)}</b><small>online</small></div></div>
        <div class="vn ${canTalk ? '' : 'off'}">
          <button class="vn-play" aria-label="Play the voice note">${icon('play')}</button>
          <div class="vn-wave" aria-hidden="true">${Array.from({ length: N }, () => `<i style="--h:${Math.round(24 + r() * 76)}%"></i>`).join('')}</div>
          <span class="vn-t">${mmss(secs)}</span>
        </div>
        <div class="vn-tools"><button class="chip vn-back" disabled>${icon('replay')} 5 s</button><button class="chip vn-speed">Speed 1×</button><button class="chip vn-tx">${icon('news')} Transcript ${canTalk ? '<small>(−25%)</small>' : ''}</button><span class="vn-plays"></span></div>
        ${canTalk ? '' : `<div class="fb part"><span class="fb-ic">${icon('mute')}</span><div>Voice is off or not supported on this device, so the transcript is shown instead. Nyalakan Voices di Settings untuk latihan menyimak.</div></div>`}
        <div class="vn-text ${transcript ? '' : 'hidden'}">${UI.en(v.t, v.tr)}</div>
        <details class="vn-post"><summary>${icon('roll')} Open my post again</summary><div class="no-vw">${m.events.map((e) => `<p>${esc(Rich.plain(e.t))}</p>`).join('')}</div></details>
      </div>
      <div class="vn-qs"></div>`;
    const waveEl = $('.vn-wave', root), bars = $$('i', waveEl), playBtn = $('.vn-play', root), back = $('.vn-back', root), tEl = $('.vn-t', root);
    const paint = (p) => bars.forEach((b, i) => b.classList.toggle('past', i / N < p));
    const tick = () => {
      if (!playBtn.isConnected || state !== 'on') return;
      const c = Voice.clip;
      if (c && c.duration) { paint(c.currentTime / c.duration); tEl.textContent = mmss(c.currentTime); back.disabled = false; }
      raf = requestAnimationFrame(tick);
    };
    const set = (s) => {
      state = s; const on = s === 'on';
      waveEl.classList.toggle('on', on); playBtn.innerHTML = icon(on ? 'pause' : 'play'); playBtn.setAttribute('aria-label', on ? 'Pause' : 'Play the voice note');
      cancelAnimationFrame(raf);
      if (on) tick();
      if (s === 'idle') { paint(0); back.disabled = true; tEl.textContent = mmss(secs); }
    };
    const start = () => { if (!started) { started = true; questions(); } };
    playBtn.onclick = () => {
      Sound.init();
      if (!canTalk) { Sound.play('bad'); start(); return; }
      const c = Voice.clip;
      if (state === 'on') { if (c) { c.pause(); set('held'); } else Voice.stop(); return; }
      if (state === 'held' && c) { c.play().catch(() => {}); set('on'); return; }
      plays++; $('.vn-plays', root).textContent = `played ${plays}×`;
      Music.stop();
      Voice.say(v.t, { gender: v.g, rate, onend: () => { if (!playBtn.isConnected) return; set('idle'); if (G === g) Music.start(); } });
      set('on'); start();
    };
    back.onclick = () => { const c = Voice.clip; if (!c) return; c.currentTime = Math.max(0, c.currentTime - 5); if (state === 'held') { c.play().catch(() => {}); set('on'); } };
    $('.vn-speed', root).onclick = (e) => {
      rate = rate > 0.9 ? 0.75 : 0.95; e.currentTarget.textContent = rate > 0.9 ? 'Speed 1×' : 'Speed 0.8×';
      if (Voice.clip) Voice.clip.playbackRate = rate / 0.95;
    };
    $('.vn-tx', root).onclick = () => { transcript = true; $('.vn-text', root).classList.remove('hidden'); $('.vn-tx', root).disabled = true; start(); };
    g.cleanup.push(() => { cancelAnimationFrame(raf); Voice.stop(); });
    const qs = $('.vn-qs', root);
    async function questions() {
      let right = 0;
      for (let i = 0; i < v.qs.length; i++) { const a = await ask(qs, voiceQ(m, i, () => (transcript && canTalk ? 0.75 : 1))); if (a.s === 2) right++; }
      if (right === v.qs.length) award('ears');
      if (!transcript) { $('.vn-text', root).classList.remove('hidden'); $('.vn-tx', root).disabled = true; }
      await UI.next(qs);
      Voice.stop();
      next();
    }
    if (!canTalk) start();
  },
};
/* mult is read when the player answers: opening the transcript first lowers the points */
function voiceQ(m, i, mult = 1) {
  const q = m.voice.qs[i];
  return {
    kicker: q.diff ? `${icon('target')} Spot the difference` : `${icon('ear')} Listening`, skill: 'listening', max: 2, mult,
    where: 'Voice Note', q: q.q, tr: q.tr, ref: `l:${m.id}:${i}`,
    opts: q.opts.map((o) => ({ t: o, s: o === q.a ? 2 : 0, why: o === q.a ? q.why : `Bukan. ${q.why}` })),
  };
}
