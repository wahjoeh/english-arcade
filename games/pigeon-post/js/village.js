'use strict';
/* ============================================================
   VILLAGE: the little top-down map of Lumi Island.
   Tap/click to walk (path-finding) or use arrow keys / WASD and
   Enter to knock. On narrow screens the camera zooms in and
   follows the player ("Whole map" shows everything again).
   Everything that does not move is painted once per season on a
   hidden canvas, so a frame only draws the moving things.
   ============================================================ */
const MAP_W = 24, MAP_H = 15, TS = 32;
const TILE = { GRASS: 0, PATH: 1, WATER: 2, SAND: 3, TREE: 4, HOUSE: 5, FLOWER: 6, PLAZA: 7, FOUNTAIN: 8, PIER: 9 };
const WALKABLE = new Set([TILE.GRASS, TILE.PATH, TILE.SAND, TILE.FLOWER, TILE.PLAZA, TILE.PIER]);
const HOUSES = [
  { id: 'bo', x: 1, y: 1, w: 4, h: 3 }, { id: 'kiki', x: 6, y: 1, w: 3, h: 3 }, { id: 'post', x: 10, y: 1, w: 4, h: 3 },
  { id: 'mimi', x: 15, y: 1, w: 3, h: 3 }, { id: 'ollie', x: 19, y: 1, w: 4, h: 3 },
  { id: 'rara', x: 1, y: 6, w: 3, h: 3 }, { id: 'tomo', x: 6, y: 6, w: 3, h: 3 },
  { id: 'lili', x: 15, y: 6, w: 3, h: 3 }, { id: 'pip', x: 19, y: 6, w: 4, h: 3 },
];
HOUSES.forEach((h) => { h.door = [h.x + Math.floor(h.w / 2), h.y + h.h]; });
const houseInfo = (id) => (id === 'post' ? { name: 'Post Office', c: '#9ec5f8' } : { name: VILLAGERS[id].house, c: VILLAGERS[id].c });

const PALETTE = {
  spring: { grass: '#c9ecb4', grass2: '#bde4a5', leaf: '#f6b3cf', leaf2: '#a5dc8f', path: '#f3e3c3', sand: '#f8e8b9', water: '#a8dcf3', flower: ['#ff8fb8', '#ffe07a', '#ffffff'], particle: '#ffb7d0' },
  summer: { grass: '#b6e69a', grass2: '#a6dc88', leaf: '#6cc46a', leaf2: '#8fd67a', path: '#f5e1b7', sand: '#fbe6a8', water: '#86d1f2', flower: ['#ffcf3f', '#ff7f6e', '#ffffff'], particle: '#fff6a0' },
  autumn: { grass: '#e1d79b', grass2: '#d6cb88', leaf: '#f2a65a', leaf2: '#e07a5f', path: '#eed7b3', sand: '#f1dfb3', water: '#9cc8dc', flower: ['#e07a5f', '#f2c14e', '#a0522d'], particle: '#e8894a' },
  winter: { grass: '#eef4fa', grass2: '#e3ecf6', leaf: '#ffffff', leaf2: '#cfe0ef', path: '#d9dfea', sand: '#e9edf2', water: '#b3d3e8', flower: ['#ffffff', '#cfe0ef', '#ff9aa2'], particle: '#ffffff' },
};

function buildGrid() {
  const g = [];
  for (let y = 0; y < MAP_H; y++) { g.push([]); for (let x = 0; x < MAP_W; x++) g[y].push(TILE.GRASS); }
  const set = (x, y, t) => { if (x >= 0 && y >= 0 && x < MAP_W && y < MAP_H) g[y][x] = t; };
  for (let x = 0; x < MAP_W; x++) set(x, 0, TILE.TREE);
  for (let y = 0; y <= 10; y++) { set(0, y, TILE.TREE); set(MAP_W - 1, y, TILE.TREE); }
  for (let x = 1; x < MAP_W - 1; x++) { set(x, 4, TILE.PATH); set(x, 9, TILE.PATH); }
  for (let y = 4; y <= 9; y++) { set(5, y, TILE.PATH); set(18, y, TILE.PATH); }
  for (let x = 10; x <= 14; x++) for (let y = 5; y <= 8; y++) set(x, y, TILE.PLAZA);
  for (let x = 11; x <= 13; x++) for (let y = 6; y <= 7; y++) set(x, y, TILE.FOUNTAIN);
  set(12, 10, TILE.PATH);
  for (let x = 0; x < MAP_W; x++) { set(x, 11, TILE.SAND); for (let y = 12; y < MAP_H; y++) set(x, y, TILE.WATER); }
  for (let y = 10; y <= 13; y++) set(21, y, TILE.PIER);
  HOUSES.forEach((h) => { for (let x = h.x; x < h.x + h.w; x++) for (let y = h.y; y < h.y + h.h; y++) set(x, y, TILE.HOUSE); });
  [[5, 2], [9, 2], [14, 2], [18, 2], [4, 7], [9, 6], [2, 10], [8, 10], [16, 10], [19, 10]].forEach(([x, y]) => set(x, y, TILE.TREE));
  let r = 7; const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < 26; i++) { const x = 1 + Math.floor(rnd() * 22), y = 1 + Math.floor(rnd() * 10); if (g[y][x] === TILE.GRASS) set(x, y, TILE.FLOWER); }
  return g;
}

