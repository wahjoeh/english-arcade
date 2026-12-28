'use strict';
/* ============================================================
   ART: original inline SVG — UI icons, motion scenes, podiums,
        debate hall, title hero and badge medals
   ============================================================ */
const ICONS = {
  back: '<path d="M15 5l-7 7 7 7"/>',
  next: '<path d="M9 5l7 7-7 7"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  book: '<path d="M4 6a2 2 0 0 1 2-2h13v13H6a2 2 0 0 0-2 2z"/><path d="M4 19a2 2 0 0 0 2 2h13v-4"/><path d="M9 8h6"/>',
  words: '<path d="M7 3h10v18l-5-4-5 4z"/><path d="M10 8h4"/>',
  medal: '<path d="M8.5 10L5 3h4l3 6 3-6h4l-3.500 7"/><circle cx="12" cy="15" r="6"/><path d="M12 12.500v5"/>',
  gear: '<circle cx="12" cy="12" r="3.200"/><circle cx="12" cy="12" r="7"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.900 4.900L7 7M17 17l2.100 2.100M19.100 4.900L17 7M7 17l-2.100 2.100"/>',
  sound: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9a4 4 0 0 1 0 6M18.500 6.500a8 8 0 0 1 0 11"/>',
  mute: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.500 9.500l5 5M21.500 9.500l-5 5"/>',
  research: '<path d="M14 3H5v18h7M14 3l4 4v3M14 3v4h4M8 9h4M8 13h3"/><circle cx="16" cy="16" r="3.500"/><path d="M18.600 18.600L21.500 21.500"/>',
  bulb: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.500 10.900c.600.500 1 1.200 1 2.100h5c0-.900.400-1.600 1-2.100A6 6 0 0 0 12 3z"/>',
  bricks: '<path d="M3 5h18v14H3zM3 9.700h18M3 14.400h18M9 5v4.700M15 9.700v4.700M9 14.400V19"/>',
  loop: '<path d="M17 3l3 3-3 3"/><path d="M4 11V9a3 3 0 0 1 3-3h13"/><path d="M7 21l-3-3 3-3"/><path d="M20 13v2a3 3 0 0 1-3 3H4"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M8.500 21h7"/>',
  scales: '<path d="M12 4v16M8 20h8M5 7h14"/><path d="M5 7l-3 6a3 3 0 0 0 6 0zM19 7l-3 6a3 3 0 0 0 6 0z"/>',
  clip: '<path d="M20 11l-8.500 8.500a5 5 0 0 1-7-7L13 4a3.300 3.300 0 0 1 4.700 4.700l-8.500 8.500a1.700 1.700 0 0 1-2.400-2.400L14.500 7"/>',
  bolt: '<path d="M13 2L4 14h6l-1 8 9-12h-6z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  flame: '<path d="M12 3c1 3.500 6 5 6 10.500a6 6 0 0 1-12 0c0-2.500 1-3.500 2.500-5 0 2 .700 3 2 3C11 8.500 10 6 12 3z"/>',
  check: '<path d="M5 12.500l4.500 4.500L19 7"/>',
  cross: '<path d="M7 7l10 10M17 7L7 17"/>',
  half: '<path d="M6 12h12"/>',
  star: '<path d="M12 3l2.700 5.600 6.100.800-4.500 4.200 1.100 6.100L12 16.800l-5.400 2.900 1.100-6.100-4.500-4.200 6.100-.800z"/>',
  trophy: '<path d="M8 4h8v6a4 4 0 0 1-8 0zM8 6H4v1a4 4 0 0 0 4 4M16 6h4v1a4 4 0 0 1-4 4M12 14v4M8 21h8M10 18h4v3h-4z"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3M12 15v2"/>',
  up: '<path d="M7 11v10H4V11zM7 11l4-8a2 2 0 0 1 3 2l-1 4h5a2 2 0 0 1 2 2.300l-1.400 7.400a2 2 0 0 1-2 2.300H7"/>',
  down: '<path d="M17 13V3h3v10zM17 13l-4 8a2 2 0 0 1-3-2l1-4H6a2 2 0 0 1-2-2.300l1.400-7.400A2 2 0 0 1 7.400 3H17"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6z"/>',
  megaphone: '<path d="M3 10v4h3l9 5V5l-9 5zM18.500 9a4 4 0 0 1 0 6M7 14.500L8.500 20H11l-1-4"/>',
  flag: '<path d="M5 21V4M5 4h13l-3 4.500 3 4.500H5"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  play: '<path d="M8 5l11 7-11 7z"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  print: '<path d="M7 9V3h10v6M7 17H4v-7h16v7h-3M7 14h10v7H7z"/>',
  coin: '<circle cx="12" cy="12" r="9"/><path d="M12 6v12M15 9h-4.500a1.500 1.500 0 0 0 0 3h3a1.500 1.500 0 0 1 0 3H9"/>',
  pencil: '<path d="M4 20l4-1L19 8l-3-3L5 16zM14 7l3 3"/>',
  doc: '<path d="M6 3h9l4 4v14H6zM15 3v4h4M9 12h7M9 16h7"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
  crown: '<path d="M4 18h16M4 18L3 7l5 4 4-6 4 6 5-4-1 11z"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.500 9a2.500 2.500 0 1 1 3.500 2.300c-.700.300-1 .900-1 1.700M12 17v.100"/>',
  warn: '<path d="M12 4l9.500 16h-19zM12 10v4M12 17v.100"/>',
};
function ic(name, cls = '') { return `<svg class="ic ic-${name} ${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICONS[name] || ''}</svg>`; }

