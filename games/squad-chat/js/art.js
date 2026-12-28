'use strict';
/* ============================================================
   ART: every picture in the game is drawn here as inline SVG —
   character portraits with expressions, stickers, photos,
   episode covers and the icon set. No image files.
   Portraits are drawn once per person + mood into a hidden
   sprite and re-used, so long chats stay light on slow phones.
   ============================================================ */
const SKINS = ['#ffe0c4', '#f3c79c', '#dba06f', '#b97a4b', '#8a5633'];
const INK = '#2b1d3f';
const ln = (d, c = INK, w = 3.4, x = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
const fp = (d, c, x = '') => `<path d="${d}" fill="${c}" ${x}/>`;
const el = (cx, cy, rx, ry, c, x = '') => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${c}" ${x}/>`;
const heart = (x, y, s, c) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 9C-12 0 -9 -10 -3 -9C-1 -9 0 -7 0 -6C0 -7 1 -9 3 -9C9 -10 12 0 0 9Z" fill="${c}"/>`;
const star5 = (x, y, r, c) => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.46 : r; d += (i ? 'L' : 'M') + (x + Math.cos(a) * q).toFixed(1) + ' ' + (y + Math.sin(a) * q).toFixed(1); } return `<path d="${d}Z" fill="${c}" stroke="${c}" stroke-width="${r * 0.18}" stroke-linejoin="round"/>`; };
const flower = (x, y, r, c, mid = '#ffd166') => [0, 72, 144, 216, 288].map((a) => `<ellipse cx="${x}" cy="${y - r * 0.62}" rx="${r * 0.42}" ry="${r * 0.62}" fill="${c}" transform="rotate(${a} ${x} ${y})"/>`).join('') + `<circle cx="${x}" cy="${y}" r="${r * 0.3}" fill="${mid}"/>`;