const Village = {
  grid: buildGrid(), canvas: null, ctx: null, raf: 0, opts: null, dpr: 1, whole: false, layers: {}, seen: true,
  player: { tx: 12, ty: 4, px: 12, py: 4, path: [], bob: 0, face: 1, byKey: false },
  cam: { x: 0, y: 0, z: 1, w: MAP_W * TS, h: MAP_H * TS },
  keys: {}, hover: null, parts: [], t0: 0, lastDoor: null, stepT: 0,
  mount(el, opts = {}) {
    this.unmount();
    this.opts = Object.assign({ season: 'spring', mode: 'hub', onDoor: null }, opts);
    const c = document.createElement('canvas');
    c.className = 'village-cv'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'Map of Lumi Island. Tap a house to walk there, or use the buttons with the villagers’ names.');
    el.appendChild(c);
    this.canvas = c; this.ctx = c.getContext('2d'); this.box = el;
    const start = opts.start || [12, 4];
    Object.assign(this.player, { tx: start[0], ty: start[1], px: start[0], py: start[1], path: [], byKey: false });
    this.lastDoor = this.doorAt(start[0], start[1]);
    this.parts = [];
    if (!calm()) for (let i = 0; i < (window.innerWidth < 640 ? 14 : 28); i++) this.parts.push({ x: Math.random() * MAP_W * TS, y: Math.random() * MAP_H * TS, s: 0.5 + Math.random(), p: Math.random() * 6 });
    this.resize(true);
    c.addEventListener('click', (e) => this.onTap(e));
    c.addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; this.hover = this.houseAtTile(...this.tileOf(e)); c.style.cursor = this.hover ? 'pointer' : 'default'; });
    c.addEventListener('pointerleave', () => { this.hover = null; });
    window.addEventListener('keydown', this._kd = (e) => this.onKey(e, true));
    window.addEventListener('keyup', this._ku = (e) => this.onKey(e, false));
    window.addEventListener('blur', this._bl = () => { this.keys = {}; });
    window.addEventListener('resize', this._rs = () => this.resize());
    this.seen = true;
    if (window.IntersectionObserver) { this._io = new IntersectionObserver((x) => { this.seen = x[x.length - 1].isIntersecting; }); this._io.observe(c); }
    this.t0 = performance.now(); this.last = this.t0;
    const loop = (t) => {
      if (!this.canvas) return;
      this.update(t);
      if (this.canvas && this.seen && !UI.modalOpen) this.draw(t);
      this.raf = requestAnimationFrame(loop);
    };
    this.draw(this.t0);
    this.raf = requestAnimationFrame(loop);
  },
  unmount() {
    if (!this.canvas) return;
    cancelAnimationFrame(this.raf);
    window.removeEventListener('keydown', this._kd); window.removeEventListener('keyup', this._ku);
    window.removeEventListener('blur', this._bl); window.removeEventListener('resize', this._rs);
    if (this._io) { this._io.disconnect(); this._io = null; }
    this.canvas.remove(); this.canvas = null; this.ctx = null; this.box = null; this.keys = {}; this.hover = null;
  },
  /* ---- camera ---- */
  canZoom() { return !!this.box && this.box.clientWidth < 640; },
  toggleZoom() { this.whole = !this.whole; this.resize(true); return this.whole; },
  resize(snap) {
    if (!this.canvas) return;
    const cw = Math.max(200, this.box.clientWidth), full = !this.canZoom() || this.whole;
    const z = full ? cw / (MAP_W * TS) : 1.08, ch = full ? cw * MAP_H / MAP_W : Math.round(Math.min(330, Math.max(200, window.innerHeight * 0.5), MAP_H * TS * z));
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = Math.round(cw * this.dpr); this.canvas.height = Math.round(ch * this.dpr);
    this.canvas.style.height = ch + 'px';
    Object.assign(this.cam, { z, w: cw / z, h: ch / z });
    if (snap) this.follow(1);
  },
  follow(k) {
    const C = this.cam, p = this.player, tx = clamp((p.px + 0.5) * TS - C.w / 2, 0, Math.max(0, MAP_W * TS - C.w)), ty = clamp((p.py + 0.2) * TS - C.h / 2, 0, Math.max(0, MAP_H * TS - C.h));
    C.x += (tx - C.x) * k; C.y += (ty - C.y) * k;
  },
  tileOf(e) {
    const r = this.canvas.getBoundingClientRect(), C = this.cam;
    return [Math.floor((C.x + (e.clientX - r.left) / r.width * C.w) / TS), Math.floor((C.y + (e.clientY - r.top) / r.height * C.h) / TS)];
  },
  houseAtTile(x, y) { return HOUSES.find((h) => x >= h.x && x < h.x + h.w && y >= h.y - 1 && y <= h.y + h.h) || null; },
  doorAt(x, y) { const h = HOUSES.find((k) => k.door[0] === x && k.door[1] === y); return h ? h.id : null; },
  walkable(x, y) { return x >= 0 && y >= 0 && x < MAP_W && y < MAP_H && WALKABLE.has(this.grid[y][x]); },
  findPath(sx, sy, gx, gy) {
    if (!this.walkable(gx, gy)) return null;
    const key = (x, y) => y * MAP_W + x, prev = new Map([[key(sx, sy), -1]]), q = [[sx, sy]];
    while (q.length) {
      const [x, y] = q.shift();
      if (x === gx && y === gy) break;
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => {
        const nx = x + dx, ny = y + dy;
        if (this.walkable(nx, ny) && !prev.has(key(nx, ny))) { prev.set(key(nx, ny), key(x, y)); q.push([nx, ny]); }
      });
    }
    if (!prev.has(key(gx, gy))) return null;
    const path = []; let k = key(gx, gy);
    while (k !== key(sx, sy)) { path.unshift([k % MAP_W, Math.floor(k / MAP_W)]); k = prev.get(k); }
    return path;
  },
  walkTo(x, y) {
    const p = this.player, path = this.findPath(p.tx, p.ty, x, y);
    if (path) { p.path = path; p.byKey = false; if (!path.length) this.arrive(true); }
  },
  walkToHouse(id) { const h = HOUSES.find((k) => k.id === id); if (h) this.walkTo(h.door[0], h.door[1]); },
  onTap(e) {
    Sound.init();
    const [x, y] = this.tileOf(e), h = this.houseAtTile(x, y);
    if (h) this.walkTo(h.door[0], h.door[1]);
    else if (this.walkable(x, y)) this.walkTo(x, y);
  },
  onKey(e, down) {
    if (!this.canvas) return;
    const tag = (e.target && e.target.tagName) || '';
    if (/INPUT|TEXTAREA|SELECT/.test(tag) || (UI.modalOpen && down)) return;
    const dir = { ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r' }[e.code];
    if (dir) {
      if (down && this.canvas.getBoundingClientRect().bottom > 0) e.preventDefault();
      this.keys[dir] = down;
      if (down && !this.player.byKey) this.player.path = [];
    }
    if (down && (e.code === 'Enter' || e.code === 'Space') && !/BUTTON/.test(tag)) {
      const d = this.doorAt(this.player.tx, this.player.ty);
      if (d && !this.player.path.length && this.opts.onDoor) { e.preventDefault(); Sound.play('door'); this.opts.onDoor(d); }
    }
  },
  arrive(force) {
    const p = this.player, d = this.doorAt(p.tx, p.ty);
    if (d && (force || d !== this.lastDoor) && this.opts.onDoor) { Sound.play('door'); this.opts.onDoor(d); }
    this.lastDoor = d;
  },
  update(t) {
    const dt = clamp((t - this.last) / 1000, 0, 0.12); this.last = t;
    const p = this.player, speed = 6.5 * dt;
    if (!p.path.length && p.px === p.tx && p.py === p.ty && !UI.modalOpen) {
      const k = this.keys, d = k.u ? [0, -1] : k.d ? [0, 1] : k.l ? [-1, 0] : k.r ? [1, 0] : null;
      if (d) { if (d[0]) p.face = d[0]; if (this.walkable(p.tx + d[0], p.ty + d[1])) { p.path = [[p.tx + d[0], p.ty + d[1]]]; p.byKey = true; } }
    }
    if (p.path.length) {
      const [nx, ny] = p.path[0];
      if (nx !== p.tx || ny !== p.ty) { if (nx !== p.tx) p.face = nx > p.tx ? 1 : -1; p.tx = nx; p.ty = ny; }
      const dx = p.tx - p.px, dy = p.ty - p.py, dist = Math.hypot(dx, dy);
      if (dist <= speed) {
        p.px = p.tx; p.py = p.ty; p.path.shift();
        this.stepT++; if (this.stepT % 2 === 0) Sound.play('step');
        if (!p.path.length && !p.byKey) this.arrive(false); else this.lastDoor = this.doorAt(p.tx, p.ty) || null;
      } else { p.px += dx / dist * speed; p.py += dy / dist * speed; }
      p.bob += dt * 14;
    }
    this.follow(calm() ? 1 : Math.min(1, dt * 7));
  },
  /* ---- the picture that never moves: ground, trees, houses ---- */
  layer(season, k) {
    const id = season + k.toFixed(3);
    if (this.layers[id]) return this.layers[id];
    const cv = document.createElement('canvas'), c = cv.getContext('2d'), P = PALETTE[season] || PALETTE.spring, g = this.grid;
    cv.width = Math.ceil(MAP_W * TS * k); cv.height = Math.ceil(MAP_H * TS * k); c.scale(k, k);
    this.layers = { [id]: cv }; // painted at screen size, so a frame is a plain 1:1 copy; only one is kept
    let r = 11; const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
    const at = (x, y) => (g[y] ? g[y][x] : undefined), hard = '#4a3f5c';
    c.fillStyle = P.grass; c.fillRect(0, 0, MAP_W * TS, MAP_H * TS);
    // meadow: soft patches and tufts
    c.fillStyle = P.grass2; for (let i = 0; i < 60; i++) { c.beginPath(); c.ellipse(rnd() * MAP_W * TS, rnd() * 11 * TS, 18 + rnd() * 34, 10 + rnd() * 16, 0, 0, 7); c.fill(); }
    c.strokeStyle = shadeHex(P.grass2, -0.14); c.lineWidth = 1.6; c.lineCap = 'round';
    for (let i = 0; i < 130; i++) { const x = rnd() * MAP_W * TS, y = rnd() * 11 * TS; c.beginPath(); c.moveTo(x - 3, y - 4); c.lineTo(x, y); c.lineTo(x + 3, y - 5); c.stroke(); }
    // beach and sea with a wavy edge
    const wave = (y0, a) => { c.beginPath(); c.moveTo(0, y0); for (let x = 0; x <= MAP_W * TS; x += 32) c.quadraticCurveTo(x + 16, y0 + ((x / 32) % 2 ? a : -a), x + 32, y0); c.lineTo(MAP_W * TS + 40, MAP_H * TS); c.lineTo(0, MAP_H * TS); c.closePath(); c.fill(); };
    c.fillStyle = shadeHex(P.sand, -0.12); wave(11 * TS - 3, 5); c.fillStyle = P.sand; wave(11 * TS, 5);
    c.fillStyle = '#fff'; wave(12 * TS - 3, 6); c.fillStyle = P.water; wave(12 * TS + 1, 6);
    c.fillStyle = shadeHex(P.water, -0.09); wave(13.4 * TS, 7);
    for (let i = 0; i < 26; i++) { c.fillStyle = i % 5 ? shadeHex(P.sand, -0.14) : '#ffb3a7'; c.beginPath(); c.arc(rnd() * MAP_W * TS, 11.25 * TS + rnd() * 18, i % 5 ? 1.4 : 2.6, 0, 7); c.fill(); }
    // roads: one rounded shape with a darker rim
    const road = (grow, col) => { c.fillStyle = col; for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) if (g[y][x] === TILE.PATH) { const L = at(x - 1, y) === TILE.PATH ? 1 : 0, U = at(x, y - 1) === TILE.PATH || at(x, y - 1) === TILE.PLAZA ? 1 : 0, D = at(x, y + 1) === TILE.PATH || at(x, y + 1) === TILE.PLAZA ? 1 : 0, R = at(x + 1, y) === TILE.PATH ? 1 : 0;
      roundRect(c, x * TS + (L ? -6 : 3) - grow, y * TS + (U ? -6 : 3) - grow, TS + (L ? 6 : -3) + (R ? 6 : -3) + grow * 2, TS + (U ? 6 : -3) + (D ? 6 : -3) + grow * 2, 7); c.fill(); } };
    road(2.5, shadeHex(P.path, -0.16)); road(0, P.path);
    c.fillStyle = shadeHex(P.path, -0.1); for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) if (g[y][x] === TILE.PATH) for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(x * TS + 5 + rnd() * 22, y * TS + 5 + rnd() * 22, 2.6, 1.7, 0, 0, 7); c.fill(); }
    // plaza + fountain basin
    c.fillStyle = shadeHex(P.path, -0.16); roundRect(c, 10 * TS - 4, 5 * TS - 4, 5 * TS + 8, 4 * TS + 8, 18); c.fill();
    c.fillStyle = shadeHex(P.path, 0.25); roundRect(c, 10 * TS, 5 * TS, 5 * TS, 4 * TS, 15); c.fill();
    c.strokeStyle = shadeHex(P.path, -0.08); c.lineWidth = 1.4; for (let i = 1; i < 8; i++) { c.beginPath(); c.moveTo(10 * TS + 4, 5 * TS + i * 16); c.lineTo(15 * TS - 4, 5 * TS + i * 16); c.stroke(); for (let j = 0; j < 7; j++) { const X = 10 * TS + 12 + j * 22 + (i % 2) * 10; if (X < 15 * TS - 4) { c.beginPath(); c.moveTo(X, 5 * TS + i * 16); c.lineTo(X, 5 * TS + i * 16 + 16); c.stroke(); } } }
    const fx = 12.5 * TS, fy = 7 * TS;
    this.shadow(c, fx, fy + 24, 46, 12);
    c.strokeStyle = hard; c.lineWidth = 2; c.fillStyle = '#cfd6e4'; c.beginPath(); c.ellipse(fx, fy + 4, 43, 27, 0, 0, 7); c.fill(); c.stroke();
    c.fillStyle = '#e8ecf4'; c.beginPath(); c.ellipse(fx, fy - 1, 43, 26, 0, 0, 7); c.fill(); c.stroke();
    c.fillStyle = P.water; c.beginPath(); c.ellipse(fx, fy, 34, 19, 0, 0, 7); c.fill(); c.stroke();
    // flowers, pier, trees, houses
    for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) if (g[y][x] === TILE.FLOWER) [[9, 12], [21, 9], [15, 22]].forEach(([a, b], i) => this.flower(c, x * TS + a, y * TS + b, P.flower[i % 3]));
    c.lineWidth = 1.6; for (let y = 10; y <= 13; y++) for (let i = 0; i < 3; i++) { c.fillStyle = i % 2 ? '#d9ac7c' : '#cc9c6b'; roundRect(c, 21 * TS + 2, y * TS + i * 10.6 + 0.8, TS - 4, 9.6, 2); c.fill(); c.stroke(); }
    c.fillStyle = '#8a6a4f'; [[21, 12], [22, 12], [21, 13.8], [22, 13.8]].forEach(([x, y]) => { roundRect(c, x * TS - 3, y * TS - 6, 6, 13, 2); c.fill(); c.stroke(); });
    this.boat(c, 18.4 * TS, 13.3 * TS);
    const list = [];
    for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) if (g[y][x] === TILE.TREE) list.push([y + 1, () => this.tree(c, x, y, P, season)]);
    HOUSES.forEach((h) => list.push([h.y + h.h, () => this.house(c, h, P, season)]));
    list.sort((a, b) => a[0] - b[0]).forEach((o) => o[1]());
    return cv;
  },
  shadow(c, x, y, rx, ry) { c.fillStyle = 'rgba(60,45,80,.16)'; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); },
  flower(c, x, y, col) {
    c.fillStyle = col; for (let i = 0; i < 5; i++) { const a = i * 1.2566; c.beginPath(); c.arc(x + Math.cos(a) * 2.6, y + Math.sin(a) * 2.6, 2.1, 0, 7); c.fill(); }
    c.fillStyle = col === '#ffe07a' || col === '#ffcf3f' || col === '#f2c14e' ? '#c77a2a' : '#ffd257'; c.beginPath(); c.arc(x, y, 1.7, 0, 7); c.fill();
  },
  boat(c, x, y) {
    c.strokeStyle = '#4a3f5c'; c.lineWidth = 2; c.lineJoin = 'round';
    const poly = (col, pts) => { c.fillStyle = col; c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(x + p[0], y + p[1]) : c.moveTo(x + p[0], y + p[1]))); c.closePath(); c.fill(); c.stroke(); };
    poly('#fffdf7', [[-2, -34], [-2, -8], [-18, -8]]); poly('#f1717e', [[2, -30], [2, -8], [16, -8]]); poly('#c98a5a', [[-24, -5], [24, -5], [16, 9], [-15, 9]]);
  },
  tree(c, x, y, P, season) {
    const X = x * TS + TS / 2, Y = y * TS + TS / 2, ink = '#4a3f5c', v = (x * 7 + y * 13) % 5;
    this.shadow(c, X, Y + 14, 14, 5); c.lineWidth = 1.8; c.strokeStyle = ink; c.lineJoin = 'round';
    c.fillStyle = '#a07a55'; roundRect(c, X - 3.5, Y + 1, 7, 13, 2); c.fill(); c.stroke();
    if (v === 0 || (season === 'winter' && v < 3)) { // pine
      const col = season === 'autumn' ? '#7fa06a' : season === 'winter' ? '#8fb8a4' : '#6fb27c';
      [[0, 15], [-8, 12], [-15, 9]].forEach(([dy, w]) => { c.fillStyle = col; c.beginPath(); c.moveTo(X, Y + dy - 13); c.lineTo(X + w, Y + dy + 4); c.lineTo(X - w, Y + dy + 4); c.closePath(); c.fill(); c.stroke();
        if (season === 'winter') { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(X, Y + dy - 12); c.lineTo(X + w * 0.5, Y + dy - 4); c.lineTo(X, Y + dy - 6); c.lineTo(X - w * 0.5, Y + dy - 4); c.closePath(); c.fill(); } });
      return;
    }
    const leaf = season === 'winter' ? '#e4eef7' : v % 2 ? P.leaf : P.leaf2, blobs = [[0, -8, 12], [-9, -2, 8.5], [9, -2, 8.5]];
    c.lineWidth = 3.6; blobs.forEach(([a, b, q]) => { c.beginPath(); c.arc(X + a, Y + b, q, 0, 7); c.stroke(); });
    c.fillStyle = leaf; blobs.forEach(([a, b, q]) => { c.beginPath(); c.arc(X + a, Y + b, q, 0, 7); c.fill(); });
    c.fillStyle = 'rgba(255,255,255,.38)'; c.beginPath(); c.ellipse(X - 4, Y - 12, 5, 3.4, -0.5, 0, 7); c.fill();
    c.fillStyle = shadeHex(leaf, -0.14); [[5, -4], [-7, 1], [8, 2]].forEach(([a, b]) => { c.beginPath(); c.arc(X + a, Y + b, 1.8, 0, 7); c.fill(); });
  },
  /* nine different houses; every one keeps its door on the same tile */
  house(c, h, P, season) {
    const X = h.x * TS, Y = h.y * TS, W = h.w * TS, H = h.h * TS, B = Y + H, cx = X + W / 2, dx = h.door[0] * TS + TS / 2, ink = '#4a3f5c', winter = season === 'winter', id = h.id;
    c.lineJoin = 'round'; c.lineCap = 'round'; c.lineWidth = 2; c.strokeStyle = ink;
    const box = (x, y, w, hh, q, col) => { c.fillStyle = col; roundRect(c, x, y, w, hh, q); c.fill(); c.stroke(); };
    const poly = (col, pts) => { c.fillStyle = col; c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.fill(); c.stroke(); };
    const path = (col, d) => { const p = new Path2D(d); if (col) { c.fillStyle = col; c.fill(p); } c.stroke(p); };
    const win = (x, y, w = 15, hh = 14) => { box(x, y, w, hh, 3, winter || season === 'autumn' ? '#ffdf8a' : '#cdeaf7'); c.lineWidth = 1.4; c.beginPath(); c.moveTo(x + w / 2, y); c.lineTo(x + w / 2, y + hh); c.moveTo(x, y + hh / 2); c.lineTo(x + w, y + hh / 2); c.stroke(); c.lineWidth = 2; };
    const door = (col) => { box(dx - 9, B - 28, 18, 28, 7, col); c.fillStyle = '#ffd257'; c.beginPath(); c.arc(dx + 4.5, B - 13, 1.8, 0, 7); c.fill(); };
    const gable = (col, top = Y - 6, eave = Y + H * 0.46) => { poly(col, [[X - 1, eave], [cx - W * 0.16, top], [cx + W * 0.16, top], [X + W + 1, eave]]); c.save(); c.globalAlpha = 0.18; c.lineWidth = 1.6; for (let i = 1; i < 4; i++) { const y = top + (eave - top) * i / 4, q = (y - top) / (eave - top); c.beginPath(); c.moveTo(cx - W * 0.16 - (W * 0.34) * q, y); c.lineTo(cx + W * 0.16 + (W * 0.34) * q, y); c.stroke(); } c.restore();
      if (winter) { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(cx - W * 0.16, top); c.lineTo(cx + W * 0.16, top); c.lineTo(cx + W * 0.27, top + (eave - top) * 0.34); for (let i = 0; i < 4; i++) { const a = cx + W * 0.27 - (i + 1) * W * 0.135; c.quadraticCurveTo(a + W * 0.0675, top + (eave - top) * (0.34 + 0.24), a, top + (eave - top) * 0.34); } c.closePath(); c.fill(); c.stroke(); } };
    const sign = (e, y = Y + H * 0.2) => { c.fillStyle = '#fffdf7'; c.beginPath(); c.arc(cx, y, 13, 0, 7); c.fill(); c.stroke(); this.pic(c, icoImg(e), cx - 9.5, y - 9.5, 19); };
    const awning = (y, a, b) => { const n = Math.round(W / 12); for (let i = 0; i < n; i++) { const w = (W - 4) / n, x = X + 2 + i * w; c.fillStyle = i % 2 ? a : b; c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y); c.lineTo(x + w, y + 8); c.arc(x + w / 2, y + 8, w / 2, 0, Math.PI); c.closePath(); c.fill(); c.lineWidth = 1.4; c.stroke(); c.lineWidth = 2; } };
    this.shadow(c, cx, B + 1, W * 0.54, 7);
    const cream = '#fff6e6';
    if (id === 'bo') {
      box(X + W - 30, Y - 8, 13, 30, 2, '#d98a6a'); box(X + 5, Y + H * 0.4, W - 10, H * 0.6, 4, '#ffe9c9'); gable('#e0915a'); awning(Y + H * 0.46, '#fffdf7', '#f1717e');
      win(X + 14, B - 32, 26, 18); win(X + W - 26, B - 32, 14, 18); this.pic(c, icoImg('🍞'), X + 19, B - 32, 16); door('#a8714a'); sign('🍞');
    } else if (id === 'kiki') {
      box(X + 7, Y + H * 0.42, W - 14, H * 0.58, 8, cream); path('#f59b4c', `M${X - 2} ${Y + H * 0.5}C${X + 6} ${Y + 4} ${cx - 16} ${Y - 6} ${cx} ${Y - 6}S${X + W - 6} ${Y + 4} ${X + W + 2} ${Y + H * 0.5}Z`);
      c.lineWidth = 1.6; path('', `M${X + 16} ${Y + 32}h14M${X + W - 34} ${Y + 20}h14M${X + 30} ${Y + 14}h10M${X + W - 24} ${Y + 36}h12`); c.lineWidth = 2;
      path('#7cc47f', `M${cx} ${Y - 5}c-14-2-16-12-13-18 5 1 9 4 11 8 0-6 1-10 4-13 4 3 5 8 4 13 3-4 7-6 11-6 1 7-4 15-17 16z`); if (winter) { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(cx, Y - 1, 24, 7, 0, 0, 7); c.fill(); }
      win(X + 13, B - 34); win(X + W - 28, B - 34); door('#e8606b'); sign('🥕');
    } else if (id === 'post') {
      path('', `M${cx} ${Y - 8}V${Y - 32}`); poly('#f1717e', [[cx, Y - 32], [cx + 22, Y - 26], [cx, Y - 19]]);
      box(X + 4, Y + H * 0.4, W - 8, H * 0.6, 4, '#fffdf7'); gable('#6aa9e9'); box(X + 10, Y + H * 0.48, W - 20, 13, 3, '#f1717e');
      c.fillStyle = '#fff'; c.font = '700 10px Fredoka, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('POST OFFICE', cx, Y + H * 0.48 + 7);
      win(X + 14, B - 32, 20, 17); win(X + W - 34, B - 32, 20, 17); door('#4e6fae'); sign('✉️');
    } else if (id === 'mimi') {
      box(X + 6, Y + H * 0.4, W - 12, H * 0.6, 4, '#f6ecff'); poly('#a88be0', [[X - 1, Y + H * 0.46], [cx, Y - 16], [X + W + 1, Y + H * 0.46]]); if (winter) poly('#fff', [[cx - 17, Y + 6], [cx, Y - 16], [cx + 17, Y + 6], [cx + 6, Y + 2], [cx - 5, Y + 7]]);
      box(X + 6, Y + H * 0.46, W - 12, 11, 1, '#fffdf7'); c.lineWidth = 1.2; for (let i = 1; i < 12; i++) { const x = X + 6 + i * (W - 12) / 12; c.beginPath(); c.moveTo(x, Y + H * 0.46); c.lineTo(x, Y + H * 0.46 + 11); c.stroke(); if (i % 7 !== 3 && i % 7 !== 0) { c.fillStyle = ink; c.fillRect(x - 1.8, Y + H * 0.46, 3.6, 6.5); } } c.lineWidth = 2;
      win(X + 12, B - 33); win(X + W - 27, B - 33); door('#7b5fc4'); sign('🎻', Y + H * 0.26);
    } else if (id === 'ollie') { // a house in a big old tree
      path('#a07a55', `M${cx - 30} ${B}q8-20 4-44h52q-4 24 4 44z`); c.lineWidth = 1.5; path('', `M${cx - 19} ${B - 6}q5-14 3-26M${cx + 21} ${B - 6}q-5-14-3-26`); c.lineWidth = 2;
      const leaf = season === 'winter' ? '#e4eef7' : season === 'autumn' ? '#ef9d57' : season === 'spring' ? '#a5dc8f' : '#7cc96f', bl = [[-42, 20, 22], [42, 20, 22], [-20, 4, 24], [22, 4, 24], [0, -4, 22], [0, 24, 26]];
      c.lineWidth = 4; bl.forEach(([a, b, q]) => { c.beginPath(); c.arc(cx + a, Y + b, q, 0, 7); c.stroke(); }); c.fillStyle = leaf; bl.forEach(([a, b, q]) => { c.beginPath(); c.arc(cx + a, Y + b, q, 0, 7); c.fill(); }); c.lineWidth = 2;
      c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(cx - 30, Y - 2, 12, 6, -0.4, 0, 7); c.fill();
      box(cx - 24, Y + 14, 48, 32, 4, '#ffe9c9'); poly('#b57a52', [[cx - 31, Y + 17], [cx, Y - 8], [cx + 31, Y + 17]]); if (winter) poly('#fff', [[cx - 15, Y + 4], [cx, Y - 8], [cx + 15, Y + 4], [cx, Y + 6]]);
      win(cx - 20, Y + 24, 12, 13); win(cx + 8, Y + 24, 12, 13); door('#8a5a3c'); c.lineWidth = 1.6; sign('📚', Y + 17);
    } else if (id === 'rara') {
      box(X + 5, Y + H * 0.4, W - 10, H * 0.6, 4, '#fff1e4'); gable('#f0a07a'); awning(Y + H * 0.46, '#fffdf7', '#8ed1a0'); win(X + 12, B - 33, 18, 16); win(X + W - 30, B - 33, 18, 16); door('#5aa05f'); sign('🌻');
      [X + 12, X + W - 30].forEach((x) => { box(x - 2, B - 17, 22, 8, 2, '#c98a5a'); ['#f1717e', '#ffcf4d', '#f79bbf'].forEach((q, i) => this.flower(c, x + 3 + i * 6, B - 20, q)); });
    } else if (id === 'tomo') { // dome with an antenna
      path('', `M${cx} ${Y}V${Y - 20}`); c.fillStyle = '#f1717e'; c.beginPath(); c.arc(cx, Y - 23, 4.5, 0, 7); c.fill(); c.stroke();
      path('#a9dba0', `M${X + 2} ${B}V${Y + 48}a${W / 2 - 2} 50 0 01${W - 4} 0V${B}z`); c.lineWidth = 1.6; path('', `M${X + 4} ${Y + 44}q${W / 2 - 4} 13 ${W - 8} 0M${cx} ${Y - 1}q-24 20-26 50M${cx} ${Y - 1}q24 20 26 50`); c.lineWidth = 2;
      if (winter) { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(cx, Y + 6, 28, 9, 0, 0, 7); c.fill(); }
      [X + 18, X + W - 18].forEach((x) => { c.fillStyle = '#cdeaf7'; c.beginPath(); c.arc(x, B - 24, 8, 0, 7); c.fill(); c.stroke(); }); door('#5a9e6a'); sign('🔬', Y + H * 0.28);
    } else if (id === 'lili') { // bamboo stall with a curved roof
      box(X + 5, Y + H * 0.4, W - 10, H * 0.6, 3, '#efd59a'); c.lineWidth = 1.4; c.save(); c.globalAlpha = 0.45; for (let x = X + 13; x < X + W - 6; x += 8) { c.beginPath(); c.moveTo(x, Y + H * 0.46); c.lineTo(x, B); c.stroke(); } c.restore(); c.lineWidth = 2;
      path(winter ? '#f4f8fc' : '#7a7288', `M${X - 6} ${Y + H * 0.42}q${W * 0.28}-6 ${W * 0.34}-${H * 0.42}h${W * 0.32 + 4}q${W * 0.04} ${H * 0.34} ${W * 0.34 + 4} ${H * 0.42}q-4 9-10 8H${X + 4}q-6 1-10-8z`);
      win(X + 11, B - 34, 17, 15); win(X + W - 28, B - 34, 17, 15); door('#8a5a3c'); [X + 4, X + W - 4].forEach((x) => { c.fillStyle = '#f1717e'; c.beginPath(); c.ellipse(x, Y + H * 0.6, 5.5, 7, 0, 0, 7); c.fill(); c.stroke(); }); sign('🍵');
    } else { // pip: planks and a lifebuoy
      box(X + 5, Y + H * 0.4, W - 10, H * 0.6, 3, '#dcecf8'); c.lineWidth = 1.3; c.save(); c.globalAlpha = 0.35; for (let y = Y + H * 0.54; y < B; y += 9) { c.beginPath(); c.moveTo(X + 6, y); c.lineTo(X + W - 6, y); c.stroke(); } c.restore(); c.lineWidth = 2;
      gable('#5a7fb8'); win(X + 14, B - 34, 18, 16); c.lineWidth = 11; c.beginPath(); c.arc(X + W - 24, B - 24, 8, 0, 7); c.stroke(); c.lineWidth = 7; c.strokeStyle = '#fffdf7'; c.stroke(); c.strokeStyle = '#f1717e'; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(X + W - 24, B - 24, 8, i * 1.571 + 0.4, i * 1.571 + 1.15); c.lineCap = 'butt'; c.stroke(); } c.strokeStyle = ink; c.lineWidth = 2; c.lineCap = 'round';
      door('#3f5f96'); sign('⚓');
    }
    // letter box beside the door
    const mx = dx + 22, my = B + 1;
    c.fillStyle = '#8a6a4f'; c.fillRect(mx - 1.5, my + 8, 3, 12);
    box(mx - 7, my, 14, 10, 4, id === 'post' ? '#f1717e' : '#8fc1f2');
  },
  /* drawings load as images; the still layer is painted again when one arrives */
  pic(c, img, x, y, s) {
    if (img.complete && img.naturalWidth) c.drawImage(img, x, y, s, s);
    else if (!img._w) { img._w = 1; img.addEventListener('load', () => { this.layers = {}; }); }
  },
  /* SVG images are slow to draw every frame: keep a bitmap of each at the size it is shown */
  bmp(img, w, h) {
    if (!img.complete || !img.naturalWidth) return null;
    const k = this.dpr * this.cam.z, W = Math.max(1, Math.round(w * k)), H = Math.max(1, Math.round(h * k));
    if (!img._b || img._b.width !== W) { const b = img._b = document.createElement('canvas'); b.width = W; b.height = H; b.getContext('2d').drawImage(img, 0, 0, W, H); }
    return img._b;
  },
  person(c, x, y, img, s, bob, flip) {
    this.shadow(c, x, y + 13, s * 0.34, 4.5);
    c.fillStyle = '#4a3f5c'; c.beginPath(); c.ellipse(x - 5, y + 11 - (bob > 0.5 ? 2 : 0), 4.5, 3, 0, 0, 7); c.ellipse(x + 5, y + 11 - (bob > 0.5 ? 0 : bob ? 2 : 0), 4.5, 3, 0, 0, 7); c.fill();
    const b = this.bmp(img, s, s); if (!b) return;
    c.save(); c.translate(x, y + 11 - bob * 3); if (flip) c.scale(-1, 1);
    c.beginPath(); c.moveTo(-s, -s * 2); c.lineTo(s, -s * 2); c.lineTo(s, -s * 0.12); c.quadraticCurveTo(0, s * 0.1, -s, -s * 0.12); c.closePath(); c.clip(); // round the shoulders off at the bottom
    c.drawImage(b, -s / 2, -s * 0.96, s, s); c.restore();
  },
  draw(t) {
    const c = this.ctx, season = this.opts.season, P = PALETTE[season] || PALETTE.spring, sec = calm() ? 0 : (t - this.t0) / 1000, C = this.cam, k = this.dpr * C.z;
    const ox = Math.round(C.x * k), oy = Math.round(C.y * k);
    c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(this.layer(season, k), -ox, -oy);
    c.setTransform(k, 0, 0, k, -ox, -oy);
    const on = (x, y, m = 40) => x > C.x - m && x < C.x + C.w + m && y > C.y - m && y < C.y + C.h + m;
    // water
    c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath();
    for (let y = 12; y < MAP_H; y++) for (let x = (y % 2); x < MAP_W; x += 2) { if (x === 21 && y < 14) continue; const X = x * TS + 8 + Math.sin(sec * 1.4 + x * 0.7 + y) * 5, Y = y * TS + 20; if (on(X, Y)) { c.moveTo(X, Y); c.quadraticCurveTo(X + 6, Y - 5, X + 12, Y); } }
    c.stroke();
    // fountain
    const fx = 12.5 * TS, fy = 7 * TS - 2;
    if (on(fx, fy, 60)) {
      c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 2.6;
      [-15, -8, 8, 15].forEach((d, i) => { const h = 24 + Math.sin(sec * 5 + i) * 2.5; c.beginPath(); c.moveTo(fx, fy - 4); c.quadraticCurveTo(fx + d * 0.6, fy - h, fx + d, fy + 3); c.stroke(); });
      c.fillStyle = '#e8ecf4'; c.strokeStyle = '#4a3f5c'; c.lineWidth = 1.8; roundRect(c, fx - 4, fy - 9, 8, 12, 3); c.fill(); c.stroke();
    }
    // chimney smoke at the bakery
    if (sec) for (let i = 0; i < 3; i++) { const q = (sec * 0.35 + i / 3) % 1, X = 4.3 * TS + Math.sin(q * 5 + i) * 4, Y = TS - 12 - q * 30; if (on(X, Y)) { c.globalAlpha = (1 - q) * 0.7; c.fillStyle = '#fff'; c.beginPath(); c.arc(X, Y, 3 + q * 6, 0, 7); c.fill(); } }
    c.globalAlpha = 1;
    // villagers beside their doors, then the player
    if (this.opts.mode === 'hub') HOUSES.forEach((h, i) => {
      if (h.id === 'post') return;
      const vx = (h.door[0] - 1) * TS + TS / 2, vy = h.door[1] * TS + 8;
      if (on(vx, vy)) this.person(c, vx, vy, faceImg(h.id), 34, Math.max(0, Math.sin(sec * 2 + i)) * 0.35, false);
    });
    const p = this.player, px = p.px * TS + TS / 2, py = p.py * TS + TS / 2;
    if (p.path.length && !p.byKey) { const e = p.path[p.path.length - 1]; c.strokeStyle = 'rgba(232,96,107,.9)'; c.lineWidth = 2.5; c.beginPath(); c.ellipse((e[0] + 0.5) * TS, (e[1] + 0.55) * TS, 11 + Math.sin(sec * 8) * 2, 6 + Math.sin(sec * 8), 0, 0, 7); c.stroke(); }
    this.person(c, px, py, faceImg('look' + ((Save.data.look || 0) % LOOKS.length)), 42, p.path.length ? Math.abs(Math.sin(p.bob)) : 0, p.face < 0);
    // Coco flies round the island
    if (sec) {
      const cx = MAP_W * TS / 2 + Math.cos(sec * 0.3) * 300, cy = 5 * TS + Math.sin(sec * 0.6) * 100;
      if (on(cx, cy)) {
        this.shadow(c, cx, cy + 46, 11, 3.5);
        const im = flyImg(Math.floor(sec * 5) % 2 ? 1 : ''); const b = this.bmp(im, 46, 43.6); if (b) { c.save(); c.translate(cx, cy); if (Math.sin(sec * 0.3) > 0) c.scale(-1, 1); c.drawImage(b, -23, -22, 46, 43.6); c.restore(); }
      }
    }
    // seasonal particles
    this.parts.forEach((q) => {
      q.y += (season === 'winter' ? 0.5 : season === 'summer' ? -0.15 : 0.6) * q.s; q.x += Math.sin(sec + q.p) * 0.4 + (season === 'autumn' ? 0.4 : 0);
      if (q.y > MAP_H * TS) q.y = -6; if (q.y < -6) q.y = MAP_H * TS; if (q.x > MAP_W * TS) q.x = 0;
      if (!on(q.x, q.y, 6)) return;
      c.fillStyle = P.particle; c.globalAlpha = season === 'summer' ? 0.4 + 0.4 * Math.sin(sec * 3 + q.p) : 0.9;
      c.beginPath();
      if (season === 'spring' || season === 'autumn') c.ellipse(q.x, q.y, 4 * q.s, 2.2 * q.s, sec + q.p, 0, 7); else c.arc(q.x, q.y, 2.2 * q.s, 0, 7);
      c.fill(); c.globalAlpha = 1;
    });
    // name of the house you are at, heading to, or pointing at
    const goal = p.path.length && !p.byKey ? this.doorAt(...p.path[p.path.length - 1]) : null;
    const here = HOUSES.find((h) => h.door[0] === p.tx && h.door[1] === p.ty), near = this.hover || HOUSES.find((h) => h.id === goal) || here;
    if (near) {
      if (near === this.hover) { c.strokeStyle = '#e8606b'; c.lineWidth = 3; c.setLineDash([7, 5]); roundRect(c, near.x * TS - 5, near.y * TS - 12, near.w * TS + 10, near.h * TS + 16, 12); c.stroke(); c.setLineDash([]); }
      this.label(c, houseInfo(near.id).name, (near.x + near.w / 2) * TS, near.y * TS - 14);
    }
    if (here && !p.path.length && p.byKey) this.label(c, 'Enter ↵ to knock', px, py - 44, '#e8606b');
  },
  label(c, txt, x, y, bg = '#4a3f5c') {
    const C = this.cam, q = clamp(1 / C.z, 0.8, 1.7);
    c.font = `800 ${13 * q}px Nunito, sans-serif`;
    const w = c.measureText(txt).width + 18 * q, h = 23 * q, lx = clamp(x - w / 2, C.x + 4, C.x + C.w - w - 4), ly = clamp(y - h / 2, C.y + 4, C.y + C.h - h - 4);
    c.fillStyle = bg; roundRect(c, lx, ly, w, h, h / 2); c.fill();
    c.fillStyle = '#fff'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(txt, lx + 9 * q, ly + h / 2 + 0.5);
  },
};
function roundRect(c, x, y, w, h, r) {
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function shadeHex(hex, amt) {
  let n = parseInt(hex.slice(1).length === 3 ? hex.slice(1).replace(/./g, '$&$&') : hex.slice(1), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  if (amt >= 0) { r += (255 - r) * amt; g += (255 - g) * amt; b += (255 - b) * amt; } else { r *= 1 + amt; g *= 1 + amt; b *= 1 + amt; }
  return '#' + ((1 << 24) | (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(b)).toString(16).slice(1);
}
