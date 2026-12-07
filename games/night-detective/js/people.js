'use strict';
/* ============================================================
   PEOPLE: attributes, random people, sprites, portraits
   ============================================================ */

const ATTR_VALUES = {
  gender:  ['m', 'f'],
  height:  ['short', 'medium', 'tall'],
  hair:    ['black', 'brown', 'blond', 'red', 'gray', 'bald'],
  glasses: ['yes', 'no'],
  hat:     ['none', 'cap', 'beret', 'fedora'],
  coat:    ['red', 'blue', 'green', 'yellow', 'purple', 'white', 'orange', 'pink'],
  neck:    ['none', 'scarf', 'tie'],
  bag:     ['none', 'backpack', 'briefcase', 'camera'],
  shoes:   ['sneakers', 'boots', 'loafers'],
};
const ATTR_KEYS = Object.keys(ATTR_VALUES);
const ATTR_ICON = {
  gender: '\u{1F464}', height: '\u{1F4CF}', hair: '\u{1F487}', glasses: '\u{1F453}', hat: '\u{1F3A9}',
  coat: '\u{1F9E5}', neck: '\u{1F454}', bag: '\u{1F45C}', shoes: '\u{1F45E}',
};
const ATTR_NAME = { gender: 'Gender', height: 'Height', hair: 'Hair', glasses: 'Glasses', hat: 'Hat', coat: 'Coat', neck: 'Neck', bag: 'Carrying', shoes: 'Shoes' };

const HAIR_COLORS = { black: '#221d1f', brown: '#6b4224', blond: '#e5bf62', red: '#c2481f', gray: '#b9b9c0' };
const COAT_COLORS = { red: '#d23a3f', blue: '#2f66d0', green: '#2e9a55', yellow: '#e8bf2e', purple: '#8150c4', white: '#e9edf2', orange: '#ef7d2c', pink: '#ec6fa8', navy: '#24365f', teal: '#1f8a8a', chef: '#f6f6f2', vest: '#f26b1d', gray: '#7b8290', black: '#2a2a30', maroon: '#7a2433' };
const SKINS = ['#f6d3b3', '#eabf98', '#d29a6c', '#b07a4f', '#8a5a3a', '#6a4129'];
const PANTS = ['#2b2f3a', '#3a3228', '#1f2a44', '#3b3b40'];
const SCARF_COLORS = ['#c73b3b', '#f1e3c4', '#3b6fc7', '#2f8a4f', '#e09a2c', '#6a3fa0'];
const HAIR_STYLES = { m: ['short', 'spiky', 'side', 'curly'], f: ['long', 'bob', 'bun', 'ponytail'] };

const ID_WORD = {
  black: 'hitam', brown: 'cokelat', blond: 'pirang', red: 'merah', gray: 'abu-abu', white: 'putih', blue: 'biru',
  green: 'hijau', yellow: 'kuning', purple: 'ungu', orange: 'oranye', pink: 'merah muda',
};

function validPerson(p) {
  if (p.hair === 'bald' && (p.gender === 'f' || p.hat !== 'none')) return false;
  return true;
}
function cosmetics(p) {
  p.skin = pick(SKINS);
  p.style = p.hair === 'bald' ? 'bald' : pick(HAIR_STYLES[p.gender]);
  p.pants = pick(PANTS);
  p.scarfColor = pick(SCARF_COLORS);
  p.tieColor = pick(['#7a1f2b', '#1e2b52', '#2a2a2a', '#5b2a7a']);
  return p;
}
function fixCosmetics(p) {
  if (p.hair === 'bald') p.style = 'bald';
  else if (p.style === 'bald' || !HAIR_STYLES[p.gender].includes(p.style)) p.style = pick(HAIR_STYLES[p.gender]);
}
function randomPerson() {
  let p;
  do {
    p = {};
    for (const k of ATTR_KEYS) p[k] = pick(ATTR_VALUES[k]);
  } while (!validPerson(p));
  return cosmetics(p);
}
function sameLook(a, b) { return ATTR_KEYS.every((k) => a[k] === b[k]); }

/* ---------- names & jobs ---------- */
const NAMES_M = ['Arif Wicaksono', 'Daniel Brooks', 'Hendra Gunawan', 'Lucas Moreau', 'Raka Pratama', 'Kenji Sato', 'Omar Haddad', 'Bayu Saputra', 'Victor Hale', 'Dimas Aditya', 'Marco Rossi', 'Yusuf Rahman', 'Felix Wagner', 'Andre Santoso', 'Liam Carter', 'Reza Mahendra', 'Hugo Lambert', 'Taufik Hidayat'];
const NAMES_F = ['Sari Lestari', 'Emily Clarke', 'Dewi Anggraini', 'Sofia Martinez', 'Nadia Putri', 'Mei Lin', 'Laila Hassan', 'Rina Kusuma', 'Olivia Grant', 'Ayu Pramesti', 'Chloe Dubois', 'Intan Permata', 'Hannah Becker', 'Citra Maharani', 'Grace Turner', 'Maya Wulandari', 'Isabel Costa', 'Putri Ramadhani'];
const JOBS = ['Art collector', 'Journalist', 'Architect', 'Food blogger', 'Professor', 'Banker', 'Photographer', 'Fashion designer', 'Pianist', 'Engineer', 'Doctor', 'Film director', 'Novelist', 'Pilot', 'Diplomat', 'Tech founder', 'Museum donor', 'Travel vlogger', 'Lawyer', 'Chef'];
const ALIBIS = [
  ['I was eating satay at the buffet', 'Saya sedang makan sate di meja prasmanan'],
  ['I was talking to the pianist', 'Saya sedang berbicara dengan pianis'],
  ['I was taking photos of the chandelier', 'Saya sedang memotret lampu gantung'],
  ['I was looking at the old maps', 'Saya sedang melihat peta-peta kuno'],
  ['I was dancing near the stage', 'Saya sedang berdansa di dekat panggung'],
  ['I was making a phone call outside the restroom', 'Saya sedang menelepon di luar toilet'],
  ['I was drinking orange juice with the mayor', 'Saya sedang minum jus jeruk bersama wali kota'],
  ['I was reading the plaques about Borobudur', 'Saya sedang membaca papan informasi tentang Borobudur'],
  ['I was waiting in line for the restroom', 'Saya sedang mengantre di toilet'],
  ['I was giving an interview to a reporter', 'Saya sedang diwawancarai seorang wartawan'],
  ['I was looking for my lost earring', 'Saya sedang mencari anting saya yang hilang'],
  ['I was listening to the welcome speech', 'Saya sedang mendengarkan pidato sambutan'],
];

