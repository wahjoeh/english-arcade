'use strict';
/* ============================================================
   FX: purely visual layer — phase banners, confetti, sparkles,
       city skylines, scene weather, reporter avatars
   (nothing here changes game logic or scoring)
   ============================================================ */

/* reporter looks the player can pick on the press pass */
const LOOKS = [
  { skin: 1, hair: 'short', hairC: '#1d1a17', top: '#2f5d9b', outfit: 'shirt' },
  { skin: 2, hair: 'hijab', hairC: '#c8102e', top: '#f0e6d2', outfit: 'shirt', fem: true },
  { skin: 3, hair: 'curly', hairC: '#20140c', top: '#e0a526', outfit: 'tshirt' },
  { skin: 0, hair: 'ponytail', hairC: '#6b3a1c', top: '#3d7a5a', outfit: 'shirt', fem: true },
  { skin: 2, hair: 'spiky', hairC: '#111', top: '#22314f', outfit: 'suit', glasses: true },
  { skin: 1, hair: 'long', hairC: '#2a1a12', top: '#8a3fb3', outfit: 'tshirt', fem: true, glasses: true },
  { skin: 4, hair: 'short', hairC: '#0d0b0a', top: '#d9532b', outfit: 'shirt', hat: 'cap' },
  { skin: 2, hair: 'hijab', hairC: '#22314f', top: '#4a90c2', outfit: 'shirt', fem: true, glasses: true },
];
const myLook = () => LOOKS[(Save.data.look || 0) % LOOKS.length];

