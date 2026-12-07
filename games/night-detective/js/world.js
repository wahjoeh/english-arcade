'use strict';
/* ============================================================
   WORLD: museum map, rooms, doors, props, static rendering
   ============================================================ */

const TILE = 32, COLS = 72, ROWS = 46;
const W = COLS * TILE, H = ROWS * TILE;

const ROOM_DEFS = [
  { id: 'dino',      name: 'Dinosaur Hall',       x0: 1,  y0: 1,  x1: 22, y1: 14, floor: 's', zone: 3, wall: '#6d6150', dark: 0.86 },
  { id: 'space',     name: 'Space & Science Hall', x0: 24, y0: 1,  x1: 41, y1: 14, floor: 'k', zone: 3, wall: '#2a2f55', dark: 0.86 },
  { id: 'vault',     name: 'Treasure Vault',      x0: 43, y0: 1,  x1: 58, y1: 14, floor: 'm', zone: 3, wall: '#3a3f4a', dark: 0.9 },
  { id: 'garden',    name: 'Courtyard Garden',    x0: 60, y0: 1,  x1: 70, y1: 44, floor: ',', zone: 2, wall: '#56604f', dark: 0.82, outside: true },
  { id: 'egypt',     name: 'Ancient Egypt Hall',  x0: 1,  y0: 16, x1: 16, y1: 31, floor: ':', zone: 1, wall: '#a8824f', dark: 0.84 },
  { id: 'lobby',     name: 'Grand Lobby',         x0: 18, y0: 16, x1: 41, y1: 31, floor: '.', zone: 1, wall: '#d9c9a8', dark: 0.5 },
  { id: 'gallery',   name: 'Painting Gallery',    x0: 43, y0: 16, x1: 58, y1: 31, floor: '=', zone: 2, wall: '#6e2730', dark: 0.84 },
  { id: 'nature',    name: 'Hall of Nature',      x0: 1,  y0: 33, x1: 16, y1: 44, floor: 'n', zone: 1, wall: '#4f6b52', dark: 0.84 },
  { id: 'cafe',      name: 'Museum Café',    x0: 18, y0: 33, x1: 27, y1: 44, floor: '-', zone: 1, wall: '#c98b5a', dark: 0.78 },
  { id: 'security',  name: 'Security Room',       x0: 29, y0: 33, x1: 35, y1: 44, floor: 'g', zone: 1, wall: '#4a5260', dark: 0.8 },
  { id: 'office',    name: "Curator's Office",    x0: 37, y0: 33, x1: 44, y1: 44, floor: '_', zone: 1, wall: '#5b4a6b', dark: 0.8 },
  { id: 'nusantara', name: 'Nusantara Heritage Hall', x0: 46, y0: 33, x1: 58, y1: 44, floor: 'w', zone: 2, wall: '#7a3b22', dark: 0.84 },
];
const ROOM = {};
ROOM_DEFS.forEach((r) => { ROOM[r.id] = r; r.cx = (r.x0 + r.x1 + 1) / 2 * TILE; r.cy = (r.y0 + r.y1 + 1) / 2 * TILE; });

// Doorways (rect in tiles). zone = minimum zone where it is open. lockable = can carry a keypad in some cases.
const DOOR_DEFS = [
  { id: 'egypt-lobby',     x: 17, y: 23, w: 1, h: 2, zone: 1, a: 'egypt', b: 'lobby' },
  { id: 'lobby-cafe',      x: 22, y: 32, w: 2, h: 1, zone: 1, a: 'lobby', b: 'cafe' },
  { id: 'lobby-security',  x: 34, y: 32, w: 2, h: 1, zone: 1, a: 'lobby', b: 'security' },
  { id: 'lobby-office',    x: 39, y: 32, w: 2, h: 1, zone: 1, a: 'lobby', b: 'office' },
  { id: 'egypt-nature',    x: 8,  y: 32, w: 2, h: 1, zone: 1, a: 'egypt', b: 'nature' },
  { id: 'nature-cafe',     x: 17, y: 38, w: 1, h: 2, zone: 1, a: 'nature', b: 'cafe' },
  { id: 'lobby-gallery',   x: 42, y: 23, w: 1, h: 2, zone: 2, a: 'lobby', b: 'gallery' },
  { id: 'gallery-nusantara', x: 51, y: 32, w: 2, h: 1, zone: 2, a: 'gallery', b: 'nusantara' },
  { id: 'gallery-garden',  x: 59, y: 22, w: 1, h: 2, zone: 2, a: 'gallery', b: 'garden' },
  { id: 'nusantara-garden', x: 59, y: 38, w: 1, h: 2, zone: 2, a: 'nusantara', b: 'garden' },
  { id: 'lobby-space',     x: 32, y: 15, w: 2, h: 1, zone: 3, a: 'lobby', b: 'space' },
  { id: 'egypt-dino',      x: 8,  y: 15, w: 2, h: 1, zone: 3, a: 'egypt', b: 'dino' },
  { id: 'dino-space',      x: 23, y: 7,  w: 1, h: 2, zone: 3, a: 'dino', b: 'space' },
  { id: 'space-vault',     x: 42, y: 7,  w: 1, h: 2, zone: 3, a: 'space', b: 'vault' },
];

let MAP = [];
let roomGrid = null;   // room index per tile, -1 = none
function buildMap() {
  MAP = [];
  for (let y = 0; y < ROWS; y++) MAP.push(new Array(COLS).fill('#'));
  roomGrid = new Int16Array(COLS * ROWS).fill(-1);
  ROOM_DEFS.forEach((r, i) => {
    for (let y = r.y0; y <= r.y1; y++) for (let x = r.x0; x <= r.x1; x++) { MAP[y][x] = r.floor; roomGrid[y * COLS + x] = i; }
  });
  // garden stone path
  for (let y = 1; y <= 44; y++) { MAP[y][64] = 'p'; MAP[y][65] = 'p'; }
  for (let x = 60; x <= 70; x++) { MAP[22][x] = 'p'; MAP[23][x] = 'p'; MAP[38][x] = 'p'; MAP[39][x] = 'p'; }
  DOOR_DEFS.forEach((d) => {
    const fl = ROOM[d.a].floor === ',' ? 'p' : ROOM[d.a].floor;
    for (let y = d.y; y < d.y + d.h; y++) for (let x = d.x; x < d.x + d.w; x++) { MAP[y][x] = ROOM[d.b].outside ? 'p' : fl; roomGrid[y * COLS + x] = ROOM_DEFS.indexOf(ROOM[d.a]); }
  });
}
const tileAt = (tx, ty) => (!(tx >= 0 && ty >= 0 && tx < COLS && ty < ROWS)) ? '#' : MAP[ty][tx];
function roomAtPx(x, y) {
  const tx = Math.floor(x / TILE), ty = Math.floor(y / TILE);
  if (tx < 0 || ty < 0 || tx >= COLS || ty >= ROWS) return null;
  const i = roomGrid[ty * COLS + tx];
  return i >= 0 ? ROOM_DEFS[i] : null;
}

/* ============================================================
   PROPS
   ============================================================ */
// type -> { w, h (tiles), top (px drawn above), solid: [dx,dy,dw,dh] in px or null, flat }
const PROP_TYPES = {
  case:      { w: 1, h: 1, top: 22, solid: [3, 6, 26, 24] },
  plaque:    { w: 1, h: 1, top: 14, solid: [10, 16, 12, 12] },
  statue:    { w: 1, h: 1, top: 40, solid: [3, 8, 26, 22] },
  sarcophagus: { w: 3, h: 2, top: 10, solid: [6, 4, 84, 56] },
  pyramid:   { w: 3, h: 3, top: 26, solid: [4, 8, 88, 84] },
  obelisk:   { w: 1, h: 1, top: 64, solid: [4, 10, 24, 22] },
  trex:      { w: 9, h: 5, top: 46, solid: [8, 36, 272, 120] },
  fossil:    { w: 2, h: 1, top: 8, solid: [2, 4, 60, 26] },
  trike:     { w: 3, h: 2, top: 18, solid: [6, 10, 84, 50] },
  planet:    { w: 2, h: 2, top: 30, solid: [16, 30, 32, 30] },
  rocket:    { w: 2, h: 2, top: 84, solid: [10, 16, 44, 44] },
  telescope: { w: 2, h: 2, top: 34, solid: [10, 20, 44, 40] },
  globe:     { w: 1, h: 1, top: 24, solid: [4, 10, 24, 20] },
  komodo:    { w: 4, h: 3, top: 10, solid: [2, 4, 124, 90] },
  aquarium:  { w: 5, h: 2, top: 34, solid: [2, 6, 156, 56] },
  rhino:     { w: 3, h: 2, top: 26, solid: [6, 10, 84, 50] },
  tree:      { w: 2, h: 2, top: 70, solid: [22, 36, 20, 24] },
  plant:     { w: 1, h: 1, top: 28, solid: [7, 14, 18, 16] },
  rafflesia: { w: 2, h: 2, top: 10, solid: [4, 8, 56, 52] },
  gamelan:   { w: 4, h: 2, top: 16, solid: [4, 6, 120, 54] },
  borobudur: { w: 3, h: 3, top: 40, solid: [6, 10, 84, 80] },
  wayang:    { w: 2, h: 1, top: 44, solid: [4, 14, 56, 16] },
  batik:     { w: 2, h: 1, top: 40, solid: [4, 16, 56, 14] },
  panel:     { w: 1, h: 5, top: 34, solid: [4, 0, 24, 160] },
  bench:     { w: 2, h: 1, top: 8, solid: [4, 8, 56, 18] },
  table:     { w: 1, h: 1, top: 12, solid: [4, 8, 24, 20] },
  counter:   { w: 6, h: 1, top: 22, solid: [0, 4, 192, 28] },
  buffet:    { w: 4, h: 1, top: 14, solid: [0, 6, 128, 24] },
  piano:     { w: 3, h: 2, top: 20, solid: [4, 4, 88, 56] },
  podium:    { w: 1, h: 1, top: 24, solid: [6, 10, 20, 20] },
  desk:      { w: 3, h: 1, top: 18, solid: [0, 4, 96, 26] },
  monitors:  { w: 5, h: 1, top: 30, solid: [0, 0, 160, 30] },
  shelf:     { w: 3, h: 1, top: 42, solid: [0, 0, 96, 30] },
  safe:      { w: 1, h: 1, top: 20, solid: [2, 4, 28, 26] },
  sofa:      { w: 3, h: 1, top: 14, solid: [2, 4, 92, 26] },
  lockers:   { w: 3, h: 1, top: 40, solid: [0, 0, 96, 30] },
  fountain:  { w: 3, h: 3, top: 26, solid: [6, 8, 84, 82] },
  lamppost:  { w: 1, h: 1, top: 64, solid: [11, 18, 10, 10] },
  hedge:     { w: 1, h: 1, top: 14, solid: [0, 4, 32, 26] },
  gold:      { w: 1, h: 1, top: 10, solid: [4, 8, 24, 20] },
  pedestal:  { w: 2, h: 2, top: 30, solid: [8, 10, 48, 48] },
  rope:      { w: 1, h: 1, top: 16, solid: [0, 12, 32, 10] },
  chair:     { w: 1, h: 1, top: 10, solid: null },
  fusebox:   { w: 1, h: 1, top: 26, solid: [4, 0, 24, 14] },
  crate:     { w: 1, h: 1, top: 14, solid: [2, 4, 28, 26] },
};