/* ============================================================
   SPRITE (top-down, 4 directions). Origin = feet.
   ============================================================ */
const LEG_LEN = { short: 9, medium: 12, tall: 16 };
const TORSO_LEN = { short: 13, medium: 15, tall: 18 };
function bodyMetrics(p) {
  const legs = LEG_LEN[p.height] || 12, torso = TORSO_LEN[p.height] || 15;
  const hip = -legs - 2, sh = hip - torso, headY = sh - 8;
  return { legs, torso, hip, sh, headY, top: headY - 11 };
}
function coatColor(p) { return COAT_COLORS[p.coat] || p.coat || '#888'; }

function drawShoe(c, x, y, p, side) {
  const t = p.shoes;
  if (t === 'boots') {
    c.fillStyle = '#6a4326'; rr(c, x - 3, y - 7, 6, 7, 1.5); c.fill();
    c.fillStyle = '#4a2d18'; c.fillRect(x - 3, y - 1.2, 6, 1.2);
  } else if (t === 'sneakers') {
    c.fillStyle = '#f4f4f4'; rr(c, x - 3.2, y - 3.6, 6.4, 3.6, 1.6); c.fill();
    c.fillStyle = '#c7ccd6'; c.fillRect(x - 3.2, y - 1, 6.4, 1);
    c.fillStyle = side ? '#e04848' : '#4a78d8'; c.fillRect(x - 1.5, y - 3, 3, 0.9);
  } else {
    c.fillStyle = '#1b1b20'; rr(c, x - 3, y - 3, 6, 3, 1.4); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(x - 1.6, y - 2.6, 1.8, 0.8);
  }
}

function hairBack(c, p, m, dir) {
  if (p.style === 'hijab') {
    c.fillStyle = p.hijabColor || '#4a6fa5';
    rr(c, -10.5, m.headY - 4, 21, 18, 7); c.fill();
    return;
  }
  const hc = HAIR_COLORS[p.hair];
  if (!hc) return;
  c.fillStyle = hc;
  if (p.style === 'long') { rr(c, -10, m.headY - 4, 20, 17 + (dir === 'up' ? 3 : 0), 6); c.fill(); }
  if (p.style === 'ponytail' && dir !== 'down') {
    c.beginPath(); c.ellipse(dir === 'up' ? 0 : -8, m.headY + 4, 3.5, 7, dir === 'up' ? 0 : 0.4, 0, TAU); c.fill();
  }
}

