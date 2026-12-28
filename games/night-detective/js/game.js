'use strict';
/* ============================================================
   GAME: state, case setup, input, movement, lighting, rendering
   ============================================================ */

const canvas = $('game');
const ctx = canvas.getContext('2d');
let VW = 960, VH = 576, DPR = 1, ZOOM = 1;
const cam = { x: 0, y: 0, tx: 0, ty: 0 };
let MAP_SCALE = 1;
let staticCv = null;

const G = {
  state: 'title',        // title | brief | play | ui | over
  lv: null, idx: -1, cs: null,
  player: null, npcs: [], guests: [], props: [], doors: [], evidence: [], lights: [], ink: [], prints: [],
  time: 0, power: true, uv: false, flash: 0, t: 0, roomNow: null,
  keys: {}, joy: null, attract: true,
};

/* ---------- resize ---------- */
function resize() {
  DPR = Math.min(IS_TOUCH ? 1.5 : 2, window.devicePixelRatio || 1);
  VW = window.innerWidth; VH = window.innerHeight;
  canvas.width = Math.round(VW * DPR); canvas.height = Math.round(VH * DPR);
  canvas.style.width = VW + 'px'; canvas.style.height = VH + 'px';
  ZOOM = clamp(Math.min(VW / (24 * TILE), VH / (15 * TILE)), 0.7, 2.2);
  // phones: close enough to read what each suspect is wearing
  if (IS_TOUCH) ZOOM = clamp(Math.max(ZOOM * 1.1, Math.min(1.1, Math.min(VW, VH) / (12.5 * TILE))), 0.75, 2.2);
  initLightCanvas();
}
window.addEventListener('resize', resize);

/* ---------- collision ---------- */
let SOLIDS = [];   // pixel rects of props
function rebuildSolids() {
  SOLIDS = [];
  for (const p of G.props) {
    const t = PROP_TYPES[p.type];
    if (!t.solid) continue;
    const [dx, dy, dw, dh] = t.solid;
    SOLIDS.push({ x: p.x * TILE + dx, y: p.y * TILE + dy, w: dw, h: dh });
  }
}
function doorSolid(tx, ty) {
  for (const d of G.doors) if (d.state !== 'open' && tx >= d.x && tx < d.x + d.w && ty >= d.y && ty < d.y + d.h) return true;
  return false;
}
function solidTile(tx, ty) { return tileAt(tx, ty) === '#' || doorSolid(tx, ty); }
function blocked(x, y, r = 9, ignore) {
  const pts = [[x - r, y - 5], [x + r, y - 5], [x - r, y + 4], [x + r, y + 4]];
  for (const [px, py] of pts) if (solidTile(Math.floor(px / TILE), Math.floor(py / TILE))) return true;
  for (const s of SOLIDS) if (x + r > s.x && x - r < s.x + s.w && y + 4 > s.y && y - 5 < s.y + s.h) return true;
  for (const n of G.npcs.concat(G.guests)) { if (n === ignore) continue; if (Math.abs(n.x - x) < 16 && Math.abs(n.y - y) < 10) return true; }
  if (ignore !== G.player && G.player && Math.abs(G.player.x - x) < 16 && Math.abs(G.player.y - y) < 10) return true;
  return false;
}
function tileFree(tx, ty, margin = 6) {
  if (solidTile(tx, ty)) return false;
  const x = tx * TILE + 16, y = tx >= 0 ? ty * TILE + 20 : 0;
  for (const s of SOLIDS) if (x + 14 + margin > s.x && x - 14 - margin < s.x + s.w && y + 10 + margin > s.y && y - 16 - margin < s.y + s.h) return false;
  for (const d of DOOR_DEFS) if (tx >= d.x - 1 && tx < d.x + d.w + 1 && ty >= d.y - 1 && ty < d.y + d.h + 1) return false;
  return true;
}
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

/* ---------- world setup ---------- */
function setupWorld(zone) {
  buildMap();
  G.props = museumProps();
  G.doors = DOOR_DEFS.map((d) => Object.assign({}, d, { state: zone >= d.zone ? 'open' : 'closed' }));
  rebuildSolids();
}
function bakeWorld() {
  MAP_SCALE = Math.min(2, Math.sqrt((IS_TOUCH ? 5e6 : 9e6) / (W * H)));
  staticCv = renderStatic(MAP_SCALE, G.props, G.doors);
  for (const p of G.props) p.spr = propSprite(p, MAP_SCALE);
  G.lights = museumLights(G.props);
  resetMinimap();
}

function zoneRooms(zone, exclude = []) { return ROOM_DEFS.filter((r) => r.zone <= zone && !exclude.includes(r.id)); }
function freeSpot(room, used, minDist = 70) {
  for (let k = 0; k < 400; k++) {
    const tx = room.x0 + 1 + rand(room.x1 - room.x0 - 1), ty = room.y0 + 1 + rand(room.y1 - room.y0 - 1);
    if (!tileFree(tx, ty)) continue;
    const x = tx * TILE + 16, y = ty * TILE + 24;
    if (used.some((u) => Math.hypot(u.x - x, u.y - y) < minDist)) continue;
    used.push({ x, y });
    return { x, y };
  }
  const x = room.cx, y = room.cy; used.push({ x, y }); return { x, y };
}