/* ---------- motion scenes (viewBox 320×120) ---------- */
const sceneWrap = (bg1, bg2, id, body) => `<svg class="scene" viewBox="0 0 320 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
  <defs><linearGradient id="sg-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${bg1}"/><stop offset="1" stop-color="${bg2}"/></linearGradient></defs>
  <rect width="320" height="120" fill="url(#sg-${id})"/>${body}</svg>`;

const SCENES = {
  homework: () => sceneWrap('#1d2a55', '#34457f', 'hw', `
    <rect x="22" y="14" width="62" height="50" rx="4" fill="#0f1836" stroke="#8fa4e0" stroke-width="3"/><path d="M53 14v50M22 39h62" stroke="#8fa4e0" stroke-width="2"/>
    <circle cx="68" cy="27" r="8" fill="#ffe9a8"/><circle cx="72" cy="24" r="7" fill="#0f1836"/><circle cx="34" cy="24" r="1.500" fill="#fff"/><circle cx="42" cy="50" r="1.500" fill="#fff"/><circle cx="70" cy="52" r="1.500" fill="#fff"/>
    <path d="M250 30l26 0 30 62h-86z" fill="#ffe9a8" opacity=".22"/>
    <rect y="92" width="320" height="28" fill="#8a5a35"/><rect y="92" width="320" height="5" fill="#a97345"/>
    <rect x="34" y="78" width="70" height="14" rx="2" fill="#e63946"/><rect x="40" y="65" width="62" height="13" rx="2" fill="#ffb703"/><rect x="36" y="53" width="58" height="12" rx="2" fill="#21b573"/>
    <path d="M42 82h54M47 69h48M43 57h44" stroke="#fff" stroke-width="2" opacity=".6"/>
    <path d="M122 94l12-28h52l-4 28z" fill="#fff"/><path d="M186 66h50l12 28h-66z" fill="#f4f1e6"/>
    <path d="M140 72h36M138 78h38M136 84h38M192 72h36M193 78h38M194 84h30" stroke="#9aa6c8" stroke-width="2"/>
    <path d="M214 88l34-30" stroke="#ffb703" stroke-width="6" stroke-linecap="round"/><path d="M211 91l7-2-5-5z" fill="#3a2a1a"/>
    <path d="M286 92V44l-24-18" stroke="#c9d3f5" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M246 20q18-8 30 12l-26 6q-10-6-4-18z" fill="#e63946"/><rect x="272" y="88" width="30" height="6" rx="3" fill="#c9d3f5"/>
    <circle cx="150" cy="32" r="20" fill="#fff" stroke="#ffb703" stroke-width="3"/><path d="M150 32V19M150 32l-9-7" stroke="#1d2a55" stroke-width="3" stroke-linecap="round"/><circle cx="150" cy="32" r="2.500" fill="#e63946"/>`),
  phones: () => sceneWrap('#e9ddff', '#cdb8f7', 'ph', `
    <rect x="16" y="12" width="150" height="64" rx="5" fill="#2d5a49" stroke="#a97345" stroke-width="5"/>
    <text x="34" y="42" font-family="Georgia,serif" font-size="22" fill="#f4fff9">ABC</text><path d="M34 54h80M34 64h58" stroke="#f4fff9" stroke-width="3" opacity=".6" stroke-linecap="round"/>
    <circle cx="140" cy="34" r="10" fill="none" stroke="#f4fff9" stroke-width="2"/><path d="M140 24v20M130 34h20" stroke="#f4fff9" stroke-width="1.500"/>
    <rect y="96" width="320" height="24" fill="#a97345"/><rect y="96" width="320" height="5" fill="#c08c5a"/>
    <rect x="196" y="18" width="54" height="86" rx="10" fill="#1b1730"/><rect x="200" y="26" width="46" height="68" rx="4" fill="#fff"/>
    <rect x="205" y="31" width="36" height="14" rx="3" fill="#7b3fd0"/><path d="M209 38h22" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
    <path d="M206 54h34M206 61h28M206 68h32" stroke="#b9b2d6" stroke-width="3" stroke-linecap="round"/><rect x="206" y="76" width="34" height="12" rx="6" fill="#21b573"/><path d="M217 82l4 3 7-7" stroke="#fff" stroke-width="2.500" fill="none"/>
    <circle cx="223" cy="99" r="3" fill="#6b6590"/>
    <path d="M262 24h38a6 6 0 0 1 6 6v16a6 6 0 0 1-6 6h-22l-10 9 2-9h-8a6 6 0 0 1-6-6V30a6 6 0 0 1 6-6z" fill="#fff"/><circle cx="270" cy="38" r="3.500" fill="#7b3fd0"/><circle cx="281" cy="38" r="3.500" fill="#7b3fd0"/><circle cx="292" cy="38" r="3.500" fill="#7b3fd0"/>
    <rect x="40" y="86" width="52" height="10" rx="2" fill="#2a7de1"/><rect x="100" y="90" width="46" height="6" rx="3" fill="#ffb703"/>`),
  social: () => sceneWrap('#ffd9e6', '#f7a8c4', 'so', `
    <circle cx="52" cy="96" r="60" fill="#fff" opacity=".25"/><circle cx="280" cy="20" r="46" fill="#fff" opacity=".25"/>
    <rect x="124" y="8" width="72" height="128" rx="13" fill="#24163a"/><rect x="129" y="18" width="62" height="102" rx="5" fill="#fff"/>
    <circle cx="140" cy="29" r="6" fill="#e0457b"/><path d="M150 27h28M150 33h18" stroke="#c9c2dc" stroke-width="3" stroke-linecap="round"/>
    <rect x="134" y="39" width="52" height="34" rx="3" fill="#8fd3f4"/><path d="M134 73l16-18 11 12 9-8 16 14z" fill="#2e8f6b"/><circle cx="174" cy="48" r="5" fill="#ffd166"/>
    <path d="M141 84c-4-5-11 0-6 6l6 6 6-6c5-6-2-11-6-6z" fill="#e0457b"/><path d="M156 88h26M134 104h50M134 111h34" stroke="#c9c2dc" stroke-width="3" stroke-linecap="round"/>
    <path d="M56 30c-9-12-27 1-13 15l13 12 13-12c14-14-4-27-13-15z" fill="#e0457b"/>
    <path d="M214 26h54a8 8 0 0 1 8 8v18a8 8 0 0 1-8 8h-32l-14 11 3-11h-11a8 8 0 0 1-8-8V34a8 8 0 0 1 8-8z" fill="#fff"/><path d="M220 39h42M220 48h28" stroke="#7b3fd0" stroke-width="4" stroke-linecap="round"/>
    <circle cx="70" cy="86" r="18" fill="#2a7de1"/><path d="M62 88v9h-4v-9zM62 88l6-12q5-1 4 5l-1 4h8q4 1 3 5l-3 8h-17z" fill="#fff"/>
    <path d="M262 72l22 36h-44z" fill="#ffb703" stroke="#8a5a00" stroke-width="2"/><path d="M262 84v11M262 101v1" stroke="#3a2600" stroke-width="4" stroke-linecap="round"/>`),
  plastic: () => sceneWrap('#bfe9ff', '#e6f8ff', 'pl', `
    <circle cx="274" cy="26" r="17" fill="#ffd166"/><path d="M30 24q8-8 16 0q8-8 16 0M82 38q6-6 12 0q6-6 12 0" stroke="#3b6a80" stroke-width="2.500" fill="none"/>
    <path d="M0 56q27-10 54 0t54 0t54 0t54 0t54 0t54 0v64H0z" fill="#2aa7c9"/><path d="M0 76q32-10 64 0t64 0t64 0t64 0t64 0v44H0z" fill="#1886ab"/>
    <g transform="translate(62 90)"><ellipse rx="26" ry="17" fill="#3f8f4f"/><path d="M-14-6l10-7 12 4 8 9-9 9-13 1z" fill="#2c6b3a" stroke="#8fce7c" stroke-width="1.500"/><circle cx="33" cy="-5" r="10" fill="#7cc46a"/><circle cx="36" cy="-7" r="2" fill="#14241a"/><path d="M14 12l12 12 7-5-9-11zM-16 12l-14 8 1 6 18-8zM-18-12l-12-9-5 6 12 9z" fill="#7cc46a"/></g>
    <g transform="translate(196 52) rotate(12)" opacity=".94"><path d="M-22 6q-5 30 0 42q22 8 46-2q4-22-2-40q-4 4-8 2q-2-18-10-18q-6 2-4 18h-10q0-18-8-18q-8 2-6 18q-4 2 2-2z" fill="#fff" stroke="#8aa9b8" stroke-width="2"/><path d="M-8 22l6 14M10 18l-2 20" stroke="#b9ced8" stroke-width="2"/></g>
    <path d="M258 92q10-8 20 0l10-7v16l-10-7q-10 8-20 0z" fill="#ffb703"/><circle cx="264" cy="90" r="1.800" fill="#3a2600"/>
    <circle cx="130" cy="96" r="3" fill="#fff" opacity=".6"/><circle cx="138" cy="84" r="2" fill="#fff" opacity=".6"/><circle cx="238" cy="104" r="2.500" fill="#fff" opacity=".6"/>`),
  ai: () => sceneWrap('#cfeaff', '#9fd0f5', 'ai', `
    <rect x="14" y="14" width="128" height="68" rx="5" fill="#24504a" stroke="#a97345" stroke-width="5"/>
    <text x="28" y="40" font-family="Georgia,serif" font-size="17" fill="#eafff6">2x + 6 = 14</text><text x="28" y="64" font-family="Georgia,serif" font-size="17" fill="#ffd166">x = 4</text>
    <path d="M96 58l8 8 16-18" stroke="#8ff0b4" stroke-width="4" fill="none" stroke-linecap="round"/>
    <rect y="100" width="320" height="20" fill="#a97345"/><rect y="100" width="320" height="4" fill="#c08c5a"/>
    <path d="M222 14v12" stroke="#0f5d8c" stroke-width="4"/><circle cx="222" cy="12" r="6" fill="#ffb703"/>
    <rect x="188" y="26" width="68" height="48" rx="18" fill="#fff" stroke="#0f7cc0" stroke-width="4"/><rect x="197" y="36" width="50" height="28" rx="12" fill="#123a57"/>
    <circle cx="211" cy="49" r="5.500" fill="#7ff0ff"/><circle cx="233" cy="49" r="5.500" fill="#7ff0ff"/><path d="M214 58q8 6 16 0" stroke="#7ff0ff" stroke-width="2.500" fill="none"/>
    <rect x="180" y="42" width="8" height="18" rx="4" fill="#0f7cc0"/><rect x="256" y="42" width="8" height="18" rx="4" fill="#0f7cc0"/>
    <path d="M196 100q0-24 26-24t26 24z" fill="#0f7cc0"/><circle cx="222" cy="90" r="6" fill="#ffd166"/>
    <path d="M252 84q22 2 24-18" stroke="#0f7cc0" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="277" cy="62" r="7" fill="#fff" stroke="#0f7cc0" stroke-width="3"/>
    <rect x="68" y="76" width="66" height="24" rx="3" fill="#3a4466"/><rect x="73" y="80" width="56" height="16" fill="#dff1ff"/><path d="M58 100h86l-4 5H62z" fill="#59638a"/>
    <path d="M288 20l3 8 8 3-8 3-3 8-3-8-8-3 8-3zM166 16l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="#fff"/>`),
  tourism: () => sceneWrap('#ffd9a8', '#ffeccf', 'to', `
    <circle cx="254" cy="50" r="22" fill="#ff9e5e"/>
    <path d="M0 74q80-48 160-8q70-34 160 6v48H0z" fill="#3f9b6b"/><path d="M0 92q90-22 180 0t140-4v32H0z" fill="#f2d59a"/>
    <path d="M0 106q30-8 60 0t60 0t60 0t60 0t60 0t40-2v16H0z" fill="#2aa7c9"/>
    <rect x="96" y="66" width="64" height="30" fill="#8a5a35"/><path d="M82 68q22-8 46-40q24 32 46 40z" fill="#5a3418"/><path d="M128 28v-10" stroke="#5a3418" stroke-width="3"/><rect x="120" y="74" width="16" height="22" fill="#ffd166"/><rect x="103" y="73" width="11" height="10" fill="#ffd166"/><rect x="142" y="73" width="11" height="10" fill="#ffd166"/>
    <path d="M52 98q-4-30 8-52" stroke="#8a5a35" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M60 46q-24-12-40 6q24-4 40-6zM60 46q-12-24-36-18q22 4 36 18zM60 46q10-26 34-20q-22 4-34 20zM60 46q26-10 40 10q-22-8-40-10z" fill="#1f7a4d"/>
    <circle cx="58" cy="51" r="4" fill="#8a5a00"/><circle cx="66" cy="51" r="4" fill="#8a5a00"/>
    <path d="M196 106h52l-10 10h-32z" fill="#c0392b"/><path d="M222 104V80l20 22z" fill="#fff"/>
    <path d="M196 26l34-4 12-14 7 1-6 14 18-1 7-7 5 1-5 12-70 8q-10-4-2-10z" fill="#fff" stroke="#b9772a" stroke-width="1.500"/>
    <circle cx="186" cy="84" r="6" fill="#c98f62"/><path d="M178 104q0-14 8-14t8 14z" fill="#e63946"/><rect x="192" y="90" width="9" height="7" rx="1.500" fill="#333"/>`),
};
function motionArt(id) { return (SCENES[id] || SCENES.homework)(); }

