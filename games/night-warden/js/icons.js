'use strict';
/* ============================================================
   ICONS + TITLE ART (all original inline SVG, one line style)
   icon('lock')  -> '<svg class="ico" ...>'
   Any element with data-icon="lock" is filled at start-up.
   ============================================================ */
const ICON_PATHS = {
  notebook: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 3v18M12 8h4M12 12h4"/>',
  pause: '<path d="M9 5v14M15 5v14" stroke-width="3"/>',
  full: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>',
  sound: '<path d="M4 9.5v5h3.5L13 19V5L7.500 9.500H4z"/><path d="M16 9a4.500 4.500 0 010 6M18.500 6.500a8 8 0 010 11"/>',
  mute: '<path d="M4 9.500v5h3.5L13 19V5L7.500 9.500H4z"/><path d="M16 9.500l5 5M21 9.500l-5 5"/>',
  clock: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4.500l3 2M9.500 2h5"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.500 9.500a2.500 2.500 0 114 2c-1 .7-1.5 1.200-1.500 2.500M12 17.500v.1"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7.500a4 4 0 018 0V11M12 15v2"/>',
  bolt: '<path d="M13 2L5 13.500h6L10 22l9-12.500h-6z" fill="currentColor" stroke="none"/>',
  note: '<path d="M5 4l3 1 3-2 3 2 3-1 2 1v16l-3-1-3 2-3-2-3 1-2-1z"/><path d="M9 10h7M9 14h5"/>',
  run: '<circle cx="15" cy="4.500" r="2"/><path d="M13 8l-3 5 4 2 1 6M10 13l-3 5H3M13 8l3 4h4M13 8l-4 0-2 3"/>',
  mask: '<path d="M4 5c5 2 11 2 16 0 1 8-2 15-8 15S3 13 4 5z"/><path d="M8 11h2M14 11h2M9 15.500c2 1.500 4 1.500 6 0"/>',
  eye: '<path d="M2 12s4-6.500 10-6.500S22 12 22 12s-4 6.500-10 6.500S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  map: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/>',
  torch: '<path d="M7 3h10v3l-2 4v11H9V10L7 6zM7 6h10M12 13v3"/>',
  walk: '<circle cx="13" cy="4.500" r="2"/><path d="M12 8l-1 7-3 6M11 15l4 3 1 4M12 9l4 3 3 0M12 9l-3 2-1 3"/>',
  warn: '<path d="M12 3L2 20h20zM12 10v4M12 17v.1"/>',
  sparkle: '<path d="M12 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2zM19 3v4M17 5h4"/>',
  people: '<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20a6.500 6.500 0 0113 0M16 5a3.500 3.500 0 010 6.500M17.500 14a6 6 0 014 6"/>',
  search: '<circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500L21 21"/>',
  letter: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 7 9-7"/>',
  basket: '<path d="M3 10h18l-2 11H5zM8 10l3-7M16 10l-3-7M9 14v4M15 14v4"/>',
  camera: '<rect x="3" y="7" width="13" height="10" rx="2"/><path d="M16 10.500l5-3v9l-5-3M6 17v4M3 21h8"/>',
  folder: '<path d="M3 6h6l2 2h10v12H3zM3 11h18"/>',
  radio: '<rect x="4" y="9" width="16" height="12" rx="2"/><path d="M8 9l9-6M8 13h4M8 17h4"/><circle cx="16" cy="15" r="2"/>',
  bulb: '<path d="M9 17c0-3-3-4-3-8a6 6 0 0112 0c0 4-3 5-3 8zM9.500 21h5"/>',
  star: '<path d="M12 2.500l2.900 6 6.600.900-4.800 4.600 1.200 6.500L12 17.400l-5.900 3.100 1.200-6.500L2.500 9.400l6.600-.900z" fill="currentColor"/>',
  check: '<path d="M4 12.500l5 5L20 6.500" stroke-width="3.200"/>',
  cross: '<path d="M6 6l12 12M18 6L6 18" stroke-width="3.200"/>',
  play: '<path d="M7 5l12 7-12 7z" fill="currentColor"/>',
  home: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>',
  retry: '<path d="M20 12a8 8 0 11-2.500-5.800M20 3v5h-5"/>',
  book: '<path d="M12 6c-2-2-6-2-9-1v14c3-1 7-1 9 1 2-2 6-2 9-1V5c-3-1-7-1-9 1zM12 6v14"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.500"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
  flame: '<path d="M12 22c4 0 7-2.500 7-7 0-4-3-6-4-10-3 2-3 5-3 6-1-.500-2-2-2-4-3 3-5 5-5 8 0 4.500 3 7 7 7z"/><path d="M12 22c-1.800 0-3-1.300-3-3 0-1.800 1.500-2.700 3-5 1.500 2.300 3 3.200 3 5 0 1.700-1.200 3-3 3z"/>',
  trophy: '<path d="M7 4h10v5a5 5 0 01-10 0zM7 6H4c0 3 1.500 4.500 3.500 4.500M17 6h3c0 3-1.500 4.500-3.500 4.500M12 14v4M8 21h8M9.500 18h5"/>',
  height: '<path d="M7 3v18M7 3l-3 3M7 3l3 3M7 21l-3-3M7 21l3-3M14 4h6M14 9h4M14 14h6M14 19h4"/>',
  hair: '<path d="M5 13c-1-6 2-10 7-10s8 4 7 10c-2-1-3-3-3-5-2 2.500-6 3.500-9 3 0 1 0 1.500-2 2zM7 13c0 5 2 8 5 8s5-3 5-8"/>',
  facial: '<path d="M5 8c0 8 3 13 7 13s7-5 7-13c-2 3-4 4-7 4s-5-1-7-4zM9 15c1-1 2-1 3 0 1-1 2-1 3 0"/>',
  glasses: '<circle cx="6.500" cy="13" r="3.500"/><circle cx="17.500" cy="13" r="3.500"/><path d="M10 13c1-1 3-1 4 0M3 13l1.500-7M21 13l-1.500-7"/>',
  hat: '<path d="M5 15c0-6 3-9 7-9s7 3 7 9zM19 15h3M5 15h14M12 6V4"/>',
  top: '<path d="M8 4L3 7l2 5 2-1v10h10V11l2 1 2-5-5-3c-1 3-7 3-8 0z"/>',
  pants: '<path d="M6 3h12l2 18h-5l-3-11-3 11H4zM6 6h12"/>',
  mark: '<rect x="2" y="9" width="20" height="6" rx="3" transform="rotate(-35 12 12)"/><path d="M10 11v.1M13 13v.1M11.500 14.500v.1M14.500 9.500v.1"/>',
  key: '<circle cx="8" cy="8" r="5"/><path d="M11.500 11.500L21 21M17 17l2-2M14 14l2-2"/>',
  chat: '<path d="M4 4h16v12H9l-5 4z"/><path d="M8 9h8M8 12.500h5"/>',
  desk: '<path d="M3 9h18M5 9v11M19 9v11M9 9v5h6V9M9 5h6v4H9z"/>',
};