/* ---------- case setup ---------- */
function startCase(i) {
  const lv = CASES[i];
  const zone = GRADES.find((g) => g.grade === lv.grade).zone;
  G.lv = lv; G.idx = i; G.attract = false;
  setupWorld(zone);
  // theft spot
  let theft = G.props.find((p) => p.item === lv.item);
  theft.broken = true; theft.theft = true;
  G.theft = theft;
  const gen = generateSuspects(lv);
  const people = [gen.culprit, ...gen.decoys];
  nameGuests(people);
  const cs = G.cs = {
    lv, culprit: gen.culprit, guests: shuffle(people), lie: gen.lie, found: [], mistakes: 0, crossed: new Set(), topicStats: {},
    detective: Save.data.name || 'Rookie', usedQ: new Set(), plaquesRead: new Set(), bonus: 0,
  };
  // locked doors with exhibit codes
  const usedEx = new Set();
  for (const id of lv.codes || []) {
    const d = G.doors.find((x) => x.id === id);
    d.state = 'locked';
    const fromRooms = id === 'space-vault' ? ['space', 'dino'] : id === 'lobby-space' ? (zone >= 3 ? ['egypt', 'nature', 'gallery', 'nusantara'] : ['egypt', 'nature']) : ['egypt', 'nature'];
    const ex = pick(EXHIBITS.filter((e) => fromRooms.includes(e.room) && !usedEx.has(e.id)));
    usedEx.add(ex.id);
    d.exhibit = ex; d.code = ex.code.answer;
    // the Science Hall also has a way round through the Dinosaur Hall: same lock, same code
    if (id === 'lobby-space') {
      const twin = G.doors.find((x) => x.id === 'egypt-dino');
      Object.assign(twin, { state: 'locked', exhibit: ex, code: d.code, twin: d });
      d.twin = twin;
    }
  }
  // split clues into witness clues and evidence clues
  const all = gen.clues.slice();
  const evClues = [];
  const usedTypes = [];
  const cand = shuffle(all.filter((c) => !c.lie));
  if (lv.uv) { const sh = cand.find((c) => c.attr === 'shoes' && c.type === 'is'); if (sh) { cand.splice(cand.indexOf(sh), 1); cand.unshift(sh); } }
  for (const c of cand) {
    if (evClues.length >= lv.evidence) break;
    evClues.push(c);
  }
  const witClues = all.filter((c) => !evClues.includes(c));
  if (gen.lie) witClues.push(gen.lie);
  const witnesses = shuffle(witClues);
  const staff = shuffle(STAFF.filter((s) => s.prefer.some((r) => ROOM[r].zone <= zone)));
  const used = [{ x: 31 * TILE, y: 30 * TILE }];
  // guests in lobby
  G.guests = [];
  const lobbySlots = [];
  for (let y = 18; y <= 29; y += 2) for (let x = 20; x <= 40; x += 3) if (tileFree(x, y, 2)) lobbySlots.push([x, y]);
  const slots = shuffle(lobbySlots);
  cs.guests.forEach((p, k) => {
    const [tx, ty] = slots[k % slots.length];
    const g = { kind: 'guest', p, x: tx * TILE + 16 + rand(8) - 4, y: ty * TILE + 22, dir: pick(['down', 'left', 'right']), walk: 0, moving: false, t: Math.random() * 5, chat: 0 };
    G.guests.push(g);
  });
  // witnesses
  G.npcs = [];
  const roomsAvail = zoneRooms(zone, ['lobby']);
  witnesses.forEach((c, k) => {
    const s = staff[k % staff.length];
    const w = staffPerson(s);
    const pref = s.prefer.map((r) => ROOM[r]).filter((r) => r.zone <= zone && r.id !== 'lobby');
    const room = pref.length && Math.random() < 0.8 ? pick(pref) : pick(roomsAvail);
    const pos = freeSpot(room, used, 90);
    let line = null;
    if (!c.lie && lv.grade <= 11 && Math.random() < 0.35) line = selfClue(c, w);
    if (!line) line = templateFor(c, lv.grade);
    const itemN = ITEM_NAME[lv.item];
    line = line.map((x) => typeof x === 'string' ? x.replace('{item}', cap(itemN[0])).replace('{itemId}', itemN[1]) : x);
    const npc = { kind: 'witness', s, p: w, x: pos.x, y: pos.y, home: { x: pos.x, y: pos.y }, room, dir: 'down', walk: 0, moving: false, clue: c, line, talked: false, t: Math.random() * 3, target: null };
    G.npcs.push(npc);
  });
  cs.accomplice = gen.lie ? G.npcs.find((n) => n.clue.lie) : null;
  // evidence
  G.evidence = []; G.ink = []; G.prints = [];
  for (const c of evClues) {
    const type = chooseEvidenceType(c, lv, usedTypes);
    usedTypes.push(type);
    const ev = { kind: 'evidence', type, clue: c, found: false, hidden: false };
    if (type === 'cctv') { const m = G.props.find((p) => p.cctv); ev.x = (m.x + 2.5) * TILE; ev.y = (m.y + 1) * TILE + 14; ev.attached = true; }
    else if (type === 'fiber') { ev.x = (theft.x + PROP_TYPES[theft.type].w / 2) * TILE; ev.y = (theft.y + PROP_TYPES[theft.type].h) * TILE + 10; ev.attached = true; }
    else {
      const room = pick(roomsAvail.filter((r) => r.id !== lv.room || roomsAvail.length < 3));
      const pos = freeSpot(room, used, 80);
      ev.x = pos.x; ev.y = pos.y;
      if (type === 'ink' || type === 'footprint') ev.hidden = true;
    }
    buildDocument(ev, c, lv, ITEM_NAME[lv.item][0], cs.accomplice ? cs.accomplice.s : null);
    if (type === 'footprint') makeTrail(ev);
    if (type === 'ink') G.ink.push(ev);
    G.evidence.push(ev);
  }
  cs.totalClues = G.npcs.length + G.evidence.length;
  cs.clueCount = 0;
  // plaques get exhibits
  const byRoom = {};
  EXHIBITS.forEach((e) => (byRoom[e.room] = byRoom[e.room] || []).push(e));
  for (const r in byRoom) byRoom[r] = shuffle(byRoom[r]);
  // keep code exhibits on a plaque
  for (const d of G.doors) if (d.exhibit) { const arr = byRoom[d.exhibit.room]; arr.splice(arr.indexOf(d.exhibit), 1); arr.unshift(d.exhibit); }
  for (const p of G.props) if (p.type === 'plaque') p.ex = (byRoom[p.exhibit] || []).shift() || null;
  // power cut
  G.power = true; G.powerCutAt = lv.power ? Math.ceil(cs.totalClues / 2) : 99; G.powerCut = false;
  G.uv = false;
  bakeWorld();
  // player
  G.player = { kind: 'player', p: playerPerson(), x: 31.5 * TILE, y: 30.6 * TILE, dir: 'up', walk: 0, moving: false, ang: -Math.PI / 2 };
  G.time = lv.time;
  G.t = 0;
  cam.x = G.player.x - VW / ZOOM / 2; cam.y = G.player.y - VH / ZOOM / 2;
  G.roomNow = null;
  G.keys = {}; joy.id = null; joy.x = joy.y = 0; $('joy').classList.add('hidden');
  initWeather();
  Sound.setRain(false);
  Music.setMood('calm');
  Drama.setupCase();
  Coach.reset();
}
function playerPerson() {
  const p = cosmetics({ gender: 'm', height: 'medium', hair: 'black', glasses: 'no', hat: 'fedora', coat: '#8a6a44', neck: 'tie', bag: 'none', shoes: 'loafers' });
  p.coat = '#9a7a4e'; p.fedoraColor = '#3a2e22'; p.tieColor = '#7a1f2b'; p.skin = SKINS[2]; p.style = 'short'; p.pants = '#2b2f3a';
  return p;
}

