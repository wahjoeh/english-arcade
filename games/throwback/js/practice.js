'use strict';
/* ============================================================
   FIX-IT DRAFTS — "practice my mistakes".
   Every wrong answer in a memory (or in the beat) leaves a short
   reference in Save.data.drill; this mode turns it back into a
   question and asks it again until it was answered right twice.

   refs:  b:verb          past tense of a verb
          g:mem:i         glitch sentence i
          l:mem:i         voice-note question i
          c:mem:i         missing connector of event i
          v:mem:word      vocabulary
          t:mem:ori|reo|e2  which part of the text is it?
          w:mem:who|where|when   orientation details
          i:mem           irrelevant sentence
          o:mem           order of events
   ============================================================ */
const Drill = {
  NEED: 2, MAX: 60, ROUND: 8,
  get list() {
    if (!Save.data.drill || typeof Save.data.drill !== 'object') {
      // older saves: start with the verbs that were missed at least as often as they were hit
      Save.data.drill = {};
      Object.entries(Save.data.vstats).filter(([v, s]) => VERBS[v] && Array.isArray(s) && s[1] > 0 && s[1] >= s[0]).slice(0, 12).forEach(([v]) => { Save.data.drill['b:' + v] = 1; });
    }
    return Save.data.drill;
  },
  refs() { return Object.keys(this.list).filter((r) => { try { return !!this.build(r); } catch (e) { return false; } }); },
  get count() { return this.refs().length; },
  miss(ref) {
    if (!ref) return;
    const d = this.list; delete d[ref]; d[ref] = this.NEED; // newest last
    const keys = Object.keys(d); if (keys.length > this.MAX) delete d[keys[0]];
    Save.save();
  },
  /* one right answer; true when the item is mastered now */
  right(ref) {
    const d = this.list; if (!(ref in d)) return false;
    d[ref] = (+d[ref] || 1) - 1;
    const done = d[ref] <= 0; if (done) delete d[ref];
    Save.save(); return done;
  },
  /* reference → question for ask() */
  build(ref) {
    const [k, a, b] = ref.split(/:(.+?)(?::(.+))?$/), m = k === 'b' ? null : MEMORIES.find((x) => x.id === a);
    if (k !== 'b' && !m) return null;
    const from = m ? ` · ${m.title}` : '';
    const Q = (kick, ic, o) => Object.assign({}, o, { kicker: `${icon(ic)} ${kick}${esc(from)}`, skill: '', where: '', ref: '' });
    switch (k) {
      case 'b': {
        const v = VERBS[a]; if (!v) return null;
        return Q('Past tense', 'beat', { q: `“${a}” (${v.id}) → past tense (V2)?`, tr: 'Pilih bentuk lampau (V2) yang benar.', opts: beatOptions(a).map((o) => ({ t: o.w, s: o.ok ? 2 : 0, why: o.ok ? `${a} → ${v.p} (${v.id}).` : o.why })) });
      }
      case 'g': {
        const g = m.glitch[+b]; if (!g) return null;
        const html = fixedSentence(g, () => '<span class="gap">____</span>');
        return Q('Glitch Fix', 'glitch', { q: 'Complete the sentence with the correct form.', tr: 'Lengkapi kalimat dengan bentuk yang benar.', extra: `<div class="g-sent clean">${html}</div>`, opts: [...g.opts, g.bad].map((o) => ({ t: o, s: o === g.fix ? 2 : 0, why: g.why })) });
      }
      case 'l': return m.voice && m.voice.qs[+b] ? Q('Voice Note', 'ear', Object.assign(voiceQ(m, +b), { extra: Voice.ok ? `<button class="chip dr-say" data-say="${esc(m.voice.t)}" data-g="${m.voice.g}">${icon('play')} Play ${esc(m.voice.from)}’s voice note</button>` : `<div class="vn-text">${esc(m.voice.t)}</div>`, after: () => `<div class="vn-text">${esc(m.voice.t)}</div>` })) : null;
      case 'c': { const q = m.events[+b] && connectorQ(m, +b); return q ? Q('Connector', 'clock', q) : null; }
      case 'v': return m.vocab[b] ? Q('Word check', 'words', vocabQ(m, b)) : null;
      case 't': {
        const part = b === 'ori' || b === 'reo' ? b : 'ev', s = part === 'ev' ? m.events[+b.slice(1)] : m[part]; if (!s) return null;
        return Q('Text structure', 'tag', { q: `Which part of the recount is this?\n“${Rich.plain(s.t)}”`, tr: 'Kalimat ini bagian apa?', shuffleOpts: false, opts: Object.entries(TAGS).map(([x, t]) => ({ t: t.name, s: x === part ? 2 : 0, why: TAGS[part].why })) });
      }
      case 'w': {
        if (!WWW[b]) return null;
        const ph = { who: m.ori.who[m.ori.who.length - 1], where: m.ori.where, when: m.ori.when };
        return Q('Orientation', 'pin', { q: `“${Rich.plain(m.ori.t)}”\nWhich words tell ${b.toUpperCase()}?`, tr: `Bagian mana yang menunjukkan ${WWW[b].id}?`, opts: Object.keys(ph).map((x) => ({ t: ph[x], s: x === b ? 2 : 0, why: x === b ? `${WWW[b].why}.` : `“${ph[x]}” menjawab ${x.toUpperCase()}. ${WWW[b].why}.` })) });
      }
      case 'i': return Q('Irrelevant sentence', 'trash', { q: `Which sentence does NOT belong in “${m.title}”?`, tr: 'Kalimat mana yang tidak relevan?', opts: [{ t: m.irr.t, s: 2, why: m.irr.why }, ...shuffle(m.events).slice(0, 2).map((e) => ({ t: Rich.plain(e.t), s: 0, why: 'Kalimat ini salah satu peristiwa dalam cerita.' }))] });
      case 'o': return Q('Order of events', 'roll', sequenceQ(m, rand(m.events.length - 1)));
      default: return null;
    }
  },
};