function drawHead(c, p, m, dir, o) {
  const hy = m.headY, skin = p.skin;
  const hc = HAIR_COLORS[p.hair] || '#000';
  const side = dir === 'left' || dir === 'right';
  // neck
  c.fillStyle = shade(skin, -0.12); c.fillRect(-2.5, hy + 6, 5, 4);
  // head
  c.fillStyle = skin;
  c.beginPath(); c.ellipse(0, hy, 9, 9.2, 0, 0, TAU); c.fill();
  // ears
  if (!side && p.style !== 'hijab') {
    c.beginPath(); c.ellipse(-9, hy + 1, 1.8, 2.4, 0, 0, TAU); c.ellipse(9, hy + 1, 1.8, 2.4, 0, 0, TAU); c.fill();
  } else if (side && p.style !== 'hijab') {
    c.beginPath(); c.ellipse(-1.5, hy + 1, 1.8, 2.4, 0, 0, TAU); c.fill();
  }
  // hijab frame
  if (p.style === 'hijab') {
    c.fillStyle = p.hijabColor || '#4a6fa5';
    c.beginPath(); c.ellipse(0, hy - 1, 10.5, 10.6, 0, Math.PI * 0.95, Math.PI * 2.05); c.fill();
    if (dir === 'up') { c.beginPath(); c.ellipse(0, hy, 10.5, 10.5, 0, 0, TAU); c.fill(); }
    else if (side) { c.beginPath(); c.ellipse(-3, hy + 1, 8, 10, 0, 0, TAU); c.fill(); }
    else { c.beginPath(); c.moveTo(-10, hy); c.quadraticCurveTo(-9, hy + 12, 0, hy + 13); c.quadraticCurveTo(9, hy + 12, 10, hy); c.lineTo(7.5, hy + 2); c.quadraticCurveTo(0, hy + 14, -7.5, hy + 2); c.closePath(); c.fill(); }
  }
  // face
  if (dir === 'down') {
    const blink = o.blink ? 0.4 : 2.2;
    c.fillStyle = '#26201f';
    c.beginPath(); c.ellipse(-3.4, hy + 1.2, 1.3, blink / 2 + 0.2, 0, 0, TAU); c.ellipse(3.4, hy + 1.2, 1.3, blink / 2 + 0.2, 0, 0, TAU); c.fill();
    if (!o.blink) { c.fillStyle = '#fff'; c.fillRect(-3.1, hy + 0.3, 0.8, 0.8); c.fillRect(3.7, hy + 0.3, 0.8, 0.8); }
    c.fillStyle = 'rgba(230,90,90,0.25)';
    c.beginPath(); c.ellipse(-5.5, hy + 4, 1.8, 1.1, 0, 0, TAU); c.ellipse(5.5, hy + 4, 1.8, 1.1, 0, 0, TAU); c.fill();
    c.strokeStyle = shade(skin, -0.45); c.lineWidth = 0.9; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-1.4, hy + 5.4); c.quadraticCurveTo(0, hy + 6.3, 1.4, hy + 5.4); c.stroke();
  } else if (side) {
    c.fillStyle = '#26201f';
    c.beginPath(); c.ellipse(5, hy + 1, 1.1, o.blink ? 0.3 : 1.2, 0, 0, TAU); c.fill();
    c.fillStyle = skin; c.beginPath(); c.ellipse(8.6, hy + 2.6, 1.6, 1.4, 0, 0, TAU); c.fill();
  }
  // hair
  if (p.style !== 'hijab' && p.hair !== 'bald') {
    c.fillStyle = hc;
    if (dir === 'up') {
      c.beginPath(); c.ellipse(0, hy - 0.5, 9.6, 9.8, 0, 0, TAU); c.fill();
      if (p.style === 'bun') { c.beginPath(); c.arc(0, hy - 9, 4, 0, TAU); c.fill(); }
      if (p.style === 'bob' || p.style === 'long') { rr(c, -9.8, hy - 2, 19.6, 11, 4); c.fill(); }
    } else if (side) {
      c.beginPath(); c.ellipse(-1.5, hy - 1.5, 9.4, 8.8, 0, Math.PI * 0.85, Math.PI * 2.15); c.fill();
      c.beginPath(); c.ellipse(-4, hy + 1, 6, 7.5, 0, 0, TAU); c.fill();
      if (p.style === 'spiky') { c.beginPath(); c.moveTo(-6, hy - 7); c.lineTo(-2, hy - 13); c.lineTo(1, hy - 8); c.lineTo(5, hy - 12); c.lineTo(6, hy - 6); c.fill(); }
      if (p.style === 'bun') { c.beginPath(); c.arc(-5, hy - 7, 3.8, 0, TAU); c.fill(); }
      if (p.style === 'bob') { rr(c, -9, hy - 2, 10, 10, 4); c.fill(); }
      if (p.style === 'long') { rr(c, -9.5, hy - 2, 9, 16, 4); c.fill(); }
      if (p.style === 'curly') { for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(-8 + i * 3.4, hy - 7 + Math.abs(i - 2) * 1.2, 3, 0, TAU); c.fill(); } }
    } else {
      // front
      c.beginPath(); c.ellipse(0, hy - 1.5, 9.6, 8.6, 0, Math.PI, Math.PI * 2); c.fill();
      c.fillRect(-9.6, hy - 2, 2.6, 5); c.fillRect(7, hy - 2, 2.6, 5);
      if (p.style === 'short') { c.beginPath(); c.moveTo(-8, hy - 3); c.quadraticCurveTo(-2, hy - 1, 3, hy - 4); c.quadraticCurveTo(6, hy - 2, 8, hy - 3); c.lineTo(8, hy - 6); c.lineTo(-8, hy - 6); c.fill(); }
      if (p.style === 'side') { c.beginPath(); c.moveTo(-9, hy - 2); c.quadraticCurveTo(-4, hy - 3, 8.5, hy - 1); c.lineTo(8, hy - 7); c.lineTo(-8, hy - 7); c.fill(); }
      if (p.style === 'spiky') { c.beginPath(); c.moveTo(-9, hy - 4); c.lineTo(-7, hy - 12); c.lineTo(-3, hy - 7); c.lineTo(0, hy - 13); c.lineTo(3, hy - 7); c.lineTo(7, hy - 12); c.lineTo(9, hy - 4); c.fill(); }
      if (p.style === 'curly') { for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(-8.5 + i * 3.4, hy - 6 + Math.abs(i - 2.5) * 0.9, 3.1, 0, TAU); c.fill(); } }
      if (p.style === 'bun') { c.beginPath(); c.arc(0, hy - 10.5, 4, 0, TAU); c.fill(); c.beginPath(); c.moveTo(-8.5, hy - 2); c.quadraticCurveTo(0, hy - 5, 8.5, hy - 2); c.lineTo(8, hy - 6); c.lineTo(-8, hy - 6); c.fill(); }
      if (p.style === 'bob') { rr(c, -10.2, hy - 4, 4, 11, 2); c.fill(); rr(c, 6.2, hy - 4, 4, 11, 2); c.fill(); c.beginPath(); c.moveTo(-9, hy - 1.5); c.lineTo(9, hy - 1.5); c.lineTo(9, hy - 6); c.lineTo(-9, hy - 6); c.fill(); }
      if (p.style === 'long') { rr(c, -10.4, hy - 4, 4, 15, 2); c.fill(); rr(c, 6.4, hy - 4, 4, 15, 2); c.fill(); c.beginPath(); c.moveTo(-9, hy - 3); c.quadraticCurveTo(-3, hy - 0.5, 1, hy - 4); c.quadraticCurveTo(5, hy - 1, 9, hy - 3); c.lineTo(9, hy - 6); c.lineTo(-9, hy - 6); c.fill(); }
      if (p.style === 'ponytail') { c.beginPath(); c.moveTo(-9, hy - 2.5); c.quadraticCurveTo(0, hy - 5, 9, hy - 2.5); c.lineTo(8, hy - 6); c.lineTo(-8, hy - 6); c.fill(); }
      c.fillStyle = 'rgba(255,255,255,0.18)'; c.beginPath(); c.ellipse(-3, hy - 7, 3.5, 1.2, -0.3, 0, TAU); c.fill();
    }
    if (p.hair === 'gray' && dir === 'down') { /* add tiny highlight */ }
  } else if (p.hair === 'bald') {
    c.fillStyle = 'rgba(255,255,255,0.35)'; c.beginPath(); c.ellipse(side ? 1 : -3, hy - 6, 3, 1.6, -0.4, 0, TAU); c.fill();
  }
  // brows (front)
  if (dir === 'down' && p.style !== 'hijab') {
    c.strokeStyle = p.hair === 'bald' ? shade(skin, -0.5) : shade(HAIR_COLORS[p.hair] || '#222', -0.2); c.lineWidth = 1;
    c.beginPath(); c.moveTo(-5, hy - 1.6); c.lineTo(-2.2, hy - 2); c.moveTo(2.2, hy - 2); c.lineTo(5, hy - 1.6); c.stroke();
  }
  if (p.uniformHat !== 'hood') drawGlassesSprite(c, p, m, dir);
  drawHat(c, p, m, dir);
  if (p.uniformHat === 'hood') drawGlassesSprite(c, p, m, dir);
}
function drawGlassesSprite(c, p, m, dir) {
  const hy = m.headY, side = dir === 'left' || dir === 'right';
  if (p.glasses === 'yes') {
    c.strokeStyle = '#18181c'; c.lineWidth = 1;
    if (dir === 'down') {
      c.fillStyle = 'rgba(190,225,255,0.35)';
      c.beginPath(); c.arc(-3.4, hy + 1.2, 2.7, 0, TAU); c.fill(); c.stroke();
      c.beginPath(); c.arc(3.4, hy + 1.2, 2.7, 0, TAU); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(-0.8, hy + 1); c.lineTo(0.8, hy + 1); c.stroke();
    } else if (side) {
      c.fillStyle = 'rgba(190,225,255,0.35)';
      c.beginPath(); c.arc(5.2, hy + 1, 2.5, 0, TAU); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(2.7, hy + 0.5); c.lineTo(-2, hy); c.stroke();
    } else {
      c.beginPath(); c.moveTo(-9, hy + 0.5); c.lineTo(9, hy + 0.5); c.stroke();
    }
  }
}


