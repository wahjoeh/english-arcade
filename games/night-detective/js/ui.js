'use strict';
/* ============================================================
   UI: title, briefing, HUD, dialogue, challenges, evidence,
   plaques, keypad, fuse box, dossier, board, report, result,
   handbook and training room
   ============================================================ */

const tr = (id) => `<span class="tr">${id}</span>`;
const NEXT = IS_TOUCH ? 'Tap ▶' : 'E / Space ▶';
const ROLE_LINES = {
  guard: [['Detective! Thank goodness you are here. I was doing my rounds when the lights went out.', 'Detektif! Syukurlah kamu datang. Aku sedang berpatroli ketika lampu padam.']],
  curator: [['This is a disaster! That object is priceless. You must find it before sunrise.', 'Ini bencana! Benda itu tak ternilai. Kamu harus menemukannya sebelum matahari terbit.']],
  cleaner: [['I was mopping the floor when I heard glass breaking. My heart is still beating fast!', 'Aku sedang mengepel lantai ketika mendengar kaca pecah. Jantungku masih berdebar!']],
  chef: [['Mamma mia! I was baking bread for the gala when the alarm started.', 'Astaga! Aku sedang memanggang roti untuk pesta ketika alarm berbunyi.']],
  guide: [['I have worked here for six years, and nothing like this has ever happened!', 'Aku sudah bekerja di sini enam tahun, dan belum pernah ada kejadian seperti ini!']],
  electrician: [['Somebody cut the wires on purpose. This was not an accident, Detective.', 'Seseorang sengaja memotong kabelnya. Ini bukan kecelakaan, Detektif.']],
  intern: [['It is only my second week here... and now there is a real crime!', 'Ini baru minggu keduaku di sini... dan sekarang ada kejahatan sungguhan!']],
  photographer: [['I was taking photos of the exhibits when everything went dark.', 'Aku sedang memotret benda pameran ketika semuanya menjadi gelap.']],
  gardener: [['I was checking the plants because of the storm. Then I saw someone running.', 'Aku sedang memeriksa tanaman karena badai. Lalu aku melihat seseorang berlari.']],
  restorer: [['I was cleaning an old painting in my workroom. Then I heard footsteps.', 'Aku sedang membersihkan lukisan tua di ruang kerjaku. Lalu aku mendengar langkah kaki.']],
};
const CHALLENGE_INTRO = [
  ["But how do I know you are a real detective? Answer this first.", 'Tapi bagaimana aku tahu kamu detektif sungguhan? Jawab ini dulu.'],
  ["My English teacher always tested me. Now it's your turn!", 'Guru bahasa Inggrisku selalu mengujiku. Sekarang giliranmu!'],
  ['I only talk to detectives with good English. Prove it!', 'Aku hanya mau bicara dengan detektif yang bahasa Inggrisnya bagus. Buktikan!'],
  ["Solve this little puzzle and I'll tell you what I saw.", 'Selesaikan teka-teki kecil ini dan aku akan ceritakan apa yang kulihat.'],
];
const PRAISE = [['Impressive! OK, listen carefully...', 'Hebat! Oke, dengarkan baik-baik...'], ['Correct! You really are a detective. Here is what I saw...', 'Benar! Kamu memang detektif. Ini yang kulihat...'], ['Well done! Now, about the thief...', 'Bagus! Sekarang, tentang pencurinya...']];
const kelas = (g) => (g === 10 ? 'X' : g === 11 ? 'XI' : 'XII');
/** speak text on screen readers without the typewriter noise */
function announce(text) { const s = $('sr'); if (s) { s.textContent = ''; setTimeout(() => (s.textContent = stripTags(text)), 30); } }

