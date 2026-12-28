'use strict';
/* ============================================================
   MAIN: title, profile, multiverse map, handbook, word bank,
         badges, settings, boot
   ============================================================ */
const TITLE_PAIRS = [['If I were you', 'I would play'], ['If you heat ice', 'it melts'], ['Had I known', 'I would have come'], ['If it rains', 'we will stay home']];
let titleT = 0;

function showTitle() {
  Threads.setPalette(['#140d2b', '#3a1f73', '#5ef0ff'], 1);
  const first = Save.data.name ? Save.data.name.split(' ')[0] : '';
  $('#screen-title').innerHTML = `<div class="title-box">
    <p class="t-badge">SMA · English · Conditional Sentences</p>
    <h1 class="t-logo" aria-label="If Deck"><span class="lg if" aria-hidden="true">IF</span><span class="lg res" aria-hidden="true">DECK</span></h1>
    <p class="t-sub">Match an <b class="k-if">IF</b> card with a <b class="k-res">RESULT</b> card. Get the tense and the meaning right, or reality glitches!</p>
    <div class="t-demo" id="t-demo" aria-hidden="true"></div>
    <div class="t-btns"><button class="btn play big" id="t-go">${first ? 'Continue as ' + esc(first) : 'Play'} ›</button>
    ${first ? '<button class="btn ghost" id="t-new">New player</button>' : ''}</div>
    <p class="t-foot">Grammar · Meaning · Listening · Writing · Vocabulary</p></div>`;
  UI.show('title');
  let i = 0;
  const demo = () => {
    const d = $('#t-demo'); if (!d || document.body.dataset.screen !== 'title') { clearInterval(titleT); return; }
    const [a, b] = TITLE_PAIRS[i++ % TITLE_PAIRS.length];
    d.innerHTML = `<div class="pl-cards joined"><div class="card if big"><span class="c-top"><b class="c-kind">IF</b></span><span class="c-text">${esc(a)}</span></div><span class="pl-joint"></span><div class="card res big"><span class="c-top"><b class="c-kind">RESULT</b></span><span class="c-text">${esc(b)}</span></div></div>`;
  };
  clearInterval(titleT); demo(); if (!reduceMotion()) titleT = setInterval(demo, 3600);
  $('#t-go').onclick = () => { Sound.init(); Music.start('menu'); if (Save.data.name) showMap(); else profile(); };
  const n = $('#t-new'); if (n) n.onclick = () => { Sound.init(); profile(true); };
}

function profile(fresh = false) {
  let av = fresh ? 0 : Save.data.av || 0;
  const editing = !fresh && !!Save.data.name;
  const card = UI.modal(`<div class="prof"><h2>${editing ? 'Edit profile' : 'New player'}</h2>
    <p class="id-note">Ketik namamu dan pilih avatar.</p>
    ${fresh && Save.data.name ? `<p class="warn">${ic('warn', 'inl')} Pemain baru akan menghapus semua progres ${esc(Save.data.name)} di perangkat ini.</p>` : ''}
    <label>Your name <input id="pf-name" maxlength="24" autocomplete="off" enterkeyhint="done" value="${fresh ? '' : esc(Save.data.name)}" placeholder="e.g. Rizky Pratama"></label>
    <div class="avs" role="group" aria-label="Avatar">${AVATARS.map((a, i) => `<button class="avb${i === av ? ' on' : ''}" data-i="${i}" aria-label="${a.n}" aria-pressed="${i === av}">${avatarHTML(i)}</button>`).join('')}</div>
    <button class="btn play big" id="pf-go">${editing ? 'Save' : 'Enter the multiverse ›'}</button></div>`);
  $$('.avb', card).forEach((b) => b.onclick = () => { av = +b.dataset.i; $$('.avb', card).forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); Sound.play('card'); });
  const inp = $('#pf-name', card); if (window.matchMedia('(pointer:fine)').matches) inp.focus();
  const go = async () => {
    const nm = inp.value.trim().replace(/\s+/g, ' ').replace(/[<>]/g, '').replace(/(^|\s)(\S)/g, (m, s, c) => s + c.toUpperCase());
    if (nm.length < 2) { UI.shake(inp); inp.focus(); UI.toast('Tulis namamu dulu (minimal 2 huruf).', 'warn'); return; }
    if (fresh && Save.data.name && !(await UI.ask('Start over?', `Semua progres <b>${esc(Save.data.name)}</b> (bintang, XP, lencana) akan dihapus. Ini tidak bisa dibatalkan.`, 'Delete and start', 'Cancel'))) return;
    if (fresh) Save.data = freshData(Save.data.settings);
    Save.data.name = nm; Save.data.av = av; Save.save();
    UI.close(); Music.start('menu'); showMap();
  };
  $('#pf-go', card).onclick = go;
  inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
}