function P(type, x, y, o = {}) { return Object.assign({ type, x, y }, o); }

// Static museum furniture; exhibits & cases flagged so cases can pick one as the theft spot.
function museumProps() {
  const L = [];
  /* ---- LOBBY ---- */
  L.push(P('buffet', 19, 17, { food: true }), P('buffet', 37, 17, { food: true }));
  L.push(P('piano', 19, 27));
  L.push(P('podium', 29, 17), P('statue', 30, 23, { item: 'founder', label: 'Founder' }));
  L.push(P('plant', 18, 16), P('plant', 41, 16), P('plant', 18, 31), P('plant', 41, 31), P('plant', 25, 16), P('plant', 34, 16));
  L.push(P('bench', 23, 29), P('bench', 36, 29));
  L.push(P('plaque', 32, 25, { exhibit: 'lobby' }), P('plaque', 26, 20, { exhibit: 'lobby' }), P('plaque', 37, 25, { exhibit: 'lobby' }));
  /* ---- EGYPT ---- */
  L.push(P('statue', 2, 17, { item: 'anubis' }), P('statue', 15, 17, { item: 'pharaoh' }));
  L.push(P('sarcophagus', 7, 17));
  L.push(P('pyramid', 2, 27), P('obelisk', 15, 29));
  L.push(P('case', 5, 22, { item: 'scarab', exhibitCase: true }), P('case', 11, 22, { item: 'jar', exhibitCase: true }), P('case', 8, 25, { item: 'mask', exhibitCase: true }), P('case', 12, 28, { item: 'coin', exhibitCase: true }));
  L.push(P('plaque', 4, 20, { exhibit: 'egypt' }), P('plaque', 12, 20, { exhibit: 'egypt' }), P('plaque', 6, 29, { exhibit: 'egypt' }), P('plaque', 10, 28, { exhibit: 'egypt' }));
  L.push(P('plant', 1, 31), P('plant', 16, 25));
  /* ---- NATURE ---- */
  L.push(P('komodo', 2, 34), P('aquarium', 10, 33), P('rhino', 6, 41), P('rafflesia', 13, 41));
  L.push(P('case', 8, 37, { item: 'pearl', exhibitCase: true }), P('case', 3, 39, { item: 'egg', exhibitCase: true }), P('case', 12, 37, { item: 'shell', exhibitCase: true }));
  L.push(P('plaque', 6, 35, { exhibit: 'nature' }), P('plaque', 11, 36, { exhibit: 'nature' }), P('plaque', 2, 42, { exhibit: 'nature' }), P('plaque', 10, 42, { exhibit: 'nature' }));
  L.push(P('plant', 16, 34), P('plant', 1, 37));
  /* ---- CAFE ---- */
  L.push(P('counter', 19, 33));
  [[20, 37], [24, 37], [20, 41], [24, 41]].forEach(([x, y]) => {
    L.push(P('table', x, y), P('chair', x - 1, y), P('chair', x + 1, y));
  });
  L.push(P('plant', 27, 44), P('plant', 18, 44));
  /* ---- SECURITY ---- */
  L.push(P('monitors', 29, 33, { cctv: true }), P('desk', 30, 35, { computer: true }), P('lockers', 29, 43), P('fusebox', 35, 37, { fuse: true }), P('chair', 31, 36));
  /* ---- OFFICE ---- */
  L.push(P('shelf', 37, 33), P('desk', 40, 35, { computer: true }), P('safe', 44, 33), P('sofa', 38, 43), P('case', 43, 40, { item: 'necklace', exhibitCase: true }), P('plant', 44, 44), P('chair', 41, 36));
  /* ---- GALLERY ---- */
  L.push(P('panel', 47, 21, { art: 1 }), P('panel', 54, 21, { art: 2 }));
  L.push(P('bench', 50, 23), P('bench', 50, 27));
  L.push(P('statue', 44, 30, { item: 'bust' }), P('statue', 58, 30, { item: 'bust2' }));
  L.push(P('case', 51, 18, { item: 'brush', exhibitCase: true }));
  L.push(P('plaque', 45, 20, { exhibit: 'gallery' }), P('plaque', 56, 20, { exhibit: 'gallery' }), P('plaque', 49, 26, { exhibit: 'gallery' }), P('plaque', 53, 29, { exhibit: 'gallery' }));
  /* ---- NUSANTARA ---- */
  L.push(P('gamelan', 47, 34), P('wayang', 55, 33), P('batik', 52, 33), P('borobudur', 51, 39));
  L.push(P('case', 47, 41, { item: 'keris', exhibitCase: true }), P('case', 56, 41, { item: 'crownsmall', exhibitCase: true }), P('case', 56, 37, { item: 'mask2', exhibitCase: true }));
  L.push(P('plaque', 46, 38, { exhibit: 'nusantara' }), P('plaque', 50, 37, { exhibit: 'nusantara' }), P('plaque', 55, 39, { exhibit: 'nusantara' }), P('plaque', 49, 43, { exhibit: 'nusantara' }));
  /* ---- GARDEN ---- */
  L.push(P('fountain', 63, 29));
  [[60, 2], [68, 3], [61, 9], [68, 12], [60, 16], [68, 18], [61, 33], [68, 34], [60, 42], [68, 41]].forEach(([x, y]) => L.push(P('tree', x, y)));
  [[63, 5], [66, 5], [63, 15], [66, 15], [63, 26], [66, 34], [63, 42]].forEach(([x, y]) => L.push(P('lamppost', x, y)));
  L.push(P('bench', 61, 25), P('bench', 68, 26));
  for (let x = 60; x <= 62; x++) L.push(P('hedge', x, 20));
  for (let x = 67; x <= 70; x++) L.push(P('hedge', x, 20));
  /* ---- DINO ---- */
  L.push(P('trex', 6, 3));
  L.push(P('trike', 17, 10), P('fossil', 2, 12), P('fossil', 12, 12));
  L.push(P('case', 3, 8, { item: 'tooth', exhibitCase: true }), P('case', 19, 4, { item: 'egg2', exhibitCase: true }), P('case', 13, 10, { item: 'amber', exhibitCase: true }));
  L.push(P('plaque', 2, 3, { exhibit: 'dino' }), P('plaque', 16, 8, { exhibit: 'dino' }), P('plaque', 6, 11, { exhibit: 'dino' }), P('plaque', 20, 13, { exhibit: 'dino' }));
  L.push(P('plant', 1, 1), P('plant', 22, 1));
  /* ---- SPACE ---- */
  L.push(P('planet', 26, 3, { color: '#e3b46b', rings: true }), P('planet', 30, 9, { color: '#5d8be0' }), P('planet', 35, 3, { color: '#d8613a' }));
  L.push(P('rocket', 39, 2), P('telescope', 25, 10), P('globe', 37, 11));
  L.push(P('case', 33, 7, { item: 'meteorite', exhibitCase: true }), P('case', 28, 6, { item: 'moonrock', exhibitCase: true }));
  L.push(P('plaque', 24, 7, { exhibit: 'space' }), P('plaque', 32, 12, { exhibit: 'space' }), P('plaque', 38, 8, { exhibit: 'space' }), P('plaque', 29, 2, { exhibit: 'space' }));
  /* ---- VAULT ---- */
  L.push(P('pedestal', 50, 6, { item: 'crown' }));
  L.push(P('case', 45, 3, { item: 'ring', exhibitCase: true }), P('case', 56, 3, { item: 'diamond', exhibitCase: true }), P('case', 45, 11, { item: 'coin2', exhibitCase: true }), P('case', 56, 11, { item: 'vase', exhibitCase: true }));
  L.push(P('gold', 44, 7), P('gold', 57, 7), P('gold', 44, 8), P('safe', 58, 13), P('crate', 43, 13), P('crate', 44, 13));
  return L;
}

/* ============================================================
   DRAWING HELPERS
   ============================================================ */
function glass(c, x, y, w, h) {
  c.fillStyle = 'rgba(170,215,255,0.16)'; c.fillRect(x, y, w, h);
  c.strokeStyle = 'rgba(210,235,255,0.55)'; c.lineWidth = 1; c.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  c.fillStyle = 'rgba(255,255,255,0.32)';
  c.beginPath(); c.moveTo(x + 3, y + h - 3); c.lineTo(x + 7, y + h - 3); c.lineTo(x + w * 0.55, y + 3); c.lineTo(x + w * 0.55 - 4, y + 3); c.fill();
}

