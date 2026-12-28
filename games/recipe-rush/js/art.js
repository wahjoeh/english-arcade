'use strict';
/* ============================================================
   ART: all drawings of Recipe Rush as original inline SVG.
   One style everywhere: flat colour, dark ink outline, one
   highlight.  Art.item(name) · Art.dish(id) · Art.st(station) ·
   Art.ui(name) · Art.medal(badge)
   ============================================================ */
const Art = (() => {
  const INK = '#2b2033';
  const svg = (vb, body, cls) => `<svg class="${cls}" viewBox="${vb}" aria-hidden="true" focusable="false"><g stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`;

  /* ---------- little builders ---------- */
  const P = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;
  const L = (d, color = INK, w = 2.5) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}"/>`;
  const R = (x, y, w, h, rx, fill, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" ${extra}/>`;
  const C = (cx, cy, r, fill, extra = '') => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" ${extra}/>`;
  const E = (cx, cy, rx, ry, fill, extra = '') => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" ${extra}/>`;
  const none = 'stroke="none"';
  const shine = (d) => L(d, '#fff', 3);
  const steam = (x, y) => L(`M${x} ${y} q-5 -5 0 -10 q5 -5 0 -9`, '#9fb0c6', 2.5);
  const drop = (x, y, s = 1, fill = '#4cc9f0') => P(`M${x} ${y} q${5 * s} ${7 * s} ${5 * s} ${10 * s} a${5 * s} ${5 * s} 0 0 1 ${-10 * s} 0 q0 ${-3 * s} ${5 * s} ${-10 * s}Z`, fill);
  const cube = (x, y, s, fill = '#d8f4ff') => R(x, y, s, s, s * 0.22, fill) + shine(`M${x + s * 0.22} ${y + s * 0.62} V${y + s * 0.24} H${x + s * 0.55}`);
  const tumbler = (liquid, level = 30) => P('M17 12 H47 L43 56 Q32 60 21 56Z', '#eefaff')
    + (liquid ? P(`M${17 + (level - 12) * 0.09} ${level} H${47 - (level - 12) * 0.09} L43 56 Q32 60 21 56Z`, liquid) : '')
    + shine('M23 18 L25 46');

  /* ---------- items (64 × 64) ---------- */
  const ITEMS = {
    'tea bags': () => L('M31 22 C31 8 44 8 46 14') + R(42, 12, 13, 10, 2, '#3ddc97')
      + P('M18 30 L25 22 H37 L44 30 V56 H18Z', '#f6e3bd') + L('M18 30 H44') + P('M23 44 q8 -10 16 0 q-8 10 -16 0Z', '#6a994e') + L('M26 44 H36', '#3f6b33', 2),
    sugar: () => cube(17, 16, 14, '#fff') + cube(31, 11, 14, '#fff') + cube(36, 22, 13, '#fff')
      + P('M9 32 H55 Q53 55 32 55 Q11 55 9 32Z', '#ff8fab') + shine('M16 39 q3 8 10 11'),
    'hot water': () => steam(23, 20) + steam(33, 18) + steam(43, 20)
      + P('M15 24 H49 L45 57 H19Z', '#eefaff') + P('M17 33 H47 L45 57 H19Z', '#4cc9f0') + shine('M22 39 L23 50'),
    'cold water': () => tumbler('#4cc9f0', 22) + cube(23, 24, 11) + cube(32, 34, 10),
    water: () => P('M32 7 C45 25 51 33 51 41 A19 19 0 0 1 13 41 C13 33 19 25 32 7Z', '#4cc9f0') + shine('M22 41 a10 10 0 0 0 8 10'),
    'muddy water': () => tumbler('#a9744f', 24) + C(27, 40, 2.4, '#6b4428', none) + C(36, 48, 2.8, '#6b4428', none) + C(37, 33, 1.8, '#6b4428', none) + C(29, 52, 1.8, '#6b4428', none),
    'cool running water': () => R(6, 10, 14, 20, 3, '#c7ccd6') + P('M20 14 H38 Q50 14 50 27 V30 H40 V27 Q40 24 36 24 H20Z', '#dfe3ea') + R(25, 6, 14, 6, 3, '#4cc9f0') + L('M32 12 V14')
      + P('M41 31 H49 L52 58 H39Z', '#7fd8f5') + shine('M44 36 L43 52'),
    'ice cubes': () => cube(8, 27, 24) + cube(33, 31, 22) + cube(22, 8, 20),
    kettle: () => L('M20 24 C20 4 46 4 46 24', INK, 4) + P('M14 30 Q14 22 32 22 Q50 22 50 30 L53 52 Q53 57 46 57 H18 Q11 57 11 52Z', '#ff5a5f') + P('M50 34 L60 24 L62 30 L52 44Z', '#ff5a5f') + R(24, 17, 16, 7, 3, '#2b2033') + shine('M19 34 L18 48'),
    'tall glass': () => tumbler(null) + L('M20 18 H44', '#b7dcea', 2),
    'long spoon': () => P('M50 6 L57 13 L28 42 L22 36Z', '#c7ccd6') + E(18, 46, 13, 9, '#dfe3ea', 'transform="rotate(-45 18 46)"') + shine('M14 46 L20 40'),
    'frying pan': () => P('M40 36 L60 50 L56 56 L36 43Z', '#7a4a2a') + E(27, 30, 23, 20, '#3f3a48') + E(27, 30, 16, 13, '#5b5566') + shine('M16 26 q4 -7 11 -7'),
    chilli: () => P('M44 19 C54 26 46 48 14 56 C24 46 26 40 28 30 C30 20 38 16 44 19Z', '#e63946') + P('M37 20 Q40 12 48 14 Q50 20 45 22 Q41 18 37 20Z', '#3a9d4a') + L('M46 14 Q50 6 56 8') + shine('M36 28 q-2 10 -9 17'),
    salt: () => P('M19 24 H45 L48 54 Q48 58 42 58 H22 Q16 58 16 54Z', '#eefaff') + P('M18 36 H46 L48 54 Q48 58 42 58 H22 Q16 58 16 54Z', '#fff') + R(19, 11, 26, 14, 6, '#c7ccd6') + C(27, 17, 1.6, INK, none) + C(32, 15, 1.6, INK, none) + C(37, 17, 1.6, INK, none) + L('M25 46 H39', '#4a6fa5', 3),
    'ripe bananas': () => P('M10 18 C14 44 34 54 56 44 C54 54 38 62 24 56 C10 48 6 34 10 18Z', '#ffd23f') + P('M18 14 C22 34 38 44 58 36 C56 44 42 50 30 46 C18 40 14 28 18 14Z', '#ffe066') + L('M10 18 L9 11 M18 14 L19 8', INK, 4) + L('M56 44 L60 42 M58 36 L61 33', '#7a4a2a', 3),
    'wheat flour': () => P('M17 16 Q22 10 32 14 Q42 8 47 16 L44 22 Q56 34 52 52 Q50 58 32 58 Q14 58 12 52 Q8 34 20 22Z', '#f0dcb4') + L('M20 22 H44') + L('M32 52 V32', '#b07d2b', 2.5) + [34, 40, 46].map((y) => E(27, y, 4, 2.4, '#e0a83e', `transform="rotate(35 27 ${y})"`) + E(37, y, 4, 2.4, '#e0a83e', `transform="rotate(-35 37 ${y})"`)).join(''),
    'rice flour': () => P('M18 14 H46 L50 56 Q50 59 46 59 H18 Q14 59 14 56Z', '#fff') + P('M18 14 L22 8 H42 L46 14Z', '#c7ccd6') + R(19, 27, 26, 20, 4, '#4cc9f0') + [[26, 34, -30], [34, 32, 20], [38, 40, -20], [29, 41, 40]].map(([x, y, a]) => E(x, y, 4, 2, '#fff', `transform="rotate(${a} ${x} ${y})"`)).join(''),
    'cooking oil': () => R(26, 5, 12, 9, 2, '#e63946') + P('M24 13 H40 Q48 20 48 28 V54 Q48 59 42 59 H22 Q16 59 16 54 V28 Q16 20 24 13Z', '#ffd23f') + R(16, 31, 32, 17, 0, '#fff') + drop(32, 33, 0.8, '#ff9f1c') + shine('M22 20 q-2 3 -2 7'),
    wok: () => L('M10 30 H4 M54 30 H60', '#7a4a2a', 7) + P('M8 28 H56 Q52 50 32 50 Q12 50 8 28Z', '#4a4556') + E(32, 28, 24, 6, '#6c6677') + shine('M15 36 q4 7 11 9') + L('M22 57 q3 -5 0 -8 M32 59 q3 -5 0 -8 M42 57 q3 -5 0 -8', '#ff9f1c', 3),
    'mixing bowl': () => L('M42 26 L54 8', '#7a4a2a', 4) + P('M7 28 H57 Q55 55 32 55 Q9 55 7 28Z', '#4cc9f0') + E(32, 28, 25, 6, '#fff3d6') + shine('M15 36 q3 9 12 13'),
    'large bowl': () => P('M5 26 H59 Q57 57 32 57 Q7 57 5 26Z', '#9b5de5') + E(32, 26, 27, 7, '#efe4ff') + L('M12 42 q20 8 40 0', '#fff', 3),
    'slotted spoon': () => L('M58 6 L36 30', '#7a4a2a', 7) + L('M37 29 L31 35', '#c7ccd6', 5) + E(22, 43, 17, 13, '#dfe3ea', 'transform="rotate(-42 22 43)"') + [[18, 41], [24, 37], [22, 47], [28, 43], [16, 48]].map(([x, y]) => C(x, y, 2.3, '#8d93a6', none)).join(''),
    glue: () => P('M24 20 H40 L36 10 H28Z', '#ff9f1c') + P('M29 10 L32 4 L35 10Z', '#ff9f1c') + P('M20 20 H44 Q48 24 46 34 Q50 44 46 56 Q45 59 40 59 H24 Q19 59 18 56 Q14 44 18 34 Q16 24 20 20Z', '#fff') + R(19, 32, 26, 16, 4, '#4cc9f0') + L('M25 40 H39', '#fff', 3),
    'cooked rice': () => P('M10 32 Q10 14 24 17 Q28 6 40 13 Q56 12 54 32Z', '#fff') + [[22, 24], [32, 19], [40, 25], [28, 29], [46, 29], [18, 30]].map(([x, y]) => E(x, y, 3, 1.5, '#e9e2cf', none)).join('') + P('M7 32 H57 Q53 55 32 55 Q11 55 7 32Z', '#ff5a5f') + L('M14 41 H50', '#fff', 3),
    garlic: () => P('M32 8 Q35 18 44 23 Q56 31 52 44 Q48 57 32 57 Q16 57 12 44 Q8 31 20 23 Q29 18 32 8Z', '#fbf3e4') + L('M32 22 Q22 36 27 56 M32 22 Q42 36 37 56', '#c9b08c', 2) + L('M26 58 v3 M32 58 v3 M38 58 v3', '#b07d2b', 2),
    shallots: () => P('M22 15 Q24 22 31 26 Q40 34 34 46 Q28 56 18 54 Q6 50 8 38 Q9 28 17 25 Q21 22 22 15Z', '#b5487a') + P('M44 19 Q46 26 52 29 Q61 36 57 47 Q52 58 42 56 Q31 53 33 41 Q34 33 40 29 Q43 26 44 19Z', '#d0679a') + L('M22 26 Q14 38 19 52 M44 30 Q38 42 43 54', '#f3c4da', 2) + L('M22 15 l-2 -6 M44 19 l2 -6', '#6a994e', 3),
    egg: () => P('M32 7 C45 7 52 27 52 39 C52 51 43 58 32 58 C21 58 12 51 12 39 C12 27 19 7 32 7Z', '#f6d7a7') + shine('M20 36 q1 -11 7 -18'),
    eggs: () => [13, 32, 51].map((x) => E(x, 29, 9, 13, '#f6d7a7')).join('') + P('M4 34 H60 L55 55 Q54 58 50 58 H14 Q10 58 9 55Z', '#c9a66b') + L('M22 40 v12 M42 40 v12', '#9a7a45', 2),
    'sweet soy sauce': () => R(26, 4, 12, 8, 2, '#ff5a5f') + P('M27 12 H37 V20 Q46 24 46 34 V54 Q46 59 40 59 H24 Q18 59 18 54 V34 Q18 24 27 20Z', '#4a2a1c') + R(18, 34, 28, 17, 0, '#ffd23f') + L('M25 40 H39 M27 45 H37', INK, 2) + shine('M24 27 q-2 2 -2 5'),
    spatula: () => L('M55 7 L37 27', '#7a4a2a', 8) + L('M38 26 L30 34', '#c7ccd6', 5) + P('M22 27 L37 42 L24 57 Q21 59 18 57 L7 46 Q5 43 7 40Z', '#dfe3ea') + L('M20 37 L14 45 M26 43 L20 51', '#8d93a6', 3),
    knife: () => P('M6 50 C14 26 30 12 46 8 L50 16 L22 52Z', '#dfe3ea') + P('M46 8 L58 14 Q62 18 58 22 L50 30 Q46 33 43 30 L38 30 L50 16Z', '#7a4a2a') + shine('M16 40 C22 30 30 22 38 17') + C(50, 22, 1.6, '#c7ccd6', none),
    'chopping board': () => R(8, 14, 42, 38, 6, '#c98b5a') + P('M50 26 H57 Q61 26 61 30 V36 Q61 40 57 40 H50Z', '#c98b5a') + C(55, 33, 2.5, '#fff6e5') + L('M15 24 q14 -4 28 0 M14 34 q16 4 30 -1 M15 43 q12 -3 26 0', '#9d6336', 2),
    'condensed milk': () => R(14, 14, 36, 42, 4, '#c7ccd6') + E(32, 14, 18, 5, '#dfe3ea') + R(14, 23, 36, 25, 0, '#4cc9f0') + drop(32, 28, 1, '#fff') + L('M14 52 H50', '#8d93a6', 2),
    scissors: () => L('M24 40 L48 8 M40 40 L16 8', '#9aa3b5', 6) + C(18, 48, 9, '#ff5a5f') + C(46, 48, 9, '#ff5a5f') + C(18, 48, 3.5, '#fff') + C(46, 48, 3.5, '#fff') + C(32, 29, 2.5, INK, none),
    'mixed fruit': () => P('M4 26 H40 Q38 46 22 46 Q6 46 4 26Z', '#3a9d4a') + P('M8 26 H36 Q34 40 22 40 Q10 40 8 26Z', '#ff5a5f') + [[16, 30], [23, 34], [29, 29]].map(([x, y]) => E(x, y, 1.5, 2.2, INK, none)).join('') + R(35, 30, 14, 14, 3, '#ffb703', 'transform="rotate(12 42 37)"') + R(25, 45, 14, 13, 3, '#b7e36b') + R(42, 46, 15, 13, 3, '#ff9f1c', 'transform="rotate(-10 49 52)"'),
    'red syrup': () => R(27, 3, 10, 9, 2, '#fff') + P('M27 12 H37 V22 Q45 27 45 35 V55 Q45 59 40 59 H24 Q19 59 19 55 V35 Q19 27 27 22Z', '#e63946') + R(19, 36, 26, 14, 0, '#fff6e5') + C(32, 43, 4, '#ff5a5f') + shine('M24 30 q-1 2 -1 4'),
    ladle: () => L('M50 6 Q58 8 56 16 L30 40', '#c7ccd6', 6) + P('M6 38 H34 Q34 57 20 57 Q6 57 6 38Z', '#dfe3ea') + E(20, 38, 14, 4, '#ff8fab') + shine('M11 44 q2 6 7 8'),
    durian: () => L('M32 12 Q34 5 40 4', '#7a4a2a', 4) + P('M32 9 L37 15 L45 12 L46 21 L55 22 L51 30 L59 36 L51 40 L55 49 L45 49 L44 58 L36 53 L30 60 L25 53 L16 56 L17 47 L8 45 L14 38 L6 32 L14 27 L11 18 L21 20 L23 11 L29 16Z', '#8ea604') + L('M22 26 l4 5 4 -5 M36 27 l4 5 4 -5 M27 40 l4 5 4 -5', '#5c6b00', 2),
    'thick cardboard': () => P('M8 18 L48 10 L58 42 L18 52Z', '#c99a5b') + P('M18 52 L58 42 V49 L18 59Z', '#a87b3f') + P('M8 18 L18 52 V59 L8 25Z', '#8f6630') + L('M20 26 L44 21 M23 36 L47 31', '#a87b3f', 2),
    'strong glue': () => P('M20 24 L40 12 L56 40 L36 52Z', '#fff') + P('M24 30 L44 18 L51 31 L31 43Z', '#e63946') + P('M20 24 L12 18 L16 14 L26 17Z', '#c7ccd6') + P('M8 12 L14 10 L15 17Z', '#ffd23f') + L('M36 52 L40 58 M56 40 L60 46', INK, 3),
    'colourful tape': () => E(30, 32, 24, 23, '#f15bb5') + E(30, 32, 11, 10, '#fff6e5') + L('M13 22 q6 -10 17 -10', '#ffd23f', 5) + L('M14 44 q6 8 17 8', '#4cc9f0', 5) + P('M52 38 L62 52 L56 57 L45 48Z', '#ff8fab'),
    ruler: () => R(3, 25, 58, 16, 3, '#ffd23f', 'transform="rotate(-25 32 33)"') + `<g transform="rotate(-25 32 33)">${[10, 17, 24, 31, 38, 45, 52].map((x, i) => L(`M${x} 26 v${i % 2 ? 4 : 7}`, INK, 2)).join('')}</g>`,
    pencil: () => P('M44 8 L56 20 L24 52 L12 40Z', '#ffc93c') + P('M12 40 L24 52 L7 57Z', '#f6d7a7') + P('M10 49 L15 54 L7 57Z', INK) + P('M44 8 L50 2 Q53 1 55 3 L61 9 Q63 11 62 14 L56 20Z', '#ff8fab') + L('M50 14 L18 46', '#e0a100', 2),
    'plastic bottle': () => R(27, 3, 10, 7, 2, '#3a86ff') + P('M27 10 H37 L38 16 Q46 20 46 28 Q42 34 46 40 V54 Q46 59 40 59 H24 Q18 59 18 54 V40 Q22 34 18 28 Q18 20 26 16Z', '#d8f4ff') + R(19, 36, 26, 12, 0, '#3ddc97') + shine('M23 22 q-1 3 -1 6'),
    'kangkung seeds': () => P('M13 8 H51 L48 58 H16Z', '#fff6e5') + L('M14 17 H50') + P('M32 44 C18 44 17 30 21 24 C32 26 34 34 32 44Z', '#57cc99') + P('M32 44 C44 42 47 32 44 26 C34 28 30 36 32 44Z', '#2d9d6f') + L('M32 44 V52', '#2d6a4f') + E(23, 51, 3, 2, '#8a5a2b', none) + E(41, 51, 3, 2, '#8a5a2b', none),
    cocopeat: () => P('M5 54 Q10 36 22 33 Q28 22 40 30 Q56 34 59 54 Q32 62 5 54Z', '#8a5a2b') + L('M14 48 l7 -5 M23 39 l8 3 M35 36 l6 6 M43 45 l9 -2 M27 51 l9 -4 M39 52 l6 -2', '#d4a373', 2),
    'flannel strip': () => P('M10 46 L40 8 Q46 12 52 14 L24 56 Q18 52 10 46Z', '#e76f51') + L('M20 40 L32 49 M28 30 L40 39 M36 20 L46 28', '#ffd6c9', 3) + L('M10 46 l-3 5 M16 51 l-3 6 M24 56 l-2 5', '#e76f51', 2),
    'liquid nutrient': () => R(25, 4, 14, 8, 2, '#2b2033') + R(28, 12, 8, 7, 0, '#c7ccd6') + R(16, 19, 32, 40, 9, '#57cc99') + R(16, 30, 32, 19, 0, '#fff') + P('M23 45 C22 36 31 33 41 34 C40 43 33 47 23 45Z', '#2d9d6f') + shine('M22 24 q-2 1 -2 4'),
    nail: () => P('M14 8 L32 14 L28 22 L10 16Z', '#9aa3b5') + P('M24 17 L30 19 L48 54 L50 60 L44 56 L22 22Z', '#c7ccd6') + shine('M27 25 L42 51'),
    'bag of soil': () => P('M16 14 L22 8 L28 14 L34 8 L40 14 L48 10 L52 56 Q52 59 48 59 H16 Q12 59 12 56Z', '#b08968') + E(32, 38, 14, 11, '#6b4428') + [[27, 35], [36, 33], [33, 42], [40, 40]].map(([x, y]) => C(x, y, 2, '#3f2614', none)).join(''),
    smartphone: () => R(17, 4, 30, 56, 6, '#2b2033') + R(20, 10, 24, 42, 2, '#4cc9f0') + L('M28 7 H36', '#fff', 2) + C(32, 56, 2, '#fff', none) + shine('M24 16 L24 30'),
    'JalanYuk app': () => R(9, 9, 46, 46, 12, '#9b5de5') + C(21, 42, 7, '#fff') + C(45, 42, 7, '#fff') + P('M21 42 L28 30 H38 L45 42 H33Z', '#ffd23f') + L('M37 30 L34 21 H42', INK, 3.5) + shine('M15 24 q1 -8 9 -9'),
    'e-wallet balance or cash': () => R(16, 10, 34, 24, 3, '#3ddc97', 'transform="rotate(-10 33 22)"') + C(32, 19, 5, '#d4f8e6') + R(7, 22, 50, 35, 7, '#7a4a2a') + P('M57 31 H42 Q36 31 36 39 Q36 47 42 47 H57Z', '#a9744f') + C(43, 39, 3, '#ffd23f'),
    'cotton wool': () => P('M14 48 C2 46 4 30 16 31 C12 19 27 12 33 21 C39 11 55 16 50 29 C63 29 62 46 50 47 C50 58 36 58 32 52 C27 59 14 58 14 48Z', '#fff') + L('M20 38 q5 -4 9 0 M35 33 q5 -3 8 2 M30 45 q4 3 9 0', '#c9d3df', 2),
    'activated charcoal': () => P('M8 45 L14 31 L27 29 L33 40 L26 53 L13 54Z', '#3b3543') + P('M28 30 L37 17 L50 21 L51 34 L39 40Z', '#2b2633') + P('M31 44 L43 39 L56 44 L55 55 L38 57Z', '#46404f') + L('M16 36 l8 -2 M39 23 l8 2 M39 48 l9 -2', '#8d87a0', 2),
    'fine sand': () => P('M4 54 Q20 44 26 28 Q32 18 38 28 Q46 46 60 54 Q32 62 4 54Z', '#f4d58d') + [[24, 44], [32, 34], [39, 47], [29, 52], [45, 52], [17, 52], [34, 42]].map(([x, y]) => C(x, y, 1.4, '#c9962f', none)).join(''),
    'small gravel': () => E(19, 45, 13, 10, '#9aa3b5') + E(43, 46, 14, 11, '#bcc3d1') + E(31, 30, 12, 10, '#d3d8e2') + E(32, 52, 8, 6, '#7f879a') + shine('M24 28 q3 -4 8 -3') + shine('M36 43 q3 -3 7 -2'),
    'glass jar': () => R(16, 6, 32, 9, 3, '#c7ccd6') + P('M18 15 H46 Q52 20 52 27 V52 Q52 59 44 59 H20 Q12 59 12 52 V27 Q12 20 18 15Z', '#eefaff') + shine('M19 28 V48'),
    'cling film': () => R(8, 34, 48, 20, 4, '#4cc9f0') + L('M14 44 H34', '#fff', 3) + P('M12 34 L18 10 H56 L50 34Z', '#eefaff') + L('M24 16 L21 28 M34 16 L31 28', '#b7dcea', 3) + E(56, 44, 4, 10, '#c99a5b'),
    'clean, non-fluffy cloth': () => P('M10 20 L46 12 L56 40 L20 50Z', '#a9d6ff') + P('M20 50 L56 40 L54 48 L24 57Z', '#7fb8ee') + P('M10 20 L20 50 L24 57 L12 30Z', '#5e9bd6') + L('M17 25 L44 19 M22 41 L49 34', '#fff', 2),
    'a timer': () => R(27, 3, 10, 8, 2, '#ff5a5f') + L('M46 16 L51 11', INK, 4) + C(32, 36, 23, '#fff') + C(32, 36, 17, '#d8f4ff') + L('M32 36 V23 M32 36 L42 41', INK, 3) + C(32, 36, 2.4, INK, none),
    toothpaste: () => P('M10 40 L40 14 L52 28 L22 54Z', '#fff') + P('M20 32 L42 26 L34 43Z', '#4cc9f0') + P('M10 40 L4 46 L16 60 L22 54Z', '#c7ccd6') + P('M40 14 L46 9 L57 22 L52 28Z', '#e63946') + L('M50 8 q8 -2 10 6', '#4cc9f0', 4),
    butter: () => P('M8 34 L22 22 H56 L44 34Z', '#ffe99a') + P('M8 34 H44 V50 H8Z', '#ffd23f') + P('M44 34 L56 22 V38 L44 50Z', '#e9b824') + L('M4 56 H60', '#c7ccd6', 5),
    'fluffy cotton wool': () => ITEMS['cotton wool']() + L('M8 24 l-4 -4 M32 11 V5 M55 22 l5 -4 M60 42 h4 M8 54 l-4 4', '#9fb0c6', 2),
    'a phone or a computer': () => R(6, 12, 40, 30, 4, '#2b2033') + R(10, 16, 32, 22, 1, '#4cc9f0') + P('M2 48 H50 L46 42 H6Z', '#c7ccd6') + R(40, 26, 20, 34, 4, '#2b2033') + R(43, 30, 14, 24, 1, '#ffd23f'),
    'a sentence you can remember': () => P('M10 12 Q10 6 18 6 H46 Q56 6 56 16 V30 Q56 40 46 40 H30 L18 50 L21 40 H18 Q10 40 10 32Z', '#fff') + L('M19 17 H47 M19 24 H43 M19 31 H36', '#9b5de5', 3) + C(12, 55, 4, '#fff') + C(5, 61, 2, '#fff'),
    'a password manager': () => R(10, 26, 30, 30, 6, '#ffd23f') + L('M16 26 V19 C16 6 34 6 34 19 V26', '#9aa3b5', 5) + C(25, 39, 4, INK, none) + L('M25 42 V48', INK, 3.5) + C(48, 30, 9, '#4cc9f0') + L('M48 39 V58 M48 50 H55 M48 57 H53', '#4cc9f0', 5) + C(48, 29, 3, '#fff'),
  };
  /* other names that use the same drawing */
  const ALIAS = {
    'slotted spoon': 'slotted spoon', 'cutting board': 'chopping board', 'thick cardboard': 'thick cardboard',
    'cooked rice': 'cooked rice', 'a password manager': 'a password manager', glue: 'glue',
  };
  function item(name, cls = 'ico') {
    const f = ITEMS[ALIAS[name] || name];
    return f ? svg('0 0 64 64', f(), cls) : '';
  }

  /* ---------- finished dishes (120 × 104), one per order ---------- */
  const plate = (extra) => E(60, 82, 55, 17, '#fff') + E(60, 80, 41, 11, '#e9eefc') + extra;
  const leaf = (x, y, a, fill = '#57cc99') => `<g transform="translate(${x} ${y}) rotate(${a})">${P('M0 0 C-12 -6 -12 -24 0 -30 C12 -24 12 -6 0 0Z', fill)}${L('M0 -3 V-22', '#2d6a4f', 2)}</g>`;
  const DISHES = {
    esteh: () => E(60, 94, 40, 7, '#00000018', none) + L('M70 40 L92 4', '#ff5a5f', 7) + P('M34 22 H86 L79 92 Q60 99 41 92Z', '#eefaff') + P('M37 36 H83 L79 92 Q60 99 41 92Z', '#d9822b') + cube(44, 38, 17, '#ffe6bf') + cube(62, 46, 15, '#ffe6bf') + cube(49, 60, 14, '#ffe6bf') + shine('M43 30 L47 82')
      + C(86, 24, 14, '#ffe066') + C(86, 24, 9, '#fff7c2') + L('M86 15 V33 M77 24 H95 M80 18 L92 30 M92 18 L80 30', '#e9b824', 2),
    pisang: () => plate(P('M22 78 C16 58 34 36 54 38 C62 40 60 50 52 54 C40 58 38 68 40 78 C36 88 24 88 22 78Z', '#f2a93b') + P('M48 80 C44 60 62 42 82 46 C90 50 86 60 78 62 C66 64 64 72 66 80 C62 90 50 90 48 80Z', '#ffbe45') + P('M70 82 C70 68 86 58 102 66 C106 72 100 78 94 77 C86 76 84 80 84 84 C80 92 72 90 70 82Z', '#f2a93b')
      + L('M30 66 l7 -5 M34 54 l8 -3 M58 70 l7 -6 M66 55 l8 -2 M80 76 l6 -5', '#b86e14', 2.5)) + steam(40, 30) + steam(62, 26) + steam(84, 32),
    nasigoreng: () => plate(P('M22 80 Q24 42 58 40 Q92 40 98 80 Q60 94 22 80Z', '#d98a3d') + [[34, 70], [46, 60], [70, 56], [82, 70], [56, 80], [40, 80], [76, 82], [64, 70], [50, 72]].map(([x, y], i) => E(x, y, 3.4, 1.8, i % 3 ? '#a85d20' : '#f6d7a7', none)).join('')
      + P('M38 52 C36 38 52 34 60 38 C74 32 88 42 80 52 C86 60 72 66 62 61 C52 68 36 62 38 52Z', '#fff') + C(60, 49, 9, '#ffb703') + shine('M55 47 q2 -4 6 -4'))
      + C(18, 76, 9, '#b7e36b') + C(18, 76, 4, '#e7f8c4') + C(100, 74, 9, '#b7e36b') + C(100, 74, 4, '#e7f8c4') + steam(44, 28) + steam(74, 26),
    esbuah: () => E(60, 92, 46, 8, '#00000018', none) + [[30, 34, '#ff5a5f'], [46, 26, '#ffb703'], [64, 30, '#b7e36b'], [80, 35, '#ff9f1c'], [52, 40, '#ff5a5f'], [70, 43, '#ffb703'], [38, 45, '#b7e36b']].map(([x, y, c], i) => R(x, y, 15, 15, 4, c, `transform="rotate(${(i % 3) * 14 - 14} ${x + 7} ${y + 7})"`)).join('')
      + cube(56, 18, 14) + cube(32, 22, 13) + P('M13 50 H107 Q102 92 60 92 Q18 92 13 50Z', '#f15bb5') + P('M13 50 Q60 66 107 50 Q60 58 13 50Z', '#ff8fab') + L('M28 70 q32 16 64 0', '#fff', 4) + L('M40 34 q10 -8 18 4 q8 10 20 -2', '#fff', 4) + L('M94 46 L112 14', '#c7ccd6', 6),
    phonestand: () => E(60, 94, 46, 7, '#00000018', none) + P('M18 90 L60 34 L102 90Z', '#c99a5b') + P('M32 90 L60 52 L88 90Z', '#8f6630') + `<g transform="rotate(14 66 52)">${R(48, 10, 38, 70, 7, '#2b2033')}${R(52, 16, 30, 56, 3, '#4cc9f0')}${P('M62 34 L76 44 L62 54Z', '#fff')}</g>` + P('M22 90 L40 74 H98 L104 90Z', '#c99a5b') + L('M46 82 H92', '#8f6630', 3),
    kangkung: () => E(60, 96, 34, 6, '#00000018', none) + leaf(48, 46, -38) + leaf(62, 40, 2, '#2d9d6f') + leaf(74, 46, 36) + leaf(55, 44, -12, '#80d9a4') + leaf(70, 42, 16, '#80d9a4')
      + P('M36 50 H84 L68 74 H52Z', '#d8f4ff') + P('M42 52 H78 L68 66 H52Z', '#8a5a2b') + P('M36 58 H42 M84 58 H78', 'none') + P('M38 66 V90 Q38 97 46 97 H74 Q82 97 82 90 V66', '#eefaff') + P('M39 78 H81 V90 Q81 96 74 96 H46 Q39 96 39 90Z', '#7fd8f5') + R(52, 70, 16, 8, 2, '#3a86ff') + L('M60 62 V90', '#e76f51', 5),
    ojek: () => E(60, 94, 52, 6, '#00000018', none) + C(28, 76, 17, '#3f3a48') + C(28, 76, 7, '#c7ccd6') + C(94, 76, 17, '#3f3a48') + C(94, 76, 7, '#c7ccd6')
      + P('M24 62 Q34 46 52 56 L70 58 L80 34 H88 L96 62 Q88 56 82 66 L74 78 H44 Q40 62 24 62Z', '#9b5de5') + P('M34 52 H62 Q66 52 64 58 H36Z', '#2b2033') + L('M84 36 L76 26 H66', INK, 4) + C(91, 46, 4, '#ffe066') + P('M32 38 Q32 20 48 20 Q64 20 64 38Z', '#3ddc97') + P('M50 30 H66 Q68 36 62 38 H50Z', '#d8f4ff'),
    filter: () => P('M30 6 H90 L82 30 Q68 38 68 50 H52 Q52 38 38 30Z', '#eefaff') + P('M34 16 H86 L83 25 H37Z', '#bcc3d1') + P('M37 25 H83 L79 31 H41Z', '#f4d58d') + P('M41 31 H79 Q70 37 68 41 H52 Q50 37 41 31Z', '#3b3543') + R(53, 41, 14, 9, 2, '#fff')
      + drop(60, 53, 0.8) + P('M34 66 H86 V92 Q86 99 78 99 H42 Q34 99 34 92Z', '#eefaff') + P('M35 80 H85 V92 Q85 98 78 98 H42 Q35 98 35 92Z', '#7fd8f5') + L('M32 66 H88', INK, 5) + shine('M41 72 V90'),
    burn: () => R(6, 8, 16, 30, 4, '#c7ccd6') + P('M22 12 H52 Q70 12 70 30 V34 H56 V30 Q56 26 50 26 H22Z', '#dfe3ea') + R(34, 3, 20, 7, 3, '#4cc9f0')
      + P('M57 35 H69 L73 76 H53Z', '#7fd8f5') + P('M10 84 Q24 68 44 70 L58 66 Q70 62 72 70 Q72 76 60 78 L74 76 Q92 74 94 82 Q94 90 78 90 L60 92 Q40 100 24 96 L12 100Z', '#e8b98f') + L('M58 84 H80', '#c98f62', 2.5) + C(66, 72, 5, '#ff7a70', none) + drop(84, 58, 0.8) + drop(46, 52, 0.8) + shine('M60 42 L58 62'),
    password: () => E(60, 96, 42, 6, '#00000018', none) + P('M60 6 L100 20 V50 Q98 80 60 96 Q22 80 20 50 V20Z', '#5e60ce') + P('M60 15 L91 26 V50 Q89 73 60 86 Q31 73 29 50 V26Z', '#8183e0')
      + L('M48 46 V38 C48 22 72 22 72 38 V46', '#dfe3ea', 7) + R(42, 44, 36, 28, 6, '#ffd23f') + C(60, 55, 4.5, INK, none) + L('M60 58 V64', INK, 4) + [36, 48, 60, 72, 84].map((x) => C(x, 79, 3, '#fff', none)).join(''),
  };
  const dish = (id, cls = 'dish') => (DISHES[id] ? svg('0 0 120 104', DISHES[id](), cls) : '');

  /* ---------- station icons (48 × 48) ---------- */
  const STA = {
    order: () => P('M7 34 Q7 14 24 14 Q41 14 41 34Z', '#ffc93c') + R(4, 34, 40, 7, 3, '#2b2033') + C(24, 11, 4, '#ffc93c') + shine('M13 28 q1 -7 8 -9'),
    prep: () => L('M12 22 Q14 4 24 4 Q34 4 36 22', '#7a4a2a', 4) + E(17, 20, 7, 7, '#ff5a5f') + E(30, 19, 8, 8, '#3ddc97') + P('M4 21 H44 L39 41 Q38 44 34 44 H14 Q10 44 9 41Z', '#c98b5a') + L('M12 28 H36 M14 36 H34', '#9d6336', 2.5),
    cook: () => L('M30 28 L45 34', '#7a4a2a', 6) + E(20, 29, 16, 8, '#4a4556') + E(20, 27, 11, 4, '#ffb703') + L('M13 19 q-4 -5 0 -9 M22 18 q-4 -6 0 -11 M31 19 q-4 -5 0 -9', '#ff6b35', 3) + L('M11 41 H30', '#ff9f1c', 3.5),
    combo: () => `<g fill="none"><rect x="5" y="18" width="24" height="14" rx="7" stroke="${INK}" stroke-width="8" transform="rotate(-20 17 25)"/><rect x="5" y="18" width="24" height="14" rx="7" stroke="#4cc9f0" stroke-width="3.5" transform="rotate(-20 17 25)"/><rect x="20" y="15" width="24" height="14" rx="7" stroke="${INK}" stroke-width="8" transform="rotate(-20 32 22)"/><rect x="20" y="15" width="24" height="14" rx="7" stroke="#ffc93c" stroke-width="3.5" transform="rotate(-20 32 22)"/></g>`,
    fix: () => R(8, 5, 26, 36, 4, '#fff') + L('M14 14 H28 M14 21 H24', '#9aa3b5', 2.5) + L('M32 32 L43 43', '#7a4a2a', 7) + C(27, 27, 10, '#d8f4ff') + L('M22 27 l4 4 7 -8', '#1fbf75', 3.5),
    film: () => R(6, 20, 36, 22, 3, '#2b2033') + P('M6 20 L5 11 L40 5 L42 14 L8 20Z', '#fff') + L('M13 10 L19 17 M24 8 L30 15 M35 6 L40 12', INK, 4) + P('M20 25 L31 31 L20 37Z', '#ff5a5f'),
    post: () => R(9, 4, 24, 40, 5, '#2b2033') + R(12, 9, 18, 28, 2, '#4cc9f0') + P('M24 24 L36 14 V20 Q45 20 44 34 Q40 28 36 28 V34Z', '#3ddc97'),
  };
  const st = (name, cls = 'sti') => (STA[name] ? svg('0 0 48 48', STA[name](), cls) : '');

  /* ---------- interface icons (24 × 24, take the text colour) ---------- */
  const UIP = {
    back: '<path d="M15 4 L7 12 L15 20"/>',
    book: '<path d="M12 6 C9 3 5 4 3 5 V19 C6 18 9 18 12 21 C15 18 18 18 21 19 V5 C19 4 15 3 12 6 Z M12 6 V21"/>',
    sound: '<path d="M4 9 H8 L13 4 V20 L8 15 H4 Z" fill="currentColor"/><path d="M16 8 Q19 12 16 16 M18.5 5 Q23.5 12 18.5 19"/>',
    mute: '<path d="M4 9 H8 L13 4 V20 L8 15 H4 Z" fill="currentColor"/><path d="M16 9 L22 15 M22 9 L16 15"/>',
    speak: '<path d="M4 9 H8 L13 4 V20 L8 15 H4 Z" fill="currentColor"/><path d="M16.5 8.5 Q19.5 12 16.5 15.5"/>',
    gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.5 V6 M12 18 V21.5 M2.5 12 H6 M18 12 H21.5 M5.3 5.3 L7.8 7.8 M16.2 16.2 L18.7 18.7 M5.3 18.7 L7.8 16.2 M16.2 7.8 L18.7 5.3"/>',
    medal: '<circle cx="12" cy="15" r="6"/><path d="M8 10 L5 3 H10 L12 8 L14 3 H19 L16 10"/>',
    words: '<rect x="3" y="7" width="13" height="14" rx="2"/><path d="M8 7 V3 H21 V17 H16 M7 12 H12 M7 16 H11"/>',
    lock: '<rect x="5" y="10" width="14" height="11" rx="2" fill="currentColor"/><path d="M8 10 V7 C8 1.5 16 1.5 16 7 V10"/>',
    star: '<path d="M12 2.5 L14.9 8.6 L21.5 9.5 L16.7 14.1 L17.9 20.7 L12 17.5 L6.1 20.7 L7.3 14.1 L2.5 9.5 L9.1 8.6 Z" fill="currentColor"/>',
    heart: '<path d="M12 20 C4 14 2 10 4 6.5 C6 3.5 10 4 12 7 C14 4 18 3.5 20 6.5 C22 10 20 14 12 20 Z" fill="currentColor"/>',
    chat: '<path d="M4 5 H20 V16 H11 L6 20 V16 H4 Z" fill="currentColor"/>',
    eye: '<path d="M2 12 C6 5 18 5 22 12 C18 19 6 19 2 12 Z"/><circle cx="12" cy="12" r="3" fill="currentColor"/>',
    share: '<path d="M14 4 L22 11 L14 18 V14 C8 14 5 16 3 20 C3 12 8 8 14 8 Z" fill="currentColor"/>',
    check: '<path d="M4 13 L10 19 L20 6"/>',
    cross: '<path d="M6 6 L18 18 M18 6 L6 18"/>',
    replay: '<path d="M5 12 A7 7 0 1 0 8 6.3 M8 2.5 V7 H12.5"/>',
    home: '<path d="M3 11 L12 3 L21 11 M6 9.5 V20 H18 V9.5"/>',
    bulb: '<path d="M9 18 H15 M10 21.5 H14 M12 2.5 C7 2.5 4.5 7 6.5 11 C8 13.5 9 14 9 15.5 H15 C15 14 16 13.5 17.5 11 C19.5 7 17 2.5 12 2.5 Z"/>',
    repeat: '<path d="M4 11 V9 C4 7 6 6 8 6 H19 M16 2.5 L19.5 6 L16 9.5 M20 13 V15 C20 17 18 18 16 18 H5 M8 14.5 L4.5 18 L8 21.5"/>',
    infinity: '<path d="M12 12 C9 6 3 7 3 12 C3 17 9 18 12 12 C15 6 21 7 21 12 C21 17 15 18 12 12 Z"/>',
    bolt: '<path d="M13 2 L5 14 H11 L10 22 L19 9 H13 Z" fill="currentColor"/>',
    moon: '<path d="M19 15 A8 8 0 1 1 10 4 A6.5 6.5 0 0 0 19 15 Z" fill="currentColor"/>',
    flame: '<path d="M12 2 C13 7 19 9 19 15 C19 19 16 22 12 22 C8 22 5 19 5 15 C5 11 8 10 8 6 C10 8 11 9 11 11 C13 9 13 6 12 2 Z" fill="currentColor"/>',
  };
  const ui = (name, cls = 'uic') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">${UIP[name] || ''}</svg>`;

  /* ---------- badge medals ---------- */
  const MEDAL = {
    first: ['#4cc9f0', () => STA.order()], three: ['#ffc93c', () => `<g transform="translate(0 0) scale(2)">${P('M12 2.5 L14.9 8.6 L21.5 9.5 L16.7 14.1 L17.9 20.7 L12 17.5 L6.1 20.7 L7.3 14.1 L2.5 9.5 L9.1 8.6 Z', '#ffc93c', 'stroke-width="1.3"')}</g>`],
    noburn: ['#ff5a5f', () => R(17, 14, 14, 28, 6, '#ff5a5f') + R(20, 8, 8, 6, 1, '#2b2033') + L('M28 10 Q40 10 38 22', INK, 3) + L('M21 24 H27', '#fff', 3)],
    combo8: ['#ff9f1c', () => `<g transform="scale(2)">${P('M12 2 C13 7 19 9 19 15 C19 19 16 22 12 22 C8 22 5 19 5 15 C5 11 8 10 8 6 C10 8 11 9 11 11 C13 9 13 6 12 2 Z', '#ff6b35', 'stroke-width="1.3"')}</g>`],
    fixer: ['#3ddc97', () => STA.fix()], caption: ['#9b5de5', () => STA.film()],
    ears: ['#4cc9f0', () => L('M10 28 V24 C10 4 38 4 38 24 V28', INK, 4) + R(6, 26, 10, 15, 4, '#9b5de5') + R(32, 26, 10, 15, 4, '#9b5de5')],
    rush: ['#ffc93c', () => P('M27 4 L11 28 H23 L20 45 L38 19 H26 Z', '#ffc93c')], dark: ['#5e60ce', () => P('M38 31 A16 16 0 1 1 20 8 A13 13 0 0 0 38 31 Z', '#ffe066')],
    t1: ['#ff5a5f', () => STA.cook()], t2: ['#4cc9f0', () => L('M14 34 L32 16', '#9aa3b5', 7) + C(34, 14, 9, '#9aa3b5') + P('M32 4 L40 12 L34 14 Z', '#fff') + C(13, 35, 6, '#9aa3b5')],
    t3: ['#3ddc97', () => P('M19 6 H29 V18 L40 38 Q42 43 36 43 H12 Q6 43 8 38 L19 18 Z', '#eefaff') + P('M14 30 H34 L40 38 Q42 43 36 43 H12 Q6 43 8 38 Z', '#3ddc97')],
    endless: ['#f15bb5', () => L('M24 24 C18 12 6 14 6 24 C6 34 18 36 24 24 C30 12 42 14 42 24 C42 34 30 36 24 24 Z', '#f15bb5', 6)],
    words: ['#2ec4b6', () => P('M24 12 C18 6 10 8 6 10 V38 C12 36 18 36 24 42 C30 36 36 36 42 38 V10 C38 8 30 6 24 12 Z', '#fff') + L('M24 12 V42') + L('M11 18 h8 M11 25 h8 M29 18 h8 M29 25 h8', '#2ec4b6', 2.5)],
    legend: ['#ffc93c', () => P('M6 38 L4 12 L16 22 L24 6 L32 22 L44 12 L42 38 Z', '#ffc93c') + R(8, 38, 32, 6, 2, '#e9a400') + C(24, 28, 4, '#ff5a5f')],
    doctor: ['#ff8fab', () => P('M24 42 C8 30 4 22 8 14 C12 7 20 8 24 15 C28 8 36 7 40 14 C44 22 40 30 24 42 Z', '#ff8fab')],
  };
  function medal(id) {
    const m = MEDAL[id] || MEDAL.doctor;
    return svg('0 0 64 64', P('M20 36 L12 60 L21 56 L27 63 L32 44 Z', '#e63946') + P('M44 36 L52 60 L43 56 L37 63 L32 44 Z', '#3a86ff') + C(32, 28, 26, m[0]) + C(32, 28, 20, '#fff') + `<g transform="translate(17 13) scale(0.62)">${m[1]()}</g>`, 'medal');
  }

  /* little round face for viewers who comment */
  function face(seed, cls = 'face') {
    let h = 0; for (let i = 0; i < String(seed).length; i++) h = (h * 31 + String(seed).charCodeAt(i)) >>> 0;
    const skin = ['#f6d7b8', '#e8b98f', '#c98f62', '#a86f45'][h % 4];
    const hair = ['#1d1a17', '#5a3418', '#2d6a4f', '#c0392b', '#5e60ce'][(h >> 3) % 5];
    const bg = ['#4cc9f0', '#ffc93c', '#3ddc97', '#f15bb5', '#9b5de5'][(h >> 6) % 5];
    const style = (h >> 9) % 3;
    return svg('0 0 48 48', C(24, 24, 22, bg)
      + (style === 0 ? P('M10 26 Q8 6 24 6 Q40 6 38 26 L40 40 H8Z', hair) : '')
      + C(24, 27, 13, skin)
      + (style === 1 ? P('M11 24 Q10 9 24 10 Q38 9 37 24 Q30 15 22 18 Q16 20 11 24Z', hair) : style === 2 ? P('M11 22 L13 8 L20 13 L25 5 L30 13 L37 9 L37 22 Q24 14 11 22Z', hair) : P('M12 23 Q16 13 30 15 Q36 18 36 23 Q37 10 24 11 Q11 11 12 23Z', hair))
      + C(19, 27, 1.8, INK, none) + C(29, 27, 1.8, INK, none) + L('M19 33 q5 4 10 0', INK, 2), cls);
  }

  return { item, dish, st, ui, medal, face, svg, P, L, R, C, E, cube, drop, steam, INK, none, shine, leaf, names: () => Object.keys(ITEMS), dishes: () => Object.keys(DISHES) };
})();