/* ---------- multiverse map ---------- */
function showMap() {
  R = null; P = null; Rich.world = null; Voice.stop();
  Threads.setPalette(['#140d2b', '#3a1f73', '#5ef0ff'], 0.8);
  Music.setMood('menu');
  const D = Save.data, rk = rankOf(D.xp);
  const prog = rk.next ? Math.round((D.xp - rk.from) / (rk.next - rk.from) * 100) : 100;
  const cleared = Object.keys(D.cleared).length, starSum = Object.values(D.stars).reduce((a, b) => a + b, 0), due = Mist.list().length;
  // the world to play next: the first open one that is not cleared
  const next = WORLDS.slice().sort((a, b) => a.tier - b.tier).find((w) => tierOpen(w.tier) && !D.cleared[w.id]);
  $('#screen-map').innerHTML = `<header class="m-top">
      <button class="me" id="m-me" aria-label="Edit profile">${avatarHTML(D.av, 'big')}<div><b>${esc(D.name)}</b><span>${ic(rk.icon, 'inl')} ${rk.name}</span><div class="bar"><i style="width:${prog}%"></i></div><small>${D.xp}${rk.next ? ' / ' + rk.next : ''} XP</small></div></button>
      <div class="m-stats"><span>${ic('star', 'inl')} <b>${starSum}</b>/${WORLDS.length * 3}</span><span>${ic('city', 'inl')} <b>${cleared}</b>/${WORLDS.length}</span></div>
      <nav class="m-tools"><button class="hbtn" id="m-hb">${ic('book', 'inl')}<span>Handbook</span></button><button class="hbtn" id="m-wb">${ic('word', 'inl')}<span>Words</span></button>
        <button class="hbtn" id="m-bd">${ic('badge', 'inl')}<span>Badges</span></button><button class="hbtn" id="m-set">${ic('gear', 'inl')}<span>Settings</span></button></nav></header>
    <div class="m-wrap">
      ${D.run ? `<div class="resume">${ic('timeline')}<div><small>Run tersimpan</small><b>${esc(runLabel(D.run))}</b></div><button class="btn play" id="m-resume">Continue ›</button></div>` : ''}
      <div class="m-head"><h1>The Multiverse</h1><p class="id-note">Pilih satu world. Selesaikan world untuk membuka tier berikutnya.</p></div>
      ${[1, 2, 3, 4].map((t) => {
        const open = tierOpen(t);
        return `<section class="tier t${t}${open ? '' : ' locked'}"><h2><span class="tnum">${t === 4 ? 'FINAL' : 'TIER ' + 'I'.repeat(t)}</span> ${esc((TIERS[t].name.split('·')[1] || TIERS[t].name).trim())} <small>${open ? esc(TIERS[t].sub) : ic('lock', 'inl') + ' ' + esc(TIERS[t].lock)}</small></h2>
          <div class="worlds">${WORLDS.filter((w) => w.tier === t).map((w) => {
            const st = D.stars[w.id] || 0;
            return `<button class="wcard${open ? '' : ' locked'}${D.cleared[w.id] ? ' cleared' : ''}${w === next && !D.run ? ' next' : ''}" data-id="${w.id}" style="--wc:${w.color}" ${open ? '' : 'disabled'}>
              <span class="wc-ic">${ic(open ? w.icon : 'lock')}</span><span class="wc-b"><b>${esc(w.name)}</b><small>${esc(w.sub)}</small>
              <span class="wc-boss">${ic(BOSSES[w.boss].icon, 'inl')} Boss: ${esc(BOSSES[w.boss].name)}</span></span>
              <span class="wc-stars" role="img" aria-label="${st} dari 3 bintang">${[1, 2, 3].map((i) => `<i class="${i <= st ? 'on' : ''}">${ic('star')}</i>`).join('')}${D.best[w.id] ? `<small>best ${fmt(D.best[w.id])}</small>` : ''}</span>
              ${w === next && !D.run ? '<span class="wc-next">Play this!</span>' : ''}</button>`;
          }).join('')}</div></section>`;
      }).join('')}
      <section class="extras">
        <button class="extra${due ? ' due' : ''}" id="x-fix">${ic('repair')}<div><b>Repair Bay ${due ? `<span class="cntb">${due}</span>` : ''}</b><small>${due ? `Ulangi ${due} soal yang pernah salah sampai kamu menguasainya` : 'Latihan bebas dan perbaikan soal yang salah'}</small></div></button>
        <button class="extra" id="x-endless">${ic('omni')}<div><b>Endless Loop</b><small>Target terus naik. Rekor: Loop ${D.endless.ante || 0} (${fmt(D.endless.score || 0)} pts)</small></div></button>
      </section>
      <label class="teacher"><input type="checkbox" id="x-unlock" ${D.unlockAll ? 'checked' : ''}> <span>Teacher mode: unlock all worlds</span></label>
      <p class="small center">All people, schools, shops and brands in this game are fictional, created for practice.</p></div>`;
  UI.show('map');
  $$('.wcard').forEach((b) => b.onclick = () => startRun(worldById(b.dataset.id), 'world'));
  const rs = $('#m-resume'); if (rs) rs.onclick = resumeRun;
  $('#m-hb').onclick = () => handbook();
  $('#m-wb').onclick = wordBank;
  $('#m-bd').onclick = badges;
  $('#m-set').onclick = settings;
  $('#m-me').onclick = () => profile(false);
  $('#x-fix').onclick = openRepair;
  $('#x-endless').onclick = () => startRun(worldById('lab'), 'endless');
  $('#x-unlock').onchange = (e) => { D.unlockAll = e.target.checked; Save.save(); const y = window.scrollY; showMap(); window.scrollTo(0, y); };
}