function drawItem(c, item, cx, cy, s = 1) {
  c.save(); c.translate(cx, cy); c.scale(s, s);
  const gold = '#f2c14e', goldD = '#b8862b';
  switch (item) {
    case 'mask': case 'mask2': {
      c.fillStyle = item === 'mask' ? gold : '#8a5a34';
      c.beginPath(); c.moveTo(-6, -7); c.quadraticCurveTo(0, -11, 6, -7); c.lineTo(7, 2); c.quadraticCurveTo(0, 10, -7, 2); c.closePath(); c.fill();
      c.fillStyle = item === 'mask' ? '#2a4f9a' : '#3a2010';
      c.fillRect(-7, -6, 2, 7); c.fillRect(5, -6, 2, 7); c.fillRect(-1, 3, 2, 5);
      c.fillStyle = '#1a1a1a'; c.fillRect(-4, -3, 3, 1.5); c.fillRect(1, -3, 3, 1.5);
      break;
    }
    case 'pearl': c.fillStyle = '#d7cfc6'; c.beginPath(); c.ellipse(0, 3, 7, 2.5, 0, 0, TAU); c.fill(); c.fillStyle = '#fbf6ee'; c.beginPath(); c.arc(0, -1, 4.5, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(-1.5, -2.5, 1.4, 0, TAU); c.fill(); break;
    case 'necklace': c.strokeStyle = gold; c.lineWidth = 1.4; c.beginPath(); c.arc(0, -3, 6, 0.2, Math.PI - 0.2); c.stroke(); c.fillStyle = '#3ad1c8'; c.beginPath(); c.moveTo(0, 2); c.lineTo(3, 5); c.lineTo(0, 9); c.lineTo(-3, 5); c.fill(); break;
    case 'scarab': c.fillStyle = '#2e8a6a'; c.beginPath(); c.ellipse(0, 1, 5, 6, 0, 0, TAU); c.fill(); c.fillStyle = gold; c.fillRect(-0.5, -5, 1, 12); c.beginPath(); c.arc(0, -6, 2.5, 0, TAU); c.fill(); break;
    case 'jar': c.fillStyle = '#c8a46a'; c.beginPath(); c.ellipse(0, 2, 5, 7, 0, 0, TAU); c.fill(); c.fillStyle = '#8a6a3a'; c.beginPath(); c.arc(0, -6, 3.5, 0, TAU); c.fill(); break;
    case 'coin': case 'coin2': c.fillStyle = item === 'coin' ? '#c0c4cc' : gold; c.beginPath(); c.arc(-3, 2, 4, 0, TAU); c.arc(3, 0, 4, 0, TAU); c.fill(); c.strokeStyle = 'rgba(0,0,0,0.3)'; c.stroke(); break;
    case 'egg': case 'egg2': c.fillStyle = item === 'egg' ? '#e8dcc0' : '#9c8a6a'; c.beginPath(); c.ellipse(0, 1, 5, 7, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(0,0,0,0.15)'; c.beginPath(); c.arc(2, 3, 1, 0, TAU); c.arc(-1, -1, 1, 0, TAU); c.fill(); break;
    case 'shell': c.fillStyle = '#f0b48a'; c.beginPath(); c.moveTo(0, -6); c.lineTo(7, 4); c.lineTo(-7, 4); c.closePath(); c.fill(); c.strokeStyle = '#c47a52'; c.lineWidth = 0.8; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(0, -6); c.lineTo(i * 3, 4); c.stroke(); } break;
    case 'brush': c.fillStyle = '#7a4b25'; c.fillRect(-1, -7, 2, 12); c.fillStyle = '#d23a3f'; c.beginPath(); c.ellipse(0, 6, 2.5, 3, 0, 0, TAU); c.fill(); c.fillStyle = '#3a6fd0'; c.beginPath(); c.arc(-5, 4, 2, 0, TAU); c.fill(); c.fillStyle = '#e8bf2e'; c.beginPath(); c.arc(5, 3, 2, 0, TAU); c.fill(); break;
    case 'keris': c.fillStyle = '#9aa3ad'; c.beginPath(); c.moveTo(-1, -9); c.quadraticCurveTo(2, -6, -1, -3); c.quadraticCurveTo(2, 0, -1, 3); c.lineTo(1.5, 3); c.quadraticCurveTo(4, 0, 1.5, -3); c.quadraticCurveTo(4, -6, -1, -9); c.fill(); c.fillStyle = '#6b3b1f'; c.fillRect(-2.5, 3, 5, 6); c.fillStyle = gold; c.fillRect(-3, 3, 6, 1.4); break;
    case 'crown': case 'crownsmall': {
      const k = item === 'crown' ? 1.3 : 1;
      c.scale(k, k);
      c.fillStyle = gold; c.beginPath(); c.moveTo(-8, 5); c.lineTo(-8, -3); c.lineTo(-4, 1); c.lineTo(0, -6); c.lineTo(4, 1); c.lineTo(8, -3); c.lineTo(8, 5); c.closePath(); c.fill();
      c.fillStyle = goldD; c.fillRect(-8, 3, 16, 2);
      c.fillStyle = '#e0304a'; c.beginPath(); c.arc(0, 0.5, 1.6, 0, TAU); c.fill(); c.fillStyle = '#3ad1c8'; c.beginPath(); c.arc(-5, 2, 1.2, 0, TAU); c.arc(5, 2, 1.2, 0, TAU); c.fill();
      break;
    }
    case 'meteorite': case 'moonrock': c.fillStyle = item === 'meteorite' ? '#4a4038' : '#9a9aa0'; c.beginPath(); c.moveTo(-6, 3); c.lineTo(-5, -4); c.lineTo(1, -6); c.lineTo(6, -2); c.lineTo(5, 5); c.lineTo(-2, 6); c.fill(); c.fillStyle = item === 'meteorite' ? '#c86a2a' : '#c8c8cc'; c.beginPath(); c.arc(1, -1, 1.4, 0, TAU); c.arc(-3, 2, 1, 0, TAU); c.fill(); break;
    case 'tooth': c.fillStyle = '#e8dfc8'; c.beginPath(); c.moveTo(-4, -6); c.quadraticCurveTo(0, -8, 4, -6); c.quadraticCurveTo(3, 4, 0, 9); c.quadraticCurveTo(-3, 4, -4, -6); c.fill(); c.fillStyle = 'rgba(0,0,0,0.15)'; c.fillRect(-4, -4, 8, 1); break;
    case 'amber': c.fillStyle = '#e89a2a'; c.beginPath(); c.ellipse(0, 0, 6, 5, 0.3, 0, TAU); c.fill(); c.fillStyle = '#3a2410'; c.fillRect(-1.5, -1, 3, 2); c.fillStyle = 'rgba(255,255,255,0.5)'; c.fillRect(-3, -3, 2, 1); break;
    case 'ring': c.strokeStyle = gold; c.lineWidth = 2; c.beginPath(); c.arc(0, 2, 4, 0, TAU); c.stroke(); c.fillStyle = '#e0304a'; c.beginPath(); c.arc(0, -3, 2.4, 0, TAU); c.fill(); break;
    case 'diamond': c.fillStyle = '#bfefff'; c.beginPath(); c.moveTo(-6, -2); c.lineTo(-3, -6); c.lineTo(3, -6); c.lineTo(6, -2); c.lineTo(0, 7); c.closePath(); c.fill(); c.strokeStyle = '#7fc8e8'; c.lineWidth = 0.7; c.beginPath(); c.moveTo(-6, -2); c.lineTo(6, -2); c.moveTo(-3, -6); c.lineTo(0, 7); c.lineTo(3, -6); c.stroke(); break;
    case 'vase': c.fillStyle = '#e9edf2'; c.beginPath(); c.moveTo(-3, -8); c.lineTo(3, -8); c.quadraticCurveTo(8, 0, 3, 8); c.lineTo(-3, 8); c.quadraticCurveTo(-8, 0, -3, -8); c.fill(); c.strokeStyle = '#2f66d0'; c.lineWidth = 1; c.beginPath(); c.moveTo(-5, -1); c.quadraticCurveTo(0, 3, 5, -1); c.moveTo(-4, 4); c.lineTo(4, 4); c.stroke(); break;
    case 'painting': c.fillStyle = gold; c.fillRect(-8, -7, 16, 14); c.fillStyle = '#2a4f9a'; c.fillRect(-6, -5, 12, 10); c.fillStyle = '#f2d04e'; c.beginPath(); c.arc(2, -1, 2, 0, TAU); c.fill(); break;
    case 'gong': c.fillStyle = gold; c.beginPath(); c.arc(0, 0, 8, 0, TAU); c.fill(); c.fillStyle = goldD; c.beginPath(); c.arc(0, 0, 3, 0, TAU); c.fill(); break;
    default: break;
  }
  c.restore();
}

/* ---------- prop drawers: origin = top-left of footprint ---------- */
const PROP_DRAW = {
  case(c, p) {
    // pedestal
    c.fillStyle = '#2e2a30'; c.fillRect(4, 10, 24, 20);
    c.fillStyle = '#433d46'; c.fillRect(4, 10, 24, 5);
    c.fillStyle = 'rgba(255,255,255,0.08)'; c.fillRect(5, 16, 2, 13);
    // glass box
    if (p.broken) {
      c.fillStyle = '#1e1a20'; c.fillRect(6, -14, 20, 24);
      c.strokeStyle = 'rgba(210,235,255,0.6)'; c.lineWidth = 1;
      c.beginPath(); c.moveTo(6, 10); c.lineTo(6, -6); c.lineTo(11, -2); c.lineTo(9, -14); c.moveTo(26, 10); c.lineTo(26, -14); c.lineTo(20, -10); c.stroke();
      c.fillStyle = 'rgba(200,230,255,0.8)';
      for (let i = 0; i < 9; i++) { const sx = 2 + hashN(i, 3) * 28, sy = 28 + hashN(i, 7) * 10; c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx + 3, sy + 1); c.lineTo(sx + 1, sy + 3); c.fill(); }
    } else {
      c.fillStyle = 'rgba(40,40,60,0.5)'; c.fillRect(6, -14, 20, 24);
      drawItem(c, p.item, 16, -2, 1);
      glass(c, 6, -14, 20, 24);
    }
  },
  plaque(c) {
    c.fillStyle = '#3a3036'; c.fillRect(14, 8, 4, 20);
    c.fillStyle = '#20242c'; c.beginPath(); c.moveTo(5, -10); c.lineTo(27, -10); c.lineTo(29, 10); c.lineTo(3, 10); c.closePath(); c.fill();
    c.fillStyle = '#e9dcc0'; c.beginPath(); c.moveTo(7, -8); c.lineTo(25, -8); c.lineTo(26.5, 8); c.lineTo(5.5, 8); c.closePath(); c.fill();
    c.fillStyle = '#8a7a60'; for (let i = 0; i < 5; i++) c.fillRect(9, -5 + i * 2.8, i === 0 ? 10 : 14 - (i % 2) * 3, 1.2);
    c.fillStyle = '#c9a227'; c.fillRect(7, -8, 18, 1.5);
  },
  statue(c, p) {
    c.fillStyle = '#5b5560'; c.fillRect(4, 8, 24, 22); c.fillStyle = '#6f6873'; c.fillRect(4, 8, 24, 4);
    const it = p.item;
    if (it === 'anubis' || it === 'pharaoh') {
      const col = it === 'anubis' ? '#1d1b22' : '#c9a227';
      c.fillStyle = col; rr(c, 9, -16, 14, 24, 3); c.fill();
      if (it === 'anubis') { c.beginPath(); c.moveTo(10, -16); c.lineTo(12, -32); c.lineTo(15, -18); c.lineTo(17, -18); c.lineTo(20, -32); c.lineTo(22, -16); c.fill(); c.beginPath(); c.moveTo(16, -22); c.lineTo(28, -16); c.lineTo(16, -14); c.fill(); c.fillStyle = gold(); c.fillRect(9, -8, 14, 3); }
      else { c.fillStyle = '#2a4f9a'; c.beginPath(); c.moveTo(7, -14); c.lineTo(16, -34); c.lineTo(25, -14); c.closePath(); c.fill(); c.fillStyle = '#c9a227'; for (let i = 0; i < 4; i++) c.fillRect(8 + i, -18 + i * -4, 16 - i * 2, 1.5); c.fillStyle = '#e2b25a'; rr(c, 11, -24, 10, 11, 3); c.fill(); c.fillStyle = '#222'; c.fillRect(13, -20, 2, 1.4); c.fillRect(17, -20, 2, 1.4); }
    } else if (it === 'founder') {
      c.fillStyle = '#9a9aa2'; rr(c, 6, -10, 20, 20, 5); c.fill();
      c.fillStyle = '#b2b2ba'; c.beginPath(); c.arc(16, -20, 8, 0, TAU); c.fill();
      c.fillStyle = '#8a8a92'; c.beginPath(); c.ellipse(16, -25, 8, 4, 0, Math.PI, TAU); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.25)'; c.beginPath(); c.arc(13, -23, 2.5, 0, TAU); c.fill();
    } else {
      const col = it === 'bust2' ? '#c7c2b8' : '#e2ddd2';
      c.fillStyle = col; c.beginPath(); c.moveTo(6, 8); c.quadraticCurveTo(8, -6, 16, -6); c.quadraticCurveTo(24, -6, 26, 8); c.fill();
      c.beginPath(); c.arc(16, -14, 7.5, 0, TAU); c.fill();
      c.fillStyle = shade(col, -0.15); c.beginPath(); c.arc(16, -18, 7.5, Math.PI, TAU); c.fill();
    }
  },
  sarcophagus(c) {
    c.fillStyle = '#3a3238'; c.fillRect(2, 6, 92, 52);
    c.fillStyle = '#c9a227'; rr(c, 12, 0, 72, 52, 22); c.fill();
    c.fillStyle = '#2a4f9a'; for (let i = 0; i < 6; i++) c.fillRect(26 + i * 9, 6, 4, 40);
    c.fillStyle = '#e2b25a'; c.beginPath(); c.ellipse(24, 26, 11, 13, 0, 0, TAU); c.fill();
    c.fillStyle = '#2a4f9a'; c.fillRect(13, 15, 4, 22); c.fillRect(31, 15, 4, 22);
    c.fillStyle = '#1b1b1b'; c.fillRect(19, 22, 3, 2); c.fillRect(26, 22, 3, 2);
    c.fillStyle = 'rgba(255,255,255,0.2)'; c.fillRect(14, 2, 60, 3);
  },
  pyramid(c) {
    c.fillStyle = '#2d2a2e'; c.fillRect(0, 10, 96, 86);
    c.fillStyle = '#d6b36e'; c.beginPath(); c.moveTo(6, 90); c.lineTo(48, -20); c.lineTo(90, 90); c.closePath(); c.fill();
    c.fillStyle = '#b48e4c'; c.beginPath(); c.moveTo(48, -20); c.lineTo(90, 90); c.lineTo(56, 90); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(80,50,20,0.3)'; c.lineWidth = 1;
    for (let i = 1; i < 10; i++) { const y = -20 + i * 11, hw = i * 4.2; c.beginPath(); c.moveTo(48 - hw, y); c.lineTo(48 + hw, y); c.stroke(); }
    glass(c, 2, -24, 92, 114);
  },
  obelisk(c) {
    c.fillStyle = '#5b5560'; c.fillRect(4, 14, 24, 16);
    c.fillStyle = '#b89a6a'; c.beginPath(); c.moveTo(9, 14); c.lineTo(11, -50); c.lineTo(16, -60); c.lineTo(21, -50); c.lineTo(23, 14); c.fill();
    c.fillStyle = '#9a7c4c'; c.beginPath(); c.moveTo(16, -60); c.lineTo(21, -50); c.lineTo(23, 14); c.lineTo(16, 14); c.fill();
    c.fillStyle = 'rgba(60,40,20,0.5)'; for (let i = 0; i < 8; i++) c.fillRect(12.5, -42 + i * 7, 3, 2);
  },
  trex(c) {
    c.fillStyle = '#3a3530'; rr(c, 4, 40, 280, 116, 10); c.fill();
    c.fillStyle = '#4a443d'; rr(c, 4, 40, 280, 12, 6); c.fill();
    const bone = '#efe6cf', boneD = '#c9bd9c';
    c.strokeStyle = bone; c.lineCap = 'round';
    // legs
    c.lineWidth = 7; c.beginPath(); c.moveTo(150, 30); c.lineTo(140, 80); c.lineTo(150, 120); c.moveTo(175, 30); c.lineTo(185, 80); c.lineTo(178, 124); c.stroke();
    c.lineWidth = 4; c.beginPath(); c.moveTo(150, 120); c.lineTo(138, 126); c.moveTo(150, 120); c.lineTo(160, 127); c.moveTo(178, 124); c.lineTo(168, 130); c.moveTo(178, 124); c.lineTo(190, 130); c.stroke();
    // spine + tail
    c.lineWidth = 6; c.beginPath(); c.moveTo(60, 10); c.quadraticCurveTo(110, -10, 160, 10); c.quadraticCurveTo(220, 30, 278, 70); c.stroke();
    c.lineWidth = 2.5; c.strokeStyle = boneD;
    for (let i = 0; i < 26; i++) { const t = i / 25; const x = 60 + t * 218; const y = t < 0.46 ? 10 - Math.sin(t / 0.46 * Math.PI) * 10 : 10 + (t - 0.46) / 0.54 * 60; c.beginPath(); c.moveTo(x, y - 3); c.lineTo(x, y - 9 + t * 4); c.stroke(); }
    // ribs
    c.strokeStyle = bone; c.lineWidth = 3;
    for (let i = 0; i < 8; i++) { const x = 96 + i * 9; c.beginPath(); c.moveTo(x, 4 - Math.sin(i / 7 * Math.PI) * 4); c.quadraticCurveTo(x - 6, 30, x + 2, 48 - Math.abs(i - 3.5) * 2); c.stroke(); }
    // neck + skull
    c.lineWidth = 5; c.beginPath(); c.moveTo(62, 10); c.quadraticCurveTo(40, 0, 36, -18); c.stroke();
    c.fillStyle = bone; c.beginPath(); c.moveTo(4, -26); c.lineTo(46, -36); c.quadraticCurveTo(58, -26, 50, -10); c.lineTo(12, -6); c.quadraticCurveTo(0, -12, 4, -26); c.fill();
    c.fillStyle = boneD; c.beginPath(); c.moveTo(8, -6); c.lineTo(46, -8); c.lineTo(40, 2); c.lineTo(12, 2); c.fill();
    c.fillStyle = '#2a2420'; c.beginPath(); c.arc(38, -24, 4.5, 0, TAU); c.fill(); c.beginPath(); c.ellipse(24, -22, 5, 3, 0, 0, TAU); c.fill();
    c.fillStyle = '#fff'; for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(10 + i * 5, -7); c.lineTo(12 + i * 5, -2); c.lineTo(14 + i * 5, -7); c.fill(); }
    // arms
    c.strokeStyle = bone; c.lineWidth = 3; c.beginPath(); c.moveTo(90, 26); c.lineTo(80, 40); c.lineTo(86, 46); c.stroke();
    c.fillStyle = '#c9a227'; c.fillRect(120, 140, 48, 10); c.fillStyle = '#2a2420'; c.fillRect(124, 143, 40, 4);
  },
  fossil(c) { c.fillStyle = '#7a6e5c'; rr(c, 2, 0, 60, 30, 4); c.fill(); c.strokeStyle = '#efe6cf'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < 6; i++) { c.moveTo(12 + i * 7, 8); c.lineTo(14 + i * 7, 22); } c.moveTo(8, 15); c.lineTo(54, 15); c.stroke(); c.fillStyle = '#efe6cf'; c.beginPath(); c.arc(52, 14, 5, 0, TAU); c.fill(); },
  trike(c) {
    c.fillStyle = '#3a3530'; rr(c, 4, 8, 88, 54, 6); c.fill();
    c.fillStyle = '#efe6cf'; c.beginPath(); c.moveTo(20, 50); c.quadraticCurveTo(10, 10, 46, -8); c.quadraticCurveTo(84, 4, 80, 46); c.closePath(); c.fill();
    c.fillStyle = '#c9bd9c'; c.beginPath(); c.moveTo(34, 44); c.lineTo(48, 12); c.lineTo(66, 44); c.fill();
    c.fillStyle = '#efe6cf'; c.beginPath(); c.moveTo(36, 22); c.lineTo(28, -6); c.lineTo(40, 18); c.moveTo(60, 22); c.lineTo(70, -6); c.lineTo(56, 18); c.moveTo(46, 44); c.lineTo(48, 30); c.lineTo(52, 44); c.fill();
    c.fillStyle = '#2a2420'; c.beginPath(); c.arc(40, 30, 3, 0, TAU); c.arc(58, 30, 3, 0, TAU); c.fill();
  },
  planet(c, p) {
    c.fillStyle = '#2a2d44'; c.fillRect(28, 40, 8, 22); c.fillStyle = '#3a3e5c'; c.fillRect(18, 56, 28, 6);
    const g = c.createRadialGradient(26, 8, 2, 32, 14, 22); g.addColorStop(0, shade(p.color, 0.4)); g.addColorStop(1, shade(p.color, -0.4));
    c.fillStyle = g; c.beginPath(); c.arc(32, 14, 20, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.15)'; c.lineWidth = 2; for (let i = -2; i <= 2; i++) { c.beginPath(); c.ellipse(32, 14 + i * 6, 19 - Math.abs(i) * 3, 1.5, 0, 0, TAU); c.stroke(); }
    if (p.rings) { c.strokeStyle = 'rgba(240,215,160,0.85)'; c.lineWidth = 3; c.beginPath(); c.ellipse(32, 14, 32, 7, -0.25, 0, TAU); c.stroke(); }
  },
  rocket(c) {
    c.fillStyle = '#2a2d44'; c.fillRect(6, 48, 52, 14);
    c.fillStyle = '#c8ccd6'; c.beginPath(); c.moveTo(22, 48); c.lineTo(22, -40); c.quadraticCurveTo(32, -82, 42, -40); c.lineTo(42, 48); c.closePath(); c.fill();
    c.fillStyle = '#9aa0ac'; c.fillRect(34, -40, 8, 88);
    c.fillStyle = '#d23a3f'; c.beginPath(); c.moveTo(22, 20); c.lineTo(8, 50); c.lineTo(22, 44); c.fill(); c.beginPath(); c.moveTo(42, 20); c.lineTo(56, 50); c.lineTo(42, 44); c.fill();
    c.beginPath(); c.moveTo(25, -52); c.quadraticCurveTo(32, -82, 39, -52); c.closePath(); c.fill();
    c.fillStyle = '#5d8be0'; c.beginPath(); c.arc(32, -20, 5, 0, TAU); c.fill(); c.strokeStyle = '#555'; c.lineWidth = 1.5; c.stroke();
    c.fillStyle = '#1d1d22'; c.fillRect(24, 0, 16, 3); c.font = 'bold 6px sans-serif'; c.fillStyle = '#d23a3f'; c.fillText('ND-1', 25, 14);
  },
  telescope(c) {
    c.strokeStyle = '#2b2b33'; c.lineWidth = 3; c.beginPath(); c.moveTo(32, 30); c.lineTo(18, 58); c.moveTo(32, 30); c.lineTo(46, 58); c.moveTo(32, 30); c.lineTo(32, 60); c.stroke();
    c.save(); c.translate(32, 22); c.rotate(-0.6);
    c.fillStyle = '#d8d0c0'; rr(c, -22, -6, 48, 12, 4); c.fill(); c.fillStyle = '#c9a227'; c.fillRect(-22, -6, 5, 12); c.fillRect(20, -7, 7, 14);
    c.restore();
  },
  globe(c) { c.fillStyle = '#3a3036'; c.fillRect(12, 10, 8, 18); c.fillRect(6, 26, 20, 4); c.fillStyle = '#3f7fd0'; c.beginPath(); c.arc(16, 2, 11, 0, TAU); c.fill(); c.fillStyle = '#4caa5a'; c.beginPath(); c.ellipse(12, -1, 4, 6, 0.4, 0, TAU); c.ellipse(20, 5, 4, 3, 0, 0, TAU); c.fill(); c.strokeStyle = '#c9a227'; c.lineWidth = 1.5; c.beginPath(); c.arc(16, 2, 13, -1.2, 1.9); c.stroke(); },
  komodo(c) {
    c.fillStyle = '#4a3a28'; rr(c, 0, 0, 128, 96, 6); c.fill();
    c.fillStyle = '#d8c08a'; rr(c, 4, 4, 120, 88, 4); c.fill();
    c.fillStyle = '#c4a870'; for (let i = 0; i < 20; i++) { c.beginPath(); c.arc(8 + hashN(i, 1) * 112, 8 + hashN(i, 2) * 80, 2 + hashN(i, 3) * 4, 0, TAU); c.fill(); }
    c.fillStyle = '#6b8a3a'; c.beginPath(); c.arc(16, 18, 10, 0, TAU); c.arc(108, 76, 12, 0, TAU); c.fill();
    // komodo
    c.save(); c.translate(62, 52); c.rotate(-0.2);
    c.fillStyle = '#6a6a50'; c.beginPath(); c.moveTo(-44, 6); c.quadraticCurveTo(-20, -4, 0, -8); c.quadraticCurveTo(24, -12, 38, -4); c.quadraticCurveTo(44, 0, 38, 4); c.quadraticCurveTo(24, 10, 0, 8); c.quadraticCurveTo(-20, 8, -44, 6); c.fill();
    c.fillStyle = '#585840'; for (const [lx, ly] of [[-10, -8], [14, -10], [-10, 8], [14, 9]]) { c.beginPath(); c.ellipse(lx, ly + (ly < 0 ? -4 : 4), 4, 6, 0, 0, TAU); c.fill(); }
    c.fillStyle = '#e8a030'; c.beginPath(); c.moveTo(42, 0); c.lineTo(52, -2); c.lineTo(50, 0); c.lineTo(52, 2); c.fill();
    c.fillStyle = '#111'; c.beginPath(); c.arc(32, -4, 1.2, 0, TAU); c.fill();
    c.restore();
    glass(c, 0, -10, 128, 106);
  },
  aquarium(c) {
    c.fillStyle = '#20242c'; c.fillRect(0, 34, 160, 30);
    const g = c.createLinearGradient(0, -30, 0, 40); g.addColorStop(0, '#2a8ac0'); g.addColorStop(1, '#0d3a5c');
    c.fillStyle = g; c.fillRect(4, -30, 152, 66);
    c.fillStyle = '#d8c08a'; c.fillRect(4, 28, 152, 8);
    c.fillStyle = '#2e9a55'; for (let i = 0; i < 9; i++) { const x = 10 + i * 17; c.beginPath(); c.moveTo(x, 30); c.quadraticCurveTo(x + 6, 10, x - 2, -4 + (i % 3) * 8); c.lineTo(x + 3, 30); c.fill(); }
    const fish = [['#ef7d2c', 40, 0], ['#e8bf2e', 90, -14], ['#ec6fa8', 120, 10], ['#5ac8fa', 60, 16]];
    for (const [col, x, y] of fish) { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, 6, 3.5, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(x - 5, y); c.lineTo(x - 10, y - 4); c.lineTo(x - 10, y + 4); c.fill(); }
    c.fillStyle = 'rgba(255,255,255,0.5)'; for (let i = 0; i < 8; i++) { c.beginPath(); c.arc(140 + Math.sin(i) * 3, 20 - i * 6, 1.4, 0, TAU); c.fill(); }
    glass(c, 4, -30, 152, 66);
    c.fillStyle = '#2a2e38'; c.fillRect(0, -34, 160, 5);
  },
  rhino(c) {
    c.fillStyle = '#4a4550'; rr(c, 2, 26, 92, 36, 4); c.fill();
    c.fillStyle = '#8a8590'; c.beginPath(); c.ellipse(46, 18, 32, 18, 0, 0, TAU); c.fill();
    c.beginPath(); c.ellipse(80, 12, 14, 11, 0.2, 0, TAU); c.fill();
    c.fillStyle = '#6a6570'; c.fillRect(24, 26, 9, 16); c.fillRect(56, 26, 9, 16);
    c.fillStyle = '#d8d0c0'; c.beginPath(); c.moveTo(88, 6); c.lineTo(94, -6); c.lineTo(92, 10); c.fill();
    c.fillStyle = '#222'; c.beginPath(); c.arc(80, 8, 1.6, 0, TAU); c.fill();
  },
  tree(c) {
    c.fillStyle = 'rgba(0,0,0,0.3)'; c.beginPath(); c.ellipse(32, 54, 26, 9, 0, 0, TAU); c.fill();
    c.fillStyle = '#5a3d24'; c.fillRect(28, 20, 9, 38);
    const cols = ['#24502a', '#2e6233', '#3a7a3d'];
    [[32, -20, 30], [16, 0, 20], [48, 0, 20], [32, 6, 22]].forEach(([x, y, r], i) => { c.fillStyle = cols[i % 3]; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); });
    c.fillStyle = 'rgba(160,220,140,0.25)'; c.beginPath(); c.arc(24, -28, 12, 0, TAU); c.fill();
  },
  plant(c) {
    c.fillStyle = '#7a4b2a'; c.beginPath(); c.moveTo(8, 14); c.lineTo(24, 14); c.lineTo(22, 30); c.lineTo(10, 30); c.fill();
    c.fillStyle = '#2e7a3a';
    for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.42; c.beginPath(); c.ellipse(16 + Math.cos(a) * 9, 6 + Math.sin(a) * 12, 4, 10, a + Math.PI / 2, 0, TAU); c.fill(); }
    c.fillStyle = '#3d9a4a'; c.beginPath(); c.ellipse(16, -2, 4, 12, 0, 0, TAU); c.fill();
  },
  rafflesia(c) {
    c.fillStyle = '#2a4a24'; rr(c, 0, 4, 64, 58, 8); c.fill();
    c.fillStyle = '#b8342e';
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - Math.PI / 2; c.beginPath(); c.ellipse(32 + Math.cos(a) * 15, 30 + Math.sin(a) * 13, 12, 9, a, 0, TAU); c.fill(); }
    c.fillStyle = '#f0e0d0'; for (let i = 0; i < 18; i++) { const a = i * 2.3; c.beginPath(); c.arc(32 + Math.cos(a) * (8 + (i % 3) * 5), 30 + Math.sin(a) * (7 + (i % 3) * 4), 1.6, 0, TAU); c.fill(); }
    c.fillStyle = '#5a1a18'; c.beginPath(); c.arc(32, 30, 8, 0, TAU); c.fill();
  },
  gamelan(c) {
    c.fillStyle = '#5a2e18'; rr(c, 0, 6, 128, 54, 4); c.fill();
    c.fillStyle = '#7a3e20'; c.fillRect(4, 10, 120, 6);
    for (let i = 0; i < 7; i++) { c.fillStyle = '#d4a52e'; c.beginPath(); c.arc(16 + i * 16, 26, 6.5, 0, TAU); c.fill(); c.fillStyle = '#9a7418'; c.beginPath(); c.arc(16 + i * 16, 26, 2.5, 0, TAU); c.fill(); }
    for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? '#c9a227' : '#e2bf4a'; c.fillRect(10 + i * 12, 40, 9, 14); }
    c.fillStyle = '#c9a227'; c.fillRect(2, -10, 4, 18); c.fillRect(122, -10, 4, 18); c.fillRect(2, -12, 124, 3);
  },
  borobudur(c) {
    c.fillStyle = '#2d2a2e'; c.fillRect(0, 10, 96, 86);
    const lv = [[6, 84, 84, 14], [14, 70, 68, 14], [22, 56, 52, 14], [30, 44, 36, 12]];
    lv.forEach(([x, y, w, h], i) => { c.fillStyle = i % 2 ? '#8a8478' : '#9a9488'; c.fillRect(x, y - 16, w, h); c.fillStyle = 'rgba(0,0,0,0.2)'; c.fillRect(x, y - 4, w, 2); });
    c.fillStyle = '#a8a294'; c.beginPath(); c.arc(48, 22, 12, Math.PI, TAU); c.fill(); c.fillRect(46, -2, 4, 14);
    for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(28 + i * 10, 38, 3.5, Math.PI, TAU); c.fill(); }
    glass(c, 2, -18, 92, 110);
  },
  wayang(c) {
    c.fillStyle = '#3a2410'; c.fillRect(6, 14, 52, 14); c.fillStyle = '#5a3418'; c.fillRect(30, -44, 4, 60);
    c.fillStyle = '#c9842a';
    c.beginPath(); c.moveTo(32, -40); c.quadraticCurveTo(46, -36, 42, -20); c.lineTo(48, 0); c.lineTo(36, 6); c.lineTo(28, 6); c.lineTo(18, -6); c.quadraticCurveTo(20, -30, 32, -40); c.fill();
    c.fillStyle = '#1a1a1a'; c.beginPath(); c.moveTo(38, -38); c.lineTo(50, -34); c.lineTo(40, -32); c.fill();
    c.strokeStyle = '#7a3a12'; c.lineWidth = 1; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(32, -16 + i * 4, 6 - i * 0.6, 0, Math.PI); c.stroke(); }
    c.strokeStyle = '#2a1a0a'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(20, -14); c.lineTo(10, 10); c.moveTo(44, -10); c.lineTo(54, 12); c.stroke();
  },
  batik(c) {
    c.fillStyle = '#4a2a14'; c.fillRect(4, -40, 4, 66); c.fillRect(56, -40, 4, 66); c.fillRect(2, -42, 60, 4);
    c.fillStyle = '#6a3a1a'; c.fillRect(10, -36, 44, 50);
    c.strokeStyle = '#e8c98a'; c.lineWidth = 1.2;
    for (let yy = 0; yy < 4; yy++) for (let xx = 0; xx < 3; xx++) { const cx = 17 + xx * 15, cy = -28 + yy * 12; c.beginPath(); c.arc(cx, cy, 5, 0, TAU); c.stroke(); c.beginPath(); c.moveTo(cx - 5, cy); c.lineTo(cx + 5, cy); c.moveTo(cx, cy - 5); c.lineTo(cx, cy + 5); c.stroke(); }
    c.fillStyle = '#2a1a0a'; c.fillRect(10, 12, 44, 3);
  },
  panel(c, p) {
    c.fillStyle = '#5a2028'; c.fillRect(4, -28, 24, 188);
    c.fillStyle = '#3a141a'; c.fillRect(4, -34, 24, 8);
    c.fillStyle = '#7a3038'; c.fillRect(4, -26, 4, 186);
    for (let i = 0; i < 3; i++) paintingMini(c, 7, 4 + i * 52, 18, 30, (p.art || 1) * 7 + i);
  },
  bench(c) { c.fillStyle = '#4a3220'; c.fillRect(6, 18, 4, 10); c.fillRect(54, 18, 4, 10); c.fillStyle = '#7a5434'; rr(c, 2, 6, 60, 14, 3); c.fill(); c.fillStyle = '#8f6844'; c.fillRect(4, 8, 56, 3); },
  table(c) { c.fillStyle = '#3a2a1e'; c.fillRect(14, 12, 4, 16); c.fillStyle = '#e8e2d6'; c.beginPath(); c.ellipse(16, 10, 13, 9, 0, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(12, 9, 3, 0, TAU); c.fill(); c.fillStyle = '#6a3a1a'; c.beginPath(); c.arc(12, 9, 1.8, 0, TAU); c.fill(); c.fillStyle = '#d23a3f'; c.fillRect(19, 5, 2, 6); },
  chair(c) { c.fillStyle = '#5a3a24'; c.fillRect(9, 10, 14, 4); c.fillRect(9, 14, 2, 10); c.fillRect(21, 14, 2, 10); c.fillStyle = '#7a5434'; rr(c, 8, 12, 16, 8, 2); c.fill(); c.fillStyle = '#4a2e1a'; c.fillRect(9, 0, 14, 4); },
  counter(c) {
    c.fillStyle = '#5a3a24'; c.fillRect(0, 4, 192, 28);
    c.fillStyle = '#e8e0d0'; c.fillRect(0, -2, 192, 8);
    c.fillStyle = '#3a3a40'; rr(c, 14, -20, 22, 20, 3); c.fill(); c.fillStyle = '#d23a3f'; c.fillRect(18, -16, 6, 3); c.fillStyle = '#222'; c.fillRect(22, -6, 8, 4);
    for (let i = 0; i < 5; i++) { c.fillStyle = ['#e8bf2e', '#ec6fa8', '#8a5a34', '#ef7d2c', '#fff'][i]; c.beginPath(); c.arc(70 + i * 16, -6, 5, Math.PI, TAU); c.fill(); }
    c.fillStyle = 'rgba(200,230,255,0.25)'; c.fillRect(60, -16, 90, 12);
    c.fillStyle = '#2a2a30'; c.fillRect(165, -14, 16, 12); c.fillStyle = '#5ac8fa'; c.fillRect(167, -12, 12, 6);
  },
  buffet(c, p) {
    c.fillStyle = '#eae6dc'; c.fillRect(0, 0, 128, 24);
    c.fillStyle = '#c9a227'; c.fillRect(0, 20, 128, 4);
    c.fillStyle = '#d8d2c4'; for (let i = 0; i < 6; i++) c.fillRect(i * 22 + 4, 22, 2, 8);
    if (p.food) {
      const items = [['#c0c4cc', '#8a5a34'], ['#c0c4cc', '#e8bf2e'], ['#c0c4cc', '#d23a3f'], ['#c0c4cc', '#2e9a55'], ['#c0c4cc', '#ef7d2c']];
      items.forEach(([pl, f], i) => { const x = 14 + i * 25; c.fillStyle = pl; c.beginPath(); c.ellipse(x, 8, 9, 5, 0, 0, TAU); c.fill(); c.fillStyle = f; c.beginPath(); c.ellipse(x, 6, 6, 3.5, 0, 0, TAU); c.fill(); });
      c.fillStyle = 'rgba(255,255,255,0.7)'; for (let i = 0; i < 3; i++) { c.fillRect(30 + i * 30, -10, 3, 12); c.fillStyle = 'rgba(240,200,80,0.7)'; c.fillRect(30 + i * 30, -6, 3, 8); c.fillStyle = 'rgba(255,255,255,0.7)'; }
    }
  },
  piano(c) {
    c.fillStyle = '#121216'; c.beginPath(); c.moveTo(4, 10); c.lineTo(92, 10); c.quadraticCurveTo(96, 60, 60, 60); c.quadraticCurveTo(30, 58, 4, 50); c.closePath(); c.fill();
    c.fillStyle = '#2a2a32'; c.beginPath(); c.moveTo(8, 6); c.lineTo(88, 6); c.quadraticCurveTo(92, 48, 60, 50); c.lineTo(8, 40); c.fill();
    c.fillStyle = '#f4f4f0'; c.fillRect(6, 4, 86, 8); c.fillStyle = '#111'; for (let i = 0; i < 14; i++) if (i % 7 !== 2 && i % 7 !== 6) c.fillRect(10 + i * 6, 4, 3, 5);
    c.strokeStyle = '#555'; c.lineWidth = 1; c.beginPath(); c.moveTo(40, 12); c.lineTo(76, -16); c.stroke();
  },
  podium(c) { c.fillStyle = '#5a3a24'; c.beginPath(); c.moveTo(6, 30); c.lineTo(8, 0); c.lineTo(24, 0); c.lineTo(26, 30); c.fill(); c.fillStyle = '#7a5434'; c.fillRect(4, -4, 24, 6); c.fillStyle = '#c9a227'; c.beginPath(); c.arc(16, 14, 5, 0, TAU); c.fill(); c.strokeStyle = '#222'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(16, -4); c.lineTo(20, -18); c.stroke(); c.fillStyle = '#333'; c.beginPath(); c.arc(20, -19, 2.5, 0, TAU); c.fill(); },
  desk(c, p) {
    c.fillStyle = '#4a3220'; c.fillRect(0, 4, 96, 26); c.fillStyle = '#6a4a30'; c.fillRect(0, 0, 96, 8);
    if (p.computer) { c.fillStyle = '#1d1d22'; rr(c, 34, -18, 28, 18, 2); c.fill(); c.fillStyle = '#3a8ad0'; c.fillRect(36, -16, 24, 13); c.fillStyle = '#1d1d22'; c.fillRect(46, 0, 4, 3); }
    c.fillStyle = '#e8e2d6'; c.save(); c.translate(14, 2); c.rotate(-0.15); c.fillRect(-6, -4, 12, 8); c.restore();
    c.fillStyle = '#d23a3f'; c.fillRect(74, -4, 6, 7);
  },
  monitors(c) {
    c.fillStyle = '#16181e'; c.fillRect(0, -26, 160, 56);
    for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) {
      const x = 6 + i * 31, y = -22 + j * 22;
      c.fillStyle = '#0c0e12'; c.fillRect(x, y, 26, 18);
      c.fillStyle = (i + j) % 3 === 0 ? '#3a5a4a' : '#2a4a5a'; c.fillRect(x + 2, y + 2, 22, 14);
      c.fillStyle = 'rgba(255,255,255,0.12)'; for (let k = 0; k < 4; k++) c.fillRect(x + 2, y + 3 + k * 4, 22, 1);
      c.fillStyle = '#d23a3f'; c.fillRect(x + 20, y + 3, 2, 2);
    }
    c.fillStyle = '#2a2e38'; c.fillRect(0, 22, 160, 8);
  },
  shelf(c) {
    c.fillStyle = '#3a2618'; c.fillRect(0, -40, 96, 70);
    for (let s = 0; s < 4; s++) { c.fillStyle = '#5a3a24'; c.fillRect(2, -36 + s * 17, 92, 2); for (let b = 0; b < 12; b++) { c.fillStyle = ['#7a2433', '#24365f', '#2e6a3a', '#8a6a2a', '#5a2a6a'][(b + s * 3) % 5]; const bh = 10 + hashN(b, s) * 4; c.fillRect(4 + b * 7.5, -20 + s * 17 - bh, 6, bh); } }
  },
  safe(c) { c.fillStyle = '#3a3e48'; rr(c, 2, -14, 28, 42, 3); c.fill(); c.fillStyle = '#4a4f5c'; rr(c, 5, -11, 22, 36, 2); c.fill(); c.fillStyle = '#c0c4cc'; c.beginPath(); c.arc(16, 4, 6, 0, TAU); c.fill(); c.fillStyle = '#3a3e48'; c.beginPath(); c.arc(16, 4, 3.5, 0, TAU); c.fill(); c.fillStyle = '#c0c4cc'; c.fillRect(22, -6, 3, 8); },
  sofa(c) { c.fillStyle = '#5a1f2a'; rr(c, 2, -6, 92, 34, 6); c.fill(); c.fillStyle = '#7a2a38'; rr(c, 8, 4, 38, 18, 4); c.fill(); rr(c, 50, 4, 38, 18, 4); c.fill(); c.fillStyle = '#4a1822'; c.fillRect(2, -6, 92, 8); },
  lockers(c) { c.fillStyle = '#4a5a6a'; c.fillRect(0, -38, 96, 68); for (let i = 0; i < 4; i++) { c.fillStyle = '#5a6a7c'; c.fillRect(2 + i * 24, -36, 22, 64); c.fillStyle = '#2a323c'; for (let k = 0; k < 4; k++) c.fillRect(6 + i * 24, -30 + k * 3, 14, 1.4); c.fillStyle = '#c0c4cc'; c.fillRect(19 + i * 24, -6, 2, 6); } },
  fountain(c) {
    c.fillStyle = '#7a7a80'; c.beginPath(); c.ellipse(48, 52, 44, 36, 0, 0, TAU); c.fill();
    c.fillStyle = '#2a6a8a'; c.beginPath(); c.ellipse(48, 50, 38, 30, 0, 0, TAU); c.fill();
    c.fillStyle = 'rgba(160,220,255,0.35)'; c.beginPath(); c.ellipse(40, 44, 20, 10, 0, 0, TAU); c.fill();
    c.fillStyle = '#8a8a90'; c.fillRect(42, 10, 12, 40); c.beginPath(); c.ellipse(48, 10, 16, 6, 0, 0, TAU); c.fill();
    c.fillStyle = 'rgba(200,235,255,0.7)'; c.beginPath(); c.ellipse(48, -8, 3, 14, 0, 0, TAU); c.fill();
  },
  lamppost(c) { c.fillStyle = '#1d1d22'; c.fillRect(14, -50, 4, 76); c.fillRect(10, 24, 12, 6); c.fillStyle = '#2a2a30'; c.beginPath(); c.moveTo(8, -50); c.lineTo(24, -50); c.lineTo(20, -60); c.lineTo(12, -60); c.fill(); c.fillStyle = '#ffe6a0'; c.fillRect(11, -50, 10, 6); },
  hedge(c) { c.fillStyle = '#24502a'; rr(c, -2, -10, 36, 38, 10); c.fill(); c.fillStyle = '#2e6233'; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(4 + i * 8, -6 + (i % 2) * 3, 7, 0, TAU); c.fill(); } },
  gold(c) { for (let i = 0; i < 6; i++) { const r = Math.floor(i / 3), k = i % 3; c.fillStyle = '#e2b23a'; c.beginPath(); c.moveTo(4 + k * 8 + r * 4, 24 - r * 6); c.lineTo(10 + k * 8 + r * 4, 24 - r * 6); c.lineTo(12 + k * 8 + r * 4, 30 - r * 6); c.lineTo(2 + k * 8 + r * 4, 30 - r * 6); c.fill(); c.fillStyle = '#ffe28a'; c.fillRect(5 + k * 8 + r * 4, 24 - r * 6, 4, 1.5); } },
  pedestal(c, p) {
    c.fillStyle = '#20242c'; rr(c, 8, 10, 48, 48, 4); c.fill();
    c.fillStyle = '#c9a227'; c.fillRect(8, 10, 48, 4); c.fillRect(8, 54, 48, 4);
    c.fillStyle = '#7a2433'; c.fillRect(16, -4, 32, 14);
    if (p.broken) {
      c.fillStyle = 'rgba(200,230,255,0.7)'; for (let i = 0; i < 12; i++) { const sx = hashN(i, 9) * 64, sy = 50 + hashN(i, 4) * 20; c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx + 4, sy + 1); c.lineTo(sx + 1, sy + 4); c.fill(); }
      c.strokeStyle = 'rgba(210,235,255,0.6)'; c.lineWidth = 1; c.beginPath(); c.moveTo(12, 10); c.lineTo(12, -18); c.lineTo(20, -12); c.moveTo(52, 10); c.lineTo(52, -26); c.lineTo(44, -20); c.stroke();
    } else { drawItem(c, p.item, 32, -6, 1.6); glass(c, 12, -28, 40, 40); }
  },
  rope(c) { c.fillStyle = '#c9a227'; c.fillRect(2, 2, 3, 22); c.fillRect(27, 2, 3, 22); c.strokeStyle = '#a3172a'; c.lineWidth = 3; c.beginPath(); c.moveTo(4, 6); c.quadraticCurveTo(16, 16, 28, 6); c.stroke(); },
  fusebox(c) { c.fillStyle = '#5a6270'; rr(c, 4, -24, 24, 34, 2); c.fill(); c.fillStyle = '#3a404c'; c.fillRect(7, -20, 18, 26); c.fillStyle = '#f5c518'; c.beginPath(); c.moveTo(16, -18); c.lineTo(12, -8); c.lineTo(16, -8); c.lineTo(13, 2); c.lineTo(21, -11); c.lineTo(17, -11); c.lineTo(20, -18); c.fill(); },
  crate(c) { c.fillStyle = '#8a6a3a'; c.fillRect(2, -8, 28, 34); c.strokeStyle = '#5a4020'; c.lineWidth = 2; c.strokeRect(3, -7, 26, 32); c.beginPath(); c.moveTo(3, -7); c.lineTo(29, 25); c.stroke(); },
};
function gold() { return '#c9a227'; }