/* ---------- footprint trail (BFS from the theft spot to the hidden evidence) ---------- */
function makeTrail(ev) {
  const t = G.theft, tt = PROP_TYPES[t.type];
  const sx = Math.floor((t.x + tt.w / 2)), sy = t.y + tt.h;
  const gx = Math.floor(ev.x / TILE), gy = Math.floor(ev.y / TILE);
  const prev = new Int32Array(COLS * ROWS).fill(-1);
  const q = [sy * COLS + sx]; prev[q[0]] = q[0];
  const walk = (x, y) => !solidTile(x, y) && !SOLIDS.some((s) => x * TILE + 16 > s.x - 4 && x * TILE + 16 < s.x + s.w + 4 && y * TILE + 16 > s.y - 4 && y * TILE + 16 < s.y + s.h + 4);
  while (q.length) {
    const cur = q.shift(); const cx = cur % COLS, cy = (cur / COLS) | 0;
    if (cx === gx && cy === gy) break;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = cx + dx, ny = cy + dy, ni = ny * COLS + nx;
      if (nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS || prev[ni] !== -1) continue;
      if (!walk(nx, ny) && !(nx === gx && ny === gy)) continue;
      prev[ni] = cur; q.push(ni);
    }
  }
  let cur = gy * COLS + gx; const path = [];
  if (prev[cur] === -1) return;
  while (cur !== prev[cur]) { path.push(cur); cur = prev[cur]; }
  path.reverse();
  let side = 1;
  for (let k = 0; k < path.length; k++) {
    const c0 = path[k], c1 = path[Math.min(k + 1, path.length - 1)];
    const x0 = c0 % COLS, y0 = (c0 / COLS) | 0, x1 = c1 % COLS, y1 = (c1 / COLS) | 0;
    const ang = Math.atan2(y1 - y0, x1 - x0);
    for (let h = 0; h < 2; h++) {
      side = -side;
      const fx = (x0 + 0.5 + Math.cos(ang) * h * 0.5) * TILE + Math.cos(ang + Math.PI / 2) * 5 * side;
      const fy = (y0 + 0.5 + Math.sin(ang) * h * 0.5) * TILE + Math.sin(ang + Math.PI / 2) * 5 * side;
      G.prints.push({ x: fx, y: fy, a: ang, shoe: ev.clue.value });
    }
  }
}

/* ---------- input ---------- */
const KEYMAP = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', KeyW: 'up', KeyS: 'down', KeyA: 'left', KeyD: 'right' };
window.addEventListener('keydown', (e) => {
  Sound.init();
  if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) {
    if (e.key === 'Enter' && UI.onEnter) { e.preventDefault(); UI.onEnter(); }
    return;
  }
  const k = KEYMAP[e.code];
  if (k) { G.keys[k] = true; if (G.state === 'play') e.preventDefault(); }
  if (e.repeat) return;
  UI.key(e);
});
window.addEventListener('keyup', (e) => { const k = KEYMAP[e.code]; if (k) G.keys[k] = false; });
window.addEventListener('blur', () => { G.keys = {}; });

// touch joystick
const joy = { id: null, ox: 0, oy: 0, x: 0, y: 0 };
function setupTouch() {
  const zone = $('touch-zone'), knob = $('joy-knob'), base = $('joy');
  zone.addEventListener('touchstart', (e) => {
    Sound.init();
    const t = e.changedTouches[0];
    joy.id = t.identifier; joy.ox = t.clientX; joy.oy = t.clientY; joy.x = 0; joy.y = 0;
    base.style.left = (t.clientX - 60) + 'px'; base.style.top = (t.clientY - 60) + 'px'; base.classList.remove('hidden');
    e.preventDefault();
  }, { passive: false });
  zone.addEventListener('touchmove', (e) => {
    for (const t of e.changedTouches) if (t.identifier === joy.id) {
      let dx = t.clientX - joy.ox, dy = t.clientY - joy.oy;
      const d = Math.hypot(dx, dy), R = 52;
      if (d > R) { dx = dx / d * R; dy = dy / d * R; }
      joy.x = dx / R; joy.y = dy / R;
      knob.style.transform = `translate(${dx}px, ${dy}px)`;
    }
    e.preventDefault();
  }, { passive: false });
  const end = (e) => { for (const t of e.changedTouches) if (t.identifier === joy.id) { joy.id = null; joy.x = joy.y = 0; base.classList.add('hidden'); knob.style.transform = ''; } };
  zone.addEventListener('touchend', end); zone.addEventListener('touchcancel', end);
  // Fingers: cancelling touchstart also cancels the tap's click, which would otherwise land on
  // whatever panel the button has just opened. The mouse (touch-screen laptops) uses pointerdown.
  const press = (id, fn) => {
    $(id).addEventListener('touchstart', (e) => { e.preventDefault(); Sound.init(); fn(); }, { passive: false });
    $(id).addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') { e.preventDefault(); Sound.init(); fn(); } });
  };
  press('touch-a', () => UI.action());
  press('touch-uv', () => toggleUV());
}

function toggleUV(force) {
  if (!G.lv || !G.lv.uv || G.state !== 'play') return;
  G.uv = force != null ? force : !G.uv;
  Sound.uv(G.uv);
  UI.hud();
}

/* ---------- interaction ---------- */
function interactables() {
  const L = [];
  for (const n of G.npcs) L.push(n);
  for (const g of G.guests) L.push(g);
  for (const e of G.evidence) if (!e.found && (!e.hidden || e.revealed)) L.push(e);
  if (G.cat && !G.cat.found) L.push({ kind: 'cat', x: G.cat.x, y: G.cat.y });
  for (const p of G.props) {
    const t = PROP_TYPES[p.type];
    if (p.type === 'plaque' && p.ex) L.push({ kind: 'plaque', prop: p, x: (p.x + 0.5) * TILE, y: (p.y + 1) * TILE + 4 });
    if (p.fuse && G.powerCut && !G.power) L.push({ kind: 'fuse', prop: p, x: (p.x + 0.5) * TILE - 18, y: (p.y + 1) * TILE + 2 });
    if (p.theft && !G.evidence.some((e) => e.type === 'fiber' && !e.found)) L.push({ kind: 'theft', prop: p, x: (p.x + t.w / 2) * TILE, y: (p.y + t.h) * TILE + 10 });
  }
  for (const d of G.doors) {
    if (d.state === 'locked' || d.state === 'closed') {
      const cx = (d.x + d.w / 2) * TILE, cy = (d.y + d.h / 2) * TILE;
      if (d.h === 1) { L.push({ kind: 'door', door: d, x: cx, y: cy + 26 }); L.push({ kind: 'door', door: d, x: cx, y: cy - 14 }); }
      else { L.push({ kind: 'door', door: d, x: cx - 26, y: cy + 8 }); L.push({ kind: 'door', door: d, x: cx + 26, y: cy + 8 }); }
    }
  }
  return L;
}
function nearestInteract() {
  if (G.chase) return null;
  const pl = G.player; let best = null, bd = 44;
  for (const it of interactables()) {
    const d = Math.hypot(it.x - pl.x, (it.y - pl.y) * 1.2);
    if (d < bd) { bd = d; best = it; }
  }
  return best;
}