const UI = {
  dlg: null, modalOpen: false, onEnter: null, transOn: false,

  init() {
    this.transOn = Save.data.settings.translate;
    document.body.classList.toggle('show-tr', this.transOn);
    if (IS_TOUCH) document.body.classList.add('touch');
    ART.mount(document);
    $('btn-notebook').onclick = () => this.notebook();
    $('btn-board').onclick = () => this.board();
    $('btn-uv').onclick = () => toggleUV();
    $('btn-map').onclick = () => this.toggleMap();
    $('minimap').onclick = () => this.toggleMap();
    $('btn-book').onclick = () => this.handbook();
    $('btn-pause').onclick = () => this.pause();
    $('dlg-next').onclick = () => this.advance();
    $('dlg-tr').onclick = () => this.toggleTr();
    $('dlg-say').onclick = () => { if (this.dlg && this.dlg.line) Voice.speak(this.dlg.line.en, { force: true, gender: this.dlg.npc.p.gender }); };
    $('dialogue').addEventListener('click', (e) => { if (e.target.closest('button, .challenge, input, select')) return; this.advance(); });
    $('btn-training').onclick = () => { Sound.init(); Sound.click(); this.trainingMenu(); };
    $('btn-handbook').onclick = () => { Sound.init(); Sound.click(); this.handbook(); };
    $('btn-howto').onclick = () => { Sound.init(); Sound.click(); Coach.guide(); };
    $('btn-review').onclick = () => { Sound.init(); Sound.click(); Review.start(); };
    document.addEventListener('pointerdown', () => Sound.init(), { once: false });
    // keep text boxes and their buttons above the phone keyboard
    const vv = window.visualViewport;
    if (vv) {
      const lift = () => {
        const kb = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
        document.documentElement.style.setProperty('--kb', (kb > 90 ? Math.round(kb) : 0) + 'px');
      };
      vv.addEventListener('resize', lift); vv.addEventListener('scroll', lift);
    }
    document.addEventListener('focusin', (e) => {
      if (e.target.matches && e.target.matches('#fill-in, select, #det-name')) setTimeout(() => e.target.scrollIntoView({ block: 'center' }), 320);
    });
    this.title();
  },

  /* ---------- keys ---------- */
  key(e) {
    const k = e.key;
    // Enter / Space on a focused button already clicks it: do not act twice
    if ((k === 'Enter' || k === ' ') && G.state !== 'play' && G.state !== 'cine' && e.target && e.target.closest && e.target.closest('button, select, a')) return;
    if (k === 't' || k === 'T') { this.toggleTr(); return; }
    if (G.state === 'cine') { if (k === 'e' || k === 'E' || k === ' ' || k === 'Enter' || k === 'Escape') { e.preventDefault(); Drama.endIntro(); } return; }
    if (G.state === 'play') {
      if (k === 'e' || k === 'E' || k === ' ' || k === 'Enter') { e.preventDefault(); this.action(); }
      else if (k === 'n' || k === 'N') this.notebook();
      else if (k === 'b' || k === 'B') this.board();
      else if (k === 'f' || k === 'F') toggleUV();
      else if (k === 'm' || k === 'M') this.toggleMap();
      else if (k === 'h' || k === 'H') this.handbook();
      else if (k === 'g' || k === 'G') Coach.showWay();
      else if (k === 'Escape' || k === 'p' || k === 'P') this.pause();
      return;
    }
    if (this.dlg && !this.modalOpen) {
      if ((k === 'e' || k === 'E' || k === ' ' || k === 'Enter') && !this.dlg.busy) { e.preventDefault(); this.advance(); }
      const n = '1234abcd'.indexOf(k.toLowerCase());
      if (n >= 0) { const btns = $('dlg-box').querySelectorAll('.opt'); const b = btns[n % 4]; if (b && !b.disabled) b.click(); }
      return;
    }
    if (this.modalOpen) {
      if (k === 'Escape' && this.modalClosable) this.closeModal();
      else if ((k === 'e' || k === 'E' || k === 'Enter') && this.modalPrimary) { e.preventDefault(); this.modalPrimary(); }
      else if (this.modalKey) this.modalKey(e);
      else {
        const n = '1234'.indexOf(k);
        if (n >= 0) { const b = $('modal-box').querySelectorAll('.opt')[n]; if (b && !b.disabled) b.click(); }
      }
      return;
    }
    if (G.state === 'brief') {
      if (k === 'Enter') { e.preventDefault(); this.begin(); }
      else if (k === 'Escape') $('brief-back').click();
    }
  },
  toggleTr() {
    this.transOn = !this.transOn;
    Save.data.settings.translate = this.transOn; Save.save();
    document.body.classList.toggle('show-tr', this.transOn);
    Sound.click();
    if (!$('scr-title').classList.contains('hidden')) this.renderSettings();
  },

  /* ---------- small HUD helpers ---------- */
  hud() {
    if (!G.cs) return;
    $('hud-case').innerHTML = `<b>${G.lv.title}</b>`;
    $('hud-clues').textContent = `${G.cs.found.length}/${G.cs.totalClues}`;
    $('btn-uv').classList.toggle('hidden', !G.lv.uv);
    $('btn-uv').classList.toggle('on', G.uv);
    $('btn-uv').setAttribute('aria-pressed', String(G.uv));
    $('touch-uv').classList.toggle('hidden', !G.lv.uv);
    $('touch-uv').classList.toggle('on', G.uv);
  },
  tick() {
    if (!G.cs) { this._ticking = false; return; }
    this._ticking = true;
    const txt = fmtTime(G.time);
    if (txt !== this._timeTxt) {
      this._timeTxt = txt;
      const t = $('hud-timer');
      $('hud-time').textContent = txt;
      t.classList.toggle('low', G.time < 60);
    }
    requestAnimationFrame(() => this.tick());
  },
  prompt(it) {
    const el2 = $('prompt');
    let txt = '';
    if (it && G.state === 'play') {
      if (it.kind === 'witness') txt = `Talk to <b>${it.s.name}</b> <i>(${it.s.title})</i>`;
      else if (it.kind === 'guest') txt = `Inspect <b>${it.p.name}</b> <i>(${it.p.job})</i>`;
      else if (it.kind === 'evidence') txt = `Examine <b>${EV_INFO[it.type].title.toLowerCase()}</b>`;
      else if (it.kind === 'plaque') txt = `Read the plaque: <b>${it.prop.ex.title}</b>`;
      else if (it.kind === 'door') txt = it.door.state === 'locked' ? 'Enter the <b>door code</b>' : 'This area is <b>closed</b> tonight';
      else if (it.kind === 'fuse') txt = 'Open the <b>fuse box</b>';
      else if (it.kind === 'theft') txt = 'Look at the <b>broken case</b>';
      else if (it.kind === 'cat') txt = 'Pet the <b>cat</b>';
    }
    if (txt === this._prompt) return; // only touch the DOM when the text changes
    this._prompt = txt;
    el2.innerHTML = txt ? `<kbd>${IS_TOUCH ? '●' : 'E'}</kbd> ${txt}` : '';
    el2.classList.toggle('hidden', !txt);
    $('touch-a').classList.toggle('dim', !txt);
    $('touch-a-lbl').textContent = txt ? { witness: 'Talk', guest: 'Look', evidence: 'Check', plaque: 'Read', door: 'Door', fuse: 'Fix', theft: 'Look', cat: 'Pet' }[it.kind] : 'Act';
  },
  hidePrompt() { this._prompt = null; this.prompt(null); },
  toast(msg, ms = 2600, bad = false) {
    const t = $('toast');
    t.innerHTML = msg; t.classList.toggle('bad', bad); t.classList.remove('hidden');
    t.style.animation = 'none'; void t.offsetWidth; t.style.animation = '';
    clearTimeout(this._toast); this._toast = setTimeout(() => t.classList.add('hidden'), ms);
  },
  roomLabel(r) {
    const l = $('room-label');
    l.innerHTML = `<small>${r.zone > GRADES.find((g) => g.grade === G.lv.grade).zone ? 'Closed' : 'You are in'}</small>${r.name}`;
    l.classList.remove('hidden'); l.style.animation = 'none'; void l.offsetWidth; l.style.animation = '';
    clearTimeout(this._room); this._room = setTimeout(() => l.classList.add('hidden'), 2600);
  },
  toggleMap() { mm.big = !mm.big; $('minimap').classList.toggle('big', mm.big); Sound.click(); },
  penalty(sec, msg, mistake = true) {
    G.time = Math.max(0, G.time - sec);
    if (mistake) G.cs.mistakes++;
    const p = el('div', 'penalty', `-${sec}s`); $('stage').appendChild(p); setTimeout(() => p.remove(), 1400);
    if (msg) this.toast(msg, 2600, true);
  },
  bonus(sec) {
    G.time += sec; G.cs.bonus += sec;
    const p = el('div', 'penalty good', `+${sec}s`); $('stage').appendChild(p); setTimeout(() => p.remove(), 1400);
  },

  /* ---------- screens ---------- */
  show(id) {
    document.querySelectorAll('.screen').forEach((s) => s.classList.add('hidden'));
    if (id) $(id).classList.remove('hidden');
    this.modalOpen = false;
    this.inert(false);
  },
  playMode(on) {
    $('hud').classList.toggle('hidden', !on);
    if (!on) { $('chase-hud').classList.add('hidden'); $('hud').classList.remove('chasing'); $('toast').classList.add('hidden'); this.hidePrompt(); }
    $('minimap').classList.toggle('hidden', !on);
    $('touch').classList.toggle('hidden', !on || !IS_TOUCH);
    Coach.show(on);
  },

  /** index of the case to play next: the first unlocked one without stars */
  nextCase(grade) {
    const open = (i) => CASES.findIndex((c) => c.grade === CASES[i].grade) === i || Save.stars(CASES[i - 1].id) > 0;
    const todo = CASES.map((c, i) => i).filter((i) => !Save.stars(CASES[i].id) && open(i));
    const inGrade = todo.find((i) => CASES[i].grade === grade);
    return inGrade != null ? inGrade : todo.length ? todo[0] : null;
  },
  title() {
    G.state = 'title';
    Drama.clearCards();
    this.playMode(false); this.closeDialogue(true);
    if (!G.attract) setupAttract();
    G.cs = null;
    this.show('scr-title');
    $('det-name').value = Save.data.name || '';
    $('det-name').oninput = (e) => { Save.data.name = e.target.value.trim().slice(0, 18); Save.save(); };
    if (!$('logo-art').firstChild) $('logo-art').innerHTML = ART.emblem();
    Drama.titleCard();
    const tabs = $('grade-tabs'), grid = $('case-grid');
    tabs.innerHTML = '';
    const sel = this._grade || Save.data.grade || 10;
    GRADES.forEach((g) => {
      const list = CASES.filter((c) => c.grade === g.grade);
      const got = list.reduce((a, c) => a + Save.stars(c.id), 0);
      const b = el('button', 'tab' + (g.grade === sel ? ' on' : ''), `<b>${g.title}</b><small>${g.rank}</small><em>★ ${got}/${list.length * 3}</em>`);
      b.style.setProperty('--gc', g.color);
      b.setAttribute('aria-pressed', String(g.grade === sel));
      b.onclick = () => { this._grade = g.grade; Save.data.grade = g.grade; Save.save(); Sound.click(); this.title(); };
      tabs.appendChild(b);
    });
    const g = GRADES.find((x) => x.grade === sel);
    grid.innerHTML = `<p class="grade-sub">${g.sub}</p>`;
    const row = el('div', 'case-row');
    CASES.forEach((lv, i) => {
      if (lv.grade !== sel) return;
      const first = CASES.findIndex((c) => c.grade === sel) === i;
      const unlocked = first || Save.stars(CASES[i - 1].id) > 0;
      const st = Save.stars(lv.id);
      const tags = [`${lv.suspects} suspects`, `${lv.clues + (lv.liar ? 2 : 0)} clues`];
      const extra = [];
      if (lv.codes) extra.push(`${ART.ic('lock')}code door`);
      if (lv.power) extra.push(`${ART.ic('bolt')}blackout`);
      if (lv.uv) extra.push(`${ART.ic('uv')}UV light`);
      if (lv.liar) extra.push(`${ART.ic('mask')}a liar`);
      if (lv.accomplice) extra.push(`${ART.ic('team')}accomplice`);
      const num = CASES.filter((c) => c.grade === sel).indexOf(lv) + 1;
      const card = el('button', 'case-card' + (unlocked ? '' : ' locked'));
      card.style.setProperty('--gc', g.color);
      card.innerHTML = `${ART.item(lv.item, 'cc-art')}<span class="cc-body"><small>CASE ${num}</small><b>${lv.title}</b><i>${lv.titleId}</i><span class="tags">${tags.join(' · ')}</span>${extra.length ? `<span class="tags extra">${extra.map((x) => `<span>${x}</span>`).join('')}</span>` : ''}${unlocked ? ART.stars(st, 'cc-stars') : `<span class="cc-lock">${ART.ic('lock')} Solve the previous case</span>`}</span>`;
      card.disabled = !unlocked;
      if (unlocked) card.onclick = () => { Sound.click(); this.brief(i); };
      row.appendChild(card);
    });
    grid.appendChild(row);
    // one tap to carry on
    const cont = $('btn-continue');
    const ni = this.nextCase(sel);
    const ci = ni != null ? ni : CASES.findIndex((c) => Save.stars(c.id) < 3);
    const pickI = ci >= 0 ? ci : 0;
    const L = CASES[pickI];
    const played = Object.keys(Save.data.stars).length > 0;
    cont.innerHTML = `${ART.ic('play')}<span><b>${ni == null ? 'Play again' : played ? 'Continue' : 'Start your first case'}</b><small>Kelas ${kelas(L.grade)} · ${L.title}</small></span>`;
    cont.onclick = () => { Sound.click(); this.brief(pickI); };
    const n = Review.count();
    $('btn-review').innerHTML = `${ART.ic('retry')} Practise mistakes${n ? ` <b class="count">${n}</b>` : ''}`;
    this.renderSettings();
  },
  renderSettings(box = $('settings'), withTr = true) {
    const s = Save.data.settings;
    box.innerHTML = '';
    const list = [['sound', 'speaker', 'Sound'], ['music', 'music', 'Music'], ['voice', 'chat', 'Voice']];
    if (withTr) list.push(['translate', 'translate', 'Terjemahan']);
    list.forEach(([k, icon, lab]) => {
      const b = el('button', 'chip' + (s[k] ? ' on' : ''), `${ART.ic(icon)} ${lab}`);
      b.setAttribute('aria-pressed', String(!!s[k]));
      b.onclick = () => {
        s[k] = !s[k]; Save.save(); Sound.init(); Sound.applySettings();
        if (k === 'music' && s.music) Music.start();
        if (k === 'translate') { this.transOn = s.translate; document.body.classList.toggle('show-tr', s.translate); }
        Sound.click(); this.renderSettings(box, withTr);
      };
      box.appendChild(b);
    });
  },

  brief(i) {
    Sound.init(); if (Save.data.settings.music) Music.start();
    Drama.clearCards();
    const lv = CASES[i];
    startCase(i);
    G.state = 'brief';
    this.show('scr-brief');
    this.playMode(false);
    const item = ITEM_NAME[lv.item];
    const room = ROOM[lv.room];
    const n = G.cs.totalClues;
    const L = [];
    L.push([`It is <b>9:47 p.m.</b> The Nusantara Grand Museum is holding its famous <b>Night Gala</b>. At 9:40 the lights went out for two minutes. When they came back on, <b>${item[0]}</b> had disappeared from the <b>${room.name}</b>!`, `Pukul 21.47. Museum Agung Nusantara sedang mengadakan Gala Malam. Pukul 21.40 lampu padam selama dua menit. Saat menyala lagi, <b>${item[1]}</b> sudah hilang dari <b>${room.name}</b>!`]);
    L.push([`The doors were locked at once. The thief is one of the <b>${lv.suspects} guests</b> waiting in the Grand Lobby.`, `Semua pintu langsung dikunci. Pencurinya adalah salah satu dari <b>${lv.suspects} tamu</b> yang menunggu di Lobi Utama.`]);
    L.push([`Find <b>${n} clues</b>: talk to the museum staff (<b class="y">!</b>) and examine evidence (<b class="y">✨</b>). Every staff member will test your English first.`, `Temukan <b>${n} petunjuk</b>: bicara dengan staf museum (!) dan periksa barang bukti (✨). Setiap staf akan menguji bahasa Inggrismu dulu.`]);
    if (lv.codes) L.push([`\u{1F512} Some doors are <b>locked</b>. The codes are numbers hidden in the <b>exhibit plaques</b>. Read them!`, `Beberapa pintu <b>terkunci</b>. Kodenya adalah angka di <b>papan informasi pameran</b>. Bacalah!`]);
    if (lv.power) L.push(['⚡ Somebody may cut the power again. If it happens, read the manual in the <b>fuse box</b> (Security Room).', 'Seseorang mungkin memutus listrik lagi. Jika terjadi, baca manual di <b>kotak sekering</b> (Ruang Keamanan).']);
    if (lv.uv) L.push([`\u{1F526} You have a <b>UV light</b> (press <kbd>F</kbd>). It shows hidden footprints and invisible ink.`, 'Kamu punya <b>lampu UV</b> (tekan F). Lampu ini menampakkan jejak kaki dan tinta tak terlihat.']);
    if (lv.liar) L.push(['\u{1F925} Careful: <b>one staff member is lying</b> to protect the thief. If two clues disagree, trust the majority.', 'Hati-hati: <b>satu staf berbohong</b> untuk melindungi pencuri. Jika dua petunjuk bertentangan, percayai yang lebih banyak.']);
    L.push([`Then go to the <b>Grand Lobby</b>, inspect the guests and accuse the thief before sunrise. The clock only runs while you walk.`, `Lalu pergi ke <b>Lobi Utama</b>, periksa para tamu, dan tuduh pencurinya sebelum matahari terbit. Waktu hanya berjalan saat kamu berjalan.`]);
    $('brief-title').innerHTML = `CASE FILE · ${lv.title.toUpperCase()}`;
    $('brief-meta').innerHTML = `<span>${GRADES.find((g) => g.grade === lv.grade).title}</span><span>${ART.ic('clock')} ${fmtTime(lv.time)}</span><span>${ART.ic('team')} ${lv.suspects} suspects</span><span>${ART.ic('search')} ${n} clues</span>`;
    const body = $('brief-text'); body.innerHTML = '';
    body.scrollTop = 0;
    $('brief-item').innerHTML = ART.item(lv.item);
    L.forEach(([en, id], k) => { const p = el('p', 'brief-line', `${en}${tr(id)}`); p.style.animationDelay = (0.1 + k * 0.25) + 's'; body.appendChild(p); });
    $('brief-start').onclick = () => this.begin();
    $('brief-back').onclick = () => { Sound.click(); Voice.stop(); setupAttract(); this.title(); };
    $('brief-say').onclick = () => Voice.speak(L.map((x) => x[0]).join(' '), { force: true });
  },
  begin() {
    if (G.state !== 'brief') return;
    Sound.init(); Sound.click(); Voice.stop();
    this.show(null);
    this.playMode(false);
    if (document.activeElement) document.activeElement.blur();
    Drama.intro(() => {
      G.state = 'play';
      this.playMode(true);
      this.hud(); if (!this._ticking) { this._timeTxt = null; this.tick(); } else this._timeTxt = null;
      Drama.comboHud();
      // first game ever: a short guide in Indonesian
      if (!Save.data.seenGuide && !Object.keys(Save.data.stars).length) Coach.guide();
    });
  },

  /* ---------- interaction router ---------- */
  action() {
    if (G.state === 'play') {
      const it = nearestInteract();
      if (!it) return;
      Sound.click();
      if (it.kind === 'witness') this.talk(it);
      else if (it.kind === 'guest') this.dossier(it.p);
      else if (it.kind === 'evidence') this.evidence(it);
      else if (it.kind === 'plaque') this.plaque(it.prop.ex, it.prop);
      else if (it.kind === 'door') { if (it.door.state === 'locked') this.keypad(it.door); else this.toast('This part of the museum is closed tonight. <i>Area ini ditutup malam ini.</i>'); }
      else if (it.kind === 'fuse') this.fusebox();
      else if (it.kind === 'theft') this.theftScene();
      else if (it.kind === 'cat') Drama.petCat();
    } else if (this.dlg && !this.modalOpen) this.advance();
    else if (this.modalOpen && this.modalPrimary) this.modalPrimary();
  },

  /* ============================================================
     DIALOGUE
     ============================================================ */
  openDialogue(npc, steps) {
    G.state = 'ui';
    Coach.showUntil = 0;
    this.dlg = { npc, steps, i: -1, busy: false };
    $('dialogue').classList.remove('hidden');
    this.hidePrompt();
    Coach.show(false);
    this.portrait('neutral');
    $('dlg-name').innerHTML = `${npc.s.name} <small>${npc.s.title}</small>`;
    this.advance();
  },
  portrait(mood) {
    const d = this.dlg; if (!d) return;
    drawBust($('portrait'), d.npc.p, { mood, bg: d.npc.s.bg, look: mood === 'nervous' ? 2 : 0 });
  },
  advance() {
    const d = this.dlg;
    if (!d || d.busy) return;
    if (d.typing) { this.finishTyping(); return; }
    d.i++;
    const st = d.steps[d.i];
    if (!st) { this.closeDialogue(); return; }
    $('dlg-box').innerHTML = '';
    $('dlg-box').classList.add('hidden');
    $('dlg-next').classList.remove('hidden');
    $('dlg-next').innerHTML = 'Next ▶';
    if (st.mood) this.portrait(st.mood);
    if (st.line) this.say(st.line, st.speak);
    if (st.run) st.run();
  },
  say(line, speak) {
    const d = this.dlg;
    d.line = line;
    const t = $('dlg-text'), trn = $('dlg-trans');
    trn.innerHTML = line.id || '';
    announce(line.en);
    // typewriter over HTML: reveal characters progressively
    const html = line.en;
    const plain = stripTags(html);
    let n = 0;
    d.typing = true;
    clearInterval(d.timer);
    d.timer = setInterval(() => {
      n += 2;
      if (n % 6 === 0) Sound.type();
      t.innerHTML = cutHtml(html, n);
      if (n >= plain.length) this.finishTyping();
    }, 18);
    if (REDUCED) this.finishTyping();
    if (speak !== false && Save.data.settings.voice) Voice.speak(html, { gender: d.npc.p.gender });
  },
  finishTyping() {
    const d = this.dlg; if (!d) return;
    clearInterval(d.timer); d.typing = false;
    $('dlg-text').innerHTML = d.line.en;
  },
  closeDialogue(silent) {
    if (this.dlg) clearInterval(this.dlg.timer);
    this.dlg = null;
    this.onEnter = null;
    $('dialogue').classList.add('hidden');
    $('dlg-box').innerHTML = '';
    Voice.stop();
    if (!silent && G.state === 'ui' && !this.modalOpen) { G.state = 'play'; Coach.show(true); }
  },

  talk(npc) {
    if (npc.talked) {
      this.openDialogue(npc, [
        { line: { en: `I already told you: "${npc.line[0]}"`, id: `Aku sudah bilang: "${npc.line[1]}"` }, mood: 'neutral' },
      ]);
      return;
    }
    const greet = pick(ROLE_LINES[npc.s.role] || ROLE_LINES.guard);
    const intro = pick(CHALLENGE_INTRO);
    const steps = [
      { line: { en: greet[0], id: greet[1] }, mood: 'nervous' },
      { line: { en: intro[0], id: intro[1] }, mood: 'neutral', run: () => this.dialogueChallenge(npc) },
      { line: { en: npc.line[0], id: npc.line[1] }, mood: npc.clue.lie ? 'nervous' : 'neutral', run: () => this.decode(npc) },
    ];
    this.openDialogue(npc, steps);
  },
  dialogueChallenge(npc) {
    const d = this.dlg;
    d.busy = true;
    $('dlg-next').classList.add('hidden');
    const box = $('dlg-box');
    box.classList.remove('hidden');
    const ask = () => {
      const q = pickQuestion(G.lv.grade, G.cs);
      renderChallenge(box, q, (ok) => {
        if (this.dlg !== d) return;
        if (ok) {
          const pr = pick(PRAISE);
          box.classList.add('hidden'); box.innerHTML = '';
          d.busy = false;
          $('dlg-next').classList.remove('hidden');
          this.portrait('smile');
          this.say({ en: pr[0], id: pr[1] });
        } else {
          this.penalty(10);
          ask();
        }
      });
    };
    ask();
  },
  decode(npc) {
    const d = this.dlg;
    d.busy = true;
    $('dlg-next').classList.add('hidden');
    const box = $('dlg-box');
    setTimeout(() => {
      if (this.dlg !== d) return;
      this.finishTyping();
      box.classList.remove('hidden');
      const c = npc.clue;
      const opts = decodeOptions(c);
      const topic = npc.line[2];
      box.innerHTML = `<div class="challenge decode"><div class="ch-head"><span class="tag">${ART.ic('search')} Decode the clue</span>${topic && TOPICS[topic] ? `<span class="tag t">${TOPICS[topic].name}</span>` : ''}</div><p class="ch-q">What does this tell you about the thief?${tr('Apa artinya tentang si pencuri?')}</p><div class="opts"></div><div class="ch-fb" aria-live="polite"></div></div>`;
      const wrap = box.querySelector('.opts');
      opts.forEach((o, k) => {
        const b = el('button', 'opt', `<span class="k">${'ABC'[k]}</span><span>${o.t[0]}${tr(o.t[1])}</span>`);
        b.onclick = () => {
          if (npc.talked) return;
          wrap.querySelectorAll('.opt').forEach((x) => (x.disabled = true));
          const fb = box.querySelector('.ch-fb');
          const right = opts.find((x) => x.ok);
          const note = npc.line[3] || (topic && TOPICS[topic] ? `Perhatikan bentuk <b>${TOPICS[topic].name}</b> pada kalimat saksi.` : 'Baca lagi kalimat saksi dengan teliti.');
          const why = `Artinya: ${right.t[1]} ${note}`;
          // keep it for practice, unless the sentence only makes sense next to this witness
          const selfRef = /same (colour|hair colour) as/.test(npc.line[0]);
          const key = 'd:' + Review.hash(npc.line[0]);
          Drama.answer(o.ok, 'decode');
          if (o.ok) {
            Review.ok(key);
            b.classList.add('right'); Sound.ok(); fb.innerHTML = `<div class="fb ok">✔ Exactly! Clue added to your notebook.</div>`;
          } else {
            if (!selfRef) Review.miss(key, { k: 'mcq', tag: 'Decode the clue', topic, ctx: `Witness: "${stripTags(npc.line[0])}"`, q: 'What does this tell you about the thief?', opts: [stripTags(right.t[0]), ...opts.filter((x) => !x.ok).map((x) => stripTags(x.t[0]))], why });
            b.classList.add('wrong'); Sound.bad(); this.penalty(5);
            wrap.querySelectorAll('.opt')[opts.indexOf(right)].classList.add('right');
            fb.innerHTML = `<div class="fb bad">✖ Not quite. <span class="why">${why}</span></div>`;
          }
          this.addClue({ src: npc.s.name, srcIcon: 'chat', en: npc.line[0], id: npc.line[1], topic, clue: c, fact: right.t, npc });
          npc.talked = true;
          d.busy = false;
          $('dlg-next').classList.remove('hidden');
          $('dlg-next').innerHTML = 'Done ✔';
          fb.scrollIntoView({ block: 'nearest' });
        };
        wrap.appendChild(b);
      });
    }, REDUCED ? 50 : 600);
  },

  addClue(rec) {
    const cs = G.cs;
    cs.found.push(rec);
    cs.clueCount = cs.found.length;
    Sound.clue();
    this.hud();
    const left = cs.totalClues - cs.found.length;
    setTimeout(() => { if (G.cs === cs) this.toast(left ? `Clue ${cs.found.length}/${cs.totalClues} added. <i>${left} more to find.</i>` : 'All clues found! Go to the <b>Grand Lobby</b> and find the thief.', 3200); }, 400);
    if (!G.powerCut && cs.found.length >= G.powerCutAt) setTimeout(() => { if (G.cs === cs) powerCut(); }, 2500);
  },

  /* ============================================================
     MODAL
     ============================================================ */
  inert(on) {
    ['stage', 'scr-title', 'scr-brief', 'scr-result'].forEach((id) => { const e = $(id); if (e) e.inert = on; });
  },
  modal(html, opts = {}) {
    G.state = 'ui';
    this.modalOpen = true;
    this.modalClosable = opts.closable !== false;
    this.modalPrimary = opts.primary || null;
    this.modalKey = opts.key || null;
    this.modalOnClose = opts.onClose || null;
    this.onEnter = null;
    const m = $('modal');
    m.className = 'screen modal ' + (opts.cls || '');
    const box = $('modal-box');
    box.innerHTML = (this.modalClosable ? `<button class="x" id="modal-x" aria-label="Close (Esc)">${ART.ic('cross')}</button>` : '') + html;
    if (this.modalClosable) $('modal-x').onclick = () => this.closeModal();
    const h = box.querySelector('h2, .sd-title');
    box.setAttribute('aria-label', h ? h.textContent.trim() : 'Dialog');
    box.scrollTop = 0;
    this.hidePrompt();
    Coach.show(false);
    Coach.showUntil = 0;
    this.inert(true);
    box.focus({ preventScroll: true });
    return box;
  },
  closeModal(keepState) {
    if (!this.modalOpen) return;
    this.modalOpen = false; this.modalPrimary = null; this.modalKey = null; this.onEnter = null;
    $('modal').classList.add('hidden');
    this.inert(false);
    Voice.stop();
    const cb = this.modalOnClose; this.modalOnClose = null;
    if (!keepState && !this.dlg && G.state === 'ui') {
      // go back to whatever is underneath
      const shown = (id) => !$(id).classList.contains('hidden');
      G.state = shown('scr-result') ? 'over' : shown('scr-brief') ? 'brief' : shown('scr-title') ? 'title' : G.cs ? 'play' : 'title';
      if (G.state === 'play') Coach.show(true);
      if (G.state === 'title') { const f = document.activeElement; if (f) f.blur(); this.title(); }
    }
    Sound.click();
    if (cb) cb();
  },

  /* ---------- evidence ---------- */
  evidence(ev) {
    const info = EV_INFO[ev.type];
    let body = '';
    if (ev.type === 'cctv') body = `<canvas id="ev-cv" class="cctv" width="420" height="250" role="img" aria-label="CCTV picture of the thief"></canvas><p class="muted">CAMERA 04 · ${ROOM[G.lv.room].name} · 21:41${tr('Kamera 04 merekam pencuri. Gambarnya buram, tapi satu hal terlihat jelas.')}</p>`;
    else if (ev.type === 'fiber') body = `<div class="ev-split"><canvas id="ev-cv" class="micro" width="220" height="220" role="img" aria-label="Fibres under the microscope"></canvas><div class="doc lab"><h4>FORENSIC LAB · REPORT #${100 + rand(899)}</h4><p>A wool fibre <b>was found</b> on the broken glass. It <b>was pulled</b> from the thief's coat when the case <b>was smashed</b>. The fibre <b>is shown</b> under the microscope.</p>${tr('Sehelai serat wol ditemukan di kaca yang pecah. Serat itu tertarik dari mantel pencuri saat etalase dipecahkan. Seratnya ditunjukkan di bawah mikroskop.')}</div></div>`;
    else if (ev.type === 'footprint') body = `<div class="ev-split"><canvas id="ev-cv" class="print" width="200" height="260" role="img" aria-label="The shoe print"></canvas><div class="doc lab"><h4>FORENSIC GUIDE · Shoe prints</h4><p><b>Boots</b> leave a wide print with <b>deep, thick blocks</b> and a separate square heel.</p><p><b>Sneakers</b> leave an oval print covered with <b>wavy lines</b>, and there is no separate heel.</p><p><b>Leather loafers</b> leave a <b>smooth, thin</b> print with almost no pattern and a small heel.</p>${tr('Sepatu bot: jejak lebar, balok tebal yang dalam, tumit kotak terpisah. Sepatu kets: jejak oval penuh garis bergelombang, tanpa tumit terpisah. Loafer kulit: jejak halus dan tipis hampir tanpa pola, tumit kecil.')}</div></div>`;
    else if (ev.type === 'letter') body = docHtml(ev);
    else if (ev.type === 'voicemail') body = `<div class="phone"><div class="ph-top">21:52</div><div class="ph-msg"><b>1 new voicemail</b><small>Unknown number · 0:14</small></div><button class="btn primary" id="vm-play">${ART.ic('play')} Play message</button><button class="btn small ghost" id="vm-trans">Show transcript (-10s)</button><div id="vm-text" class="doc chat hidden"></div></div><p class="muted">Listen carefully. You can play it again.${tr('Dengarkan baik-baik. Kamu bisa memutarnya lagi.')}</p>${ev.disguised ? `<p class="muted small">The caller used a voice changer: do not guess a man or a woman from the sound.${tr('Penelepon memakai pengubah suara: jangan menebak laki-laki atau perempuan dari suaranya.')}</p>` : ''}`;
    else if (ev.type === 'ink') body = `<div class="doc ink"><p>${ev.note}</p>${tr(ev.noteId)}</div><p class="muted">The UV light shows a message written in invisible ink.${tr('Lampu UV menampakkan pesan bertinta tak terlihat.')}</p>`;
    const qText = ev.type === 'cctv' ? cctvQuestion(ev.clue) : ev.type === 'fiber' ? 'What colour was the thief\'s coat?' : ev.type === 'footprint' ? 'Which shoes made this print?' : ev.q;
    const box = this.modal(`<div class="ev-head"><span class="ev-icon">${ART.ic(info.icon)}</span><div><h2>${info.title}</h2><small>${info.titleId}${ev.genre ? ' · ' + ev.genre : ''}</small></div></div>${body}<div class="challenge"><p class="ch-q">${qText}</p><div class="opts"></div><div class="ch-fb" aria-live="polite"></div></div>`, { cls: 'ev' });
    if (ev.type === 'cctv') drawCCTV($('ev-cv'), ev.clue);
    if (ev.type === 'fiber') drawFiber($('ev-cv'), ev.clue.value);
    if (ev.type === 'footprint') drawPrint($('ev-cv'), ev.clue.value);
    if (ev.type === 'voicemail') {
      $('vm-play').onclick = () => { Voice.speak(ev.speech, { force: true, rate: 0.88, gender: ev.voiceG }); $('vm-play').innerHTML = `${ART.ic('retry')} Play again`; if (!Voice.canSpeak(ev.speech)) $('vm-trans').click(); };
      // reading the transcript costs a little time, but it is not a mistake
      $('vm-trans').onclick = () => { if ($('vm-text').classList.contains('hidden')) { if (Voice.canSpeak(ev.speech)) this.penalty(10, null, false); $('vm-text').innerHTML = `<p>${ev.speech}</p>${tr(ev.speechId)}`; $('vm-text').classList.remove('hidden'); $('vm-trans').disabled = true; } };
    }
    let opts;
    if (ev.type === 'fiber') opts = answerOptions({ attr: 'coat', type: 'is', value: ev.clue.value });
    else if (ev.type === 'footprint') opts = shuffle(['sneakers', 'boots', 'loafers'].map((s) => ({ label: cap(SHOE_EN[s]), ok: s === ev.clue.value })));
    else opts = ev.options;
    const wrap = box.querySelector('.opts');
    const thing = ATTR_ID[ev.clue.attr];
    const hint = {
      cctv: `Lihat lagi rekamannya dan perhatikan <b>${thing}</b> orang itu.`,
      fiber: 'Samakan warna serat di mikroskop dengan nama warnanya.',
      footprint: 'Bandingkan pola jejak (balok tebal, garis bergelombang, atau halus) dengan panduan.',
    }[ev.type] || `Cari kalimat tentang <b>${thing}</b>. Perhatikan apakah kalimatnya positif atau negatif (<i>not, won't, isn't</i>).`;
    opts.forEach((o, k) => {
      const b = el('button', 'opt', `<span class="k">${'ABCD'[k]}</span><span>${o.label}</span>`);
      b.onclick = () => {
        if (ev.found) return;
        if (o.ok) {
          b.classList.add('right'); wrap.querySelectorAll('.opt').forEach((x) => (x.disabled = true));
          ev.found = true; Sound.ok(); Drama.answer(true, 'evidence');
          const fact = ev.fact || factText(ev.clue.attr, ev.clue.type, ev.clue.value);
          const fbx = box.querySelector('.ch-fb');
          fbx.innerHTML = `<div class="fb ok">✔ Clue found: ${fact[0]}${tr(fact[1])}</div><button class="btn primary wide-btn" id="ev-done">Continue ▶</button>`;
          $('ev-done').onclick = () => this.closeModal();
          $('ev-done').scrollIntoView({ block: 'nearest' });
          this.modalPrimary = () => this.closeModal();
          const seen = ev.type === 'cctv' || ev.type === 'fiber' || ev.type === 'footprint';
          const quote = ev.quote || [stripTags(fact[0]), stripTags(fact[1])];
          this.addClue({ src: info.title, srcIcon: info.icon, en: seen ? fact[0] : quote[0], id: seen ? fact[1] : quote[1], topic: null, clue: ev.clue, fact });
        } else {
          b.classList.add('wrong'); b.disabled = true; Sound.bad(); this.penalty(10); Drama.answer(false);
          box.querySelector('.ch-fb').innerHTML = `<div class="fb bad">✖ Look again carefully. <span class="why">${hint}</span></div>`;
        }
      };
      wrap.appendChild(b);
    });
  },
  theftScene() {
    const t = G.theft;
    this.modal(`<div class="ev-head"><span class="ev-icon">${ART.ic('search')}</span><div><h2>The crime scene</h2><small>Tempat kejadian</small></div></div><div class="scene-pair"><canvas id="ts-cv" width="300" height="200" class="scene" role="img" aria-label="The broken display case"></canvas><figure>${ART.item(G.lv.item)}<figcaption>Missing: ${ITEM_NAME[G.lv.item][0]}</figcaption></figure></div><p>The glass <b>has been broken</b>. ${cap(ITEM_NAME[G.lv.item][0])} <b>has been taken</b>. There are small pieces of glass everywhere.${tr(`Kacanya sudah dipecahkan. ${ITEM_NAME[G.lv.item][1]} sudah diambil. Ada pecahan kaca di mana-mana.`)}</p>${G.lv.uv ? `<p class="muted">Tip: use your <b>UV light</b> here. Thieves leave invisible traces!${tr('Tips: gunakan lampu UV di sini. Pencuri meninggalkan jejak tak terlihat!')}</p>` : ''}`, { cls: 'ev narrow' });
    const c = $('ts-cv').getContext('2d');
    c.fillStyle = '#141826'; c.fillRect(0, 0, 300, 200);
    const g = c.createRadialGradient(150, 70, 4, 150, 100, 160); g.addColorStop(0, 'rgba(255,226,170,0.35)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, 300, 200);
    c.save(); c.translate(150 - 16 * 4, 150 - 30 * 4); c.scale(4, 4); PROP_DRAW[t.type === 'pedestal' ? 'pedestal' : 'case'](c, t); c.restore();
  },

  /* ---------- plaques ---------- */
  plaque(ex) {
    const cs = G.cs;
    const read = cs.plaquesRead.has(ex.id);
    this.modal(`<div class="plaque-doc"><div class="pl-head"><span class="pl-icon">${ART.exhibit(ex.id)}</span><div><small>${ex.genre} · ${ROOM[ex.room].name}</small><h2>${ex.title}</h2></div><button class="btn small ghost" id="pl-say">${ART.ic('speaker')} Listen</button></div><div class="pl-text">${ex.text.map((p) => `<p>${p}</p>`).join('')}</div></div><div class="challenge" id="pl-q"></div>`, { cls: 'plaque' });
    $('pl-say').onclick = () => Voice.speak(ex.text.join(' '), { force: true });
    const qbox = $('pl-q');
    if (read) { qbox.innerHTML = '<p class="muted">✔ You have already answered the questions about this plaque.</p>'; return; }
    // progress is kept, so closing the plaque cannot farm the same bonus twice
    const prog = cs.plaqueProg || (cs.plaqueProg = {});
    const st = prog[ex.id] || (prog[ex.id] = { k: 0, gained: 0 });
    const next = () => {
      const q = ex.questions[st.k];
      if (!q) {
        cs.plaquesRead.add(ex.id);
        qbox.innerHTML = `<div class="fb ok">Museum expert! You earned <b>+${st.gained}s</b> of extra time.</div>`;
        return;
      }
      qbox.innerHTML = `<div class="ch-head"><span class="tag">${ART.ic('book')} Reading ${st.k + 1}/3</span><span class="tag t">${q.skill}</span><span class="tag g">+5s if correct</span></div><p class="ch-q">${q.q}</p><div class="opts"></div><div class="ch-fb" aria-live="polite"></div>`;
      const wrap = qbox.querySelector('.opts');
      const btns = [];
      shuffle(q.options.map((o, i) => i)).forEach((i, pos) => {
        const b = el('button', 'opt', `<span class="k">${'ABCD'[pos]}</span><span>${q.options[i]}</span>`);
        btns[i] = b;
        b.onclick = () => {
          if (b.disabled) return;
          btns.forEach((x) => (x.disabled = true));
          const fb = qbox.querySelector('.ch-fb');
          const ok = i === q.answer;
          const key = `r:${ex.id}:${st.k}`;
          st.k++;
          Drama.answer(ok, 'plaque');
          if (ok) { Review.ok(key); b.classList.add('right'); Sound.ok(); this.bonus(5); st.gained += 5; }
          else { Review.miss(key, { k: 'read', ex: ex.id, n: st.k - 1 }); b.classList.add('wrong'); btns[q.answer].classList.add('right'); Sound.bad(); }
          fb.innerHTML = `<div class="fb ${ok ? 'ok' : 'bad'}">${ok ? '✔' : '✖'} ${q.explain}</div><button class="btn primary wide-btn" id="pl-next">Next ▶</button>`;
          $('pl-next').onclick = () => { this.modalPrimary = null; next(); };
          $('pl-next').scrollIntoView({ block: 'nearest' });
          this.modalPrimary = () => { this.modalPrimary = null; next(); };
        };
        wrap.appendChild(b);
      });
    };
    next();
  },

  /* ---------- keypad ---------- */
  keypad(door) {
    const ex = door.exhibit;
    let code = '', done = false;
    const press = (k) => {
      if (done) return;
      Sound.beep();
      if (k === '⌫') code = code.slice(0, -1);
      else if (k === 'OK') {
        if (!code) return;
        if (code === String(door.code)) {
          done = true; show('ok'); Sound.unlock();
          door.state = 'open';
          if (door.twin) door.twin.state = 'open';
          setTimeout(() => { if (this.modalOpen) this.closeModal(); this.toast('The door is open! <i>Pintu terbuka!</i>'); }, 700);
          return;
        }
        show('bad'); Sound.denied(); this.penalty(5); code = '';
        $('kp-why').innerHTML = `✖ Wrong code. <i>Kode salah. Buka papan "${ex.title}" lalu cari angka yang menjawab pertanyaan itu.</i>`;
        setTimeout(() => show(), 600); return;
      } else if (code.length < 4) code += k;
      show();
    };
    const box = this.modal(`<div class="keypad-wrap"><div class="kp-info"><h2>${ART.ic('lock')} Locked door</h2><p>The security code is the answer to this question:${tr('Kode keamanannya adalah jawaban dari pertanyaan ini:')}</p><p class="kp-q">"${ex.code.q}"</p><p class="muted kp-tip">${ART.exhibit(ex.id)}<span>Read the plaque <b>${ex.title}</b> in the <b>${ROOM[ex.room].name}</b>.${tr(`Baca papan informasi "${ex.title}" di ${ROOM[ex.room].name}.`)}</span></p><p class="fb-line" id="kp-why" aria-live="polite"></p></div><div class="keypad"><div class="kp-screen" id="kp-screen" aria-live="polite">____</div><div class="kp-keys"></div></div></div>`, { cls: 'narrow', key: (e) => { if (/^[0-9]$/.test(e.key)) press(e.key); else if (e.key === 'Backspace') press('⌫'); else if (e.key === 'Enter') { e.preventDefault(); press('OK'); } } });
    const keys = box.querySelector('.kp-keys');
    const screen = $('kp-screen');
    const show = (cls) => { screen.textContent = (code + '____').slice(0, Math.max(4, code.length)); screen.className = 'kp-screen ' + (cls || ''); };
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', 'OK'].forEach((k) => { const b = el('button', 'kp-key' + (k === 'OK' ? ' ok' : ''), k); if (k === '⌫') b.setAttribute('aria-label', 'Delete'); b.onclick = () => press(k); keys.appendChild(b); });
    show();
  },

  /* ---------- fuse box (procedure text) ---------- */
  fusebox() {
    const g = G.lv.grade;
    const n = g >= 12 ? 4 : 3;
    const cols = shuffle(['red', 'blue', 'green', 'yellow']).slice(0, n);
    const order = ['main-off', ...cols, 'main-on'];
    const CAP = (c) => `<b class="c-${c}">${c.toUpperCase()}</b>`;
    let manual;
    if (g >= 12) {
      const [a, b, c, d] = cols;
      manual = shuffle([
        [`Push the ${CAP(b)} lever up <b>after</b> the ${CAP(a)} lever.`, `Naikkan tuas ${b} <b>setelah</b> tuas ${a}.`],
        [`<b>Before</b> you push the ${CAP(d)} lever, make sure the ${CAP(c)} lever is already up.`, `<b>Sebelum</b> menaikkan tuas ${d}, pastikan tuas ${c} sudah naik.`],
        [`The ${CAP(c)} lever must be pushed <b>after</b> the ${CAP(b)} lever.`, `Tuas ${c} harus dinaikkan <b>setelah</b> tuas ${b}.`],
      ]);
      manual.unshift(['<b>First of all</b>, switch the MAIN power OFF. Never touch the levers while the power is on!', '<b>Pertama</b>, matikan listrik utama (MAIN). Jangan sentuh tuas saat listrik menyala!']);
      manual.push(['When all the levers are up, switch the MAIN power ON <b>again</b>.', 'Setelah semua tuas naik, nyalakan lagi listrik utama.']);
    } else {
      const [a, b, c] = cols;
      manual = [
        [`<b>Next</b>, push the ${CAP(a)} lever up.`, `<b>Berikutnya</b>, naikkan tuas ${a}.`],
        [`<b>Finally</b>, switch the MAIN power ON.`, '<b>Terakhir</b>, nyalakan listrik utama.'],
        [`<b>After that</b>, push the ${CAP(c)} lever up.`, `<b>Setelah itu</b>, naikkan tuas ${c}.`],
        ['<b>First</b>, switch the MAIN power OFF.', '<b>Pertama</b>, matikan listrik utama.'],
        [`<b>Then</b>, push the ${CAP(b)} lever up.`, `<b>Lalu</b>, naikkan tuas ${b}.`],
      ];
      manual = shuffle(manual);
    }
    let step = 0;
    const state = { main: true };
    cols.forEach((c) => (state[c] = false));
    const box = this.modal(`<div class="fuse-wrap"><div class="doc manual"><h4>HOW TO RESTART THE POWER</h4><small>Procedure text · ${g >= 12 ? 'read every sentence: the order is hidden in <b>before / after</b>' : 'the sentences are mixed up: use the <b>sequence words</b>'}</small><ul>${manual.map(([en, id]) => `<li>${en}${tr(id)}</li>`).join('')}</ul></div><div class="fusebox"><div class="fb-main"><span>MAIN</span><button class="sw on" id="sw-main" aria-label="Main power switch"></button></div><div class="fb-levers">${cols.map((c) => `<div class="lever-wrap"><button class="lever c-${c}" data-c="${c}" aria-label="${c} lever"></button><span>${c.toUpperCase()}</span></div>`).join('')}</div><div class="fb-status" id="fb-status" aria-live="polite">Power: OFF · Follow the manual</div><p class="fb-line" id="fb-why"></p></div></div>`, { cls: 'fuse' });
    const fail = () => {
      Sound.denied(); Sound.noise(0.3, 'highpass', 3000, 0.2);
      box.querySelector('.fusebox').classList.add('spark'); setTimeout(() => box.querySelector('.fusebox').classList.remove('spark'), 500);
      this.penalty(5, '⚡ Wrong order! Everything reset. <i>Urutannya salah!</i>');
      $('fb-why').innerHTML = step === 0 ? '<i>Langkah pertama selalu mematikan MAIN (First ...).</i>' : g >= 12 ? `<i>${step} langkah sudah benar. Untuk langkah berikutnya, baca lagi kalimat <b>before</b> dan <b>after</b>.</i>` : `<i>${step} langkah sudah benar. Urutan kata penghubung: <b>First → Next → Then → After that → Finally</b>.</i>`;
      step = 0; state.main = true; cols.forEach((c) => (state[c] = false)); paint();
    };
    const paint = () => {
      $('sw-main').classList.toggle('on', state.main);
      $('sw-main').setAttribute('aria-pressed', String(state.main));
      box.querySelectorAll('.lever').forEach((b) => { b.classList.toggle('up', state[b.dataset.c]); b.setAttribute('aria-pressed', String(state[b.dataset.c])); });
      $('fb-status').textContent = `Step ${step}/${order.length}`;
    };
    const act = (a) => {
      if (step >= order.length) return;
      if (order[step] !== a) { fail(); return; }
      Sound.click(); step++;
      if (a === 'main-off') state.main = false; else if (a === 'main-on') state.main = true; else state[a] = true;
      paint();
      if (step === order.length) {
        $('fb-status').textContent = 'POWER RESTORED!';
        setTimeout(() => { this.closeModal(); restorePower(); }, 700);
      }
    };
    $('sw-main').onclick = () => act(state.main ? 'main-off' : 'main-on');
    box.querySelectorAll('.lever').forEach((b) => (b.onclick = () => { if (state[b.dataset.c]) return; act(b.dataset.c); }));
    paint();
  },

  /* ---------- guests ---------- */
  dossier(p, fromBoard) {
    const cs = G.cs;
    const crossed = cs.crossed.has(p);
    this.modal(`<div class="dossier"><div class="ds-left"><canvas id="ds-full" width="180" height="300" role="img" aria-label="${p.name}, full body"></canvas></div><div class="ds-right"><div class="ds-top"><canvas id="ds-bust" width="110" height="110"></canvas><div><small>GUEST · SUSPECT</small><h2>${p.name}</h2><p class="muted">${p.job}</p></div></div><div class="ds-quote"><b>"${p.alibi[0]} when the lights went out."</b>${tr(p.alibi[1] + ' ketika lampu padam.')}</div><p class="muted small">Look carefully: height, hair, glasses, hat, coat, neck, bag and shoes.${tr('Perhatikan: tinggi, rambut, kacamata, topi, mantel, leher, tas, dan sepatu.')}</p><div class="row">${fromBoard ? '<button class="btn ghost" id="ds-back">◀ Board</button>' : ''}<button class="btn ghost" id="ds-cross">${crossed ? `${ART.ic('retry')} Restore` : `${ART.ic('cross')} Cross out`}</button><button class="btn danger" id="ds-accuse">${ART.ic('cuffs')} Accuse</button></div></div></div>`, { cls: 'narrow' });
    drawFullBody($('ds-full'), p);
    drawBust($('ds-bust'), p, { mood: 'neutral', bg: '#2a3048' });
    $('ds-cross').onclick = () => { if (crossed) cs.crossed.delete(p); else cs.crossed.add(p); this.closeModal(!!fromBoard); if (fromBoard) this.board(); };
    $('ds-accuse').onclick = () => { this.closeModal(true); this.accuse(p); };
    if (fromBoard) $('ds-back').onclick = () => { this.closeModal(true); this.board(fromBoard.sel); };
  },

  /* ---------- notebook ---------- */
  notebook() {
    if (G.state !== 'play' || !G.cs) return;
    if (G.chase) { this.toast('Catch the thief first! <i>Tangkap pencurinya dulu!</i>', 1800, true); return; }
    const cs = G.cs;
    const wLeft = G.npcs.filter((n) => !n.talked).length, eLeft = G.evidence.filter((e) => !e.found).length;
    const items = cs.found.map((f, i) => clueLi(f, i)).join('') || '<li class="empty">No clues yet. Talk to the staff (!) and look for sparkles (✨).</li>';
    this.modal(`<h2>${ART.ic('clues')} Notebook</h2><p class="muted">Clues ${cs.found.length}/${cs.totalClues} · Staff left: ${wLeft} · Evidence left: ${eLeft}${G.lv.uv ? ' (some evidence is only visible with UV light)' : ''}</p><ul class="clue-list">${items}</ul>${G.lv.liar ? '<p class="muted small">One staff member lied. Two clues will disagree: trust the majority.</p>' : ''}<div class="row"><button class="btn ghost" id="nb-tr">${ART.ic('translate')} Terjemahkan</button><button class="btn primary" id="nb-board">Open the case board ▶</button></div>`, { cls: 'notebook' });
    $('nb-tr').onclick = () => this.toggleTr();
    $('nb-board').onclick = () => { this.closeModal(true); this.board(); };
  },

  /* ---------- case board ---------- */
  board(sel) {
    if (!G.cs || (G.state !== 'play' && G.state !== 'ui')) return;
    if (G.chase) { this.toast('Catch the thief first! <i>Tangkap pencurinya dulu!</i>', 1800, true); return; }
    if (G.cs.sd && !G.cs.sd.done) return; // the confrontation is running
    const cs = G.cs;
    this.closeDialogue(true);
    let selected = sel || null;
    this.modal(`<div class="board"><div class="bd-head"><h2>${ART.ic('board')} CASE BOARD</h2><p class="muted">Compare the guests with your clues. Tap a card to select it, ✕ to cross it out.${tr('Bandingkan tamu dengan petunjukmu. Ketuk kartu untuk memilih, ✕ untuk mencoret.')}</p></div><div class="bd-body"><aside class="bd-clues"><h3>Clues ${cs.found.length}/${cs.totalClues}</h3><ul class="clue-list compact" id="bd-clues"></ul>${G.lv.liar ? '<p class="muted small">Tap a clue to mark it as a <b>lie</b>.</p>' : ''}</aside><div class="bd-cards" id="bd-cards"></div></div><div class="bd-foot"><button class="btn ghost" id="bd-back">◀ Back</button><button class="btn danger" id="bd-accuse" disabled>Select a suspect</button></div></div>`, { cls: 'wide' });
    const cards = $('bd-cards');
    const setSel = (p) => {
      selected = p;
      $('bd-accuse').disabled = false; $('bd-accuse').innerHTML = `${ART.ic('cuffs')} Accuse ${p.name.split(' ')[0]}`;
    };
    cs.guests.forEach((p) => {
      const first = p.name.split(' ')[0];
      const c = el('div', 'sus-card' + (cs.crossed.has(p) ? ' crossed' : '') + (selected === p ? ' sel' : ''));
      c.innerHTML = `<button class="sus-pick" aria-label="Select ${p.name}, ${p.job}"><canvas width="96" height="160"></canvas><b>${first}</b><small>${p.job}</small></button><span class="sus-acts"><button class="look" aria-label="Look closer at ${first}">${ART.ic('search')}</button><button class="cross" aria-label="Cross out ${first}" aria-pressed="${cs.crossed.has(p)}">${ART.ic('cross')}</button></span>`;
      drawFullBody(c.querySelector('canvas'), p);
      c.querySelector('.cross').onclick = () => { if (cs.crossed.has(p)) cs.crossed.delete(p); else cs.crossed.add(p); c.classList.toggle('crossed'); c.querySelector('.cross').setAttribute('aria-pressed', String(cs.crossed.has(p))); Sound.click(); };
      c.querySelector('.look').onclick = () => { Sound.click(); this.closeModal(true); this.dossier(p, { sel: selected }); };
      c.querySelector('.sus-pick').onclick = () => { cards.querySelectorAll('.sus-card').forEach((x) => x.classList.remove('sel')); c.classList.add('sel'); setSel(p); Sound.click(); };
      cards.appendChild(c);
    });
    const list = $('bd-clues');
    const paint = () => {
      list.innerHTML = cs.found.map((f, i) => `<li data-i="${i}"${G.lv.liar ? ' tabindex="0" role="button"' : ''} class="${f.markedLie ? 'lie' : ''}"><span class="fact">${ART.ic(f.srcIcon)} ${f.fact[0]}${f.markedLie ? ' <em>(lie)</em>' : ''}</span><small>${f.en}</small>${tr(f.fact[1])}</li>`).join('') || '<li class="empty">No clues yet.</li>';
      if (G.lv.liar) list.querySelectorAll('li[data-i]').forEach((li) => {
        const flip = () => { const f = cs.found[+li.dataset.i]; f.markedLie = !f.markedLie; Sound.click(); paint(); };
        li.onclick = flip;
        li.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); flip(); } };
      });
    };
    paint();
    if (selected) setSel(selected);
    $('bd-back').onclick = () => this.closeModal();
    $('bd-accuse').onclick = () => { if (selected) { this.closeModal(true); this.accuse(selected); } };
  },

  /* ---------- accusation flow ---------- */
  accuse(p) {
    const cs = G.cs;
    const left = cs.totalClues - cs.found.length;
    this.modal(`<div class="confirm"><canvas id="ac-bust" width="140" height="140"></canvas><h2>Accuse ${p.name}?</h2><p>${left > 0 ? `⚠ You still have <b>${left} clue${left > 1 ? 's' : ''}</b> to find. Are you sure?${tr(`Masih ada ${left} petunjuk yang belum ditemukan. Yakin?`)}` : 'You found every clue. Are you sure?' + tr('Kamu sudah menemukan semua petunjuk. Yakin?')}</p><div class="row"><button class="btn ghost" id="ac-no">Not yet</button><button class="btn danger" id="ac-yes">${ART.ic('cuffs')} Yes, arrest!</button></div></div>`, { cls: 'narrow' });
    drawBust($('ac-bust'), p, { mood: 'nervous', bg: '#4a1f28' });
    $('ac-no').onclick = () => this.closeModal();
    $('ac-yes').onclick = () => {
      Sound.stamp();
      this.closeModal(true);
      Drama.showdown(p);
    };
  },
  accompliceQ() {
    const cs = G.cs;
    const box = this.modal(`<h2>${ART.ic('team')} One more question</h2><p>One staff member lied to protect the thief. Who was the accomplice?${tr('Satu staf berbohong untuk melindungi pencuri. Siapa kaki tangannya?')}</p><div class="acc-grid"></div>`, { cls: 'narrow', closable: false });
    const grid = box.querySelector('.acc-grid');
    G.npcs.forEach((n) => {
      const b = el('button', 'acc-card', `<canvas width="80" height="80"></canvas><b>${n.s.name}</b><small>${n.s.title}</small>`);
      drawBust(b.querySelector('canvas'), n.p, { bg: n.s.bg });
      b.onclick = () => { if (cs.accChosen) return; cs.accChosen = n; Sound.click(); this.closeModal(true); this.report(); };
      grid.appendChild(b);
    });
  },
  report() {
    const cs = G.cs, rep = buildReport(G.lv, cs, cs.chosen === cs.culprit);
    const blanks = [];
    let html = '';
    rep.parts.forEach((part, at) => {
      if (typeof part === 'string') html += part;
      else {
        const i = blanks.length; blanks.push({ part, at });
        const opts = shuffle(part.opts.map((o, k) => ({ o, k })));
        html += `<select data-i="${i}" aria-label="Blank ${i + 1}"><option value="">…</option>${opts.map(({ o, k }) => `<option value="${k}">${o}</option>`).join('')}</select>`;
      }
    });
    const box = this.modal(`<div class="report"><div class="rp-head"><span>${ART.ic('pen')}</span><div><h2>Write the case report</h2><small>${rep.title} · choose the correct words</small></div></div><div class="doc paper">${html}</div><div id="rp-fb" aria-live="polite"></div><div class="row"><button class="btn primary wide-btn" id="rp-check">Submit report ▶</button></div></div>`, { cls: 'narrow', closable: false });
    $('rp-check').onclick = () => {
      const sels = box.querySelectorAll('select');
      if ([...sels].some((s) => s.value === '')) { this.toast('Fill in every blank first. <i>Isi semua bagian dulu.</i>', 2000, true); [...sels].find((s) => s.value === '').focus(); return; }
      let ok = 0; const notes = [];
      sels.forEach((s) => {
        const { part: b, at } = blanks[+s.dataset.i];
        const right = +s.value === b.ans;
        s.classList.add(right ? 'right' : 'wrong'); s.disabled = true;
        s.insertAdjacentHTML('afterend', `<span class="mark ${right ? 'g' : 'r'}">${right ? '✔' : '✖'}</span>`);
        // the sentence around this blank, for practice later
        const before = typeof rep.parts[at - 1] === 'string' ? rep.parts[at - 1].split(/[.!?] /).pop() : '';
        const after = typeof rep.parts[at + 1] === 'string' ? rep.parts[at + 1].split(/[.!?]/)[0] : '';
        const sentence = `${before}___${after}`.trim();
        const key = 'p:' + Review.hash(sentence.replace(/\d+|[A-Z][a-z]+ [A-Z][a-z]+/g, '') + b.opts[b.ans]);
        if (right) { ok++; Review.ok(key); }
        else {
          notes.push(`<li><b>${b.opts[b.ans]}</b> — ${b.why}</li>`);
          Review.miss(key, { k: 'mcq', tag: 'Case report', ctx: '', q: sentence, opts: [b.opts[b.ans], ...b.opts.filter((x, i) => i !== b.ans)], why: b.why });
        }
      });
      cs.reportScore = ok / blanks.length;
      Save.answer('report_' + G.lv.grade, cs.reportScore >= 0.75);
      (cs.reportScore === 1 ? Sound.ok : Sound.click).call(Sound);
      $('rp-fb').innerHTML = `<div class="fb ${cs.reportScore >= 0.75 ? 'ok' : 'bad'}">Report score: <b>${ok}/${blanks.length}</b></div>${notes.length ? `<ul class="notes">${notes.join('')}</ul>` : ''}`;
      $('rp-check').innerHTML = 'See the result ▶';
      $('rp-check').scrollIntoView({ block: 'nearest' });
      $('rp-check').onclick = () => { this.closeModal(true); this.result(); };
    };
  },

  /* ---------- results ---------- */
  result() {
    const cs = G.cs, lv = G.lv;
    const win = cs.chosen === cs.culprit;
    const clean = cs.mistakes <= 2, wrote = (cs.reportScore || 0) >= 0.75 && G.time > 0;
    let stars = 0;
    if (win) { stars = 1; if (clean) stars++; if (wrote) stars++; }
    const accOk = lv.accomplice ? cs.accChosen === cs.accomplice : null;
    if (win && lv.accomplice && !accOk && stars > 1) stars--;
    if (stars > Save.stars(lv.id)) { Save.data.stars[lv.id] = stars; Save.save(); }
    G.state = 'over';
    Drama.clearCards();
    const xpHtml = Drama.caseEnd(win, stars);
    const news = buildNews(lv, cs, win);
    const chaseLine = win ? Drama.chaseNews(cs) : '';
    if (chaseLine) news.body.splice(3, 0, chaseLine);
    Sound.sting(win);
    Music.setMood('calm');
    this.show('scr-result');
    this.playMode(false);
    // what to practise next
    const stats = Object.entries(cs.topicStats);
    const tl = stats.map(([t, s]) => `<li><span>${TOPICS[t] ? TOPICS[t].name : t}</span><b class="${s.ok === s.total ? 'g' : 'r'}">${s.ok}/${s.total}</b></li>`).join('');
    const weak = stats.filter(([t, s]) => TOPICS[t] && s.ok < s.total).slice(0, 3);
    const crit = [
      [win, 'Catch the right thief', 'Tangkap pencuri yang benar'],
      [win && clean, `At most 2 mistakes (you made ${cs.mistakes})`, `Maksimal 2 kesalahan (kamu: ${cs.mistakes})`],
      [win && wrote, `Case report 75% or better (${Math.round((cs.reportScore || 0) * 100)}%)`, 'Laporan kasus minimal 75% benar, sebelum matahari terbit'],
    ];
    if (lv.accomplice) crit.push([accOk, 'Name the accomplice (or lose a star)', 'Tebak kaki tangannya (kalau salah, satu bintang hilang)']);
    const nextI = G.idx + 1;
    const hasNext = win && nextI < CASES.length;
    const missed = Review.count();
    $('res-summary').innerHTML = `
      <div class="res-card ${win ? 'win' : 'lose'}">
        <h2>${win ? 'CASE SOLVED!' : 'THE THIEF GOT AWAY'}</h2>
        <p class="muted">${win ? `${lv.title} · ${fmtTime(G.time)} left` : `Do not give up: the clues were all there.`}${tr(win ? 'Kasus terpecahkan!' : 'Jangan menyerah: semua petunjuknya sebenarnya ada.')}</p>
        ${ART.stars(stars, 'big')}
        ${rankOf(Save.data.xp) > cs.rankStart ? `<p class="res-promo">${ART.rank(rankOf(Save.data.xp))}<span><small>PROMOTED!</small><b>${RANKS[rankOf(Save.data.xp)].name}</b></span></p>` : ''}
        <ul class="res-crit">${crit.map(([ok, en, id]) => `<li class="${ok ? 'g' : 'r'}"><span aria-hidden="true">${ART.ic(ok ? 'check' : 'cross')}</span><span><span class="sr-only">${ok ? 'Done: ' : 'Missed: '}</span>${en}${tr(id)}</span></li>`).join('')}</ul>
        ${(cs.newBadges || []).length ? `<div class="res-badges">${cs.newBadges.map((id) => BADGES.find((b) => b.id === id)).filter(Boolean).map((b) => `<span>${ART.badge(b.id)}<small>${b.name}</small></span>`).join('')}</div>` : ''}
        ${weak.length ? `<div class="res-weak"><b>Practise next</b>${weak.map(([t]) => `<button class="chip" data-t="${t}">${ART.ic('book')} ${TOPICS[t].name}</button>`).join('')}</div>` : ''}
        <div class="res-btns">
          ${hasNext ? `<button class="btn primary" id="res-next">Next case ▶</button>` : ''}
          <button class="btn ${hasNext ? 'ghost' : 'primary'}" id="res-retry">${ART.ic('retry')} Play again</button>
          ${missed ? `<button class="btn ghost" id="res-review">${ART.ic('target')} Practise mistakes <b class="count">${missed}</b></button>` : ''}
          <button class="btn ghost" id="res-menu">${ART.ic('home')} Menu</button>
        </div>
        <p class="muted small res-more">Scroll down for your newspaper story and XP.${tr('Geser ke bawah untuk berita koran dan XP.')}</p>
      </div>`;
    $('result-paper').innerHTML = `
      <div class="np-mast"><small>${news.date}</small><h1>The Nusantara Times</h1><small>Late edition · Rp 5.000</small></div>
      <div class="np-main">
        <div class="np-story">
          <h2 class="np-head">${news.headline}</h2>
          <h3 class="np-deck">${news.deck}</h3>
          <div class="np-photo"><canvas id="np-cv" width="220" height="220"></canvas><span class="stamp ${win ? '' : 'red'}">${win ? 'CAUGHT' : 'ESCAPED'}</span><small>${cs.culprit.name}, ${cs.culprit.job.toLowerCase()}</small></div>
          <div class="np-body">${news.body.map((p) => `<p>${p}</p>`).join('')}</div>
        </div>
        <aside class="np-side">
          <ul class="np-stats">
            <li><span>Culprit</span><b class="${win ? 'g' : 'r'}">${win ? '✔ correct' : '✖ wrong'}</b></li>
            ${lv.accomplice ? `<li><span>Accomplice</span><b class="${accOk ? 'g' : 'r'}">${accOk ? '✔ ' : '✖ '}${cs.accomplice ? cs.accomplice.s.name : '-'}</b></li>` : ''}
            <li><span>Clues found</span><b>${cs.found.length}/${cs.totalClues}</b></li>
            <li><span>Time left</span><b>${fmtTime(G.time)}</b></li>
            <li><span>Best combo</span><b>${cs.maxCombo || 0}x</b></li>
            ${cs.chaseResult ? `<li><span>Chase</span><b class="${cs.chaseResult === 'caught' ? 'g' : 'r'}">${cs.chaseResult === 'caught' ? '✔ tackled' : '✖ reached exit'}</b></li>` : ''}
          </ul>
          <h4>Grammar practised</h4><ul class="np-stats">${tl || '<li><span>-</span></li>'}</ul>
          ${xpHtml}
        </aside>
      </div>`;
    const nx = $('res-next');
    if (nx) nx.onclick = () => { Sound.click(); this.brief(nextI); };
    $('res-retry').onclick = () => { Sound.click(); this.brief(G.idx); };
    $('res-menu').onclick = () => { Sound.click(); setupAttract(); this.title(); };
    const rv = $('res-review');
    if (rv) rv.onclick = () => { Sound.click(); Review.start(); };
    $('res-summary').querySelectorAll('[data-t]').forEach((b) => (b.onclick = () => { Sound.click(); this.lesson(b.dataset.t); }));
    drawBust($('np-cv'), cs.culprit, { mood: win ? 'angry' : 'smile', bg: '#777', lines: true });
    const npc = $('np-cv').getContext('2d');
    const id = npc.getImageData(0, 0, 220, 220);
    for (let i = 0; i < id.data.length; i += 4) { const v = id.data[i] * 0.3 + id.data[i + 1] * 0.59 + id.data[i + 2] * 0.11; id.data[i] = v * 1.05; id.data[i + 1] = v; id.data[i + 2] = v * 0.9; }
    npc.putImageData(id, 0, 0);
    $('scr-result').scrollTop = 0;
    announce(`${win ? 'Case solved' : 'The thief got away'}. ${stars} of 3 stars.`);
    for (let i = 0; i < stars; i++) setTimeout(() => Sound.tone(mtof(76 + i * 4), 0.35, 'triangle', 0.07), 500 + i * 320);
    if (win) Coach.confetti();
  },

  timeUp() {
    if (this._timeUp) return;
    this._timeUp = true;
    G.state = 'ui';
    this.toast('Sunrise! The guests want to go home. Make your accusation NOW! <i>Matahari terbit! Tuduh sekarang!</i>', 4000, true);
    const cs = G.cs;
    setTimeout(() => { this._timeUp = false; if (G.cs === cs && !this.modalOpen) this.board(); }, 1200);
  },

  pause() {
    if (G.state !== 'play') return;
    this.modal(`<h2>${ART.ic('pause')} Paused</h2><div class="pause-menu"><button class="btn primary" id="pm-resume">${ART.ic('play')} Resume</button><button class="btn ghost" id="pm-guide">${ART.ic('help')} Panduan (how to play)</button><button class="btn ghost" id="pm-book">${ART.ic('book')} Grammar handbook</button><button class="btn ghost" id="pm-restart">${ART.ic('retry')} Restart case</button><button class="btn ghost" id="pm-quit">${ART.ic('home')} Main menu</button></div><div id="settings-p" class="chips"></div><p class="muted small keys-help">Keys: WASD/arrows move · E talk · G show the way · N notebook · B board · F UV · M map · H handbook · T translate</p>`, { cls: 'narrow' });
    $('pm-resume').onclick = () => this.closeModal();
    $('pm-guide').onclick = () => { this.closeModal(true); Coach.guide(); };
    $('pm-book').onclick = () => { this.closeModal(true); this.handbook(); };
    $('pm-restart').onclick = () => { this.closeModal(true); this.brief(G.idx); };
    $('pm-quit').onclick = () => { this.closeModal(true); setupAttract(); this.title(); };
    this.renderSettings($('settings-p'), true);
  },

  /* ============================================================
     HANDBOOK & TRAINING
     ============================================================ */
  handbook(topic) {
    if (this.dlg || G.state === 'cine') return;
    if (topic) return this.lesson(topic);
    const groups = GRADES.map((g) => {
      const ts = Object.entries(TOPICS).filter(([, t]) => t.grade === g.grade);
      return `<div class="hb-grade"><h3 style="--gc:${g.color}">${g.title}</h3><div class="hb-topics">${ts.map(([id, t]) => { const s = Save.data.topics[id]; const pct = s && s.total ? Math.round(s.ok / s.total * 100) : null; return `<button class="hb-topic" data-t="${id}"><b>${t.name}</b><small>${t.nameId}</small><span class="bar"><i style="width:${pct || 0}%"></i></span><em>${pct == null ? 'not practised yet' : pct + '% correct (' + s.total + ')'}</em></button>`; }).join('')}</div></div>`;
    }).join('');
    const box = this.modal(`<h2>${ART.ic('book')} Detective's Grammar Handbook</h2><p class="muted">Every grammar topic in the game, with a short lesson in Bahasa Indonesia.${tr('Semua materi tata bahasa di game ini, dengan penjelasan singkat dalam bahasa Indonesia.')}</p>${groups}`, { cls: 'wide handbook' });
    box.querySelectorAll('.hb-topic').forEach((b) => (b.onclick = () => { Sound.click(); this.closeModal(true); this.lesson(b.dataset.t); }));
  },
  lesson(id) {
    const t = TOPICS[id], L = t.lesson;
    const box = this.modal(`<div class="lesson"><small class="tag" style="--gc:${GRADES.find((g) => g.grade === t.grade).color}">Kelas ${kelas(t.grade)}</small><h2>${t.name}</h2><p class="muted">${t.nameId}</p><p>${L.summary}</p><div class="formula">${L.formula.map((f) => `<code>${f}</code>`).join('')}</div><h4>Examples</h4><ul class="examples">${L.examples.map(([en, idn]) => `<li><button class="say" data-s="${en.replace(/"/g, '&quot;')}" aria-label="Listen">${ART.ic('speaker')}</button><div><b>${en}</b><i>${idn}</i></div></li>`).join('')}</ul><h4>Tips</h4><ul class="tips">${L.tips.map((x) => `<li>${x}</li>`).join('')}</ul><div class="row"><button class="btn ghost" id="ls-back">◀ All topics</button><button class="btn primary" id="ls-train">${ART.ic('target')} Practise this topic</button></div></div>`, { cls: 'narrow' });
    box.querySelectorAll('.say').forEach((b) => (b.onclick = () => Voice.speak(b.dataset.s, { force: true })));
    $('ls-back').onclick = () => { this.closeModal(true); this.handbook(); };
    $('ls-train').onclick = () => { this.closeModal(true); this.training([id]); };
  },
  trainingMenu() {
    const box = this.modal(`<h2>${ART.ic('target')} Training Room</h2><p class="muted">Practise grammar without a case. 10 questions per round.${tr('Latihan tata bahasa tanpa kasus. 10 soal per ronde.')}</p>${GRADES.map((g) => `<div class="hb-grade"><h3 style="--gc:${g.color}">${g.title}</h3><div class="chips"><button class="chip on" data-g="${g.grade}">All ${g.title} topics</button>${Object.entries(TOPICS).filter(([, t]) => t.grade === g.grade).map(([id, t]) => `<button class="chip" data-t="${id}">${t.name}</button>`).join('')}</div></div>`).join('')}`, { cls: 'wide' });
    box.querySelectorAll('.chip').forEach((b) => (b.onclick = () => {
      const ids = b.dataset.g ? Object.keys(TOPICS).filter((k) => TOPICS[k].grade === +b.dataset.g) : [b.dataset.t];
      this.closeModal(true); this.training(ids);
    }));
  },
  training(ids) {
    const pool = shuffle(BANK.filter((q) => ids.includes(q.topic))).slice(0, 10);
    let i = 0, score = 0;
    const box = this.modal(`<div class="training"><div class="tr-head"><h2>${ART.ic('target')} Training</h2><span id="tr-prog"></span></div><div class="meter"><i id="tr-meter"></i></div><div id="tr-box"></div></div>`, { cls: 'narrow' });
    const tbox = box.querySelector('#tr-box');
    const next = () => {
      box.querySelector('#tr-meter').style.width = Math.round(i / pool.length * 100) + '%';
      if (i >= pool.length) {
        const pct = Math.round(score / pool.length * 100);
        const missed = Review.count();
        tbox.innerHTML = `<div class="tr-end"><div class="big">${score}/${pool.length}</div>${ART.stars(pct >= 90 ? 3 : pct >= 70 ? 2 : pct >= 40 ? 1 : 0, 'big')}<p><span class="tag g">+${score * 4} XP</span></p><p>${pct >= 80 ? 'Excellent! Detective-level English!' : pct >= 50 ? 'Good job! Read the handbook and try again.' : 'Keep practising. Read the lesson first!'}${tr(pct >= 80 ? 'Luar biasa! Bahasa Inggrismu setingkat detektif!' : pct >= 50 ? 'Bagus! Baca handbook lalu coba lagi.' : 'Terus berlatih. Baca materinya dulu!')}</p><div class="row"><button class="btn ghost" id="tr-book">${ART.ic('book')} Lesson</button>${missed ? `<button class="btn ghost" id="tr-review">${ART.ic('retry')} Practise mistakes <b class="count">${missed}</b></button>` : ''}<button class="btn primary" id="tr-again">${ART.ic('retry')} Again</button></div></div>`;
        Sound.sting(pct >= 50);
        $('tr-again').onclick = () => { this.closeModal(true); this.training(ids); };
        $('tr-book').onclick = () => { this.closeModal(true); this.lesson(ids[0]); };
        const r = $('tr-review'); if (r) r.onclick = () => { this.closeModal(true); Review.start(); };
        return;
      }
      $('tr-prog').textContent = `${i + 1}/${pool.length} · ✔ ${score}`;
      renderChallenge(tbox, pool[i], (ok) => { if (ok) score++; i++; next(); }, { training: true });
      box.scrollTop = 0;
    };
    next();
  },
};

