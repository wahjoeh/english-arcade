'use strict';
/* ============================================================
   ART TOOLKIT: tiny SVG builders, the cast (friends, teachers,
   Mochi the cat), props, line icons and avatars.
   The photos themselves are in scenes.js. Everything is original
   vector art, drawn by code: no image files.
   ============================================================ */
const Art = (() => {
  /* ---------- builders ---------- */
  const n2 = (v) => Math.round(v * 100) / 100;
  const R = (x, y, w, h, f, r = 0, o = '') => `<rect x="${n2(x)}" y="${n2(y)}" width="${n2(w)}" height="${n2(h)}" fill="${f}"${r ? ` rx="${r}"` : ''} ${o}/>`;
  const C = (x, y, r, f, o = '') => `<circle cx="${n2(x)}" cy="${n2(y)}" r="${n2(r)}" fill="${f}" ${o}/>`;
  const E = (x, y, a, b, f, o = '') => `<ellipse cx="${n2(x)}" cy="${n2(y)}" rx="${n2(a)}" ry="${n2(b)}" fill="${f}" ${o}/>`;
  const P = (d, f, o = '') => `<path d="${d}" fill="${f}" ${o}/>`;
  const L = (d, s, w = 2, o = '') => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${o}/>`;
  const G = (t, inner, o = '') => `<g transform="${t}" ${o}>${inner}</g>`;
  const T = (x, y, s, size, f, o = '') => `<text x="${x}" y="${y}" font-size="${size}" fill="${f}" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="800" ${o}>${s}</text>`;
  const at = (x, y, s = 1, inner = '', flip = false, rot = 0) => G(`translate(${n2(x)} ${n2(y)}) scale(${flip ? -s : s} ${s})${rot ? ` rotate(${rot})` : ''}`, inner);
  const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  /* repeatable "random" numbers so a photo always looks the same */
  const seeded = (s) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  let gid = 0;
  const grad = (stops, v = true) => { const id = 'g' + (++gid); return [`<linearGradient id="${id}" x1="0" y1="0" x2="${v ? 0 : 1}" y2="${v ? 1 : 0}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('')}</linearGradient>`, `url(#${id})`]; };
  const glow = (c, a = 1) => { const id = 'g' + (++gid); return [`<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity="${a}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`, `url(#${id})`]; };
  const box = (x, y, w, h, stops, r = 0, v = true) => { const [d, u] = grad(stops, v); return d + R(x, y, w, h, u, r); };
  const light = (x, y, r, c, a = 0.8, ry = null) => { const [d, u] = glow(c, a); return d + E(x, y, r, ry || r, u); };

  /* ---------- the cast ---------- */
  const SK = ['#f0c39c', '#dba273', '#b97c50'];
  const CAST = {
    me: { sk: SK[1], hair: 'short', hc: '#2b1d1b', top: 'uni' },
    nayla: { sk: SK[0], hair: 'hijab', hc: '#f7a8bd', top: 'uni', skirt: 1 },
    raka: { sk: SK[1], hair: 'spiky', hc: '#1d1a26', top: 'uni' },
    dimas: { sk: SK[2], hair: 'curly', hc: '#2a1a14', top: 'uni' },
    salsa: { sk: SK[0], hair: 'pony', hc: '#5a2f1d', top: 'uni', skirt: 1 },
    bima: { sk: SK[2], hair: 'short', hc: '#14100f', top: 'uni', wide: 1 },
    fira: { sk: SK[1], hair: 'hijab', hc: '#7db4f5', top: '#2d3f73', skirt: 1, sc: '#27304f' },
    hendra: { sk: SK[2], hair: 'short', hc: '#5b5b66', top: 'batik', bc: '#3a3340', glasses: 1, tache: 1, tall: 1 },
    bayu: { sk: SK[1], hair: 'cap', hc: '#5d3a1c', top: 'scout', bc: '#4a2f18', tall: 1 },
    wulan: { sk: SK[1], hair: 'bun', hc: '#33211b', top: '#c2577a', skirt: 1, sc: '#54324a', glasses: 1, tall: 1 },
    head: { sk: SK[0], hair: 'bun', hc: '#3c2a28', top: '#3c4a78', skirt: 1, sc: '#2c3557', tall: 1 },
    fajar: { sk: SK[1], hair: 'spiky', hc: '#3a2417', top: '#f5b700', bc: '#22222e' },
    vlog: { sk: SK[0], hair: 'cap', hc: '#e8463c', top: '#2fb8a5', bc: '#33415c' },
    bro: { sk: SK[1], hair: 'short', hc: '#2b1d1b', top: '#ff8a3d', bc: '#3b6fd6' },
    mum: { sk: SK[1], hair: 'long', hc: '#33211b', top: '#e5759b', skirt: 1, sc: '#7a4a86' },
    dad: { sk: SK[2], hair: 'short', hc: '#2a2322', top: '#5f8a6b', bc: '#3b4252', tache: 1 },
    geo: { sk: SK[0], hair: 'curly', hc: '#7a4a24', top: '#3aa38f', glasses: 1 },
    girl: { sk: SK[1], hair: 'long', hc: '#241816', top: 'uni', skirt: 1 },
    y1: { sk: SK[1], hair: 'peci', hc: '#1c1a1c', top: 'suit', bc: '#54483d', tie: '#7d3b2e' },
    y2: { sk: SK[2], hair: 'slick', hc: '#1f1a1a', top: 'suit', bc: '#54483d', tie: '#39506b', glasses: 1 },
    y3: { sk: SK[1], hair: 'slick', hc: '#251c18', top: 'suit', bc: '#6a5a48', tie: '#4c5b3a' },
    y4: { sk: SK[0], hair: 'bun', hc: '#2a1d1a', top: '#b98a6a', skirt: 1, sc: '#6e4a38' },
  };
  const ARMS = {
    down: [[[-8, -37], [-11, -29], [-10.5, -21]], [[8, -37], [11, -29], [10.5, -21]]],
    up: [[[-8, -37], [-15, -44], [-13, -56]], [[8, -37], [15, -44], [13, -56]]],
    wave: [[[-8, -37], [-11, -29], [-10.5, -21]], [[8, -37], [16, -42], [15, -54]]],
    hold: [[[-8, -37], [-12, -29], [-4, -27]], [[8, -37], [12, -29], [4, -27]]],
    front: [[[-8, -37], [-4, -31], [7, -33]], [[8, -37], [13, -33], [20, -34]]],
    point: [[[-8, -37], [-12, -30], [-7, -25]], [[8, -37], [16, -39], [25, -43]]],
    run: [[[-8, -37], [-15, -33], [-11, -25]], [[8, -37], [14, -31], [20, -38]]],
    pull: [[[-8, -36], [0, -30], [12, -29]], [[8, -36], [12, -31], [20, -29]]],
    back: [[[-8, -37], [-11, -29], [-3, -25]], [[8, -37], [11, -29], [3, -25]]],
    mouth: [[[-8, -37], [-11, -29], [-10.5, -21]], [[8, -37], [15, -38], [9, -46]]],
    violin: [[[-8, -37], [-14, -36], [-9, -42]], [[8, -37], [15, -33], [9, -40]]],
    write: [[[-8, -37], [-10, -30], [-3, -26]], [[8, -37], [12, -30], [6, -25]]],
  };
  const LEGS = {
    stand: [[[-4, -21], [-4, -11], [-4, -2]], [[4, -21], [4, -11], [4, -2]]],
    run: [[[-3, -21], [-8, -12], [-18, -10]], [[3, -21], [11, -14], [9, -3]]],
    wide: [[[-4, -21], [-8, -12], [-11, -2]], [[4, -21], [8, -12], [11, -2]]],
    jump: [[[-4, -21], [-9, -14], [-6, -6]], [[4, -21], [9, -14], [7, -6]]],
    lean: [[[-4, -21], [4, -12], [12, -2]], [[4, -21], [10, -13], [19, -3]]],
    sit: [[[-4, -21], [-7, -17], [-7, -7]], [[4, -21], [7, -17], [7, -7]]],
    none: [],
  };
  const pts = (a) => 'M' + a.map((p) => p.join(',')).join(' L');
  function face(f, w, dy = 0) {
    const y = -51 + dy, k = '#2a1c1c';
    const eye = f === 'sleep' ? L(`M-5.4,${y} q2,1.6 4,0 M1.4,${y} q2,1.6 4,0`, k, 1.1)
      : f === 'happy' || f === 'laugh' ? L(`M-5.4,${y + 0.6} q2,-2.6 4,0 M1.4,${y + 0.6} q2,-2.6 4,0`, k, 1.2)
        : C(-3.4, y, f === 'wow' ? 1.6 : 1.25, k) + C(3.4, y, f === 'wow' ? 1.6 : 1.25, k) + C(-3, y - 0.5, 0.4, '#fff') + C(3.8, y - 0.5, 0.4, '#fff');
    const m = { smile: L(`M-2.6,${y + 4} q2.6,2.4 5.2,0`, k, 1.1), happy: P(`M-3.2,${y + 3.4} h6.4 q-.6,4 -3.2,4 q-2.6,0 -3.2,-4z`, '#8c2f39'), laugh: P(`M-3.8,${y + 3} h7.6 q-.6,5 -3.8,5 q-3.2,0 -3.8,-5z`, '#8c2f39') + P(`M-2.8,${y + 3} h5.6 v1.2 h-5.6z`, '#fff'),
      sad: L(`M-2.4,${y + 5.2} q2.4,-2.2 4.8,0`, k, 1.1), wow: E(0, y + 5, 1.7, 2.3, '#8c2f39'), sleep: L(`M-1.6,${y + 4.4} q1.6,1 3.2,0`, k, 1), flat: L(`M-2.2,${y + 4.6} h4.4`, k, 1.1), talk: E(0, y + 4.6, 2.2, 1.6, '#8c2f39') }[f] || '';
    const cheek = C(-6, y + 3, 1.5, '#ff7d7d', 'opacity=".4"') + C(6, y + 3, 1.5, '#ff7d7d', 'opacity=".4"');
    const gl = w.glasses ? `<g fill="rgba(255,255,255,.25)" stroke="#2c2430" stroke-width=".9"><circle cx="-3.5" cy="${y}" r="2.9"/><circle cx="3.5" cy="${y}" r="2.9"/><path d="M-.6,${y} h1.2"/></g>` : '';
    return cheek + eye + m + (w.tache ? P(`M-3.6,${y + 3.4} q3.6,-2.4 7.2,0 q-3.6,.6 -7.2,0z`, w.hc) : '') + gl;
  }
  function hairBack(w) {
    if (w.hair === 'long') return P('M-10,-54 Q-12,-38 -9,-33 H9 Q12,-38 10,-54Z', w.hc);
    if (w.hair === 'pony') return P('M7,-58 Q20,-60 17,-42 Q15,-36 12.5,-40 Q14,-50 7,-52Z', w.hc);
    return '';
  }
  function hairFront(w, back) {
    const c = w.hc;
    if (back) {
      if (w.hair === 'hijab') return P('M0,-64 C-13,-64 -13,-50 -11,-42 C-12,-36 -6,-33 0,-33 C6,-33 12,-36 11,-42 C13,-50 13,-64 0,-64Z', c);
      return E(0, -52, 9.8, 10.6, w.hair === 'peci' ? '#221d1d' : c) + (w.hair === 'peci' ? P('M-9.6,-55 L-8.4,-65 H8.4 L9.6,-55Z', c) : '') + (w.hair === 'pony' ? E(0, -46, 3.6, 9, c, 'opacity=".9"') : '') + (w.hair === 'bun' ? C(0, -64, 4, c) : '');
    }
    const cap = 'M-9.8,-50 Q-11.4,-63.5 0,-63.5 Q11.4,-63.5 9.8,-50 Q8.6,-56.6 3,-57 Q-3,-55.4 -7,-57 Q-9,-54.5 -9.8,-50Z';
    switch (w.hair) {
      case 'spiky': return P('M-9.8,-50 Q-11.6,-57 -9,-61 L-7.5,-58.5 L-6,-65 L-2.5,-60.5 L0,-66.5 L2.8,-60.5 L6.6,-65 L7.6,-58.5 L10,-61 Q11.4,-56 9.8,-50 Q8,-56.8 3,-56.8 L.5,-54.4 L-1.6,-57 Q-8,-56.6 -9.8,-50Z', c);
      case 'curly': return [[-8.6, -56, 3.6], [-5, -60.4, 4.2], [0, -62, 4.4], [5, -60.4, 4.2], [8.6, -56, 3.6], [-2.6, -58, 3.4], [3, -58, 3.4]].map(([x, y, r]) => C(x, y, r, c)).join('');
      case 'pony': case 'long': return P('M-10,-48 Q-12,-63.5 0,-63.5 Q12,-63.5 10,-48 Q9,-55 5.6,-57.4 Q0,-52.6 -7.6,-54.4 Q-9.4,-52 -10,-48Z', c);
      case 'bun': return C(0, -65, 4.2, c) + P(cap, c);
      case 'slick': return P('M-9.6,-51 Q-11,-63 0,-63 Q11,-63 9.6,-51 Q9.4,-56.6 6,-58.2 Q-1,-59.8 -5.4,-57.6 Q-8.8,-56 -9.6,-51Z', c) + L('M-3,-61.6 q5,-1 8,1.6', 'rgba(255,255,255,.25)', 0.8);
      case 'peci': return P(cap, '#221d1d') + P('M-9.4,-56 L-8.4,-65.5 Q0,-67 8.4,-65.5 L9.4,-56 Q0,-58 -9.4,-56Z', c);
      case 'cap': return P('M-9.8,-51 Q-10.4,-55 -9.4,-56 H9.4 Q10.4,-55 9.8,-51Z', '#2b1d1b') + P('M-10,-55 Q-10,-64.5 0,-64.5 Q10,-64.5 10,-55Z', c) + P('M-9,-56.4 Q0,-59 14,-55.4 Q8,-52.8 -9,-54.4Z', c) + P('M-9,-55.4 Q0,-57.6 14,-55.4 Q8,-53.4 -9,-54.4Z', 'rgba(0,0,0,.25)');
      case 'hijab': return `<path fill-rule="evenodd" fill="${c}" d="M0,-64.5 C-13.4,-64.5 -13,-50 -11,-42 C-12,-36 -6,-33 0,-33 C6,-33 12,-36 11,-42 C13,-50 13.4,-64.5 0,-64.5Z M0,-58.6 C6.4,-58.6 8,-54 7.8,-50 C7.6,-45 4,-42 0,-42 C-4,-42 -7.6,-45 -7.8,-50 C-8,-54 -6.4,-58.6 0,-58.6Z"/>` + L('M-9,-40 Q0,-35.4 9.4,-41', 'rgba(0,0,0,.12)', 1.2);
      default: return P(cap, c);
    }
  }
  const TOPS = { uni: '#fbfbfd', batik: '#8a5a2b', scout: '#a9743c', suit: '#e9dfca' };
  /* one person: feet at 0,0 and about 65 units tall before scaling */
  function person(x, y, s, who, o = {}) {
    const w = Object.assign({}, typeof who === 'string' ? CAST[who] : who, o.wear || {});
    const { pose = 'down', legs = 'stand', face: f = 'smile', flip = false, back = false, item = '', rot = 0, shadow = true } = o;
    const top = TOPS[w.top] || w.top, longS = w.hair === 'hijab' || w.top === 'suit' || w.long;
    const bc = w.bc || '#8f97a8';
    let g = shadow ? E(0, 0, legs === 'run' || legs === 'wide' ? 16 : 11, 2.6, 'rgba(10,8,30,.22)') : '';
    if (!back) g += hairBack(w);
    if (legs !== 'none') {
      if (w.skirt && legs !== 'run') {
        g += L('M-3.6,-9 V-3 M3.6,-9 V-3', longS ? '#e8e6ee' : w.sk, 3.6) + E(-4.2, -1.4, 3.6, 2, '#23202c') + E(4.2, -1.4, 3.6, 2, '#23202c');
        g += P(longS ? 'M-7.6,-23 L-11.4,-4 Q0,-1.4 11.4,-4 L7.6,-23Z' : 'M-7.6,-23 L-11,-9.6 Q0,-7 11,-9.6 L7.6,-23Z', w.sc || bc) + L(longS ? 'M-3,-20 L-4.6,-4.4 M3,-20 L4.6,-4.4' : 'M-3,-20 L-4.4,-9 M3,-20 L4.4,-9', 'rgba(0,0,0,.14)', 0.9);
      } else {
        LEGS[legs].forEach((a) => { g += w.shorts ? L(pts(a.slice(1)), w.sk, 4.6) + L(pts(a.slice(0, 2)), bc, 7.4) : L(pts(a), bc, 6.6); const e = a[2]; g += E(e[0] + 1.2, e[1] + 0.6, 4, 2.2, w.shoe || '#23202c'); });
      }
    }
    const wd = w.wide ? 1.4 : 0;
    g += P(`M${-8.4 - wd},-37 Q${-9 - wd},-41 -4.6,-42 L4.6,-42 Q${9 + wd},-41 ${8.4 + wd},-37 L${8.6 + wd},-20.6 Q0,-18.4 ${-8.6 - wd},-20.6Z`, top);
    if (!back) {
      g += R(-2.6, -44.5, 5.2, 4.4, w.sk, 2);
      if (w.top === 'uni') g += P('M-3.6,-42 L0,-37.4 L3.6,-42 L5,-40.6 L1.6,-35.6 L0,-37.4 L-1.6,-35.6 L-5,-40.6Z', '#e3e6ef') + P('M-1.3,-37 h2.6 l1,8 -2.3,2.6 -2.3,-2.6z', '#7f8799') + R(3.6, -35.4, 3.2, 3.4, '#ffd34d', 0.8);
      if (w.top === 'scout') g += P('M-6,-41.6 L0,-31 L6,-41.6 L3,-42 L0,-38 L-3,-42Z', '#e23b3b') + P('M-4,-41.4 L0,-35 L4,-41.4 L2.6,-42 L0,-39 L-2.6,-42Z', '#fff') + R(3.6, -34, 3.4, 3.4, '#7a4a1e', 0.6);
      if (w.top === 'batik') g += rep(9, (i) => P(`M${-6 + (i % 3) * 6},${-37 + Math.floor(i / 3) * 6} q2,-2.6 4,0 q-2,2.6 -4,0z`, i % 2 ? '#e3b566' : '#4f2f16')) + L('M0,-41 V-21', '#4f2f16', 0.8);
      if (w.top === 'suit') g += P('M-3,-42 L0,-30 L3,-42Z', '#fff') + P('M-1,-40.6 h2 l.8,7 -1.8,2.6 -1.8,-2.6z', w.tie || '#7d3b2e') + L('M-3.4,-42 L0,-29 L3.4,-42 M0,-29 V-20.4', 'rgba(60,40,20,.45)', 0.9);
      if (w.tag) g += L('M-3,-41 L-1,-32 M3,-41 L1,-32', '#ff3d8b', 0.8) + R(-4.4, -33, 8.8, 6.4, '#ffe169', 1) + L('M-2.6,-30.8 h5.2 M-2.6,-28.8 h3.4', '#8a6a00', 0.8);
      if (w.num) g += T(0, -26, w.num, 9, 'rgba(255,255,255,.95)');
    } else g += w.bag ? R(-7, -38, 14, 15, w.bag, 4) + R(-4.6, -31, 9.2, 6, 'rgba(0,0,0,.16)', 2) : '';
    const arms = ARMS[pose] || ARMS.down;
    arms.forEach((a) => {
      g += longS ? L(pts(a), top, 5) : L(pts(a.slice(1)), w.sk, 4.2) + L(pts(a.slice(0, 2)), top, 5.6);
      g += C(a[2][0], a[2][1], 2.5, w.sk);
    });
    if (item && o.itemFirst) g += item;
    if (!back) g += (w.hair === 'hijab' ? '' : C(-9, -50, 1.9, w.sk) + C(9, -50, 1.9, w.sk)) + E(0, -51.4, 9.2, 9.8, w.sk) + face(f, w);
    g += hairFront(w, back);
    if (item && !o.itemFirst) g += item;
    return at(x, y, s, g, flip, rot);
  }
  const CROWD_COL = ['#2b1d1b', '#f7a8bd', '#1d1a26', '#7db4f5', '#3a2417', '#fbe08a', '#241816', '#b7e3c6'];
  /* rows of people seen from behind (audience) */
  function crowd(y, n, s = 1, seed = 7, x0 = 0, x1 = 200, up = false) {
    const r = seeded(seed), st = (x1 - x0) / n;
    return rep(n, (i) => {
      const x = x0 + st * (i + 0.5) + (r() - 0.5) * 4, dy = r() * 4 * s, c = CROWD_COL[Math.floor(r() * 8)], hij = /^#[f7b]/.test(c);
      return (up && r() > 0.45 ? L(`M${n2(x - 6 * s)},${n2(y + 14 * s)} l${-3 * s},${-20 * s} M${n2(x + 6 * s)},${n2(y + 14 * s)} l${3 * s},${-21 * s}`, SK[Math.floor(r() * 3)], 3.4 * s) : '')
        + P(`M${n2(x - 10 * s)},${n2(y + 26 * s)} q0,${-15 * s} ${10 * s},${-15 * s} q${10 * s},0 ${10 * s},${15 * s}z`, r() > 0.2 ? '#eef0f6' : '#c9d3ea')
        + (hij ? P(`M${n2(x - 8 * s)},${n2(y + 15 * s + dy)} q-2,${-20 * s} ${8 * s},${-20 * s} q${10 * s},0 ${8 * s},${20 * s}z`, c) : C(x, y + 4 * s + dy, 6.6 * s, c));
    });
  }
  /* Mochi: an orange cat, feet at 0,0 */
  function cat(x, y, s, o = {}) {
    const { pose = 'sit', face: f = 'smile', flip = false, rot = 0, item = '' } = o;
    const c = '#f59a3c', d = '#d9741d', w = '#fff3df';
    const stripes = (a) => L(a, d, 2);
    let g = '', hx = 0, hy = -34;
    if (pose === 'sit') {
      g = E(0, 0, 17, 3, 'rgba(10,8,30,.2)') + L('M13,-4 q14,0 11,-14 q-1,-6 -6,-4', c, 5.4) + P('M-13,0 Q-16,-24 0,-27 Q16,-24 13,0Z', c) + P('M-6,0 Q-8,-17 0,-19 Q8,-17 6,0Z', w) + stripes('M-12.4,-12 l5,1 M-13,-6 l5,.6 M12.4,-12 l-5,1 M13,-6 l-5,.6') + E(-6, -1.4, 4.4, 2.6, w) + E(6, -1.4, 4.4, 2.6, w);
    } else if (pose === 'run') {
      g = E(0, 0, 26, 3, 'rgba(10,8,30,.2)') + L('M-22,-18 q-14,-4 -13,-18', c, 5) + L('M-17,-12 L-27,-3 M-12,-11 L-17,-1 M12,-12 L20,-2 M16,-14 L28,-7', c, 5.4) + E(-1, -16, 21, 9.6, c) + E(0, -11, 13, 4, w) + stripes('M-10,-25 l1,6 M-3,-26 l1,6 M4,-25.6 l1,6');
      hx = 21; hy = -26;
    } else if (pose === 'sleep') {
      g = E(0, 0, 25, 3.4, 'rgba(10,8,30,.2)') + E(3, -9, 22, 10.4, c) + L('M20,-4 q8,6 -8,6 q-14,0 -26,-1', c, 5.4) + stripes('M4,-19 l1,6 M11,-17.6 l0,6 M-3,-19 l1,5');
      hx = -13; hy = -11;
    } else if (pose === 'up') {
      g = E(0, 0, 12, 2.6, 'rgba(10,8,30,.2)') + L('M8,-6 q16,2 13,-14', c, 5) + L('M-5,-6 V-2 M5,-6 V-2', c, 7) + P('M-10,-2 Q-13,-32 0,-34 Q13,-32 10,-2 Q0,1 -10,-2Z', c) + E(0, -14, 6, 11, w) + L('M-9,-25 L-14,-18 M9,-25 L18,-27', c, 5.4) + C(18, -27, 3, w) + C(-14, -18, 3, w);
      hy = -42;
    }
    const k = '#3a2114';
    const eyes = f === 'sleep' ? L('M-7,0 q2.4,2 4.8,0 M2.2,0 q2.4,2 4.8,0', k, 1.3) : f === 'happy' ? L('M-7,.6 q2.4,-3 4.8,0 M2.2,.6 q2.4,-3 4.8,0', k, 1.4)
      : E(-4.6, 0, 2, f === 'wow' ? 3 : 2.6, k) + E(4.6, 0, 2, f === 'wow' ? 3 : 2.6, k) + C(-4, -1, 0.8, '#fff') + C(5.2, -1, 0.8, '#fff');
    const mouth = f === 'meow' || f === 'wow' ? E(0, 7.4, 2.4, 3, '#a33b45') + P('M-1.6,8.4 q1.6,2 3.2,0z', '#ff9aa2') : L('M-3,5.8 q1.5,1.6 3,0 q1.5,1.6 3,0', k, 1.1);
    const hd = P('M-12,-4 L-12.6,-16 L-4,-10.6Z', c) + P('M12,-4 L12.6,-16 L4,-10.6Z', c) + P('M-10.4,-8 L-10.8,-13 L-6.4,-10.2Z', '#ffb7a8') + P('M10.4,-8 L10.8,-13 L6.4,-10.2Z', '#ffb7a8')
      + E(0, 0, 13.2, 11.4, c) + E(0, 5.4, 7, 4.6, w) + stripes('M0,-11 v4 M-4,-10.4 l.6,3.4 M4,-10.4 l-.6,3.4') + eyes + P('M-1.6,2.6 h3.2 l-1.6,1.9z', '#e8606b') + mouth + L('M-8,4 l-8,-1.4 M-8,5.6 l-8,1 M8,4 l8,-1.4 M8,5.6 l8,1', 'rgba(255,255,255,.75)', 0.7);
    g += G(`translate(${hx} ${hy})`, hd) + item;
    return at(x, y, s, g, flip, rot);
  }

  /* ---------- places and props ---------- */
  const sky = (a, b, c = null) => box(0, 0, 200, 150, c ? [[0, a], [0.55, b], [1, c]] : [[0, a], [1, b]]);
  const cloud = (x, y, s = 1, f = 'rgba(255,255,255,.85)') => at(x, y, s, E(0, 0, 16, 5, f) + E(-6, -4, 7, 5.4, f) + E(4, -6, 9, 7, f));
  const tree = (x, y, s = 1, c = '#3f9d5a') => at(x, y, s, R(-2, -16, 4, 16, '#7a5230', 1) + C(0, -26, 12, c) + C(-9, -20, 8, c) + C(9, -20, 8, c) + C(-4, -30, 6, 'rgba(255,255,255,.14)'));
  const palm = (x, y, s = 1, c = '#2f8f55') => at(x, y, s, L('M0,0 Q3,-18 -2,-36', '#8a6239', 3.4) + ['M-2,-36 Q-16,-44 -24,-32 Q-14,-38 -2,-36', 'M-2,-36 Q12,-46 21,-33 Q10,-38 -2,-36', 'M-2,-36 Q-10,-52 -22,-47 Q-10,-46 -2,-36', 'M-2,-36 Q6,-53 18,-48 Q7,-46 -2,-36', 'M-2,-36 Q-3,-26 -14,-22 Q-7,-30 -2,-36'].map((d) => P(d, c)).join(''));
  const win = (x, y, w, h, f = '#9fd3f2') => R(x, y, w, h, '#fff', 1) + R(x + 1, y + 1, w - 2, h - 2, f) + L(`M${x + w / 2},${y + 1} V${y + h - 1} M${x + 1},${y + h / 2} H${x + w - 1}`, '#fff', 0.8);
  function school(x, y, w, night = false) {
    const wall = night ? '#3b4166' : '#fdeecb', roof = night ? '#4a2c4d' : '#d9573f', gl = night ? '#ffd97a' : '#9fd3f2', n = Math.floor(w / 18);
    return R(x, y - 40, w, 40, wall) + P(`M${x - 5},${y - 39} L${x + 7},${y - 53} H${x + w - 7} L${x + w + 5},${y - 39}Z`, roof) + rep(n, (i) => win(x + 5 + i * ((w - 8) / n), y - 34, 11, 10, gl) + win(x + 5 + i * ((w - 8) / n), y - 18, 11, 10, night && i % 2 ? '#2a3054' : gl)) + R(x + w / 2 - 6, y - 17, 12, 17, night ? '#2a2342' : '#8a5a3b', 1);
  }
  const flagID = (x, y, s = 1, h = 60) => at(x, y, s, R(-1, -h, 2, h, '#c9ccd6', 1) + C(0, -h, 1.8, '#ffd34d') + P(`M1,${-h + 1} q8,-3 14,0 t12,0 v8 q-6,3 -12,0 t-14,0z`, '#e4262c') + P(`M1,${-h + 9} q8,-3 14,0 t12,0 v8 q-6,3 -12,0 t-14,0z`, '#fff'));
  const bunting = (y, cols = ['#e4262c', '#fff'], n = 11, sag = 9) => { const Y = (x) => y + Math.sin(x / 200 * Math.PI) * sag; return L(`M0,${y} Q100,${y + sag * 2} 200,${y}`, 'rgba(255,255,255,.7)', 0.8) + rep(n, (i) => { const a = i * 200 / n + 2, b = a + 200 / n - 5; return P(`M${n2(a)},${n2(Y(a))} L${n2(b)},${n2(Y(b))} L${n2((a + b) / 2)},${n2(Y((a + b) / 2) + 11)}Z`, cols[i % cols.length]); }); };
  const balloon = (x, y, c, s = 1) => at(x, y, s, L('M0,8 q3,8 -1,18', 'rgba(255,255,255,.6)', 0.7) + E(0, 0, 6.4, 8, c) + E(-2, -3, 1.6, 2.4, 'rgba(255,255,255,.55)') + P('M-1.6,8 h3.2 l-1.6,-2z', c));
  const sign = (x, y, w, h, t, bg = '#1f6b45', fg = '#fff', size = 6) => R(x - w / 2, y - h / 2, w, h, bg, 2) + `<rect x="${x - w / 2 + 1}" y="${y - h / 2 + 1}" width="${w - 2}" height="${h - 2}" fill="none" stroke="${fg}" stroke-opacity=".6" stroke-width=".6" rx="1.4"/>` + T(x, y + size * 0.36, t, size, fg);
  const spark = (x, y, s, c = '#fff') => P(`M${x},${y - s} Q${x},${y} ${x + s},${y} Q${x},${y} ${x},${y + s} Q${x},${y} ${x - s},${y} Q${x},${y} ${x},${y - s}Z`, c);
  const conf = (n, seed = 3, y1 = 90) => { const r = seeded(seed), c = ['#ff3d8b', '#ffd34d', '#22d3ee', '#a3e635', '#fff', '#8b5cf6']; return rep(n, (i) => { const x = r() * 200, y = r() * y1; return `<rect x="${n2(x)}" y="${n2(y)}" width="3" height="4.6" rx=".7" fill="${c[i % 6]}" transform="rotate(${n2(r() * 180)} ${n2(x)} ${n2(y)})"/>`; }); };
  const rainFx = (n, seed = 5, c = 'rgba(210,232,255,.6)') => { const r = seeded(seed); return L(rep(n, () => { const x = r() * 220, y = r() * 140; return `M${n2(x)},${n2(y)} l-3,11 `; }), c, 1); };
  const tent = (x, y, s, c = '#f2a33a', d = '#c9771b') => at(x, y, s, P('M-30,0 L0,-34 L30,0Z', c) + P('M0,-34 L30,0 H12Z', d) + P('M-10,0 L0,-24 L10,0Z', '#3a2a24') + P('M0,-24 L10,0 L4,0Z', '#ffd9a0') + L('M0,-34 V-38 M-30,0 l-6,3 M30,0 l6,3', '#fff', 1));
  const guitar = (x, y, s = 1, rot = 0) => at(x, y, s, R(-1.4, -34, 2.8, 26, '#5b3318', 1) + R(-2.4, -38, 4.8, 6, '#3b2010', 1) + E(0, -4, 7, 7.4, '#c97a35') + E(0, -12, 5, 5, '#c97a35') + C(0, -6, 2.4, '#4a2812') + L('M-.7,-34 V0 M.7,-34 V0', '#f5e2c0', 0.3), false, rot);
  const ball = (x, y, r) => C(x, y, r, '#fff') + P(`M${x},${y - r * 0.45} l${r * 0.42},${r * 0.31} l${-r * 0.16},${r * 0.5} h${-r * 0.52} l${-r * 0.16},${-r * 0.5}z`, '#222') + L(`M${x},${y - r * 0.45} V${y - r} M${n2(x + r * 0.42)},${n2(y - r * 0.14)} L${n2(x + r * 0.94)},${n2(y - r * 0.3)} M${n2(x - r * 0.42)},${n2(y - r * 0.14)} L${n2(x - r * 0.94)},${n2(y - r * 0.3)} M${n2(x + r * 0.26)},${n2(y + r * 0.36)} L${n2(x + r * 0.58)},${n2(y + r * 0.8)} M${n2(x - r * 0.26)},${n2(y + r * 0.36)} L${n2(x - r * 0.58)},${n2(y + r * 0.8)}`, '#222', r * 0.12);
  const trophy = (x, y, s = 1, c = '#ffc93c', t = '') => at(x, y, s, P('M-8,-24 H8 V-16 Q8,-8 0,-8 Q-8,-8 -8,-16Z', c) + L('M-8,-22 q-6,0 -5,6 q1,4 6,4 M8,-22 q6,0 5,6 q-1,4 -6,4', c, 2) + R(-1.6, -9, 3.2, 5, c) + R(-6, -4.4, 12, 4.4, '#5b3318', 1) + P('M-5,-22 h3 v8 q-3,-1 -3,-4z', 'rgba(255,255,255,.5)') + (t ? T(0, -13.4, t, 8, '#7a4a00') : ''));
  const bubble = (x, y, w, h, t, bg = '#fff', fg = '#222', size = 7, tail = -1) => R(x - w / 2, y - h / 2, w, h, bg, h / 2.6) + P(`M${x + tail * w * 0.22},${y + h / 2 - 1} l${tail * 5},7 l${-tail * 11},-7z`, bg) + T(x, y + size * 0.36, t, size, fg);

  const svg = (inner, vb = '0 0 200 150') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" preserveAspectRatio="xMidYMid slice">${inner}</svg>`;
  const uri = (s) => 'data:image/svg+xml,' + s.replace(/%/g, '%25').replace(/#/g, '%23').replace(/"/g, "'").replace(/</g, '%3C').replace(/>/g, '%3E').replace(/\s+/g, ' ');

  /* ---------- animal avatars (the player picks one) ---------- */
  const eyes2 = (dx = 8, y = 2, r = 2.6) => C(-dx, y, r, '#241a26') + C(dx, y, r, '#241a26') + C(-dx + 0.9, y - 0.9, 0.9, '#fff') + C(dx + 0.9, y - 0.9, 0.9, '#fff');
  const grin = (y = 9) => L(`M-4,${y} q2,2.4 4,0 q2,2.4 4,0`, '#241a26', 1.6);
  const triEars = (c, i) => P('M-21,-6 L-20,-27 L-5,-17Z', c) + P('M21,-6 L20,-27 L5,-17Z', c) + P('M-17.6,-12 L-17,-21.6 L-9.6,-16.6Z', i) + P('M17.6,-12 L17,-21.6 L9.6,-16.6Z', i);
  const roundEars = (c, i, x = 16, y = -14, r = 8) => C(-x, y, r, c) + C(x, y, r, c) + C(-x, y, r * 0.55, i) + C(x, y, r * 0.55, i);
  const ANIMALS = [
    ['Fox', '#2a4d69', () => triEars('#f27b35', '#4a2718') + P('M-22,-6 Q-20,-20 0,-20 Q20,-20 22,-6 Q16,20 0,22 Q-16,20 -22,-6Z', '#f27b35') + P('M-22,-5 Q-10,0 0,18 Q10,0 22,-5 Q17,19 0,22 Q-17,19 -22,-5Z', '#fff4e6') + eyes2(9, -1) + E(0, 14, 3.4, 2.6, '#241a26')],
    ['Panda', '#7fc8a9', () => roundEars('#2b2830', '#2b2830') + E(0, 0, 22, 20, '#fff') + E(-9, 1, 6, 7, '#2b2830', 'transform="rotate(20 -9 1)"') + E(9, 1, 6, 7, '#2b2830', 'transform="rotate(-20 9 1)"') + C(-8.4, 1, 2.6, '#fff') + C(8.4, 1, 2.6, '#fff') + C(-8, 1.4, 1.5, '#111') + C(8, 1.4, 1.5, '#111') + E(0, 8, 3, 2, '#2b2830') + grin(11)],
    ['Tiger', '#3b6b4b', () => roundEars('#f6a02d', '#fff', 16, -15, 7) + E(0, 0, 22, 20, '#f6a02d') + L('M0,-19 v7 M-6,-18 l1.4,6 M6,-18 l-1.4,6 M-21,-2 l6,1 M-21,4 l6,0 M21,-2 l-6,1 M21,4 l-6,0', '#2a1c14', 2.4) + E(0, 9, 10, 7, '#fff') + eyes2(8, -1) + P('M-3,5 h6 l-3,3.4z', '#e8606b') + grin(10)],
    ['Frog', '#f7c5d5', () => C(-11, -15, 8, '#5dbb4c') + C(11, -15, 8, '#5dbb4c') + E(0, 2, 23, 18, '#5dbb4c') + C(-11, -15, 5, '#fff') + C(11, -15, 5, '#fff') + C(-10.4, -14.6, 2.6, '#1b2a16') + C(11.6, -14.6, 2.6, '#1b2a16') + L('M-12,6 Q0,15 12,6', '#25521c', 2) + C(-15, 4, 3, '#ff8f9c', 'opacity=".6"') + C(15, 4, 3, '#ff8f9c', 'opacity=".6"')],
    ['Cat', '#6d4bb8', () => triEars('#f59a3c', '#ffb7a8') + E(0, 0, 22, 19, '#f59a3c') + L('M0,-18 v6 M-6,-17 l1,5 M6,-17 l-1,5', '#d9741d', 2.2) + E(0, 9, 11, 7, '#fff3df') + eyes2(8, -1) + P('M-2.6,5 h5.2 l-2.6,3z', '#e8606b') + grin(9.6) + L('M-13,8 l-10,-2 M-13,10.6 l-10,1.4 M13,8 l10,-2 M13,10.6 l10,1.4', '#fff', 0.9)],
    ['Koala', '#e7a45c', () => roundEars('#9aa4b2', '#f0c6cf', 19, -9, 10) + E(0, 1, 20, 19, '#9aa4b2') + E(0, 5, 5, 7.6, '#3a3d4a') + eyes2(10, -2) + L('M-4,15 q4,3 8,0', '#3a3d4a', 1.6)],
    ['Unicorn', '#8fd3f4', () => P('M-3,-18 L0,-33 L3,-18Z', '#ffd34d') + P('M-16,-8 L-17,-24 L-6,-17Z', '#fff') + P('M16,-8 L17,-24 L6,-17Z', '#fff') + E(0, 0, 19, 20, '#fff') + P('M-3,-20 Q-24,-20 -21,8 Q-14,2 -14,-8 Q-6,-10 -3,-20Z', '#ff7ab8') + P('M-3,-20 Q-18,-14 -15,-2 Q-8,-8 -3,-20Z', '#a78bfa') + E(0, 12, 11, 8, '#ffd9e6') + eyes2(8, -1) + C(-4, 12, 1.2, '#c06') + C(4, 12, 1.2, '#c06')],
    ['Penguin', '#ffd166', () => E(0, 0, 21, 21, '#2f3650') + P('M0,-8 Q-8,-16 -15,-6 Q-18,8 0,18 Q18,8 15,-6 Q8,-16 0,-8Z', '#fff') + eyes2(7, -2) + P('M-4.6,4 h9.2 l-4.6,6z', '#ff9f1c') + C(-11, 5, 2.4, '#ff8f9c', 'opacity=".6"') + C(11, 5, 2.4, '#ff8f9c', 'opacity=".6"')],
    ['Bear', '#a0c878', () => roundEars('#8a5a3b', '#d9a679') + E(0, 0, 22, 20, '#8a5a3b') + E(0, 8, 10, 8, '#e6c29a') + eyes2(9, -2) + E(0, 5, 3.2, 2.4, '#2a1c14') + grin(9.6)],
    ['Rabbit', '#ff9eb5', () => E(-8, -22, 5, 13, '#fff') + E(8, -22, 5, 13, '#fff') + E(-8, -22, 2.4, 9, '#ffb9c8') + E(8, -22, 2.4, 9, '#ffb9c8') + E(0, 2, 20, 18, '#fff') + eyes2(8, 0) + P('M-2.4,5 h4.8 l-2.4,2.6z', '#ff7a93') + grin(9.4) + C(-13, 7, 3, '#ffb9c8') + C(13, 7, 3, '#ffb9c8')],
    ['Pixel alien', '#141432', () => P('M-14,-18 h6 v5 h16 v-5 h6 v8 h6 v18 h-6 v8 h-8 v-6 h-12 v6 h-8 v-8 h-6 v-18 h6z', '#a3e635') + R(-9, -5, 6, 7, '#141432') + R(3, -5, 6, 7, '#141432') + R(-8, 7, 16, 3, '#141432')],
    ['Moon', '#232046', () => C(0, 0, 21, '#ffe08a') + C(-9, -10, 3.6, '#f0c75e') + C(12, 9, 4.4, '#f0c75e') + C(11, -12, 2, '#f0c75e') + L('M-11,0 q3,2.6 6,0 M4,0 q3,2.6 6,0', '#6b4a10', 1.8) + L('M-4,8 q4,3 8,0', '#6b4a10', 1.8) + C(-12, 6, 2.6, '#ff9d7a', 'opacity=".6"') + C(12, 4, 2.6, '#ff9d7a', 'opacity=".6"')],
  ];
  const FACE = { 'nayla.rmd': ['nayla', '#5a3d8a'], 'raka.ftbl': ['raka', '#1f7a5c'], 'dimas.gg': ['dimas', '#3a5fa8'], 'salsa.xx': ['salsa', '#e58bb0'], 'bima.jpg': ['bima', '#c8543c'], 'kak.fira': ['fira', '#f3c55c'], 'kak.bayu': ['bayu', '#5a8f4a'],
    'pak.hendra': ['hendra', '#7a93b8'], 'bu.wulan': ['wulan', '#f0b64a'], 'fajar.gk': ['fajar', '#35455f'], 'mas.kulinerin': ['vlog', '#ff9a5c'], 'geo.nerd': ['geo', '#28406e'], 'dita.wp': ['girl', '#8fc7b2'], 'bagas_rx': ['bro', '#6b5bb5'], 'cindy.lou': ['mum', '#ffb3a7'],
    'kevin.jpeg': ['dad', '#8ba6d1'], 'aul.ia': ['fira', '#3f8f7a', { hc: '#d9c2f7', top: 'uni' }], 'yoga.mp4': ['dad', '#b06a3a', { hair: 'spiky', hc: '#6b3a1c', tache: 0, top: '#8b5cf6' }], 'tari.ss': ['salsa', '#5b7fd1', { hc: '#1d1a26', glasses: 1, sk: SK[1] }] };
  const VOICE_FACE = { Raka: 'raka.ftbl', Dimas: 'dimas.gg', Salsa: 'salsa.xx', 'Kak Fira': 'kak.fira', Nayla: 'nayla.rmd', 'Pak Hendra': 'pak.hendra' };
  const cache = {};
  const memo = (k, f) => cache[k] || (cache[k] = f());

  /* ---------- line icons (inline, currentColor) ---------- */
  const IC = {
    roll: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3 9h18M3 15h18M8 5v4M8 15v4M13 5v4M13 15v4M18 5v4M18 15v4"/>',
    tag: '<path d="M11 3H4v7l10 10 7-7z"/><circle cx="8" cy="7.5" r="1.4"/>',
    beat: '<path d="M4 9.5C4 7.6 7.6 6 12 6s8 1.6 8 3.5S16.4 13 12 13 4 11.4 4 9.500z"/><path d="M4 9.500V16c0 1.9 3.6 3.5 8 3.500s8-1.6 8-3.500V9.500M9 13v6M15 13v6M15 6.5 20 2.500M9 6.5 4 2.5"/>',
    voice: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.500a6.5 6.5 0 0 0 13 0M12 18v3M8.5 21h7"/>',
    glitch: '<path d="M14.5 6.500a4 4 0 0 1 5-1.500l-2.6 2.6 1.5 1.500L21 6.500a4 4 0 0 1-5.5 5L8 19a2.1 2.1 0 0 1-3-3l7.5-7.500a4 4 0 0 1 2-2z"/>',
    post: '<path d="M21 3 10 14M21 3l-7 18-4-7-7-4z"/>',
    book: '<path d="M12 6.500C10 5 7 4.5 3.5 4.500v14C7 18.5 10 19 12 20.500c2-1.5 5-2 8.5-2v-14C17 4.5 14 5 12 6.500zM12 6.500v14"/>',
    words: '<path d="M3 18 7.5 6 12 18M4.5 14h6"/><circle cx="17" cy="14.5" r="3.5"/><path d="M20.5 11v7"/>',
    medal: '<circle cx="12" cy="14.5" r="5.5"/><path d="M9 9.5 6 3h4l2 4 2-4h4l-3 6.500M12 12.300l.8 1.6 1.7.2-1.2 1.2.3 1.7-1.6-.8-1.6.8.3-1.7-1.2-1.2 1.7-.2z"/>',
    gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.800v3M12 18.200v3M2.8 12h3M18.2 12h3M5.5 5.500l2.1 2.100M16.4 16.400l2.1 2.100M18.5 5.500l-2.1 2.100M7.6 16.400l-2.1 2.1"/>',
    sound: '<path d="M4 9.500v5h3.500L12 19V5L7.5 9.500zM15.5 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>',
    mute: '<path d="M4 9.500v5h3.500L12 19V5L7.5 9.500zM16 9.500l5 5M21 9.500l-5 5"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>', check: '<path d="M4.5 12.5 10 18 20 6.5"/>', back: '<path d="M15 5l-7 7 7 7"/>', next: '<path d="M9 5l7 7-7 7"/>',
    lock: '<rect x="5" y="11" width="14" height="9.5" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    play: '<path d="M7 4.500v15l12.5-7.500z" fill="currentColor"/>', pause: '<path d="M8 5v14M16 5v14" stroke-width="4"/>', replay: '<path d="M4.5 12A7.5 7.5 0 1 0 7 6.400M4 3.500v4.500h4.5"/>',
    heart: '<path d="M12 20S3.5 15 3.5 8.800A4.6 4.6 0 0 1 12 6.500a4.6 4.6 0 0 1 8.5 2.300C20.5 15 12 20 12 20z"/>',
    chat: '<path d="M4 5h16v11H11l-4.5 4v-4H4z"/>', share: '<path d="M21 3 10 14M21 3l-7 18-4-7-7-4z"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5.300l3.5 2"/>', pin: '<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
    clap: '<rect x="3.5" y="9.5" width="17" height="10.5" rx="2"/><path d="M3.5 9.5 20 5M8 8.3 7 4.500M13 6.9 12 3.200M3.5 9.5 2.8 6.8 19.2 2.4 20 5"/>',
    quote: '<path d="M4 5h16v11H11l-4.5 4v-4H4zM8 9h8M8 12h5"/>',
    bulb: '<path d="M9 17.500h6M10 20.500h4M8.5 14.500A6 6 0 1 1 15.5 14.500c-.8.7-1 1.5-1 3h-5c0-1.5-.2-2.3-1-3z"/>',
    fire: '<path d="M12 3c1 3.5 5.5 5 5.5 10.500a5.5 5.5 0 0 1-11 0c0-2.2 1-3.5 2.2-4.7.3 1.5 1 2.2 1.8 2.400C10.2 8 10.5 5 12 3z"/>',
    ear: '<path d="M4 13v-1a8 8 0 0 1 16 0v1M4 13h3.500v6H5a1 1 0 0 1-1-1zM20 13h-3.500v6H19a1 1 0 0 0 1-1z"/>',
    pen: '<path d="M4 20l1-4.500L16 4.500l3.5 3.500L8.5 19zM14 6.500l3.5 3.5"/>', scroll: '<path d="M7 4h11v13a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3h9M7 4a2.5 2.5 0 0 0-2.5 2.500V17M9.5 8.500H15M9.5 12H15"/>',
    cat: '<path d="M4.5 9V3.500L9 6.500h6l4.5-3V9c.8 1.2 1 2.5 1 4 0 4-3.8 7-8.5 7S3.5 17 3.5 13c0-1.5.2-2.8 1-4zM8.5 12v1M15.5 12v1M10.5 15.500l1.5 1 1.5-1"/>',
    crown: '<path d="M4 18 2.8 7.500l5 3.500L12 5l4.2 6 5-3.500L20 18z"/>', star: '<path d="m12 3 2.7 5.7 6.3.8-4.6 4.3 1.2 6.200L12 17l-5.6 3 1.2-6.200L3 9.500l6.3-.8z"/>',
    person: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.500c.8-4 3.7-6 7.5-6s6.7 2 7.5 6"/>', news: '<path d="M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-2 2M7 8.500h7M7 12h7M7 15.500h4"/>',
    swirl: '<path d="M12 12.500c-.8 0-1.3-.7-1-1.5.4-1.1 2-1.3 2.9-.4 1.5 1.5.8 4.1-1.4 4.9-3 1.1-6-1.2-6-4.300C6.5 7.3 9.7 4.7 13 5c4.5.4 7.5 4.4 7 8.5-.5 3.8-3.6 6.5-7 7"/>', moon: '<path d="M19.5 14.500A8 8 0 0 1 9.5 4.500a8 8 0 1 0 10 10z"/>', bolt: '<path d="M13 3 5 13.500h6L10 21l8-10.500h-6z"/>',
    battery: '<rect x="3" y="8" width="16" height="9" rx="2"/><path d="M21 11v3M6 11v3M9.5 11v3"/>', cam: '<path d="M4 7.500h3.500L9 5h6l1.5 2.500H20V19H4z"/><circle cx="12" cy="13" r="3.5"/>', sprout: '<path d="M12 20v-9M12 11C12 7 9 5.5 5 5.5 5 9.5 8 11 12 11zM12 13.500c0-3.5 3-5 7-5 0 4-3 5-7 5z"/>',
    gem: '<path d="M7 4.500h10l4 5.5-9 10.500L3 10zM3 10h18M9 10l3 10.500L15 10l-3-5.500z"/>', rocket: '<path d="M12 3c4 2.5 5 7 4.5 11h-9C7 10 8 5.5 12 3zM7.5 11 5 14v3.500L8 16M16.5 11l2.5 3v3.500L16 16M12 17v4"/><circle cx="12" cy="9" r="1.5"/>',
    target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1" fill="currentColor"/>', teacher: '<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M7 8h6M7 11.500h9M9 20l3-4 3 4"/>', copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
    turtle: '<path d="M4 15a7.5 7.5 0 0 1 15 0zM19 15c2 0 3-1 3-2.500S20.5 10 19 11M6.5 15v3M16.5 15v3M8.5 15l3-5 3 5"/>', music: '<path d="M9 18V5.500l10-2V16"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>', warn: '<path d="M12 4 2.8 20h18.400zM12 10v4.500M12 17v.3"/>', flag: '<path d="M5 21V4c4-2 7 2 13 0v9c-6 2-9-2-13 0"/>', shuffle: '<path d="M3 7h3.500l9 10H20M3 17h3.500l2.5-2.800M13 9.8 15.5 7H20M18 4.5 20.5 7 18 9.500M18 14.500l2.5 2.5-2.5 2.5"/>', trash: '<path d="M4.5 7h15M9 7V4.500h6V7M6.5 7l1 13h9l1-13M10 11v5.500M14 11v5.5"/>', bug: '<rect x="7.5" y="8" width="9" height="11" rx="4.5"/><path d="M9 8a3 3 0 0 1 6 0M12 8v11M3.5 13h4M16.5 13h4M4.5 7.500l3 2.500M19.5 7.500l-3 2.500M5 19l3-2.500M19 19l-3-2.5"/>',
  };
  const icon = (k, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k] || IC.star}</svg>`;

  const SCENES = {};
  return {
    R, C, E, P, L, G, T, at, rep, seeded, box, light, grad, SK, CAST, person, crowd, cat, sky, cloud, tree, palm, win, school, flagID, bunting, balloon, sign, spark, conf, rainFx, tent, guitar, ball, trophy, bubble,
    SCENES, IC, icon, ANIMALS, FACE,
    has: (k) => !!SCENES[k],
    /* a photo as a data URI (drawn once, then cached) */
    src: (k) => memo('s:' + k, () => { gid = 0; return uri(svg(SCENES[k] ? SCENES[k]() : R(0, 0, 200, 150, '#333'))); }),
    img: (k, alt = '', cls = '') => `<img class="ph ${cls}" src="${Art.src(k)}" alt="${String(alt).replace(/"/g, '&quot;')}" draggable="false" decoding="async">`,
    animal: (i) => memo('a:' + i, () => { const [, bg, f] = ANIMALS[i % ANIMALS.length]; return uri(svg(R(-34, -38, 68, 68, bg) + f(), '-31 -36 62 62')); }),
    face: (h) => memo('f:' + h, () => { if (h === 'mochi.official') return Art.animal(4); const [w, bg, wear] = FACE[h] || ['me', '#556']; return uri(svg(R(-30, -80, 60, 60, bg) + person(0, 0, 1, w, { shadow: false, face: 'happy', wear }), '-17 -69 34 34')); }),
    voiceFace: (n) => VOICE_FACE[n],
  };
})();