/* ---------- update ---------- */
const DIRV = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
function update(dt) {
  G.t += dt;
  updateWeather(dt);
  if (G.flash > 0) G.flash = Math.max(0, G.flash - dt * 2.5);
  if (G.attract) { updateAttract(dt); return; }
  const pl = G.player;
  if (!pl) return;
  // guests idle
  for (const g of G.guests) {
    g.t -= dt;
    if (g.t < 0) { g.t = 2 + Math.random() * 5; g.dir = pick(['down', 'left', 'right', 'up', 'down']); if (Math.random() < 0.3) g.chat = 2.5; }
    if (g.chat > 0) g.chat -= dt;
  }
  // witnesses wander near home
  for (const n of G.npcs) {
    if (G.state !== 'play' || dist(n, pl) < 70) { n.moving = false; if (dist(n, pl) < 90) faceTo(n, pl); continue; }
    n.t -= dt;
    if (!n.target && n.t < 0) {
      n.t = 2 + Math.random() * 4;
      const a = Math.random() * TAU, r = 20 + Math.random() * 50;
      n.target = { x: n.home.x + Math.cos(a) * r, y: n.home.y + Math.sin(a) * r * 0.7 };
    }
    if (n.target) {
      const dx = n.target.x - n.x, dy = n.target.y - n.y, d = Math.hypot(dx, dy);
      if (d < 3) { n.target = null; n.moving = false; }
      else {
        const sp = 34 * dt, nx = n.x + dx / d * sp, ny = n.y + dy / d * sp;
        if (!blocked(nx, ny, 9, n) && roomAtPx(nx, ny) === n.room) { n.x = nx; n.y = ny; n.moving = true; n.walk += dt * 9; n.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'); }
        else { n.target = null; n.moving = false; }
      }
    }
  }
  if (G.state === 'cine') { pl.moving = false; Drama.updateCine(dt); return; }
  if (G.state !== 'play') {
    pl.moving = false;
    if (G.state === 'ui' && UI.dlg && UI.dlg.npc && UI.dlg.npc.x != null) {
      // cinematic framing: speaker and detective sit above the dialogue box
      const n = UI.dlg.npc;
      updateCamera(dt, false, (pl.x + n.x) / 2, (pl.y + n.y) / 2 + VH / ZOOM * 0.2);
    }
    return;
  }
  // player movement
  let mx = 0, my = 0;
  if (G.keys.left) mx -= 1; if (G.keys.right) mx += 1; if (G.keys.up) my -= 1; if (G.keys.down) my += 1;
  if (joy.id != null) { mx = joy.x; my = joy.y; if (Math.hypot(mx, my) < 0.2) mx = my = 0; }
  const len = Math.hypot(mx, my);
  pl.moving = len > 0;
  if (len > 0) {
    const k = Math.min(1, len);
    mx /= len; my /= len;
    const sp = (G.chase ? Drama.chaseSpeed() : 128) * k * dt;
    if (!blocked(pl.x + mx * sp, pl.y, 9, pl)) pl.x += mx * sp;
    else if (!blocked(pl.x + mx * sp, pl.y - 6, 9, pl) && my === 0) pl.y -= 1;
    if (!blocked(pl.x, pl.y + my * sp, 9, pl)) pl.y += my * sp;
    pl.dir = Math.abs(mx) > Math.abs(my) ? (mx > 0 ? 'right' : 'left') : (my > 0 ? 'down' : 'up');
    const before = Math.floor(pl.walk / Math.PI);
    pl.walk += dt * 11 * k;
    if (Math.floor(pl.walk / Math.PI) !== before) Sound.step(Math.floor(pl.walk / Math.PI) % 2);
    // the clock only runs while walking (and stops during the chase)
    if (!G.chase) {
      G.time -= dt;
      if (G.time <= 0) { G.time = 0; UI.timeUp(); }
    }
  }
  // flashlight angle
  const [fx, fy] = DIRV[pl.dir];
  const want = Math.atan2(len > 0 ? my : fy, len > 0 ? mx : fx);
  pl.ang = pl.ang == null ? want : angleLerp(pl.ang, want, Math.min(1, dt * 10));
  // room change
  const r = roomAtPx(pl.x, pl.y);
  if (r && r !== G.roomNow) { G.roomNow = r; UI.roomLabel(r); Sound.setRain(!!r.outside); }
  // reveal UV things
  if (G.uv) {
    for (const e of G.evidence) if (e.hidden && !e.revealed && inCone(e.x, e.y, 210)) { e.revealed = true; UI.toast(e.type === 'ink' ? '✨ Invisible ink! Read the message.' : '\u{1F463} Footprints! Follow them to the end.'); Sound.clue(); }
  }
  updateMinimap(dt);
  Drama.update(dt);
  if (G.state !== 'play') return;
  Coach.update(dt);
  // lightning
  if (Math.random() < dt * 0.04) { G.flash = REDUCED ? 0 : 1; setTimeout(() => Sound.thunder(G.roomNow && G.roomNow.outside), 300 + Math.random() * 900); }
  UI.prompt(nearestInteract());
  updateCamera(dt);
}
function faceTo(n, t) { const dx = t.x - n.x, dy = t.y - n.y; n.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'); }
function angleLerp(a, b, k) { let d = b - a; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; return a + d * k; }
function inCone(x, y, R) {
  const pl = G.player, dx = x - pl.x, dy = y - (pl.y - 18), d = Math.hypot(dx, dy);
  if (d > R) return false;
  let da = Math.atan2(dy, dx) - pl.ang; while (da > Math.PI) da -= TAU; while (da < -Math.PI) da += TAU;
  return Math.abs(da) < 0.5 || d < 40;
}
function updateCamera(dt, snap, fx, fy) {
  const vw = VW / ZOOM, vh = VH / ZOOM, pl = G.player;
  let tx = (fx != null ? fx : pl.x) - vw / 2, ty = (fy != null ? fy : pl.y - 20) - vh / 2;
  tx = vw >= W ? (W - vw) / 2 : clamp(tx, 0, W - vw);
  ty = vh >= H ? (H - vh) / 2 : clamp(ty, 0, H - vh);
  const k = snap ? 1 : Math.min(1, dt * 6);
  cam.x += (tx - cam.x) * k; cam.y += (ty - cam.y) * k;
}

/* ---------- attract mode (title background) ---------- */
const ATTRACT_PATH = [[31, 26], [10, 24], [8, 38], [22, 40], [50, 24], [65, 30], [52, 40], [32, 8], [12, 8], [50, 8]];
let attractK = 0;
function setupAttract() {
  G.attract = true; G.lv = null; G.cs = null; G.chase = null; G.cine = null;
  setupWorld(3);
  G.npcs = []; G.evidence = []; G.prints = []; G.ink = [];
  G.guests = [];
  const people = []; for (let i = 0; i < 10; i++) people.push(randomPerson());
  nameGuests(people);
  people.forEach((p, k) => G.guests.push({ kind: 'guest', p, x: (21 + (k % 5) * 4) * TILE, y: (19 + Math.floor(k / 5) * 7) * TILE, dir: pick(['down', 'left', 'right']), walk: 0, t: 0, chat: 0 }));
  bakeWorld();
  G.power = true; G.uv = false;
  G.player = { kind: 'player', p: playerPerson(), x: 31 * TILE, y: 26 * TILE, dir: 'down', walk: 0, moving: true, ang: 0 };
  initWeather();
}
function updateAttract(dt) {
  const pl = G.player;
  const [gx, gy] = ATTRACT_PATH[attractK % ATTRACT_PATH.length];
  const tx = gx * TILE, ty = gy * TILE;
  const dx = tx - pl.x, dy = ty - pl.y, d = Math.hypot(dx, dy);
  if (d < 10) attractK++;
  else { pl.x += dx / d * 70 * dt; pl.y += dy / d * 70 * dt; }
  pl.ang = angleLerp(pl.ang || 0, Math.atan2(dy, dx) + Math.sin(G.t * 0.8) * 0.5, dt * 2);
  pl.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
  pl.walk += dt * 8;
  for (const g of G.guests) { g.t -= dt; if (g.t < 0) { g.t = 2 + Math.random() * 4; g.dir = pick(['down', 'left', 'right', 'up']); } }
  const vw = VW / ZOOM, vh = VH / ZOOM;
  cam.x += (clamp(pl.x - vw / 2, 0, W - vw) - cam.x) * Math.min(1, dt * 1.5);
  cam.y += (clamp(pl.y - vh / 2, 0, H - vh) - cam.y) * Math.min(1, dt * 1.5);
}

/* ---------- weather ---------- */
let RAIN = [];
function initWeather() {
  RAIN = [];
  const g = ROOM.garden;
  for (let i = 0; i < 260; i++) RAIN.push({ x: g.x0 * TILE + Math.random() * (g.x1 - g.x0 + 1) * TILE, y: Math.random() * H, v: 500 + Math.random() * 300, s: 0 });
}
function updateWeather(dt) {
  const g = ROOM.garden;
  for (const r of RAIN) {
    r.y += r.v * dt; r.x -= r.v * 0.15 * dt;
    if (r.y > (g.y1 + 1) * TILE || r.x < g.x0 * TILE) { r.y = g.y0 * TILE - Math.random() * 200; r.x = g.x0 * TILE + Math.random() * (g.x1 - g.x0 + 2) * TILE; r.s = 0; }
    if (Math.random() < dt * 1.5) r.s = 0.25;
    if (r.s > 0) r.s -= dt;
  }
}

/* ============================================================
   LIGHTING
   ============================================================ */
let lc, lctx, uvc, uvctx;
const LRES = 0.5;
const glowCache = new Map();
function glowSprite(key, stops) {
  let s = glowCache.get(key);
  if (!s) {
    s = makeCanvas(128, 128);
    const c = s.getContext('2d'), g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (const [at, col] of stops) g.addColorStop(at, col);
    c.fillStyle = g; c.fillRect(0, 0, 128, 128);
    glowCache.set(key, s);
  }
  return s;
}
function initLightCanvas() {
  lc = makeCanvas(VW * LRES, VH * LRES); lctx = lc.getContext('2d');
  uvc = makeCanvas(VW, VH); uvctx = uvc.getContext('2d');
}
function castCone(x, y, R, a0, a1, rays) {
  const pts = [];
  for (let i = 0; i <= rays; i++) {
    const a = a0 + (a1 - a0) * i / rays, cx = Math.cos(a), cy = Math.sin(a);
    let d = 0;
    while (d < R) {
      d += 6;
      const px = x + cx * d, py = y + cy * d;
      const tx = Math.floor(px / TILE), ty = Math.floor(py / TILE);
      if (tileAt(tx, ty) === '#' || doorSolid(tx, ty)) {
        // let light touch the wall face a bit
        d += tileAt(tx, ty) === '#' && tileAt(tx, ty + 1) !== '#' && cy < 0 ? 18 : 2;
        break;
      }
    }
    pts.push([x + cx * Math.min(d, R), y + cy * Math.min(d, R)]);
  }
  return pts;
}
function renderLighting() {
  const c = lctx, k = ZOOM * LRES;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalCompositeOperation = 'source-over';
  c.clearRect(0, 0, lc.width, lc.height);
  const maxDark = G.power ? 0.9 : 0.95;
  c.fillStyle = `rgba(3,5,14,${maxDark})`;
  c.fillRect(0, 0, lc.width, lc.height);
  c.setTransform(k, 0, 0, k, -cam.x * k, -cam.y * k);
  c.globalCompositeOperation = 'destination-out';
  // room ambience
  for (const r of ROOM_DEFS) {
    let d = G.power ? r.dark : (r.outside ? 0.86 : 0.94);
    if (r.outside) d -= G.flash * 0.6;
    const cut = clamp(1 - d / maxDark, 0, 1);
    if (cut <= 0.01) continue;
    c.fillStyle = `rgba(0,0,0,${cut})`;
    c.fillRect(r.x0 * TILE - 16, r.y0 * TILE - 30, (r.x1 - r.x0 + 1) * TILE + 32, (r.y1 - r.y0 + 1) * TILE + 46);
  }
  // lights
  const vx0 = cam.x - 250, vy0 = cam.y - 250, vx1 = cam.x + VW / ZOOM + 250, vy1 = cam.y + VH / ZOOM + 250;
  for (const L of G.lights) {
    if (L.power && !G.power) continue;
    if (L.x < vx0 || L.x > vx1 || L.y < vy0 || L.y > vy1) continue;
    let a = L.a;
    if (L.kind === 'exit') a *= 0.8 + Math.sin(G.t * 3 + L.x) * 0.1;
    c.globalAlpha = clamp(a, 0, 1);
    c.drawImage(glowSprite('cut', [[0, '#000'], [0.5, 'rgba(0,0,0,0.55)'], [1, 'rgba(0,0,0,0)']]), L.x - L.r, L.y - L.r, L.r * 2, L.r * 2);
  }
  c.globalAlpha = 1;
  // flashlight
  const pl = G.player;
  if (pl) {
    const ox = pl.x, oy = pl.y - 18, R = G.uv ? 230 : 290, half = 0.5;
    const pts = castCone(ox, oy, R, pl.ang - half, pl.ang + half, 44);
    G.cone = pts;
    const g = c.createRadialGradient(ox, oy, 10, ox, oy, R);
    g.addColorStop(0, 'rgba(0,0,0,0.95)'); g.addColorStop(0.6, 'rgba(0,0,0,0.75)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g;
    c.beginPath(); c.moveTo(ox, oy); for (const [x, y] of pts) c.lineTo(x, y); c.closePath(); c.fill();
    const g2 = c.createRadialGradient(ox, oy + 10, 0, ox, oy + 10, 70);
    g2.addColorStop(0, 'rgba(0,0,0,0.7)'); g2.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g2; c.beginPath(); c.arc(ox, oy + 10, 70, 0, TAU); c.fill();
  }
  // draw darkness
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(lc, 0, 0, canvas.width, canvas.height);
  // coloured glows (additive)
  worldTransform();
  ctx.globalCompositeOperation = 'lighter';
  for (const L of G.lights) {
    if (L.power && !G.power) continue;
    if (L.x < vx0 || L.x > vx1 || L.y < vy0 || L.y > vy1) continue;
    const r = L.r * 0.7;
    ctx.globalAlpha = L.a;
    ctx.drawImage(glowSprite(L.col, [[0, rgba(L.col, 0.16)], [1, rgba(L.col, 0)]]), L.x - r, L.y - r, r * 2, r * 2);
  }
  ctx.globalAlpha = 1;
  if (pl && G.cone) {
    const col = G.uv ? '#9a5cff' : '#fff2c8';
    const g = ctx.createRadialGradient(pl.x, pl.y - 18, 0, pl.x, pl.y - 18, 260);
    g.addColorStop(0, rgba(col, G.uv ? 0.3 : 0.12)); g.addColorStop(1, rgba(col, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(pl.x, pl.y - 18); for (const [x, y] of G.cone) ctx.lineTo(x, y); ctx.closePath(); ctx.fill();
  }
  ctx.globalCompositeOperation = 'source-over';
  // UV layer: only visible inside the cone
  if (G.uv && pl && G.cone) renderUV();
}
function renderUV() {
  const c = uvctx;
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over';
  c.clearRect(0, 0, uvc.width, uvc.height);
  c.setTransform(ZOOM, 0, 0, ZOOM, -cam.x * ZOOM, -cam.y * ZOOM);
  // footprints
  for (const f of G.prints) {
    c.save(); c.translate(f.x, f.y); c.rotate(f.a + Math.PI / 2);
    c.fillStyle = 'rgba(150,255,120,0.85)';
    if (f.shoe === 'boots') { rr(c, -3.5, -6, 7, 9, 2); c.fill(); rr(c, -3, 4, 6, 4, 1); c.fill(); }
    else if (f.shoe === 'sneakers') { c.beginPath(); c.ellipse(0, -1, 3.2, 6.5, 0, 0, TAU); c.fill(); }
    else { c.beginPath(); c.ellipse(0, -2, 2.8, 5, 0, 0, TAU); c.fill(); c.fillRect(-2, 4, 4, 3); }
    c.restore();
  }
  // fingerprints on the broken case
  if (G.theft) { const t = PROP_TYPES[G.theft.type]; c.strokeStyle = 'rgba(150,255,120,0.8)'; c.lineWidth = 0.8; for (let i = 0; i < 3; i++) { const x = (G.theft.x + t.w / 2) * TILE - 8 + i * 8, y = G.theft.y * TILE - 2 + (i % 2) * 5; for (let r = 1; r < 4; r++) { c.beginPath(); c.ellipse(x, y, r, r * 1.3, 0, 0, TAU); c.stroke(); } } }
  // invisible ink
  for (const e of G.ink) {
    c.save(); c.translate(e.x, e.y - 30); c.rotate(-0.06);
    c.font = 'bold 13px "Special Elite", monospace'; c.fillStyle = 'rgba(190,140,255,0.95)'; c.textAlign = 'center';
    c.fillText('★ READ ME ★', 0, 0);
    c.restore();
  }
  // mask with the cone
  c.globalCompositeOperation = 'destination-in';
  c.fillStyle = '#fff';
  c.beginPath(); const pl = G.player; c.moveTo(pl.x, pl.y - 18); for (const [x, y] of G.cone) c.lineTo(x, y); c.closePath(); c.fill();
  c.globalCompositeOperation = 'source-over';
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = 'lighter';
  ctx.drawImage(uvc, 0, 0, canvas.width, canvas.height);
  ctx.globalCompositeOperation = 'source-over';
}

/* ============================================================
   RENDER
   ============================================================ */
function worldTransform() { const k = DPR * ZOOM; ctx.setTransform(k, 0, 0, k, -cam.x * k, -cam.y * k); }
function screenTransform() { ctx.setTransform(DPR, 0, 0, DPR, 0, 0); }

function drawDoor(d) {
  const x = d.x * TILE, y = d.y * TILE, w = d.w * TILE, h = d.h * TILE;
  if (d.state === 'open') return;
  if (d.state === 'closed') {
    // velvet rope + sign
    ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(x, y, w, h);
    if (d.h === 1) {
      ctx.fillStyle = '#c9a227'; ctx.fillRect(x + 2, y + 2, 3, 26); ctx.fillRect(x + w - 5, y + 2, 3, 26);
      ctx.strokeStyle = '#a3172a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + 4, y + 8); ctx.quadraticCurveTo(x + w / 2, y + 20, x + w - 4, y + 8); ctx.stroke();
      ctx.fillStyle = '#f0e6d0'; ctx.fillRect(x + w / 2 - 15, y + 12, 30, 11); ctx.fillStyle = '#7a1424'; ctx.font = 'bold 7px Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('CLOSED', x + w / 2, y + 20); ctx.textAlign = 'left';
    } else {
      ctx.fillStyle = '#c9a227'; ctx.fillRect(x + 14, y + 2, 4, 6); ctx.fillRect(x + 14, y + h - 8, 4, 6);
      ctx.strokeStyle = '#a3172a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + 16, y + 6); ctx.quadraticCurveTo(x + 22, y + h / 2, x + 16, y + h - 6); ctx.stroke();
    }
    return;
  }
  // locked metal door with keypad
  const g = ctx.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, '#5a6270'); g.addColorStop(1, '#3a404c');
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(255,255,255,0.15)'; ctx.lineWidth = 1;
  if (d.h === 1) { ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h); ctx.stroke(); }
  else { ctx.beginPath(); ctx.moveTo(x, y + h / 2); ctx.lineTo(x + w, y + h / 2); ctx.stroke(); }
  for (let i = 0; i < 4; i++) { ctx.fillStyle = 'rgba(0,0,0,0.2)'; if (d.h === 1) ctx.fillRect(x + 4, y + 6 + i * 6, w - 8, 2); else ctx.fillRect(x + 6 + i * 6, y + 4, 2, h - 8); }
  const kx = d.h === 1 ? x + w - 14 : x + 8, ky = d.h === 1 ? y + 6 : y + h - 22;
  ctx.fillStyle = '#1a1d24'; ctx.fillRect(kx, ky, 10, 14);
  ctx.fillStyle = Math.sin(G.t * 5) > 0 ? '#ff3b3b' : '#7a1a1a'; ctx.fillRect(kx + 3, ky + 2, 4, 2);
  ctx.fillStyle = '#8a92a0'; for (let i = 0; i < 6; i++) ctx.fillRect(kx + 2 + (i % 2) * 4, ky + 6 + Math.floor(i / 2) * 2.5, 2, 1.5);
}

function drawEvidenceSpot(e) {
  if (e.found) return;
  if (e.hidden && !e.revealed) return;
  const t = G.t;
  if (!e.attached) {
    ctx.save(); ctx.translate(e.x, e.y);
    if (e.type === 'letter') { ctx.rotate(0.3); ctx.fillStyle = '#f2ead8'; ctx.fillRect(-7, -5, 14, 10); ctx.strokeStyle = '#b8a888'; ctx.strokeRect(-7, -5, 14, 10); ctx.beginPath(); ctx.moveTo(-7, -5); ctx.lineTo(0, 1); ctx.lineTo(7, -5); ctx.stroke(); }
    else if (e.type === 'voicemail') { ctx.rotate(-0.4); ctx.fillStyle = '#1d1d22'; rr(ctx, -4, -7, 8, 14, 2); ctx.fill(); ctx.fillStyle = Math.sin(t * 6) > 0 ? '#5ac8fa' : '#2a5a7a'; ctx.fillRect(-3, -5, 6, 9); }
    else if (e.type === 'footprint') { ctx.fillStyle = '#e8e2d0'; ctx.fillRect(-6, -4, 12, 8); ctx.fillStyle = '#5a5a5a'; ctx.fillRect(-4, -2, 8, 4); }
    else if (e.type === 'ink') { ctx.fillStyle = 'rgba(190,140,255,0.4)'; ctx.beginPath(); ctx.arc(0, 0, 8, 0, TAU); ctx.fill(); }
    ctx.restore();
  }
  // sparkle
  const s = 0.6 + Math.sin(t * 4 + e.x) * 0.4;
  ctx.save(); ctx.translate(e.x, e.y - 14 - Math.sin(t * 2) * 3); ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = `rgba(255,230,140,${0.7 * s})`;
  ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 2 : 8 * s; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.fill();
  ctx.restore();
}

function drawMarker(n) {
  // floating "!" over witnesses who have not talked yet
  if (n.kind !== 'witness') return;
  const m = bodyMetrics(n.p);
  const y = n.y + m.top - 14 + Math.sin(G.t * 3 + n.x) * 2;
  ctx.save(); ctx.translate(n.x, y);
  if (!n.talked) {
    ctx.fillStyle = '#ffd34a'; ctx.beginPath(); ctx.arc(0, 0, 7, 0, TAU); ctx.fill();
    ctx.fillStyle = '#2a1a00'; ctx.font = 'bold 11px Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('!', 0, 4);
  } else {
    ctx.fillStyle = 'rgba(90,209,138,0.9)'; ctx.beginPath(); ctx.arc(0, 0, 5, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-2.4, 0); ctx.lineTo(-0.6, 2); ctx.lineTo(2.6, -2); ctx.stroke();
  }
  ctx.restore();
}

function drawGuestTag(g, near) {
  if (G.attract) return;
  const m = bodyMetrics(g.p);
  if (g.chat > 0 && !near) {
    const y = g.y + m.top - 10;
    ctx.fillStyle = 'rgba(255,255,255,0.85)'; rr(ctx, g.x - 9, y - 8, 18, 10, 4); ctx.fill();
    ctx.fillStyle = '#333'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(g.x - 4 + i * 4, y - 3, 1.2, 0, TAU); ctx.fill(); }
  }
  if (G.cs && G.cs.crossed.has(g.p)) {
    ctx.strokeStyle = 'rgba(255,80,80,0.9)'; ctx.lineWidth = 2.5;
    const y = g.y + m.top - 8; ctx.beginPath(); ctx.moveTo(g.x - 5, y - 5); ctx.lineTo(g.x + 5, y + 5); ctx.moveTo(g.x + 5, y - 5); ctx.lineTo(g.x - 5, y + 5); ctx.stroke();
  }
}

function render() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#05060a'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  if (!staticCv) return;
  const vw = VW / ZOOM, vh = VH / ZOOM;
  // static map
  worldTransform();
  ctx.imageSmoothingEnabled = true;
  const sx = Math.max(0, cam.x), sy = Math.max(0, cam.y);
  ctx.drawImage(staticCv, sx * MAP_SCALE, sy * MAP_SCALE, Math.min(vw + 2, W - sx) * MAP_SCALE, Math.min(vh + 2, H - sy) * MAP_SCALE, sx, sy, Math.min(vw + 2, W - sx), Math.min(vh + 2, H - sy));
  for (const d of G.doors) drawDoor(d);
  // evidence on the floor (under people)
  for (const e of G.evidence) drawEvidenceSpot(e);
  Drama.renderFloor();
  // y-sorted sprites
  const list = [];
  const inView = (x, y, m = 120) => x > cam.x - m && x < cam.x + vw + m && y > cam.y - m && y < cam.y + vh + m + 80;
  for (const p of G.props) {
    const t = PROP_TYPES[p.type];
    const bx = p.x * TILE, by = (p.y + t.h) * TILE;
    if (!inView(bx + t.w * 16, by, t.w * 32 + 100)) continue;
    list.push({ y: p.type === 'panel' ? p.y * TILE + 40 : by - (p.type === 'trex' ? 30 : 4), d: () => ctx.drawImage(p.spr.cv, bx + p.spr.ox, p.y * TILE + p.spr.oy, p.spr.w, p.spr.h) });
  }
  const near = G.state === 'play' ? nearestInteract() : null;
  for (const n of G.npcs) if (inView(n.x, n.y)) list.push({ y: n.y, d: () => { drawSprite(ctx, n.x, n.y, n.p, { dir: n.dir, walk: n.walk, moving: n.moving, blink: Math.sin(G.t * 1.3 + n.x) > 0.97 }); drawMarker(n); } });
  for (const g of G.guests) if (!g.hidden && inView(g.x, g.y)) list.push({ y: g.y, d: () => { drawSprite(ctx, g.x, g.y, g.p, { dir: g.dir, walk: g.walk, moving: g.moving, blink: Math.sin(G.t * 1.1 + g.x) > 0.97 }); drawGuestTag(g, near === g); } });
  if (!G.attract) Drama.sprites(list, inView);
  if (G.player && !G.attract) { const pl = G.player; list.push({ y: pl.y, d: () => drawSprite(ctx, pl.x, pl.y, pl.p, { dir: pl.dir, walk: pl.walk, moving: pl.moving }) }); }
  list.sort((a, b) => a.y - b.y);
  for (const s of list) s.d();
  // vault lasers
  if (G.lv && G.lv.room === 'vault' || G.attract) drawLasers();
  // rain (garden)
  drawRain();
  renderLighting();
  if (!G.attract && G.cs) { Coach.render(); Drama.renderOver(); }
  // interaction highlight
  if (near) {
    worldTransform();
    ctx.strokeStyle = `rgba(255,214,102,${0.5 + Math.sin(G.t * 6) * 0.3})`; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(near.x, near.y + 1, 15, 6, 0, 0, TAU); ctx.stroke();
  }
  // lightning flash
  if (G.flash > 0) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(220,230,255,${G.flash * (G.roomNow && G.roomNow.outside ? 0.35 : 0.07)})`; ctx.fillRect(0, 0, canvas.width, canvas.height); }
  // vignette + grain
  drawPost();
  if (!G.attract) Drama.renderPost();
  if (!G.attract && G.state !== 'title') drawMinimap();
}
function drawLasers() {
  worldTransform();
  const r = ROOM.vault;
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 4; i++) {
    const on = Math.sin(G.t * 2 + i) > -0.3 && G.power;
    if (!on) continue;
    const y = (r.y0 + 2 + i * 3) * TILE + 8;
    ctx.strokeStyle = 'rgba(255,40,60,0.55)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(r.x0 * TILE, y); ctx.lineTo((r.x0 + 4) * TILE, y + 6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo((r.x1 + 1) * TILE, y + 8); ctx.lineTo((r.x1 - 3) * TILE, y + 2); ctx.stroke();
  }
  ctx.globalCompositeOperation = 'source-over';
}
function drawRain() {
  const g = ROOM.garden;
  if (cam.x + VW / ZOOM < g.x0 * TILE) return;
  worldTransform();
  ctx.strokeStyle = 'rgba(170,200,255,0.4)'; ctx.lineWidth = 1;
  ctx.beginPath();
  for (const r of RAIN) { if (r.y < g.y0 * TILE) continue; ctx.moveTo(r.x, r.y); ctx.lineTo(r.x + 2.5, r.y - 14); }
  ctx.stroke();
  ctx.fillStyle = 'rgba(190,215,255,0.5)';
  for (const r of RAIN) if (r.s > 0) { ctx.beginPath(); ctx.ellipse(r.x, r.y, 4 * (0.3 - r.s) * 6, 1.2, 0, 0, TAU); ctx.fill(); }
}
let vigCv = null;
function drawPost() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (!vigCv || vigCv.width !== canvas.width || vigCv.height !== canvas.height) {
    vigCv = makeCanvas(canvas.width, canvas.height);
    const c = vigCv.getContext('2d');
    const g = c.createRadialGradient(canvas.width / 2, canvas.height / 2, Math.min(canvas.width, canvas.height) * 0.35, canvas.width / 2, canvas.height / 2, Math.max(canvas.width, canvas.height) * 0.75);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.6)');
    c.fillStyle = g; c.fillRect(0, 0, canvas.width, canvas.height);
    const grain = makeCanvas(128, 128);
    const gc = grain.getContext('2d'), id = gc.createImageData(128, 128);
    for (let i = 0; i < id.data.length; i += 4) { const v = Math.random() * 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 14; }
    gc.putImageData(id, 0, 0);
    c.fillStyle = c.createPattern(grain, 'repeat'); c.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.drawImage(vigCv, 0, 0);
}

/* ---------- minimap ---------- */
const mm = { cv: null, ctx: null, seen: null, big: false };
function resetMinimap() {
  mm.cv = $('minimap'); mm.ctx = mm.cv.getContext('2d');
  mm.seen = new Set();
}
function updateMinimap() { if (G.roomNow) mm.seen.add(G.roomNow.id); }
function drawMinimap() {
  if (!mm.cv || mm.cv.classList.contains('hidden') || !G.lv) return;
  const zone = GRADES.find((g) => g.grade === G.lv.grade).zone;
  const rooms = zoneRooms(zone);
  let x0 = 99, y0 = 99, x1 = 0, y1 = 0;
  for (const r of rooms) { x0 = Math.min(x0, r.x0); y0 = Math.min(y0, r.y0); x1 = Math.max(x1, r.x1); y1 = Math.max(y1, r.y1); }
  const S = mm.big ? Math.min(7, (VW * 0.94) / (x1 - x0 + 3), (VH * 0.8) / (y1 - y0 + 3)) : 3.4;
  const w = Math.ceil((x1 - x0 + 3) * S), h = Math.ceil((y1 - y0 + 3) * S);
  if (mm.cv.width !== Math.round(w * DPR)) { mm.cv.width = Math.round(w * DPR); mm.cv.height = Math.round(h * DPR); mm.cv.style.width = w + 'px'; mm.cv.style.height = h + 'px'; }
  const c = mm.ctx;
  c.setTransform(DPR, 0, 0, DPR, 0, 0);
  c.clearRect(0, 0, w, h);
  c.fillStyle = 'rgba(8,10,18,0.8)'; c.fillRect(0, 0, w, h);
  const X = (tx) => (tx - x0 + 1) * S, Y = (ty) => (ty - y0 + 1) * S;
  for (const r of rooms) {
    const seen = mm.seen.has(r.id);
    c.fillStyle = seen ? (r.outside ? '#2d4a2c' : '#3a4256') : '#1c2030';
    c.fillRect(X(r.x0), Y(r.y0), (r.x1 - r.x0 + 1) * S, (r.y1 - r.y0 + 1) * S);
    if (r.id === G.lv.room) { c.strokeStyle = '#ff5a5a'; c.lineWidth = 1.5; c.strokeRect(X(r.x0) + 1, Y(r.y0) + 1, (r.x1 - r.x0 + 1) * S - 2, (r.y1 - r.y0 + 1) * S - 2); }
    if (mm.big && seen) { c.fillStyle = 'rgba(255,255,255,0.55)'; c.font = '9px Nunito, sans-serif'; c.fillText(r.name.replace(' Hall', '').replace('Heritage ', ''), X(r.x0) + 3, Y(r.y0) + 11); }
  }
  for (const d of G.doors) {
    if (d.zone > zone && d.state === 'closed') continue;
    c.fillStyle = d.state === 'locked' ? '#ff5a5a' : d.state === 'open' ? '#5a6478' : '#2a2a2a';
    c.fillRect(X(d.x), Y(d.y), d.w * S, d.h * S);
  }
  for (const n of G.npcs) if (mm.seen.has(n.room.id)) { c.fillStyle = n.talked ? '#5ad18a' : '#ffd34a'; c.beginPath(); c.arc(X(n.x / TILE), Y(n.y / TILE), S * 0.8, 0, TAU); c.fill(); }
  c.fillStyle = '#fff2a8';
  for (const e of G.evidence) {
    if (e.found || (e.hidden && !e.revealed)) continue;
    const rm = roomAtPx(e.x, e.y);
    if (rm && mm.seen.has(rm.id)) c.fillRect(X(e.x / TILE) - S * 0.6, Y(e.y / TILE) - S * 0.6, S * 1.2, S * 1.2);
  }
  c.fillStyle = 'rgba(200,200,220,0.6)';
  for (const g of G.guests) if (!g.hidden && !(G.chase && g === G.chase.g)) c.fillRect(X(g.x / TILE) - 1, Y(g.y / TILE) - 1, 2, 2);
  if (G.chase) {
    const e = G.chase.exit, g = G.chase.g;
    c.fillStyle = '#3cff8c'; c.fillRect(X(e.x / TILE) - S, Y(e.y / TILE) - S, S * 2, S * 2);
    if (!g.hidden) { c.fillStyle = '#ff3b3b'; c.beginPath(); c.arc(X(g.x / TILE), Y(g.y / TILE), S * 1.1, 0, TAU); c.fill(); }
  }
  if (G.cat && G.cat.found) { c.fillStyle = '#ffd84a'; c.fillRect(X(G.cat.x / TILE) - 1, Y(G.cat.y / TILE) - 1, 2, 2); }
  const pl = G.player;
  c.fillStyle = '#fff'; c.beginPath(); c.arc(X(pl.x / TILE), Y(pl.y / TILE), S, 0, TAU); c.fill();
  c.strokeStyle = '#ffd34a'; c.lineWidth = 1; c.beginPath(); c.arc(X(pl.x / TILE), Y(pl.y / TILE), S + 2 + Math.sin(G.t * 5), 0, TAU); c.stroke();
}

/* ---------- main loop ---------- */
let last = performance.now(), skip = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  try {
    update(dt);
    const behind = UI.modalOpen || G.state === 'brief' || G.state === 'over';
    skip = (skip + 1) % (behind ? 6 : G.state === 'title' && IS_TOUCH ? 2 : 1);
    if (!skip) render();
  } catch (e) { console.error(e); }
  requestAnimationFrame(frame);
}

function boot() {
  resize();
  setupTouch();
  setupAttract();
  UI.init();
  requestAnimationFrame(frame);
}
window.addEventListener('load', boot);