/* the practice screen: a list first, then a short round */
function showDrill() {
  if (G) endRun();
  const n = Drill.count, scr = $('#screen-drill');
  const groups = [['b', 'beat', 'Past tense verbs'], ['g', 'glitch', 'Glitch sentences'], ['l', 'ear', 'Listening'], ['c', 'clock', 'Connectors'], ['o', 'roll', 'Order of events'], ['t', 'tag', 'Text structure'], ['w', 'pin', 'Who / where / when'], ['i', 'trash', 'Irrelevant sentences'], ['v', 'words', 'Vocabulary']];
  const refs = Drill.refs();
  scr.innerHTML = `<header class="app-bar"><button class="hbtn" id="dr-back" aria-label="Back to the feed">${icon('back')}</button><h2>Fix-it Drafts</h2><span class="hbtn-gap"></span></header>
    <div class="dr-wrap"><div class="card center dr-hero">
      <div class="dr-n"><b>${n}</b><small>${n === 1 ? 'draft' : 'drafts'} to fix</small></div>
      ${n ? `<p>Soal yang pernah kamu jawab salah menunggu di sini. Jawab benar <b>dua kali</b> supaya sebuah soal hilang dari daftar.</p>
        <button class="btn primary big" id="dr-go">${icon('play')} Practise ${Math.min(n, Drill.ROUND)} now</button>`
    : '<p>Belum ada kesalahan yang perlu diperbaiki. Mainkan sebuah memori atau Endless Beat; soal yang salah akan muncul di sini.</p><button class="btn primary big" id="dr-home">Back to my feed</button>'}
    </div>
    ${n ? `<div class="card dr-list">${groups.map(([k, ic, t]) => { const c = refs.filter((r) => r.startsWith(k + ':')); return c.length ? `<div class="dr-g"><span>${icon(ic)}</span><div><b>${t}</b><small>${k === 'b' ? c.slice(0, 8).map((r) => r.slice(2)).join(', ') + (c.length > 8 ? '…' : '') : [...new Set(c.map((r) => MEMORIES.find((m) => m.id === r.split(':')[1]).title))].slice(0, 3).join(' · ')}</small></div><em>${c.length}</em></div>` : ''; }).join('')}</div>` : ''}</div>`;
  UI.show('drill'); Music.start();
  $('#dr-back').onclick = showFeed;
  const go = $('#dr-go'); if (go) go.onclick = runDrill;
  const home = $('#dr-home'); if (home) home.onclick = showFeed;
}