function drawHat(c, p, m, dir) {
  const hy = m.headY, side = dir === 'left' || dir === 'right';
  const h = p.uniformHat || p.hat;
  if (!h || h === 'none') return;
  if (h === 'cap' || h === 'guardcap') {
    const col = h === 'guardcap' ? '#1d2b4d' : (p.capColor || '#2c2c34');
    c.fillStyle = col;
    c.beginPath(); c.ellipse(0, hy - 4, 9.8, 7.5, 0, Math.PI, TAU); c.fill();
    c.fillRect(-9.8, hy - 4.5, 19.6, 2);
    c.fillStyle = shade(col, -0.3);
    if (dir === 'down') { c.beginPath(); c.ellipse(0, hy - 2.4, 9, 2.6, 0, 0, Math.PI); c.fill(); }
    else if (side) { c.beginPath(); c.ellipse(9, hy - 3, 6, 1.8, 0.1, 0, TAU); c.fill(); }
    if (h === 'guardcap' && dir === 'down') { c.fillStyle = '#e8c048'; c.beginPath(); c.arc(0, hy - 7, 1.8, 0, TAU); c.fill(); }
    if (h === 'cap' && dir !== 'up') { c.fillStyle = 'rgba(255,255,255,0.8)'; c.fillRect(side ? 1 : -1.5, hy - 9, 3, 1.4); }
  } else if (h === 'beret') {
    c.fillStyle = p.beretColor || '#a32638';
    c.beginPath(); c.ellipse(side ? -1 : 1.5, hy - 7, 10.5, 4.4, side ? 0.12 : -0.18, 0, TAU); c.fill();
    c.fillStyle = shade(p.beretColor || '#a32638', -0.3);
    c.beginPath(); c.ellipse(side ? -1 : 1.5, hy - 5.6, 9, 1.6, side ? 0.12 : -0.18, 0, Math.PI); c.fill();
    c.fillStyle = '#5e1420'; c.fillRect(0, hy - 12.5, 1.6, 2.4);
  } else if (h === 'fedora') {
    const col = p.fedoraColor || '#4b3a2a';
    c.fillStyle = shade(col, -0.2);
    c.beginPath(); c.ellipse(0, hy - 5, 14, 4.2, 0, 0, TAU); c.fill();
    c.fillStyle = col;
    rr(c, -7.5, hy - 14, 15, 10, 4); c.fill();
    c.fillStyle = 'rgba(0,0,0,0.25)'; c.beginPath(); c.ellipse(0, hy - 14, 4, 1.4, 0, 0, TAU); c.fill();
    c.fillStyle = '#1a1414'; c.fillRect(-7.5, hy - 8, 15, 2.4);
  } else if (h === 'toque') {
    c.fillStyle = '#fbfbf7';
    c.fillRect(-7, hy - 10, 14, 6);
    c.beginPath(); c.arc(-4, hy - 13, 5, 0, TAU); c.arc(4, hy - 13, 5, 0, TAU); c.arc(0, hy - 16, 5.5, 0, TAU); c.fill();
    c.fillStyle = 'rgba(0,0,0,0.08)'; c.fillRect(-7, hy - 6, 14, 1.4);
  } else if (h === 'hood') {
    c.fillStyle = '#2a2d36';
    c.beginPath(); c.ellipse(0, hy - 0.5, 10.6, 10.8, 0, 0, TAU); c.fill();
    if (dir === 'down') { c.fillStyle = '#14161c'; c.beginPath(); c.ellipse(0, hy + 2, 6.5, 6.8, 0, 0, TAU); c.fill(); }
    else if (side) { c.fillStyle = '#14161c'; c.beginPath(); c.ellipse(5, hy + 2, 4.5, 6, 0, 0, TAU); c.fill(); }
  } else if (h === 'helmet') {
    c.fillStyle = '#f5c518';
    c.beginPath(); c.ellipse(0, hy - 4, 10.5, 9, 0, Math.PI, TAU); c.fill();
    c.fillRect(-11.5, hy - 4.6, 23, 2.4);
    c.fillStyle = '#d9a90d'; c.fillRect(-1.2, hy - 12.5, 2.4, 8);
  }
}

function drawBagBack(c, p, m, dir) {
  if (p.bag !== 'backpack') return;
  const col = p.packColor || '#3a5a40';
  if (dir === 'up') return;
  c.fillStyle = shade(col, -0.2);
  if (dir === 'down') { c.fillRect(-10.5, m.sh + 2, 2, 10); c.fillRect(8.5, m.sh + 2, 2, 10); }
  else { rr(c, -12, m.sh + 2, 7, 13, 2.5); c.fill(); }
}
function drawBagFront(c, p, m, dir, sw) {
  if (p.bag === 'backpack') {
    const col = p.packColor || '#3a5a40';
    if (dir === 'up') {
      c.fillStyle = col; rr(c, -8, m.sh + 1.5, 16, 15, 3.5); c.fill();
      c.fillStyle = shade(col, -0.25); rr(c, -6, m.sh + 8, 12, 6, 2); c.fill();
      c.fillStyle = shade(col, 0.25); c.fillRect(-1, m.sh + 3, 2, 3);
    } else if (dir === 'down') {
      c.fillStyle = shade(col, -0.15); c.fillRect(-6.5, m.sh + 0.5, 2.2, 9); c.fillRect(4.3, m.sh + 0.5, 2.2, 9);
    } else {
      c.fillStyle = col; rr(c, -12.5, m.sh + 2, 6, 13, 2.5); c.fill();
      c.fillStyle = shade(col, -0.25); c.fillRect(-3, m.sh + 0.5, 2, 10);
    }
  } else if (p.bag === 'briefcase') {
    const bx = dir === 'down' ? 11 : dir === 'up' ? -11 : 2 + sw * 2;
    const by = m.hip + 4 + (dir === 'down' || dir === 'up' ? -sw : 0);
    c.fillStyle = '#7a4b25'; rr(c, bx - 4.5, by, 9, 7, 1.5); c.fill();
    c.fillStyle = '#5a3418'; c.fillRect(bx - 4.5, by + 2.6, 9, 1);
    c.strokeStyle = '#3d2410'; c.lineWidth = 1; c.beginPath(); c.moveTo(bx - 1.8, by); c.lineTo(bx - 1.8, by - 1.6); c.lineTo(bx + 1.8, by - 1.6); c.lineTo(bx + 1.8, by); c.stroke();
    c.fillStyle = '#e1b84a'; c.fillRect(bx - 0.6, by + 2.2, 1.2, 1.6);
  } else if (p.bag === 'camera' && dir !== 'up') {
    c.strokeStyle = '#151515'; c.lineWidth = 1;
    const cx = dir === 'down' ? 0 : 3;
    c.beginPath(); c.moveTo(-5, m.sh + 0.5); c.lineTo(cx, m.sh + 8); c.lineTo(5, m.sh + 0.5); c.stroke();
    c.fillStyle = '#1d1d22'; rr(c, cx - 4.5, m.sh + 7, 9, 6, 1.5); c.fill();
    c.fillStyle = '#3a3a44'; c.beginPath(); c.arc(cx, m.sh + 10, 2.4, 0, TAU); c.fill();
    c.fillStyle = '#7fb7ff'; c.beginPath(); c.arc(cx - 0.6, m.sh + 9.4, 0.8, 0, TAU); c.fill();
  }
}