function paintingMini(c, x, y, w, h, seed) {
  c.fillStyle = '#c9a227'; c.fillRect(x - 2, y - 2, w + 4, h + 4);
  c.fillStyle = '#7a5a1a'; c.fillRect(x - 0.5, y - 0.5, w + 1, h + 1);
  paintArt(c, x, y, w, h, seed);
}
// small procedural paintings: landscape, portrait, starry, abstract, sea
function paintArt(c, x, y, w, h, seed) {
  const kind = seed % 5;
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  if (kind === 0) { // landscape
    const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#f2b880'); g.addColorStop(1, '#9ac0e8'); c.fillStyle = g; c.fillRect(x, y, w, h);
    c.fillStyle = '#4a7a4a'; c.beginPath(); c.moveTo(x, y + h); c.lineTo(x, y + h * 0.6); c.quadraticCurveTo(x + w * 0.3, y + h * 0.35, x + w * 0.6, y + h * 0.62); c.quadraticCurveTo(x + w * 0.8, y + h * 0.5, x + w, y + h * 0.58); c.lineTo(x + w, y + h); c.fill();
    c.fillStyle = '#fff6c8'; c.beginPath(); c.arc(x + w * 0.75, y + h * 0.25, w * 0.1, 0, TAU); c.fill();
  } else if (kind === 1) { // portrait
    c.fillStyle = '#3a2a22'; c.fillRect(x, y, w, h);
    c.fillStyle = '#2a1a14'; c.beginPath(); c.ellipse(x + w / 2, y + h * 0.95, w * 0.42, h * 0.32, 0, 0, TAU); c.fill();
    c.fillStyle = '#e2b28a'; c.beginPath(); c.ellipse(x + w / 2, y + h * 0.42, w * 0.2, h * 0.17, 0, 0, TAU); c.fill();
    c.fillStyle = '#1a1210'; c.beginPath(); c.ellipse(x + w / 2, y + h * 0.33, w * 0.24, h * 0.13, 0, Math.PI, TAU); c.fill();
  } else if (kind === 2) { // starry swirls
    c.fillStyle = '#1e3a7a'; c.fillRect(x, y, w, h);
    c.strokeStyle = '#7fb0f0'; c.lineWidth = Math.max(1, w / 18);
    for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(x + w * (0.3 + i * 0.25), y + h * (0.3 + (i % 2) * 0.15), w * 0.12, 0, TAU * 0.8); c.stroke(); }
    c.fillStyle = '#f2d04e'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(x + hashN(i, seed) * w, y + hashN(seed, i) * h * 0.6, w * 0.05, 0, TAU); c.fill(); }
    c.fillStyle = '#14200f'; c.beginPath(); c.moveTo(x + w * 0.15, y + h); c.quadraticCurveTo(x + w * 0.1, y + h * 0.4, x + w * 0.22, y + h * 0.3); c.quadraticCurveTo(x + w * 0.3, y + h * 0.6, x + w * 0.3, y + h); c.fill();
  } else if (kind === 3) { // abstract
    c.fillStyle = '#f0ebe0'; c.fillRect(x, y, w, h);
    c.fillStyle = '#d23a3f'; c.fillRect(x + w * 0.1, y + h * 0.1, w * 0.4, h * 0.35);
    c.fillStyle = '#2f66d0'; c.fillRect(x + w * 0.55, y + h * 0.5, w * 0.35, h * 0.4);
    c.fillStyle = '#e8bf2e'; c.fillRect(x + w * 0.1, y + h * 0.6, w * 0.3, h * 0.12);
    c.fillStyle = '#111'; c.fillRect(x + w * 0.5, y, w * 0.04, h); c.fillRect(x, y + h * 0.48, w, h * 0.03);
  } else { // sea & ship
    const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#c8d8e8'); g.addColorStop(0.55, '#8aa8c8'); g.addColorStop(0.56, '#2a5a8a'); g.addColorStop(1, '#173a5a'); c.fillStyle = g; c.fillRect(x, y, w, h);
    c.fillStyle = '#5a3a24'; c.fillRect(x + w * 0.35, y + h * 0.5, w * 0.3, h * 0.07);
    c.fillStyle = '#f4f0e6'; c.beginPath(); c.moveTo(x + w * 0.5, y + h * 0.2); c.lineTo(x + w * 0.5, y + h * 0.5); c.lineTo(x + w * 0.66, y + h * 0.48); c.fill();
  }
  c.restore();
}

