'use strict';
/* ============================================================
   ART: original flat SVG illustrations (no images, no emoji).
   One scene per map location. The same scene is used for the
   location header, the photo, the TV screen, the front page and
   the story cover, so every photo matches its caption.
   viewBox is always 400 x 240.
   ============================================================ */
const Art = (() => {
  let n = 0;
  const INK = '#1b1a17';
  const f = (v) => Math.round(v * 10) / 10;
  const rect = (x, y, w, h, fill, rx = 0, extra = '') => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${rx}" fill="${fill}" ${extra}/>`;
  const circ = (x, y, r, fill, extra = '') => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${fill}" ${extra}/>`;
  const ell = (x, y, rx, ry, fill, extra = '') => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${fill}" ${extra}/>`;
  const path = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;
  const line = (d, stroke, w, extra = '') => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
  const text = (x, y, t, size, fill, extra = '') => `<text x="${f(x)}" y="${f(y)}" font-family="Oswald, 'Arial Narrow', sans-serif" font-weight="700" font-size="${size}" fill="${fill}" text-anchor="middle" ${extra}>${t}</text>`;
  const at = (x, y, s, body, flip) => `<g transform="translate(${f(x)} ${f(y)}) scale(${flip ? -s : s} ${s})">${body}</g>`;

  /* ---------- backgrounds ---------- */
  function sky(top, bottom) {
    const id = 'ag' + (++n);
    return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient></defs>${rect(0, 0, 400, 240, `url(#${id})`)}`;
  }
  const SKIES = {
    day: () => sky('#6fb8e6', '#d8eef8'), dawn: () => sky('#e9805f', '#fbd9a6'), storm: () => sky('#3f4a5c', '#8d9aa9'),
    night: () => sky('#0b1433', '#2c3c6e'), dusk: () => sky('#39456e', '#b7837a'),
  };
  const ground = (y, fill) => rect(0, y, 400, 240 - y, fill);
  const room = (wall, floor, y = 165) => rect(0, 0, 400, y, wall) + rect(0, y, 400, 240 - y, floor) + rect(0, y - 3, 400, 6, 'rgba(0,0,0,.18)');
  const sun = (x, y, r = 18) => circ(x, y, r * 1.8, 'rgba(255,224,130,.28)') + circ(x, y, r, '#ffd34d');
  const moon = (x, y) => circ(x, y, 16, '#f4f0d0') + circ(x + 8, y - 5, 14, '#1c2853');
  const stars = () => [[30, 30], [70, 62], [118, 24], [160, 50], [215, 18], [262, 44], [300, 70], [345, 26], [378, 58], [52, 92], [240, 80]].map(([x, y], i) => circ(x, y, i % 3 ? 1.2 : 1.9, '#fff', 'opacity=".85"')).join('');
  const cloud = (x, y, s = 1, fill = '#fff') => at(x, y, s, ell(0, 0, 34, 13, fill) + circ(-12, -7, 13, fill) + circ(9, -10, 17, fill));
  const rain = (op = 0.55) => { let h = ''; for (let i = 0; i < 70; i++) { const x = (i * 61) % 420, y = (i * 37) % 210; h += `M${x} ${y}l-5 14`; } return line(h, '#dbe9ff', 1.2, `opacity="${op}"`); };
  const bolt = (x, y) => path(`M${x} ${y} l-14 34 h11 l-9 30 30-42 h-12 l10-22Z`, '#ffe27a', 'opacity=".9"');
  const mountain = (x, base, w, h, fill, snow) => path(`M${x - w / 2} ${base} L${x} ${base - h} L${x + w / 2} ${base}Z`, fill) + (snow ? path(`M${x - w * 0.12} ${base - h * 0.76} L${x} ${base - h} L${x + w * 0.12} ${base - h * 0.76} l-8 4 -7-5 -8 5Z`, '#eef6f4') : '');
  const hills = (y, fill) => path(`M0 ${y + 24} Q60 ${y - 22} 130 ${y + 8} T260 ${y + 4} T400 ${y - 6} V240 H0Z`, fill);
  function city(base, fill, lit, seed = 3) {
    let h = '', x = -5, r = seed * 37 + 11;
    const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
    while (x < 400) {
      const w = 26 + rnd() * 30, bh = 24 + rnd() * 62;
      h += rect(x, base - bh, w, bh, fill);
      if (lit) for (let wy = base - bh + 6; wy < base - 8; wy += 12) for (let wx = x + 5; wx < x + w - 6; wx += 10) if (rnd() < 0.34) h += rect(wx, wy, 4, 6, lit);
      x += w + rnd() * 4;
    }
    return h;
  }
  const water = (y, fill, foam = 'rgba(255,255,255,.35)') => {
    let h = rect(0, y, 400, 240 - y, fill);
    for (let row = 0, wy = y + 10; wy < 240; wy += 17, row++) for (let wx = (row % 2) * 34 - 20; wx < 400; wx += 68) h += line(`M${wx} ${wy}q9 -5 18 0t18 0`, foam, 2);
    return h;
  };
  const waves = (y, fill, amp = 14) => {
    let d = `M-20 ${y}`;
    for (let x = -20; x < 420; x += 60) d += ` q15 ${-amp} 30 0 t30 0`;
    return path(d + ' V250 H-20Z', fill);
  };

  /* ---------- nature ---------- */
  const tree = (x, y, s = 1, leaf = '#4f8a4a') => at(x, y, s, rect(-5, -34, 10, 34, '#6b4a2e', 2) + circ(0, -48, 24, leaf) + circ(-18, -36, 16, leaf) + circ(18, -36, 16, leaf) + circ(-6, -56, 14, 'rgba(255,255,255,.12)'));
  const pine = (x, y, s = 1, leaf = '#2f6b4a') => at(x, y, s, rect(-4, -12, 8, 12, '#5a3d26') + path('M0 -70 L-24 -36 H-11 L-30 -10 H30 L11 -36 H24Z', leaf));
  const palm = (x, y, s = 1) => at(x, y, s, line('M0 0 Q6 -36 0 -66', '#8a6238', 8) + line('M0 -66 q-26 -12 -40 8 M0 -66 q26 -14 42 4 M0 -66 q-14 -24 -36 -18 M0 -66 q16 -24 36 -16 M0 -66 q-2 -22 2 -30', '#3f7f46', 8));
  const bush = (x, y, s = 1, leaf = '#3f7a44') => at(x, y, s, circ(-12, -10, 13, leaf) + circ(8, -14, 16, leaf) + circ(22, -7, 10, leaf));

  /* ---------- people ---------- */
  function person(x, y, o = {}) {
    const s = o.s || 1, sk = SKIN[o.skin == null ? 1 : o.skin], top = o.top || '#4a6fa5', pants = o.pants || '#2c3550', hc = o.hairC || '#1d1a17';
    const sit = o.pose === 'sit', pose = o.pose || 'stand';
    let g = '';
    if (sit) g += line('M-6 -16 L14 -12 L16 -2 M-10 -12 L6 -8', pants, 9);
    else g += line('M-6 -30 L-7 -3 M6 -30 L7 -3', pants, 8) + line('M-10 -1 h6 M5 -1 h6', INK, 4);
    let u = '';
    u += path('M-13 -26 Q-14 -52 0 -52 Q14 -52 13 -26 Z', top);
    if (o.vest) u += path('M-11 -47 L-3 -50 L-3 -28 L-13 -28Z M11 -47 L3 -50 L3 -28 L13 -28Z', o.vest) + rect(-12, -38, 9, 3, '#eef3f3') + rect(3, -38, 9, 3, '#eef3f3');
    const arms = {
      stand: ['M-10 -46 L-16 -28', 'M10 -46 L16 -28', [-16, -27], [16, -27]],
      wave: ['M-10 -46 L-16 -28', 'M10 -46 L22 -54 L20 -68', [-16, -27], [20, -69]],
      cheer: ['M-10 -46 L-22 -56 L-20 -70', 'M10 -46 L22 -56 L20 -70', [-20, -71], [20, -71]],
      point: ['M-10 -46 L-16 -28', 'M10 -45 L20 -40 L32 -44', [-16, -27], [33, -44]],
      hold: ['M-10 -45 L-15 -33 L-5 -34', 'M10 -45 L15 -33 L5 -34', [-5, -34], [5, -34]],
      lift: ['M-10 -46 L-16 -28', 'M10 -46 L19 -60 L17 -76', [-16, -27], [17, -77]],
      carry: ['M-10 -45 L2 -36 L20 -38', 'M10 -45 L16 -36 L24 -38', [21, -38], [26, -38]],
      sit: ['M-10 -46 L-12 -30 L0 -26', 'M10 -46 L14 -30 L4 -26', [0, -26], [5, -26]],
    }[pose] || ['M-10 -46 L-16 -28', 'M10 -46 L16 -28', [-16, -27], [16, -27]];
    u += line(arms[0], top, 7) + line(arms[1], top, 7) + circ(arms[2][0], arms[2][1], 4, sk) + circ(arms[3][0], arms[3][1], 4, sk);
    u += rect(-3, -56, 6, 7, sk);
    if (o.hair === 'hijab') u += path('M-15 -62 Q-16 -79 0 -79 Q16 -79 15 -62 L18 -44 L-18 -44Z', hc);
    if (o.hair === 'long') u += path('M-13 -66 Q-16 -52 -12 -44 L12 -44 Q16 -52 13 -66Z', hc);
    u += circ(0, -64, 11, sk);
    if (o.hair === 'hijab') u += line('M-11 -66 Q-9 -75 0 -75 Q9 -75 11 -66', hc, 6);
    else if (o.hair === 'bun') u += circ(0, -78, 5, hc) + path('M-11 -64 Q-13 -77 0 -76 Q13 -77 11 -64 Q6 -71 0 -70 Q-6 -71 -11 -64Z', hc);
    else if (o.hair === 'curly') u += [[-9, -71], [-3, -75], [4, -75], [10, -70]].map(([a, b]) => circ(a, b, 5, hc)).join('');
    else if (o.hair === 'ponytail') u += path('M9 -72 Q21 -68 15 -52 Q14 -62 8 -66Z', hc) + path('M-11 -64 Q-13 -77 0 -76 Q13 -77 11 -64 Q6 -71 0 -70 Q-6 -71 -11 -64Z', hc);
    else if (o.hair !== 'bald') u += path('M-11 -64 Q-13 -77 0 -76 Q13 -77 11 -64 Q6 -72 -2 -70 Q-8 -71 -11 -64Z', hc);
    u += circ(-4, -63, 1.5, INK) + circ(4, -63, 1.5, INK) + line(o.sad ? 'M-4 -57 q4 -3 8 0' : 'M-4 -59 q4 3 8 0', '#8a3b2f', 1.5);
    if (o.glasses) u += line('M-8 -64 h7 M1 -64 h7 M-1 -64 h2', INK, 1.1) + circ(-4, -63, 4, 'none', `stroke="${INK}" stroke-width="1"`) + circ(4, -63, 4, 'none', `stroke="${INK}" stroke-width="1"`);
    if (o.beard) u += path('M-8 -60 Q0 -48 8 -60 Q4 -56 0 -56 Q-4 -56 -8 -60Z', hc);
    if (o.hat === 'helmet' || o.hat === 'hardhat') { const c = o.hatC || (o.hat === 'helmet' ? '#d8352a' : '#f2c230'); u += path('M-13 -68 Q-13 -82 0 -82 Q13 -82 13 -68Z', c) + rect(-15, -70, 30, 4, c, 2); }
    if (o.hat === 'cap') u += path('M-11 -69 Q-11 -79 0 -79 Q11 -79 11 -69Z', o.hatC || top) + rect(2, -71, 16, 3.5, o.hatC || top, 2);
    if (o.hat === 'police') u += path('M-12 -70 Q-12 -81 0 -82 Q12 -81 12 -70Z', '#3b3f2b') + rect(-13, -72, 26, 4, '#23261a') + circ(0, -76, 2.4, '#e2c044');
    if (o.hat === 'peci') u += path('M-11 -70 L-10 -80 Q0 -83 10 -80 L11 -70 Q0 -73 -11 -70Z', INK);
    g += `<g transform="translate(0 ${sit ? 14 : 0})">${u}</g>`;
    return at(x, y, s, g, o.flip);
  }
  const crowd = (y, count, seed = 1, fill = '#2b2f44') => { let h = ''; for (let i = 0; i < count; i++) { const x = (i + 0.5) * (400 / count) + ((i * seed * 13) % 9) - 4, yy = y + ((i * 7) % 11); h += circ(x, yy, 11, fill) + path(`M${x - 16} ${yy + 30} q0-20 16-20 t16 20Z`, fill); } return h; };

  /* ---------- buildings ---------- */
  const house = (x, y, w, h, wall, roof) => rect(x, y - h, w, h, wall) + path(`M${x - 8} ${y - h} L${x + w / 2} ${y - h - h * 0.62} L${x + w + 8} ${y - h}Z`, roof) + rect(x + w * 0.12, y - h * 0.68, w * 0.22, h * 0.3, '#33455e') + rect(x + w * 0.62, y - h * 0.68, w * 0.22, h * 0.3, '#33455e') + rect(x + w * 0.42, y - h * 0.45, w * 0.18, h * 0.45, '#6b4a2e');
  const mosque = (x, y, s = 1) => at(x, y, s, rect(-62, -62, 124, 62, '#f2e6cf') + path('M-34 -62 Q-36 -92 0 -108 Q36 -92 34 -62Z', '#2f8f7f') + line('M0 -108 v-12', '#e0a526', 3) + circ(0, -123, 4, '#e0a526') + [-88, 72].map((mx) => rect(mx, -102, 16, 102, '#e8d9bb') + path(`M${mx - 2} -102 q10 -26 20 0Z`, '#2f8f7f')).join('') + [-48, -14, 20].map((dx) => path(`M${dx} 0 v-28 q14 -20 28 0 v28Z`, '#7a5a3c')).join(''));
  const office = (x, y, w, h, fill, sign, signBg = '#14213d') => {
    let s = rect(x, y - h, w, h, fill) + rect(x - 4, y - h - 7, w + 8, 9, 'rgba(0,0,0,.25)');
    for (let row = y - h + 34; row < y - 34; row += 26) for (let cx = x + 12; cx < x + w - 22; cx += 30) s += rect(cx, row, 18, 16, '#9fc6e2', 1) + line(`M${cx + 9} ${row}v16`, '#fff', 1);
    s += rect(x + w / 2 - 14, y - 30, 28, 30, '#3a4a63') + line(`M${x + w / 2} ${y - 30}v30`, '#9fc6e2', 1.5);
    if (sign) s += rect(x + 8, y - h + 7, w - 16, 20, signBg, 3) + text(x + w / 2, y - h + 22, sign, 14, '#fff', 'letter-spacing="1"');
    return s;
  };

  /* ---------- props ---------- */
  const desk = (x, y, w, fill = '#8a5f3a') => rect(x, y, w, 9, fill, 2) + rect(x + 5, y + 9, 7, 240 - y - 9, 'rgba(0,0,0,.35)') + rect(x + w - 12, y + 9, 7, 240 - y - 9, 'rgba(0,0,0,.35)');
  const monitor = (x, y, w, h, inner = '') => rect(x + w / 2 - 4, y + h, 8, 10, '#333') + rect(x + w / 2 - 16, y + h + 9, 32, 4, '#333', 2) + rect(x, y, w, h, '#222', 4) + rect(x + 4, y + 4, w - 8, h - 8, '#1d4f8a') + (inner || line(`M${x + 10} ${y + 14}h${w * 0.6} M${x + 10} ${y + 24}h${w * 0.45} M${x + 10} ${y + 34}h${w * 0.55}`, '#bfe0ff', 3));
  const paper = (x, y, s = 1) => at(x, y, s, rect(-14, -19, 28, 19, '#fff') + line('M-9 -14h18 M-9 -9h13 M-9 -4h16', '#9a917e', 2));
  const mug = (x, y) => rect(x, y - 14, 12, 14, '#c8102e', 2) + line(`M${x + 12} ${y - 11}q6 3 0 8`, '#c8102e', 2.5) + line(`M${x + 4} ${y - 18}q-3 -5 1 -9`, '#fff', 1.5, 'opacity=".7"');
  const framed = (x, y, w, h, inner, frame = '#6b4a2a') => rect(x, y, w, h, frame, 2) + rect(x + 4, y + 4, w - 8, h - 8, '#fdf8ea') + inner;
  const wallMap = (x, y, w, h) => framed(x, y, w, h,
    path(`M${x + 8} ${y + h - 18} q${w * 0.2} -${h * 0.3} ${w * 0.4} -${h * 0.1} t${w * 0.45} -${h * 0.25} v${h * 0.45} H${x + 8}Z`, '#b8d6a2') +
    line(`M${x + 8} ${y + 18} q${w * 0.3} ${h * 0.2} ${w * 0.55} ${h * 0.1} t${w * 0.3} ${h * 0.5}`, '#7fb8d6', 5) +
    [[0.3, 0.35], [0.66, 0.6], [0.5, 0.75]].map(([a, b]) => circ(x + w * a, y + h * b, 4, '#c8102e')).join(''));
  const lamp = (x, y) => path(`M${x - 46} ${y + 110} L${x - 10} ${y} h20 L${x + 46} ${y + 110}Z`, 'rgba(255,230,160,.22)') + path(`M${x - 16} ${y + 6} L${x - 8} ${y - 8} h16 l8 14Z`, '#3a3a3a') + line(`M${x} ${y - 8}V0`, '#3a3a3a', 2);
  const boat = (x, y, s, hull, crew = []) => at(x, y, s,
    crew.map((c, i) => person(-22 + i * 30, 0, Object.assign({ s: 0.72, pose: 'sit' }, c))).join('') +
    path('M-56 -10 H56 Q60 10 40 14 H-42 Q-60 8 -56 -10Z', hull) + line('M-52 -8 H52', 'rgba(255,255,255,.45)', 4) + line('M-40 4 H40', 'rgba(0,0,0,.25)', 3));
  const woodBoat = (x, y, s, color, lampOn) => at(x, y, s,
    path('M-46 -6 Q0 6 50 -14 Q40 14 8 16 H-20 Q-42 12 -46 -6Z', color) + line('M-44 -5 Q0 8 48 -13', '#f2e6cf', 2.5) + line('M-4 2 V-34', '#6b4a2e', 3) +
    (lampOn ? circ(-4, -36, 16, 'rgba(255,215,110,.35)') + circ(-4, -36, 5, '#ffd76e') : path('M-4 -34 L18 -10 H-4Z', '#e9dcc0')) + (lampOn ? person(14, 2, { s: 0.55, top: '#2f6f8f', pose: 'wave' }) : ''));
  function ferry(x, y, s, o = {}) {
    const hull = o.hull || '#1f5fae', body = o.body || '#f4f7fa', win = o.lit ? '#ffd76e' : '#2b4766';
    let h = path('M-124 -30 H124 L104 6 H-102Z', hull) + rect(-118, -30, 236, 6, '#fff') +
      rect(-86, -62, 150, 32, body, 4) + rect(-58, -86, 96, 26, body, 4) + rect(8, -104, 22, 20, '#e0a526') + rect(8, -104, 22, 6, INK) +
      line('M-86 -62 H64 M-58 -86 H38', 'rgba(0,0,0,.18)', 2);
    for (let i = 0; i < 9; i++) h += rect(-78 + i * 15.5, -52, 9, 10, o.lit && i % 3 === 1 ? '#2b4766' : win, 1.5);
    for (let i = 0; i < 5; i++) h += rect(-48 + i * 17, -79, 10, 10, win, 1.5);
    h += text(-40, -9, 'KM BAHARI JAYA', 13, '#fff', 'letter-spacing="1"') + line('M76 -30 V-74 M76 -74 h16', '#8a8f98', 3);
    return `<g transform="translate(${x} ${y}) rotate(${o.tilt || 0}) scale(${s})">${h}</g>`;
  }
  const flare = (x, y) => line(`M${x} ${y + 62} q-6 -30 0 -60`, '#ff8a6a', 2, 'opacity=".7"') + circ(x, y, 17, 'rgba(255,70,60,.3)') + circ(x, y, 7, '#ff4438') + circ(x, y, 3, '#fff1c9');
  const flame = (x, y, s = 1) => at(x, y, s, path('M0 0 C-22 -4 -20 -30 -6 -40 C-8 -26 2 -28 2 -44 C16 -34 24 -18 18 -8 C14 -2 8 0 0 0Z', '#ff7a1a') + path('M2 0 C-8 -2 -10 -14 0 -22 C0 -14 8 -16 8 -22 C14 -14 14 -2 2 0Z', '#ffd34d'));
  const smoke = (x, y, s = 1, c = '#3b3a3d') => at(x, y, s, circ(0, 0, 14, c, 'opacity=".75"') + circ(10, -22, 20, c, 'opacity=".6"') + circ(-6, -48, 24, c, 'opacity=".45"') + circ(14, -74, 28, c, 'opacity=".3"'));
  const truck = (x, y, s, color = '#c8202c', label = '') => at(x, y, s,
    rect(-60, -46, 84, 36, color, 4) + rect(26, -40, 36, 30, color, 6) + rect(36, -34, 20, 13, '#bfe0ff', 2) + rect(-60, -24, 122, 6, '#f2f4f6') +
    line('M-54 -52 H16 M-48 -52 v6 M-30 -52 v6 M-12 -52 v6 M6 -52 v6', '#c9ced6', 3) + rect(40, -46, 9, 6, '#ffb52e', 2) +
    [-38, 40].map((wx) => circ(wx, -8, 11, INK) + circ(wx, -8, 4.5, '#9aa0a8')).join('') + (label ? text(-18, -29, label, 12, '#fff') : ''));
  const jet = (x1, y1, x2, y2) => line(`M${x1} ${y1} Q${(x1 + x2) / 2} ${Math.min(y1, y2) - 34} ${x2} ${y2}`, '#bfe4ff', 5, 'opacity=".9"') + [0, 9, -8].map((d) => circ(x2 + d, y2 + Math.abs(d) * 0.7, 3.2, '#e6f5ff')).join('');
  const kiosk = (x, y, w, burnt, label) => rect(x, y - 54, w, 54, burnt ? '#2a2523' : '#c9a57a') + path(`M${x - 5} ${y - 54} h${w + 10} l-7 -16 h${-(w - 4)}Z`, burnt ? '#1b1716' : '#c0504d') +
    rect(x + 6, y - 40, w - 12, 30, burnt ? '#100d0c' : '#5a4632') + (burnt ? line(`M${x + 8} ${y - 36} l${w * 0.4} 22 M${x + w - 9} ${y - 38} l-${w * 0.3} 26`, '#4a3b30', 3) : '') + (label ? rect(x + w / 2 - 17, y - 67, 34, 13, '#f2e6cf', 2) + text(x + w / 2, y - 57, label, 10, INK) : '');
  const tape = (y) => line(`M-5 ${y} L405 ${y - 6}`, '#f2c230', 9) + line(`M-5 ${y} L405 ${y - 6}`, INK, 3, 'stroke-dasharray="12 16"');
  const bed = (x, y) => rect(x - 4, y - 44, 9, 66, '#8a97a6', 3) + rect(x, y - 6, 170, 16, '#e8edf3', 6) + rect(x + 8, y - 20, 40, 16, '#fff', 8) + rect(x + 162, y - 26, 9, 48, '#8a97a6', 3) + line(`M${x + 16} ${y + 10}v20 M${x + 150} ${y + 10}v20`, '#8a97a6', 5);
  const engine = (x, y, s = 1) => at(x, y, s,
    rect(-88, -66, 176, 58, '#5d6a78', 8) + [-72, -40, -8, 24, 56].map((dx) => rect(dx, -92, 22, 28, '#7a8896', 4) + rect(dx + 4, -100, 14, 9, '#c0504d', 2)).join('') +
    circ(-96, -38, 24, '#414c58') + circ(-96, -38, 9, '#aab4bf') + rect(70, -54, 40, 32, '#46705a', 6) + line('M-70 -26 H60 M-70 -18 H40', '#35404b', 4) + line('M90 -54 q10 -40 -30 -46', '#c98b3a', 7) + rect(-100, -8, 214, 10, '#3a3f46', 3));
  const transformer = (x, y, s, label = 'T2') => at(x, y, s,
    rect(-46, -68, 92, 68, '#8b98a5', 5) + [-40, -28, -16, -4].map((dx) => line(`M${dx} -60 V-10`, '#6c7884', 5)).join('') +
    [-30, 0, 30].map((dx) => rect(dx - 4, -96, 8, 28, '#5a6570') + [0, 1, 2].map((i) => ell(dx, -90 + i * 8, 9, 3, '#c9b28a')).join('')).join('') +
    rect(12, -44, 28, 20, '#f2c230', 3) + text(26, -29, label, 14, INK) + rect(-52, 0, 104, 8, '#55606b'));
  const fence = (y, x1 = 0, x2 = 400, h = 56) => { let d = `M${x1} ${y - h} H${x2} M${x1} ${y - h / 2} H${x2}`; for (let x = x1; x <= x2; x += 12) d += ` M${x} ${y} V${y - h - 4}`; return line(d, '#5c6670', 2.4); };
  const pole = (x, y, h = 120) => line(`M${x} ${y} V${y - h} M${x - 20} ${y - h + 8} H${x + 20} M${x - 14} ${y - h + 22} H${x + 14}`, '#4c453c', 5) + line(`M${x - 20} ${y - h + 8} q-30 22 -70 16 M${x + 20} ${y - h + 8} q30 22 70 16`, '#2d2a26', 1.5);
  const generator = (x, y, s = 1) => at(x, y, s, rect(-62, -70, 124, 62, '#e0a526', 8) + rect(-52, -60, 52, 36, '#2f333a', 4) + line('M-46 -52 h40 M-46 -43 h40 M-46 -34 h40', '#868d96', 3) + circ(24, -46, 10, '#eef2f6') + line('M24 -46 l6 -5', '#c8102e', 2) + rect(12, -28, 36, 12, '#2f333a', 2) + circ(18, -22, 2.5, '#59d27a') + rect(-56, -8, 112, 8, '#4a4f56') + line('M40 -70 v-20 h22', '#6c737c', 9));
  const freezer = (x, y) => rect(x, y - 58, 92, 58, '#e8eef4', 6) + rect(x + 6, y - 52, 80, 24, '#9fc6e2', 4) + path(`M${x} ${y - 58} l6 -30 h80 l6 30Z`, '#c9d8e6') +
    [[14, '#f48fb1'], [34, '#8d5a3b'], [54, '#fff3b0'], [72, '#a5d6a7']].map(([dx, c]) => path(`M${x + dx - 9} ${y - 40} q9 -12 18 0 l-2 8 h-14Z`, c)).join('') +
    line(`M${x + 24} ${y - 28} v16 M${x + 52} ${y - 28} v24 M${x + 76} ${y - 28} v10`, '#f48fb1', 4) + ell(x + 50, y + 4, 38, 6, '#f7b7cf');
  const candle = (x, y, h = 18) => circ(x, y - h - 6, 11, 'rgba(255,215,110,.35)') + rect(x - 3, y - h, 6, h, '#f4ead2') + path(`M${x} ${y - h - 12} q6 7 0 11 q-6 -4 0 -11Z`, '#ffb52e');
  const cage = (x, y) => { let h = rect(x, y - 78, 92, 78, 'rgba(60,60,60,.25)') + rect(x - 3, y - 84, 98, 8, '#6c737c', 2) + rect(x - 3, y - 4, 98, 8, '#6c737c', 2); for (let dx = 0; dx <= 92; dx += 13) h += line(`M${x + dx} ${y - 78}V${y - 4}`, '#8a929c', 3); return h + path(`M${x + 92} ${y - 78} l34 12 v72 l-34 -10Z`, 'rgba(138,146,156,.35)', 'stroke="#8a929c" stroke-width="3"'); };
  const jeep = (x, y, s = 1) => at(x, y, s, path('M-58 -12 V-34 H-22 L-12 -56 H36 L44 -34 H58 V-12Z', '#56703f') + path('M-8 -52 H12 V-36 H-14Z M17 -52 H32 L38 -36 H17Z', '#bfe0ff') + [-34, 34].map((wx) => circ(wx, -10, 13, INK) + circ(wx, -10, 5, '#9aa0a8')).join('') + line('M-58 -24 h116', 'rgba(0,0,0,.2)', 4));
  const lifejacket = (x, y, s = 1) => at(x, y, s, path('M-14 0 V-30 Q-14 -38 -6 -38 L0 -28 L6 -38 Q14 -38 14 -30 V0 H3 L0 -22 L-3 0Z', '#ff7a1a') + rect(-14, -16, 11, 4, '#eef3f3') + rect(3, -16, 11, 4, '#eef3f3'));
  const shelf = (x, y, w) => { let h = rect(x, y, w, 6, '#6b4a2a'); const cols = ['#c8102e', '#14213d', '#2e8b57', '#e0a526', '#7a4d8c', '#3a78c2']; let cx = x + 4, i = 0; while (cx < x + w - 12) { const bw = 7 + (i % 3) * 2, bh = 22 + ((i * 7) % 12); h += rect(cx, y - bh, bw, bh, cols[i % cols.length], 1); cx += bw + 2; i++; } return h; };

  /* ---------- animals ---------- */
  function monkey(x, y, s = 1) {
    const fur = '#8a6a48', face = '#e3c29a';
    return at(x, y, s, line('M14 -8 q28 2 24 -22 q-3 -14 -14 -8', fur, 5) + ell(0, -18, 15, 18, fur) + line('M-10 -8 l-6 8 M10 -8 l6 8', fur, 7) + line('M-12 -24 l-10 12 M12 -24 l10 12', fur, 6) +
      circ(-14, -46, 5, face) + circ(14, -46, 5, face) + circ(0, -44, 14, fur) + ell(0, -41, 10, 10, face) + circ(-4, -45, 2, INK) + circ(4, -45, 2, INK) + line('M-4 -36 q4 3 8 0', '#6b3a2a', 1.6));
  }
  function leopard(x, y, s = 1, o = {}) {
    const body = o.mono ? '#b9c4bd' : '#d9a441', spot = o.mono ? '#3a453f' : '#3b2a1a', belly = o.mono ? '#dfe7e2' : '#f4d79a';
    let spots = '';
    [[-30, -34], [-16, -40], [-2, -32], [12, -39], [24, -30], [-24, -25], [2, -42], [16, -25], [-10, -28], [32, -36]].forEach(([a, b], i) => { spots += circ(a, b, i % 2 ? 2.6 : 3.4, spot); });
    return at(x, y, s,
      line('M-40 -34 q-30 2 -28 -24 q1 -14 12 -12', body, 8) + line('M-56 -68 q4 0 8 -2', spot, 8) +
      line('M-30 -20 L-34 -2 M-14 -20 L-10 -2 M18 -20 L14 -2 M34 -22 L40 -2', body, 9) +
      ell(0, -31, 44, 18, body) + ell(0, -21, 30, 7, belly) + spots +
      circ(40, -58, 6, body) + circ(60, -58, 6, body) + circ(50, -46, 17, body) + ell(52, -38, 9, 7, belly) +
      circ(44, -49, 2.4, o.mono ? '#fff' : INK) + circ(58, -49, 2.4, o.mono ? '#fff' : INK) + circ(52, -41, 2.6, spot) + line('M48 -36 q4 3 8 0', spot, 1.4) + circ(44, -57, 1.8, spot) + circ(55, -57, 1.8, spot), o.flip);
  }
  const goat = (x, y, s = 1) => at(x, y, s, line('M-14 -10 V0 M-6 -10 V0 M8 -10 V0 M16 -10 V0', '#6b5a48', 4) + ell(0, -17, 22, 12, '#efe8da') + ell(21, -28, 9, 8, '#efe8da') + line('M19 -35 l-5 -9 M24 -35 l1 -10', '#8a7a5a', 2.6) + circ(23, -30, 1.6, INK) + line('M28 -22 q2 7 -3 9', '#cfc5b2', 2.5));
  const robot = (x, y, s = 1) => at(x, y, s,
    rect(-30, -58, 60, 42, '#c9d3dd', 8) + rect(-22, -50, 44, 17, '#1d2b45', 5) + circ(-10, -42, 4.5, '#59e0ff') + circ(10, -42, 4.5, '#59e0ff') + line('M-8 -28 h16', '#1d2b45', 2.5) +
    line('M0 -58 v-11', '#8a929c', 3) + circ(0, -72, 4, '#c8102e') + line('M30 -44 h16 v-18 M-30 -40 l-14 12', '#8a929c', 6) + line('M42 -66 l4 -7 M50 -66 l-4 -7', '#8a929c', 3) +
    [-20, 20].map((wx) => circ(wx, -9, 10, INK) + circ(wx, -9, 4, '#9aa0a8')).join('') + line('M-20 -9 H20', INK, 3, 'stroke-dasharray="3 4"'));
  const bin = (x, y, c, label) => path(`M${x - 13} ${y - 30} h26 l-3 30 h-20Z`, c) + rect(x - 15, y - 34, 30, 6, c, 2) + text(x, y - 11, label, 9, '#fff');
  const medal = (x, y, s = 1) => at(x, y, s, path('M-9 -26 L0 -6 L9 -26 L3 -28 L0 -20 L-3 -28Z', '#c8102e') + circ(0, 4, 12, '#ffd34d', 'stroke="#c99a00" stroke-width="3"') + path('M0 -3 l2 5 5 0 -4 3 1.6 5 -4.6 -3 -4.6 3 1.6 -5 -4 -3 5 0Z', '#c99a00'));
  const printer = (x, y) => rect(x - 26, y - 22, 52, 22, '#d9dde3', 4) + rect(x - 16, y - 34, 32, 13, '#fff') + rect(x - 16, y - 12, 32, 5, '#2f333a', 2) + circ(x + 18, y - 17, 2.4, '#59d27a');
  const bicycle = (x, y) => [x - 26, x + 26].map((wx) => circ(wx, y - 16, 16, 'none', 'stroke="#2f333a" stroke-width="4"') + circ(wx, y - 16, 2.5, '#2f333a')).join('') + line(`M${x - 26} ${y - 16} L${x - 8} ${y - 40} H${x + 16} L${x + 26} ${y - 16} M${x - 8} ${y - 40} L${x + 2} ${y - 16} L${x + 16} ${y - 40} M${x - 14} ${y - 46} h12 M${x + 14} ${y - 40} l-2 -10 h9`, '#c8102e', 3.5);
  const radar = (x, y, r) => circ(x, y, r + 6, '#222') + circ(x, y, r, '#0d3a2a') + [0.33, 0.66, 0.99].map((k) => circ(x, y, r * k, 'none', 'stroke="#3fbf7f" stroke-width="1" opacity=".5"')).join('') + line(`M${x - r} ${y}h${2 * r} M${x} ${y - r}v${2 * r}`, '#3fbf7f', 1, 'opacity=".4"') +
    [[-.3, -.2, .28, '#2f7fd0'], [-.1, -.35, .2, '#1f4f9a'], [.2, .1, .24, '#2f7fd0'], [-.4, .1, .17, '#59e08a'], [0, -.1, .16, '#c8362c']].map(([a, b, rr, c]) => circ(x + a * r, y + b * r, rr * r, c, 'opacity=".75"')).join('') + line(`M${x} ${y} L${x + r * 0.72} ${y - r * 0.68}`, '#8dffc0', 2.5);
  const bars = (x, y, w) => rect(x, y - 52, w, 52, '#10243f', 3) + [14, 26, 38, 22, 44].map((h, i) => rect(x + 7 + i * ((w - 14) / 5), y - 5 - h, (w - 14) / 5 - 4, h, '#59b0ff', 1)).join('');
  const bag = (x, y) => rect(x - 24, y - 30, 48, 34, 'rgba(220,235,255,.65)', 4, 'stroke="#8fa8c4" stroke-width="1.5"') + rect(x - 20, y - 34, 40, 6, '#c8102e', 2) + line(`M${x - 16} ${y - 8} q10 -22 18 -6 t16 -2 M${x - 10} ${y - 4} q8 -8 22 -6`, '#1b1716', 3.5) + rect(x - 9, y - 22, 18, 9, '#fff', 1) + text(x, y - 15, 'EVID.', 7, INK);
  const microscope = (x, y) => line(`M${x - 14} ${y} H${x + 16} M${x + 8} ${y} q14 -20 -4 -34 M${x - 12} ${y - 14} H${x + 6}`, '#2f333a', 5) + line(`M${x - 8} ${y - 44} L${x + 4} ${y - 26}`, '#2f333a', 9);

  /* ---------- scenes: one per location (keys are "story:place") ---------- */
  const O = '#ff7a1a';
  const S = {
    'flood:village': () => SKIES.storm() + cloud(70, 36, 1.3, '#4a5568') + cloud(210, 26, 1.6, '#3f4858') + cloud(340, 40, 1.2, '#4a5568') + hills(96, '#5b6a63') +
      house(24, 158, 78, 46, '#d9c7a3', '#9a4a36') + house(132, 148, 66, 40, '#b9c9c2', '#59606e') + house(292, 156, 84, 50, '#e1cfa9', '#7a3b2c') +
      person(326, 92, { s: 0.62, top: '#c98b3a', hair: 'hijab', hairC: '#7a3b5c', pose: 'wave' }) + person(346, 100, { s: 0.45, top: '#d9534f', pose: 'cheer' }) +
      water(138, '#8a6a45', 'rgba(255,240,210,.35)') +
      boat(196, 188, 1.15, '#e05a1a', [{ top: O, vest: O, hat: 'helmet', hatC: '#f2f2f2' }, { top: '#8a3fb3', skin: 2, hair: 'hijab', hairC: '#2d4a8a' }, { top: O, hat: 'helmet', hatC: '#f2f2f2', skin: 3 }]) +
      line('M252 178 L282 214', '#6b4a2e', 4) + tree(392, 182, 0.8, '#3f6b47') + rain(0.5),
    'flood:mosque': () => SKIES.day() + sun(352, 40) + cloud(72, 44) + hills(122, '#8dbd7a') + mosque(128, 160, 1) + tree(268, 160, 0.9) + ground(158, '#cbb58c') +
      rect(214, 192, 120, 24, '#3f7fbf', 4) + rect(30, 196, 130, 24, '#c0504d', 4) +
      person(62, 206, { s: 0.9, pose: 'sit', top: '#3d7a5a', skin: 2 }) + person(104, 208, { s: 0.75, pose: 'sit', top: '#e0a526', hair: 'hijab', hairC: '#7a3b5c' }) + person(136, 210, { s: 0.55, pose: 'sit', top: '#d9534f' }) +
      path('M52 208 q14 -26 30 -2Z', '#e8e0cc') + person(246, 204, { s: 0.85, pose: 'sit', top: '#c98b3a', hair: 'hijab', hairC: '#3a5f8a' }) + person(292, 202, { s: 0.8, pose: 'sit', top: '#666f86', skin: 3, hairC: '#aaa' }) +
      person(372, 206, { top: '#f4f4f4', vest: '#2e8b57', skin: 2, pose: 'point', flip: true }) + rect(324, 190, 30, 20, '#55606b', 6) + ell(339, 190, 16, 5, '#e9e4d8') + line('M332 180 q-4 -8 2 -14 M346 180 q4 -8 -2 -16', '#fff', 2.5, 'opacity=".8"'),
    'flood:bpbd': () => room('#d9cdb4', '#8d8274') + lamp(200, 24) + wallMap(22, 26, 104, 72) + framed(282, 30, 92, 40, text(328, 57, 'BPBD', 22, '#e05a1a'), '#e05a1a') +
      truck(232, 196, 1.45, '#e05a1a', 'BPBD') + at(203, 126, 0.95, path('M-56 -10 H56 Q60 10 40 14 H-42 Q-60 8 -56 -10Z', '#2f6fb0') + line('M-52 -8 H52', 'rgba(255,255,255,.45)', 4)) +
      person(66, 212, { s: 1.15, top: '#e07a1f', vest: '#f2c230', hair: 'bun', pose: 'point' }) + person(352, 214, { s: 1.1, top: '#e07a1f', vest: '#f2c230', skin: 3, pose: 'carry', flip: true }),
    'flood:bmkg': () => room('#24344d', '#3d4a5e') + rect(18, 22, 104, 74, '#9fd0ef', 4) + line('M70 22v74 M18 59h104', '#1b2638', 4) + at(52, 96, 0.8, line('M0 0 v-30', '#8a929c', 5) + path('M-26 -46 q26 30 52 0 q-26 -10 -52 0Z', '#e8edf3') + line('M0 -38 l8 -20', '#8a929c', 3)) +
      radar(232, 92, 62) + bars(314, 96, 68) + desk(130, 172, 220, '#55606b') + monitor(146, 126, 58, 36) + monitor(272, 126, 58, 36) + mug(216, 172) +
      person(78, 222, { s: 1.3, top: '#f2f2f2', skin: 3, glasses: true, beard: true, pose: 'point' }),

    'robots:hall': () => sky('#233a78', '#5b4a8a') + path('M40 0 L118 176 H20Z M360 0 L282 176 H380Z', 'rgba(255,240,190,.16)') + rect(92, 18, 216, 34, '#c8102e', 6) + text(200, 42, 'SMAN 5 CHAMPIONS!', 20, '#fff', 'letter-spacing="1"') +
      rect(0, 172, 400, 16, '#a9713f') + ground(186, '#6b4428') + robot(262, 172, 1.2) + bin(324, 172, '#2a7de1', 'PLASTIC') + bin(362, 172, '#2e8b57', 'PAPER') +
      person(154, 174, { s: 1.45, top: '#f4f4f4', hair: 'hijab', hairC: '#2d4a8a', pose: 'lift' }) + medal(179, 62, 0.95) +
      person(74, 172, { s: 1, top: '#f4f4f4', pose: 'cheer', skin: 2 }) + person(42, 174, { s: 0.95, top: '#f4f4f4', hair: 'ponytail', pose: 'cheer' }) +
      [[30, 80, '#e0a526'], [66, 56, '#59b0ff'], [118, 84, '#f48fb1'], [226, 76, '#59d27a'], [300, 92, '#e0a526'], [350, 66, '#f48fb1'], [272, 66, '#fff'], [110, 122, '#fff']].map(([x, y, c], i) => rect(x, y, 6, 10, c, 1, `transform="rotate(${i * 37} ${x} ${y})"`)).join('') + crowd(214, 9, 2, '#1d1b33'),
    'robots:lab': () => room('#cfd9d4', '#7d766c') + shelf(20, 60, 110) + shelf(20, 110, 110) + lamp(232, 24) + framed(312, 34, 66, 52, medal(345, 58, 0.9)) +
      desk(96, 170, 230, '#8a5f3a') + robot(206, 170, 1.45) + rect(188, 112, 36, 30, '#f2c230', 4) + circ(198, 127, 8, '#55606b') + circ(214, 127, 5, '#aab4bf') +
      printer(302, 170) + line('M128 168 l20 -8 M140 170 l26 -3', '#8a929c', 4) +
      person(82, 222, { s: 1.35, top: '#3a6ea5', glasses: true, skin: 2, pose: 'point' }),
    'robots:garage': () => room('#c9bba0', '#948a7c', 172) + rect(20, 24, 150, 148, '#7d8894', 4) + line('M20 48h150 M20 72h150 M20 96h150 M20 120h150 M20 144h150', '#6a7480', 3) +
      wallMap(300, 30, 70, 46) + line('M196 46 l18 30 M222 44 v32 M242 46 l-8 30', '#4a4f56', 6) + bicycle(78, 176) + desk(200, 160, 150, '#8a5f3a') + printer(236, 160) + robot(304, 160, 0.85) +
      person(176, 214, { s: 1.05, top: '#e0a526', pose: 'point' }) + person(218, 222, { s: 1, top: '#8a3fb3', hair: 'ponytail', pose: 'hold', skin: 2 }) +
      person(334, 218, { s: 1.05, top: '#2d4a8a', hair: 'hijab', hairC: '#c8102e', pose: 'wave' }) + person(374, 214, { s: 1, top: '#3d7a5a', skin: 3, pose: 'stand' }) + rect(120, 208, 34, 5, '#8a929c', 2) + circ(140, 222, 4, '#8a929c') + circ(262, 232, 4, '#8a929c'),
    'robots:campus': () => room('#dfe4ea', '#8a8f98') + rect(96, 22, 208, 84, '#2e5b4a', 4, 'stroke="#8a6038" stroke-width="6"') + text(200, 50, 'ROBOTICS 101', 18, '#eef7ef') + line('M130 72h60 M130 88h100 M250 70l16 16 16-24', '#cfe6d8', 3) +
      [40, 360].map((x, i) => at(x, 170, 1, rect(-22, -12, 44, 12, '#55606b', 3) + line(i ? 'M0 -12 L-18 -62 L-46 -74' : 'M0 -12 L18 -62 L46 -74', '#e07a1f', 11) + circ(i ? -18 : 18, -62, 7, '#2f333a') + line(i ? 'M-46 -74 l-10 -6 M-46 -74 l-4 12' : 'M46 -74 l10 -6 M46 -74 l4 12', '#2f333a', 4))).join('') +
      desk(84, 176, 240, '#c9a57a') + monitor(100, 130, 62, 36) + monitor(176, 130, 62, 36) + monitor(252, 130, 62, 36) + crowd(216, 5, 3, '#3b4256'),

    'fire:market': () => SKIES.dawn() + city(150, '#8a5a55', null, 5) + ground(176, '#6e6259') + kiosk(18, 178, 66, false) + kiosk(94, 178, 70, true, 'C-12') + kiosk(174, 178, 70, true) + kiosk(254, 178, 62, true) +
      smoke(130, 104, 1.1) + smoke(214, 100, 1.3) + smoke(286, 108, 0.9) + flame(118, 160, 0.75) + flame(206, 156, 0.95) + flame(226, 170, 0.6) + flame(284, 164, 0.6) +
      truck(330, 214, 1, '#c8202c', 'DAMKAR') + line('M298 208 q-60 30 -204 0', '#d9a441', 6) +
      person(76, 214, { s: 1.15, top: '#b23a2a', hat: 'helmet', hatC: '#f2c230', vest: '#f2c230', pose: 'carry' }) + jet(106, 170, 190, 144) + person(44, 222, { s: 1.05, top: '#b23a2a', hat: 'helmet', skin: 3, pose: 'carry' }) + tape(226),
    'fire:office': () => SKIES.day() + sun(46, 38, 14) + city(150, '#b7c3cc', null, 8) + ground(184, '#b9ad97') + office(96, 186, 208, 128, '#e6d8bc', 'PASAR LAMA OFFICE', '#7a1020') + framed(312, 110, 62, 70, line('M322 126h42 M322 138h42 M322 150h42 M322 162h30', '#6b6355', 3)) +
      person(52, 216, { s: 1.1, top: '#d98c4a', hair: 'hijab', hairC: '#3b6b4a', sad: true, pose: 'hold' }) + person(92, 224, { s: 1.05, top: '#4a6fa5', skin: 3, sad: true }) + person(286, 222, { s: 1.1, top: '#7b5a2e', hair: 'bald', skin: 2, sad: true, pose: 'point', flip: true }) + person(330, 226, { s: 1, top: '#8a3fb3', hair: 'long', sad: true }) + person(366, 220, { s: 1.05, top: '#3d7a5a', hair: 'hijab', hairC: '#555', sad: true }),
    'fire:station': () => SKIES.day() + cloud(330, 42) + office(20, 172, 360, 132, '#c0504d', '') + rect(44, 74, 132, 98, '#3a3f46') + rect(224, 74, 132, 98, '#3a3f46') + rect(140, 42, 120, 24, '#f4f4f4', 4) + text(200, 60, 'DAMKAR', 18, '#c8202c', 'letter-spacing="3"') +
      ground(172, '#8f8a82') + truck(114, 200, 1.3, '#c8202c', 'DAMKAR') + truck(290, 196, 1.15, '#c8202c') +
      line('M120 220 q60 22 130 2 t130 6', '#d9a441', 6) + ell(232, 228, 52, 6, '#9cc7e2', 'opacity=".8"') +
      person(206, 222, { s: 1.05, top: '#2b3a55', skin: 3, sad: true, pose: 'point' }) + person(368, 226, { s: 1.05, top: '#2b3a55', sad: true, pose: 'carry', flip: true }) + rect(186, 208, 18, 16, '#3a78c2', 3),
    'fire:police': () => room('#c5ccd6', '#6d7380') + framed(26, 26, 96, 66, text(74, 54, 'KIOSK C-12', 13, INK) + line('M44 68h60 M44 78h40', '#8a929c', 3)) + framed(278, 24, 98, 72, line('M292 40h70 M292 52h54 M292 64h70 M292 76h40', '#8a929c', 3)) + lamp(200, 24) +
      person(70, 214, { s: 1.35, top: '#5a4632', hair: 'ponytail', hat: 'police', pose: 'point' }) +
      desk(104, 166, 280, '#f2f4f6') + bag(160, 162) + bag(222, 162) + bag(284, 162) + microscope(342, 164) + rect(118, 150, 16, 14, '#3a78c2', 3),

    'leopard:office': () => SKIES.day() + mountain(90, 170, 260, 128, '#5d8a6a', true) + mountain(300, 170, 250, 104, '#6f9a75') + ground(168, '#9ab87a') +
      rect(212, 76, 168, 106, '#8a5f3a') + line('M212 96h168 M212 116h168 M212 136h168 M212 156h168', '#74502f', 3) + path('M200 78 L296 34 L392 78Z', '#5a3d26') + rect(236, 120, 36, 62, '#4a3324') + framed(296, 102, 62, 46, leopard(322, 142, 0.4)) + rect(246, 58, 102, 18, '#f2e6cf', 3) + text(297, 71, 'TN GUNUNG SUNYI', 11, '#3f6b47') +
      pine(30, 190, 1) + person(132, 222, { s: 1.45, top: '#4f6b3a', hair: 'bun', glasses: true, pose: 'hold' }) +
      framed(92, 150, 80, 52, rect(96, 154, 72, 44, '#2f4a3c') + leopard(127, 196, 0.5) + leopard(149, 197, 0.26) + leopard(108, 197, 0.26, { flip: true })),
    'leopard:post': () => sky('#0d1a16', '#2b3f38') + pine(34, 196, 1.9, '#1d2f28') + pine(92, 178, 1.3, '#243a31') + pine(368, 196, 2, '#1d2f28') + pine(316, 170, 1.2, '#243a31') +
      path('M186 36 h44 l8 140 h-58Z', '#9fb5ad', 'opacity=".55"') + line('M198 44 v116 M212 40 v126 M224 50 v106', '#dfeee8', 3, 'opacity=".5"') + ell(208, 180, 66, 12, '#8aa39a') + ground(182, '#3a4d44') +
      leopard(176, 214, 1.35, { mono: true }) + leopard(92, 220, 0.7, { mono: true }) + leopard(300, 218, 0.72, { mono: true, flip: true }) +
      rect(0, 0, 400, 240, 'none', 0, 'stroke="#000" stroke-width="10"') + rect(10, 10, 130, 20, '#000', 3, 'opacity=".6"') + text(75, 25, 'CT-14  TUE 23:42', 13, '#e8f5ee', 'letter-spacing="1"') + circ(376, 22, 6, '#ff4438') + text(348, 27, 'REC', 13, '#e8f5ee'),
    'leopard:village': () => SKIES.day() + sun(344, 40) + mountain(120, 140, 300, 112, '#4f7f5f', true) + mountain(330, 140, 220, 80, '#5d8a6a') +
      [10, 44, 80, 116, 320, 356, 390].map((x, i) => pine(x, 140 + (i % 2) * 8, 0.85)).join('') + ground(142, '#a9c47e') +
      [0, 1, 2].map((row) => [30, 86, 142, 198].map((x) => bush(x + row * 12, 172 + row * 27, 0.9 + row * 0.1) + [-8, 6, 18].map((d) => circ(x + row * 12 + d, 160 + row * 27, 2.6, '#c8102e')).join('')).join('')).join('') +
      house(262, 176, 60, 34, '#e1cfa9', '#9a4a36') + goat(314, 214, 1.1) + goat(352, 224, 0.9) + fence(224, 280, 398, 30) + person(248, 228, { s: 1.05, top: '#b5653a', hair: 'hijab', hairC: '#8a4b2b', pose: 'carry' }),
    'leopard:lab': () => room('#d6cbb2', '#7d6c58') + wallMap(112, 18, 190, 112) + path('M160 108 l40 -54 34 40 20 -22 32 36Z', '#6f9a75') + circ(214, 78, 7, '#c8102e') + text(206, 36, 'MOUNT SUNYI N.P.', 12, '#3f6b47') +
      shelf(14, 56, 82) + shelf(14, 104, 82) + shelf(316, 56, 70) + at(350, 104, 1, circ(0, -18, 13, '#efe8da') + rect(-8, -10, 16, 10, '#efe8da', 3) + circ(-4, -20, 3, INK) + circ(5, -20, 3, INK)) +
      person(92, 214, { s: 1.4, top: '#f2f2f2', skin: 4, hair: 'curly', beard: true, glasses: true, pose: 'point' }) + desk(130, 180, 220, '#8a5f3a') + monitor(268, 134, 62, 38, leopard(296, 170, 0.34)) + paper(182, 180, 1.4) + paper(226, 180, 1.2) + mug(150, 180),

    'ferry:fishing': () => SKIES.night() + cloud(70, 34, 1.4, '#2b3450') + cloud(300, 30, 1.7, '#232c46') + bolt(348, 30) + flare(108, 48) +
      waves(146, '#173255', 18) + ferry(200, 164, 0.92, { hull: '#173f74', body: '#76828f', tilt: -4 }) + waves(178, '#1d4069', 20) +
      woodBoat(62, 196, 1, '#2f6f5a', true) + woodBoat(340, 200, 1.05, '#8a4a2e', true) + waves(212, '#245082', 16) + woodBoat(192, 222, 0.8, '#7a5a2e', true) + rain(0.45),
    'ferry:harbour': () => SKIES.day() + sun(46, 38, 15) + cloud(300, 36) + city(128, '#aebfcc', null, 4) + water(126, '#2f7fae') + ferry(226, 168, 1.1, {}) +
      rect(0, 184, 400, 14, '#a98a5f') + ground(196, '#8c7049') + line('M24 198v42 M104 198v42 M184 198v42 M264 198v42 M344 198v42', '#6b5433', 8) + line('M70 184 Q92 150 100 136 M310 184 Q300 160 292 140', '#d9c9a0', 3) +
      rect(322, 118, 68, 26, '#14213d', 4) + text(356, 137, 'PIER 3', 17, '#fff') + line('M356 144 v40', '#6b5433', 5) +
      person(36, 226, { s: 1.05, top: '#f4f4f4', hat: 'cap', hatC: '#14213d', skin: 3, pose: 'point' }) + person(72, 230, { s: 1, top: '#5a4632', hat: 'police' }),
    'ferry:basarnas': () => room('#cfd8e0', '#76808a') + rect(114, 18, 172, 30, '#e8641c', 5) + text(200, 40, 'BASARNAS', 21, '#fff', 'letter-spacing="4"') + line('M20 62 H150', '#55606b', 5) + [40, 76, 112].map((x) => lifejacket(x, 106, 1.05)).join('') + wallMap(292, 56, 86, 60) +
      desk(168, 138, 96, '#8a5f3a') + rect(190, 114, 42, 24, '#2f333a', 3) + line('M224 114 l12 -22', '#2f333a', 3) + circ(200, 126, 5, '#59d27a') +
      boat(104, 204, 1.35, '#e8641c', []) + boat(302, 208, 1.2, '#e8641c', []) +
      person(198, 226, { s: 1.15, top: '#e8641c', hat: 'cap', hatC: '#14213d', pose: 'point' }) + person(374, 220, { s: 1.05, top: '#e8641c', hat: 'helmet', hatC: '#f2f2f2', skin: 3, pose: 'carry', flip: true }) + lifejacket(26, 214, 1.2),
    'ferry:hospital': () => room('#d8ece6', '#9fb0ae') + rect(24, 24, 108, 72, '#9fd0ef', 4) + line('M78 24v72 M24 60h108', '#fff', 5) + framed(300, 30, 72, 50, rect(328, 40, 16, 30, '#c8102e') + rect(321, 47, 30, 16, '#c8102e')) +
      line('M352 176 V96 h-16', '#8a97a6', 4) + rect(328, 98, 16, 26, '#bfe0ff', 4) +
      bed(96, 168) + person(148, 178, { s: 1.3, top: '#d9a441', hair: 'hijab', hairC: '#3a5f8a', pose: 'hold' }) + path('M112 150 q30 -18 64 -2 l76 4 q14 2 14 16 v4 H112Z', '#c0504d') + line('M122 160 h134 M196 152 v20 M232 154 v18', 'rgba(255,255,255,.4)', 3) + mug(146, 140) +
      person(52, 220, { s: 1.2, top: '#f2f2f2', hair: 'ponytail', skin: 2, pose: 'point' }),
    'ferry:poly': () => room('#c9c2b4', '#6f6a62') + lamp(110, 24) + lamp(290, 24) + framed(166, 22, 78, 50, circ(205, 47, 17, 'none', 'stroke="#55606b" stroke-width="5"') + circ(205, 47, 5, '#55606b') + line('M205 24v8 M205 62v8 M182 47h8 M220 47h8', '#55606b', 5)) + shelf(20, 90, 84) + line('M328 40 l14 44 M352 40 v46 M372 40 l-10 44', '#4a4f56', 6) +
      engine(214, 188, 1.3) + person(54, 220, { s: 1.3, top: '#4a6fa5', vest: '#f2c230', hat: 'hardhat', hair: 'ponytail', glasses: true, pose: 'point' }) + person(372, 224, { s: 1.05, top: '#2b3a55', skin: 3, pose: 'hold' }),

    'blackout:substation': () => SKIES.day() + cloud(86, 40) + hills(136, '#7fa86a') + ground(170, '#c3bba9') + pole(46, 172, 122) + tree(364, 172, 1.9, '#3f7a3f') + [[336, 84], [356, 100], [382, 82], [348, 66]].map(([x, y]) => ell(x, y, 5, 7, '#f2a52e')).join('') +
      fence(170, 0, 400, 50) + transformer(206, 190, 1.25) + monkey(304, 120, 0.7) + line('M262 108 l-12 14 h10 l-14 16', '#ffd34d', 4) +
      person(112, 224, { s: 1.2, top: '#2f5fa8', hat: 'hardhat', vest: '#f2c230', skin: 3, pose: 'point' }) + person(298, 226, { s: 1.15, top: '#2f5fa8', hat: 'hardhat', vest: '#f2c230', pose: 'hold', flip: true }),
    'blackout:pln': () => SKIES.day() + sun(354, 36, 14) + city(160, '#b7c3cc', null, 2) + ground(184, '#b9ad97') + office(70, 186, 260, 142, '#dbe7f0', 'PLN KOTA HARAPAN', '#1d4f9a') + path('M200 70 l-10 20 h8 l-7 18 22 -24 h-9 l8 -14Z', '#ffd34d') + tree(34, 192, 1) + tree(368, 192, 0.9) + pole(386, 196, 130) +
      truck(84, 228, 0.8, '#1d4f9a', 'PLN') + person(262, 226, { s: 0.95, top: '#d9534f', sad: true, pose: 'wave' }) + person(292, 228, { s: 0.95, top: '#5a4632', skin: 3, sad: true }),
    'blackout:hospital': () => room('#9aa3ad', '#5e6670') + line('M0 30 H400', '#77808a', 12) + line('M80 30 v34 M320 30 v34', '#77808a', 9) + lamp(200, 36) + rect(150, 52, 100, 26, '#f4f4f4', 4) + rect(162, 57, 6, 16, '#c8102e') + rect(157, 62, 16, 6, '#c8102e') + text(212, 71, 'RSUD', 17, '#14213d') +
      generator(96, 188, 1.25) + generator(286, 188, 1.25) + person(196, 224, { s: 1.2, top: '#2e8b6e', hat: 'hardhat', glasses: true, pose: 'hold' }) + paper(196, 186, 1),
    'blackout:clinic': () => SKIES.day() + cloud(74, 40) + mountain(90, 150, 240, 106, '#4f7f5f') + [180, 216, 250, 290, 330, 372].map((x, i) => pine(x, 152 + (i % 2) * 8, 1.15 + (i % 3) * 0.15)).join('') + ground(156, '#a9c47e') +
      tree(374, 176, 1.3) + monkey(352, 112, 0.62) + rect(10, 82, 112, 24, '#f2e6cf', 4) + text(66, 99, 'BKSDA WILDLIFE', 13, '#3f6b47') +
      cage(112, 214) + jeep(302, 214, 1.15) + person(54, 224, { s: 1.15, top: '#5b7a3a', hat: 'cap', pose: 'point' }) + person(378, 228, { s: 1.05, top: '#5b7a3a', hat: 'cap', skin: 3, pose: 'carry', flip: true }),
    'blackout:shop': () => room('#e6cfa4', '#8a6d4f', 176) + rect(16, 20, 150, 14, '#c8102e', 3) + path('M16 34 h150 l-8 12 h-12 l-8 -8 -12 8 h-14 l-10 -8 -12 8 h-14 l-10 -8 -12 8 h-14 l-10 -8 -10 8 h-6Z', '#f4f4f4') + shelf(24, 92, 130) + shelf(24, 134, 130) + rect(290, 30, 86, 70, '#2c3c6e', 4) + line('M333 30v70 M290 65h86', '#6b4a2a', 5) +
      desk(16, 176, 150, '#8a5f3a') + candle(54, 176, 16) + candle(84, 176, 22) + candle(114, 176, 12) + freezer(256, 204) + person(214, 220, { s: 1.4, top: '#d9534f', hair: 'curly', sad: true, pose: 'point' }),

    'hq': () => room('#cdb894', '#7a5f45', 172) + rect(26, 24, 120, 84, '#9fd0ef', 3, 'stroke="#5a3d26" stroke-width="6"') + [[32, 30], [52, 44], [70, 36], [96, 52], [116, 28]].map(([x, h]) => rect(x, 105 - h, 18, h, '#7d8fa8')).join('') + line('M86 24v84 M26 66h120', '#5a3d26', 4) + cloud(58, 46, 0.6) + cloud(118, 82, 0.5) +
      framed(176, 26, 96, 56, text(224, 50, 'THE HARAPAN', 12, INK) + text(224, 68, 'HERALD', 16, '#c8102e', 'letter-spacing="2"')) + circ(336, 54, 28, '#f4eedf', 'stroke="#5a3d26" stroke-width="5"') + line('M336 54 V36 M336 54 h14', INK, 3.5) + lamp(248, 90) +
      person(96, 196, { s: 1.15, top: '#b3261e', hair: 'bun', glasses: true, pose: 'point' }) + desk(26, 178, 160, '#8a5f3a') + monitor(100, 130, 66, 40) + paper(54, 178, 1.3) + mug(76, 178) +
      person(306, 204, { s: 1.15, top: '#2f5d9b', pose: 'sit' }) + desk(214, 180, 164, '#8a5f3a') + monitor(228, 132, 66, 40) + rect(322, 164, 38, 16, '#c8102e', 5) + line('M322 164 q19 -14 38 0', '#c8102e', 6) + paper(362, 180, 1.1),
  };

  const svg = (key, label = '', cls = '') => {
    const make = S[key] || S.hq;
    return `<svg class="art-svg ${cls}" viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${esc(label)}" focusable="false">${make()}</svg>`;
  };

  return {
    keys: Object.keys(S),
    scene: svg,
    place: (storyId, p, cls) => svg(p.id === 'hq' ? 'hq' : storyId + ':' + p.id, p.id === 'hq' ? 'The Harapan Herald newsroom' : (p.photo ? p.photo.cap : p.name), cls),
    /* the story's main picture = the place whose photo shows the main event */
    cover(story, cls) { const p = story.places.find((x) => x.photo && x.photo.fit === 2) || story.places[0]; return svg(story.id + ':' + p.id, story.title, cls); },
    medal: () => `<svg class="medal-svg" viewBox="-20 -30 40 50" aria-hidden="true">${medal(0, 0, 1)}</svg>`,
    car: () => `<svg class="car-svg" viewBox="0 0 52 30" aria-hidden="true">${path('M3 22 V14 q1-3 5-3 l8-1 7-8 h13 l7 8 q7 1 7 7 v5Z', '#c8102e', 'stroke="#fff" stroke-width="1.5"')}${path('M24 4 h4 v7 h-10Z M31 4 h5 l5 7 h-10Z', '#bfe0ff')}${[13, 39].map((x) => circ(x, 22, 6, INK) + circ(x, 22, 2.4, '#c9ced6')).join('')}</svg>`,
    press: () => {
      const roller = (x, y, r) => `<g class="roller" style="transform-origin:${x}px ${y}px">${circ(x, y, r, '#55606b')}${circ(x, y, r - 7, '#7d8894')}${line(`M${x - r + 9} ${y}h${2 * r - 18} M${x} ${y - r + 9}v${2 * r - 18}`, '#3a3f46', 4)}</g>`;
      const sheet = (i) => `<g class="pr-sheet" style="animation-delay:${-i * 0.45}s">${rect(132, 96, 68, 44, '#fbf6e9', 2, 'stroke="#c9bd9f"')}${rect(138, 101, 56, 7, INK)}${line('M139 116h24 M139 123h24 M139 130h24', '#8f8673', 2.5)}${rect(170, 114, 24, 19, '#9aa6b2')}</g>`;
      return `<svg class="press-svg" viewBox="0 0 320 180" role="img" aria-label="Printing press">${rect(14, 150, 292, 14, '#2f333a', 4)}${rect(34, 40, 16, 112, '#3a3f46')}${rect(270, 40, 16, 112, '#3a3f46')}${rect(28, 28, 264, 16, '#c8102e', 5)}${text(160, 40, 'THE HARAPAN HERALD', 11, '#fff', 'letter-spacing="3"')}${line('M50 118 H270', '#d9d2c0', 6)}${[0, 1, 2, 3].map(sheet).join('')}${roller(90, 90, 36)}${roller(230, 90, 36)}${roller(90, 135, 15)}${roller(230, 135, 15)}</svg>`;
    },
  };
})();
