'use strict';
/* ============================================================
   LEARNING EXTRAS: mistake bank + practice room, badges,
   and the first-time guide (Indonesian, skippable).
   Loaded before game.js; uses its globals only at run time.
   ============================================================ */

/* ---------- mistake bank: a missed question stays until it is answered
   correctly twice in a row ---------- */
const MASTER_STREAK = 2;
const Learn = {
  bank() { if (!Array.isArray(progress.review)) progress.review = []; return progress.review; },
  count() { return this.bank().length; },
  miss(q) {
    if (!q || !q.key) return;
    const bank = this.bank();
    const i = bank.findIndex((it) => it.q.key === q.key);
    const old = i >= 0 ? bank.splice(i, 1)[0] : null;
    bank.unshift({ q: JSON.parse(JSON.stringify(q)), s: 0, n: (old ? old.n : 0) + 1 });
    if (bank.length > 30) bank.length = 30;
    save();
  },
  // returns true when this answer finished the question
  hit(q) {
    const bank = this.bank();
    const i = bank.findIndex((it) => it.q.key === q.key);
    if (i < 0) return false;
    bank[i].s++;
    const done = bank[i].s >= MASTER_STREAK;
    if (done) {
      bank.splice(i, 1);
      progress.mastered = (progress.mastered || 0) + 1;
      if (progress.mastered >= 5) awardBadge('review');
    }
    save();
    return done;
  },
  // sometimes a prisoner asks an old mistake again (spaced review)
  due(used) {
    if (Math.random() > 0.3) return null;
    const list = this.bank().filter((it) => !used.has(it.q.key) && (it.q.kind !== 'listen' || (progress.sound && HAS_TTS)));
    if (!list.length) return null;
    const q = reshuffled(pick(list).q);
    used.add(q.key);
    q.again = true;
    return q;
  },
};
// same question, choices in a new order
function reshuffled(src) {
  const q = JSON.parse(JSON.stringify(src));
  if (q.kind === 'choice' || q.kind === 'listen') q.options = shuffle(q.options);
  if (q.kind === 'order') q.words = shuffle(q.words);
  if (q.kind === 'pics') {
    const order = shuffle(q.people.map((_, i) => i));
    const why = {};
    order.forEach((old, i) => { if (q.why && q.why[old]) why[i] = q.why[old].replace(/di gambar \d/, 'di gambar ' + (i + 1)); });
    q.people = order.map((i) => q.people[i]);
    q.answerIdx = order.indexOf(src.answerIdx);
    q.why = why;
  }
  return q;
}

/* ---------- practice room ---------- */
const Practice = {
  queue: [], total: 0, done: 0, w: null, from: 'title',
  open(from) {
    this.from = from;
    const items = Learn.bank().filter((it) => it.q.kind !== 'listen' || (progress.sound && HAS_TTS))
      .slice().sort((a, b) => a.s - b.s).slice(0, 6);
    this.queue = items.map((it) => it.q);
    this.total = this.queue.length; this.done = 0;
    setState('practice');
    showScreen('screen-practice');
    this.next();
  },
  progressBar() {
    $('pr-progress').innerHTML = `<span class="bar"><i style="width:${this.total ? (100 * this.done) / this.total : 100}%"></i></span>`
      + `<b>Dikuasai ${this.done}/${this.total}</b>`;
  },
  next() {
    this.progressBar();
    $('pr-next').classList.add('hidden');
    if (!this.queue.length) { this.finish(); return; }
    const q = reshuffled(this.queue[0]);
    $('pr-head').innerHTML = `<span class="q-tag">${q.tag || 'ENGLISH'}</span> ${q.q}`;
    this.trans(q);
    this.w = renderQuestion($('pr-quiz'), q, { onAnswer: (ok) => this.answered(ok) });
    $('screen-practice').querySelector('.sheet-body').scrollTop = 0;
  },
  trans(q = this.w && this.w.q) {
    $('pr-trans').innerHTML = G.translate && q ? q.qid || '' : '';
    $('pr-translate').classList.toggle('on', G.translate);
  },
  answered(ok) {
    const src = this.queue.shift();
    let extra = '';
    if (ok) {
      Sound.right();
      if (Learn.hit(src)) { this.done++; extra = ' <span class="fb-bonus">Dikuasai!</span>'; Sound.clue(); }
      else this.queue.push(src);
    } else {
      Sound.wrong();
      Learn.miss(src);
      this.queue.push(src);
    }
    this.progressBar();
    showFeedback(this.w, extra);
    const b = $('pr-next');
    b.innerHTML = this.queue.length ? 'Next question ' + icon('play') : 'Finish ' + icon('play');
    b.classList.remove('hidden');
    b.focus({ preventScroll: true });
    this.w.feedback.scrollIntoView({ block: 'nearest', behavior: REDUCED ? 'auto' : 'smooth' });
    if (!ok) holdButton(b, 1100);
  },
  finish() {
    const left = Learn.count();
    $('pr-head').innerHTML = this.total ? '<b>Practice complete!</b>' : '<b>No mistakes to practise.</b>';
    $('pr-trans').innerHTML = '';
    $('pr-quiz').innerHTML = `<p class="pr-done">${this.total ? `Hebat! Kamu menguasai <b>${this.done}</b> soal.` : 'Belum ada soal yang salah. Mainkan kasus baru!'}`
      + `${left ? ` Masih ada <b>${left}</b> soal lain di daftar latihan.` : ''}</p>`;
    if (left) {
      const more = el('button', 'btn primary', 'Practise more ' + icon('play'));
      more.onclick = () => this.open(this.from);
      $('pr-quiz').appendChild(more);
    }
    this.w = null;
    if (this.total) Sound.win();
  },
  close() {
    if (window.KVoice) KVoice.stop();
    if (this.from === 'result') { setState('result'); showScreen('screen-result'); updatePracticeButtons(); }
    else renderTitle();
  },
};