/* ============================================================
   STATIC MAP RENDER (floors, walls, wall decor)
   ============================================================ */
const WALL_TOP = '#15171d';
function floorTile(c, ch, x, y, px, py) {
  const T = TILE, n = hashN(x, y);
  switch (ch) {
    case '.': { // marble checker
      c.fillStyle = (x + y) % 2 ? '#d9d2c3' : '#b8ae9b'; c.fillRect(px, py, T, T);
      c.strokeStyle = 'rgba(120,110,90,0.18)'; c.lineWidth = 1; c.beginPath(); c.moveTo(px + n * 20, py); c.quadraticCurveTo(px + 16, py + 12, px + 6 + n * 22, py + T); c.stroke();
      c.fillStyle = 'rgba(255,255,255,0.08)'; c.fillRect(px, py, T, 1);
      break;
    }
    case ':': c.fillStyle = shade('#c8a26a', (n - 0.5) * 0.1); c.fillRect(px, py, T, T); c.fillStyle = 'rgba(90,60,30,0.25)'; c.fillRect(px, py + T - 1, T, 1); c.fillRect(px + ((y % 2) ? 16 : 0), py, 1, T); break;
    case 'n': c.fillStyle = shade('#4f6a55', (n - 0.5) * 0.12); c.fillRect(px, py, T, T); c.fillStyle = 'rgba(0,0,0,0.15)'; c.fillRect(px, py + T - 1, T, 1); c.fillRect(px + T - 1, py, 1, T); break;
    case '-': c.fillStyle = '#e8e4da'; c.fillRect(px, py, T, T); c.fillStyle = '#2a2a30'; c.fillRect(px, py, 16, 16); c.fillRect(px + 16, py + 16, 16, 16); break;
    case 'g': c.fillStyle = shade('#4c525c', (n - 0.5) * 0.08); c.fillRect(px, py, T, T); c.fillStyle = 'rgba(255,255,255,0.05)'; c.fillRect(px + 2, py + 2, T - 4, T - 4); break;
    case '_': c.fillStyle = '#5a2f3a'; c.fillRect(px, py, T, T); c.fillStyle = 'rgba(255,215,140,0.08)'; c.beginPath(); c.arc(px + 16, py + 16, 6, 0, TAU); c.fill(); break;
    case '=': { c.fillStyle = shade('#8a5a34', (n - 0.5) * 0.12); c.fillRect(px, py, T, T); c.fillStyle = 'rgba(0,0,0,0.18)'; for (let i = 0; i < 4; i++) c.fillRect(px, py + i * 8 + 7, T, 1); c.fillRect(px + ((x + y) % 2 ? 10 : 22), py, 1, T); break; }
    case 'w': c.fillStyle = shade('#6a4224', (n - 0.5) * 0.12); c.fillRect(px, py, T, T); c.fillStyle = 'rgba(0,0,0,0.2)'; c.fillRect(px + (x % 2 ? 0 : 15), py, 1, T); c.fillRect(px, py + T - 1, T, 1); break;
    case 's': c.fillStyle = shade('#80745f', (n - 0.5) * 0.14); c.fillRect(px, py, T, T); c.strokeStyle = 'rgba(40,30,20,0.25)'; c.lineWidth = 1; c.strokeRect(px + 0.5, py + 0.5, T, T); if (n > 0.8) { c.beginPath(); c.moveTo(px + 4, py + 6); c.lineTo(px + 14, py + 14); c.lineTo(px + 12, py + 24); c.stroke(); } break;
    case 'k': { c.fillStyle = '#161a33'; c.fillRect(px, py, T, T); c.fillStyle = 'rgba(255,255,255,0.7)'; for (let i = 0; i < 3; i++) if (hashN(x, y, i) > 0.6) c.fillRect(px + hashN(y, x, i) * T, py + hashN(x + 9, y, i) * T, 1.2, 1.2); c.strokeStyle = 'rgba(100,130,255,0.08)'; c.strokeRect(px + 0.5, py + 0.5, T, T); break; }
    case 'm': c.fillStyle = (x + y) % 2 ? '#2e333d' : '#262a33'; c.fillRect(px, py, T, T); c.fillStyle = 'rgba(201,162,39,0.25)'; c.fillRect(px, py, T, 1); c.fillRect(px, py, 1, T); break;
    case ',': { c.fillStyle = shade('#3a6638', (n - 0.5) * 0.18); c.fillRect(px, py, T, T); c.strokeStyle = 'rgba(120,180,90,0.35)'; c.lineWidth = 1; for (let i = 0; i < 4; i++) { const gx = px + hashN(x, y, i) * T, gy = py + hashN(y, x, i) * T; c.beginPath(); c.moveTo(gx, gy); c.lineTo(gx + 1, gy - 4); c.stroke(); } break; }
    case 'p': c.fillStyle = '#5a5a5e'; c.fillRect(px, py, T, T); c.fillStyle = shade('#8a8680', (n - 0.5) * 0.15); rr(c, px + 2, py + 2, 13, 13, 3); c.fill(); rr(c, px + 17, py + 2, 13, 13, 3); c.fill(); rr(c, px + 9, py + 17, 14, 13, 3); c.fill(); break;
    default: c.fillStyle = '#333'; c.fillRect(px, py, T, T);
  }
}

