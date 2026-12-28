'use strict';
/* ============================================================
   ART: original inline SVG artwork (no image files)
   icons · company logos · workplace scenes · title illustration
   ============================================================ */
const ICON_PATHS = {
  back: '<path d="M15 5l-7 7 7 7"/>',
  next: '<path d="M9 5l7 7-7 7"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  alert: '<path d="M12 6v8"/><path d="M12 18h.01"/>',
  book: '<path d="M3 5.5c2.5-1 6-1 9 1 3-2 6.5-2 9-1V19c-2.5-1-6-1-9 1-3-2-6.5-2-9-1z"/><path d="M12 6.5V20"/>',
  sound: '<path d="M4 9h3l5-4v14l-5-4H4z"/><path d="M15.5 9a4 4 0 010 6M18 6.5a7.5 7.5 0 010 11"/>',
  mute: '<path d="M4 9h3l5-4v14l-5-4H4z"/><path d="M16 9l5 6M21 9l-5 6"/>',
  star: '<path d="M12 3.2l2.7 5.6 6.1.8-4.5 4.2 1.2 6-5.5-3-5.5 3 1.2-6-4.5-4.2 6.1-.8z"/>',
  lock: '<rect x="5" y="11" width="14" height="9.5" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>',
  unlock: '<rect x="5" y="11" width="14" height="9.5" rx="2"/><path d="M8 11V8a4 4 0 017.6-1.7"/>',
  bolt: '<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 20.5c1-4.5 4-6 8-6s7 1.5 8 6"/>',
  cap: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c2 2.5 10 2.5 12 0v-5M22 9v6"/>',
  briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 012-2h2a2 2 0 012 2v2M3 12.5h18"/>',
  tools: '<path d="M14.6 6.2a4 4 0 00-5.2 5.1L4 16.7 7.3 20l5.4-5.4a4 4 0 005.1-5.2L15 12.2l-2.5-.7-.7-2.5z"/>',
  medal: '<circle cx="12" cy="15" r="5.5"/><path d="M8.5 10.7L5 3h5l2 4.5L14 3h5l-3.5 7.7"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
  pin: '<path d="M12 21s7-6.3 7-11.5a7 7 0 00-14 0C5 14.7 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  bag: '<path d="M5 8h14l-1 12.5H6z"/><path d="M9 10V6.5a3 3 0 016 0V10"/>',
  refresh: '<path d="M19.5 10A8 8 0 006 7L4 9"/><path d="M4 4v5h5M4.500 14A8 8 0 0018 17l2-2"/><path d="M20 20v-5h-5"/>',
  gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v3M12 18.200v3M2.800 12h3M18.200 12h3M5.500 5.500l2.100 2.100M16.400 16.400l2.100 2.100M18.500 5.500l-2.100 2.100M7.600 16.400l-2.100 2.100"/><circle cx="12" cy="12" r="6.800"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3M8.500 21h7"/>',
  stop: '<rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor"/>',
  ad: '<rect x="3" y="4.500" width="15" height="15" rx="2"/><path d="M18 9h3v8.500a2 2 0 01-3 1.700M7 8.500h7M7 12h7M7 15.500h4"/>',
  cv: '<path d="M5 3h10l4 4v14H5z"/><path d="M15 3v4h4"/><circle cx="9.500" cy="10.500" r="2"/><path d="M7 16c.400-2 1.400-2.600 2.500-2.600s2.100.600 2.500 2.600M14 11h2.500M14 15h2.500"/>',
  letter: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.500 7l8.500 6.500L20.500 7"/>',
  phone: '<path d="M5.500 3.500h3.500l2 5-2.500 1.700a12 12 0 005.300 5.300L15.500 13l5 2v3.500a2 2 0 01-2.200 2C9.800 19.800 4.200 14.200 3.500 5.700a2 2 0 012-2.200z"/>',
  chat: '<path d="M3 4.500h12V13H8l-5 4z"/><path d="M15 9h6v11l-4-3h-7v-4"/>',
  trophy: '<path d="M7.500 4h9v5.500a4.500 4.500 0 01-9 0z"/><path d="M7.500 6H4c0 3 1.500 4.700 4 4.700M16.500 6H20c0 3-1.500 4.700-4 4.700M12 14v3.500M8 21h8M9.500 21v-3.500h5V21"/>',
  send: '<path d="M21 3L3 10.500l7 3 3.500 7z"/><path d="M10 13.500L21 3"/>',
  bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 00-3.600 10.800c.700.600 1.100 1.400 1.100 2.200h5c0-.800.400-1.600 1.100-2.200A6 6 0 0012 3z"/>',
  flame: '<path d="M12 2.500c.700 4.500 6.500 6 6.500 12a6.500 6.500 0 01-13 0c0-3 1.500-5 3-6 0 2 1 3.200 2.200 3.200C12.500 9 9.800 6 12 2.500z"/>',
  expand: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  shrink: '<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.500 9.500a2.500 2.500 0 114 2c-1 .700-1.500 1.200-1.500 2.500M12 17h.010"/>',
  pencil: '<path d="M4 20l1-4.500L16 4.500 19.500 8l-11 11z"/><path d="M13.500 7l3.500 3.500"/>',
  scissors: '<circle cx="6" cy="7" r="3"/><circle cx="6" cy="17" r="3"/><path d="M8.500 8.800L20 18M8.500 15.200L20 6"/>',
  ear: '<path d="M7 10a5.500 5.500 0 0111 0c0 3.200-3.200 4-3.200 7a3.300 3.300 0 01-6.300 1.300"/><path d="M10 10.500a2.500 2.500 0 015-.300c0 1.800-2.500 1.800-2.500 3.600"/>',
  crown: '<path d="M3 7.500l4.800 4.300L12 4.500l4.200 7.300L21 7.500l-2 12H5z"/>',
  sparkle: '<path d="M12 2.500l2.300 7.200 7.200 2.300-7.200 2.300-2.300 7.200-2.300-7.200L2.500 12l7.200-2.300z"/>',
  search: '<circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500L21 21"/>',
  idcard: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10.500" r="2.300"/><path d="M5.500 16c1-2.300 6-2.300 7 0M15 10h3.500M15 14h3.500"/>',
  chart: '<path d="M4 3.500V20h16.500"/><path d="M7 15l4-4.500 3 3 5.500-6.500M15.500 6.500h4v4"/>',
  clipboard: '<rect x="5" y="5" width="14" height="16" rx="2"/><path d="M9 5V3h6v2M8.500 11h7M8.500 15.500h7"/>',
  folder: '<path d="M3 5.500h6.500l2 3H21v11H3z"/>',
  building: '<path d="M4 21V3.500h10V21M14 9h6v12M2.500 21h19M7 7.500h4M7 11.500h4M7 15.500h4M16.500 13h1M16.500 16.500h1"/>',
  clip: '<path d="M20 11.500L11.700 20a5 5 0 01-7-7L13 4.500a3.400 3.400 0 014.800 4.800l-8.300 8.500a1.800 1.800 0 01-2.600-2.600L14.300 7.500"/>',
  flag: '<path d="M5 21V4M5 4.500h12l-2.500 4 2.500 4H5"/>',
  clinic: '<rect x="3" y="7" width="18" height="13.500" rx="3"/><path d="M8.500 7V4.500h7V7M12 10.500v7M8.500 14h7"/>',
  wave: '<path d="M4 10v4M8 6v12M12 3v18M16 7v10M20 10v4"/>',
};
/* line icon that follows the text colour; decorative unless a label is given */
function icon(name, cls = '') {
  return `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICON_PATHS[name] || ICON_PATHS.sparkle}</svg>`;
}