/* ---------- badges ---------- */
const BADGES = [
  { id: 'first', icon: 'star', en: 'First Arrest', how: 'Tangkap satu napi yang kabur.' },
  { id: 'clean', icon: 'check', en: 'Perfect English', how: 'Selesaikan kasus tanpa satu pun jawaban salah.' },
  { id: 'combo', icon: 'flame', en: 'On Fire', how: 'Jawab benar 5 kali berturut-turut.' },
  { id: 'liar', icon: 'mask', en: 'Lie Detector', how: 'Pecahkan kasus yang ada pembohongnya.' },
  { id: 'runner', icon: 'run', en: 'Fast Legs', how: 'Kejar dan tangkap napi yang kabur saat ditanya.' },
  { id: 'review', icon: 'book', en: 'Never Give Up', how: 'Kuasai 5 soal di Ruang Latihan.' },
  { id: 'medium', icon: 'map', en: 'Big Prison Boss', how: 'Selesaikan semua hari Medium.' },
  { id: 'hard', icon: 'trophy', en: 'Master Warden', how: 'Selesaikan semua hari Hard.' },
];
let newBadges = [];   // earned since the last results screen
function awardBadge(id, quiet) {
  if (!progress.badges || typeof progress.badges !== 'object') progress.badges = {};
  if (progress.badges[id]) return;
  progress.badges[id] = 1;
  if (!quiet) {
    newBadges.push(id);
    const b = BADGES.find((x) => x.id === id);
    setTimeout(() => toast(`New badge: ${b.en}!`, 2600), 900);
  }
  save();
}
function tierDone(t) { return LEVELS.every((lv, i) => lv.tier !== t || progress.stars[i] > 0); }
// old saves: give the badges their stars already prove
function seedBadges() {
  if (progress.stars.some((s) => s > 0)) awardBadge('first', true);
  if (tierDone('medium')) awardBadge('medium', true);
  if (tierDone('hard')) awardBadge('hard', true);
}
function renderBadges() {
  const have = progress.badges || {};
  $('badge-list').innerHTML = BADGES.map((b) => `<li class="${have[b.id] ? 'got' : ''}">
    <span class="medal">${icon(have[b.id] ? b.icon : 'lock')}</span>
    <span><b>${b.en}</b><i>${b.how}</i></span><span class="sr">${have[b.id] ? '(sudah didapat)' : '(belum)'}</span></li>`).join('');
}

/* ---------- first-time guide: short tips that follow what the player does ---------- */
const COACH = {
  move: () => (IS_TOUCH ? '<b>Geser jarimu</b> di layar untuk berjalan.' : 'Berjalan dengan <b>tombol panah</b> atau <b>WASD</b>.'),
  talk: () => `Dekati napi bertanda <b>?</b> lalu ${IS_TOUCH ? 'tekan tombol <b>TALK</b>' : 'tekan <b>E</b>'}. Jawab soalnya untuk mendapat petunjuk.`,
  clue: () => `Petunjuk tersimpan di <b>Notebook</b> (kanan atas${IS_TOUCH ? '' : ', tombol N'}). Cari semua petunjuk!`,
  desk: () => 'Semua petunjuk terkumpul! Ikuti panah ke <b>mejamu (DESK)</b>.',
  lineup: () => 'Coret (<b>&times;</b>) tersangka yang tidak cocok dengan petunjuk, lalu tangkap yang cocok semua.',
};
const Coach = {
  step: null, timer: 0,
  start() { this.step = progress.coach ? null : 'move'; this.dist = 0; this.draw(); },
  show(step) { if (!this.step || progress.coach) return; clearTimeout(this.timer); this.step = step; this.draw(); },
  hide() { if (this.step) { this.step = 'wait'; this.draw(); } },
  moved(px) { if (this.step === 'move' && (this.dist += px) > 60) this.show('talk'); },
  clue(all) {
    if (!this.step) return;
    if (all) { this.show('desk'); return; }
    this.show('clue');
    this.timer = setTimeout(() => this.hide(), 14000);
  },
  end() { clearTimeout(this.timer); this.step = null; if (!progress.coach) { progress.coach = true; save(); } this.draw(); },
  draw() {
    const box = $('coach');
    const text = this.step && COACH[this.step];
    const visible = text && (G.state === 'play' || (this.step === 'lineup' && G.state === 'lineup'));
    box.classList.toggle('hidden', !visible);
    document.body.classList.toggle('coaching', !!visible);
    if (visible && box.dataset.step !== this.step) { box.dataset.step = this.step; $('coach-text').innerHTML = text(); }
  },
};