function renderStatic(scale, props, doors) {
  const cv = makeCanvas(W * scale, H * scale);
  const c = cv.getContext('2d');
  c.scale(scale, scale);
  // floors
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    const ch = MAP[y][x];
    if (ch !== '#') floorTile(c, ch, x, y, x * TILE, y * TILE);
  }
  // lobby red carpet + round rug
  c.fillStyle = '#7a1424'; c.fillRect(31 * TILE + 4, 16 * TILE, 2 * TILE - 8, 16 * TILE);
  c.fillStyle = '#c9a227'; c.fillRect(31 * TILE + 4, 16 * TILE, 2, 16 * TILE); c.fillRect(33 * TILE - 6, 16 * TILE, 2, 16 * TILE);
  c.fillStyle = 'rgba(122,20,36,0.85)'; c.beginPath(); c.ellipse(31 * TILE, 24 * TILE, 4.2 * TILE, 3.2 * TILE, 0, 0, TAU); c.fill();
  c.strokeStyle = '#c9a227'; c.lineWidth = 2; c.beginPath(); c.ellipse(31 * TILE, 24 * TILE, 3.9 * TILE, 2.9 * TILE, 0, 0, TAU); c.stroke();
  // office rug, nusantara batik rug, egypt rug
  c.fillStyle = 'rgba(30,50,90,0.6)'; rr(c, 38 * TILE, 38 * TILE, 5 * TILE, 3 * TILE, 6); c.fill();
  c.fillStyle = 'rgba(90,40,10,0.6)'; rr(c, 49 * TILE, 37 * TILE, 7 * TILE, 6 * TILE, 4); c.fill();
  c.strokeStyle = 'rgba(232,201,138,0.5)'; c.lineWidth = 2; c.strokeRect(49 * TILE + 6, 37 * TILE + 6, 7 * TILE - 12, 6 * TILE - 12);
  // space hall: orbit rings on floor
  c.strokeStyle = 'rgba(120,150,255,0.18)'; c.lineWidth = 2;
  for (let i = 1; i < 4; i++) { c.beginPath(); c.ellipse(32.5 * TILE, 7.5 * TILE, i * 2.6 * TILE, i * 1.6 * TILE, 0, 0, TAU); c.stroke(); }
  // garden puddles
  c.fillStyle = 'rgba(120,160,200,0.25)';
  [[61, 6], [69, 14], [62, 36], [67, 43], [60, 27]].forEach(([x, y]) => { c.beginPath(); c.ellipse(x * TILE + 16, y * TILE + 16, 22, 9, 0, 0, TAU); c.fill(); });

  // walls
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    if (MAP[y][x] !== '#') continue;
    const px = x * TILE, py = y * TILE;
    const below = tileAt(x, y + 1);
    c.fillStyle = WALL_TOP; c.fillRect(px, py, TILE, TILE);
    // subtle top texture
    c.fillStyle = 'rgba(255,255,255,0.03)'; if ((x + y) % 2) c.fillRect(px, py, TILE, TILE);
    if (below !== '#') {
      const r = roomAtPx(px + 16, py + 48);
      const wc = r ? r.wall : '#555';
      const face = 22;
      const g = c.createLinearGradient(0, py + TILE - face, 0, py + TILE);
      g.addColorStop(0, shade(wc, 0.08)); g.addColorStop(1, shade(wc, -0.25));
      c.fillStyle = g; c.fillRect(px, py + TILE - face, TILE, face);
      c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(px, py + TILE - 3, TILE, 3);
      c.fillStyle = 'rgba(255,255,255,0.12)'; c.fillRect(px, py + TILE - face, TILE, 1.5);
      if (r && r.outside) { c.fillStyle = 'rgba(0,0,0,0.25)'; for (let i = 0; i < 3; i++) c.fillRect(px, py + TILE - face + 6 + i * 6, TILE, 1); }
      else if (r && (r.id === 'lobby' || r.id === 'gallery' || r.id === 'office')) { c.fillStyle = 'rgba(255,215,120,0.18)'; c.fillRect(px, py + TILE - 9, TILE, 2); }
    }
    // edge outline toward floor
    c.fillStyle = 'rgba(255,255,255,0.06)';
    if (tileAt(x - 1, y) !== '#') c.fillRect(px, py, 2, TILE);
    if (tileAt(x + 1, y) !== '#') c.fillRect(px + TILE - 2, py, 2, TILE);
    if (tileAt(x, y - 1) !== '#') c.fillRect(px, py, TILE, 2);
  }
  // wall paintings in gallery (north wall y=15) and lobby portraits
  const wallArt = [[44, 15, 2, 0], [47, 15, 2, 2], [50, 15, 3, 4], [54, 15, 2, 1], [57, 15, 1, 3], [20, 15, 2, 1], [37, 15, 2, 0], [3, 15, 2, 3], [12, 15, 2, 2]];
  for (const [x, y, w, k] of wallArt) {
    if (tileAt(x, y + 1) === '#') continue;
    const px = x * TILE + 4, py = y * TILE + 9, pw = w * TILE - 8, ph = 18;
    c.fillStyle = 'rgba(0,0,0,0.4)'; c.fillRect(px + 2, py + 3, pw, ph);
    c.fillStyle = '#c9a227'; c.fillRect(px - 2, py - 2, pw + 4, ph + 4);
    paintArt(c, px, py, pw, ph, k * 3 + x);
  }
  // nusantara: batik wall cloth, egypt hieroglyph band
  for (let x = 1; x <= 16; x++) if (tileAt(x, 16) !== '#') { c.fillStyle = 'rgba(60,40,15,0.45)'; for (let i = 0; i < 3; i++) c.fillRect(x * TILE + 4 + i * 9, 15 * TILE + 16, 4, 6); }
  // exit signs above every open doorway
  for (const d of DOOR_DEFS) {
    if (d.h === 1) { const px = (d.x + d.w / 2) * TILE, py = d.y * TILE - 2; c.fillStyle = '#0e3a1e'; c.fillRect(px - 9, py - 6, 18, 8); c.fillStyle = '#4cff8a'; c.font = 'bold 6px sans-serif'; c.fillText('EXIT', px - 7, py); }
  }
  return cv;
}