/* ---------- company logos (64×64) ---------- */
const LOGOS = {
  coffee: '<path d="M16 28h26v10a13 13 0 01-26 0z" fill="#fff"/><path d="M42 31h4a6 6 0 010 12h-5" fill="none" stroke="#fff" stroke-width="4"/><path d="M23 21c-3-4 3-5 0-10M31 21c-3-4 3-5 0-10M39 21c-3-4 3-5 0-10" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><path d="M13 55h34" stroke="#fff" stroke-width="3" stroke-linecap="round"/>',
  books: '<rect x="13" y="16" width="10" height="36" rx="2" fill="#fff"/><rect x="26" y="11" width="10" height="41" rx="2" fill="#ffe08a"/><path d="M39 18l9-2.500 8 34-9 2.500z" fill="#fff"/><path d="M13 24h10M13 44h10M26 20h10M26 43h10" stroke="#000" stroke-opacity=".22" stroke-width="2.4"/>',
  bell: '<path d="M11 45a21 21 0 0142 0z" fill="#fff"/><rect x="8" y="45" width="48" height="6" rx="3" fill="#fff"/><path d="M32 24v-6" stroke="#fff" stroke-width="4"/><circle cx="32" cy="16" r="4.500" fill="#ffe08a"/><path d="M19 42a14 14 0 018-11" fill="none" stroke="#000" stroke-opacity=".18" stroke-width="3" stroke-linecap="round"/>',
  palette: '<path d="M32 10C18 10 9 20 9 32s10 22 22 22c6 0 7-4 5-7-2-4 1-8 6-8h5c5 0 8-3 8-9 0-11-10-20-23-20z" fill="#fff"/><circle cx="21" cy="28" r="4.500" fill="#ef476f"/><circle cx="31" cy="20" r="4.500" fill="#ffb703"/><circle cx="43" cy="24" r="4.500" fill="#21b573"/><circle cx="22" cy="41" r="4.500" fill="#2f6fed"/>',
  compass: '<circle cx="32" cy="32" r="22" fill="none" stroke="#fff" stroke-width="4"/><path d="M42 22L36 36 22 42l6-14z" fill="#fff"/><path d="M42 22L36 36l-8-8z" fill="#ffd166"/><circle cx="32" cy="32" r="2.600" fill="#1f3c88"/><path d="M32 5v6M32 53v6M5 32h6M53 32h6" stroke="#fff" stroke-width="3" stroke-linecap="round"/>',
  laptop: '<rect x="14" y="16" width="36" height="25" rx="3" fill="#fff"/><path d="M8 45h48l-4 5H12z" fill="#fff"/><path d="M27 23l-6 6 6 6M37 23l6 6-6 6" fill="none" stroke="#2554c7" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',
};
function logo(job, cls = '') {
  return `<svg class="logo ${cls}" viewBox="0 0 64 64" aria-hidden="true" focusable="false"><rect width="64" height="64" rx="15" fill="${job.color}"/><path d="M0 40L40 0h9a15 15 0 0115 15v2L17 64h-2A15 15 0 010 49z" fill="#fff" opacity=".08"/>${LOGOS[job.logo] || LOGOS.coffee}</svg>`;
}