/* ---------- podium with microphone ---------- */
function podiumSvg(side) {
  const c = side === 'pro' ? ['#4b9bff', '#1b4fa0', '#8cc0ff'] : ['#ff6470', '#a4161a', '#ff9aa2'];
  return `<svg class="podium" viewBox="0 0 120 92" aria-hidden="true" focusable="false">
    <path d="M60 18q-2-14 14-16" stroke="#aab2cc" stroke-width="3" fill="none"/><rect x="72" y="-1" width="13" height="8" rx="4" fill="#2b2f42" transform="rotate(-10 78 3)"/>
    <rect x="6" y="14" width="108" height="11" rx="4" fill="${c[2]}"/><path d="M14 25h92l-9 67H23z" fill="${c[1]}"/><path d="M22 25h76l-7 67H29z" fill="${c[0]}"/>
    <circle cx="60" cy="50" r="17" fill="rgba(255,255,255,.14)" stroke="#ffd166" stroke-width="2"/>
    <text x="60" y="56" text-anchor="middle" font-family="'Bebas Neue',sans-serif" font-size="${side === 'pro' ? 17 : 13}" letter-spacing="1" fill="#fff">${side === 'pro' ? 'PRO' : 'CONTRA'}</text>
    <path d="M30 76h60" stroke="rgba(255,255,255,.3)" stroke-width="2"/></svg>`;
}