/* ---------- prop sprite cache ---------- */
function propSprite(p, scale) {
  const t = PROP_TYPES[p.type];
  const pad = 14;
  const w = t.w * TILE + pad * 2, h = t.h * TILE + t.top + pad;
  const cv = makeCanvas(w * scale, h * scale);
  const c = cv.getContext('2d');
  c.scale(scale, scale);
  c.translate(pad, t.top);
  PROP_DRAW[p.type](c, p);
  return { cv, ox: -pad, oy: -t.top, w, h };
}

/* ---------- lights ---------- */
// returns list of { x, y, r, col, a, power, kind }
function museumLights(props) {
  const L = [];
  const add = (x, y, r, col, a, o = {}) => L.push(Object.assign({ x, y, r, col, a, power: true }, o));
  // lobby chandeliers
  [[24, 21], [31, 20], [38, 21], [24, 27], [38, 27], [31, 26]].forEach(([x, y]) => add(x * TILE, y * TILE, 230, '#ffd89a', 0.95, { kind: 'chandelier' }));
  for (const p of props) {
    const t = PROP_TYPES[p.type];
    const cx = (p.x + t.w / 2) * TILE, cy = (p.y + t.h / 2) * TILE;
    if (p.type === 'case' || p.type === 'pedestal') add(cx, cy - 6, 70, '#ffe2b0', 0.9, { kind: 'spot' });
    else if (p.type === 'aquarium') add(cx, cy, 130, '#5ac8fa', 0.6);
    else if (p.type === 'monitors') add(cx, cy + 20, 120, '#7fb7ff', 0.7, { kind: 'screen' });
    else if (p.type === 'lamppost') add(cx, cy - 40, 150, '#ffd890', 0.85, { kind: 'lamp' });
    else if (p.type === 'planet' || p.type === 'rocket') add(cx, cy, 90, '#9ab0ff', 0.5);
    else if (['statue', 'pyramid', 'borobudur', 'komodo', 'trex', 'gamelan', 'wayang', 'batik', 'panel', 'sarcophagus', 'rhino', 'trike'].includes(p.type)) add(cx, cy, p.type === 'trex' ? 200 : 100, '#ffe6c0', 0.6, { kind: 'spot' });
    else if (p.type === 'counter') add(cx, cy, 160, '#ffcf8a', 0.7);
    else if (p.type === 'plaque') add(cx, cy, 34, '#ffe6c0', 0.5);
  }
  // cafe pendants, office lamp, security
  [[21, 38], [25, 38], [21, 42], [25, 42]].forEach(([x, y]) => add(x * TILE, y * TILE, 90, '#ffcf8a', 0.7));
  add(41 * TILE, 35 * TILE, 120, '#ffd89a', 0.8); add(32 * TILE, 40 * TILE, 110, '#cfe0ff', 0.55);
  // emergency exit signs (stay on during power cut)
  for (const d of DOOR_DEFS) if (d.h === 1) add((d.x + d.w / 2) * TILE, d.y * TILE, 70, '#4cff8a', 0.45, { power: false, kind: 'exit' });
  return L;
}