/* ---------- workplace scenes (400×260) ----------
   room.decor lists props by name; every prop knows its own place:
   left wall (x 14–124), right wall (x 276–386) or the ceiling.   */
const PROPS = {
  'menu-board': () => '<g><rect x="22" y="40" width="96" height="92" rx="6" fill="#2d2a26" stroke="#a9784f" stroke-width="6"/><g stroke="#f3ead8" stroke-width="3" stroke-linecap="round"><path d="M38 58h44M38 76h62M38 90h50M38 104h58"/></g><path d="M92 50h16v9a8 8 0 01-16 0z" fill="#f3ead8"/><path d="M36 118h68" stroke="#ffd166" stroke-width="3" stroke-dasharray="6 6"/></g>',
  'coffee-machine': () => '<g><rect x="270" y="150" width="120" height="14" rx="3" fill="#a9784f"/><rect x="276" y="164" width="108" height="44" fill="#8a5f3d"/><rect x="290" y="94" width="66" height="56" rx="9" fill="#c94f4f"/><rect x="298" y="102" width="50" height="14" rx="4" fill="#f4e3d0"/><circle cx="308" cy="126" r="4" fill="#fff"/><circle cx="322" cy="126" r="4" fill="#fff"/><rect x="314" y="132" width="20" height="6" fill="#4a3a33"/><path d="M318 140h14v10h-14z" fill="#fff"/><path d="M321 136c-3-6 3-6 0-12" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/><rect x="362" y="130" width="18" height="20" rx="3" fill="#f4e3d0"/><rect x="360" y="126" width="22" height="6" rx="2" fill="#7a4e2d"/></g>',
  bookshelf: () => {
    const cols = ['#c9584c', '#e0a33e', '#4e8c6a', '#4b6fa8', '#7b5aa6', '#d9d2c3'];
    let s = '<g><rect x="14" y="34" width="112" height="174" rx="4" fill="#8a5f3d"/>';
    [42, 84, 126, 168].forEach((y, r) => {
      s += `<rect x="20" y="${y}" width="100" height="36" fill="#5d3f28"/>`;
      let x = 23, k = r * 2;
      while (x < 108) { const w = 7 + ((k * 5) % 6), h = 24 + ((k * 7) % 11); s += `<rect x="${x}" y="${y + 36 - h}" width="${w}" height="${h}" rx="1" fill="${cols[k % cols.length]}"/>`; x += w + 2; k++; }
    });
    return s + '</g>';
  },
  clock: () => '<g><circle cx="332" cy="62" r="28" fill="#fff" stroke="#3b3b44" stroke-width="5"/><path d="M332 46v16l12 7" stroke="#3b3b44" stroke-width="4" fill="none" stroke-linecap="round"/><g fill="#3b3b44"><circle cx="332" cy="40" r="2"/><circle cx="354" cy="62" r="2"/><circle cx="332" cy="84" r="2"/><circle cx="310" cy="62" r="2"/></g></g>',
  globe: () => '<g><rect x="286" y="164" width="98" height="10" rx="3" fill="#8a5f3d"/><rect x="294" y="174" width="8" height="38" fill="#6e4a30"/><rect x="368" y="174" width="8" height="38" fill="#6e4a30"/><circle cx="330" cy="130" r="24" fill="#5ea7d8"/><path d="M314 120c8-8 16-2 14 4s-12 4-10 12c-6-2-8-8-4-16zM340 134c8-2 12 4 6 12-6 2-10-6-6-12z" fill="#62b36f"/><path d="M308 118a26 26 0 0038 38" fill="none" stroke="#b08a45" stroke-width="4"/><path d="M330 156v8M316 164h28" stroke="#b08a45" stroke-width="4" stroke-linecap="round"/></g>',
  chandelier: () => '<g><path d="M200 0v18" stroke="#b39044" stroke-width="3"/><path d="M160 24q40 26 80 0" fill="none" stroke="#b39044" stroke-width="4"/><g fill="#ffe9a6"><circle cx="160" cy="22" r="7"/><circle cx="180" cy="34" r="7"/><circle cx="200" cy="38" r="8"/><circle cx="220" cy="34" r="7"/><circle cx="240" cy="22" r="7"/></g><g fill="#fff" opacity=".35"><circle cx="200" cy="38" r="17"/><circle cx="160" cy="22" r="13"/><circle cx="240" cy="22" r="13"/></g></g>',
  'key-rack': () => {
    let s = '<g><rect x="278" y="42" width="108" height="94" rx="6" fill="#6e4a30"/>';
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
      const x = 294 + c * 25, y = 56 + r * 27;
      s += `<circle cx="${x}" cy="${y}" r="2.500" fill="#e6c56a"/>`;
      if ((r + c * 2) % 5) s += `<circle cx="${x}" cy="${y + 8}" r="4" fill="none" stroke="#e6c56a" stroke-width="2"/><path d="M${x} ${y + 12}v8m0-3h4" stroke="#e6c56a" stroke-width="2" fill="none"/>`;
    }
    return s + '</g>';
  },
  'hotel-sign': () => '<g><rect x="24" y="48" width="96" height="62" rx="8" fill="#26324a"/><text x="72" y="74" text-anchor="middle" font-size="15" font-weight="800" fill="#e6c56a" font-family="Georgia,serif">GRAND</text><text x="72" y="92" text-anchor="middle" font-size="11" font-weight="700" fill="#fff" font-family="Georgia,serif">CENDANA</text><text x="72" y="104" text-anchor="middle" font-size="9" fill="#e6c56a">★★★★</text><rect x="30" y="170" width="84" height="38" rx="4" fill="#8a5f3d"/><path d="M52 168a20 20 0 0140 0z" fill="#e6c56a"/><circle cx="72" cy="146" r="3.500" fill="#e6c56a"/></g>',
  posters: () => '<g><g transform="rotate(-4 50 80)"><rect x="24" y="42" width="54" height="74" rx="3" fill="#ff6b6b"/><circle cx="51" cy="70" r="17" fill="#ffe066"/><path d="M34 100h34M38 108h26" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g><g transform="rotate(5 100 110)"><rect x="80" y="70" width="48" height="66" rx="3" fill="#1fa39a"/><path d="M88 118l16-34 16 34z" fill="#fff"/><path d="M90 126h28" stroke="#ffe066" stroke-width="4" stroke-linecap="round"/></g></g>',
  monitor: () => '<g><rect x="270" y="162" width="120" height="9" rx="3" fill="#cfc8da"/><rect x="278" y="171" width="7" height="42" fill="#9d93ad"/><rect x="374" y="171" width="7" height="42" fill="#9d93ad"/><rect x="290" y="96" width="82" height="54" rx="5" fill="#23242e"/><rect x="295" y="101" width="72" height="44" fill="#fdf7ff"/><circle cx="312" cy="118" r="10" fill="#ff8fab"/><rect x="328" y="109" width="30" height="7" rx="2" fill="#7b3fd0"/><rect x="328" y="121" width="22" height="5" rx="2" fill="#ffb703"/><path d="M325 150h12l3 12h-18z" fill="#555a66"/></g>',
  map: () => '<g><rect x="16" y="42" width="112" height="84" rx="4" fill="#f4e7c3" stroke="#a9784f" stroke-width="5"/><path d="M28 72q14-20 30-8t26-6q18 2 30 16-6 22-26 18t-30 8q-24 0-30-28z" fill="#8fbf7a"/><path d="M38 100q20-30 40-12t36-22" fill="none" stroke="#c9584c" stroke-width="2.600" stroke-dasharray="5 4"/><circle cx="38" cy="100" r="4" fill="#c9584c"/><path d="M114 66c-6 8-8 12-4 16 4-4 6-8 4-16z" fill="#c9584c"/></g>',
  volcano: () => '<g><rect x="278" y="46" width="108" height="78" rx="4" fill="#bfe1f6" stroke="#fff" stroke-width="6"/><path d="M281 120l36-52 12 8 9-10 45 54z" fill="#5f7d68"/><path d="M317 68l12 8 9-10 9 11-9-2-9 9-7-10z" fill="#e8eef0"/><circle cx="340" cy="56" r="6" fill="#fff" opacity=".85"/><circle cx="350" cy="52" r="8" fill="#fff" opacity=".7"/><rect x="290" y="166" width="88" height="10" rx="3" fill="#8a5f3d"/><rect x="300" y="148" width="30" height="18" rx="3" fill="#3b3b44"/><circle cx="315" cy="157" r="6" fill="#8ecae6"/><rect x="342" y="140" width="22" height="26" rx="4" fill="#c9584c"/></g>',
  'server-rack': () => {
    let s = '<g><rect x="26" y="46" width="84" height="164" rx="6" fill="#222a3d"/>';
    for (let i = 0; i < 7; i++) {
      const y = 56 + i * 21;
      s += `<rect x="34" y="${y}" width="68" height="15" rx="2" fill="#39435c"/><circle class="led" cx="43" cy="${y + 7.500}" r="2.600" fill="${i % 3 ? '#4ade80' : '#fbbf24'}"/><path d="M56 ${y + 5}h38M56 ${y + 10}h28" stroke="#222a3d" stroke-width="2"/>`;
    }
    return s + '</g>';
  },
  whiteboard: () => '<g><rect x="274" y="44" width="114" height="84" rx="4" fill="#fff" stroke="#9aa6bd" stroke-width="5"/><g fill="none" stroke="#2554c7" stroke-width="2.600"><rect x="286" y="58" width="28" height="18" rx="3"/><rect x="346" y="58" width="28" height="18" rx="3"/><rect x="316" y="98" width="30" height="18" rx="3"/><path d="M314 67h32M300 76l22 22M360 76l-20 22"/></g></g>',
  plant: () => '<g><path d="M346 222l6 30h28l6-30z" fill="#c9704a"/><g fill="#3f8f5f"><path d="M366 222q-34-10-32-44 28 6 32 44z"/><path d="M366 222q28-14 30-50-30 8-30 50z"/><path d="M366 222q-10-36 2-58 16 26-2 58z"/></g></g>',
  lamp: () => '<g><path d="M70 0v22" stroke="#3b3b44" stroke-width="3"/><path d="M48 44a22 22 0 0144 0z" fill="#3b3b44"/><path d="M50 46h40l22 60H28z" fill="#fff3b0" opacity=".22"/></g>',
};
function scene(job, { fit = 'xMidYMax', box = '0 0 400 260' } = {}) {
  const r = job.room;
  return `<svg class="scene" viewBox="${box}" preserveAspectRatio="${fit} meet" aria-hidden="true" focusable="false">
    <rect x="-900" y="-900" width="2200" height="1800" fill="${r.wall}"/><rect x="-900" y="-900" width="2200" height="1090" fill="#fff" opacity=".12"/>
    <g><rect x="150" y="42" width="100" height="80" rx="4" fill="#cfe6ff" stroke="#fff" stroke-width="6"/>
    <path d="M153 119v-24h13v-14h16v22h12V72h19v30h10V88h15v16h9v15z" fill="#9dbbe0"/><path d="M200 45v74M153 82h94" stroke="#fff" stroke-width="3"/></g>
    <rect x="-900" y="208" width="2200" height="700" fill="${r.floor}"/><rect x="-900" y="204" width="2200" height="6" fill="#000" opacity=".12"/>
    ${(r.decor || []).map((d) => (PROPS[d] ? PROPS[d]() : '')).join('')}</svg>`;
}