async function runDrill() {
  const scr = $('#screen-drill'), token = {}; Drill.token = token;
  const start = shuffle(Drill.refs()).slice(0, Drill.ROUND), queue = start.slice();
  let asked = 0, right = 0, mastered = 0, streak = 0;
  const LIMIT = start.length * 3;
  scr.innerHTML = `<header class="app-bar"><button class="hbtn" id="dr-x" aria-label="Stop practising">${icon('x')}</button><div class="dr-bar" role="progressbar" aria-label="Mastered"><i></i></div><span class="dr-c">0/${start.length}</span></header><div class="dr-play"></div>`;
  scr.scrollTop = 0;
  const alive = () => Drill.token === token && $('.screen.active') === scr;
  $('#dr-x').onclick = () => { Drill.token = null; Voice.stop(); showDrill(); };
  const play = $('.dr-play', scr);
  while (queue.length && asked < LIMIT) {
    const ref = queue.shift(), q = Drill.build(ref); if (!q) continue;
    play.innerHTML = '';
    const r = await ask(play, Object.assign(q, { onPick: (o) => {
      asked++;
      if (o.s === 2) { right++; streak++; if (streak >= 3 && streak % 3 === 0) UI.toast(`${icon('fire')} <div>${streak} benar berturut-turut!</div>`); if (Drill.right(ref)) { mastered++; Sound.play('fix'); $('.dr-bar i', scr).style.width = mastered / start.length * 100 + '%'; $('.dr-c', scr).textContent = `${mastered}/${start.length}`; } }
      else { streak = 0; Drill.miss(ref); }
    } }));
    Voice.stop();
    if (!alive()) return;
    if (r.s < 2) queue.splice(Math.min(2, queue.length), 0, ref); // a wrong one comes back soon
    else if (ref in Drill.list) queue.push(ref);
  }
  if (!alive()) return;
  Drill.token = null; $('#toasts').innerHTML = '';
  const xp = mastered * 5 + right; if (xp) addXP(xp);
  if (mastered >= 5) award('fixer');
  const left = Drill.count, acc = asked ? Math.round(right / asked * 100) : 0;
  Sound.play(mastered ? 'level' : 'ok'); if (mastered === start.length) UI.confetti(60);
  scr.innerHTML = `<header class="app-bar"><button class="hbtn" id="dr-x" aria-label="Back">${icon('back')}</button><h2>Fix-it Drafts</h2><span class="hbtn-gap"></span></header>
    <div class="card center pop-in dr-end"><div class="dr-n"><b>${mastered}/${start.length}</b><small>mastered</small></div>
      <h3>${mastered === start.length ? 'All fixed!' : 'Nice repair work!'}</h3>
      <p>${right} dari ${asked} jawaban benar (${acc}%) · +${xp} XP</p><p class="note">${left ? `Masih ada ${left} soal di daftar latihanmu.` : 'Daftar latihanmu kosong. Hebat!'}</p>
      <div class="row-btns center">${left ? `<button class="btn primary big" id="dr-more">${icon('replay')} Practise more</button>` : ''}<button class="btn ${left ? 'ghost' : 'primary big'}" id="dr-feed">Back to my feed</button></div></div>`;
  scr.scrollTop = 0;
  $('#dr-x').onclick = showDrill; $('#dr-feed').onclick = showFeed;
  const more = $('#dr-more'); if (more) more.onclick = runDrill;
}
