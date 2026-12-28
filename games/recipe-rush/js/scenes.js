'use strict';
/* ============================================================
   SCENES: the cook-line stage. Scene.draw(recipe, done) draws the
   kitchen / workbench / screen for the steps finished so far, so
   the dish really gets made as the student answers.
   done[i] = step i is finished (any allowed order).
   ============================================================ */
const Scene = (() => {
  const { P, L, R, C, E, cube, drop, steam, INK, none, leaf } = Art;
  const T = (x, y, text, size = 12, fill = INK, anchor = 'middle', weight = 800) =>
    `<text x="${x}" y="${y}" font-family="Nunito,system-ui,sans-serif" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}" fill="${fill}" stroke="none">${text}</text>`;
  const put = (name, x, y, s) => Art.item(name).replace('<svg ', `<svg x="${x}" y="${y}" width="${s}" height="${s}" overflow="visible" `);
  const G = (body, tf = '', cls = '') => `<g${tf ? ` transform="${tf}"` : ''}${cls ? ` class="${cls}"` : ''}>${body}</g>`;

  /* ---------- backgrounds ---------- */
  const tiles = (c1, c2) => {
    let s = R(0, 0, 320, 190, 0, c1, none);
    for (let x = 0; x <= 320; x += 32) s += L(`M${x} 0 V128`, c2, 2);
    for (let y = 0; y <= 128; y += 32) s += L(`M0 ${y} H320`, c2, 2);
    return s;
  };
  const counter = (top, front) => R(-4, 142, 328, 16, 4, top) + R(-4, 156, 328, 40, 0, front) + L('M80 160 V190 M240 160 V190', '#00000030', 3);
  const BG = {
    cook: () => tiles('#fff3d6', '#f7dfb0') + counter('#e0a96d', '#b97f4b'),
    diy: () => tiles('#dff1fb', '#c3e2f4') + counter('#c98b5a', '#9d6336') + R(14, 128, 292, 16, 4, '#2a9d8f') + L('M30 136 H290', '#ffffff66', 2),
    lab: () => tiles('#e3f8ef', '#c2ead9') + counter('#cfd6e4', '#9aa3b5'),
    aid: () => tiles('#e6f4ff', '#c9e6fb') + counter('#fff', '#cfd6e4'),
    tech: () => R(0, 0, 320, 190, 0, '#efe6ff', none) + [[30, 30], [290, 46], [270, 150], [44, 148]].map(([x, y]) => C(x, y, 16, '#ffffff', none)).join('') + counter('#c9b5ec', '#a88fd6'),
  };
  const burner = (x, on) => R(x - 40, 134, 80, 10, 4, '#3f3a48') + (on
    ? [-24, -8, 8, 24].map((d) => P(`M${x + d} 134 q-7 -8 0 -16 q1 6 6 8 q3 4 -6 8Z`, '#ff9f1c', 'class="flame"')).join('') : '');
  const wokAt = (x, y, inside = '') => L(`M${x - 58} ${y} h-16 M${x + 58} ${y} h16`, '#7a4a2a', 9)
    + E(x, y, 58, 12, '#6c6677') + inside + P(`M${x - 58} ${y} Q${x - 50} ${y + 36} ${x} ${y + 36} Q${x + 50} ${y + 36} ${x + 58} ${y} Q${x} ${y + 24} ${x - 58} ${y}Z`, '#4a4556');
  const board = (x, y, w) => R(x, y, w, 14, 5, '#c98b5a') + L(`M${x + 8} ${y + 7} H${x + w - 8}`, '#9d6336', 2);
  const bowlAt = (x, y, w, color, fill) => (fill ? E(x, y, w - 4, 9, fill) : E(x, y, w - 4, 9, '#fff'))
    + P(`M${x - w} ${y} Q${x - w + 8} ${y + 40} ${x} ${y + 40} Q${x + w - 8} ${y + 40} ${x + w} ${y} Q${x} ${y + 20} ${x - w} ${y}Z`, color);
  const spark = (x, y) => L(`M${x} ${y - 6} V${y + 6} M${x - 6} ${y} H${x + 6}`, '#ffc93c', 3);

  /* ---------- one drawing per order ---------- */
  const S = {
    esteh(d) {
      const liquid = d[2] ? '#d9822b' : '#8fd8f5';
      let glass = P('M186 52 H262 L252 142 Q224 150 196 142Z', '#eefaff');
      if (d[1]) glass += P('M189 76 H259 L252 142 Q224 150 196 142Z', liquid);
      if (d[2] && !d[3]) glass += [200, 228].map((x) => L(`M${x + 9} 92 L${x + 20} 42`, '#9aa3b5', 2) + R(x, 90, 20, 26, 3, '#f6e3bd') + R(x + 16, 34, 13, 10, 2, '#3ddc97')).join('');
      if (d[4]) glass += cube(206, 122, 12, '#fff') + cube(224, 126, 11, '#fff') + L('M236 138 L258 34', '#c7ccd6', 6);
      if (d[5]) glass += cube(198, 80, 26) + cube(226, 90, 24) + cube(206, 106, 20) + L('M214 118 L196 20', '#ff5a5f', 7) + C(262, 56, 17, '#ffe066') + C(262, 56, 11, '#fff7c2') + L('M262 45 V67 M251 56 H273', '#e9b824', 2);
      glass += L('M196 62 L202 130', '#fff', 4);
      return burner(78, d[0]) + put('kettle', 30, 34, 94) + (d[0] ? G(steam(122, 60) + steam(134, 52) + steam(114, 44), '', 'sc-steam') : '') + glass
        + (d[3] ? E(294, 138, 24, 8, '#fff') + R(280, 122, 16, 16, 3, '#c9a66b') + R(294, 126, 15, 14, 3, '#b08968') : '')
        + (!d[4] ? put('sugar', 130, 100, 46) : '');
    },
    pisang(d) {
      const raw = (x, y, a) => G(R(0, 0, 40, 16, 8, '#fff1b8') + L('M10 8 H30', '#e9d27a', 2), `translate(${x} ${y}) rotate(${a})`);
      const coated = (x, y, a) => G(R(0, 0, 42, 19, 9, '#f6dfa4') + C(12, 7, 2, '#e9c46a', none) + C(28, 11, 2, '#e9c46a', none), `translate(${x} ${y}) rotate(${a})`);
      const gold = (x, y, a) => G(R(0, 0, 40, 18, 9, '#f2a93b') + L('M9 7 l6 -2 M22 12 l8 -3', '#b86e14', 2.5), `translate(${x} ${y}) rotate(${a})`);
      let s = burner(232, d[2]);
      let oil = d[2] ? E(232, 108, 50, 8, '#ffd23f') : '';
      if (d[4] && !d[5]) oil += gold(196, 92, -10) + gold(232, 96, 8) + gold(212, 102, 2);
      s += wokAt(232, 108, oil) + board(6, 128, 100);
      if (!d[0]) s += put('ripe bananas', 16, 52, 82);
      else if (!d[3]) s += raw(16, 106, -8) + raw(56, 110, 6) + P('M70 106 q6 -20 24 -18 q-10 8 -12 24Z', '#ffd23f');
      else if (!d[4]) s += coated(14, 104, -8) + coated(56, 108, 6);
      s += bowlAt(140, 102, 34, '#4cc9f0', d[1] ? '#f6dfa4' : '') + (!d[1] ? put('wheat flour', 118, 48, 44) : L('M150 108 L168 62', '#7a4a2a', 6));
      if (d[2] && !d[5]) s += G(steam(206, 82) + steam(234, 74) + steam(260, 82), '', 'sc-steam');
      if (d[5]) s += E(232, 76, 52, 13, '#fff') + gold(196, 54, -10) + gold(236, 56, 9) + gold(214, 62, 1);
      return s;
    },
    nasigoreng(d) {
      const bits = (x, y, n) => Array.from({ length: n }, (_, i) => R(x + (i % 6) * 9 + (i > 5 ? 4 : 0), y + Math.floor(i / 6) * 6, 5, 5, 1, i % 2 ? '#fbf3e4' : '#c95d92', 'stroke-width="1.5"')).join('');
      let s = board(6, 128, 110);
      if (!d[0]) s += put('garlic', 8, 76, 56) + put('shallots', 58, 74, 60);
      else if (!d[2]) s += bits(34, 114, 11) + put('knife', 70, 82, 50);
      else s += put('knife', 30, 86, 50);
      let inside = d[1] ? E(214, 108, 48, 7, '#ffd23f') : '';
      if (d[2] && !d[4]) inside += bits(176, 100, 12);
      if (d[3] && !d[4]) inside += P('M198 108 Q190 90 212 94 Q224 84 240 94 Q260 96 244 110 Q220 120 198 108Z', '#ffe066') + C(222, 100, 8, '#ffb703');
      if (d[4]) inside += P('M164 110 Q170 82 214 82 Q260 82 264 110 Q214 122 164 110Z', d[5] ? '#d98a3d' : '#fff')
        + [[188, 102], [204, 92], [226, 98], [240, 104], [214, 106]].map(([x, y], i) => E(x, y, 4, 2, i % 2 ? '#ffb703' : (d[5] ? '#7a4a2a' : '#e9e2cf'), none)).join('')
        + (!d[5] ? L('M196 80 q14 10 30 4', '#4a2a1c', 5) : E(228, 88, 14, 8, '#fff') + C(228, 87, 4, '#ffb703'));
      s += burner(214, d[1]) + wokAt(214, 108, inside);
      if (!d[3]) s += put('egg', 278, 108, 34);
      if (!d[4]) s += put('cooked rice', 124, 98, 44);
      if (d[1]) s += G(steam(188, 74) + steam(216, 66) + steam(244, 74), '', 'sc-steam');
      return s;
    },
    esbuah(d) {
      const cubes = (list) => list.map(([x, y, c], i) => R(x, y, 17, 17, 4, c, `transform="rotate(${(i % 3) * 16 - 16} ${x + 8} ${y + 8})"`)).join('');
      let s = board(8, 128, 112);
      if (!d[1]) {
        s += put('mixed fruit', 22, 62, 74) + (d[0] ? spark(28, 74) + spark(96, 66) + drop(60, 48, 0.9) + drop(84, 58, 0.7)
          : C(42, 100, 3, '#8a5a2b', none) + C(70, 112, 3, '#8a5a2b', none) + C(78, 92, 2.5, '#8a5a2b', none));
      } else if (!d[2]) s += cubes([[24, 110, '#ff5a5f'], [46, 112, '#ffb703'], [68, 110, '#b7e36b'], [88, 112, '#ff9f1c'], [36, 92, '#ff5a5f'], [62, 93, '#ffb703']]);
      else s += put('knife', 30, 84, 52);
      const top = 84;
      let inside = E(216, top, 76, 14, d[3] ? '#ff8fab' : '#fff');
      if (d[2]) inside += cubes([[156, 72, '#ff5a5f'], [178, 64, '#ffb703'], [200, 70, '#b7e36b'], [222, 62, '#ff9f1c'], [246, 72, '#ff5a5f'], [190, 78, '#ffb703'], [230, 78, '#b7e36b']]);
      if (d[4]) inside += cube(170, 62, 20) + cube(232, 58, 20) + cube(204, 54, 18);
      if (d[5]) inside += L('M160 74 q14 -20 30 -2 q14 18 30 -4 q16 -18 34 2 q8 10 16 4', '#fff', 6);
      s += inside + P('M140 84 Q146 144 216 144 Q286 144 292 84 Q216 112 140 84Z', '#9b5de5') + L('M160 116 q56 26 112 0', '#efe4ff', 4);
      if (!d[3]) s += put('red syrup', 112, 56, 40);
      if (!d[5]) s += put('condensed milk', 282, 100, 40);
      return s;
    },
    phonestand(d) {
      let s = '';
      if (!d[1]) {
        s += P('M52 52 H232 L248 128 H36Z', '#c99a5b') + P('M36 128 H248 V136 H36Z', '#a87b3f');
        if (d[0]) s += P('M80 72 H204 L210 104 H74Z', 'none', 'stroke-dasharray="7 5"') + T(142, 68, '30 cm', 12) + T(226, 92, '10 cm', 12);
        s += put('pencil', 244, 56, 56) + put('ruler', 256, 96, 52);
      } else if (!d[2]) {
        s += P('M62 92 H226 L232 122 H56Z', '#c99a5b') + P('M56 122 H232 V130 H56Z', '#a87b3f') + put('scissors', 236, 70, 62)
          + P('M20 54 h46 l-6 22 h-34Z', '#a87b3f') + P('M250 134 h50 l-8 8 h-34Z', '#a87b3f');
        if (d[4]) s += R(130, 100, 30, 8, 3, '#8f6630');
      } else {
        s += P('M70 132 L144 46 L218 132Z', '#c99a5b') + P('M96 132 L144 74 L192 132Z', '#dff1fb');
        if (d[3]) s += [[82, 126], [92, 120], [204, 126], [196, 120]].map(([x, y]) => C(x, y, 4, '#fff')).join('');
        else s += put('strong glue', 240, 84, 52);
        if (d[4]) s += R(176, 100, 30, 9, 3, '#6b4a22', 'transform="rotate(49 191 104)"');
        if (d[5]) {
          s += G(R(0, 0, 54, 96, 9, '#2b2033') + R(5, 7, 44, 80, 4, '#4cc9f0') + P('M19 36 L39 47 L19 58Z', '#fff'), 'translate(176 30) rotate(30)')
            + put('a timer', 18, 54, 58) + T(47, 128, '15:00', 14) + spark(262, 52) + spark(280, 92);
        }
      }
      return s;
    },
    kangkung(d) {
      const cupX = 14;
      let s = R(cupX, 96, 46, 46, 6, '#eefaff') + (d[0] ? R(cupX + 2, 106, 42, 34, 5, '#8fd8f5', none) : '')
        + [[26, 128], [36, 132], [46, 126], [32, 120]].map(([x, y]) => E(x, y, 3.5, 2.5, '#8a5a2b')).join('') + (d[0] ? T(37, 90, '6 hours', 11) : put('water', 22, 56, 36));
      const bottom = P('M150 96 V134 Q150 142 160 142 H216 Q226 142 226 134 V96', '#eefaff') + (d[4] ? P('M152 112 H224 V134 Q224 140 216 140 H160 Q152 140 152 134Z', '#7fd8f5') : '');
      const topShape = 'M150 90 V62 Q150 52 162 46 L174 40 V30 H202 V40 L214 46 Q226 52 226 62 V90';
      const cap = (x, y) => R(x, y, 28, 11, 3, '#3a86ff') + (d[2] ? E(x + 14, y + 5.5, 4, 3, '#fff') : '');
      if (!d[1]) {
        s += P(`${topShape} V134 Q226 142 216 142 H160 Q150 142 150 134Z`, '#eefaff') + cap(174, 20) + R(152, 92, 72, 20, 0, '#3ddc97') + L('M162 58 q-4 8 -2 18', '#fff', 4);
        if (d[3]) s += L('M188 26 V60', '#e76f51', 6);
      } else if (!d[5]) {
        s += bottom + G(P(`${topShape}Z`, '#eefaff') + cap(174, 20), 'translate(76 34)') + (d[3] ? L('M264 62 V96', '#e76f51', 6) : '');
      } else {
        const inner = (d[6] ? P('M160 66 H216 L198 100 H178Z', '#8a5a2b') : '') + (d[3] ? L('M188 92 V130', '#e76f51', 6) : '');
        s += bottom + P('M152 58 H224 V72 Q224 80 214 86 L202 92 V104 H174 V92 L162 86 Q152 80 152 72Z', '#eefaff') + inner + cap(174, 103);
        if (d[6]) s += leaf(172, 68, -34) + leaf(188, 64, 0, '#2d9d6f') + leaf(204, 68, 34) + leaf(182, 66, -12, '#80d9a4') + leaf(196, 65, 16, '#80d9a4') + spark(240, 30) + spark(132, 40);
      }
      if (!d[2]) s += put('nail', 94, 40, 40);
      if (!d[3]) s += put('flannel strip', 84, 90, 48);
      if (!d[4]) s += put('liquid nutrient', 262, 96, 46);
      if (!d[6]) s += put('cocopeat', 92, 122, 34) ;
      return s;
    },
    ojek(d) {
      const icon = (x, y, c) => R(x, y, 24, 24, 6, c);
      let scr;
      if (!d[0]) scr = icon(120, 40, '#ff5a5f') + icon(150, 40, '#3ddc97') + icon(180, 40, '#ffc93c') + icon(120, 72, '#4cc9f0') + put('JalanYuk app', 146, 68, 34) + T(163, 112, 'JalanYuk', 10);
      else {
        scr = R(108, 20, 110, 24, 0, '#9b5de5', none) + T(163, 37, 'JalanYuk', 13, '#fff');
        if (!d[1]) scr += R(118, 58, 42, 40, 9, '#ffd23f') + T(139, 83, 'Ride', 12) + R(166, 58, 42, 40, 9, '#eefaff') + T(187, 83, 'Food', 12);
        else if (!d[6]) {
          scr += R(108, 44, 110, 108, 0, '#e3f8ef', none) + L('M112 130 Q140 110 150 84 T214 60', '#fff', 10) + L('M118 66 L212 118', '#fff', 7);
          scr += R(116, 50, 94, 20, 7, '#fff') + T(163, 64, d[2] ? 'Pasar Baru' : 'Where to?', 11, d[2] ? INK : '#8d87a0');
          if (d[2]) scr += P('M196 78 q10 0 10 10 q0 8 -10 18 q-10 -10 -10 -18 q0 -10 10 -10Z', '#ff5a5f') + C(196, 88, 3.5, '#fff');
          if (d[3] && !d[5]) scr += R(116, 108, 94, 24, 7, '#fff') + T(163, 124, 'Rp12.000 · cash', 10);
          if (d[4] && !d[5]) scr += put('JalanYuk app', 120, 74, 30) + T(163, 144, 'Driver: 3 min', 11);
          else if (d[3] && !d[5]) scr += R(128, 134, 70, 17, 8, '#3ddc97') + T(163, 146, 'Order', 11);
          if (d[5]) scr += R(120, 100, 86, 30, 5, '#2b2033') + T(163, 120, 'B 4321 JY', 14, '#fff') + C(206, 98, 11, '#1fbf75') + L('M200 98 l4 4 7 -8', '#fff', 3);
        } else scr += T(163, 72, 'Rate your driver', 11) + [0, 1, 2, 3, 4].map((i) => P(`M${120 + i * 21} 86 l3 7 7 1 -5 5 1 7 -6 -4 -6 4 1 -7 -5 -5 7 -1Z`, '#ffc93c')).join('') + T(163, 128, 'Terima kasih!', 11, '#6a2fc0');
      }
      const granny = G(Art.face('@eyang.harti').replace('<svg ', '<svg x="0" y="0" width="74" height="74" '), 'translate(16 68)');
      const bike = d[4] ? G(Art.dish('ojek').replace('<svg ', '<svg x="0" y="0" width="90" height="78" '), 'translate(228 72)', d[5] ? '' : 'sc-ride') : '';
      return granny + R(100, 8, 126, 172, 18, '#2b2033') + R(108, 20, 110, 148, 6, '#fff') + scr + bike;
    },
    filter(d) {
      const bottleWhole = P('M128 142 V74 Q128 62 142 56 L148 50 V34 H176 V50 L182 56 Q196 62 196 74 V142 Q196 148 188 148 H136 Q128 148 128 142Z', '#eefaff') + R(148, 24, 28, 11, 3, '#3a86ff');
      const jar = (x, fill, label) => R(x - 22, 82, 44, 10, 3, '#c7ccd6') + R(x - 28, 90, 56, 52, 10, '#eefaff') + R(x - 26, 108, 52, 32, 8, fill, none) + T(x, 74, label, 11);
      let s = '';
      if (!d[0]) s += bottleWhole + put('scissors', 214, 80, 58) + put('muddy water', 26, 86, 56);
      else if (!d[1]) s += P('M128 142 V108 H196 V142 Q196 148 188 148 H136 Q128 148 128 142Z', '#eefaff')
        + P('M196 84 V74 Q196 62 182 56 L176 50 V34 H148 V50 L142 56 Q128 62 128 74 V84Z', '#eefaff', 'transform="translate(92 34)"') + put('muddy water', 26, 86, 56) + put('cotton wool', 236, 30, 46);
      else {
        s += P('M122 24 H204 L192 62 Q176 72 174 90 H152 Q150 72 134 62Z', '#eefaff');
        if (d[2]) s += E(163, 90, 12, 8, '#fff');
        if (d[3]) s += P('M138 62 H188 L177 78 Q171 84 163 84 Q153 84 149 78Z', '#3b3543') + P('M132 52 H194 L188 62 H138Z', '#f4d58d');
        if (d[4]) s += P('M128 40 H198 L194 52 H132Z', '#bcc3d1') + [142, 158, 174, 188].map((x) => E(x, 46, 7, 5, '#d3d8e2')).join('');
        s += P('M134 98 H192 V142 Q192 148 182 148 H144 Q134 148 134 142Z', '#eefaff');
        if (d[5]) s += R(136, 24, 54, 12, 3, '#a9744f', 'opacity=".9"') + P('M136 118 H190 V141 Q190 146 182 146 H144 Q136 146 136 141Z', '#8fd8f5') + G(drop(163, 98, 0.8, '#8fd8f5'), '', 'sc-drip');
        else s += put('muddy water', 26, 86, 56);
        if (!d[2]) s += put('cotton wool', 232, 36, 46);
        if (!d[3]) s += put('activated charcoal', 224, 88, 40) + put('fine sand', 268, 96, 40);
        else if (!d[4]) s += put('small gravel', 232, 92, 48);
        if (d[6]) s += jar(48, '#a9744f', 'before') + jar(278, '#8fd8f5', 'after') + spark(306, 96);
      }
      return s;
    },
    burn(d) {
      const hand = P('M300 150 Q262 140 236 142 L170 144 Q140 148 132 140 Q128 130 146 128 L196 120 L150 116 Q130 114 134 104 Q138 96 158 100 L214 100 Q246 96 270 108 L320 120 V150Z', '#e8b98f')
        + L('M196 120 H216 M214 134 H232', '#c98f62', 3);
      const redSpot = C(146, 108, 7, '#ff7a70', none) + C(146, 108, 3, '#e63946', none);
      let s = '';
      if (!d[0]) s += burner(86, true) + wokAt(86, 108, E(86, 108, 44, 6, '#ff9f1c')) + hand + redSpot + G(L('M150 80 l-8 -12 M166 82 v-14 M180 86 l10 -10', '#ff5a5f', 4), '', 'sc-ouch');
      else {
        s += R(34, 10, 22, 58, 5, '#c7ccd6') + P('M56 24 H130 Q160 24 160 50 V56 H136 V50 Q136 44 126 44 H56Z', '#dfe3ea') + R(78, 10, 40, 12, 4, '#4cc9f0');
        s += hand + (d[1] ? '' : redSpot);
        if (d[1]) s += G(P('M141 57 H156 L164 128 H134Z', '#7fd8f5', 'opacity=".85"') + L('M147 62 L144 118', '#fff', 3), '', 'sc-water') + redSpot + drop(182, 74, 0.9) + drop(116, 86, 0.8) + drop(196, 96, 0.7) + T(60, 92, '10–20 min', 14, '#0b6a94');
        if (d[2]) s += `<circle cx="42" cy="124" r="11" fill="none" stroke="${INK}" stroke-width="8"/><circle cx="42" cy="124" r="11" fill="none" stroke="#ffd23f" stroke-width="4"/>`;
        else s += L('M186 99 V121', INK, 9) + L('M186 99 V121', '#ffd23f', 5);
        if (d[3]) s += [['toothpaste', 190], ['butter', 232], ['ice cubes', 274]].map(([n, x]) => put(n, x, 12, 40) + L(`M${x + 4} 14 L${x + 36} 50 M${x + 36} 14 L${x + 4} 50`, '#e63946', 5)).join('');
        if (d[4]) s += P('M130 96 Q146 86 172 94 L174 122 Q150 128 130 118Z', '#d8f4ff', 'opacity=".75"') + L('M136 100 q14 -6 28 -1', '#fff', 3);
        if (d[5]) s += R(236, 62, 60, 46, 10, '#fff') + P('M260 70 H272 V80 H282 V92 H272 V102 H260 V92 H250 V80 H260Z', '#ff5a5f');
      }
      return s;
    },
    password(d) {
      const pw = d[3] ? 'McMsombed#27' : d[2] ? 'McMsombed' : d[1] ? 'mcmsombed' : '';
      let s = R(46, 16, 228, 128, 12, '#2b2033') + R(56, 26, 208, 108, 5, '#fff') + P('M22 144 H298 L308 156 H12Z', '#c7ccd6');
      if (d[0]) s += R(68, 34, 184, 34, 10, '#f1e9ff') + T(160, 49, '“My cat Mochi sleeps on', 11) + T(160, 62, 'my bed every day!”', 11);
      else s += T(160, 55, 'New password', 14);
      s += R(72, 76, 176, 26, 7, '#fffdf7') + T(160, 95, pw || '| _ _ _ _', 17, pw ? '#2b2033' : '#8d87a0');
      const strength = [d[1], d[2], d[3], d[4]].filter(Boolean).length;
      s += [0, 1, 2, 3].map((i) => R(72 + i * 45, 110, 40, 9, 4, i < strength ? (strength >= 4 ? '#1fbf75' : '#ffc93c') : '#e9e5f0')).join('');
      if (d[4]) s += T(160, 131, '12 characters ✓', 10, '#0d7a46');
      if (d[5]) s += G(Art.dish('password').replace('<svg ', '<svg x="0" y="0" width="86" height="74" '), 'translate(232 98)', 'sc-pop');
      return s;
    },
  };

  /* ---------- the tool that swings in when a verb is picked ---------- */
  const finger = () => `<svg x="0" y="0" width="64" height="64" viewBox="0 0 64 64">${L('M18 8 q10 -8 20 0', '#ff5a5f', 3)}${P('M24 18 Q24 10 30 10 Q36 10 36 18 V34 L46 36 Q54 38 52 46 L48 58 H28 L16 44 Q14 36 22 38 L24 40Z', '#e8b98f')}</svg>`;
  const lens = () => `<svg x="0" y="0" width="64" height="64" viewBox="0 0 64 64">${L('M40 40 L56 56', '#7a4a2a', 9)}${C(27, 27, 19, '#d8f4ff')}${L('M18 24 q3 -8 11 -8', '#fff', 4)}</svg>`;
  const TOOL = {
    boil: ['kettle', 'shake'], pour: ['cold water', 'tilt'], put: ['long spoon', 'drop'], remove: ['slotted spoon', 'lift'], add: ['long spoon', 'drop'], fill: ['ice cubes', 'drop'],
    peel: ['knife', 'chop'], mix: ['long spoon', 'stir'], heat: ['frying pan', 'shake'], dip: ['slotted spoon', 'drop'], fry: ['spatula', 'stir'], drain: ['slotted spoon', 'lift'],
    chop: ['knife', 'chop'], crack: ['egg', 'drop'], stir: ['spatula', 'stir'], wash: ['water', 'drop'], cut: ['scissors', 'chop'], drizzle: ['condensed milk', 'tilt'],
    draw: ['pencil', 'stir'], fold: ['thick cardboard', 'tilt'], glue: ['strong glue', 'tilt'], make: ['nail', 'chop'], leave: ['a timer', 'shake'], soak: ['water', 'drop'],
    push: ['flannel strip', 'drop'], turn: ['plastic bottle', 'spin'], open: [finger, 'tap'], tap: [finger, 'tap'], type: [finger, 'tap'], press: [finger, 'tap'],
    check: [lens, 'stir'], match: [lens, 'stir'], compare: [lens, 'stir'], rate: [finger, 'tap'], think: ['a sentence you can remember', 'shake'], take: ['pencil', 'stir'],
    share: ['a password manager', 'shake'], move: [finger, 'lift'], hold: ['cool running water', 'drop'], cover: ['cling film', 'drop'], see: ['a timer', 'shake'],
  };
  /* where the tool appears, per order */
  const SPOT = { esteh: [196, 6], pisang: [200, 20], nasigoreng: [182, 22], esbuah: [184, 2], phonestand: [112, 14], kangkung: [160, 0], ojek: [150, 96], filter: [134, 0], burn: [116, 30], password: [220, 60] };

  function toolSvg(r, verb) {
    const t = TOOL[String(verb).toLowerCase()];
    if (!t) return '';
    let name = t[0];
    if (verb.toLowerCase() === 'cut' && r.kind === 'cook') name = 'knife';
    const [x, y] = SPOT[r.id] || [130, 20];
    const art = typeof name === 'function' ? name() : put(name, 0, 0, 64);
    return `<g class="sc-tool" transform="translate(${x} ${y})"><g class="mo mo-${t[1]}">${art}</g></g>`;
  }

  function draw(r, done, { plated = false } = {}) {
    const bg = BG[r.kind] || BG.cook;
    const body = S[r.id] ? S[r.id](done) : '';
    const end = plated ? `<g class="sc-pop">${C(160, 92, 66, '#fff', 'opacity=".94"')}${Art.dish(r.id).replace('<svg ', '<svg x="100" y="40" width="120" height="104" ')}${spark(92, 48)}${spark(232, 62)}${spark(222, 140)}</g>` : '';
    return `<svg class="scene" viewBox="0 0 320 190" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${plated ? 'The finished result' : 'Your work so far'}: ${r.title}"><g stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">${bg()}${body}${end}<g class="sc-fx"></g></g></svg>`;
  }
  /* put the verb's tool into an existing scene element */
  function act(box, r, verb) {
    const fx = box.querySelector('.sc-fx');
    if (fx) fx.innerHTML = toolSvg(r, verb);
  }
  return { draw, act, has: (id) => !!S[id], tools: () => Object.keys(TOOL) };
})();