/* ---------- title illustration ---------- */
function heroArt(look) {
  const av = avatar(look, { mood: 'happy' }).replace('<svg ', '<svg x="122" y="30" width="116" height="116" ');
  return `<svg class="hero" viewBox="0 0 360 160" aria-hidden="true" focusable="false">
    <ellipse cx="180" cy="148" rx="150" ry="11" fill="#0b1e52" opacity=".28"/>
    <g class="float f1"><g transform="rotate(-9 60 62)"><rect x="26" y="20" width="68" height="84" rx="6" fill="#fffdf4"/><rect x="34" y="28" width="52" height="7" rx="2" fill="#1f3c88"/><rect x="34" y="42" width="22" height="22" rx="3" fill="#ffb703"/><path d="M62 45h24M62 53h24M62 61h18M34 74h52M34 82h52M34 90h34" stroke="#b9bfd0" stroke-width="4" stroke-linecap="round"/></g></g>
    <g class="float f2"><g transform="rotate(8 300 50)"><rect x="268" y="18" width="66" height="46" rx="6" fill="#fff"/><path d="M270 22l31 24 31-24" fill="none" stroke="#2f6fed" stroke-width="4" stroke-linejoin="round"/><circle cx="328" cy="20" r="9" fill="#ef476f"/><text x="328" y="24" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">1</text></g></g>
    <g class="float f3"><g transform="rotate(-6 290 112)"><rect x="270" y="80" width="36" height="62" rx="8" fill="#141a2e"/><rect x="274" y="88" width="28" height="44" rx="3" fill="#5ea0ff"/><circle cx="288" cy="110" r="10" fill="#21b573"/><path d="M284 107c0 6 3 8 8 8" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/></g><path d="M314 92q9 10 0 22M321 86q14 17 0 35" stroke="#ffd166" stroke-width="3" fill="none" stroke-linecap="round"/></g>
    <circle cx="180" cy="86" r="62" fill="#fff" opacity=".16"/>${av}
    <g><rect x="78" y="106" width="58" height="42" rx="7" fill="#b7793f"/><path d="M96 106v-7a4 4 0 014-4h14a4 4 0 014 4v7" fill="none" stroke="#7d4f27" stroke-width="5"/><rect x="78" y="120" width="58" height="8" fill="#7d4f27"/><rect x="101" y="118" width="12" height="12" rx="2" fill="#ffd166"/></g>
  </svg>`;
}

/* ---------- interviewer impression faces ---------- */
function moodFace(level) {
  const fill = ['#ef476f', '#f4a100', '#7cc37a', '#21b573'][level];
  const mouth = ['M8 17q4-4 8 0', 'M8 15.500h8', 'M8 14.500q4 3 8 0', 'M7.500 13.500q4.500 7 9 0z'][level];
  return `<svg class="face" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="${fill}"/><circle cx="8.500" cy="9" r="1.600" fill="#fff"/><circle cx="15.500" cy="9" r="1.600" fill="#fff"/><path d="${mouth}" stroke="#fff" stroke-width="2" fill="${level === 3 ? '#fff' : 'none'}" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}