/* ---------- helpers ---------- */
function cutHtml(html, n) {
  let out = '', count = 0, i = 0;
  while (i < html.length && count < n) {
    if (html[i] === '<') { const j = html.indexOf('>', i); out += html.slice(i, j + 1); i = j + 1; continue; }
    if (html[i] === '&') { const j = html.indexOf(';', i); if (j > i && j - i < 8) { out += html.slice(i, j + 1); i = j + 1; count++; continue; } }
    out += html[i]; i++; count++;
  }
  // close open tags roughly
  const open = (out.match(/<(b|i|em|small)>/g) || []).length - (out.match(/<\/(b|i|em|small)>/g) || []).length;
  for (let k = 0; k < open; k++) out += '</b>';
  return out;
}
function clueLi(f) {
  return `<li><span class="src">${ART.ic(f.srcIcon)} ${f.src}</span><span class="say-line">"${f.en}"</span>${tr(f.id)}<span class="fact">✔ ${f.fact[0]}</span>${f.topic && TOPICS[f.topic] ? `<span class="tag t">${TOPICS[f.topic].name}</span>` : ''}</li>`;
}
function docHtml(ev) {
  if (ev.lines) return `<div class="doc chat">${ev.lines.map(([who, en, id]) => `<div class="bubble ${who === 'Me' ? 'me' : ''}"><small>${who === 'Me' ? '???' : who}</small>${en}${tr(id)}</div>`).join('')}</div>`;
  if (ev.email) return `<div class="doc email"><div class="em-head"><div><b>From:</b> ${ev.email.from}</div><div><b>To:</b> ${ev.email.to}</div><div><b>Subject:</b> ${ev.email.subject}</div></div>${ev.email.body.map((p, k) => `<p>${p}${tr(ev.email.bodyId[k])}</p>`).join('')}</div>`;
  if (ev.letter) return `<div class="doc letter torn">${ev.letter.body.map((p, k) => `<p>${p}${tr(ev.letter.bodyId[k])}</p>`).join('')}</div>`;
  return '';
}
function cctvQuestion(c) {
  return { coat: 'What colour is the person\'s coat?', hat: 'What is the person wearing on their head?', hair: 'What colour is the person\'s hair?', glasses: 'Is the person wearing glasses?', bag: 'What is the person carrying?' }[c.attr] || 'What can you see?';
}
function drawCCTV(cv, c) {
  const x = cv.getContext('2d'), Wd = cv.width, Ht = cv.height;
  x.fillStyle = '#1a1f1c'; x.fillRect(0, 0, Wd, Ht);
  for (let i = 0; i < 12; i++) { x.fillStyle = i % 2 ? '#22281f' : '#1d231c'; x.fillRect(0, 150 + i * 9, Wd, 9); }
  x.fillStyle = '#2a302a'; x.fillRect(40, 40, 80, 90); x.fillRect(300, 50, 70, 80);
  const p = cosmetics({ gender: 'm', height: 'medium', hair: 'black', glasses: 'no', hat: 'none', coat: '#3b3f48', neck: 'none', bag: 'none', shoes: 'loafers' });
  p.pants = '#262830'; p.skin = '#b08a70';
  if (c.attr !== 'hair' && c.attr !== 'hat') p.uniformHat = 'hood';
  p[c.attr] = c.value;
  if (c.attr === 'hair') { fixCosmetics(p); }
  if (c.attr === 'bag') p.packColor = '#3a5a40';
  // pick the angle that actually shows the thing being asked about
  const dir = c.attr === 'glasses' || c.attr === 'hat' ? 'right' : c.attr === 'bag' && c.value === 'camera' ? 'down' : 'up';
  x.save();
  drawSprite(x, Wd / 2, Ht - 18, p, { dir, scale: 4 });
  x.restore();
  // noise, scanlines, tint
  const id = x.getImageData(0, 0, Wd, Ht);
  for (let i = 0; i < id.data.length; i += 4) { const n = (Math.random() - 0.5) * 40; id.data[i] += n; id.data[i + 1] += n; id.data[i + 2] += n; }
  x.putImageData(id, 0, 0);
  x.fillStyle = 'rgba(0,0,0,0.25)'; for (let y = 0; y < Ht; y += 3) x.fillRect(0, y, Wd, 1);
  const g = x.createRadialGradient(Wd / 2, Ht / 2, 60, Wd / 2, Ht / 2, Wd * 0.7); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.7)'); x.fillStyle = g; x.fillRect(0, 0, Wd, Ht);
  x.fillStyle = '#e8f0e8'; x.font = 'bold 13px monospace'; x.fillText('CAM 04', 12, 22); x.fillText('21:41:07', Wd - 82, 22);
  x.fillStyle = '#ff3b3b'; x.beginPath(); x.arc(Wd - 96, 17, 4, 0, TAU); x.fill(); x.fillStyle = '#e8f0e8'; x.fillText('REC', 12, Ht - 10);
}
function drawFiber(cv, color) {
  const x = cv.getContext('2d'), R = cv.width / 2;
  x.fillStyle = '#000'; x.fillRect(0, 0, cv.width, cv.height);
  x.save(); x.beginPath(); x.arc(R, R, R - 6, 0, TAU); x.clip();
  // dark field, so that white and yellow fibres are as clear as the others
  const g = x.createRadialGradient(R, R, 10, R, R, R); g.addColorStop(0, '#565c64'); g.addColorStop(1, '#2a2e34'); x.fillStyle = g; x.fillRect(0, 0, cv.width, cv.height);
  const col = COAT_COLORS[color];
  for (let i = 0; i < 9; i++) {
    x.strokeStyle = i < 6 ? col : shade(col, -0.2); x.lineWidth = 4 + Math.random() * 3; x.lineCap = 'round';
    x.beginPath(); let px = 20 + Math.random() * 40, py = 30 + i * 18; x.moveTo(px, py);
    for (let k = 0; k < 6; k++) { px += 25 + Math.random() * 10; py += (Math.random() - 0.5) * 30; x.quadraticCurveTo(px - 10, py + (Math.random() - 0.5) * 30, px, py); }
    x.stroke();
  }
  x.fillStyle = 'rgba(200,230,255,0.4)'; for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(30 + i * 35, 160); x.lineTo(45 + i * 35, 150); x.lineTo(40 + i * 35, 175); x.fill(); }
  x.restore();
  x.strokeStyle = '#222'; x.lineWidth = 10; x.beginPath(); x.arc(R, R, R - 6, 0, TAU); x.stroke();
  x.strokeStyle = '#777'; x.lineWidth = 2; x.beginPath(); x.arc(R, R, R - 11, 0, TAU); x.stroke();
}
function drawPrint(cv, shoe) {
  const x = cv.getContext('2d'), Wd = cv.width, Ht = cv.height;
  x.fillStyle = '#d8d0bc'; x.fillRect(0, 0, Wd, Ht);
  for (let i = 0; i < 400; i++) { x.fillStyle = `rgba(90,70,40,${Math.random() * 0.15})`; x.fillRect(Math.random() * Wd, Math.random() * Ht, 2, 2); }
  x.save(); x.translate(Wd / 2, Ht / 2); x.fillStyle = 'rgba(40,30,20,0.85)';
  if (shoe === 'boots') {
    rr(x, -40, -105, 80, 140, 30); x.fill();
    x.fillStyle = '#d8d0bc'; for (let r = 0; r < 6; r++) for (let k = 0; k < 3; k++) x.fillRect(-32 + k * 24, -95 + r * 22, 16, 13);
    x.fillStyle = 'rgba(40,30,20,0.85)'; rr(x, -34, 50, 68, 55, 10); x.fill();
    x.fillStyle = '#d8d0bc'; for (let k = 0; k < 3; k++) x.fillRect(-26 + k * 20, 60, 12, 36);
  } else if (shoe === 'sneakers') {
    x.beginPath(); x.ellipse(0, -10, 42, 110, 0, 0, TAU); x.fill();
    x.strokeStyle = '#d8d0bc'; x.lineWidth = 4;
    for (let r = 0; r < 14; r++) { x.beginPath(); for (let k = -40; k <= 40; k += 5) x.lineTo(k, -100 + r * 15 + Math.sin(k / 6) * 4); x.stroke(); }
  } else {
    x.beginPath(); x.ellipse(0, -30, 34, 80, 0, 0, TAU); x.fill();
    rr(x, -24, 60, 48, 40, 8); x.fill();
    x.strokeStyle = 'rgba(216,208,188,0.5)'; x.lineWidth = 1.5; x.beginPath(); x.ellipse(0, -30, 26, 70, 0, 0, TAU); x.stroke();
  }
  x.restore();
  x.fillStyle = '#5a4a30'; x.font = 'bold 12px monospace'; x.fillText('EVIDENCE #07', 8, 18);
}