function drawNeck(c, p, m, dir) {
  if (dir === 'up') {
    if (p.neck === 'scarf') { c.fillStyle = p.scarfColor; rr(c, -6.5, m.sh - 1.5, 13, 4, 2); c.fill(); }
    return;
  }
  const side = dir !== 'down';
  if (p.neck === 'tie') {
    if (!side) {
      c.fillStyle = '#f4f4f4'; c.beginPath(); c.moveTo(-3.5, m.sh); c.lineTo(3.5, m.sh); c.lineTo(0, m.sh + 7); c.fill();
      c.fillStyle = p.tieColor; c.beginPath(); c.moveTo(-1, m.sh + 1); c.lineTo(1, m.sh + 1); c.lineTo(1.8, m.sh + 9); c.lineTo(0, m.sh + 11); c.lineTo(-1.8, m.sh + 9); c.fill();
    } else { c.fillStyle = p.tieColor; c.fillRect(4.5, m.sh + 1, 1.8, 8); }
  } else if (p.neck === 'scarf') {
    c.fillStyle = p.scarfColor;
    rr(c, side ? -5 : -6.5, m.sh - 1.5, side ? 11 : 13, 4.2, 2); c.fill();
    c.fillStyle = shade(p.scarfColor, -0.18);
    if (!side) { rr(c, 1.5, m.sh + 1, 3.5, 10, 1.4); c.fill(); }
    else { rr(c, 3.5, m.sh + 1, 3, 8, 1.2); c.fill(); }
    c.fillStyle = 'rgba(255,255,255,0.35)';
    if (!side) { c.fillRect(1.5, m.sh + 5, 3.5, 1); c.fillRect(1.5, m.sh + 8, 3.5, 1); }
  }
}

function drawUniform(c, p, m, dir) {
  if (dir === 'up') return;
  const side = dir !== 'down';
  if (p.role === 'guard' && !side) { c.fillStyle = '#e8c048'; c.beginPath(); c.arc(-4.5, m.sh + 5, 1.6, 0, TAU); c.fill(); }
  if (p.role === 'chef' && !side) { c.fillStyle = '#c9c9c4'; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(-2.5, m.sh + 4 + i * 4, 0.9, 0, TAU); c.arc(2.5, m.sh + 4 + i * 4, 0.9, 0, TAU); c.fill(); } }
  if (p.role === 'electrician') { c.fillStyle = '#f1f1d0'; c.fillRect(side ? -6 : -9, m.sh + 9, side ? 12 : 18, 1.6); c.fillRect(side ? -6 : -9, m.sh + 13, side ? 12 : 18, 1.6); }
  if ((p.role === 'guide' || p.role === 'intern' || p.role === 'curator') && !side) {
    c.strokeStyle = p.role === 'curator' ? '#d4a017' : '#2a7bd4'; c.lineWidth = 0.9;
    c.beginPath(); c.moveTo(-3, m.sh); c.lineTo(0, m.sh + 8); c.lineTo(3, m.sh); c.stroke();
    c.fillStyle = '#fff'; c.fillRect(-2, m.sh + 8, 4, 4.5); c.fillStyle = '#2a7bd4'; c.fillRect(-2, m.sh + 8, 4, 1.2);
  }
  if (p.role === 'cleaner' && !side) { c.fillStyle = 'rgba(255,255,255,0.85)'; rr(c, -6, m.hip - 7, 12, 10, 2); c.fill(); }
}

/**
 * drawSprite(ctx, x, y, person, { dir, walk, scale, blink, alpha })
 */