/* ---------- hair & headwear: b = behind the head, f = in front ---------- */
const FACE = 'M58 88C56 50 78 40 100 40C122 40 144 50 142 88C141 118 120 138 100 138C80 138 59 118 58 88Z';
const HAIR = {
  hijab: (c, d, l) => ({
    b: fp('M44 100C36 40 72 20 100 20C128 20 164 40 156 100C158 130 172 160 176 200L24 200C28 160 42 130 44 100Z', d),
    f: fp('M58 92C52 48 78 38 100 38C122 38 148 48 142 92C142 80 138 62 126 54C112 46 88 46 74 54C62 62 58 80 58 92Z', shadeHex(d, -0.25)) +
      `<path fill-rule="evenodd" d="M42 104C34 42 70 18 100 18C130 18 166 42 158 104C158 122 162 138 170 152C150 176 122 184 100 184C78 184 50 176 30 152C38 138 42 122 42 104ZM60 90C60 118 80 139 100 139C120 139 140 118 140 90C140 60 124 47 100 47C76 47 60 60 60 90Z" fill="${c}"/>` +
      ln('M62 122C74 150 104 158 148 150', d, 4) + ln('M52 146C74 168 110 172 146 162', d, 3.4) + ln('M70 28C54 40 48 60 48 84', l, 5, 'opacity=".55"'),
  }),
  spiky: (c, d, l) => ({ b: '', f: fp('M54 84C50 70 50 58 55 50L46 44L60 40L56 26L72 32L76 14L90 27L102 10L110 27L126 15L128 33L144 28L141 43L153 48L145 56C149 66 149 76 146 84C142 72 138 64 130 60C112 66 84 66 70 60C62 64 57 74 54 84Z', c) + ln('M78 34L84 46M104 28L104 42M126 38L120 48', l, 3.4, 'opacity=".5"') }),
  buns: (c, d, l, L) => ({
    b: `<circle cx="56" cy="34" r="21" fill="${c}"/><circle cx="144" cy="34" r="21" fill="${c}"/>` + ln('M46 28C52 20 62 22 66 28M134 28C140 20 150 22 154 28', l, 3, 'opacity=".6"') + fp('M50 80C40 112 44 140 38 160C52 160 64 150 66 130ZM150 80C160 112 156 140 162 160C148 160 136 150 134 130Z', d),
    f: fp('M52 96C46 52 70 28 100 28C130 28 154 52 148 96C144 82 140 72 134 66C126 72 108 72 100 58C92 72 74 72 66 66C60 72 56 82 52 96Z', c) + fp('M126 36C140 46 150 66 148 96C145 84 141 74 134 66C132 54 130 44 126 36Z', L.streak || '#ff5d8f') + ln('M72 42C66 48 62 54 60 62', l, 4, 'opacity=".5"'),
  }),
  fringe: (c, d, l) => ({
    b: fp('M50 92C44 50 66 30 100 30C134 30 156 50 150 92L144 112L56 112Z', d),
    f: fp('M50 98C42 52 64 24 102 24C140 24 158 52 150 98C148 86 144 76 138 70C136 78 130 84 124 86C126 78 126 72 124 66C116 82 100 92 78 94C84 86 86 80 86 74C76 82 66 88 62 98C58 92 54 94 50 98Z', c) + ln('M84 36C70 42 62 54 60 68M110 34C122 38 132 46 136 56', l, 3.6, 'opacity=".45"'),
  }),
  ponytail: (c, d, l) => ({
    b: fp('M128 34C170 26 182 66 170 100C164 120 170 132 178 142C156 144 142 126 146 102C148 84 142 70 128 62Z', d) + ln('M150 48C164 58 166 78 160 100', l, 3.4, 'opacity=".45"'),
    f: fp('M54 98C46 50 68 26 102 26C136 26 154 50 146 98C144 78 134 62 118 54C104 66 76 72 64 74C58 80 56 90 54 98Z', c) + ln('M108 36C92 38 76 46 68 58', l, 3.8, 'opacity=".5"'),
  }),
  curly: (c, d, l) => ({
    b: [[52, 66, 20], [148, 66, 20], [60, 42, 20], [140, 42, 20], [48, 86, 13], [152, 86, 13]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${d}"/>`).join(''),
    f: [[62, 56, 17], [78, 38, 19], [100, 30, 20], [122, 38, 19], [138, 56, 17], [88, 52, 13], [112, 52, 13], [70, 66, 9], [130, 66, 9]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join('') + ln('M72 36C76 30 82 30 86 34M98 24C104 20 110 22 112 28M122 38C128 36 132 40 132 46', l, 3.2, 'opacity=".5"'),
  }),
  bob: (c, d, l) => ({
    b: fp('M46 90C40 44 66 26 100 26C134 26 160 44 154 90C154 112 156 124 150 138C134 146 66 146 50 138C44 124 46 112 46 90Z', d),
    f: fp('M52 104C44 52 68 24 100 24C132 24 156 52 148 104C152 118 150 130 146 136C138 128 138 100 138 82C130 72 112 64 108 52C100 66 76 72 64 78C62 100 62 126 54 136C50 128 48 116 52 104Z', c) + ln('M82 36C68 44 62 56 60 70', l, 4, 'opacity=".5"'),
  }),
  short: (c, d, l) => ({ b: '', f: fp('M55 86C48 48 70 26 100 26C130 26 152 48 145 86C143 74 140 66 134 60C118 66 82 66 66 60C60 66 57 74 55 86Z', c) + ln('M74 40C82 34 92 32 102 33', l, 4, 'opacity=".45"') }),
  side: (c, d, l) => ({ b: '', f: fp('M54 88C44 46 70 22 106 25C142 26 154 54 146 88C143 72 138 64 130 58C112 64 84 62 74 52C74 64 60 70 54 88Z', c) + ln('M84 36C98 30 114 32 126 40', l, 4, 'opacity=".45"') }),
  long: (c, d, l) => ({
    b: fp('M44 92C38 44 66 24 100 24C134 24 162 44 156 92C156 130 166 156 162 176C136 184 64 184 38 176C34 156 44 130 44 92Z', d),
    f: fp('M52 104C44 50 68 26 100 26C132 26 156 50 148 104C146 82 134 66 100 50C66 66 54 82 52 104Z', c) + ln('M78 36C66 44 60 56 58 70M122 36C134 44 140 56 142 70', l, 3.8, 'opacity=".45"'),
  }),
  bowl: (c, d, l) => ({ b: '', f: fp('M50 88C44 46 68 26 100 26C132 26 156 46 150 88C146 90 142 88 140 80C116 74 84 74 60 80C58 88 54 90 50 88Z', c) + ln('M74 42C82 36 94 34 104 35', l, 4, 'opacity=".45"') }),
  balding: (c, d) => ({ b: '', f: fp('M55 92C50 74 52 58 62 48C60 60 62 70 60 80ZM145 92C150 74 148 58 138 48C140 60 138 70 140 80Z', c) + fp('M62 48C72 30 128 30 138 48C120 40 80 40 62 48Z', c, 'opacity=".85"') }),
};

/* ---------- clothes (drawn on the shoulders) ---------- */
const BODY = 'M22 200C24 168 52 158 84 150L116 150C148 158 176 168 178 200Z';
const OUTFIT = {
  uniform: (c, d, L) => fp(BODY, '#f7f7ff') + fp('M82 150L100 172L118 150L126 160L108 182L100 172L92 182L74 160Z', '#dfe0f2') + fp('M95 172L105 172L109 200L91 200Z', L.tie || '#6b7a90') + `<rect x="130" y="172" width="22" height="16" rx="3" fill="#f0e6c8" stroke="#c9b37a" stroke-width="2"/>`,
  jersey: (c, d) => fp(BODY, c) + fp('M80 151C86 170 114 170 120 151L112 150C108 160 92 160 88 150Z', '#fff') + fp('M22 200C24 180 34 170 48 163L56 200ZM178 200C176 180 166 170 152 163L144 200Z', d) + `<text x="100" y="196" font-family="Fredoka,sans-serif" font-size="24" font-weight="700" fill="#fff" text-anchor="middle">7</text>`,
  tshirt: (c, d) => fp(BODY, c) + ln('M80 152C88 166 112 166 120 152', d, 5) + ln('M44 180L48 200M156 180L152 200', d, 4),
  hoodie: (c, d) => fp(BODY, c) + fp('M66 158C70 184 130 184 134 158L124 150C116 164 84 164 76 150Z', d) + ln('M88 174L86 196M112 174L114 196', '#fff', 3.4),
  jacket: (c, d) => fp(BODY, '#fff') + fp('M22 200C24 168 52 158 82 150L94 200ZM178 200C176 168 148 158 118 150L106 200Z', c) + ln('M40 170L48 200M160 170L152 200', '#fff', 3.4, 'opacity=".8"') + ln('M82 151L94 199M118 151L106 199', d, 3.4),
  blazer: (c, d) => fp(BODY, '#fff') + fp('M22 200C24 168 52 158 82 150L100 200ZM178 200C176 168 148 158 118 150L100 200Z', c) + fp('M82 150L70 164L82 172L78 178L100 200ZM118 150L130 164L118 172L122 178L100 200Z', d),
  batik: (c, d) => fp(BODY, c) + [[46, 182], [66, 172], [132, 172], [154, 182], [78, 194], [122, 194]].map(([x, y]) => flower(x, y, 8, shadeHex(c, 0.45), '#fff3cf')).join('') + ln('M82 151L100 174L118 151', d, 5),
};

/* ---------- faces ---------- */
function eyes(L, mood) {
  const x1 = 81, x2 = 119, y = 92, lash = L.lash, col = L.eye || '#3b2417';
  const both = (f) => f(x1, -1) + f(x2, 1);
  const lashes = (x, s) => (lash ? ln(`M${x + s * 9} ${y - 8}L${x + s * 14} ${y - 13}M${x + s * 11} ${y - 4}L${x + s * 16} ${y - 7}`, INK, 2.8) : '');
  if (mood === 'happy') return both((x, s) => ln(`M${x - 9} ${y + 3}Q${x} ${y - 10} ${x + 9} ${y + 3}`, INK, 4.4) + lashes(x, s));
  if (mood === 'laugh') return ln(`M${x1 - 9} ${y - 7}L${x1 + 8} ${y}L${x1 - 9} ${y + 7}M${x2 + 9} ${y - 7}L${x2 - 8} ${y}L${x2 + 9} ${y + 7}`, INK, 4.4);
  if (mood === 'cry' || mood === 'sleepy') return both((x, s) => ln(`M${x - 9} ${y - 1}Q${x} ${y + 8} ${x + 9} ${y - 1}`, INK, 4.2) + lashes(x, s));
  if (mood === 'love') return heart(x1, y, 1.35, '#ff3d6e') + heart(x2, y, 1.35, '#ff3d6e') + el(x1 - 5, y - 6, 2.6, 2.2, '#fff') + el(x2 - 5, y - 6, 2.6, 2.2, '#fff');
  if (mood === 'dizzy') return both((x) => ln(`M${x - 7} ${y - 6}L${x + 7} ${y + 6}M${x + 7} ${y - 6}L${x - 7} ${y + 6}`, INK, 4));
  const wow = mood === 'wow', half = mood === 'flat' || mood === 'sick' || (L.sleepy && mood !== 'wow' && mood !== 'angry');
  const dx = mood === 'think' ? 3 : mood === 'flat' ? 3 : 0, dy = mood === 'think' ? -4 : mood === 'sad' ? 2 : 0;
  const rx = wow ? 11 : 9.6, ry = wow ? 13 : 11.6;
  return both((x, s) => el(x, y, rx, ry, '#fff') + el(x + dx, y + 1 + dy, wow ? 4.6 : 6.6, wow ? 5.6 : 8.4, col) + el(x + dx, y + 2 + dy, wow ? 2.4 : 3.6, wow ? 3 : 4.8, '#160c10') +
    el(x + dx - 2.4, y - 2.4 + dy, wow ? 1.6 : 2.6, wow ? 1.8 : 3, '#fff') + (half ? fp(`M${x - 12} ${y - 14}L${x + 12} ${y - 14}L${x + 11} ${y - 1}Q${x} ${y - 5} ${x - 11} ${y - 1}Z`, SKINS[L.skin]) + ln(`M${x - 10} ${y - 1}Q${x} ${y - 5} ${x + 10} ${y - 1}`, INK, 3.6)
      : ln(`M${x - rx} ${y - 5}Q${x} ${y - ry - 5} ${x + rx} ${y - 5}`, INK, 3.8)) + lashes(x, s));
}
function brows(L, mood) {
  const c = L.browC || '#2b1a12', w = L.thick ? 6 : 4.4, y = 70;
  const P = {
    happy: [y - 3, y - 7, y - 3], laugh: [y - 2, y - 7, y - 4], love: [y - 3, y - 8, y - 4], wow: [y - 6, y - 12, y - 7], sad: [y + 4, y - 1, y - 6], cry: [y + 4, y, y - 5], sick: [y + 3, y, y - 4],
    angry: [y - 5, y + 1, y + 8], flat: [y + 2, y + 1, y + 2], sleepy: [y + 1, y - 2, y], dizzy: [y + 3, y - 2, y - 5], think: [y - 2, y - 5, y], smile: [y + 1, y - 4, y],
  }[mood] || [y + 1, y - 4, y];
  const up = mood === 'think' ? 7 : 0;
  return ln(`M69 ${P[0]}Q79 ${P[1]} 91 ${P[2]}`, c, w) + ln(`M131 ${P[0] - up}Q121 ${P[1] - up} 109 ${P[2] - up / 2}`, c, w);
}
function mouth(L, mood) {
  const lip = '#8c2f3a', gap = L.gap ? '<rect x="98.6" y="112" width="2.8" height="5" fill="#8c2f3a"/>' : '';
  switch (mood) {
    case 'happy': return fp('M82 112Q100 117 118 112Q116 131 100 131Q84 131 82 112Z', lip) + fp('M84 112.5Q100 117 116 112.5L115 117.5Q100 121 85 117.5Z', '#fff') + gap + el(100, 128, 7, 3.4, '#ff7d8e');
    case 'laugh': case 'love': return fp('M78 110Q100 114 122 110Q121 135 100 135Q79 135 78 110Z', lip) + fp('M80 110.5Q100 115 120 110.5L118.5 117Q100 121 81.5 117Z', '#fff') + gap + el(100, 130, 9, 4.4, '#ff7d8e');
    case 'wow': return el(100, 121, 7, 9, lip) + el(100, 126, 4.4, 3, '#ff7d8e');
    case 'sad': return ln('M88 123Q100 113 112 123', lip, 4);
    case 'cry': return fp('M85 125Q88 112 100 112Q112 112 115 125Q108 120 100 121Q92 120 85 125Z', lip);
    case 'angry': return fp('M84 125Q88 113 100 113Q112 113 116 125Q100 119 84 125Z', '#fff', `stroke="${lip}" stroke-width="3.4" stroke-linejoin="round"`) + ln('M100 113L100 120M92 114.5L91.5 121M108 114.5L108.5 121', lip, 2);
    case 'flat': return ln('M88 119L112 119', lip, 4);
    case 'sick': return ln('M86 120Q91 115 96 120T106 120T115 119', lip, 4);
    case 'think': return ln('M92 120Q102 115 110 119', lip, 4);
    case 'sleepy': return el(100, 119, 5, 6, lip);
    case 'dizzy': return ln('M88 118Q94 124 100 118T112 118', lip, 4);
    default: return ln('M85 113Q100 127 115 113', lip, 4.4) + (L.gap ? fp('M96 118.5L104 118.5L103 123L97 123Z', '#fff') : '');
  }
}
function moodFx(mood) {
  switch (mood) {
    case 'cry': return fp('M72 98C66 110 66 118 72 119C78 118 78 110 72 98ZM128 98C122 110 122 118 128 119C134 118 134 110 128 98Z', '#6cc8ff');
    case 'laugh': return fp('M64 86C56 92 54 98 58 101C63 102 66 96 64 86ZM136 86C144 92 146 98 142 101C137 102 134 96 136 86Z', '#6cc8ff');
    case 'angry': return ln('M146 36L152 46M160 34L154 46M144 54L153 50M164 52L155 50', '#ff3d5a', 4.6);
    case 'love': return heart(36, 46, 1.1, '#ff5d8f') + heart(166, 34, 1.5, '#ff5d8f');
    case 'think': return `<circle cx="158" cy="52" r="4" fill="#fff"/><circle cx="168" cy="38" r="6" fill="#fff"/><circle cx="180" cy="20" r="9" fill="#fff"/>`;
    case 'wow': return ln('M34 48L22 40M30 66L16 66M166 48L178 40M170 66L184 66', '#ffd166', 5);
    case 'sleepy': return '<g fill="#fff" font-family="Fredoka,sans-serif" font-weight="700"><text x="150" y="44" font-size="26">z</text><text x="168" y="26" font-size="18">z</text></g>';
    case 'sick': return fp('M136 74C130 84 130 90 136 91C142 90 142 84 136 74Z', '#6cc8ff');
    default: return '';
  }
}
/* the full portrait: 200 × 200 */
function portraitSvg(L, mood = 'smile') {
  L = Object.assign({ skin: 1, hair: 'short', hairC: '#241812', top: '#5c6bc0', outfit: 'tshirt' }, L || {});
  if (L.sick && mood === 'smile') mood = 'sick';
  const sk = SKINS[L.skin] || SKINS[1], skD = shadeHex(sk, -0.16), hc = L.hairC, h = (HAIR[L.hair] || HAIR.short)(hc, shadeHex(hc, -0.28), shadeHex(hc, 0.4), L);
  const top = L.top, topD = shadeHex(top, -0.24), hij = L.hair === 'hijab';
  let s = h.b;
  s += fp('M86 126L114 126L116 156Q100 170 84 156Z', skD);
  s += (OUTFIT[L.outfit] || OUTFIT.tshirt)(top, topD, L);
  if (!hij) s += el(57, 94, 8, 11, sk) + el(143, 94, 8, 11, sk) + ln('M55 90Q59 94 56 99M145 90Q141 94 144 99', skD, 2.6);
  s += fp(FACE, sk);
  s += fp('M62 106C68 128 84 138 100 138C116 138 132 128 138 106C130 122 116 130 100 130C84 130 70 122 62 106Z', skD, 'opacity=".55"');
  const blush = { happy: 0.6, laugh: 0.6, love: 0.8, sick: 0.75, cry: 0.5 }[mood] || 0.32;
  s += el(70, 109, 8, 4.8, '#ff6f7d', `opacity="${blush}"`) + el(130, 109, 8, 4.8, '#ff6f7d', `opacity="${blush}"`);
  if (L.freckles) s += [[66, 103], [73, 106], [79, 102], [121, 102], [127, 106], [134, 103]].map(([x, y]) => el(x, y, 1.7, 1.7, shadeHex(sk, -0.34))).join('');
  if (L.lines) s += ln('M66 116Q70 120 74 119M134 116Q130 120 126 119', skD, 2.6);
  s += `<g class="eyes">${eyes(L, mood)}</g>${brows(L, mood)}`;
  s += ln('M97 102Q100 107 104 103', shadeHex(sk, -0.32), 3);
  s += mouth(L, mood);
  if (L.mustache) s += fp('M80 111C86 104 96 105 100 108C104 105 114 104 120 111C112 113 106 112 100 111C94 112 88 113 80 111Z', hc);
  if (L.mole) s += el(118, 115, 2.1, 2.1, '#4a2c1c');
  if (L.plaster) s += '<g transform="rotate(-24 134 104)"><rect x="124" y="99.5" width="20" height="9" rx="4.5" fill="#ffd9a8"/><rect x="130.5" y="99.5" width="7" height="9" fill="#f0b878"/></g>';
  if (L.glasses) s += (L.glasses === 'round' ? `<g fill="rgba(210,235,255,.2)" stroke="${L.glassC || '#1f1a30'}" stroke-width="3.8"><circle cx="80" cy="93" r="16.5"/><circle cx="120" cy="93" r="16.5"/></g>` : `<g fill="rgba(210,235,255,.2)" stroke="${L.glassC || '#1f1a30'}" stroke-width="3.8"><path d="M63 82H97V96Q96 108 80 108Q64 108 63 96ZM103 82H137V96Q136 108 120 108Q104 108 103 96Z" stroke-linejoin="round"/></g>`) + ln('M96.5 90Q100 87 103.5 90', L.glassC || '#1f1a30', 3.8);
  s += h.f;
  if (L.ribbon) s += fp('M130 40C120 28 112 34 114 46C118 50 126 48 130 44C134 48 144 52 150 46C152 34 142 28 130 40Z', L.ribbon) + el(131, 42, 5, 5, shadeHex(L.ribbon, -0.25));
  if (L.flower) s += flower(140, 58, 17, '#fff6f8', '#ffc94d') + flower(152, 74, 10, '#ffd3df', '#ffc94d');
  if (L.band) s += fp('M54 72C76 60 124 60 146 72L146 60C124 48 76 48 54 60Z', L.band) + ln('M60 66C80 56 120 56 140 66', '#fff', 2.6, 'opacity=".55"');
  if (L.clip) s += star5(70, 52, 12, '#ffd166');
  if (L.earring) s += star5(57, 114, 7, L.earring) + star5(143, 114, 7, L.earring);
  if (L.pin) s += star5(128, 156, 8, '#ffd166') + `<rect x="40" y="170" width="26" height="15" rx="3" fill="${INK}"/><rect x="44" y="174" width="18" height="2.6" fill="#fff"/><rect x="44" y="179" width="12" height="2.6" fill="#fff" opacity=".7"/>`;
  if (L.brooch) s += flower(128, 158, 10, '#ffd166', '#fff');
  if (L.phones) s += ln('M58 168C66 186 134 186 142 168', '#1f1a30', 7) + `<rect x="46" y="150" width="19" height="28" rx="9" fill="${L.phones}"/><rect x="135" y="150" width="19" height="28" rx="9" fill="${L.phones}"/>`;
  if (L.headset) s += ln('M50 92C46 34 154 34 150 92', '#1f1a30', 8) + `<rect x="40" y="80" width="18" height="32" rx="9" fill="${L.headset}"/><rect x="142" y="80" width="18" height="32" rx="9" fill="${L.headset}"/>` + ln('M50 110Q54 132 78 130', '#1f1a30', 4) + el(80, 130, 5, 4, '#1f1a30');
  if (L.lanyard) s += ln('M80 154L100 190L120 154', L.lanyard, 5);
  if (L.sick) s += fp('M96 128L128 118L131 123L99 133Z', '#fff') + el(130, 120, 4.4, 4.4, '#ff3d5a') + `<g transform="translate(74 36)"><rect width="52" height="17" rx="8" fill="#cfeaff"/><rect x="6" y="6" width="40" height="5" rx="2.5" fill="#9cd0f5"/></g>`;
  return s + moodFx(mood);
}

/* ---------- sprite: one <symbol> per look + mood ---------- */
const Art = {
  seen: {},
  sprite() {
    let s = document.getElementById('art-sprite');
    if (!s) { document.body.insertAdjacentHTML('afterbegin', '<svg id="art-sprite" width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"></svg>'); s = document.getElementById('art-sprite'); this.seen = {}; }
    return s;
  },
  use(look, mood) {
    const key = Object.values(look).join('_').replace(/[^\w]/g, '') + '-' + mood, sp = this.sprite();
    if (!this.seen[key]) { this.seen[key] = 1; sp.insertAdjacentHTML('beforeend', `<symbol id="p-${key}" viewBox="0 0 200 200">${portraitSvg(look, mood)}</symbol>`); }
    return '#p-' + key;
  },
  /* round avatar */
  round(look, mood, bg) {
    return `<svg viewBox="0 0 200 200" class="avatar" aria-hidden="true"><circle cx="100" cy="100" r="100" fill="${bg || '#3a3566'}"/><circle cx="150" cy="40" r="60" fill="#fff" opacity=".08"/><use href="${this.use(look, mood)}" x="14" y="22" width="172" height="172"/></svg>`;
  },
  /* cut-out bust, no background */
  bust(look, mood, cls = '') { return `<svg viewBox="0 0 200 200" class="bust ${cls}" aria-hidden="true"><use href="${this.use(look, mood)}" width="200" height="200"/></svg>`; },
  at(id, mood, x, y, w) { return `<use href="${this.use(CAST[id].look, mood)}" x="${x}" y="${y}" width="${w}" height="${w}"/>`; },
};
function avatar(L, opts = {}) { return Art.round(L, opts.mood || 'smile', opts.bg); }

/* ---------- icons ---------- */
const ICONS = {
  back: '<path d="M15 5l-7 7 7 7"/>', close: '<path d="M6 6l12 12M18 6L6 18"/>', next: '<path d="M9 5l7 7-7 7"/>',
  chats: '<path d="M4 6a2 2 0 012-2h12a2 2 0 012 2v8a2 2 0 01-2 2h-7l-5 4v-4a2 2 0 01-2-2z" class="f"/><path d="M8 9h8M8 12h5"/>',
  squad: '<circle cx="9" cy="8" r="3.5" class="f"/><path d="M2.5 20c.4-4 3-6 6.5-6s6.1 2 6.5 6"/><path d="M16 5a3 3 0 010 6M18 14.5c2 .8 3.2 2.7 3.5 5.5"/>',
  hotline: '<path d="M5 4h4l2 5-2.5 1.5a12 12 0 005 5L15 13l5 2v4a2 2 0 01-2 2C10 21 3 14 3 6a2 2 0 012-2z" class="f"/><path d="M15 4a5 5 0 015 5"/>',
  practice: '<path d="M4 12a8 8 0 0113.7-5.6L20 8.5M20 4v4.5h-4.5M20 12a8 8 0 01-13.7 5.6L4 15.5M4 20v-4.5h4.5"/><path d="M9 12l2.2 2.2L15 10"/>',
  book: '<path d="M4 5a2 2 0 012-2h5v17H6a2 2 0 00-2 1zM20 5a2 2 0 00-2-2h-5v17h5a2 2 0 012 1z" class="f"/>',
  words: '<path d="M4 20L9 5l5 15M5.7 15h6.6"/><path d="M20 12v8M20 16a3 3 0 11-6 0 3 3 0 016 0z"/>',
  badges: '<circle cx="12" cy="9" r="6" class="f"/><path d="M8.5 14L7 21l5-2.5L17 21l-1.5-7"/><path d="M12 6.5l.9 1.7 1.9.3-1.4 1.3.3 1.9-1.7-.9"/>',
  settings: '<circle cx="12" cy="12" r="3" class="f"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/>',
  profile: '<rect x="3" y="5" width="18" height="14" rx="2.5" class="f"/><circle cx="8.5" cy="11" r="2"/><path d="M5.5 16c.5-1.6 1.6-2.3 3-2.3s2.5.7 3 2.3M14.5 10H18M14.5 14H18"/>',
  pick: '<path d="M4 6a2 2 0 012-2h12a2 2 0 012 2v8a2 2 0 01-2 2h-7l-5 4v-4a2 2 0 01-2-2z" class="f"/><path d="M8.5 10l2.5 2.5L16 8"/>',
  respond: '<path d="M10 5L4 10.5 10 16v-3.5c5 0 8 1.5 10 5.5 0-6-3-10-10-10z" class="f"/>',
  tiles: '<rect x="3" y="4" width="8" height="6" rx="1.5" class="f"/><rect x="13" y="4" width="8" height="6" rx="1.5"/><rect x="3" y="14" width="11" height="6" rx="1.5"/><rect x="16" y="14" width="5" height="6" rx="1.5" class="f"/>',
  swipe: '<rect x="7" y="3" width="10" height="13" rx="2" class="f"/><path d="M5 20h14M8 17.5L5 20l3 2.5M16 17.5l3 2.5-3 2.5" transform="translate(0 -1)"/>',
  voice: '<path d="M4 14v-2a8 8 0 0116 0v2"/><rect x="3" y="13" width="5" height="7" rx="2" class="f"/><rect x="16" y="13" width="5" height="7" rx="2" class="f"/>',
  type: '<rect x="2.5" y="6" width="19" height="12" rx="2" class="f"/><path d="M6 10h.01M9 10h.01M12 10h.01M15 10h.01M18 10h.01M7 14h10"/>',
  chaos: '<path d="M3 6h18M6 10h12M9 14h8M11 18h4M13 21h1"/>',
  hat: '<path d="M7 16V5h10v11M3 16h18M7 12.5h10" /><path d="M7 5h10v7H7z" class="f"/>',
  send: '<path d="M4 12L20 4l-5 16-3.5-6.5z" class="f"/><path d="M11.5 13.5L20 4"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3" class="f"/><path d="M5 11a7 7 0 0014 0M12 18v3"/>',
  clip: '<path d="M19 11l-7.5 7.5a4.5 4.5 0 01-6.4-6.4L13 4.3a3 3 0 014.3 4.2l-7.6 7.6a1.5 1.5 0 01-2.1-2.1L14 7.5"/>',
  smile: '<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5c1.8 2 5.2 2 7 0M9 9.5h.01M15 9.5h.01"/>',
  play: '<path d="M8 5l11 7-11 7z" class="f"/>', pause: '<path d="M8 5v14M16 5v14" stroke-width="4"/>', speaker: '<path d="M4 9.5v5h3.5L12 19V5L7.5 9.5z" class="f"/><path d="M15.5 9a4 4 0 010 6M18 6.5a8 8 0 010 11"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/>', bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 00-3.5 10.9c.6.5.9 1.3 1 2.1h5c.1-.8.4-1.6 1-2.1A6 6 0 0012 3z" class="f"/>',
  skip: '<path d="M5 5l9 7-9 7zM18 5v14"/>', erase: '<path d="M9 5h11v14H9l-6-7zM12 9.5l5 5M17 9.5l-5 5"/>', pinned: '<path d="M12 21s7-6 7-11.5A7 7 0 005 9.5C5 15 12 21 12 21z" class="f"/><circle cx="12" cy="9.5" r="2.5"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" class="f"/>', lock: '<rect x="5" y="11" width="14" height="9" rx="2" class="f"/><path d="M8 11V8a4 4 0 018 0v3"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>', home: '<path d="M4 11l8-7 8 7v9h-5v-5H9v5H4z" class="f"/>', retry: '<path d="M4 12a8 8 0 108-8 8 8 0 00-6 2.7L4 9M4 4v5h5"/>', teacher: '<path d="M3 9l9-5 9 5-9 5zM7 11.5V16c2.5 2.5 7.5 2.5 10 0v-4.5M21 9v6" />',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', turtle: '<path d="M4 15a7 7 0 0114 0zM18 13.5c2 0 3-.8 3-2s-1-2-2-2M6 15l-1 3M15 15l1 3"/>', note: '<path d="M6 3h9l4 4v14H6zM9 11h7M9 15h7M14 3v5h5" />', fire: '<path d="M12 3c1 4 5 5.5 5 11a5 5 0 01-10 0c0-2 1-3.5 2-4.5.2 1.5 1 2 1.5 2C10.5 8 10.5 5.5 12 3z" class="f"/>',
  star: '<path d="M12 3l2.7 5.7 6.300.8-4.600 4.300 1.200 6.200L12 17l-5.600 3 1.200-6.200L3 9.5l6.300-.8z" class="f"/>', heart: '<path d="M12 20S3.5 15 3.5 9a4.5 4.5 0 018.5-2 4.5 4.5 0 018.5 2c0 6-8.5 11-8.5 11z" class="f"/>', crown: '<path d="M4 18L3 7l5 4 4-6 4 6 5-4-1 11z" class="f"/>', camera: '<path d="M4 8h3l1.5-2.5h7L17 8h3a1 1 0 011 1v9a1 1 0 01-1 1H4a1 1 0 01-1-1V9a1 1 0 011-1z" class="f"/><circle cx="12" cy="13" r="3.5"/>', party: '<path d="M4 20l4.5-12 7.5 7.5z" class="f"/><path d="M14 8c0-2 1-3 3-3M16 11c2-1 4 0 4 2M12 4v.01M20 6v.01M19 17v.01"/>', edit: '<path d="M4 20l1-4L16 5l3 3L8 19zM14 7l3 3" class="f"/>',
  gift: '<path d="M4 11h16v9H4z" class="f"/><path d="M3 7h18v4H3zM12 7v13M12 7C9 7 7 5.8 7 4.3S9.5 2 12 7c2.5-5 5-4.2 5-2.7S15 7 12 7z"/>',
  music: '<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5" class="f"/><circle cx="16.5" cy="16" r="2.5" class="f"/>', trans: '<path d="M4 6h9M8.5 4v2M11 6c-1 4-3.5 6.5-7 8M6 9c1.5 2.5 3.5 4 6 5M12.5 20l4-10 4 10M14 17h5"/>',
};
const ico = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ''}</svg>`;

/* rank shield (0–8) and badge medal */
const RANK_C = ['#8b86a8', '#5fd3ff', '#3ee6b0', '#7aa7ff', '#7c5cff', '#c58bff', '#ff5d8f', '#ffb347', '#ffd166'];
const rankSvg = (i) => `<svg viewBox="0 0 40 44" class="rank-ic" aria-hidden="true"><path d="M20 2L37 9V22C37 33 29 39 20 42C11 39 3 33 3 22V9Z" fill="${RANK_C[i] || RANK_C[0]}"/><path d="M20 2L37 9V22C37 33 29 39 20 42Z" fill="#000" opacity=".14"/>${star5(20, 21, 9, '#fff')}</svg>`;
const medal = (icon, on) => `<span class="medal${on ? ' on' : ''}">${ico(on ? icon : 'lock')}</span>`;

/* ---------- logo ---------- */
const logoSvg = () => `<svg viewBox="0 0 120 110" class="logo-svg" aria-hidden="true"><path d="M22 8H78Q96 8 96 26V54Q96 72 78 72H46L24 92V72H22Q4 72 4 54V26Q4 8 22 8Z" fill="#ff5d8f"/><path d="M52 30H96Q114 30 114 48V72Q114 90 98 90V106L80 90H52Q36 90 36 72V48Q36 30 52 30Z" fill="#fff" stroke="#1b1534" stroke-width="5"/>${ln('M56 58Q61 50 66 58M84 58Q89 50 94 58', INK, 5)}${fp('M62 66Q75 71 88 66Q87 80 75 80Q63 80 62 66Z', '#8c2f3a')}${heart(24, 32, 1.3, '#fff')}</svg>`;

/* ---------- stickers: a cut-out character (or Raka's cats) with a caption ---------- */
function catSvg(x, y, s, c, extra = '') {
  return `<g transform="translate(${x} ${y}) scale(${s})">${fp('M-34 -10L-32 -48L-10 -32ZM34 -10L32 -48L10 -32Z', c)}${el(0, 0, 40, 34, c)}${fp('M-29 -22L-28 -38L-17 -30ZM29 -22L28 -38L17 -30Z', '#ff9bb0')}${ln('M-20 -4Q-14 -11 -8 -4M8 -4Q14 -11 20 -4', INK, 4)}${fp('M-4 5H4L0 10Z', '#ff6f8d')}${ln('M0 10Q-6 17 -11 12M0 10Q6 17 11 12M-28 6L-46 2M-28 12L-45 15M28 6L46 2M28 12L45 15', INK, 3)}${extra}</g>`;
}
const STICKERS = {
  party: { mood: 'laugh', cap: 'YAY!', fx: () => star5(34, 40, 12, '#ffd166') + star5(170, 60, 9, '#3ee6b0') + '<rect x="24" y="92" width="10" height="10" fill="#ff5d8f" transform="rotate(20 29 97)"/><rect x="172" y="104" width="10" height="10" fill="#5fd3ff" transform="rotate(40 177 109)"/><circle cx="50" cy="20" r="5" fill="#5fd3ff"/>' },
  love: { mood: 'love', cap: 'LOVE IT', fx: () => '' }, hug: { mood: 'happy', cap: 'BIG HUG', fx: () => heart(38, 60, 1.6, '#ff5d8f') + heart(166, 50, 1.2, '#ff5d8f') },
  onstage: { mood: 'happy', cap: 'WE DID IT!', fx: () => `<g transform="rotate(-28 158 150)"><rect x="152" y="140" width="12" height="46" rx="5" fill="#3b3560"/><circle cx="158" cy="132" r="15" fill="#c9c6e2"/><path d="M146 128H170M146 136H170M152 120V146M164 120V146" stroke="#8b87b0" stroke-width="2"/></g>` + star5(34, 44, 13, '#ffd166') + star5(172, 36, 9, '#ff5d8f') },
  flowers: { mood: 'happy', cap: 'THANK YOU', fx: () => flower(34, 150, 20, '#fff6f8') + flower(166, 152, 20, '#ffd3df') + flower(30, 60, 13, '#d9b8ff') },
  sip: { mood: 'love', cap: 'SO SWEET', fx: () => '' }, planner: { mood: 'happy', cap: 'PLANNED!', fx: () => '<g transform="rotate(8 156 150)"><rect x="134" y="122" width="46" height="58" rx="5" fill="#3ee6b0"/><rect x="140" y="130" width="34" height="42" rx="3" fill="#fff"/><path d="M146 140l3 3 6-6M146 153l3 3 6-6M160 141h9M160 154h9" stroke="#1a9e7a" stroke-width="3" fill="none"/></g>' },
  meh: { mood: 'flat', cap: 'HMM.', fx: () => '' }, huff: { mood: 'angry', cap: 'HEY!', fx: () => '' }, oof: { mood: 'dizzy', cap: 'OOF', fx: () => '' }, tears: { mood: 'cry', cap: 'OUCH', fx: () => '' },
};
const CATS = {
  catparty: () => catSvg(100, 104, 1.45, '#ff9f43', fp('M-14 -30L0 -66L14 -30Z', '#7c5cff') + `<circle cx="0" cy="-66" r="6" fill="#ffd166"/>` + ln('M-9 -42L5 -36M-5 -53L8 -47', '#fff', 3)) + star5(30, 50, 11, '#ffd166') + star5(170, 44, 9, '#3ee6b0'),
  catnight: () => fp('M150 20A44 44 0 10176 92A52 52 0 01150 20Z', '#ffe08a') + catSvg(88, 122, 1.35, '#8c93c9') + '<g fill="#fff" font-family="Fredoka,sans-serif" font-weight="700"><text x="24" y="66" font-size="30">z</text><text x="44" y="44" font-size="22">z</text></g>',
  cats: () => catSvg(56, 84, 0.92, '#f4f1ff') + catSvg(146, 84, 0.92, '#54506e') + catSvg(100, 134, 1.05, '#ff9f43'),
};
const CAT_CAP = { catparty: 'FIRST ORDER!', catnight: 'GOOD NIGHT', cats: 'X-3 CATS' };
function stickerSvg(key, from) {
  const cap = (t) => { const w = Math.max(74, t.length * 14 + 22); return `<rect x="${100 - w / 2}" y="164" width="${w}" height="32" rx="16" fill="#7c5cff" stroke="#fff" stroke-width="5"/><text x="100" y="187" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="20" fill="#fff">${t}</text>`; };
  if (CATS[key]) return `<svg viewBox="0 0 200 200" class="stk-svg" role="img" aria-label="Sticker: ${CAT_CAP[key]}"><g class="stk-cut">${CATS[key]()}</g>${cap(CAT_CAP[key])}</svg>`;
  const k = STICKERS[key] || STICKERS.party, look = who(from).look;
  return `<svg viewBox="0 0 200 200" class="stk-svg" role="img" aria-label="Sticker: ${k.cap}"><g class="stk-cut"><use href="${Art.use(look, k.mood)}" x="10" y="0" width="180" height="180"/>${k.fx()}</g>${cap(k.cap)}</svg>`;
}

/* ---------- photos sent in the chats ---------- */
const PHOTOS = {
  schedule: () => `<rect width="240" height="150" fill="#3ee6b0"/><rect x="14" y="12" width="212" height="126" rx="8" fill="#fffdf7"/><rect x="14" y="12" width="212" height="28" rx="8" fill="#1a7f63"/><text x="120" y="32" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="16" font-weight="600" fill="#fff">MPLS · DAY 1</text>${[['06.45', 'Hall', '#7c5cff'], ['08.00', 'School tour', '#ff9f1c'], ['10.00', 'Ekskul expo', '#ff5d8f']].map(([t, n, c], i) => `<rect x="26" y="${50 + i * 28}" width="60" height="21" rx="6" fill="${c}"/><text x="56" y="${65 + i * 28}" text-anchor="middle" font-family="Nunito,sans-serif" font-size="13" font-weight="900" fill="#fff">${t}</text><text x="98" y="${65 + i * 28}" font-family="Nunito,sans-serif" font-size="14" font-weight="800" fill="#2b1d3f">${n}</text>`).join('')}`,
  queue: () => `<rect width="240" height="150" fill="#ffcf8a"/><rect y="112" width="240" height="38" fill="#c98a55"/><rect x="164" y="40" width="76" height="82" fill="#8a4b2d"/><path d="M156 44H240V22H168Z" fill="#ff5d5d"/><path d="M176 22L170 44H186L190 22ZM206 22L204 44H220V22Z" fill="#fff"/><text x="204" y="66" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="15" font-weight="700" fill="#ffe9c9">BAKSO</text><rect x="172" y="84" width="60" height="8" rx="3" fill="#ffe9c9"/>${el(202, 80, 13, 6, '#fff')}${el(202, 77, 9, 4, '#a5673f')}${['bima', 'ayu', 'raka', 'dinda', 'fajar'].map((id, i) => Art.at(id, ['sad', 'sleepy', 'flat', 'think', 'wow'][i], -22 + i * 34, 62 - (i % 2) * 6, 86)).join('')}<rect y="136" width="240" height="14" fill="#a56a3c"/>`,
  catpack: () => `<rect width="240" height="150" fill="#5c6bc0"/><rect x="12" y="10" width="216" height="130" rx="12" fill="#eef0ff"/>${[['#ff9f43', 58, 58], ['#54506e', 120, 58], ['#f7b9c8', 182, 58], ['#c9a27a', 88, 108], ['#9fd8c4', 152, 108]].map(([c, x, y]) => `<circle cx="${x}" cy="${y}" r="27" fill="#fff"/>${catSvg(x, y + 4, 0.5, c)}`).join('')}`,
  morning: () => `<rect width="240" height="150" fill="#ffb7a5"/><circle cx="120" cy="84" r="36" fill="#ffe08a"/><path d="M0 104L60 62L104 104L150 56L240 108V150H0Z" fill="#8f7bd6"/><path d="M0 122Q60 100 120 120T240 116V150H0Z" fill="#4fa07b"/>${flower(28, 126, 20, '#ff6f9c')}${flower(64, 136, 15, '#fff6f8')}${flower(210, 126, 21, '#ff6f9c')}${flower(176, 137, 15, '#ffd3df')}${flower(18, 30, 13, '#fff6f8')}${flower(224, 28, 14, '#fff6f8')}<text x="120" y="38" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="22" font-weight="700" fill="#fff" stroke="#c2456b" stroke-width="5" paint-order="stroke">Good Morning</text>`,
};
const photoSvg = (k) => `<svg viewBox="0 0 240 150" class="photo-svg" aria-hidden="true">${PHOTOS[k] ? PHOTOS[k]() : ''}</svg>`;

/* ---------- episode covers (320 × 150): a place + the people in it ---------- */
const R = (x, y, w, h, c, r = 0, e = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" ${r ? `rx="${r}"` : ''} ${e}/>`;
const COVERS = {
  ep01: () => R(0, 0, 320, 150, '#8fd8ff') + `<circle cx="276" cy="28" r="16" fill="#fff3b0"/>` + el(60, 30, 26, 8, '#fff') + el(82, 26, 18, 8, '#fff') + R(70, 46, 180, 80, '#fff6e0') + fp('M60 48L160 18L260 48Z', '#e4574c') + R(146, 74, 28, 52, '#7a4b2d', 3) + [84, 112, 186, 214].map((x) => R(x, 62, 20, 18, '#79b9e8', 2) + R(x, 92, 20, 18, '#79b9e8', 2)).join('') + R(88, 49, 144, 14, '#2a6fa8', 3) + '<text x="160" y="59.5" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="9.5" font-weight="600" fill="#fff">SMA LENTERA NUSANTARA</text>' + R(0, 122, 320, 28, '#7fbf6a') + R(20, 60, 12, 66, '#7a5234') + el(26, 48, 34, 30, '#3c8a54') + ln('M10 60V96M20 66V104M36 66V100M46 58V90', '#2d6b41', 3) + Art.at('dinda', 'happy', 62, 60, 92) + Art.at('kezia', 'wow', 188, 60, 92),
  ep02: () => R(0, 0, 320, 150, '#ffd59a') + R(0, 0, 320, 34, '#f4793b') + [0, 40, 80, 120, 160, 200, 240, 280].map((x, i) => fp(`M${x} 30H${x + 40}V44A20 12 0 01${x} 44Z`, i % 2 ? '#fff' : '#ff5d5d')).join('') + R(20, 60, 96, 40, '#8a4b2d', 4) + '<text x="68" y="86" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="17" font-weight="700" fill="#ffe9c9">KANTIN</text>' + R(0, 122, 320, 28, '#a5673f') + R(0, 118, 320, 9, '#c98a55') + Art.at('bima', 'cry', 116, 48, 104) + Art.at('fajar', 'laugh', 214, 48, 104) + [44, 62, 80].map((x) => R(x, 108, 24, 12, '#e0a04b', 6) + ln(`M${x + 6} 111L${x + 9} 117M${x + 14} 111L${x + 17} 117`, '#a8691f', 2)).join('') + R(38, 119, 74, 5, '#fff', 2),
  ep03: () => R(0, 0, 320, 150, '#5b3fa8') + [0, 1, 2, 3].map((i) => fp(`M${i * 80} 0H${i * 80 + 80}L${i * 80 + 40} 26Z`, ['#ffd166', '#ff5d8f', '#3ee6b0', '#5fd3ff'][i])).join('') + [[14, '#ff5d8f', 'BAND'], [118, '#c58bff', 'DANCE'], [222, '#5fd3ff', 'ROBOT']].map(([x, c, t]) => R(x, 44, 86, 24, c, 5) + `<text x="${x + 43}" y="61" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="15" font-weight="700" fill="#241b3f">${t}</text>` + R(x + 2, 66, 82, 58, shadeHex(c, 0.65))).join('') + R(0, 120, 320, 30, '#3d2a78') + Art.at('kezia', 'happy', 14, 60, 92) + Art.at('ayu', 'smile', 116, 60, 92) + Art.at('raka', 'sad', 218, 60, 92),
  ep04: () => R(0, 0, 320, 150, '#2f5d50') + R(20, 14, 280, 82, '#3f7a69', 5, 'stroke="#c99a5b" stroke-width="6"') + ln('M50 36C60 26 70 46 80 36S100 26 110 36M50 50C60 60 70 40 80 50S100 60 110 50M60 34V52M76 36V50M92 36V52', '#fff', 2.6, 'opacity=".85"') + '<text x="214" y="46" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="17" font-weight="600" fill="#fff" opacity=".9">MONDAY!!!</text>' + ln('M176 54H254', '#ff8f8f', 3) + R(0, 122, 320, 28, '#a5673f') + Art.at('dinda', 'angry', 14, 52, 100) + Art.at('bima', 'wow', 110, 52, 100) + Art.at('kezia', 'cry', 208, 52, 100),
  ep05: () => R(0, 0, 320, 150, '#1c2250') + R(196, 14, 96, 72, '#3a4a9c', 4, 'stroke="#59609c" stroke-width="5"') + fp('M262 24A20 20 0 10276 56A24 24 0 01262 24Z', '#ffe9a8') + star5(218, 34, 5, '#fff') + star5(230, 62, 4, '#fff') + R(0, 118, 320, 32, '#6b4a34') + R(24, 74, 10, 44, '#c9b37a') + fp('M12 78L20 48H40L48 78Z', '#ffd166') + fp('M12 78L-10 118H78L48 78Z', '#ffe9a8', 'opacity=".25"') + R(56, 104, 52, 8, '#ff5d8f', 2) + R(60, 96, 46, 8, '#5fd3ff', 2) + R(54, 88, 50, 8, '#3ee6b0', 2) + Art.at('raka', 'dizzy', 108, 42, 110) + [226, 250, 274].map((x) => R(x, 100, 16, 18, '#fff', 3) + ln(`M${x + 16} 105H${x + 21}V112H${x + 16}`, '#fff', 2.6) + ln(`M${x + 6} 96Q${x + 10} 91 ${x + 6} 87`, '#c9c6e2', 2)).join(''),
  ep06: () => R(0, 0, 320, 150, '#bfe6ff') + R(0, 116, 320, 34, '#8a6a4a') + R(206, 26, 98, 92, '#fff', 10, 'stroke="#2b1d3f" stroke-width="5"') + R(206, 26, 98, 20, '#5c6bc0', 8) + '<text x="255" y="40" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="11" font-weight="600" fill="#fff">STICKER SHOP</text>' + catSvg(232, 70, 0.36, '#ff9f43') + catSvg(278, 70, 0.36, '#54506e') + catSvg(232, 102, 0.36, '#f7b9c8') + catSvg(278, 102, 0.36, '#9fd8c4') + Art.at('raka', 'happy', 14, 48, 104) + Art.at('fajar', 'happy', 104, 48, 104),
  ep07: () => R(0, 0, 320, 150, '#ffe3d3') + R(20, 16, 70, 56, '#a8dcff', 4, 'stroke="#fff" stroke-width="6"') + ln('M55 16V72M20 44H90', '#fff', 4) + R(230, 78, 60, 44, '#c98a55', 4) + R(246, 58, 14, 20, '#7ad0ff', 3) + R(268, 64, 14, 14, '#ff5d5d', 3) + ln('M275 67V75M271 71H279', '#fff', 2.6) + R(96, 58, 128, 66, '#fff', 14) + `<use href="${Art.use(Object.assign({}, CAST.fajar.look, { sick: true }), 'sick')}" x="106" y="22" width="108" height="108"/>` + fp('M76 150V118Q120 98 160 114T244 116V150Z', '#5b8def') + ln('M96 122Q140 106 180 120', '#9dbcf7', 5),
  ep08: () => R(0, 0, 320, 150, '#2a0f45') + fp('M60 0L10 122H120ZM260 0L200 122H310ZM160 0L120 122H200Z', '#fff', 'opacity=".13"') + [40, 100, 160, 220, 280].map((x, i) => R(x - 10, 0, 20, 12, '#1a0930', 4) + `<circle cx="${x}" cy="15" r="6" fill="${['#ffd166', '#ff5d8f', '#5fd3ff', '#3ee6b0', '#ffd166'][i]}"/>`).join('') + '<text x="160" y="46" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="25" font-weight="700" fill="#ffd166">PENSI X-3</text>' + R(0, 118, 320, 32, '#7a3fd0') + R(0, 118, 320, 6, '#b88bff') + Art.at('bima', 'laugh', 12, 56, 96) + Art.at('kezia', 'laugh', 108, 44, 108) + Art.at('ayu', 'happy', 216, 56, 96),
  ep09: () => R(0, 0, 320, 150, '#ffc4a8') + el(250, 60, 38, 38, '#ffe9a8') + fp('M0 96Q70 74 150 92T320 88V150H0Z', '#7ab58c') + R(0, 118, 320, 32, '#5d9a74') + [22, 62, 102].map((x, i) => R(x, 76 + i * 6, 40, 44 - i * 6, '#c98a55', 3) + R(x + 16, 76 + i * 6, 8, 44 - i * 6, '#e8bd8a')).join('') + ln('M0 20Q80 48 160 20T320 20', '#fff', 3) + [30, 80, 130, 190, 240, 290].map((x, i) => fp(`M${x - 10} ${28 + (i % 3) * 3}H${x + 10}L${x} ${46 + (i % 3) * 3}Z`, ['#ff5d8f', '#7c5cff', '#3ee6b0', '#ffd166', '#5fd3ff', '#ff9f1c'][i])).join('') + Art.at('ayu', 'cry', 120, 44, 108) + Art.at('kezia', 'cry', 216, 54, 98),
  ep10: () => R(0, 0, 320, 150, '#ffd9c2') + R(20, 12, 54, 42, '#fff', 3, 'stroke="#a5673f" stroke-width="5"') + flower(47, 33, 13, '#ff6f9c') + '<text x="194" y="36" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="19" font-weight="700" fill="#c2456b">Selamat 70, Nenek!</text>' + R(0, 122, 320, 28, '#b5533c') + R(136, 88, 48, 34, '#fff', 4) + R(144, 70, 32, 20, '#ffb7c9', 4) + ln('M136 98Q142 106 148 98T160 98T172 98T184 98', '#ff6f9c', 4) + R(158, 58, 4, 12, '#5fd3ff') + fp('M160 48Q165 55 160 59Q155 55 160 48Z', '#ff9f1c') + Art.at('mama', 'happy', 6, 60, 92) + Art.at('papa', 'smile', 68, 68, 84) + Art.at('tante', 'happy', 180, 64, 88) + Art.at('dito', 'laugh', 244, 78, 74),
};
const coverSvg = (id, cls = '') => `<svg viewBox="0 0 320 150" preserveAspectRatio="xMidYMid slice" class="cover ${cls}" aria-hidden="true">${COVERS[id] ? COVERS[id]() : R(0, 0, 320, 150, '#3a2b70')}</svg>`;