/* ---------- extras ---------- */
function handbook(open) {
  const art = (h) => h.replace(/💡/g, ic('bulb', 'inl')).replace(/⚠️/g, ic('warn', 'inl')).replace(/✅|✓/g, ic('check', 'inl')).replace(/❌|✗/g, ic('cross', 'inl'));
  const card = UI.modal(`<div class="hb"><h2>If Deck Handbook</h2>
    <div class="hb-tabs" role="tablist">${HANDBOOK.map((h, i) => `<button class="chip" role="tab" data-i="${i}">${ic(h.icon, 'inl')} ${esc(h.title)}</button>`).join('')}</div>
    <div class="hb-body" id="hb-body"></div></div>`, { cls: 'wide' });
  const show = (i) => {
    $('#hb-body', card).innerHTML = `<h3>${ic(HANDBOOK[i].icon, 'inl')} ${esc(HANDBOOK[i].title)}</h3>${art(HANDBOOK[i].html)}`;
    $$('.hb-tabs .chip', card).forEach((c) => { const on = +c.dataset.i === i; c.classList.toggle('on', on); c.setAttribute('aria-selected', on); });
  };
  $$('.hb-tabs .chip', card).forEach((c) => c.onclick = () => show(+c.dataset.i));
  show(Math.max(0, HANDBOOK.findIndex((h) => h.id === open)));
}
function wordBank() {
  const keys = Object.keys(Save.data.words).sort();
  UI.modal(`<div class="wb"><h2>Word Bank</h2>
    <p class="id-note"><b>${keys.length}</b> kata terkumpul. Ketuk kata bergaris di dalam game, atau main Word Warp, untuk menambah.</p>
    ${keys.length ? `<div class="wb-list">${keys.map((k) => { const v = Rich.vocabFor(k); return v ? `<div class="wb-it"><b>${esc(k)}</b> ${UI.say(k)}<em>${esc(v.id)}</em><span>${esc(v.d)}</span></div>` : ''; }).join('')}</div>` : '<p class="center small">Belum ada kata.</p>'}
    <h3>Key terms</h3><div class="wb-list">${Object.keys(GLOSSARY).map((k) => `<div class="wb-it"><b>${esc(k)}</b><em>${esc(GLOSSARY[k].id)}</em><span>${esc(GLOSSARY[k].d)}</span></div>`).join('')}</div></div>`, { cls: 'wide' });
}
function badges() {
  const D = Save.data;
  UI.modal(`<div class="bd"><h2>Badges</h2><div class="bd-grid">${Object.entries(BADGES).map(([id, b]) => `<div class="bd-it ${D.badges[id] ? 'on' : ''}">${ic(D.badges[id] ? b.icon : 'lock')}<b>${esc(b.name)}</b><small>${esc(b.d)}</small></div>`).join('')}</div>
    <h3>Ranks</h3><div class="ladder">${RANKS.map((r) => `<span class="${D.xp >= r[0] ? 'on' : ''}">${ic(r[2], 'inl')} ${r[1]}<small>${r[0]} XP</small></span>`).join('')}</div>
    <h3>Lifetime</h3><div class="rp-stats">${[['Runs', D.runs], ['Hands', D.totals.hands], ['LOGIC pairs', D.totals.logic], ['Glitches', D.totals.glitch], ['Best hand', fmt(D.bestHand || 0)], ['Mistakes mastered', D.fixed]].map(([a, b]) => `<div><small>${a}</small><b>${b}</b></div>`).join('')}</div></div>`, { cls: 'wide' });
}
function toggleSound() {
  Save.data.settings.sound = !Save.data.settings.sound; Save.save();
  if (!Save.data.settings.sound) { Music.stop(); Voice.stop(); } else { Sound.init(); if (Save.data.settings.music) Music.start(); }
}
function settings() {
  const s = Save.data.settings;
  const card = UI.modal(`<div class="set"><h2>Settings</h2>
    ${[['sound', 'Sound', 'Semua suara di game'], ['music', 'Music', 'Musik latar'], ['voice', 'Voices', 'Suara pembaca kalimat'], ['readAloud', 'Read played sentences aloud', 'Bacakan kalimat setiap kali Play'], ['tr', 'Indonesian translations', 'Tampilkan terjemahan (tombol ID)'], ['relaxed', 'Relaxed mode', 'Tanpa timer']].map(([k, l, d]) => `<label class="sw"><input type="checkbox" role="switch" data-k="${k}" ${s[k] ? 'checked' : ''}><span><b>${l}</b><small>${d}</small></span></label>`).join('')}
    <div class="row-btns">${R ? '' : '<button class="btn ghost" id="set-prof">Edit profile</button><button class="btn ghost" id="set-guide">Show the guide again</button><button class="btn red" id="set-reset">Reset all progress</button>'}</div></div>`);
  $$('[data-k]', card).forEach((c) => c.onchange = () => {
    s[c.dataset.k] = c.checked; Save.save();
    if (c.dataset.k === 'music') { if (c.checked) { Sound.init(); Music.start(); } else Music.stop(); }
    if (c.dataset.k === 'sound') { if (!c.checked) { Music.stop(); Voice.stop(); } else if (s.music) { Sound.init(); Music.start(); } }
    if (c.dataset.k === 'tr') UI.setTr(c.checked);
    if (c.dataset.k === 'voice' && !c.checked) Voice.stop();
  });
  if (R) return; // no profile changes in the middle of a run
  $('#set-prof', card).onclick = () => profile(false);
  $('#set-guide', card).onclick = () => { Save.data.guide = 0; Save.save(); UI.close(); UI.toast('Panduan akan muncul lagi di timeline berikutnya.'); };
  $('#set-reset', card).onclick = () => profile(true);
}

/* ---------- boot ---------- */
WORLDS.forEach((w) => w.pairs.forEach((p, i) => { p.pid = w.id + ':' + i; p.wid = w.id; }));
window.addEventListener('DOMContentLoaded', () => {
  Save.load();
  UI.setTr(Save.data.settings.tr);
  Threads.init();
  window.addEventListener('pagehide', () => Voice.stop());
  showTitle();
});