/* ---------- question picking & challenges ---------- */
const recentQ = new Set();
function pickQuestion(grade, cs) {
  const topics = Object.keys(TOPICS).filter((t) => TOPICS[t].grade === grade);
  // prefer topics not used yet in this case, then weaker ones
  const usedTopics = cs ? Object.keys(cs.topicStats) : [];
  const fresh = topics.filter((t) => !usedTopics.includes(t));
  const pool = fresh.length ? fresh : topics;
  const weight = (t) => { const s = Save.data.topics[t]; return s && s.total ? 1.5 - s.ok / s.total : 1.2; };
  let total = pool.reduce((a, t) => a + weight(t), 0), r = Math.random() * total, topic = pool[0];
  for (const t of pool) { r -= weight(t); if (r <= 0) { topic = t; break; } }
  let qs = BANK.filter((q) => q.topic === topic && !recentQ.has(q));
  if (!qs.length) { BANK.filter((q) => q.topic === topic).forEach((q) => recentQ.delete(q)); qs = BANK.filter((q) => q.topic === topic); }
  const q = pick(qs);
  recentQ.add(q);
  return q;
}
function norm(s) { return String(s).toLowerCase().replace(/[‘’]/g, "'").replace(/\s+/g, ' ').replace(/[.!?]$/, '').trim(); }
// word-order answers: commas and capitals do not matter
const normOrder = (s) => norm(String(s).replace(/,/g, ''));
const orderOk = (q, text) => [q.words.join(' '), ...(q.alt || [])].some((a) => normOrder(a) === normOrder(text));
const sentence = (q) => cap(q.words.join(' ')).replace(/,$/, '') + (q.end || '.');
// word tiles must not give away the first word with a capital letter
const tileText = (w) => (/^(I$|I |I'|CCTV|Ms|Mr|English)/.test(w) ? w : w.charAt(0).toLowerCase() + w.slice(1));

/**
 * One bank question. o: { training } Training Room, { cuff } the handcuff moment,
 * { review } practice list (no time penalty, no combo).
 */
function renderChallenge(box, q, done, o = {}) {
  const t = TOPICS[q.topic];
  const typeLab = { mcq: 'Choose the best answer', error: 'Find the mistake', order: 'Put the words in order', fill: 'Fill in the blank' }[q.type];
  const typeId = { mcq: 'Pilih jawaban yang paling tepat', error: 'Temukan bagian yang salah', order: 'Susun kata menjadi kalimat', fill: 'Isi bagian yang kosong' }[q.type];
  const cost = o.cuff ? `<span class="tag r">${ART.ic('clock')} beat the clock</span>` : o.training || o.review ? '' : '<span class="tag r">-10s if wrong</span>';
  box.innerHTML = `<div class="challenge"><div class="ch-head"><span class="tag">${typeLab}</span><span class="tag t">${t ? t.name : ''}</span>${cost}<button class="tag link" data-help aria-expanded="false">${ART.ic('book')} lesson</button></div>${tr(typeId)}${q.ctx ? `<p class="ch-ctx">${q.ctx.replace(/\n/g, '<br>')}</p>` : ''}<div class="ch-main"></div><div class="ch-help"></div><div class="ch-fb" aria-live="polite"></div></div>`;
  const main = box.querySelector('.ch-main'), fb = box.querySelector('.ch-fb');
  const help = box.querySelector('[data-help]');
  help.onclick = () => {
    const L = t.lesson, h = box.querySelector('.ch-help');
    if (h.innerHTML) { h.innerHTML = ''; help.setAttribute('aria-expanded', 'false'); return; }
    help.setAttribute('aria-expanded', 'true');
    h.innerHTML = `<div class="mini-lesson"><b>${t.name}</b> — ${L.summary}<div class="formula">${L.formula.map((f) => `<code>${f}</code>`).join('')}</div></div>`;
  };
  let answered = false;
  const finish = (ok, rightText) => {
    if (answered) return; answered = true;
    Save.answer(q.topic, ok);
    if (!o.review) { const key = Review.bankKey(q); if (ok) Review.ok(key); else Review.miss(key, { k: 'bank' }); }
    if (G.cs && !o.training && !o.review) { const s = G.cs.topicStats[q.topic] || (G.cs.topicStats[q.topic] = { ok: 0, total: 0 }); s.total++; if (ok) s.ok++; Drama.answer(ok, o.cuff ? 'cuff' : 'grammar'); }
    else if (ok) Drama.xp(o.review ? 6 : 4, true);
    (ok ? Sound.ok : Sound.bad).call(Sound);
    const label = ok ? 'Continue ▶' : (o.training || o.review ? 'Next ▶' : o.cuff ? 'Continue ▶' : 'Try another question (-10s)');
    fb.innerHTML = `<div class="fb ${ok ? 'ok' : 'bad'}">${ok ? '✔ Correct!' : '✖ Not quite.'} ${!ok && rightText ? `Answer: <b>${rightText}</b> ` : ''}<span class="why">${q.explain}</span></div><button class="btn ${ok ? 'primary' : 'ghost'} wide-btn" data-go>${label}</button>`;
    const btn = fb.querySelector('[data-go]');
    const go = () => { UI.onEnter = null; done(ok); };
    btn.onclick = go;
    setTimeout(() => { if (btn.isConnected) { btn.focus({ preventScroll: true }); btn.scrollIntoView({ block: 'nearest' }); } }, 50);
  };
  if (q.type === 'mcq') {
    main.innerHTML = `<p class="ch-q">${q.q.replace(/_{2,}/g, '<span class="blank">_____</span>')}</p><div class="opts"></div>`;
    const wrap = main.querySelector('.opts');
    const btns = [];
    shuffle(q.options.map((x, k) => k)).forEach((k, pos) => {
      const b = el('button', 'opt', `<span class="k">${'ABCD'[pos]}</span><span>${q.options[k]}</span>`);
      btns[k] = b;
      b.onclick = () => {
        if (answered) return;
        btns.forEach((x) => (x.disabled = true));
        const ok = k === q.answer;
        b.classList.add(ok ? 'right' : 'wrong'); btns[q.answer].classList.add('right');
        finish(ok, q.options[q.answer] + '.');
      };
      wrap.appendChild(b);
    });
  } else if (q.type === 'error') {
    main.innerHTML = `<p class="ch-q err">${q.parts.map((p, k) => `<button class="err-part" data-k="${k}"><u>${p}</u><sup>${'ABCD'[k]}</sup></button>`).join(' ')}</p><div class="opts"></div>`;
    const wrap = main.querySelector('.opts');
    const inline = main.querySelectorAll('.err-part');
    const opts = [];
    q.parts.forEach((p, k) => {
      const b = el('button', 'opt small', `<span class="k">${'ABCD'[k]}</span><span>${p}</span>`);
      opts[k] = b;
      const choose = () => {
        if (answered) return;
        opts.forEach((x) => (x.disabled = true));
        inline.forEach((x) => (x.disabled = true));
        const ok = k === q.answer;
        b.classList.add(ok ? 'right' : 'wrong'); opts[q.answer].classList.add('right');
        inline[q.answer].classList.add('right');
        if (!ok) inline[k].classList.add('wrong');
        finish(ok, `${'ABCD'[q.answer]} → ${q.fix}`);
      };
      b.onclick = choose;
      inline[k].onclick = choose;
      wrap.appendChild(b);
    });
  } else if (q.type === 'order') {
    let pool = shuffle(q.words.map((w, k) => ({ w, k })));
    if (pool.every((x, k) => x.k === k) && pool.length > 1) pool = pool.reverse();
    const line = [];
    const empty = '<span class="ph">Tap the words in the correct order…</span>';
    main.innerHTML = `<div class="ord-line" aria-live="polite"></div><div class="ord-pool"></div><div class="row"><button class="btn small ghost" data-clear>Clear</button><button class="btn small primary" data-check disabled>Check</button></div>`;
    const L = main.querySelector('.ord-line'), P = main.querySelector('.ord-pool'), chk = main.querySelector('[data-check]');
    const paint = () => {
      L.innerHTML = line.length ? '' : empty;
      line.forEach((x, i) => { const w = tileText(x.w); const b = el('button', 'chip w', i === 0 ? cap(w) : w); b.onclick = () => { if (answered) return; line.splice(i, 1); pool.push(x); Sound.click(); paint(); }; L.appendChild(b); });
      if (line.length && q.end) L.appendChild(el('span', 'ord-end', q.end));
      P.innerHTML = '';
      pool.forEach((x, i) => { const b = el('button', 'chip w', tileText(x.w)); b.onclick = () => { if (answered) return; pool.splice(i, 1); line.push(x); Sound.click(); paint(); }; P.appendChild(b); });
      chk.disabled = pool.length > 0;
    };
    main.querySelector('[data-clear]').onclick = () => { if (answered) return; pool = pool.concat(line.splice(0)); paint(); };
    chk.onclick = () => {
      if (answered) return;
      const ok = orderOk(q, line.map((x) => x.w).join(' '));
      L.classList.add(ok ? 'right' : 'wrong');
      finish(ok, sentence(q));
    };
    paint();
  } else if (q.type === 'fill') {
    const input = '<input id="fill-in" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" aria-label="Your answer" placeholder="type here">';
    const has = /_{2,}/.test(q.q);
    main.innerHTML = `<p class="ch-q">${has ? q.q.replace(/_{2,}/, input) : q.q + ' ' + input}</p><div class="row"><button class="btn small primary" data-check>Check</button></div>`;
    const inp = main.querySelector('#fill-in');
    const check = () => {
      if (answered) return;
      const v = norm(inp.value);
      if (!v) { inp.focus(); return; }
      const ok = q.answer.some((a) => norm(a) === v);
      inp.classList.add(ok ? 'right' : 'wrong'); inp.disabled = true;
      finish(ok, q.answer[0]);
    };
    main.querySelector('[data-check]').onclick = check;
    UI.onEnter = check;
    setTimeout(() => { if (!IS_TOUCH && inp.isConnected) inp.focus({ preventScroll: true }); }, 80);
  }
}

/* ---------- power cut ---------- */
function powerCut() {
  if (G.powerCut || !G.cs) return;
  G.powerCut = true; G.power = false;
  Sound.powerDown(); Music.setMood('tense');
  UI.toast('⚡ <b>BLACKOUT!</b> Someone cut the power again! Fix the <b>fuse box</b> in the Security Room. <i>Listrik padam! Perbaiki kotak sekering di Ruang Keamanan.</i>', 5200, true);
}
function restorePower() {
  G.power = true; Sound.powerUp(); Music.setMood('calm');
  UI.toast('The lights are back on! <i>Lampu menyala lagi!</i>');
}
