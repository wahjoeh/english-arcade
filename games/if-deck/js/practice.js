'use strict';
/* ============================================================
   REPAIR BAY: every missed item is kept (Save.data.mist) and asked
   again until it is answered correctly twice. Free practice picks
   items from the open worlds.
   ============================================================ */
const MASTER = 2;
const Mist = {
  add(ref) {
    const m = Save.data.mist; if (!itemByRef(ref)) return;
    delete m[ref]; m[ref] = 0; // newest last, streak back to zero
    const keys = Object.keys(m); if (keys.length > 60) delete m[keys[0]];
    Save.save();
  },
  list() { return Object.keys(Save.data.mist).filter((r) => itemByRef(r)); },
  /* returns true when the item has just been mastered */
  good(ref) {
    const m = Save.data.mist; if (!(ref in m)) return false;
    m[ref]++;
    const done = m[ref] >= MASTER;
    if (done) { delete m[ref]; Save.data.fixed++; if (Save.data.fixed >= 10) award('repair'); }
    Save.save(); return done;
  },
};
const FREE = [['mix', 'Campuran', 'timeline', ['fix', 'verb', 'link', 'reality', 'echo', 'word']], ['grammar', 'Grammar', 'gear', ['fix', 'verb', 'link', 'comma']], ['reading', 'Meaning', 'reality', ['reality']],
  ['listening', 'Listening', 'echo', ['echo']], ['vocab', 'Vocabulary', 'word', ['word']], ['writing', 'Writing', 'write', ['write']]];

let P = null; // the running practice session
function openRepair() {
  const due = Mist.list(), kinds = {};
  due.forEach((r) => { const k = r.split(':')[0]; kinds[k] = (kinds[k] || 0) + 1; });
  P = null; Rich.world = null; Music.setMood('menu'); Threads.setPalette(['#1c1030', '#5a2350', '#ffc94d'], 0.8);
  $('#screen-practice').innerHTML = `<div class="prac"><div class="panel-head">${ic('repair')}<h2>REPAIR BAY</h2><button class="hbtn" id="pr-back">${ic('map', 'inl')}<span>Map</span></button></div>
    <div class="pr-card"><h3>${due.length ? `${due.length} mistake${due.length > 1 ? 's' : ''} to repair` : 'Nothing to repair'}</h3>
      <p class="id-note">${due.length ? 'Soal yang pernah salah dikumpulkan di sini. Jawab benar 2 kali, dan soal itu dianggap sudah dikuasai.' : 'Belum ada soal yang salah. Soal yang salah saat bermain akan muncul di sini. Sementara itu, coba latihan bebas di bawah.'}</p>
      <div class="pr-kinds">${Object.entries(kinds).map(([k, n]) => `<span>${ic(MINIS[k].icon, 'inl')} ${esc(MINIS[k].name)} <b>${n}</b></span>`).join('')}</div>
      ${due.length ? `<button class="btn play big" id="pr-go">Start repairing ›</button>` : ''}<p class="small">Sudah dikuasai: <b>${Save.data.fixed}</b></p></div>
    <div class="pr-card"><h3>Free practice</h3><p class="id-note">Latihan 6 soal tanpa target skor, dari world yang sudah terbuka.</p>
      <div class="pr-free">${FREE.map(([k, n, icn], i) => `<button class="fr" data-f="${i}">${ic(icn)}<b>${n}</b></button>`).join('')}</div></div></div>`;
  UI.show('practice');
  $('#pr-back').onclick = showMap;
  if (due.length) $('#pr-go').onclick = () => runPractice(shuffle(due).slice(0, 6), true);
  $$('[data-f]').forEach((b) => b.onclick = () => {
    const kindsF = FREE[+b.dataset.f][3], pools = kindsF.map((k) => shuffle(refsOf(k, playableWorlds()))), q = [];
    for (let i = 0; q.length < (kindsF[0] === 'write' ? 3 : 6) && i < 60; i++) { const x = pools[i % pools.length].pop(); if (x) q.push(x); }
    runPractice(shuffle(q), false);
  });
}
async function runPractice(queue, repair) {
  const S = P = { total: 0, right: 0, mastered: 0, tries: {} };
  const items = queue.slice();
  $('#screen-practice').innerHTML = `<div class="prac"><div class="panel-head">${ic('repair')}<h2>${repair ? 'REPAIR BAY' : 'FREE PRACTICE'}</h2><button class="hbtn" id="pr-back">${ic('cross', 'inl')}<span>Stop</span></button></div>
    <div class="pr-bar"><div class="bar"><i id="pr-prog" style="width:0%"></i></div><b id="pr-left"></b></div><div id="pr-body"></div></div>`;
  UI.guard(); window.scrollTo(0, 0);
  $('#pr-back').onclick = () => { Voice.stop(); openRepair(); };
  let doneN = 0;
  while (items.length) {
    const ref = items.shift(), item = itemByRef(ref); if (!item) continue;
    $('#pr-left').textContent = `${items.length + 1} left`;
    S.tries[ref] = (S.tries[ref] || 0) + 1;
    await runMini($('#pr-body'), item, (sc) => {
      if (P !== S) return '';
      S.total++;
      if (sc >= 1) {
        S.right++;
        const m = Mist.good(ref); if (m) S.mastered++;
        if (m) return `<div class="earn">${ic('star', 'inl')} Dikuasai!</div>`;
        if (ref in Save.data.mist && S.tries[ref] < 5) { items.push(ref); return '<div class="earn"><small>1 dari 2. Soal ini akan muncul sekali lagi.</small></div>'; }
      } else { Mist.add(ref); if (S.tries[ref] < 5) { items.splice(Math.min(2, items.length), 0, ref); return '<div class="earn"><small>Soal ini akan muncul lagi sebentar.</small></div>'; } }
      return '';
    });
    if (P !== S || !$('#pr-body')) return;
    doneN++; $('#pr-prog').style.width = Math.round(doneN / (doneN + items.length) * 100) + '%';
  }
  const xp = S.right * 2 + S.mastered * 5; addXP(xp);
  $('#pr-left').textContent = 'Done';
  const left = Mist.list().length;
  $('#pr-body').innerHTML = `<div class="pr-card center pop-in">${ic(S.mastered || S.right === S.total ? 'trophy' : 'repair', 'zone-ic')}<h3>${repair ? `${S.mastered} mistake${S.mastered === 1 ? '' : 's'} mastered` : `${S.right} / ${S.total} correct`}</h3>
    <p>+${xp} XP</p>${left ? `<p class="id-note">Masih ada ${left} soal di Repair Bay.</p>` : '<p class="id-note">Repair Bay kosong. Hebat!</p>'}
    <div class="row-btns center">${left ? '<button class="btn play" id="pr-more">Keep repairing ›</button>' : ''}<button class="btn ghost" id="pr-map">${ic('map', 'inl')} Map</button></div></div>`;
  UI.guard(400); Sound.play('fanfare'); if (S.mastered) UI.confetti(40);
  if (left) $('#pr-more').onclick = () => runPractice(shuffle(Mist.list()).slice(0, 6), true);
  $('#pr-map').onclick = showMap;
}
