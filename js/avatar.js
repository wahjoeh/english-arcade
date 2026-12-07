/* ============================================================
   English Arcade · avatar system
   A chibi bust (head + shoulders) drawn as layered inline SVG.

   avatar object = { skin, hair, hairColor, hijab, eyes, mouth,
                     top, hat, accessory, pet, background, frame }
   Every value is an item id from AVATAR_CATALOG (ids are unique
   across slots because the server checks them against shop_items).

   Exports (on window / the vm context):
     AVATAR_SLOTS, AVATAR_CATALOG, AVATAR_ITEMS (id → item),
     DEFAULT_AVATAR, renderAvatar(avatar, size, opts),
     normalizeAvatar(avatar), avatarRarity(price)
   All art is original.
   ============================================================ */
(function (root) {
  'use strict';

  /* ---------- tiny SVG helpers ---------- */
  const OL = '#2b2340';             // chunky sticker outline
  let uidCounter = 0;

  function shade(hex, amt) {        // amt < 0 darker, > 0 lighter (−1..1)
    const n = parseInt(String(hex).slice(1), 16);
    if (isNaN(n)) return hex;
    const t = amt < 0 ? 0 : 255, p = Math.abs(amt);
    const ch = (v) => Math.round((t - v) * p + v);
    const r = ch(n >> 16), g = ch((n >> 8) & 255), b = ch(n & 255);
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }
  const sw = (w) => (w === 0 ? '' : ` stroke="${OL}" stroke-width="${w == null ? 3 : w}" stroke-linejoin="round" stroke-linecap="round"`);
  const P = (d, fill, w) => `<path d="${d}" fill="${fill}"${sw(w)}/>`;
  const L = (d, color, w, extra) => `<path d="${d}" fill="none" stroke="${color || OL}" stroke-width="${w == null ? 3 : w}" stroke-linecap="round" stroke-linejoin="round"${extra || ''}/>`;
  const C = (cx, cy, r, fill, w) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"${sw(w)}/>`;
  const E = (cx, cy, rx, ry, fill, w) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}"${sw(w)}/>`;
  const R = (x, y, w, h, rx, fill, s) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}"${sw(s)}/>`;
  const G = (tr, inner) => `<g transform="${tr}">${inner}</g>`;
  const mir = (inner) => G('matrix(-1 0 0 1 200 0)', inner);   // mirror around x = 100
  const both = (inner) => inner + mir(inner);
  const SHINE = '<path d="M68 58 Q80 47 94 45" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="4" stroke-linecap="round"/>';

  function starPts(cx, cy, R1, r1, n) {
    n = n || 5;
    const pts = [];
    for (let i = 0; i < n * 2; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / n, rad = i % 2 ? r1 : R1;
      pts.push((cx + rad * Math.cos(a)).toFixed(1) + ',' + (cy + rad * Math.sin(a)).toFixed(1));
    }
    return pts.join(' ');
  }
  const star = (cx, cy, R1, fill, w, r1) => `<polygon points="${starPts(cx, cy, R1, r1 || R1 * 0.45)}" fill="${fill}"${sw(w == null ? 2 : w)}/>`;
  const HEART_D = 'M0 7 C-10 0 -9 -9 -4 -8 C-2 -7.5 0 -6 0 -3 C0 -6 2 -7.5 4 -8 C9 -9 10 0 0 7 Z';
  const heart = (cx, cy, s, fill, w) => `<path transform="translate(${cx} ${cy}) scale(${s})" d="${HEART_D}" fill="${fill}"${sw(w == null ? 0 : (w / s).toFixed(2))}/>`;
  const sparkle = (cx, cy, r, fill) => `<path d="M${cx} ${cy - r} Q${cx + r * 0.18} ${cy - r * 0.18} ${cx + r} ${cy} Q${cx + r * 0.18} ${cy + r * 0.18} ${cx} ${cy + r} Q${cx - r * 0.18} ${cy + r * 0.18} ${cx - r} ${cy} Q${cx - r * 0.18} ${cy - r * 0.18} ${cx} ${cy - r} Z" fill="${fill}"/>`;
  function flower(cx, cy, r, petal, center, w) {
    cx = +cx; cy = +cy;
    let out = '';
    for (let i = 0; i < 5; i++) {
      const a = (i * 2 * Math.PI) / 5 - Math.PI / 2;
      out += C((cx + r * 0.62 * Math.cos(a)).toFixed(1), (cy + r * 0.62 * Math.sin(a)).toFixed(1), (r * 0.5).toFixed(1), petal, w == null ? 1.5 : w);
    }
    return out + C(cx, cy, (r * 0.36).toFixed(1), center || '#ffd23f', w == null ? 1.5 : w);
  }
  function butterfly(x, y, rot, s, color) {
    const wing = `<path d="M0 0 C-4 -10 -13 -10 -12 -3 C-11 1 -5 1 0 0 Z" fill="${color}"${sw(1.6)}/><path d="M0 0 C-4 1 -10 3 -9 8 C-7 11 -2 7 0 0 Z" fill="${shade(color, 0.35)}"${sw(1.6)}/>`;
    return G(`translate(${x} ${y}) rotate(${rot}) scale(${s})`, wing + mir0(wing) + E(0, 0, 1.6, 6, OL, 0));
  }
  const mir0 = (inner) => G('scale(-1 1)', inner);             // mirror around x = 0 (local art)
  function grad(c, key, stops, vertical) {
    const id = c.id + '-' + key;
    c.defs.push(`<linearGradient id="${id}" x1="0" y1="0" x2="${vertical ? 0 : 1}" y2="${vertical ? 1 : 0}">` +
      stops.map((s, i) => `<stop offset="${(i / (stops.length - 1)).toFixed(2)}" stop-color="${s}"/>`).join('') + '</linearGradient>');
    return `url(#${id})`;
  }
  function pattern(c, key, w, h, inner, extra) {
    const id = c.id + '-' + key;
    c.defs.push(`<pattern id="${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse"${extra || ''}>${inner}</pattern>`);
    return `url(#${id})`;
  }
  const svgText = (x, y, txt, size, fill, stroke, sw2, anchor) =>
    `<text x="${x}" y="${y}" font-family="'Fredoka', 'Arial Rounded MT Bold', 'Arial Black', sans-serif" font-weight="700" font-size="${size}" fill="${fill}"` +
    (stroke ? ` stroke="${stroke}" stroke-width="${sw2}" paint-order="stroke" stroke-linejoin="round"` : '') +
    ` text-anchor="${anchor || 'middle'}">${txt}</text>`;

  /* ---------- base geometry (viewBox 0 0 200 200) ---------- */
  const HEAD_D = 'M52 88 C52 58 74 46 100 46 C126 46 148 58 148 88 C148 116 128 136 100 136 C72 136 52 116 52 88 Z';
  const FACE_D = 'M60 96 C60 72 78 60 100 60 C122 60 140 72 140 96 C140 120 122 136 100 136 C78 136 60 120 60 96 Z';
  const BODY_D = 'M26 208 C28 170 52 152 100 152 C148 152 172 170 174 208 Z';
  const NECK_D = 'M88 122 L88 156 Q100 162 112 156 L112 122 Z';
  const hp = (c, d) => P(d, c.hair);
  const body = (fill) => P(BODY_D, fill);

  /* ---------- slots ---------- */
  const SLOTS = [
    { id: 'skin', label: 'Kulit', en: 'Skin', icon: '🎨' },
    { id: 'hair', label: 'Rambut', en: 'Hair', icon: '💇' },
    { id: 'hairColor', label: 'Warna Rambut', en: 'Hair Color', icon: '🌈' },
    { id: 'hijab', label: 'Hijab', en: 'Hijab', icon: '🧕' },
    { id: 'eyes', label: 'Mata', en: 'Eyes', icon: '👀' },
    { id: 'mouth', label: 'Mulut', en: 'Mouth', icon: '👄' },
    { id: 'top', label: 'Baju', en: 'Outfit', icon: '👕' },
    { id: 'hat', label: 'Kepala', en: 'Headwear', icon: '🧢' },
    { id: 'accessory', label: 'Wajah', en: 'Face', icon: '🕶️' },
    { id: 'pet', label: 'Pet', en: 'Pet', icon: '🐾' },
    { id: 'background', label: 'Latar', en: 'Background', icon: '🖼️' },
    { id: 'frame', label: 'Bingkai', en: 'Frame', icon: '✨' },
  ];

  /* ---------- hijab factory ---------- */
  const SQUARE_OUT = 'M100 34 C62 34 40 60 40 94 C40 122 50 140 60 150 C48 160 48 178 62 184 Q100 202 138 184 C152 178 152 160 140 150 C150 140 160 122 160 94 C160 60 138 34 100 34 Z';
  const SQUARE_BAND = 'M60 98 C58 70 76 56 100 56 C124 56 142 70 140 98 C134 80 120 70 100 70 C80 70 66 80 60 98 Z';
  const SPORT_OUT = 'M100 36 C64 36 42 60 42 94 C42 120 52 138 60 148 C54 160 58 174 72 180 Q100 192 128 180 C142 174 146 160 140 148 C148 138 158 120 158 94 C158 60 136 36 100 36 Z';
  const SPORT_BAND = 'M58 100 C55 66 76 50 100 50 C124 50 145 66 142 100 C136 80 120 68 100 68 C80 68 64 80 58 100 Z';
  const PASH_TAIL = 'M128 140 C150 146 164 170 162 208 L136 208 C138 182 134 162 120 150 Z';
  function hijab(style, color, patternFn) {
    return {
      back(c) {
        const f = patternFn ? patternFn(c) : color, dk = shade(color, -0.2);
        let s = P(style === 'sport' ? SPORT_OUT : SQUARE_OUT, f);
        s += L('M70 154 Q100 172 130 154', dk, 2.5) + L('M78 168 Q100 182 122 168', dk, 2.5);
        if (style === 'pash') s += P(PASH_TAIL, f) + L('M140 156 C150 170 152 188 150 206', dk, 2.5) + L('M132 162 C138 176 140 192 141 206', dk, 2.5);
        return s;
      },
      front(c) {
        const band = patternFn ? shade(color, -0.25) : color;
        let s = P(style === 'sport' ? SPORT_BAND : SQUARE_BAND, band, 2.5);
        if (style === 'square') s += C(138, 141, 4.5, '#ffd23f', 2) + C(137, 140, 1.4, '#fff', 0);
        if (style === 'sport') s += L('M68 64 Q100 50 132 64', shade(color, -0.22), 2.5) + C(128, 154, 3, shade(color, 0.5), 1.5);
        if (style === 'pash') s += L('M66 84 Q72 72 84 66', shade(color, -0.2), 2);
        return s;
      },
    };
  }
  const batikHijab = (c) => pattern(c, 'hbatik', 16, 16,
    `<rect width="16" height="16" fill="#efd9a7"/><ellipse cx="8" cy="3.5" rx="2.6" ry="3.6" fill="#8b4a1f"/><ellipse cx="8" cy="12.5" rx="2.6" ry="3.6" fill="#8b4a1f"/><ellipse cx="3.5" cy="8" rx="3.6" ry="2.6" fill="#8b4a1f"/><ellipse cx="12.5" cy="8" rx="3.6" ry="2.6" fill="#8b4a1f"/><circle cx="8" cy="8" r="1.2" fill="#c0392b"/>`);

  /* ---------- pets (local art around 0,0; placed bottom-right) ---------- */
  const eyeDot = (x, y, r) => C(x, y, r || 2.3, OL, 0) + C(x + 0.8, y - 0.9, (r || 2.3) * 0.38, '#fff', 0);
  const cheeks = (x, y) => E(-x, y, 3, 1.8, '#ff6f91', 0).replace('/>', ' opacity=".5"/>') + E(x, y, 3, 1.8, '#ff6f91', 0).replace('/>', ' opacity=".5"/>');

  /* ---------- the catalogue ----------
     [id, name, price, art]  — art depends on the slot:
       skin/hairColor: { color } (hairColor may add grad)
       hair/hijab: { back(c), front(c) }   top: { back?(c), draw(c) }
       everything else: { draw(c) }                                         */
  const DEF = {
    skin: [
      ['skin-porcelain', 'Porselen', 0, { color: '#ffe2d0' }],
      ['skin-light', 'Kuning Langsat', 0, { color: '#f7cfaa' }],
      ['skin-sawo', 'Sawo Matang', 0, { color: '#dfa476' }],
      ['skin-tan', 'Tan', 0, { color: '#c98a5c' }],
      ['skin-brown', 'Cokelat', 0, { color: '#a66a42' }],
      ['skin-deep', 'Cokelat Tua', 0, { color: '#7c4a2c' }],
      ['skin-ebony', 'Ebony', 0, { color: '#5a3421' }],
    ],

    hair: [
      ['hair-short', 'Rapi Pendek', 0, {
        front: (c) => hp(c, 'M50 100 C44 60 68 38 100 38 C134 38 156 60 150 100 C147 88 143 80 138 74 C126 78 108 76 98 66 C92 76 76 80 62 76 C56 82 52 90 50 100 Z') + SHINE,
      }],
      ['hair-long', 'Panjang Lurus', 0, {
        back: (c) => hp(c, 'M46 92 C40 50 68 34 100 34 C132 34 160 50 154 92 C158 124 160 150 162 176 C146 184 128 182 118 172 L82 172 C72 182 54 184 38 176 C40 150 42 124 46 92 Z'),
        front: (c) => hp(c, 'M50 104 C44 60 68 38 100 38 C132 38 156 60 150 104 C146 88 138 76 124 70 C116 76 106 78 100 72 C94 78 84 76 76 70 C62 76 54 88 50 104 Z') +
          both(hp(c, 'M52 84 C46 112 48 148 42 178 C50 184 62 182 66 174 C62 146 60 114 60 88 Z')) + SHINE,
      }],
      ['hair-bob', 'Bob Poni', 0, {
        back: (c) => hp(c, 'M44 94 C40 50 70 36 100 36 C130 36 160 50 156 94 C158 116 156 130 152 140 C140 146 60 146 48 140 C44 130 42 116 44 94 Z'),
        front: (c) => hp(c, 'M50 106 C44 60 68 38 100 38 C132 38 156 60 150 106 C149 94 147 84 144 76 L56 76 C53 84 51 94 50 106 Z') +
          both(hp(c, 'M50 84 C46 104 46 124 48 140 L62 140 C58 122 58 102 60 84 Z')) + SHINE,
      }],
      ['hair-curly', 'Keriting Fluffy', 0, {
        back: (c) => {
          const pts = [];
          for (let a = -30; a <= 210; a += 20) {
            const r = (a * Math.PI) / 180;
            pts.push([(100 + 52 * Math.cos(r)).toFixed(1), (90 - 50 * Math.sin(r)).toFixed(1), 17]);
          }
          pts.push([50, 126, 14], [150, 126, 14], [56, 140, 12], [144, 140, 12]);
          return `<g stroke="${OL}" stroke-width="6">${pts.map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="${p[2]}" fill="${c.hair}"/>`).join('')}</g>` +
            pts.map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="${p[2]}" fill="${c.hair}"/>`).join('');
        },
        front: (c) => {
          const pts = [[62, 68, 11], [76, 58, 12], [92, 53, 12], [108, 53, 12], [124, 58, 12], [138, 68, 11], [54, 84, 9], [146, 84, 9]];
          return `<path d="M54 84 C52 56 72 42 100 42 C128 42 148 56 146 84 C130 66 70 66 54 84 Z" fill="${c.hair}"/>` +
            `<g stroke="${OL}" stroke-width="5">${pts.map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="${p[2]}" fill="${c.hair}"/>`).join('')}</g>` +
            pts.map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="${p[2]}" fill="${c.hair}"/>`).join('') +
            '<path d="M84 50 Q92 45 100 47" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="3" stroke-linecap="round"/>';
        },
      }],
      ['hair-buzz', 'Cepak', 0, {
        front: (c) => hp(c, 'M52 90 C50 56 72 42 100 42 C128 42 150 56 148 90 C142 72 126 62 100 62 C74 62 58 72 52 90 Z') +
          '<path d="M74 52 Q86 47 98 47" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="3" stroke-linecap="round"/>',
      }],
      ['hair-ponytail', 'High Ponytail', 3, {
        back: (c) => hp(c, 'M126 48 C158 30 184 62 172 106 C166 128 156 140 146 150 C152 122 154 92 138 66 Z'),
        front: (c) => hp(c, 'M50 98 C44 58 68 38 100 38 C134 38 156 58 150 98 C146 82 136 68 118 64 C104 66 90 72 74 82 C64 88 56 92 50 98 Z') +
          E(136, 46, 6, 4.5, '#ff4f8b', 2) + SHINE,
      }],
      ['hair-curtain', 'Curtain Bangs', 4, {
        back: (c) => hp(c, 'M46 94 C40 52 68 36 100 36 C132 36 160 52 154 94 C156 112 154 126 150 134 C140 138 60 138 50 134 C46 126 44 112 46 94 Z'),
        front: (c) => hp(c, 'M50 108 C44 60 68 38 100 38 C132 38 156 60 150 108 C146 90 136 74 112 68 C106 64 102 58 100 54 C98 58 94 64 88 68 C64 74 54 90 50 108 Z') + SHINE,
      }],
      ['hair-bun', 'Messy Bun', 4, {
        back: (c) => C(100, 32, 17, c.hair) + L('M92 24 Q100 18 108 26', shade(c.hairBase, -0.3), 2),
        front: (c) => hp(c, 'M50 98 C44 58 68 40 100 40 C132 40 156 58 150 98 C144 80 128 66 100 64 C72 66 56 80 50 98 Z') +
          E(100, 42, 12, 4.5, '#ff8fc4', 2) + L('M56 86 C52 96 55 106 51 114', c.hair, 3.5) + L('M144 86 C148 96 145 106 149 114', c.hair, 3.5) + SHINE,
      }],
      ['hair-spiky', 'Anime Spiky', 5, {
        front: (c) => hp(c, 'M48 100 L42 70 L56 76 L52 48 L70 58 L76 34 L90 50 L100 28 L110 50 L124 34 L130 58 L148 48 L144 76 L158 70 L152 100 C146 88 138 80 132 76 L122 80 L114 68 L104 80 L96 68 L86 80 L78 68 L68 78 C60 84 52 92 48 100 Z') + SHINE,
      }],
      ['hair-twintails', 'Twin Tails', 5, {
        back: (c) => both(hp(c, 'M54 70 C30 70 22 104 28 136 C32 156 40 166 48 174 C46 148 50 120 60 96 Z')) +
          hp(c, 'M46 92 C40 52 68 36 100 36 C132 36 160 52 154 92 Z'),
        front: (c) => hp(c, 'M50 104 C44 60 68 38 100 38 C132 38 156 60 150 104 C146 88 138 76 124 70 C116 76 106 78 100 72 C94 78 84 76 76 70 C62 76 54 88 50 104 Z') +
          both(C(50, 74, 5, '#ff4f8b', 2)) + SHINE,
      }],
      ['hair-wolf', 'Wolf Cut', 8, {
        back: (c) => hp(c, 'M44 92 C40 50 68 34 100 34 C132 34 160 50 156 92 L162 118 L152 114 L158 140 L144 132 L146 150 L132 140 L68 140 L54 150 L56 132 L42 140 L48 114 L38 118 Z'),
        front: (c) => hp(c, 'M50 104 C44 60 68 38 100 38 C132 38 156 60 150 104 L144 92 L139 96 L134 78 L126 84 L120 72 L112 80 L104 70 L96 80 L88 72 L80 84 L72 76 L66 94 L60 86 Z') + SHINE,
      }],
    ],

    hairColor: [
      ['hc-black', 'Hitam', 0, { color: '#2a2730' }],
      ['hc-darkbrown', 'Cokelat Gelap', 0, { color: '#4a2f25' }],
      ['hc-brown', 'Cokelat', 0, { color: '#7a4a2e' }],
      ['hc-blonde', 'Blonde', 3, { color: '#f0c86a' }],
      ['hc-pink', 'Bubblegum Pink', 4, { color: '#ff8fc4' }],
      ['hc-blue', 'Ocean Blue', 4, { color: '#4f8cff' }],
      ['hc-purple', 'Ube Purple', 4, { color: '#9b6bff' }],
      ['hc-silver', 'Silver', 6, { color: '#c9ccd8' }],
      ['hc-ombre', 'Sunset Ombre', 10, { color: '#ff7ab6', grad: ['#ff6fb5', '#ffb347'] }],
    ],

    hijab: [
      ['hijab-none', 'Tanpa Hijab', 0, null],
      ['hijab-white', 'Hijab Putih', 0, hijab('square', '#f6f5fb')],
      ['hijab-navy', 'Hijab Navy', 0, hijab('square', '#26407a')],
      ['hijab-sport', 'Hijab Sport', 3, hijab('sport', '#8d93a3')],
      ['hijab-maroon', 'Hijab Maroon', 3, hijab('square', '#8a2342')],
      ['hijab-pash-pink', 'Pashmina Dusty Pink', 5, hijab('pash', '#dc9fac')],
      ['hijab-pash-sage', 'Pashmina Sage', 5, hijab('pash', '#9dbb98')],
      ['hijab-pash-lilac', 'Pashmina Lilac', 5, hijab('pash', '#b9a3e6')],
      ['hijab-batik', 'Hijab Batik Kawung', 10, hijab('square', '#a8662e', batikHijab)],
    ],

    eyes: [
      ['eyes-round', 'Bulat Ceria', 0, {
        draw: () => both(E(80, 97, 6.5, 8.5, OL, 0) + C(82.2, 93.5, 2.6, '#fff', 0) + C(78, 100.5, 1.3, '#fff', 0)),
      }],
      ['eyes-happy', 'Senyum ^^', 0, { draw: () => both(L('M72 99 Q80 89 88 99', OL, 4)) }],
      ['eyes-wink', 'Wink', 3, {
        draw: () => E(80, 97, 6.5, 8.5, OL, 0) + C(82.2, 93.5, 2.6, '#fff', 0) + C(78, 100.5, 1.3, '#fff', 0) +
          L('M112 99 Q120 89 128 99', OL, 4) + sparkle(136, 86, 5, '#ffd23f'),
      }],
      ['eyes-sleepy', 'Ngantuk', 3, { draw: () => both(P('M72 96 Q80 104 88 96 Z', OL, 2) + L('M71 96 L89 96', OL, 3.5)) }],
      ['eyes-lashes', 'Bulu Mata Lentik', 4, {
        draw: () => both(E(80, 97, 6.5, 8.5, OL, 0) + C(82.2, 93.5, 2.6, '#fff', 0) + C(78, 100.5, 1.3, '#fff', 0) + L('M73.5 91 L68 87 M73 95 L67 94', OL, 2.4)),
      }],
      ['eyes-sparkle', 'Anime Sparkle', 5, {
        draw: () => both(E(80, 97, 8, 10, OL, 0) + E(80, 99, 6, 7.5, '#6c4cff', 0) + E(80, 102, 4.5, 3.6, '#b59cff', 0) + C(80, 98, 2.6, OL, 0) +
          C(83, 93, 3.2, '#fff', 0) + C(77, 102, 1.6, '#fff', 0) + sparkle(84.5, 101.5, 2, '#fff')),
      }],
      ['eyes-dizzy', 'Dizzy Swirl', 5, {
        draw: () => both(L('M80 97 a1.5 1.5 0 1 1 3 0 a3 3 0 1 1 -6 0 a4.5 4.5 0 1 1 9 0 a6 6 0 1 1 -12 0', OL, 2.4)),
      }],
      ['eyes-star', 'Star Eyes', 8, { draw: () => both(star(80, 97, 10, '#ffd23f', 2.5) + C(77, 94, 1.6, '#fff', 0)) }],
      ['eyes-heart', 'Heart Eyes', 8, { draw: () => both(heart(80, 97, 1.15, '#ff4f8b', 2.5) + C(76.5, 93.5, 1.6, '#fff', 0)) }],
    ],

    mouth: [
      ['mouth-smile', 'Senyum', 0, { draw: () => L('M92 114 Q100 122 108 114', OL, 3.5) }],
      ['mouth-grin', 'Nyengir', 0, {
        draw: () => P('M89 112 Q100 112 111 112 Q109 126 100 126 Q91 126 89 112 Z', '#7a2335', 3) +
          '<path d="M94.5 122.5 Q100 118.5 105.5 122.5 Q103 125.5 100 125.5 Q97 125.5 94.5 122.5 Z" fill="#ff7a93"/>' +
          '<path d="M91.5 113.5 L108.5 113.5 L107.5 116.5 L92.5 116.5 Z" fill="#fff"/>',
      }],
      ['mouth-laugh', 'Ngakak', 0, {
        draw: () => P('M86 110 Q100 112 114 110 Q112 131 100 131 Q88 131 86 110 Z', '#7a2335', 3) +
          '<path d="M92 126 Q100 119 108 126 Q105 130 100 130 Q95 130 92 126 Z" fill="#ff7a93"/>' +
          '<path d="M88.5 111.5 L111.5 111.5 L110.5 115 L89.5 115 Z" fill="#fff"/>',
      }],
      ['mouth-cat', 'Kucing :3', 3, { draw: () => L('M90 113 Q95 120 100 114 Q105 120 110 113', OL, 3.2) }],
      ['mouth-tongue', 'Melet :P', 3, {
        draw: () => P('M99 117 L108 115.5 Q109.5 126 103.5 126 Q99 125 99 117 Z', '#ff7a93', 2.4) + L('M103.5 118 L104 122', '#e0526f', 1.6) + L('M91 113 Q100 121 110 113', OL, 3.5),
      }],
      ['mouth-smirk', 'Smirk', 3, { draw: () => L('M92 117 Q102 120 109 111', OL, 3.5) + L('M109 111 L112 110', OL, 2.5) }],
      ['mouth-braces', 'Behel Warna-warni', 4, {
        draw: () => P('M88 112 Q100 113 112 112 Q110 125 100 125 Q90 125 88 112 Z', '#fff', 3) + L('M90 117.5 L110 117.5', '#9aa3b5', 1.8) +
          [92, 97.5, 103, 108].map((x, i) => R(x - 1.6, 116, 3.2, 3.2, 0.6, i % 2 ? '#4fd1ff' : '#ff7ab6', 0)).join(''),
      }],
      ['mouth-fang', 'Taring Imut', 5, {
        draw: () => L('M91 113 Q100 121 109 113', OL, 3.5) + P('M102 117.6 L104.2 122.5 L106.4 116.4 Z', '#fff', 1.8),
      }],
      ['mouth-bubblegum', 'Bubble Gum', 7, {
        draw: () => C(100, 120, 11, '#ff9ccf', 2.5) + '<path d="M93 115 Q96 111 100 111" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".8"/>',
      }],
    ],

    top: [
      ['top-sma', 'Seragam SMA', 0, {
        draw: () => body('#fbfbff') +
          '<path d="M124 174 L146 174 L146 194 Q135 198 124 194 Z" fill="#f0f1f8" stroke="#2b2340" stroke-width="2" stroke-linejoin="round"/>' +
          P('M131 177 L139 177 L139 183 L135 187 L131 183 Z', '#c69a2b', 1.5) + R(56, 176, 24, 7, 2, OL, 0) + L('M60 179.5 L76 179.5', '#fff', 1.6) +
          both(P('M86 150 L100 167 L82 170 L76 158 Z', '#fff', 2.5)) +
          P('M95 159 L105 159 L103.5 167 L96.5 167 Z', '#7d8291', 2) + P('M96.5 167 L103.5 167 L106 196 L100 203 L94 196 Z', '#8a8f9c', 2),
      }],
      ['top-tee', 'Kaos Pink', 0, {
        draw: () => body('#ff7aa2') + L('M84 153 Q100 165 116 153', shade('#ff7aa2', -0.3), 3.5) + star(130, 184, 9, '#ffd23f', 2) + sparkle(64, 178, 5, '#fff'),
      }],
      ['top-olahraga', 'Baju Olahraga', 3, {
        draw: () => body('#2f6fd6') + both(L('M40 180 Q56 162 82 156', '#ffd23f', 5)) + L('M86 153 L100 166 L114 153', '#fff', 4) + C(132, 180, 5.5, '#fff', 2) + star(132, 180, 3.2, '#ffd23f', 0),
      }],
      ['top-pramuka', 'Seragam Pramuka', 4, {
        draw: () => body('#c9a36a') +
          both(P('M56 172 L80 172 L80 192 L56 192 Z', '#c19a5f', 2) + P('M55 172 L81 172 L80 179 L68 182 L56 179 Z', '#b88f55', 2) + L('M40 176 L60 160', '#b88f55', 3)) +
          both(P('M86 150 L100 164 L80 168 L74 156 Z', '#bf9659', 2.5)) +
          P('M80 152 L100 194 L120 152 Q100 160 80 152 Z', '#e23b3b', 2.5) + L('M85 156 L100 188 L115 156', '#fff', 3) + C(100, 164, 4.2, '#d8b26a', 2),
      }],
      ['top-hoodie', 'Hoodie Lilac', 6, {
        back: () => P('M62 156 C56 128 76 118 100 120 C124 118 144 128 138 156 Z', shade('#8e7cff', -0.15)),
        draw: () => body('#8e7cff') + P('M82 153 Q100 170 118 153 Q100 160 82 153 Z', shade('#8e7cff', -0.35), 2.5) +
          L('M93 161 L91 184', '#fff', 2.5) + L('M107 161 L109 184', '#fff', 2.5) + C(91, 186, 2.2, '#fff', 1.5) + C(109, 186, 2.2, '#fff', 1.5) +
          L('M64 208 L70 188 L130 188 L136 208', shade('#8e7cff', -0.35), 2.5),
      }],
      ['top-jersey', 'Jersey Bola', 8, {
        draw: () => body('#e63946') + both(L('M38 186 Q50 166 74 158', '#fff', 3)) + P('M84 152 L100 170 L116 152 Q100 158 84 152 Z', '#fff', 2.5) +
          svgText(132, 188, '10', 17, '#fff', OL, 3),
      }],
      ['top-batik', 'Kemeja Batik Parang', 10, {
        draw: (c) => {
          const f = pattern(c, 'parang', 14, 14, '<rect width="14" height="14" fill="#7a3e1d"/><path d="M0 7 C3.5 1 10.5 13 14 7" fill="none" stroke="#e8b04f" stroke-width="2.2"/><circle cx="7" cy="1.6" r="1.3" fill="#f6dfa4"/>', ' patternTransform="rotate(-45)"');
          return body(f) + L('M100 162 L100 208', '#5e2d14', 2.5) + C(100, 176, 2.2, '#f6dfa4', 1.2) + C(100, 192, 2.2, '#f6dfa4', 1.2) + both(P('M86 150 L100 162 L84 168 L78 156 Z', '#5e2d14', 2.5));
        },
      }],
      ['top-varsity', 'Varsity Jacket', 12, {
        draw: () => body('#22305e') + both(P('M26 208 C28 172 50 154 76 153 L72 208 Z', '#f3e9d2')) +
          L('M80 153 Q100 168 120 153', '#f3e9d2', 7) + L('M80 153 Q100 168 120 153', '#ff4f8b', 2.5) +
          C(100, 178, 2.4, '#f3e9d2', 1.5) + C(100, 192, 2.4, '#f3e9d2', 1.5) + svgText(88, 189, 'E', 20, '#ff4f8b', '#f3e9d2', 4),
      }],
      ['top-kebaya', 'Kebaya Modern', 12, {
        draw: () => {
          let lace = '';
          for (let i = 0; i <= 8; i++) lace += C((86 + (14 * i) / 8).toFixed(1), (152 + (54 * i) / 8).toFixed(1), 2.4, '#fff', 1.2);
          return body('#f6e7c9') + both(P('M26 208 C28 170 52 152 86 152 L100 208 Z', '#e7a0b6') + lace + flower(56, 184, 6, '#fff', '#ffd23f', 1.2)) +
            C(100, 172, 3.2, '#ffd23f', 1.5) + C(100, 184, 3.2, '#ffd23f', 1.5) + C(100, 196, 3.2, '#ffd23f', 1.5) + L('M100 175 L100 181 M100 187 L100 193', '#d4a017', 1.5);
        },
      }],
      ['top-astronaut', 'Baju Astronot', 25, {
        draw: () => body('#eef1f7') + both(L('M40 182 Q58 164 82 158', '#c3cad8', 5)) + L('M80 153 Q100 165 120 153', OL, 10) + L('M80 153 Q100 165 120 153', '#9aa3b5', 6) +
          R(88, 172, 24, 18, 4, '#d9dee8', 2) + C(94, 181, 2.6, '#ff4f6d', 1.2) + C(100, 181, 2.6, '#ffd23f', 1.2) + C(106, 181, 2.6, '#3be8a5', 1.2) +
          R(50, 174, 20, 13, 2, '#fff', 2) + '<rect x="51" y="175" width="18" height="5.5" fill="#e23b3b"/>' + C(148, 182, 8, '#4b2aa8', 2) + star(148, 182, 5, '#ffd23f', 0),
      }],
    ],

    hat: [
      ['hat-none', 'Tanpa Topi', 0, null],
      ['hat-peci', 'Peci Hitam', 0, {
        draw: () => P('M64 60 L68 33 Q100 25 132 33 L136 60 Q100 52 64 60 Z', '#1f1d26') + L('M70 36 Q100 30 130 36', '#4a4658', 2) + L('M74 42 L72 54', '#fff', 2, ' opacity=".2"'),
      }],
      ['hat-cap', 'Cap Kebalik', 3, {
        draw: () => P('M70 36 Q60 18 38 22 Q36 32 52 42 Z', shade('#ff4f8b', -0.2)) + P('M52 72 C50 40 74 28 100 28 C126 28 150 40 148 72 Q100 60 52 72 Z', '#ff4f8b') +
          L('M54 71 Q100 59 146 71', shade('#ff4f8b', -0.3), 4) + P('M89 68 Q100 56 111 68 Z', '#ffd6e8', 2) + C(100, 28, 3, '#ffd23f', 1.5),
      }],
      ['hat-beanie', 'Beanie', 4, {
        draw: () => P('M52 74 C50 38 74 24 100 24 C126 24 150 38 148 74 Z', '#f4b400') + C(100, 20, 9, '#fff8e1', 2.5) +
          P('M50 64 Q100 54 150 64 L150 80 Q100 70 50 80 Z', '#d99a00') + L('M64 64 L64 76 M78 61 L78 73 M92 60 L92 71 M108 60 L108 71 M122 61 L122 73 M136 64 L136 76', '#b07c00', 2),
      }],
      ['hat-clips', 'Y2K Butterfly Clips', 5, {
        draw: () => butterfly(64, 62, -25, 1, '#ff8fc4') + butterfly(84, 46, 10, 0.85, '#7ad7ff') + butterfly(134, 54, 25, 0.95, '#b59cff') + butterfly(148, 78, 40, 0.75, '#ffd23f'),
      }],
      ['hat-bucket', 'Bucket Hat', 6, {
        draw: () => P('M62 54 C62 30 78 22 100 22 C122 22 138 30 138 54 Z', '#bfe8c9') + P('M40 64 C44 52 70 48 100 48 C130 48 156 52 160 64 C150 74 126 70 100 70 C74 70 50 74 40 64 Z', '#a6dcb4') +
          L('M64 50 Q100 44 136 50', shade('#a6dcb4', -0.3), 2) + flower(120, 36, 9, '#fff', '#ffd23f'),
      }],
      ['hat-catears', 'Cat Ears', 6, {
        draw: () => both(P('M58 54 L54 22 L82 38 Z', '#ff8fc4') + '<path d="M61 47 L59 30 L74 39 Z" fill="#ffd1e6"/>') +
          L('M54 70 C56 44 76 34 100 34 C124 34 144 44 146 70', OL, 8) + L('M54 70 C56 44 76 34 100 34 C124 34 144 44 146 70', '#ff8fc4', 4),
      }],
      ['hat-flowers', 'Flower Crown', 8, {
        draw: () => {
          const cols = ['#ff8fc4', '#fff', '#ffd23f', '#b59cff', '#fff', '#ff8fc4', '#7ad7ff'];
          let leaves = '', fl = '';
          for (let i = 0; i < 7; i++) {
            const a = ((205 + (i * 130) / 6) * Math.PI) / 180, x = 100 + 50 * Math.cos(a), y = 88 + 46 * Math.sin(a);
            leaves += E(x.toFixed(1), (y + 5).toFixed(1), 6, 3, '#5fbf6a', 1.4);
            fl += flower(x.toFixed(1), y.toFixed(1), 7.5, cols[i], i % 2 ? '#ff9f43' : '#ffd23f');
          }
          return leaves + fl;
        },
      }],
      ['hat-headphones', 'Headphones', 10, {
        draw: () => L('M46 96 C42 40 72 22 100 22 C128 22 158 40 154 96', OL, 11) + L('M46 96 C42 40 72 22 100 22 C128 22 158 40 154 96', '#7ad7ff', 6) +
          both(R(34, 80, 22, 38, 10, '#7ad7ff', 3) + R(40, 86, 10, 26, 5, '#4fb4e6', 0) + heart(45, 99, 0.55, '#ff4f8b', 1.2)),
      }],
      ['hat-crown', 'Mahkota Juara', 60, {
        draw: (c) => G('rotate(-7 100 40)', P('M66 52 L62 20 L81 34 L100 12 L119 34 L138 20 L134 52 Q100 44 66 52 Z', grad(c, 'gold', ['#fff1a8', '#ffd23f', '#f4a300'], true)) +
          C(62, 19, 3.6, '#ffd23f', 2) + C(100, 11, 3.6, '#ffd23f', 2) + C(138, 19, 3.6, '#ffd23f', 2) +
          C(100, 39, 4.5, '#ff4f6d', 2) + C(81, 43, 3.5, '#4fd1ff', 2) + C(119, 43, 3.5, '#3be8a5', 2) + sparkle(74, 30, 4, '#fff')),
      }],
    ],

    accessory: [
      ['acc-none', 'Polos', 0, null],
      ['acc-glasses', 'Kacamata Bulat', 0, {
        draw: () => both(`<circle cx="80" cy="97" r="13" fill="#fff" fill-opacity=".18"${sw(3)}/>` + L('M67 94 L54 90', OL, 3)) + L('M93 95 Q100 91 107 95', OL, 3),
      }],
      ['acc-freckles', 'Freckles', 3, {
        draw: (c) => both([[64, 106], [70, 103.5], [67, 110], [75, 108]].map((p) => C(p[0], p[1], 1.4, c.skinDark, 0)).join('')),
      }],
      ['acc-bandaid', 'Plester Lucu', 3, {
        draw: () => G('rotate(-25 132 108)', R(121, 104, 22, 8, 4, '#f6c99a', 2) + '<rect x="129" y="104.8" width="6" height="6.4" fill="#e8b382"/>' + C(125, 108, 0.8, '#c98f5e', 0) + C(139, 108, 0.8, '#c98f5e', 0)),
      }],
      ['acc-stickers', 'Face Stickers', 4, {
        draw: () => star(137, 106, 5.5, '#ffd23f', 1.6) + heart(64, 108, 0.5, '#ff4f8b', 1.2) + sparkle(92, 84, 3.5, '#7ad7ff'),
      }],
      ['acc-sunglasses', 'Sunglasses', 6, {
        draw: () => both(P('M64 88 L96 88 L94 104 Q90 110 80 110 Q68 110 66 104 Z', '#1f1d26', 3) + L('M64 90 L52 88', OL, 3) + L('M70 93 L77 93', '#fff', 2, ' opacity=".7"')) + L('M96 90 L104 90', OL, 3),
      }],
      ['acc-heartshades', 'Heart Shades', 9, {
        draw: () => both(heart(80, 97, 1.45, '#ff4f8b', 2.6).replace('/>', ' fill-opacity=".92"/>') + L('M66 92 L54 89', OL, 3) + L('M73 92 L77 90', '#fff', 2)) + L('M93 94 L107 94', OL, 3),
      }],
      ['acc-pixel', 'Pixel Shades', 12, {
        draw: () => R(56, 88, 88, 5, 0, '#111', 0) + both(R(64, 93, 28, 6, 0, '#111', 0) + R(68, 99, 20, 5, 0, '#111', 0) + R(69, 94, 4, 4, 0, '#fff', 0) + R(74, 99, 4, 4, 0, '#fff', 0)),
      }],
    ],

    pet: [
      ['pet-none', 'Tanpa Pet', 0, null],
      ['pet-chick', 'Anak Ayam', 0, {
        draw: () => L('M-2 -12 Q0 -19 3 -12 M2 -12 Q6 -18 8 -11', OL, 2) + E(0, 3, 17, 15, '#ffd84d', 2.5) + eyeDot(-6, 0) + eyeDot(6, 0) +
          P('M-3.5 4 L3.5 4 L0 8.5 Z', '#ff9a3c', 1.5) + L('M-15 6 Q-21 10 -13 13', OL, 2) + cheeks(10, 6) + L('M-5 18 L-5 21 M5 18 L5 21', '#ff9a3c', 2),
      }],
      ['pet-frog', 'Kodok Santai', 5, {
        draw: () => C(-9, -9, 7, '#6fd36f', 2.5) + C(9, -9, 7, '#6fd36f', 2.5) + P('M-18 8 C-18 -6 -10 -10 0 -10 C10 -10 18 -6 18 8 C18 16 10 19 0 19 C-10 19 -18 16 -18 8 Z', '#6fd36f', 2.5) +
          '<path d="M-14 -8 C-8 -6 8 -6 14 -8 L14 0 L-14 0 Z" fill="#6fd36f"/>' + eyeDot(-9, -9, 3) + eyeDot(9, -9, 3) + L('M-7 6 Q0 11 7 6', OL, 2) + cheeks(12, 6) + E(0, 14, 9, 4, '#b9f0a8', 0),
      }],
      ['pet-boba', 'Boba Buddy', 6, {
        draw: () => L('M5 -30 L1 -14', OL, 6) + L('M5 -30 L1 -14', '#ff4f8b', 3) + P('M-14 -12 L14 -12 L11 20 L-11 20 Z', '#e8c9a3', 2.5) +
          [[-6, 15], [0, 16.5], [6, 15], [-3, 11], [4, 11]].map((p) => C(p[0], p[1], 2.6, '#3a2418', 0)).join('') +
          P('M-16 -12 Q0 -24 16 -12 Z', '#ffffff', 2.5).replace('fill="#ffffff"', 'fill="#ffffff" fill-opacity=".75"') + eyeDot(-5, -2, 1.9) + eyeDot(5, -2, 1.9) + L('M-3 2 Q0 5 3 2', OL, 1.8) + cheeks(8, 2),
      }],
      ['pet-cat', 'Kucing Oren', 8, {
        draw: () => both(P('M-15 -5 L-14 -22 L-3 -13 Z', '#ff9f43', 2.5) + '<path d="M-12.5 -8 L-12 -17 L-6 -12.5 Z" fill="#ffc2d4"/>') +
          P('M-17 2 C-17 -10 -9 -14 0 -14 C9 -14 17 -10 17 2 C17 13 9 18 0 18 C-9 18 -17 13 -17 2 Z', '#ff9f43', 2.5) +
          L('M-4 -13 L-3 -8 M0 -14 L0 -8 M4 -13 L3 -8', '#d96f1a', 1.8) + E(-6, 1, 2.4, 3, OL, 0) + E(6, 1, 2.4, 3, OL, 0) + C(-5.3, 0, 0.9, '#fff', 0) + C(6.7, 0, 0.9, '#fff', 0) +
          P('M-1.8 6 L1.8 6 L0 8 Z', '#ff6f91', 1) + L('M-3 9.5 Q0 11.5 0 8.5 Q0 11.5 3 9.5', OL, 1.5) + both(L('M-9 7 L-19 5 M-9 9 L-18 11', OL, 1.2)) + cheeks(10, 6),
      }],
      ['pet-bunny', 'Kelinci', 8, {
        draw: () => both(P('M-8 -8 C-15 -32 -3 -34 -2 -10 Z', '#fff', 2.5) + '<path d="M-6.5 -11 C-10 -26 -5 -28 -4 -12 Z" fill="#ffc2d4"/>') +
          E(0, 4, 16, 14, '#fff', 2.5) + eyeDot(-6, 2) + eyeDot(6, 2) + P('M-1.8 7 L1.8 7 L0 9 Z', '#ff6f91', 1) + L('M0 9 L0 11 M-3 12 Q0 13.5 3 12', OL, 1.5) + cheeks(10, 8),
      }],
      ['pet-dino', 'Dino Mini', 12, {
        draw: () => P('M-16 2 L-21 -7 L-11 -4 Z', '#ff9f43', 2) + P('M-10 -5 L-12 -15 L-3 -9 Z', '#ff9f43', 2) + P('M-2 -12 L0 -22 L6 -13 Z', '#ff9f43', 2) +
          L('M-14 14 Q-24 18 -26 8', OL, 7) + L('M-14 14 Q-24 18 -26 8', '#4fd1a5', 3.5) +
          E(-2, 9, 16, 11, '#4fd1a5', 2.5) + E(5, -4, 13, 11, '#4fd1a5', 2.5) + E(-2, 12, 9, 6, '#b8f5de', 0) + eyeDot(9, -6, 2.6) + L('M6 1 Q10 4 14 1', OL, 1.8) + E(14, -1, 2.4, 1.5, '#ff6f91', 0).replace('/>', ' opacity=".55"/>') + L('M6 12 L10 10', OL, 2),
      }],
      ['pet-axolotl', 'Axolotl', 18, {
        draw: () => both(L('M-15 -3 Q-24 -10 -24 -15 M-16 3 Q-27 2 -28 -2 M-15 9 Q-24 15 -25 19', OL, 5.5) + L('M-15 -3 Q-24 -10 -24 -15 M-16 3 Q-27 2 -28 -2 M-15 9 Q-24 15 -25 19', '#ff6fa5', 3)) +
          E(0, 4, 18, 13, '#ffb3d0', 2.5) + eyeDot(-8, 2, 2.4) + eyeDot(8, 2, 2.4) + L('M-4 8 Q0 11 4 8', OL, 1.8) + cheeks(12, 8),
      }],
      ['pet-capybara', 'Kapibara Chill', 22, {
        draw: () => C(-12, -10, 3.5, '#8a5a36', 2) + C(12, -10, 3.5, '#8a5a36', 2) + R(-18, -11, 36, 30, 13, '#a8754c', 2.5) +
          L('M-10 0 L-4 0 M4 0 L10 0', OL, 2.2) + E(0, 9, 9, 6, '#8a5a36', 2) + C(-3, 8, 1, OL, 0) + C(3, 8, 1, OL, 0) +
          C(0, -15, 6, '#ffa630', 2) + E(3, -21, 3.5, 1.8, '#5fbf6a', 1.2),
      }],
      ['pet-komodo', 'Bayi Komodo', 35, {
        draw: () => L('M-14 12 Q-28 10 -24 -2', OL, 8) + L('M-14 12 Q-28 10 -24 -2', '#8fa86a', 4.5) + L('M16 0 L24 0 L27 -2.5 M24 0 L27 2.5', '#ff4f6d', 1.8) +
          E(-4, 10, 15, 9, '#8fa86a', 2.5) + E(6, -3, 12, 9, '#8fa86a', 2.5) + C(-8, 8, 1.6, '#6c8550', 0) + C(-1, 12, 1.4, '#6c8550', 0) + C(-12, 13, 1.2, '#6c8550', 0) +
          eyeDot(9, -5, 2.8) + L('M10 2 Q14 4 17 1', OL, 1.6) + L('M-12 18 L-14 21 M2 18 L3 21', OL, 2.2) + sparkle(-4, -14, 4, '#ffd23f'),
      }],
    ],

    background: [
      ['bg-sky', 'Langit Cerah', 0, {
        draw: (c) => `<rect width="200" height="200" fill="${grad(c, 'sky', ['#bfe3ff', '#e6d9ff'], true)}"/>` +
          E(42, 44, 20, 9, '#fff', 0).replace('/>', ' opacity=".8"/>') + E(58, 38, 12, 9, '#fff', 0).replace('/>', ' opacity=".8"/>') + E(164, 70, 16, 7, '#fff', 0).replace('/>', ' opacity=".7"/>'),
      }],
      ['bg-mint', 'Mint Dots', 0, {
        draw: (c) => `<rect width="200" height="200" fill="${grad(c, 'mint', ['#c8f7e1', '#fff3c4'], true)}"/>` +
          `<rect width="200" height="200" fill="${pattern(c, 'dots', 20, 20, '<circle cx="5" cy="5" r="2.4" fill="#fff" opacity=".75"/><circle cx="15" cy="15" r="2.4" fill="#fff" opacity=".75"/>')}"/>`,
      }],
      ['bg-classroom', 'Papan Tulis', 3, {
        draw: () => '<rect width="200" height="200" fill="#2f6b4f"/><rect y="178" width="200" height="22" fill="#b07a45"/><rect y="176" width="200" height="4" fill="#8a5a30"/>' +
          `<g opacity=".55">${svgText(18, 40, 'ABC', 18, '#fff', '', 0, 'start')}${svgText(150, 36, 'Hi!', 16, '#fff', '', 0, 'start')}${svgText(16, 168, 'a+b', 13, '#fff', '', 0, 'start')}` +
          `${star(172, 132, 8, 'none', 0).replace('fill="none"', 'fill="none" stroke="#fff" stroke-width="2"')}${L('M150 160 Q160 150 170 160 T190 160', '#fff', 2)}</g>`,
      }],
      ['bg-sunset', 'Retro Sunset', 4, {
        draw: (c) => `<rect width="200" height="200" fill="${grad(c, 'sunset', ['#5b3fd1', '#ff5e9c', '#ffb35c'], true)}"/>` +
          `<circle cx="100" cy="128" r="62" fill="${grad(c, 'sun', ['#ffe46b', '#ff7ab6'], true)}"/>` +
          [118, 134, 150, 166, 182].map((y, i) => `<rect x="30" y="${y}" width="140" height="${2 + i}" fill="#ff5e9c" opacity=".9"/>`).join(''),
      }],
      ['bg-confetti', 'Confetti Party', 5, {
        draw: () => {
          const cols = ['#ff4f8b', '#ffd23f', '#4fd1ff', '#3be8a5', '#9b6bff', '#ff9f43'];
          const bits = [[18, 22, 20], [46, 58, -30], [30, 120, 45], [16, 170, 10], [62, 18, 60], [150, 20, -20], [182, 44, 35], [170, 96, -45], [186, 150, 15], [140, 178, 70], [100, 12, 0], [12, 80, 80], [78, 186, -15], [124, 40, 25]];
          return '<rect width="200" height="200" fill="#fff4d6"/>' +
            bits.map((b, i) => (i % 3 === 2 ? C(b[0], b[1], 3.5, cols[i % 6], 0) : `<rect x="${b[0] - 5}" y="${b[1] - 2}" width="10" height="4" rx="1.5" fill="${cols[i % 6]}" transform="rotate(${b[2]} ${b[0]} ${b[1]})"/>`)).join('');
        },
      }],
      ['bg-checker', 'Y2K Checker', 6, {
        draw: (c) => `<rect width="200" height="200" fill="${pattern(c, 'chk', 40, 40, '<rect width="40" height="40" fill="#fff"/><rect width="20" height="20" fill="#ffc6e2"/><rect x="20" y="20" width="20" height="20" fill="#ffc6e2"/>')}"/>` +
          C(34, 40, 13, '#ffd23f', 2.5) + C(30, 37, 1.6, OL, 0) + C(38, 37, 1.6, OL, 0) + L('M29 43 Q34 48 39 43', OL, 2) + sparkle(168, 36, 9, '#9b6bff') + sparkle(176, 120, 6, '#4fd1ff'),
      }],
      ['bg-batik', 'Batik Kawung', 9, {
        draw: (c) => `<rect width="200" height="200" fill="${pattern(c, 'kawung', 28, 28,
          '<rect width="28" height="28" fill="#f3dfb5"/><g fill="#8b4a1f"><ellipse cx="14" cy="6.5" rx="4.6" ry="6.5"/><ellipse cx="14" cy="21.5" rx="4.6" ry="6.5"/><ellipse cx="6.5" cy="14" rx="6.5" ry="4.6"/><ellipse cx="21.5" cy="14" rx="6.5" ry="4.6"/></g><g fill="#f3dfb5"><ellipse cx="14" cy="6.5" rx="1.6" ry="3"/><ellipse cx="14" cy="21.5" rx="1.6" ry="3"/><ellipse cx="6.5" cy="14" rx="3" ry="1.6"/><ellipse cx="21.5" cy="14" rx="3" ry="1.6"/></g><circle cx="14" cy="14" r="1.6" fill="#c0392b"/>')}"/>`,
      }],
      ['bg-galaxy', 'Galaxy', 10, {
        draw: (c) => `<rect width="200" height="200" fill="${grad(c, 'gal', ['#1b1446', '#4b2aa8', '#b04fd8'], true)}"/>` +
          [[20, 30], [60, 16], [150, 24], [180, 60], [16, 110], [176, 130], [40, 176], [120, 14], [90, 40], [186, 180]].map((p, i) => C(p[0], p[1], i % 3 ? 1.2 : 2, '#fff', 0)).join('') +
          sparkle(168, 92, 6, '#fff') + C(40, 52, 14, '#ff9ccf', 2.5) + E(40, 52, 24, 6, 'none', 0).replace('fill="none"', 'fill="none" stroke="#ffd23f" stroke-width="3" transform="rotate(-20 40 52)"') + L('M120 70 L150 56', '#fff', 2, ' opacity=".7"'),
      }],
      ['bg-beach', 'Pantai Bali', 14, {
        draw: (c) => `<rect width="200" height="200" fill="${grad(c, 'beach', ['#7fd3ff', '#ffe0b3'], true)}"/>` + C(152, 62, 18, '#ffd23f', 0) +
          '<rect y="128" width="200" height="50" fill="#2fb4d9"/>' + L('M10 142 Q20 138 30 142 M60 150 Q70 146 80 150 M130 140 Q140 136 150 140 M160 156 Q170 152 180 156', '#fff', 2) +
          '<path d="M0 168 Q100 150 200 170 L200 200 L0 200 Z" fill="#f6d28b"/>' + L('M28 176 Q22 130 34 92', '#8a5a30', 6) +
          ['M34 92 Q14 84 4 98', 'M34 92 Q24 70 8 68', 'M34 92 Q46 72 64 74', 'M34 92 Q56 88 62 104'].map((d) => L(d, '#3bbf6a', 6)).join(''),
      }],
      ['bg-city', 'Jakarta Malam', 18, {
        draw: (c) => {
          const bld = [[60, 120, 22], [84, 100, 18], [104, 130, 20], [126, 92, 24], [152, 116, 18], [172, 104, 26]];
          let win = '';
          bld.forEach((b) => { for (let y = b[1] + 8; y < 196; y += 12) for (let x = b[0] + 4; x < b[0] + b[2] - 4; x += 7) if ((x * 7 + y) % 3) win += `<rect x="${x}" y="${y}" width="3" height="5" fill="#ffd96b"/>`; });
          return `<rect width="200" height="200" fill="${grad(c, 'night', ['#141a46', '#3c2a7a'], true)}"/>` + C(162, 38, 12, '#fff3b0', 0) + C(168, 34, 10, '#2a2464', 0) +
            [[24, 24], [70, 40], [110, 18], [136, 56], [190, 80]].map((p) => C(p[0], p[1], 1.4, '#fff', 0)).join('') +
            bld.map((b) => `<rect x="${b[0]}" y="${b[1]}" width="${b[2]}" height="${200 - b[1]}" fill="#22234f"/>`).join('') + win +
            '<path d="M20 200 L20 184 L60 184 L60 200 Z" fill="#2e2f66"/><path d="M24 184 L56 184 L52 174 L28 174 Z" fill="#3a3b7a"/><path d="M36 174 L44 174 L42.5 106 L37.5 106 Z" fill="#e8e4f4"/>' +
            '<path d="M33 108 L47 108 L45 102 L35 102 Z" fill="#c9c3e0"/><path d="M40 86 C35 94 36 101 40 101 C44 101 45 94 40 86 Z" fill="#ffd23f"/>';
        },
      }],
    ],

    frame: [
      ['frame-none', 'Tanpa Bingkai', 0, { draw: () => frameRect(2.5, OL) }],
      ['frame-sticker', 'Sticker Putih', 0, { draw: () => frameRect(8, '#fff') + frameRect(2.5, OL) }],
      ['frame-pixel', 'Pixel Border', 5, {
        draw: () => frameRect(8, '#ffd23f', ' stroke-dasharray="12 12"') + frameRect(8, '#4fd1ff', ' stroke-dasharray="12 12" stroke-dashoffset="12"') + frameRect(2.5, OL),
      }],
      ['frame-flower', 'Taman Bunga', 8, {
        draw: () => frameRect(9, '#ffc6e2') + frameRect(2.5, OL) +
          [[22, 22], [178, 22], [22, 178], [178, 178], [100, 9], [100, 191]].map((p, i) => flower(p[0], p[1], 11, i % 2 ? '#fff' : '#ff8fc4', '#ffd23f', 1.6)).join(''),
      }],
      ['frame-rainbow', 'Rainbow', 10, {
        draw: (c) => frameRect(10, grad(c, 'rb', ['#ff4f6d', '#ff9f43', '#ffd23f', '#3be8a5', '#4fd1ff', '#9b6bff'], false)) + frameRect(2.5, OL),
      }],
      ['frame-neon', 'Neon Glow', 12, {
        draw: (c) => {
          c.defs.push(`<filter id="${c.id}-glow" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="2.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`);
          return `<g filter="url(#${c.id}-glow)">${frameRect(5, '#3be8ff', '', 4)}${frameRect(3, '#ff4fd8', '', 13)}</g>` + frameRect(2.5, OL);
        },
      }],
      ['frame-gold', 'Gold Legend', 22, {
        draw: (c) => frameRect(12, grad(c, 'fg', ['#fff1a8', '#f4b400', '#c47f00', '#ffe066'], true)) + frameRect(2.5, OL) + frameRect(1.5, '#fff6c8', ' opacity=".7"', 12) +
          [[20, 20], [180, 20], [20, 180], [180, 180]].map((p) => `<path d="M${p[0]} ${p[1] - 8} L${p[0] + 7} ${p[1]} L${p[0]} ${p[1] + 8} L${p[0] - 7} ${p[1]} Z" fill="#ff4f6d"${sw(2)}/>`).join('') + star(100, 10, 7, '#fff1a8', 2),
      }],
      ['frame-diamond', 'Diamond Ice', 40, {
        draw: (c) => frameRect(12, grad(c, 'fd', ['#e6fbff', '#7ad7ff', '#b59cff', '#e6fbff'], false)) + frameRect(2.5, OL) +
          [[22, 22, 9], [178, 22, 7], [22, 178, 7], [178, 178, 9], [100, 10, 6]].map((p) => sparkle(p[0], p[1], p[2], '#fff')).join('') +
          `<path d="M92 184 L108 184 L114 190 L100 200 L86 190 Z" fill="#bff4ff"${sw(2)}/>` + L('M86 190 L114 190 M96 184 L100 200 L104 184', OL, 1.4),
      }],
    ],
  };

  // Frame border helper: a rounded square stroke of width w, kept inside the 0..200 box.
  function frameRect(w, color, extra, inset) {
    const o = 3 + (inset || 0) + w / 2;
    return `<rect x="${o}" y="${o}" width="${200 - 2 * o}" height="${200 - 2 * o}" rx="${Math.max(8, 42 - (inset || 0) - w / 2)}" fill="none" stroke="${color}" stroke-width="${w}"${extra || ''}/>`;
  }

  /* ---------- build the catalogue ---------- */
  const CATALOG = [];
  SLOTS.forEach((slot, si) => {
    DEF[slot.id].forEach((row, i) => {
      CATALOG.push(Object.assign({ id: row[0], slot: slot.id, name: row[1], price: row[2], sort: (si + 1) * 100 + i }, row[3] ? { art: row[3] } : { art: null }));
    });
  });
  const ITEMS = {};
  CATALOG.forEach((it) => { ITEMS[it.id] = it; });

  const DEFAULT_AVATAR = {
    skin: 'skin-sawo', hair: 'hair-short', hairColor: 'hc-black', hijab: 'hijab-none', eyes: 'eyes-round', mouth: 'mouth-smile',
    top: 'top-sma', hat: 'hat-none', accessory: 'acc-none', pet: 'pet-none', background: 'bg-sky', frame: 'frame-sticker',
  };

  function normalizeAvatar(a) {
    const out = {};
    SLOTS.forEach((s) => {
      const v = a && typeof a === 'object' ? a[s.id] : null;
      out[s.id] = v && ITEMS[v] && ITEMS[v].slot === s.id ? v : DEFAULT_AVATAR[s.id];
    });
    return out;
  }

  function avatarRarity(price) {
    if (!price) return { id: 'basic', label: 'Basic' };
    if (price <= 5) return { id: 'rare', label: 'Rare' };
    if (price <= 14) return { id: 'epic', label: 'Epic' };
    return { id: 'legendary', label: 'Legendary' };
  }

  const escAttr = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

  /* ---------- renderer ----------
     opts: { live: bool (blink/bob animation), label: string, viewBox: 'x y w h', decorative: bool } */
  function renderAvatar(avatar, size, opts) {
    opts = opts || {};
    const a = normalizeAvatar(avatar);
    const id = 'av' + (++uidCounter);
    const c = { id, defs: [] };
    const skin = ITEMS[a.skin].art.color;
    const hc = ITEMS[a.hairColor].art;
    c.skin = skin; c.skinDark = shade(skin, -0.25);
    c.hairBase = hc.color;
    c.hair = hc.grad ? grad(c, 'hc', hc.grad, true) : hc.color;
    c.hijab = a.hijab !== 'hijab-none';
    const art = (slot) => ITEMS[a[slot]].art;
    const layer = (slot, key) => { const x = art(slot); return x && x[key] ? x[key](c) : ''; };

    const out = [];
    out.push(layer('background', 'draw'));
    if (!c.hijab) out.push(layer('hair', 'back'));
    out.push(layer('top', 'back'));
    out.push(P(NECK_D, skin));
    out.push(layer('top', 'draw'));
    if (c.hijab) {
      out.push(layer('hijab', 'back'), P(FACE_D, skin), layer('hijab', 'front'));
    } else {
      out.push(both(C(52, 98, 9, skin) + L('M49 94 Q55 98 49 102', c.skinDark, 2)), P(HEAD_D, skin));
    }
    out.push(both('<ellipse cx="68" cy="112" rx="8" ry="4.5" fill="#ff6f91" opacity=".38"/>'));
    out.push(both(L('M71 82 Q79 77 87 81', shade(hc.color, -0.35), 3.2)));
    out.push(`<g class="av-eyes">${layer('eyes', 'draw')}</g>`);
    out.push(layer('mouth', 'draw'));
    if (!c.hijab) out.push(layer('hair', 'front'));
    out.push(layer('accessory', 'draw'));
    const hat = layer('hat', 'draw');
    if (hat) out.push(c.hijab ? G('translate(100 40) scale(1.1) translate(-100 -44)', hat) : hat);
    const pet = layer('pet', 'draw');
    if (pet) out.push(`<g class="av-pet"><g transform="translate(158 166) scale(1.22)">${pet}</g></g>`);
    const frame = layer('frame', 'draw');

    const vb = opts.viewBox || '0 0 200 200';
    const a11y = opts.decorative ? ' aria-hidden="true"' : ` role="img" aria-label="${escAttr(opts.label || 'Avatar')}"`;
    const sz = size ? ` width="${size}" height="${size}"` : '';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}"${sz} class="avatar-svg${opts.live ? ' av-live' : ''}"${a11y} focusable="false">` +
      `<defs><clipPath id="${id}-clip"><rect x="3" y="3" width="194" height="194" rx="42"/></clipPath>${c.defs.join('')}</defs>` +
      `<g clip-path="url(#${id}-clip)">${out.join('')}</g>${frame}</svg>`;
  }

  root.AVATAR_SLOTS = SLOTS;
  root.AVATAR_CATALOG = CATALOG;
  root.AVATAR_ITEMS = ITEMS;
  root.DEFAULT_AVATAR = DEFAULT_AVATAR;
  root.renderAvatar = renderAvatar;
  root.normalizeAvatar = normalizeAvatar;
  root.avatarRarity = avatarRarity;
})(typeof window !== 'undefined' ? window : globalThis);
