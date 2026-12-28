/* ============================================================
   English Arcade · original SVG art for the hub
   - gameArt(slug)   banner scene (320×160, safe zone in the middle)
   - gameIcon(slug)  small emblem (48×48)
   - icon(name)      line icons for the interface (24×24, currentColor)
   - starIcon()      the star currency
   All drawings are made for this site. No emoji, no downloads.
   ============================================================ */
(function (root) {
  'use strict';

  const OL = '#2b2340';
  let uid = 0;

  const s = (w) => ` stroke="${OL}" stroke-width="${w || 3}" stroke-linejoin="round" stroke-linecap="round"`;
  const P = (d, fill, w) => `<path d="${d}" fill="${fill}"${w === 0 ? '' : s(w)}/>`;
  const L = (d, color, w, extra) => `<path d="${d}" fill="none" stroke="${color || OL}" stroke-width="${w || 3}" stroke-linecap="round" stroke-linejoin="round"${extra || ''}/>`;
  const C = (x, y, r, fill, w) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"${w === 0 ? '' : s(w)}/>`;
  const E = (x, y, rx, ry, fill, w) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"${w === 0 ? '' : s(w)}/>`;
  const R = (x, y, w, h, rx, fill, sw) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}"${sw === 0 ? '' : s(sw)}/>`;
  const G = (t, inner) => `<g transform="${t}">${inner}</g>`;
  const T = (x, y, txt, size, fill, extra) => `<text x="${x}" y="${y}" font-family="Fredoka, 'Arial Rounded MT Bold', Arial, sans-serif" font-weight="700" font-size="${size}" fill="${fill}" text-anchor="middle"${extra || ''}>${txt}</text>`;
  const starD = (cx, cy, R1, r1) => {
    let d = '';
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? (r1 || R1 * 0.48) : R1;
      d += (i ? 'L' : 'M') + (cx + r * Math.cos(a)).toFixed(1) + ' ' + (cy + r * Math.sin(a)).toFixed(1);
    }
    return d + 'Z';
  };
  const spark = (x, y, r, fill) => `<path d="M${x} ${y - r}Q${x + r * 0.18} ${y - r * 0.18} ${x + r} ${y}Q${x + r * 0.18} ${y + r * 0.18} ${x} ${y + r}Q${x - r * 0.18} ${y + r * 0.18} ${x - r} ${y}Q${x - r * 0.18} ${y - r * 0.18} ${x} ${y - r}Z" fill="${fill}"/>`;

  function frame(inner, from, to) {
    const id = 'ga' + (++uid);
    return `<svg class="game-art" viewBox="0 0 320 160" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">` +
      `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs>` +
      `<rect width="320" height="160" fill="url(#${id})"/>${inner}</svg>`;
  }

  /* ---------- scenes ---------- */
  const SCENES = {
    // the warden hunts an escaped prisoner on a stormy night
    'night-warden'() {
      let rain = '';
      for (let i = 0; i < 26; i++) rain += L(`M${(i * 47) % 330} ${(i * 29) % 110}l-5 13`, '#9fb4ff', 1.6, ' opacity=".35"');
      let bricks = '';
      for (let y = 0; y < 4; y++) for (let x = -1; x < 11; x++) bricks += `<rect x="${x * 34 + (y % 2) * 17}" y="${118 + y * 12}" width="32" height="10" rx="2" fill="${(x + y) % 3 ? '#5b4a78' : '#6a578a'}"/>`;
      return frame(
        C(262, 34, 17, '#ffe9a3', 0) + C(270, 28, 14, '#1b2252', 0) + rain +
        P('M172 92 L320 40 L320 150 Z', '#ffe27a', 0).replace('/>', ' opacity=".28"/>') +
        R(0, 114, 320, 46, 0, '#3d315c', 0) + bricks + L('M0 115H320', OL, 3) +
        R(34, 46, 50, 70, 8, '#2a2450') + R(44, 58, 30, 26, 5, '#ffd86b') + L('M52 58V84M59 58V84M66 58V84', OL, 3) +
        // warden
        P('M122 160 C122 122 134 108 152 108 C170 108 182 122 182 160 Z', '#3b5bb5') +
        P('M145 109 L152 122 L159 109 Z', '#ffd23f', 2) + C(166, 134, 5, '#ffd23f', 2) +
        C(152, 86, 24, '#d99a6c') + C(143, 87, 3, OL, 0) + C(161, 87, 3, OL, 0) + L('M146 99Q152 103 158 99') +
        P('M126 74 C128 52 176 52 178 74 Z', '#27408a') + R(124, 72, 56, 9, 4, '#1d2f68') + P(starD(152, 64, 7), '#ffd23f', 2) +
        G('rotate(-18 184 112)', R(172, 106, 24, 13, 4, '#8b93ab') + R(194, 102, 10, 21, 3, '#c9cfe0')) +
        C(176, 116, 8, '#d99a6c'),
        '#141b45', '#34306f');
    },
    // museum case: golden mask, rope, magnifying glass
    'night-detective'() {
      const col = (x) => R(x - 4, 30, 34, 8, 2, '#e9e2ff') + R(x, 38, 26, 92, 2, '#cfc3f5') + L(`M${x + 8} 42V126M${x + 18} 42V126`, '#a795dd', 2) + R(x - 4, 130, 34, 9, 2, '#e9e2ff');
      return frame(
        P('M136 0 L184 0 L226 150 L94 150 Z', '#fff4b8', 0).replace('/>', ' opacity=".18"/>') +
        col(30) + col(262) + R(0, 139, 320, 21, 0, '#2f2160', 0) +
        R(130, 108, 60, 34, 3, '#f4f0ff') + R(122, 100, 76, 11, 3, '#ffffff') +
        // mask
        P('M160 40 C184 40 192 54 190 70 C188 90 174 100 160 100 C146 100 132 90 130 70 C128 54 136 40 160 40 Z', '#ffc93c') +
        P('M130 56 L118 42 L134 44 Z M190 56 L202 42 L186 44 Z', '#e59f17') +
        P('M142 66 Q150 60 156 68 Q149 74 142 66 Z M178 66 Q170 60 164 68 Q171 74 178 66 Z', OL, 2) +
        L('M160 68 V82 M150 88 Q160 94 170 88') + C(160, 52, 4, '#ff4f6d', 2) +
        spark(120, 76, 9, '#fff') + spark(200, 92, 6, '#fff') +
        // magnifier
        L('M220 108 L248 138', OL, 13) + L('M220 108 L248 138', '#c4793a', 7) + C(206, 92, 22, 'rgba(190,230,255,.45)', 5) + L('M194 84Q200 76 209 76', '#fff', 4) +
        // rope
        L('M70 128 Q108 152 142 134', '#d7263d', 7) + L('M178 134 Q212 152 250 128', '#d7263d', 7) +
        C(70, 126, 7, '#ffd23f') + C(250, 126, 7, '#ffd23f') + R(67, 130, 6, 30, 2, '#e5a800', 2) + R(247, 130, 6, 30, 2, '#e5a800', 2),
        '#2c1d66', '#6b4bd6');
    },
    'breaking-news'() {
      let rays = '';
      for (let i = 0; i < 16; i++) rays += `<path d="M160 90 L${(160 + 320 * Math.cos(i / 16 * Math.PI * 2)).toFixed(0)} ${(90 + 320 * Math.sin(i / 16 * Math.PI * 2)).toFixed(0)} L${(160 + 320 * Math.cos((i + 0.45) / 16 * Math.PI * 2)).toFixed(0)} ${(90 + 320 * Math.sin((i + 0.45) / 16 * Math.PI * 2)).toFixed(0)}Z" fill="#fff" opacity=".09"/>`;
      return frame(
        rays +
        G('rotate(-7 148 86)', R(90, 28, 118, 122, 6, '#fff8ea') + R(98, 36, 102, 24, 3, '#c1121f', 2) + T(149, 54, 'NEWS', 19, '#fff', ' letter-spacing="2"') +
          L('M100 68H198', OL, 2) + R(100, 76, 46, 36, 3, '#a9d6f5', 2) + P('M102 110L116 92L126 102L134 94L144 110Z', '#4a9d5b', 1.5) + C(136, 86, 5, '#ffd23f', 0) +
          L('M154 78H196M154 88H196M154 98H188M154 108H196M100 122H196M100 132H196M100 142H164', '#8d86a8', 3.2)) +
        // microphone with press flag
        L('M236 112 L254 154', OL, 14) + L('M236 112 L254 154', '#4a4466', 8) +
        C(228, 92, 17, '#b9bfd1') + L('M216 82L238 104M214 92L228 107M228 77L243 92', '#7d849c', 2) +
        G('rotate(-24 242 122)', R(228, 114, 30, 18, 3, '#ffd23f') + T(243, 127, 'TV', 12, OL)) +
        spark(66, 46, 17, '#fff') + spark(256, 40, 10, '#fff'),
        '#9d0f1c', '#f0606a');
    },
    'career-quest'() {
      let city = '';
      [[0, 96, 34], [32, 112, 28], [58, 84, 30], [226, 92, 30], [254, 108, 34], [286, 78, 34]].forEach((b) => {
        city += `<rect x="${b[0]}" y="${b[1]}" width="${b[2]}" height="${160 - b[1]}" fill="#0f4c46" opacity=".75"/>`;
        for (let y = b[1] + 8; y < 150; y += 13) for (let x = b[0] + 6; x < b[0] + b[2] - 6; x += 10) city += `<rect x="${x}" y="${y}" width="4" height="6" fill="#ffe27a" opacity="${(x + y) % 3 ? 0.85 : 0.25}"/>`;
      });
      return frame(
        city + R(0, 146, 320, 14, 0, '#0c3b37', 0) +
        G('rotate(-9 122 80)', R(92, 34, 66, 92, 7, '#fffdf5') + C(110, 56, 11, '#ffd9c2', 2) + P('M99 54C99 42 121 42 121 54C114 50 106 50 99 54Z', '#5a3421', 2) + L('M128 50H148M128 60H142M102 78H148M102 88H148M102 98H136M102 108H146', '#8d86a8', 3.2)) +
        L('M170 70V60Q170 52 180 52H206Q216 52 216 60V70', OL, 9) + L('M170 70V60Q170 52 180 52H206Q216 52 216 60V70', '#c47a35', 3) +
        R(146, 68, 94, 70, 12, '#d88a3d') + P('M146 90 Q193 112 240 90', 'none', 3) + R(182, 94, 22, 18, 4, '#ffd23f') + L('M193 100v6') +
        P('M244 62 L264 42 L284 62 L272 62 L272 86 L256 86 L256 62 Z', '#ffd23f') + spark(70, 46, 10, '#fff') + spark(236, 28, 7, '#fff'),
        '#1f8a7e', '#57c4b2');
    },
    'debate-arena'() {
      const podium = (x, col, dark, label) => {
        const out = label === 'PRO' ? -1 : 1, mx = x + 25 + out * 24;
        return P(`M${x} 92 L${x + 50} 92 L${x + 45} 160 L${x + 5} 160 Z`, col) + R(x - 2, 84, 54, 13, 4, dark) + T(x + 25, 126, label, 15, '#fff', ` paint-order="stroke" stroke="${OL}" stroke-width="4"`) +
          L(`M${x + 25 + out * 10} 84 Q${mx} 78 ${mx} 68`, OL, 4) + E(mx, 64, 6, 7, '#d5d9e8');
      };
      const head = (x, hair, skin) => C(x, 60, 19, skin) + P(`M${x - 20} 58C${x - 20} 32 ${x + 20} 32 ${x + 20} 58C${x + 9} 47 ${x - 9} 47 ${x - 20} 58Z`, hair) + C(x - 7, 62, 2.6, OL, 0) + C(x + 7, 62, 2.6, OL, 0) + E(x, 72, 5.5, 3.8, '#7a2335', 2);
      return frame(
        P('M40 0L70 0L150 160L60 160Z', '#8ec5ff', 0).replace('/>', ' opacity=".17"/>') + P('M250 0L280 0L260 160L170 160Z', '#ff9aa8', 0).replace('/>', ' opacity=".17"/>') +
        head(135, '#2a2730', '#c98a5c') + head(185, '#7a4a2e', '#f7cfaa') +
        podium(110, '#2a7de1', '#1b579f', 'PRO') + podium(160, '#e63946', '#a5222d', 'CON') +
        P(starD(160, 40, 22, 14), '#ffd23f') + T(160, 46, 'VS', 15, OL),
        '#111a3c', '#33467f');
    },
    'recipe-rush'() {
      const flame = (x, h) => P(`M${x} 156 C${x - 16} 150 ${x - 8} ${150 - h * 0.6} ${x} ${146 - h} C${x + 2} ${150 - h * 0.5} ${x + 18} 148 ${x} 156 Z`, '#ff5a36') + P(`M${x} 155 C${x - 7} 152 ${x - 3} 144 ${x + 1} ${142 - h * 0.3} C${x + 3} 146 ${x + 8} 152 ${x} 155 Z`, '#ffd23f', 0);
      return frame(
        flame(130, 30) + flame(160, 38) + flame(190, 28) +
        L('M214 108 L276 90', OL, 17) + L('M214 108 L276 90', '#7a4a2e', 10) +
        P('M92 100 C92 96 228 96 228 100 C226 132 196 140 160 140 C124 140 94 132 92 100 Z', '#474b5c') +
        E(160, 100, 68, 17, '#6b7085') +
        P('M122 98C126 86 146 88 158 90C174 86 198 90 196 100C194 110 174 110 160 108C140 112 118 108 122 98Z', '#fffdf5', 2.5) + C(160, 97, 11, '#ffc21a', 2.5) + L('M155 93q4-3 8-1', '#fff', 2.5) +
        // chef hat
        G('rotate(-12 82 52)', P('M60 66 C46 62 46 38 64 38 C66 22 98 20 102 36 C120 34 122 62 106 66 L104 84 L64 84 Z', '#fff') + L('M64 72H104M74 66V60M92 66V60', OL, 2.5)) +
        L('M236 34q10 8 0 17t0 17M256 44q8 7 0 14t0 13M150 40q10 8 0 17t0 17M172 30q8 7 0 14t0 13', '#fff', 4, ' opacity=".85"'),
        '#ffc46b', '#ff6b4a');
    },
    throwback() {
      const photo = (x, y, rot, pic) => G(`rotate(${rot} ${x + 38} ${y + 45})`, R(x, y, 76, 92, 5, '#fff') + R(x + 7, y + 7, 62, 60, 2, '#aee2ff', 2) + G(`translate(${x + 7} ${y + 7})`, pic) + L(`M${x + 16} ${y + 79}H${x + 58}`, '#c9c1e6', 4));
      return frame(
        photo(70, 36, -16, P('M2 58L22 28L34 46L44 34L60 58Z', '#4fbf8b', 2) + C(46, 16, 8, '#ffd23f', 2)) +
        photo(176, 40, 14, R(2, 38, 58, 20, 0, '#ffd9a8', 0) + R(14, 24, 34, 24, 4, '#ff8fc4', 2) + L('M22 24V14M32 24V12M42 24V14', OL, 2.5) + C(32, 8, 3, '#ffd23f', 0)) +
        photo(122, 30, -2, R(2, 36, 58, 22, 0, '#3fb9d8', 0) + C(31, 34, 14, '#ffd23f', 2) + L('M6 44q8-5 16 0t16 0t16 0', '#fff', 3)) +
        P('M262 76c-9-6-14-12-12-18c2-6 10-6 12 0c2-6 10-6 12 0c2 6-3 12-12 18Z', '#fff') +
        L('M52 118V92l18-5v24') + E(47, 119, 7, 5, '#ffd23f', 2.5) + E(65, 112, 7, 5, '#ffd23f', 2.5) +
        R(0, 140, 320, 20, 0, '#5b3fb8', 0) + [40, 80, 120, 160, 200, 240, 280].map((x, i) => R(x - 9, 146 - (i % 3) * 3, 18, 8 + (i % 3) * 3, 3, i % 2 ? '#4fd1ff' : '#ffd23f', 0)).join('') +
        spark(60, 42, 10, '#fff') + spark(268, 118, 8, '#fff'),
        '#ff74b8', '#7a63f0');
    },
    'squad-chat'() {
      const bubble = (x, y, w, fill, right) => R(x, y, w, 20, 10, fill, 2) + L(`M${x + 10} ${y + 10}H${x + w - 10}`, right ? '#fff' : '#8d86a8', 3.5);
      const buddy = (x, y, skin, hair, shirt, extra) => P(`M${x - 24} ${y + 44}C${x - 24} ${y + 20} ${x + 24} ${y + 20} ${x + 24} ${y + 44}Z`, shirt) + C(x, y, 20, skin) + P(`M${x - 21} ${y - 2}C${x - 21} ${y - 30} ${x + 21} ${y - 30} ${x + 21} ${y - 2}C${x + 10} ${y - 14} ${x - 10} ${y - 14} ${x - 21} ${y - 2}Z`, hair) + C(x - 7, y + 2, 2.6, OL, 0) + C(x + 7, y + 2, 2.6, OL, 0) + L(`M${x - 6} ${y + 9}q6 5 12 0`, OL, 2.5) + (extra || '');
      return frame(
        R(116, 12, 88, 160, 16, '#1d1440') + R(123, 22, 74, 150, 8, '#f4f0ff', 0) + R(146, 15, 28, 4, 2, '#5d5478', 0) +
        bubble(129, 34, 48, '#fff') + bubble(147, 60, 46, '#8b5cf6', true) + bubble(129, 86, 58, '#fff') + bubble(153, 112, 40, '#8b5cf6', true) + bubble(129, 138, 34, '#fff') +
        buddy(72, 92, '#dfa476', '#2a2730', '#3be8a5') +
        buddy(248, 84, '#f7cfaa', '#7a4a2e', '#ff8fc4', C(230, 68, 8, '#2a2730', 2)) +
        P('M38 30h38a9 9 0 0 1 9 9v10a9 9 0 0 1-9 9H58l-10 9v-9H38a9 9 0 0 1-9-9V39a9 9 0 0 1 9-9Z', '#ffd23f') + C(45, 44, 3, OL, 0) + C(57, 44, 3, OL, 0) + C(69, 44, 3, OL, 0) +
        P('M262 24c-8-6-13-11-11-17c2-5 9-5 11 0c2-5 9-5 11 0c2 6-3 11-11 17Z', '#ff4f8b'),
        '#2b1760', '#7b4fe0');
    },
    'if-deck'() {
      let swirl = '';
      for (let r = 20; r < 200; r += 26) swirl += `<circle cx="160" cy="80" r="${r}" fill="none" stroke="#fff" stroke-width="7" stroke-dasharray="${r * 1.9} ${r * 1.1}" opacity=".1"/>`;
      return frame(
        swirl +
        G('rotate(-13 124 86)', R(88, 34, 70, 104, 9, '#fff8ea') + R(95, 41, 56, 20, 4, '#4fd1ff', 2) + T(123, 56, 'IF', 16, OL) + L('M100 76H146M100 87H146M100 98H132', '#8d86a8', 3.5) + P(starD(123, 120, 10), '#ffd23f', 2)) +
        G('rotate(12 198 84)', R(164, 30, 70, 104, 9, '#fff8ea') + R(171, 37, 56, 20, 4, '#ff9f43', 2) + T(199, 52, 'THEN', 14, OL) + L('M176 72H222M176 83H222M176 94H208', '#8d86a8', 3.5) + P('M199 104l12 13l-12 13l-12-13Z', '#ff3d6e', 2)) +
        C(68, 112, 20, '#3be8a5') + C(68, 112, 11, '#fff', 2) + L('M68 92v8M68 124v8M48 112h8M80 112h8', '#fff', 5) +
        C(258, 46, 24, '#ffd23f') + T(258, 53, '×3', 19, OL) +
        spark(56, 40, 12, '#fff') + spark(262, 120, 9, '#fff'),
        '#4a0d3d', '#f0366a');
    },
    'pigeon-post'() {
      return frame(
        E(52, 36, 28, 11, '#fff', 0) + E(72, 28, 16, 11, '#fff', 0) + E(262, 46, 30, 10, '#fff', 0) + C(274, 24, 14, '#ffd86b', 0) +
        P('M0 132 C50 96 100 112 140 126 C190 102 250 98 320 124 L320 160 L0 160 Z', '#9ed58a') + P('M0 146 C80 126 180 156 320 138 L320 160 L0 160 Z', '#74c07a') +
        R(246, 98, 28, 24, 3, '#fff5e0') + P('M242 100L260 84L278 100Z', '#e8637a') + R(255, 108, 9, 14, 2, '#8a5a36', 2) +
        // pigeon
        P('M112 74 L84 68 L104 92 Z', '#aab4d4') + L('M140 126v14M166 126v14', '#e8883c', 5) +
        E(150, 100, 43, 31, '#dfe5f7') + C(180, 68, 24, '#eef1fb') + P('M199 68 L218 75 L199 82 Z', '#ffa630') +
        C(187, 63, 5, OL, 0) + C(189, 61, 1.8, '#fff', 0) + E(178, 78, 6, 4, '#ff9ac0', 0) +
        P('M157 58C158 40 196 38 202 54Z', '#e8637a') + R(168, 40, 26, 6, 3, '#e8637a', 2) +
        P('M128 90C152 84 168 96 164 112C146 118 126 108 128 90Z', '#b9c2e2') + L('M138 76 L176 108', '#8a5a36', 5) +
        R(152, 102, 30, 24, 6, '#c47a35') + L('M152 111H182', OL, 2.5) +
        // flying letter
        G('rotate(-12 80 112)', R(54, 96, 52, 34, 5, '#fff') + L('M56 99L80 116L104 99', OL, 2.5) + P('M80 122c-5-3-8-7-6-10c2-2 5-2 6 1c1-3 4-3 6-1c2 3-1 7-6 10Z', '#ff4f8b', 0)) +
        L('M36 108h10M30 118h14M40 128h8', '#fff', 3.5) + spark(232, 52, 8, '#fff'),
        '#a9dcff', '#ffd9ea');
    },
  };

  function gameArt(slug) {
    return SCENES[slug] ? SCENES[slug]() : frame(P(starD(160, 80, 40), '#ffd23f'), '#4b2aa8', '#7a3bd1');
  }

  /* ---------- emblems ---------- */
  const EMBLEMS = {
    'night-warden': G('rotate(-35 24 24)', R(8, 19, 22, 11, 3, '#8b93ab') + R(28, 15, 8, 19, 3, '#c9cfe0')) + P('M36 12l8-6v26l-8-6Z', '#ffe27a', 2),
    'night-detective': L('M28 28l12 12', OL, 9) + L('M28 28l12 12', '#c4793a', 4) + C(20, 20, 12, '#bfe6ff') + L('M14 17q2-4 7-4', '#fff', 3),
    'breaking-news': R(8, 8, 32, 32, 4, '#fff') + R(12, 12, 24, 7, 1, '#e63946', 0) + R(12, 23, 10, 9, 1, '#4fd1ff', 0) + L('M26 24h10M26 30h10M12 36h24', '#8d86a8', 2.6),
    'career-quest': L('M17 15v-3q0-3 4-3h6q4 0 4 3v3', OL, 4) + R(6, 15, 36, 26, 5, '#d88a3d') + L('M6 25q18 9 36 0', OL, 2.5) + R(20, 25, 8, 8, 2, '#ffd23f', 2),
    'debate-arena': R(17, 6, 14, 22, 7, '#d5d9e8') + L('M11 22q0 13 13 13t13-13M24 35v7M16 42h16', OL, 3.5) + L('M20 13h8M20 19h8', '#7d849c', 2),
    'recipe-rush': L('M30 27l13-8', OL, 8) + L('M30 27l13-8', '#7a4a2e', 4) + E(19, 29, 16, 11, '#6b7085') + E(19, 28, 8, 5, '#fff', 0) + C(19, 28, 3.4, '#ffc21a', 0) + L('M14 8q5 4 0 8M24 6q5 4 0 8', OL, 2.5),
    throwback: R(8, 6, 32, 36, 4, '#fff') + R(12, 10, 24, 22, 1, '#aee2ff', 2) + P('M14 31l8-10 5 6 4-4 4 8Z', '#4fbf8b', 1.6) + C(30, 16, 3, '#ffd23f', 0) + L('M18 37h12', '#ff74b8', 3),
    'squad-chat': P('M10 8h28a6 6 0 0 1 6 6v14a6 6 0 0 1-6 6H24l-11 8v-8h-3a6 6 0 0 1-6-6V14a6 6 0 0 1 6-6Z', '#fff') + C(15, 21, 3, '#8b5cf6', 0) + C(24, 21, 3, '#8b5cf6', 0) + C(33, 21, 3, '#8b5cf6', 0),
    'if-deck': G('rotate(-12 18 26)', R(8, 10, 20, 30, 3, '#fff8ea') + C(18, 25, 4, '#4fd1ff', 0)) + G('rotate(12 30 24)', R(20, 8, 20, 30, 3, '#fff8ea') + P('M30 16l5 7-5 7-5-7Z', '#ff3d6e', 0)),
    'pigeon-post': R(5, 12, 38, 26, 4, '#fff') + L('M7 15l17 13 17-13', OL, 2.8) + P('M24 35c-4-3-7-6-5-8c1-2 4-2 5 0c1-2 4-2 5 0c2 2-1 5-5 8Z', '#ff4f8b', 0),
  };
  function gameIcon(slug) {
    return `<svg class="emblem" viewBox="0 0 48 48" aria-hidden="true" focusable="false">${EMBLEMS[slug] || P(starD(24, 25, 18), '#ffd23f')}</svg>`;
  }

  /* ---------- interface icons (24×24, stroke = currentColor) ---------- */
  const F = (d) => `<path d="${d}" fill="currentColor" stroke="none"/>`;
  const ICONS = {
    home: '<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10.5V20h13v-9.5"/><path d="M10 20v-5h4v5"/>',
    shirt: '<path d="M8.5 4 3 7.5l2.2 4.2L7 10.8V20h10v-9.2l1.8.9L21 7.5 15.5 4c-.8 1.6-2 2.4-3.500 2.400S9.300 5.600 8.500 4Z"/>',
    bag: '<path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 10V7a3 3 0 0 1 6 0v3"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 20c1.200-4 4.300-6 8-6s6.800 2 8 6"/>',
    shield: '<path d="M12 3 20 6v6c0 4.500-3.200 7.600-8 9-4.800-1.400-8-4.500-8-9V6l8-3Z"/><path d="m8.500 12 2.500 2.500 4.500-5"/>',
    sound: '<path d="M4 9v6h4l5 4V5L8 9H4Z"/><path d="M16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11"/>',
    mute: '<path d="M4 9v6h4l5 4V5L8 9H4Z"/><path d="m16.500 9.500 5 5M21.500 9.500l-5 5"/>',
    play: F('M7 4.5v15l13-7.5-13-7.5Z'),
    lock: '<rect x="5" y="10.500" width="14" height="10" rx="2.500"/><path d="M8 10.500V8a4 4 0 0 1 8 0v2.500"/>',
    check: '<path d="m5 12.500 4.500 4.500L19 7"/>',
    dice: '<rect x="4" y="4" width="16" height="16" rx="4"/><circle cx="9" cy="9" r="1.400" fill="currentColor" stroke="none"/><circle cx="15" cy="15" r="1.400" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.400" fill="currentColor" stroke="none"/>',
    undo: '<path d="M8 5 4 9l4 4"/><path d="M4 9h10a5.500 5.500 0 0 1 0 11h-3"/>',
    save: '<path d="M5 4h11l3 3v13H5V4Z"/><path d="M8 4v5h7V4M8 20v-6h8v6"/>',
    eye: '<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12Z"/><circle cx="12" cy="12" r="3"/>',
    eyeoff: '<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12Z"/><path d="m4 20 16-16"/>',
    search: '<circle cx="10.500" cy="10.500" r="6.500"/><path d="m15.500 15.500 5 5"/>',
    cloud: '<path d="M7 18h10a4 4 0 0 0 .500-8A6 6 0 0 0 6 9.500 4.300 4.300 0 0 0 7 18Z"/>',
    refresh: '<path d="M19.500 12a7.500 7.500 0 1 1-2.200-5.300"/><path d="M19.500 3.500v4h-4"/>',
    download: '<path d="M12 4v11m-4.500-4 4.500 4.500L16.500 11M5 20h14"/>',
    warn: '<path d="M12 3.500 22 20H2L12 3.500Z"/><path d="M12 10v4.500M12 17.500h.01"/>',
    key: '<circle cx="8" cy="15" r="4.500"/><path d="m11.500 11.500 8-8M16 7l3 3M14 9l2 2"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7m4 4v5m4-5v5"/>',
    logout: '<path d="M10 4H5v16h5M14 8l4 4-4 4M18 12H9"/>',
    pencil: '<path d="m4 20 1-4.500L15.500 5 19 8.500 8.500 19 4 20Z"/><path d="m13.500 7 3.500 3.500"/>',
    flame: '<path d="M12 21c-4 0-6.500-2.600-6.500-6 0-4.500 4-6 4.500-11 3.500 1.500 5 5 4.500 7.500 1 0 2-1 2.200-2.500 1.200 1.600 1.800 3.700 1.800 6 0 3.400-2.500 6-6.500 6Z"/>',
    target: '<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="4.500"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
    trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0V4Z"/><path d="M8 6H4.500c0 3 1.500 4.500 4 4.500M16 6h3.500c0 3-1.500 4.500-4 4.500M12 13v4M8 20h8M9.500 17h5"/>',
    gift: '<rect x="4" y="10" width="16" height="10" rx="1.500"/><path d="M3 7h18v3H3zM12 7v13M12 7c-5 0-5-4.500-2.500-4.500S12 7 12 7Zm0 0c5 0 5-4.500 2.500-4.500S12 7 12 7Z"/>',
    pin: '<path d="M9 4h6l-1 6 3 3H7l3-3-1-6ZM12 13v7"/>',
    arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
    back: '<path d="M19 12H5m6-6-6 6 6 6"/>',
    book: '<path d="M4 5.500C7 4 10 4.500 12 6.500c2-2 5-2.500 8-1V19c-3-1.500-6-1-8 1-2-2-5-2.500-8-1V5.500ZM12 6.500V20"/>',
    // avatar wardrobe categories
    skin: '<path d="M12 3a9 9 0 1 0 0 18c1.600 0 2-1 1.500-2.200-.6-1.500.2-2.800 2-2.800H18a3 3 0 0 0 3-3c0-5.500-4-10-9-10Z"/><circle cx="7.500" cy="12" r="1" fill="currentColor"/><circle cx="10" cy="7.500" r="1" fill="currentColor"/><circle cx="15" cy="8" r="1" fill="currentColor"/>',
    hair: '<path d="M5 20c-1.500-9 0-16 7-16s8.500 7 7 16"/><path d="M6 11c3 0 6-1.500 7-4 1 2.500 2.500 3.500 5 4"/>',
    hairColor: '<path d="M12 3.500s6.500 7 6.500 11a6.500 6.500 0 0 1-13 0c0-4 6.500-11 6.500-11Z"/><path d="M9 15a3 3 0 0 0 3 3"/>',
    hijab: '<path d="M12 3c-5 0-7.500 4-7.500 8.500 0 4 1 7-1 9.500h17c-2-2.500-1-5.500-1-9.500C19.500 7 17 3 12 3Z"/><ellipse cx="12" cy="11.500" rx="4" ry="5"/>',
    eyes: '<ellipse cx="7.500" cy="12" rx="3.500" ry="5"/><ellipse cx="16.500" cy="12" rx="3.500" ry="5"/><circle cx="8" cy="13" r="1.400" fill="currentColor"/><circle cx="17" cy="13" r="1.400" fill="currentColor"/>',
    mouth: '<path d="M4 9.500c5 1 11 1 16 0 0 6-3.500 9-8 9s-8-3-8-9Z"/><path d="M8.500 16c2-1.500 5-1.500 7 0"/>',
    top: '<path d="M8.500 4 3 7.500l2.200 4.200L7 10.800V20h10v-9.200l1.800.9L21 7.500 15.500 4c-.8 1.6-2 2.4-3.500 2.400S9.300 5.600 8.500 4Z"/>',
    hat: '<path d="M5 16v-3a7 7 0 0 1 14 0v3"/><path d="M3 16h18v3H3zM12 6V4"/>',
    accessory: '<circle cx="7" cy="13" r="4"/><circle cx="17" cy="13" r="4"/><path d="M11 12.500c.7-.7 1.3-.7 2 0M3 13l-.5-4M21 13l.5-4"/>',
    pet: '<ellipse cx="12" cy="16" rx="5" ry="4"/><circle cx="5.500" cy="10.500" r="2"/><circle cx="9.500" cy="6" r="2"/><circle cx="14.500" cy="6" r="2"/><circle cx="18.500" cy="10.500" r="2"/>',
    background: '<rect x="3.500" y="4.500" width="17" height="15" rx="2.500"/><circle cx="9" cy="9.500" r="1.800"/><path d="m4 17 5-4.500 3.500 3 3-2.500 5 4"/>',
    frame: '<rect x="3.500" y="3.500" width="17" height="17" rx="4"/><rect x="7.500" y="7.500" width="9" height="9" rx="2"/>',
  };
  function icon(name, cls) {
    return `<svg class="ic${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[name] || ''}</svg>`;
  }
  const starIcon = (cls) => `<svg class="star${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${starD(12, 12.8, 11, 5.4)}" fill="#ffd23f" stroke="#a86f00" stroke-width="1.8" stroke-linejoin="round"/></svg>`;

  root.HUB_ART = { gameArt, gameIcon, icon, starIcon, scenes: Object.keys(SCENES), icons: Object.keys(ICONS) };
})(typeof window !== 'undefined' ? window : globalThis);
