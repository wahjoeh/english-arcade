'use strict';
/* ============================================================
   COACH: the current objective, "show the way" route hint,
   the first-time guide (Bahasa Indonesia) and confetti
   ============================================================ */

const Coach = {
  visible: false, html: '', ic: '', t: 0, showUntil: 0, path: null, target: null,
  grid: null, gridKey: '', idle: 0, lastFound: -1,

  show(on) {
    this.visible = on;
    const o = $('objective');
    if (!on) { o.classList.add('hidden'); return; }
    this.html = ''; this.t = 0;
  },
  reset() { this.path = null; this.target = null; this.showUntil = 0; this.gridKey = ''; this.idle = 0; this.lastFound = -1; this.html = ''; },

  /* ---------- what should the player do now? ---------- */
  goal() {
    const cs = G.cs;
    if (!cs || G.chase) return null;
    if (G.powerCut && !G.power) {
      const f = G.props.find((p) => p.fuse);
      return { ic: 'bolt', en: 'Blackout! Fix the <b>fuse box</b> in the Security Room', id: 'Listrik padam! Perbaiki kotak sekering di Ruang Keamanan.', targets: [{ x: (f.x + 0.5) * TILE, y: (f.y + 2) * TILE }] };
    }
    const npcs = G.npcs.filter((n) => !n.talked);
    const ev = G.evidence.filter((e) => !e.found);
    const count = `${cs.found.length}/${cs.totalClues}`;
    if (npcs.length || ev.length) {
      const seen = ev.filter((e) => !e.hidden || e.revealed);
      const hidden = ev.filter((e) => e.hidden && !e.revealed);
      const targets = npcs.concat(seen).map((o) => ({ x: o.x, y: o.y }));
      // a footprint trail starts at the broken case; invisible ink is somewhere in its room
      for (const e of hidden) {
        if (e.type === 'footprint') { const t = G.theft, tt = PROP_TYPES[t.type]; targets.push({ x: (t.x + tt.w / 2) * TILE, y: (t.y + tt.h) * TILE + 10 }); }
        else { const r = roomAtPx(e.x, e.y); if (r) targets.push({ x: r.cx, y: r.cy }); }
      }
      if (!npcs.length && !seen.length) return { ic: 'uv', en: `Clues ${count}: search with your <b>UV light</b>`, id: 'Cari petunjuk tersembunyi dengan lampu UV (F).', targets };
      const en = npcs.length ? `Clues ${count}: talk to the staff <b class="y">!</b> and check <b class="y">✨</b>` : `Clues ${count}: examine the evidence <b class="y">✨</b>`;
      return { ic: 'search', en, id: npcs.length ? 'Bicara dengan staf (!) dan periksa barang bukti.' : 'Periksa barang bukti yang tersisa.', targets };
    }
    if (G.roomNow && G.roomNow.id === 'lobby') return { ic: 'board', en: 'All clues found! Open the <b>Board</b> and accuse the thief', id: 'Semua petunjuk ditemukan! Buka papan kasus dan tuduh pencurinya.', targets: G.guests.map((g) => ({ x: g.x, y: g.y })) };
    return { ic: 'run', en: 'All clues found! Go to the <b>Grand Lobby</b>', id: 'Semua petunjuk ditemukan! Pergi ke Lobi Utama.', targets: [{ x: 31.5 * TILE, y: 24 * TILE }] };
  },

  /* ---------- route finding on a cached walkability grid ---------- */
  buildGrid() {
    const key = G.idx + ':' + G.doors.map((d) => d.state[0]).join('');
    if (key === this.gridKey && this.grid) return this.grid;
    this.gridKey = key;
    this.grid = new Uint8Array(COLS * ROWS);
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) this.grid[y * COLS + x] = walkTile(x, y) ? 1 : 0;
    return this.grid;
  },
  /** nearest reachable target: { path: [points], target } or null */
  route(targets) {
    const grid = this.buildGrid(), pl = G.player;
    const sx = Math.floor(pl.x / TILE), sy = Math.floor(pl.y / TILE);
    const want = new Map(); // tile -> target
    for (const t of targets) {
      const tx = Math.floor(t.x / TILE), ty = Math.floor(t.y / TILE);
      for (let r = 0; r <= 2; r++) {
        let any = false;
        for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
          if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
          const x = tx + dx, y = ty + dy;
          if (x >= 0 && y >= 0 && x < COLS && y < ROWS && grid[y * COLS + x]) { want.set(y * COLS + x, t); any = true; }
        }
        if (any) break;
      }
    }
    const prev = new Int32Array(COLS * ROWS).fill(-1);
    const start = sy * COLS + sx;
    prev[start] = start;
    const q = [start];
    for (let h = 0; h < q.length; h++) {
      const cur = q[h];
      if (want.has(cur)) {
        const path = [];
        for (let c = cur; c !== start; c = prev[c]) path.push({ x: (c % COLS) * TILE + 16, y: ((c / COLS) | 0) * TILE + 20 });
        path.reverse();
        return { path, target: want.get(cur) };
      }
      const cx = cur % COLS, cy = (cur / COLS) | 0;
      for (const [dx, dy] of DIR4) {
        const nx = cx + dx, ny = cy + dy, ni = ny * COLS + nx;
        if (nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS || prev[ni] !== -1 || !grid[ni]) continue;
        prev[ni] = cur; q.push(ni);
      }
    }
    return null;
  },
  /** when everything left is behind a locked door, lead to the code first */
  lockedGoal() {
    const door = G.doors.find((d) => d.state === 'locked');
    if (!door) return null;
    const ex = door.exhibit;
    const plaque = G.props.find((p) => p.type === 'plaque' && p.ex === ex);
    const read = plaque && G.cs.plaquesRead.has(ex.id);
    const atDoor = G.doors.filter((d) => d.state === 'locked' && d.exhibit === ex).map((d) => ({ x: (d.x + d.w / 2) * TILE, y: (d.y + d.h / 2) * TILE }));
    return {
      ic: 'lock',
      en: read ? 'Open the <b>locked door</b> with the code from the plaque' : `Locked door! The code is on the plaque <b>${ex.title}</b>`,
      id: read ? 'Buka pintu terkunci dengan kode dari papan informasi.' : `Pintu terkunci! Kodenya ada di papan "${ex.title}" (${ROOM[ex.room].name}).`,
      targets: read || !plaque ? atDoor : [{ x: (plaque.x + 0.5) * TILE, y: (plaque.y + 1) * TILE + 4 }],
    };
  },
  current() {
    let g = this.goal();
    if (g && G.doors.some((d) => d.state === 'locked') && !this.route(g.targets)) g = this.lockedGoal() || g;
    return g;
  },

  showWay() {
    if (G.state !== 'play' || G.chase) return;
    this.showUntil = G.t + 8;
    this.t = 0;
    this.idle = 0;
    $('btn-way').classList.remove('nudge');
    Sound.click();
    const g = this.current();
    this.path = null;
    const r = g && this.route(g.targets);
    if (r) { this.path = r.path; this.target = r.target; }
  },

  update(dt) {
    if (!this.visible || !G.cs) return;
    const o = $('objective');
    if (G.chase) { o.classList.add('hidden'); this.path = null; return; }
    // nudge the button if nothing new has been found for a while
    if (G.cs.found.length !== this.lastFound) { this.lastFound = G.cs.found.length; this.idle = 0; $('btn-way').classList.remove('nudge'); }
    else if (G.player.moving) { this.idle += dt; if (this.idle > 35) $('btn-way').classList.add('nudge'); }
    this.t -= dt;
    if (this.t > 0) return;
    const showing = G.t < this.showUntil;
    this.t = showing ? 0.3 : 0.8;
    const g = this.current();
    if (!g) { o.classList.add('hidden'); return; }
    if (showing) { const r = this.route(g.targets); this.path = r ? r.path : null; this.target = r ? r.target : null; }
    else this.path = null;
    const html = g.en + tr(g.id);
    if (html !== this.html) { this.html = html; $('ob-text').innerHTML = html; }
    if (g.ic !== this.ic) { this.ic = g.ic; $('ob-ic').innerHTML = ART.ic(g.ic); }
    o.classList.remove('hidden');
  },

  /** dotted trail on the floor, drawn after the lighting so it shows in the dark */
  render() {
    if (!this.path || G.t > this.showUntil || G.chase) return;
    worldTransform();
    ctx.globalCompositeOperation = 'lighter';
    const pl = G.player;
    let px = pl.x, py = pl.y, acc = 0;
    const phase = (G.t * 34) % 18;
    acc = 18 - phase;
    let drawn = 0;
    ctx.fillStyle = 'rgba(255, 209, 102, 0.85)';
    for (const p of this.path) {
      const dx = p.x - px, dy = p.y - py, d = Math.hypot(dx, dy);
      while (acc <= d && drawn < 70) {
        const k = acc / d;
        ctx.beginPath(); ctx.arc(px + dx * k, py + dy * k - 2, 2.6, 0, TAU); ctx.fill();
        acc += 18; drawn++;
      }
      acc -= d; px = p.x; py = p.y;
    }
    const t = this.target;
    if (t) {
      ctx.strokeStyle = 'rgba(255, 209, 102, 0.9)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(t.x, t.y + 2, 18 + Math.sin(G.t * 6) * 4, 8 + Math.sin(G.t * 6) * 2, 0, 0, TAU); ctx.stroke();
    }
    ctx.globalCompositeOperation = 'source-over';
  },

  /* ---------- first-time guide ---------- */
  guide(page = 0) {
    Save.data.seenGuide = true; Save.save();
    const art = [
      // walking
      '<rect x="66" y="8" width="88" height="124" rx="14" fill="#12151f" stroke="#c9a227" stroke-width="4"/><circle cx="102" cy="90" r="24" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="3"/><circle cx="114" cy="80" r="11" fill="#ffd166"/><path d="M118 84c10 2 24 10 22 26l-8 14h-16l-8-22c0-6 7-6 9 0l1-18c0-6 9-6 9 0" fill="#e2b28a" transform="translate(-4 -2)"/><path d="M96 44h28m0 0-9-8m9 8-9 8" stroke="#5ad18a" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
      // staff and sparkle
      '<circle cx="76" cy="62" r="20" fill="#e2b28a"/><path d="M54 62a22 22 0 0 1 44 0v-6c0-28-44-28-44 0z" fill="#3a2a22"/><path d="M50 122c0-26 12-38 26-38s26 12 26 38z" fill="#8150c4"/><circle cx="69" cy="62" r="2.500" fill="#221a16"/><circle cx="83" cy="62" r="2.500" fill="#221a16"/><circle cx="76" cy="20" r="13" fill="#ffd34a"/><path d="M76 13v9M76 27v.1" stroke="#2a1a00" stroke-width="4" stroke-linecap="round"/><path d="m154 46 7 22 22 7-22 7-7 22-7-22-22-7 22-7z" fill="#ffe28a"/><path d="m190 30 3 9 9 3-9 3-3 9-3-9-9-3 9-3z" fill="#fff6c8"/>',
      // board
      '<rect x="30" y="14" width="160" height="112" rx="8" fill="#2a2016" stroke="#5a3a1a" stroke-width="7"/><g fill="#f3ecd9"><rect x="44" y="30" width="38" height="62" rx="3"/><rect x="91" y="30" width="38" height="62" rx="3"/><rect x="138" y="30" width="38" height="62" rx="3"/></g><g><circle cx="63" cy="50" r="9" fill="#d29a6c"/><path d="M50 84c0-30 26-30 26 0z" fill="#2f66d0"/><circle cx="110" cy="50" r="9" fill="#eabf98"/><path d="M97 84c0-30 26-30 26 0z" fill="#d23a3f"/><circle cx="157" cy="50" r="9" fill="#b07a4f"/><path d="M144 84c0-30 26-30 26 0z" fill="#2e9a55"/></g><path d="m46 34 34 54M80 34 46 88M140 34l34 54M174 34l-34 54" stroke="#c22a2a" stroke-width="5" stroke-linecap="round"/><path d="m96 106 9 9 18-18" stroke="#5ad18a" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
      // stars
      '<g fill="#ffd166"><path d="m52 40 9 19 21 3-15 15 4 21-19-10-19 10 4-21-15-15 21-3z"/><path d="m110 18 11 23 25 3-18 17 5 25-23-12-23 12 5-25-18-17 25-3z"/><path d="m168 40 9 19 21 3-15 15 4 21-19-10-19 10 4-21-15-15 21-3z"/></g><rect x="62" y="112" width="96" height="20" rx="10" fill="#b02a40"/><text x="110" y="127" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="900" font-size="14" fill="#fff">GOTCHA!</text>',
    ];
    const pages = [
      ['Berjalan', IS_TOUCH ? 'Geser jari di mana saja untuk berjalan.' : 'Berjalan dengan <b>WASD</b> atau tombol panah.', 'Waktu hanya berkurang saat kamu berjalan, jadi membaca tidak dikejar waktu.'],
      ['Cari petunjuk', `Dekati staf bertanda <b class="y">!</b> lalu ${IS_TOUCH ? 'tekan tombol <b>E</b>' : 'tekan <b>E</b>'}. Jawab soalnya, lalu pahami arti kalimat petunjuknya.`, 'Periksa juga barang bukti yang berkilau ✨. Tersesat? Tekan <b>Show way</b>.'],
      ['Coret tersangka', 'Buka <b>Board</b> dan bandingkan tiap tamu dengan petunjukmu: tinggi, rambut, kacamata, topi, mantel, tas.', 'Coret yang tidak cocok. Tombol <b>Terjemahkan</b> bisa dipakai kapan saja.'],
      ['Tuduh dan buktikan', 'Tuduh pencurinya, bantah alasannya dengan petunjuk, kejar, lalu tulis laporan.', '3 bintang: pencuri benar, maksimal 2 kesalahan, dan laporan minimal 75% benar.'],
    ];
    const [title, a, b] = pages[page];
    const last = page === pages.length - 1;
    UI.modal(`<div class="guide"><h2>${title}</h2><svg viewBox="0 0 220 140" aria-hidden="true" class="guide-art">${art[page]}</svg><p>${a}</p><p class="muted">${b}</p><div class="dots" aria-label="Halaman ${page + 1} dari ${pages.length}">${pages.map((x, i) => `<i class="${i === page ? 'on' : ''}"></i>`).join('')}</div><div class="row">${page ? '<button class="btn ghost" id="gd-back">◀ Kembali</button>' : '<button class="btn ghost" id="gd-skip">Lewati</button>'}<button class="btn primary" id="gd-next">${last ? 'Mengerti! ▶' : 'Lanjut ▶'}</button></div><button class="link" id="gd-rules">Aturan lengkap (English)</button></div>`, { cls: 'narrow' });
    const go = () => { UI.closeModal(!last); if (!last) this.guide(page + 1); };
    $('gd-next').onclick = go;
    UI.modalPrimary = go;
    if (page) $('gd-back').onclick = () => { UI.closeModal(true); this.guide(page - 1); };
    else $('gd-skip').onclick = () => UI.closeModal();
    $('gd-rules').onclick = () => { UI.closeModal(true); this.rules(); };
  },
  rules() {
    UI.modal(`<h2>${ART.ic('help')} How to play</h2><ol class="howto">
      <li><b>Walk</b> with <kbd>WASD</kbd> / arrow keys. On a phone, drag your finger on the screen.<span class="tr">Berjalan dengan WASD / panah. Di HP, geser jari di layar.</span></li>
      <li><b>Talk</b> to the museum staff (<b>!</b>) with <kbd>E</kbd>. Answer their English challenge, then they tell you <b>one clue</b> about the thief.<span class="tr">Bicara dengan staf museum. Jawab tantangan bahasa Inggrisnya, lalu mereka memberi satu petunjuk.</span></li>
      <li><b>Decode</b> every clue: what does the sentence really mean? Grammar matters! "If the thief had worn a hat, I wouldn't have seen the hair" means the thief wore <b>no</b> hat.<span class="tr">Pahami arti setiap petunjuk. Tata bahasa itu penting!</span></li>
      <li><b>Examine evidence</b> (✨): messages, CCTV, lab reports, phones. Read or listen, then answer.<span class="tr">Periksa barang bukti: baca atau dengarkan, lalu jawab.</span></li>
      <li><b>Read the plaques</b> in the exhibition halls: answer correctly for extra time, and find the numbers that open locked doors.<span class="tr">Baca papan informasi pameran: jawab dengan benar untuk tambahan waktu, dan temukan angka pembuka pintu.</span></li>
      <li>Go to the <b>Grand Lobby</b>, inspect the guests and open the <b>Case Board</b> (<kbd>B</kbd>). Accuse the thief and write the case report.<span class="tr">Ke Lobi Utama, periksa para tamu, buka Papan Kasus. Tuduh pencurinya dan tulis laporan kasus.</span></li>
      <li><b>The confrontation:</b> the suspect will make excuses. Present the clue that proves they are lying! If they are innocent, withdraw your accusation. Then <b>chase</b> the thief, run into them and answer one quick question to put the handcuffs on.<span class="tr">Konfrontasi: tersangka akan membela diri. Tunjukkan petunjuk yang membuktikan dia bohong! Jika dia tidak bersalah, cabut tuduhanmu. Lalu kejar pencurinya, tabrak, dan jawab satu soal cepat untuk memborgolnya.</span></li>
      <li>Correct answers in a row build a <b>combo</b> (extra time and XP). Earn XP to rise in rank and collect badges. And look for <b>Mochi</b>, the museum cat, hiding in the dark!<span class="tr">Jawaban benar berturut-turut membuat combo (tambahan waktu dan XP). Kumpulkan XP untuk naik pangkat dan lencana. Cari juga Mochi, kucing museum yang bersembunyi dalam gelap!</span></li>
      <li>Questions you miss go to <b>Practise mistakes</b> until you master them.<span class="tr">Soal yang salah masuk ke "Practise mistakes" sampai kamu menguasainya.</span></li>
      <li>The clock only runs while you walk. Wrong answers cost time. Press <kbd>T</kbd> any time for the Indonesian translation, and <kbd>G</kbd> to see the way.<span class="tr">Waktu hanya berjalan saat kamu berjalan. Jawaban salah mengurangi waktu. Tekan T untuk terjemahan, G untuk melihat jalan.</span></li>
    </ol>`, { cls: 'narrow' });
  },

  /* ---------- a short burst for a solved case ---------- */
  confetti() {
    if (REDUCED) return;
    const cv = $('confetti');
    cv.width = window.innerWidth; cv.height = window.innerHeight;
    cv.classList.remove('hidden');
    const c = cv.getContext('2d');
    const cols = ['#ffd166', '#5ad18a', '#5ab0ff', '#ff7a7a', '#f3ecd9'];
    const P = [];
    for (let i = 0; i < 90; i++) P.push({ x: Math.random() * cv.width, y: -20 - Math.random() * cv.height * 0.5, vx: (Math.random() - 0.5) * 90, vy: 120 + Math.random() * 160, a: Math.random() * TAU, va: (Math.random() - 0.5) * 9, col: pick(cols) });
    let t0 = performance.now(), last = t0;
    const step = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      c.clearRect(0, 0, cv.width, cv.height);
      for (const p of P) {
        p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.va * dt;
        c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.fillStyle = p.col; c.fillRect(-4, -2.5, 8, 5); c.restore();
      }
      if (now - t0 < 2600) requestAnimationFrame(step);
      else cv.classList.add('hidden');
    };
    requestAnimationFrame(step);
  },
};
$('btn-way').onclick = () => Coach.showWay();