function drawSprite(c, x, y, p, o = {}) {
  const dir = o.dir || 'down', s = o.scale || 1, w = o.walk || 0;
  const m = bodyMetrics(p);
  const coat = coatColor(p), coatD = shade(coat, -0.22), coatL = shade(coat, 0.18);
  const moving = !!o.moving;
  const sw = moving ? Math.sin(w) : 0;
  const bob = moving ? Math.abs(Math.cos(w)) * 1.2 : 0;
  c.save();
  c.translate(x, y); c.scale(s, s);
  if (o.alpha != null) c.globalAlpha = o.alpha;
  // shadow
  c.fillStyle = 'rgba(0,0,0,0.32)';
  c.beginPath(); c.ellipse(0, 0, 10, 3.6, 0, 0, TAU); c.fill();
  const flip = dir === 'left';
  if (flip) c.scale(-1, 1);
  const side = dir === 'left' || dir === 'right';
  c.translate(0, -bob);

  hairBack(c, p, m, dir);
  drawBagBack(c, p, m, dir);

  // legs
  const legW = side ? 4.6 : 5;
  if (side) {
    const a = sw * 3.5;
    c.fillStyle = shade(p.pants, -0.15); c.fillRect(-2.3 - a, m.hip, legW, -m.hip - 2);
    drawShoe(c, -a + 0.5, bob, p, true);
    c.fillStyle = p.pants; c.fillRect(-2.3 + a, m.hip, legW, -m.hip - 2);
    drawShoe(c, a + 0.5, bob, p, true);
  } else {
    const l = Math.max(0, sw) * 2.2, r = Math.max(0, -sw) * 2.2;
    c.fillStyle = p.pants;
    c.fillRect(-6.2, m.hip, legW, -m.hip - 2 - l);
    c.fillRect(1.2, m.hip, legW, -m.hip - 2 - r);
    drawShoe(c, -3.7, bob - l, p, false);
    drawShoe(c, 3.7, bob - r, p, false);
  }

  // back arm (side view)
  if (side) {
    c.fillStyle = coatD; rr(c, -2 - sw * 3, m.sh + 1, 4.4, 13, 2); c.fill();
  }
  // torso
  c.fillStyle = coat;
  if (side) { rr(c, -6.5, m.sh, 13, m.hip - m.sh + 4, 4); c.fill(); }
  else { rr(c, -9, m.sh, 18, m.hip - m.sh + 4, 5); c.fill(); }
  c.fillStyle = coatD;
  if (!side) { c.fillRect(-9, m.hip + 1, 18, 3); if (dir === 'down') { c.fillRect(-0.5, m.sh + 6, 1, m.hip - m.sh - 3); } }
  else c.fillRect(-6.5, m.hip + 1, 13, 3);
  c.fillStyle = coatL;
  if (dir === 'down') { c.beginPath(); c.moveTo(-6, m.sh); c.lineTo(-1.5, m.sh + 7); c.lineTo(-6, m.sh + 9); c.fill(); c.beginPath(); c.moveTo(6, m.sh); c.lineTo(1.5, m.sh + 7); c.lineTo(6, m.sh + 9); c.fill(); }
  drawUniform(c, p, m, dir);
  drawNeck(c, p, m, dir);

  // arms
  if (side) {
    c.fillStyle = coat; rr(c, -2 + sw * 3, m.sh + 1, 4.6, 13, 2.2); c.fill();
    c.fillStyle = p.skin; c.beginPath(); c.arc(0.3 + sw * 3, m.sh + 14.5, 2.2, 0, TAU); c.fill();
  } else {
    const a1 = sw * 1.6;
    c.fillStyle = coatD;
    rr(c, -13, m.sh + 1 + a1, 4.6, 13, 2.2); c.fill();
    rr(c, 8.4, m.sh + 1 - a1, 4.6, 13, 2.2); c.fill();
    c.fillStyle = p.skin;
    c.beginPath(); c.arc(-10.7, m.sh + 14.6 + a1, 2.3, 0, TAU); c.arc(10.7, m.sh + 14.6 - a1, 2.3, 0, TAU); c.fill();
  }
  drawBagFront(c, p, m, dir, sw);
  drawHead(c, p, m, dir, o);
  c.restore();
}

/* ============================================================
   PORTRAIT (bust), for dialogue and dossiers
   ============================================================ */