/* ---------- debate hall backdrop (arena) ---------- */
function hallSvg() {
  const arches = [70, 170, 270, 370, 470].map((x) => `<path d="M${x} 232V110a30 30 0 0 1 60 0v122z" fill="#222a52" stroke="#39427a" stroke-width="3"/><path d="M${x + 30} 82v150" stroke="#2c356a" stroke-width="2"/>`).join('');
  const lights = [90, 200, 300, 400, 510].map((x) => `<path d="M${x} 16l-26 190h52z" fill="#ffeab0" opacity=".07"/><rect x="${x - 9}" y="6" width="18" height="12" rx="3" fill="#0d1022"/><circle cx="${x}" cy="19" r="5" fill="#ffe9a8"/>`).join('');
  return `<svg class="hall" viewBox="0 0 600 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
    <rect width="600" height="300" fill="#181d3a"/>${arches}<rect y="232" width="600" height="68" fill="#4a3020"/><rect y="232" width="600" height="6" fill="#6d4830"/>
    <path d="M0 260h600M0 282h600M90 238l-40 62M200 238l-18 62M300 238v62M400 238l18 62M510 238l40 62" stroke="#3a2418" stroke-width="2"/>
    <path d="M10 6h580v8H10z" fill="#0d1022"/>${lights}
    <path d="M0 0h62q-10 110-34 190q14 30 6 70H0z" fill="#8f1d2c"/><path d="M14 0q4 120-14 190M38 0q-2 110-28 180" stroke="#6d121f" stroke-width="5" fill="none"/>
    <path d="M600 0h-62q10 110 34 190q-14 30-6 70h34z" fill="#8f1d2c"/><path d="M586 0q-4 120 14 190M562 0q2 110 28 180" stroke="#6d121f" stroke-width="5" fill="none"/>
    <circle cx="14" cy="190" r="7" fill="#ffb703"/><circle cx="586" cy="190" r="7" fill="#ffb703"/></svg>`;
}