const FX = {
  /* deterministic random so skylines look the same every time */
  rng(seed) { let r = seed * 9973 + 17; return () => ((r = (r * 9301 + 49297) % 233280) / 233280); },

  /* a city skyline as an SVG string (lit windows twinkle) */
  skyline(seed = 1, { color = '#1b2236', lit = '#ffd66b', width = 800, height = 120, density = 0.33, cls = '' } = {}) {
    const rnd = FX.rng(seed);
    let x = -4, s = `<svg class="skyline ${cls}" viewBox="0 0 ${width} ${height}" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g fill="${color}">`;
    let win = '';
    while (x < width) {
      const w = 22 + rnd() * 38, bh = height * (0.25 + rnd() * 0.68), top = height - bh;
      s += `<rect x="${x.toFixed(1)}" y="${top.toFixed(1)}" width="${w.toFixed(1)}" height="${bh.toFixed(1)}"/>`;
      const roof = rnd();
      if (roof > 0.82) s += `<rect x="${(x + w / 2 - 1).toFixed(1)}" y="${(top - 14).toFixed(1)}" width="2" height="14"/>`;
      else if (roof > 0.68) s += `<path d="M${x.toFixed(1)} ${top.toFixed(1)} L${(x + w / 2).toFixed(1)} ${(top - 10).toFixed(1)} L${(x + w).toFixed(1)} ${top.toFixed(1)}Z"/>`;
      for (let wy = top + 7; wy < height - 6; wy += 10) {
        for (let wx = x + 5; wx < x + w - 6; wx += 8) {
          const r = rnd();
          if (r < density) win += `<rect x="${wx.toFixed(1)}" y="${wy.toFixed(1)}" width="3.5" height="5"${r < density * 0.18 ? ' class="tw"' : ''}/>`;
        }
      }
      x += w + rnd() * 5;
    }
    return s + `</g><g fill="${lit}">${win}</g></svg>`;
  },

  /* decoration layers for a location "scene" card, by sky type */
  sceneDeco(sky, seed = 3) {
    const c = { day: '#5e7d63', night: '#0b1126', storm: '#3a4250', indoor: '#5a4130', dawn: '#6e4a3a', sea: '#26465f' }[sky] || '#33415c';
    const lit = sky === 'day' ? 'rgba(255,255,255,.35)' : '#ffd66b';
    let h = '';
    if (sky === 'day') h += '<i class="sd-sun"></i><i class="sd-cloud c1"></i><i class="sd-cloud c2"></i>';
    if (sky === 'dawn') h += '<i class="sd-sun dawn"></i><i class="sd-cloud c1"></i>';
    if (sky === 'night') h += '<i class="sd-moon"></i><i class="sd-stars"></i>';
    if (sky === 'storm') h += '<i class="sd-cloud dark c1"></i><i class="sd-cloud dark c2"></i><i class="sd-rain"></i><i class="sd-bolt"></i>';
    if (sky === 'sea') h += '<i class="sd-cloud c2"></i><i class="sd-waves"></i>';
    if (sky === 'indoor') h += '<i class="sd-lamp"></i><i class="sd-window"></i>';
    if (sky !== 'sea' && sky !== 'indoor') h += `<div class="sd-city">${FX.skyline(seed, { color: c, lit, height: 80, density: sky === 'day' ? 0.12 : 0.3 })}</div>`;
    return `<div class="sd">${h}</div>`;
  },

  layer() {
    let l = $('#fx');
    if (!l) { l = document.createElement('div'); l.id = 'fx'; document.body.appendChild(l); }
    return l;
  },

  /* big "breaking news"-style title card between phases (does not block clicks) */
  banner(kicker, title, sub = '', color = '#c8102e') {
    const old = $('.fx-banner'); if (old) old.remove();
    const b = document.createElement('div');
    b.className = 'fx-banner';
    b.style.setProperty('--bc', color);
    b.innerHTML = `<div class="fxb-band b1"></div><div class="fxb-band b2"></div>
      <div class="fxb-text"><small>${esc(kicker)}</small><b>${esc(title)}</b>${sub ? `<span>${esc(sub)}</span>` : ''}</div>`;
    FX.layer().appendChild(b);
    Sound.play('sting');
    setTimeout(() => b.remove(), 2300);
  },

  /* falling paper confetti */
  confetti(n = 90) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const cols = ['#c8102e', '#e0a526', '#14213d', '#2e8b57', '#ffffff', '#3a78c2', '#f4eedf'];
    const L = FX.layer();
    for (let i = 0; i < n; i++) {
      const p = document.createElement('i');
      p.className = 'fx-conf' + (Math.random() < 0.18 ? ' np' : '');
      p.style.left = Math.random() * 100 + 'vw';
      p.style.background = p.classList.contains('np') ? '' : cols[rand(cols.length)];
      p.style.setProperty('--dx', (Math.random() * 30 - 15) + 'vw');
      p.style.setProperty('--r', (Math.random() * 1080 - 540) + 'deg');
      p.style.animationDuration = (2.2 + Math.random() * 2) + 's';
      p.style.animationDelay = Math.random() * 0.6 + 's';
      L.appendChild(p);
      setTimeout(() => p.remove(), 5200);
    }
  },

  /* little star burst at a point (used for correct answers) */
  burst(x, y, n = 10, chars = ['✦', '★', '•']) {
    if (x == null || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const L = FX.layer();
    const cols = ['#e0a526', '#f6d365', '#2e8b57', '#c8102e'];
    for (let i = 0; i < n; i++) {
      const p = document.createElement('i');
      p.className = 'fx-spark';
      p.textContent = chars[rand(chars.length)];
      const a = (Math.PI * 2 * i) / n + Math.random() * 0.5, d = 40 + Math.random() * 50;
      p.style.left = x + 'px'; p.style.top = y + 'px'; p.style.color = cols[rand(cols.length)];
      p.style.setProperty('--dx', Math.cos(a) * d + 'px'); p.style.setProperty('--dy', Math.sin(a) * d + 'px');
      L.appendChild(p);
      setTimeout(() => p.remove(), 800);
    }
  },
};

/* remember where the player last tapped, and add sparkles to good / clue sounds */
FX.px = null; FX.py = null;
window.addEventListener('pointerdown', (e) => { FX.px = e.clientX; FX.py = e.clientY; }, true);
(function hookSound() {
  const play = Sound.play.bind(Sound);
  Sound.play = (name) => {
    play(name);
    if (name === 'good') FX.burst(FX.px, FX.py, 10);
    else if (name === 'clue') FX.burst(FX.px, FX.py, 14, ['📌', '✦', '★']);
  };
})();