function drawBust(cv, p, o = {}) {
  const c = cv.getContext('2d');
  const W = cv.width, H = cv.height;
  c.save();
  c.clearRect(0, 0, W, H);
  // background
  const bg = o.bg || '#1b2235';
  const g = c.createRadialGradient(W * 0.5, H * 0.35, 4, W * 0.5, H * 0.5, W * 0.75);
  g.addColorStop(0, shade(bg, 0.25)); g.addColorStop(1, shade(bg, -0.35));
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  if (o.lines) {
    c.strokeStyle = 'rgba(255,255,255,0.08)'; c.lineWidth = 1;
    for (let y = H * 0.1; y < H; y += H / 10) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  }
  const k = W / 100;
  c.translate(W / 2, H * 0.58); c.scale(k, k);
  const coat = coatColor(p), coatD = shade(coat, -0.25), coatL = shade(coat, 0.15);
  const skin = p.skin, hc = HAIR_COLORS[p.hair] || '#222';
  const hijab = p.style === 'hijab';

  // back hair
  if (hijab) { c.fillStyle = p.hijabColor || '#4a6fa5'; rr(c, -30, -36, 60, 62, 26); c.fill(); }
  else if (p.style === 'long' && p.hair !== 'bald') { c.fillStyle = shade(hc, -0.1); rr(c, -27, -38, 54, 66, 18); c.fill(); }
  else if (p.style === 'bob' && p.hair !== 'bald') { c.fillStyle = shade(hc, -0.1); rr(c, -28, -40, 56, 46, 18); c.fill(); }
  // shoulders
  c.fillStyle = coat;
  c.beginPath(); c.moveTo(-46, 46); c.quadraticCurveTo(-44, 14, -20, 10); c.lineTo(20, 10); c.quadraticCurveTo(44, 14, 46, 46); c.closePath(); c.fill();
  // backpack straps
  if (p.bag === 'backpack') { c.fillStyle = shade(p.packColor || '#3a5a40', -0.1); c.fillRect(-30, 12, 7, 36); c.fillRect(23, 12, 7, 36); }
  // shirt & lapels
  c.fillStyle = p.neck === 'tie' ? '#f4f4f4' : shade(coat, 0.35);
  c.beginPath(); c.moveTo(-12, 10); c.lineTo(12, 10); c.lineTo(0, 36); c.closePath(); c.fill();
  c.fillStyle = coatL;
  c.beginPath(); c.moveTo(-14, 10); c.lineTo(-2, 34); c.lineTo(-10, 46); c.lineTo(-22, 14); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(14, 10); c.lineTo(2, 34); c.lineTo(10, 46); c.lineTo(22, 14); c.closePath(); c.fill();
  c.fillStyle = coatD; c.fillRect(-1, 34, 2, 14);
  if (p.role === 'guard') { c.fillStyle = '#e8c048'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 2.4 : 5.5; c.lineTo(-24 + Math.cos(a) * r, 26 + Math.sin(a) * r); } c.fill(); }
  if (p.role === 'electrician') { c.fillStyle = '#f1f1d0'; c.fillRect(-44, 32, 30, 4); c.fillRect(14, 32, 30, 4); }
  if (p.role === 'guide' || p.role === 'intern' || p.role === 'curator') { c.fillStyle = '#fff'; c.fillRect(14, 28, 12, 15); c.fillStyle = '#2a7bd4'; c.fillRect(14, 28, 12, 4); c.fillStyle = '#999'; c.fillRect(16, 35, 8, 1.5); c.fillRect(16, 38, 6, 1.5); }
  // tie / scarf
  if (p.neck === 'tie') {
    c.fillStyle = p.tieColor;
    c.beginPath(); c.moveTo(-3.5, 11); c.lineTo(3.5, 11); c.lineTo(2.2, 15); c.lineTo(5, 34); c.lineTo(0, 40); c.lineTo(-5, 34); c.lineTo(-2.2, 15); c.closePath(); c.fill();
  } else if (p.neck === 'scarf') {
    c.fillStyle = p.scarfColor;
    rr(c, -20, 3, 40, 12, 6); c.fill();
    c.fillStyle = shade(p.scarfColor, -0.15); rr(c, 4, 10, 10, 30, 3); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.3)'; c.fillRect(4, 22, 10, 2.5); c.fillRect(4, 30, 10, 2.5);
  }
  // camera
  if (p.bag === 'camera') {
    c.strokeStyle = '#111'; c.lineWidth = 2; c.beginPath(); c.moveTo(-16, 10); c.lineTo(-6, 30); c.moveTo(16, 10); c.lineTo(6, 30); c.stroke();
    c.fillStyle = '#1d1d22'; rr(c, -12, 27, 24, 16, 3); c.fill();
    c.fillStyle = '#3c3c46'; c.beginPath(); c.arc(0, 35, 6.5, 0, TAU); c.fill();
    c.fillStyle = '#89c2ff'; c.beginPath(); c.arc(-1.5, 33.5, 2, 0, TAU); c.fill();
  }
  if (p.bag === 'briefcase') {
    c.fillStyle = '#7a4b25'; rr(c, 26, 30, 22, 16, 2); c.fill(); c.fillStyle = '#e1b84a'; c.fillRect(35, 35, 3, 4);
  }
  // neck
  c.fillStyle = shade(skin, -0.14); c.fillRect(-7, 0, 14, 12);
  // head
  c.fillStyle = skin;
  c.beginPath(); c.ellipse(0, -18, 21, 23, 0, 0, TAU); c.fill();
  if (!hijab) { c.beginPath(); c.ellipse(-21, -15, 4, 6, 0, 0, TAU); c.ellipse(21, -15, 4, 6, 0, 0, TAU); c.fill(); }
  if (hijab) {
    c.fillStyle = p.hijabColor || '#4a6fa5';
    c.beginPath(); c.moveTo(-24, -14); c.quadraticCurveTo(-26, -46, 0, -46); c.quadraticCurveTo(26, -46, 24, -14);
    c.quadraticCurveTo(24, 12, 0, 16); c.quadraticCurveTo(-24, 12, -24, -14);
    c.moveTo(-17, -24); c.quadraticCurveTo(0, -34, 17, -24); c.quadraticCurveTo(19, 2, 0, 5); c.quadraticCurveTo(-19, 2, -17, -24);
    c.fill('evenodd');
  }
  // eyes
  const eyeY = -16;
  c.fillStyle = '#fff';
  c.beginPath(); c.ellipse(-8, eyeY, 4.2, 3.4, 0, 0, TAU); c.ellipse(8, eyeY, 4.2, 3.4, 0, 0, TAU); c.fill();
  c.fillStyle = '#3a2a22';
  const look = o.look || 0;
  c.beginPath(); c.arc(-8 + look, eyeY + 0.3, 2.4, 0, TAU); c.arc(8 + look, eyeY + 0.3, 2.4, 0, TAU); c.fill();
  c.fillStyle = '#fff'; c.beginPath(); c.arc(-7 + look, eyeY - 0.8, 0.9, 0, TAU); c.arc(9 + look, eyeY - 0.8, 0.9, 0, TAU); c.fill();
  // brows
  c.strokeStyle = p.hair === 'bald' || hijab ? shade(skin, -0.55) : shade(hc, -0.15); c.lineWidth = 2.2; c.lineCap = 'round';
  const browT = o.mood === 'nervous' ? 2 : o.mood === 'angry' ? -2 : 0;
  c.beginPath(); c.moveTo(-13, eyeY - 7 + browT); c.lineTo(-4, eyeY - 8 - browT); c.moveTo(4, eyeY - 8 - browT); c.lineTo(13, eyeY - 7 + browT); c.stroke();
  // nose + mouth
  c.strokeStyle = shade(skin, -0.3); c.lineWidth = 1.6;
  c.beginPath(); c.moveTo(0, -12); c.quadraticCurveTo(2.5, -6, 0, -5); c.stroke();
  c.strokeStyle = shade(skin, -0.5); c.lineWidth = 1.8;
  c.beginPath();
  if (o.mood === 'smile') { c.moveTo(-6, 0); c.quadraticCurveTo(0, 5, 6, 0); }
  else if (o.mood === 'nervous') { c.moveTo(-5, 2); c.quadraticCurveTo(-2, 0, 0, 2); c.quadraticCurveTo(2, 4, 5, 2); }
  else if (o.mood === 'angry') { c.moveTo(-5, 3); c.quadraticCurveTo(0, -1, 5, 3); }
  else { c.moveTo(-5, 1.5); c.quadraticCurveTo(0, 3.5, 5, 1.5); }
  c.stroke();
  c.fillStyle = 'rgba(230,90,90,0.22)'; c.beginPath(); c.ellipse(-13, -6, 4.5, 2.6, 0, 0, TAU); c.ellipse(13, -6, 4.5, 2.6, 0, 0, TAU); c.fill();
  if (o.mood === 'nervous') { c.fillStyle = 'rgba(160,210,255,0.9)'; c.beginPath(); c.ellipse(19, -28, 2, 3.2, 0, 0, TAU); c.fill(); }
  // hair (front)
  if (!hijab && p.hair !== 'bald') {
    c.fillStyle = hc;
    c.beginPath(); c.ellipse(0, -26, 22.5, 18, 0, Math.PI * 1.02, Math.PI * 1.98); c.fill();
    c.fillRect(-22.5, -30, 5, 14); c.fillRect(17.5, -30, 5, 14);
    const st = p.style;
    c.beginPath();
    if (st === 'short') { c.moveTo(-21, -26); c.quadraticCurveTo(-8, -22, 4, -30); c.quadraticCurveTo(12, -24, 21, -26); c.lineTo(21, -38); c.lineTo(-21, -38); }
    else if (st === 'side') { c.moveTo(-22, -24); c.quadraticCurveTo(-6, -32, 22, -22); c.lineTo(20, -40); c.lineTo(-20, -40); }
    else if (st === 'spiky') { c.moveTo(-22, -28); c.lineTo(-18, -50); c.lineTo(-9, -38); c.lineTo(-2, -54); c.lineTo(5, -38); c.lineTo(14, -51); c.lineTo(22, -28); }
    else if (st === 'curly') { for (let i = 0; i < 7; i++) { c.moveTo(-21 + i * 7 + 6.5, -36); c.arc(-21 + i * 7, -36 + Math.abs(i - 3) * 1.6, 6.5, 0, TAU); } }
    else if (st === 'bun') { c.arc(0, -47, 9, 0, TAU); c.moveTo(-22, -24); c.quadraticCurveTo(0, -36, 22, -24); c.lineTo(20, -40); c.lineTo(-20, -40); }
    else if (st === 'bob') { c.moveTo(-23, -2); c.lineTo(-23, -30); c.lineTo(23, -30); c.lineTo(23, -2); c.lineTo(17, -2); c.lineTo(16, -24); c.quadraticCurveTo(0, -27, -16, -24); c.lineTo(-17, -2); }
    else if (st === 'long') { c.moveTo(-24, 14); c.lineTo(-24, -30); c.lineTo(24, -30); c.lineTo(24, 14); c.lineTo(18, 14); c.lineTo(17, -22); c.quadraticCurveTo(4, -24, 0, -32); c.quadraticCurveTo(-6, -22, -17, -22); c.lineTo(-18, 14); }
    else if (st === 'ponytail') { c.moveTo(-22, -24); c.quadraticCurveTo(0, -34, 22, -24); c.lineTo(20, -40); c.lineTo(-20, -40); c.moveTo(26, -30); c.ellipse(26, -22, 6, 14, 0.3, 0, TAU); }
    c.fill();
    c.fillStyle = 'rgba(255,255,255,0.16)'; c.beginPath(); c.ellipse(-8, -38, 9, 3, -0.3, 0, TAU); c.fill();
  } else if (p.hair === 'bald' && !hijab) {
    c.fillStyle = 'rgba(255,255,255,0.3)'; c.beginPath(); c.ellipse(-7, -36, 8, 3.5, -0.35, 0, TAU); c.fill();
  }
  // glasses
  if (p.glasses === 'yes') {
    c.strokeStyle = '#141418'; c.lineWidth = 2.2; c.fillStyle = 'rgba(190,225,255,0.22)';
    c.beginPath(); rr(c, -15.5, eyeY - 5.5, 13, 11, 4); c.fill(); c.stroke();
    c.beginPath(); rr(c, 2.5, eyeY - 5.5, 13, 11, 4); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-2.5, eyeY - 1); c.quadraticCurveTo(0, eyeY - 3, 2.5, eyeY - 1); c.moveTo(-15.5, eyeY - 2); c.lineTo(-21, eyeY - 4); c.moveTo(15.5, eyeY - 2); c.lineTo(21, eyeY - 4); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-12, eyeY - 3); c.lineTo(-9, eyeY - 4.5); c.moveTo(6, eyeY - 3); c.lineTo(9, eyeY - 4.5); c.stroke();
  }
  // hat
  const h = p.uniformHat || p.hat;
  if (h === 'cap' || h === 'guardcap') {
    const col = h === 'guardcap' ? '#1d2b4d' : (p.capColor || '#2c2c34');
    c.fillStyle = col; c.beginPath(); c.ellipse(0, -30, 24, 19, 0, Math.PI, TAU); c.fill(); c.fillRect(-24, -31, 48, 4);
    c.fillStyle = shade(col, -0.35); c.beginPath(); c.ellipse(0, -27, 25, 7, 0, 0, Math.PI); c.fill();
    if (h === 'guardcap') { c.fillStyle = '#e8c048'; c.beginPath(); c.arc(0, -38, 4.5, 0, TAU); c.fill(); }
    else { c.fillStyle = 'rgba(255,255,255,0.85)'; c.fillRect(-5, -44, 10, 4); }
  } else if (h === 'beret') {
    const col = p.beretColor || '#a32638';
    c.fillStyle = col; c.beginPath(); c.ellipse(4, -40, 27, 11, -0.18, 0, TAU); c.fill();
    c.fillStyle = shade(col, -0.3); c.beginPath(); c.ellipse(3, -35, 22, 4, -0.15, 0, Math.PI); c.fill();
    c.fillStyle = shade(col, -0.4); c.fillRect(6, -54, 3, 5);
  } else if (h === 'fedora') {
    const col = p.fedoraColor || '#4b3a2a';
    c.fillStyle = shade(col, -0.2); c.beginPath(); c.ellipse(0, -34, 36, 9, 0, 0, TAU); c.fill();
    c.fillStyle = col; rr(c, -19, -60, 38, 27, 10); c.fill();
    c.fillStyle = 'rgba(0,0,0,0.25)'; c.beginPath(); c.ellipse(0, -59, 9, 3, 0, 0, TAU); c.fill();
    c.fillStyle = '#1a1414'; c.fillRect(-19, -42, 38, 6);
  } else if (h === 'toque') {
    c.fillStyle = '#fbfbf7'; c.fillRect(-18, -50, 36, 14);
    c.beginPath(); c.arc(-11, -56, 12, 0, TAU); c.arc(11, -56, 12, 0, TAU); c.arc(0, -64, 13, 0, TAU); c.fill();
  } else if (h === 'helmet') {
    c.fillStyle = '#f5c518'; c.beginPath(); c.ellipse(0, -30, 26, 22, 0, Math.PI, TAU); c.fill(); c.fillRect(-29, -31, 58, 5);
    c.fillStyle = '#d9a90d'; c.fillRect(-3, -51, 6, 21);
  }
  c.restore();
}

/** Full body card for dossiers / case board: front view with height chart. */
function drawFullBody(cv, p, o = {}) {
  const c = cv.getContext('2d');
  const W = cv.width, H = cv.height;
  c.clearRect(0, 0, W, H);
  if (o.chart !== false) {
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#2b3348'); g.addColorStop(1, '#171c29');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    const s = H / 70;
    c.strokeStyle = 'rgba(255,255,255,0.12)'; c.fillStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 1;
    c.font = `${Math.max(8, s * 2.6)}px Nunito, sans-serif`;
    const labels = { 41: 'short', 46: 'medium', 53: 'tall' };
    for (let hh = 0; hh <= 60; hh += 5) {
      const y = H - 5 * s - hh * s;
      c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke();
    }
    c.strokeStyle = 'rgba(255,214,102,0.35)';
    for (const k in labels) {
      const y = H - 5 * s - k * s;
      c.setLineDash([4, 4]); c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); c.setLineDash([]);
      c.fillStyle = 'rgba(255,214,102,0.7)'; c.fillText(labels[k], 4, y - 3);
    }
  }
  const s = H / 70;
  drawSprite(c, W / 2, H - 5 * s, p, { dir: 'down', scale: s, blink: false });
}