/* ---------- title hero: two debaters face to face ---------- */
function embed(svg, x, y, w) { return svg.replace('<svg ', `<svg x="${x}" y="${y}" width="${w}" height="${w}" `); }
function heroArt(leftLook, rightLook) {
  const pod = (side, x) => podiumSvg(side).replace('<svg ', `<svg x="${x}" y="88" width="104" height="80" `);
  return `<svg class="hero-art" viewBox="0 0 340 172" aria-hidden="true" focusable="false">
    <path d="M70 0L18 160h112zM270 0l-60 160h112z" fill="#ffeab0" opacity=".1"/>
    <ellipse cx="170" cy="166" rx="160" ry="8" fill="#000" opacity=".35"/>
    <g class="hero-l">${embed(avatar(leftLook, { mood: 'happy' }), 30, 16, 92)}</g>${pod('pro', 24)}
    <g class="hero-r">${embed(avatar(rightLook, { mood: 'smile' }), 218, 16, 92)}</g>${pod('con', 212)}
    <g class="hero-vs"><circle cx="170" cy="78" r="27" fill="#ffb703" stroke="#fff" stroke-width="3"/><text x="170" y="89" text-anchor="middle" font-family="'Bebas Neue',sans-serif" font-size="32" fill="#14182b">VS</text></g>
    <path d="M118 36h26a6 6 0 0 1 6 6v8a6 6 0 0 1-6 6h-16l-10 7 2-9a6 6 0 0 1-8-6v-6a6 6 0 0 1 6-6z" fill="#fff"/><path d="M122 46h22" stroke="#2a7de1" stroke-width="4" stroke-linecap="round"/>
    <path d="M222 22h-26a6 6 0 0 0-6 6v8a6 6 0 0 0 6 6h14l12 8-3-9a6 6 0 0 0 9-5v-8a6 6 0 0 0-6-6z" fill="#fff"/><path d="M196 32h22" stroke="#e63946" stroke-width="4" stroke-linecap="round"/></svg>`;
}

/* ---------- badge / rank medals ---------- */
function medalArt(icon, on = true) {
  const ring = on ? '#ffb703' : '#c3c8d8', face = on ? '#fff3cf' : '#eef0f6', ink = on ? '#7a5200' : '#8a90a8';
  return `<svg class="medal" viewBox="0 0 64 72" aria-hidden="true" focusable="false">
    <path d="M18 2l10 26-10 6L8 8z" fill="${on ? '#2a7de1' : '#b6bccd'}"/><path d="M46 2L36 28l10 6 10-26z" fill="${on ? '#e63946' : '#c6cbd9'}"/>
    <circle cx="32" cy="46" r="24" fill="${ring}"/><circle cx="32" cy="46" r="18.500" fill="${face}"/>
    <svg x="20" y="34" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="${ink}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[icon] || ICONS.star}</svg></svg>`;
}