function icon(name, cls = '') {
  return `<svg class="ico ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICON_PATHS[name] || ''}</svg>`;
}
function fillIcons(root = document) {
  for (const el of root.querySelectorAll('[data-icon]')) if (!el.firstElementChild) el.innerHTML = icon(el.dataset.icon);
}

/* the storm night: prison wall, watchtower, searchlight, a knotted-sheet rope and the warden */
const TITLE_ART = `
<svg viewBox="0 0 360 132" role="img" aria-label="A stormy night: a prison wall, a watchtower and the warden with a flashlight">
  <defs>
    <linearGradient id="ta-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d1430"/><stop offset="1" stop-color="#2a2f55"/></linearGradient>
    <radialGradient id="ta-moon"><stop offset="0" stop-color="#fff4cf"/><stop offset=".35" stop-color="#ffd166" stop-opacity=".55"/><stop offset="1" stop-color="#ffd166" stop-opacity="0"/></radialGradient>
    <linearGradient id="ta-beam" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0c0" stop-opacity=".55"/><stop offset="1" stop-color="#fff0c0" stop-opacity="0"/></linearGradient>
    <linearGradient id="ta-torch" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffe3a0" stop-opacity=".7"/><stop offset="1" stop-color="#ffe3a0" stop-opacity="0"/></linearGradient>
    <clipPath id="ta-clip"><rect width="360" height="132" rx="14"/></clipPath>
  </defs>
  <g clip-path="url(#ta-clip)">
    <rect width="360" height="132" fill="url(#ta-sky)"/>
    <circle cx="86" cy="30" r="32" fill="url(#ta-moon)"/><circle cx="86" cy="30" r="11" fill="#fff1c4"/>
    <g fill="#1b2244"><ellipse cx="62" cy="38" rx="34" ry="9"/><ellipse cx="86" cy="42" rx="26" ry="8"/><ellipse cx="190" cy="14" rx="60" ry="13"/><ellipse cx="228" cy="22" rx="40" ry="10"/><ellipse cx="14" cy="8" rx="44" ry="11"/></g>
    <path class="ta-bolt" d="M214 24l-12 22h8l-9 24 22-31h-9l9-15z" fill="#cfe0ff"/>
    <!-- wall -->
    <rect x="96" y="70" width="264" height="62" fill="#232a42"/>
    <path d="M96 78h264M96 90h264M96 102h264M96 114h264" stroke="#1a2035" stroke-width="1.500"/>
    <path d="M110 70v8M140 78v12M170 90v12M126 102v12M200 70v8M236 78v12M262 102v12M330 90v12" stroke="#1a2035" stroke-width="1.500"/>
    <path d="M96 66l6 4 6-4 6 4 6-4 6 4 6-4 6 4 6-4 6 4 6-4 6 4 6-4 6 4 6-4 6 4 6-4 6 4 6-4 6 4 6-4 6 4 6-4 6 4 6-4 6 4 6-4 6 4 6-4 6 4 6-4 6 4 6-4 6 4 6-4 6 4 6-4 6 4 6-4 6 4 6-4 6 4 6-4 6 4" fill="none" stroke="#8b93b5" stroke-width="1"/>
    <g fill="#ffd166"><rect x="116" y="86" width="14" height="12" rx="2"/><rect x="246" y="86" width="14" height="12" rx="2" opacity=".45"/></g>
    <path d="M121 86v12M125 86v12M251 86v12M255 86v12" stroke="#232a42" stroke-width="1.600"/>
    <!-- knotted sheets: somebody got out -->
    <path d="M184 68c2 8-3 12 0 20s-2 12 1 20-1 10 1 18" fill="none" stroke="#e9e6dd" stroke-width="3" stroke-linecap="round"/>
    <g fill="#e9e6dd"><circle cx="184" cy="86" r="3"/><circle cx="184" cy="104" r="3"/></g>
    <!-- tower -->
    <path d="M304 58l-8 74M336 58l8 74M300 92h40M302 80l38 24M338 80l-38 24" stroke="#3a4364" stroke-width="3" fill="none"/>
    <rect x="296" y="36" width="48" height="24" rx="2" fill="#3a4364"/><path d="M290 37l30-17 30 17z" fill="#565f86"/>
    <rect x="303" y="42" width="34" height="11" fill="#ffd166"/><path d="M314 42v11M326 42v11" stroke="#3a4364" stroke-width="2"/>
    <g class="ta-beam"><path d="M306 47L158 112l34 26z" fill="url(#ta-beam)"/></g>
    <!-- ground + warden -->
    <path d="M0 120q60-9 130 2t230-2v14H0z" fill="#12162a"/>
    <path class="ta-torch" d="M62 96l96-18v46z" fill="url(#ta-torch)"/>
    <g>
      <path d="M32 124l4-22h14l4 22h-7l-4-14-4 14z" fill="#1d2a4d"/>
      <rect x="32" y="80" width="22" height="25" rx="7" fill="#31447a"/>
      <path d="M50 86l12 10-3 4-12-7z" fill="#31447a"/>
      <rect x="57" y="93" width="9" height="6" rx="2" fill="#c9cfdc"/>
      <circle cx="43" cy="70" r="11" fill="#e6b48c"/>
      <path d="M31 67c0-13 24-13 24 0z" fill="#1d2a4d"/><rect x="31" y="65" width="28" height="4" rx="2" fill="#111a33"/>
      <circle cx="43" cy="61" r="2.200" fill="#ffd166"/><circle cx="47" cy="72" r="1.400" fill="#1b1410"/>
      <path d="M39 77q6 2 10-1" stroke="#5b3a20" stroke-width="2.200" fill="none" stroke-linecap="round"/>
      <circle cx="39" cy="90" r="2" fill="#ffd166"/>
    </g>
    <g class="ta-rain" stroke="#a9c3f5" stroke-width="1" opacity=".45">
      <path d="M20 4l-4 12M60 40l-4 12M100 8l-4 12M140 52l-4 12M180 20l-4 12M230 56l-4 12M268 12l-4 12M300 70l-4 12M344 30l-4 12M36 86l-4 12M118 96l-4 12M208 92l-4 12M330 104l-4 12M156 2l-4 12M250 34l-4 12M80 66l-4 12"/>
      <path d="M20-128l-4 12M60-92l-4 12M100-124l-4 12M140-80l-4 12M180-112l-4 12M230-76l-4 12M268-120l-4 12M300-62l-4 12M344-102l-4 12M36-46l-4 12M118-36l-4 12M208-40l-4 12M330-28l-4 12M156-130l-4 12M250-98l-4 12M80-66l-4 12"/>
    </g>
  </g>
</svg>`;
