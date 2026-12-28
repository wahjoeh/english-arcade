'use strict';
/* ============================================================
   ART: original inline SVG artwork (UI icons, stolen items,
   exhibit pictures, detective ranks, badges, title emblem).
   Flat shapes only (no gradient ids), so many copies can live
   on one page safely.
   ============================================================ */

const ART = (() => {
  /* ---------- UI line icons (24x24) ---------- */
  const IC = {
    clues: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 3v18M12 8h4M12 12h4"/>',
    board: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M6.5 9h4v7h-4zM13.5 9h4v5h-4zM8.5 6.5v.01M15.5 6.5v.01"/>',
    uv: '<path d="M3.5 16.5 10 10l4 4-6.5 6.5zM10 10l2-2.5 4.5 4.500-2.5 2M16 5l.8-2.5M19 7.500l2.300-1.400M20 11h2.500"/>',
    map: '<path d="M3 6.500 9 4l6 2.500L21 4v13.500L15 20l-6-2.500L3 20zM9 4v13.500M15 6.500V20"/>',
    book: '<path d="M12 6.500C10 5 7 4.500 4 5v13c3-.5 6 0 8 1.500 2-1.500 5-2 8-1.500V5c-3-.5-6 0-8 1.500zM12 6.500v13"/>',
    pause: '<path d="M8.500 5v14M15.500 5v14"/>',
    speaker: '<path d="M4 9.500v5h3.500L13 19V5L7.500 9.500zM16.500 9a4.200 4.200 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11"/>',
    music: '<path d="M9 18V6l11-2.500V16"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="17.500" cy="16" r="2.500"/>',
    chat: '<path d="M4 5h16v11H10l-5 4v-4H4zM8 9h8M8 12h5"/>',
    translate: '<path d="M3 6h10M8 4v2M11 6c-1 4-4 7-8 8.500M5.500 9.500C7 12 9 13.500 12 14.500M12.500 21 17 11l4.500 10M14.200 17.500h5.600"/>',
    lock: '<rect x="5" y="10.500" width="14" height="10" rx="2"/><path d="M8 10.500V8a4 4 0 0 1 8 0v2.500M12 14v3"/>',
    bolt: '<path d="M13 2.500 5.500 13.500H11l-1 8 8.500-12H13z"/>',
    mask: '<path d="M3 5.500c3 1.500 6 .500 9 .500s6 1 9-.500c0 8.500-3 13.500-9 13.500S3 14 3 5.500z"/><path d="M7 11h3M14 11h3M9 15c2 1.300 4 1.300 6 0"/>',
    team: '<circle cx="8.500" cy="8" r="3"/><circle cx="17" cy="9.500" r="2.500"/><path d="M3 20c0-4 2.500-6 5.500-6s5.500 2 5.500 6M15 14.500c3.500-.8 6.500 1 6.500 5"/>',
    target: '<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="4.500"/><circle cx="12" cy="12" r=".8"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.500 9.500a2.500 2.500 0 1 1 3.800 2.100c-.9.600-1.300 1.100-1.300 2.200M12 17.200v.01"/>',
    medal: '<circle cx="12" cy="15" r="5.500"/><path d="M9 10.500 6 3h4l2 5 2-5h4l-3 7.500"/>',
    home: '<path d="M3.500 11 12 3.500 20.500 11M5.500 10v10h13V10M10 20v-6h4v6"/>',
    retry: '<path d="M4.500 12a7.500 7.500 0 1 0 7.500-7.500H8M10.500 2 8 4.500 10.500 7"/>',
    play: '<path d="M7.500 4.500 19.500 12l-12 7.500z" fill="currentColor"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="m15.800 8.200-2.300 5.300-5.300 2.300 2.300-5.300z"/>',
    cctv: '<path d="M3 7.500 17 4l1.700 6.200-13 3.500zM18.500 7.500l3-.8v4l-2.200-.3M9 13v4H4M4 14.500v7"/>',
    micro: '<path d="M5 21h14M8 17.500h8a5.500 5.500 0 0 0-1-9.500M8 4.500 12 3l3.500 8.500-4 1.500zM10.500 13l.8 2.200"/>',
    foot: '<path d="M8 3c2.800 0 3.800 2.800 3.400 5.600S10 13 10 15H6c0-2-1.600-3.800-1.600-7S5.400 3 8 3zM6 17.500h4V19a2 2 0 0 1-4 0zM16.500 7c2.600 0 3.100 2 3.100 4.600S18 16.500 18 18.500h-4c0-2-1.400-3.200-1.400-6"/>',
    phone: '<rect x="7" y="2.500" width="10" height="19" rx="2.500"/><path d="M11 18.500h2"/>',
    pen: '<path d="m4 20 4-1L20 7l-3-3L5 16zM14 7l3 3M12 20h8"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.500 7 8.500 6 8.500-6"/>',
    cuffs: '<circle cx="6.500" cy="15.500" r="4.500"/><circle cx="17.500" cy="15.500" r="4.500"/><path d="M8.500 11.500 10 6.500h4l1.500 5M10 6.500V4.500h4v2"/>',
    paw: '<circle cx="6.500" cy="9.500" r="1.800"/><circle cx="12" cy="6.500" r="1.800"/><circle cx="17.500" cy="9.500" r="1.800"/><path d="M12 11.500c-2.800 0-5.500 3.800-4.500 6.400s2.800 1.600 4.500 1.600 3.500 1 4.500-1.600-1.700-6.400-4.500-6.400z"/>',
    check: '<path d="m4.500 12.500 5 5 10-11"/>',
    cross: '<path d="m6 6 12 12M18 6 6 18"/>',
    eye: '<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="2.800"/>',
    scale: '<path d="M12 4v16M7.500 20h9M4 7h16M6 7l-3 6.500h6zM18 7l-3 6.500h6z"/>',
    search: '<circle cx="10.500" cy="10.500" r="6.500"/><path d="m15.500 15.500 5 5"/>',
    flame: '<path d="M12 3c1 3.500 6 5.500 6 10.500a6 6 0 0 1-12 0c0-2.500 1.200-4 2.500-5 .2 1.800 1 2.700 2 3C10 8.500 10.500 5.500 12 3z"/>',
    clock: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4.500l3 1.500M9.500 2.500h5"/>',
    museum: '<path d="M3 9 12 3.500 21 9H3zM5.500 9v8M10 9v8M14 9v8M18.500 9v8M3.500 20h17M4.500 17h15"/>',
    grad: '<path d="m2.500 9 9.500-4.500L21.500 9 12 13.500zM6.500 11v5c3 2.500 8 2.500 11 0v-5M21.500 9v6"/>',
    crown: '<path d="m4 17-1-10 5 4 4-6 4 6 5-4-1 10zM4.500 20h15"/>',
    star: '<path d="m12 3 2.7 5.6 6.1.9-4.400 4.300 1 6.100L12 17l-5.400 2.900 1-6.100-4.400-4.300 6.100-.9z"/>',
    run: '<circle cx="15" cy="4.500" r="2"/><path d="m9 8 4-.5 2.500 4 3.500 1M13 7.500 10.500 14l4 2.500-1 5M10.500 14l-2 4H4"/>',
    warn: '<path d="M12 3.500 22 20H2zM12 10v4.500M12 17.500v.01"/>',
    door: '<path d="M6 21V3.500h12V21M3.500 21h17M14.500 12v.01"/>',
    bulb: '<path d="M9 17.500h6M10 21h4M12 3a6 6 0 0 0-3.500 11c.8.7 1 1.500 1 2h5c0-.5.2-1.300 1-2A6 6 0 0 0 12 3z"/>',
  };
  function ic(name, cls) {
    return `<svg class="ic${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${IC[name] || ''}</svg>`;
  }

  /* ---------- stolen items (100x100), shown on a velvet display ---------- */
  const spark = (x, y, s) => `<path d="M${x} ${y - s}q${s * 0.18} ${s * 0.82} ${s} ${s}q${-s * 0.82} ${s * 0.18} ${-s} ${s}q${-s * 0.18} ${-s * 0.82} ${-s} ${-s}q${s * 0.82} ${-s * 0.18} ${s} ${-s}z" fill="#fff6c8"/>`;
  const ITEMS = {
    mask: '<path d="M50 9C33 9 25 21 25 36l-8 40h19l4-9h20l4 9h19l-8-40C75 21 67 9 50 9z" fill="#e2a82f"/>'
      + '<path d="M28 30h9M26 39h10M24 48h12M22 57h13M20 66h15M72 30h-9M74 39H64M76 48H64M78 57H65M80 66H65" stroke="#2a4f9a" stroke-width="4"/>'
      + '<path d="M35 27q15-9 30 0v19q-3 17-15 20-12-3-15-20z" fill="#f8cf66"/>'
      + '<path d="M38 37q6-4 11 0M51 37q5-4 11 0" stroke="#2a4f9a" stroke-width="2.500" fill="none"/>'
      + '<path d="M39 43q5-4 9 0-5 3-9 0zM52 43q4-4 9 0-4 3-9 0z" fill="#221d26"/><path d="M39 43h-4M61 43h4" stroke="#221d26" stroke-width="1.500"/>'
      + '<path d="M50 44v9h-3M45 58q5 3 10 0" stroke="#a9731d" stroke-width="2" fill="none" stroke-linecap="round"/>'
      + '<rect x="46" y="65" width="8" height="14" rx="3" fill="#2a4f9a"/><path d="M46 70h8M46 74h8" stroke="#f8cf66" stroke-width="1.500"/>'
      + '<path d="M50 10c-5 4-4 9 0 13 4-4 5-9 0-13z" fill="#c2481f"/>',
    pearl: '<path d="M14 58C14 34 30 18 50 18s36 16 36 40L50 70z" fill="#e79a86"/>'
      + '<path d="M50 70 20 46M50 70 32 28M50 70V19M50 70l18-42M50 70l30-24" stroke="#c4705f" stroke-width="2.500"/>'
      + '<path d="M14 62q36 30 72 0l-6 14q-30 18-60 0z" fill="#f2b9a4"/><path d="M14 62q36 30 72 0" stroke="#c4705f" stroke-width="2" fill="none"/>'
      + '<circle cx="50" cy="60" r="17" fill="#f6efe4"/><path d="M36 66a17 17 0 0 0 30 3 20 20 0 0 1-30-3z" fill="#cdbfd4"/>'
      + '<circle cx="43" cy="53" r="5" fill="#fff"/><circle cx="54" cy="49" r="2" fill="#fff"/>',
    necklace: '<path d="M22 78c0-20 12-22 16-30V34h24v14c4 8 16 10 16 30z" fill="#3a2a3f"/>'
      + '<path d="M32 30q2 30 18 34 16-4 18-34" stroke="#f2c14e" stroke-width="4" fill="none"/>'
      + [[33, 37], [35, 45], [39, 53], [44, 60], [67, 37], [65, 45], [61, 53], [56, 60]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.200" fill="#dff6ff" stroke="#7fc8e8" stroke-width="1"/>`).join('')
      + '<path d="m50 60 9 11-9 15-9-15z" fill="#3ad1c8"/><path d="m50 60 4 11-4 15-4-15z" fill="#8ef0ea"/><path d="M41 71h18" stroke="#fff" stroke-width="1"/>',
    brush: '<path d="M18 68c2-14 20-8 24-18s20-6 24-18" stroke="#d23a3f" stroke-width="6" fill="none" stroke-linecap="round"/>'
      + '<path d="M16 76c14-2 16-12 30-10s18-10 34-6" stroke="#3a6fd0" stroke-width="5" fill="none" stroke-linecap="round"/>'
      + '<g transform="rotate(40 50 45)"><rect x="46" y="4" width="8" height="50" rx="4" fill="#f2c14e"/><rect x="47.500" y="6" width="2.500" height="46" fill="#ffe9a8"/><rect x="44" y="54" width="12" height="12" rx="1.500" fill="#c9ccd4"/><path d="M44 58h12M44 62h12" stroke="#8a8f9c" stroke-width="1.200"/><path d="M44 66h12c3 10-2 18-6 22-4-4-9-12-6-22z" fill="#7a4b25"/><path d="M47 80c1 3 2 5 3 8 1-3 2-5 3-8-2 2-4 2-6 0z" fill="#d23a3f"/></g>',
    keris: '<path d="M50 6c9 7-6 11 1 18s-8 11-1 18-7 10-2 16h10c4-7-4-9 1-16s-6-11 0-18-8-11-9-18z" fill="#aab4c0"/>'
      + '<path d="M50 8c4 8-4 12 1 18s-5 11 0 17-4 9-1 15" stroke="#5f6b78" stroke-width="1.800" fill="none"/>'
      + '<path d="M36 58c8-4 22-3 30 0l-3 6c-8-2-16-2-24 0z" fill="#d9a62e"/>'
      + '<path d="M45 64h11c1 8-1 12 4 18-4 5-13 5-16 1 3-6 1-11 1-19z" fill="#6b3b1f"/><path d="M48 68c1 6 0 10-1 13" stroke="#8f5a32" stroke-width="2" fill="none"/>'
      + '<circle cx="50.500" cy="66" r="2" fill="#f8dc7a"/>',
    mask2: '<path d="M26 34c0-18 12-26 24-26s24 8 24 26l4 10-6-2c-1 24-12 36-22 36S29 66 28 42l-6 2z" fill="#1f1a22"/>'
      + '<path d="M32 33c4-6 12-8 18-8s14 2 18 8c1 24-8 40-18 40S31 57 32 33z" fill="#f7f1e6"/>'
      + '<path d="M28 27c10-10 34-10 44 0l-4 6c-10-7-26-7-36 0z" fill="#e2a82f"/><path d="m50 8 6 14-6 6-6-6z" fill="#e2a82f"/><circle cx="50" cy="20" r="3" fill="#c73b3b"/>'
      + '<path d="M37 44q6-5 11 0M52 44q5-5 11 0" stroke="#221d26" stroke-width="2.500" fill="none" stroke-linecap="round"/>'
      + '<path d="M38 48q5 2 9 0M53 48q4 2 9 0" stroke="#221d26" stroke-width="1.800" fill="none"/>'
      + '<path d="M50 48q-1 8 3 9" stroke="#c9a58a" stroke-width="2" fill="none"/>'
      + '<path d="M43 63q7 6 14 0-3-3-7-1-4-2-7 1z" fill="#c2303a"/><circle cx="37" cy="56" r="3.500" fill="#f2b0a8"/><circle cx="63" cy="56" r="3.500" fill="#f2b0a8"/>',
    meteorite: '<path d="M24 56 27 34l17-13 21 4 13 17-4 22-19 13-22-5z" fill="#4a3f38"/>'
      + '<path d="m27 34 22 10 16-19M49 44l-5 20 10 13M49 44l25 20M44 64l-20-8" stroke="#ff9a3a" stroke-width="3" fill="none" stroke-linejoin="round"/>'
      + '<path d="m27 34 17-13 5 23z" fill="#6a5a4e"/><path d="m65 25 13 17-29 2z" fill="#5c4e44"/>'
      + '<circle cx="40" cy="52" r="3" fill="#ffd166"/><circle cx="62" cy="57" r="2.500" fill="#ffd166"/>' + spark(20, 22, 8) + spark(82, 66, 6),
    tooth: '<path d="M33 24c8-10 28-12 36-2 1 12-4 24-11 36-5 9-9 17-18 22 4-10 1-18-2-28-3-9-7-18-5-28z" fill="#efe2c2"/>'
      + '<path d="M33 24c8-10 28-12 36-2-2 7-8 10-18 10s-18-2-18-8z" fill="#a98a5c"/>'
      + '<path d="M62 33c0 16-8 28-16 40" stroke="#c9b48a" stroke-width="3" fill="none" stroke-linecap="round"/>'
      + '<path d="M40 36c1 9 4 15 5 24" stroke="#fff9ea" stroke-width="3.500" fill="none" stroke-linecap="round"/>'
      + '<path d="m65 40 4 2-5 1zM61 50l4 2-5 1zM56 60l4 2-5 1z" fill="#c9b48a"/>',
    crown: '<path d="m18 68-4-40 19 18 17-30 17 30 19-18-4 40z" fill="#f2c14e"/>'
      + '<path d="m50 16 17 30 19-18-4 40H50z" fill="#d9a030"/>'
      + '<rect x="18" y="66" width="64" height="12" rx="3" fill="#b8862b"/>'
      + '<path d="M22 58q7-9 14 0t14 0 14 0 14 0" stroke="#3ad1c8" stroke-width="3.500" fill="none" stroke-linecap="round"/>'
      + '<circle cx="14" cy="27" r="4.500" fill="#f6efe4"/><circle cx="86" cy="27" r="4.500" fill="#f6efe4"/><circle cx="50" cy="15" r="5.500" fill="#f6efe4"/>'
      + '<path d="m50 40 7 9-7 11-7-11z" fill="#2f66d0"/><circle cx="30" cy="72" r="3.500" fill="#e0304a"/><circle cx="50" cy="72" r="3.500" fill="#3ad1c8"/><circle cx="70" cy="72" r="3.500" fill="#e0304a"/>',
  };
  function item(id, cls) {
    return `<svg class="item-art${cls ? ' ' + cls : ''}" viewBox="0 0 100 100" aria-hidden="true" focusable="false">`
      + '<circle cx="50" cy="46" r="46" fill="#ffe2aa" opacity=".10"/><circle cx="50" cy="46" r="34" fill="#ffe2aa" opacity=".12"/>'
      + '<ellipse cx="50" cy="93" rx="36" ry="5" fill="#000" opacity=".35"/>'
      + '<path d="M22 81h56l7 11H15z" fill="#5a1f2a"/><path d="M22 81h56v3.500H22z" fill="#8a3242"/>'
      + (ITEMS[id] || ITEMS.crown) + spark(82, 20, 7) + spark(17, 44, 4.5) + '</svg>';
  }

  /* ---------- exhibit pictures (64x64 medallions) ---------- */
  const EX = {
    komodo_dragon: ['#3f6a3a', '<path d="M8 42c8-1 10-9 18-12s18-6 26-2l6 5-7 3c-6 0-9 4-16 5s-17 0-27 1z" fill="#a7a878"/><path d="M22 37l-4 9 6 1M38 39l2 9 6-1" stroke="#8a8a5c" stroke-width="4" fill="none" stroke-linecap="round"/><path d="m58 33 7-2-4 3 3 3z" fill="#f2a03a"/><circle cx="49" cy="30" r="2" fill="#1b1b1b"/>'],
    rafflesia: ['#24502a', '<g fill="#c73b34"><ellipse cx="32" cy="17" rx="10" ry="11"/><ellipse cx="47" cy="28" rx="11" ry="10" transform="rotate(20 47 28)"/><ellipse cx="42" cy="46" rx="10" ry="11" transform="rotate(-30 42 46)"/><ellipse cx="22" cy="46" rx="10" ry="11" transform="rotate(30 22 46)"/><ellipse cx="17" cy="28" rx="11" ry="10" transform="rotate(-20 17 28)"/></g><circle cx="32" cy="33" r="10" fill="#5a1714"/><circle cx="32" cy="33" r="5" fill="#e8a030"/><g fill="#f6e2d0"><circle cx="32" cy="14" r="1.800"/><circle cx="48" cy="27" r="1.800"/><circle cx="43" cy="49" r="1.800"/><circle cx="20" cy="48" r="1.800"/><circle cx="14" cy="27" r="1.800"/></g>'],
    orangutan: ['#2f5a48', '<circle cx="12" cy="32" r="6" fill="#a4511f"/><circle cx="52" cy="32" r="6" fill="#a4511f"/><path d="M32 8c14 0 20 12 20 24S45 56 32 56 12 44 12 32 18 8 32 8z" fill="#c2641f"/><ellipse cx="32" cy="34" rx="14" ry="16" fill="#e2a878"/><ellipse cx="32" cy="42" rx="11" ry="8" fill="#d0905c"/><circle cx="26" cy="29" r="2.600" fill="#221a16"/><circle cx="38" cy="29" r="2.600" fill="#221a16"/><path d="M29 39h.1M35 39h.1M26 45q6 4 12 0" stroke="#6a3a1c" stroke-width="2.500" fill="none" stroke-linecap="round"/>'],
    zoos_debate: ['#6a5a2a', '<path d="M18 56c0-14 6-22 10-28l-2-16 9 8c10 1 18 14 19 24l-6 5-10-6c-2 4 0 9 2 13z" fill="#f4f1ea"/><path d="m29 25 9 5M25 32l10 6M22 40l12 4M21 48h13M36 20l7 8M45 29l3 6" stroke="#222" stroke-width="3.500" stroke-linecap="round"/><circle cx="40" cy="31" r="2" fill="#222"/><path d="M50 43l4-4" stroke="#222" stroke-width="3" stroke-linecap="round"/>'],
    mary_anning: ['#5a4a6a', '<circle cx="32" cy="32" r="22" fill="#d8c8a0"/><path d="M32 32c3 0 4-3 2-5s-8-1-8 5 6 11 13 9 11-11 6-18S30 12 21 19s-10 22-1 29" fill="none" stroke="#7a6438" stroke-width="3" stroke-linecap="round"/><path d="m21 19 5 6M38 13l-2 8M52 27l-8 3M45 45l-6-5M28 52l3-9M13 37l10-2" stroke="#7a6438" stroke-width="2"/>'],
    sue_trex: ['#7a3b22', '<path d="M8 26 40 12q16 1 18 14l-2 10-24 3-20-3z" fill="#efe6cf"/><path d="m14 40 40-2-6 12-24 2z" fill="#d3c6a2"/><circle cx="43" cy="23" r="5" fill="#3a2a22"/><ellipse cx="27" cy="27" rx="6" ry="3.500" fill="#3a2a22"/><path d="m15 36 3 6 3-6 3 6 3-6 3 6 3-6 3 6 3-6 3 6 3-6 3 6 3-6" fill="#fff"/>'],
    dino_extinction: ['#1f2a50', '<path d="M6 6 36 26 26 36z" fill="#ff8a3a"/><path d="M10 4 40 24l-4 4zM4 14l24 22-6 2z" fill="#ffd166"/><circle cx="36" cy="34" r="11" fill="#8a6a54"/><circle cx="33" cy="31" r="3" fill="#6a4e3c"/><circle cx="40" cy="38" r="2" fill="#6a4e3c"/><path d="M4 56q28-18 56 0v4H4z" fill="#3a7a5a"/><g fill="#fff"><circle cx="52" cy="10" r="1.500"/><circle cx="56" cy="28" r="1"/><circle cx="14" cy="44" r="1"/></g>'],
    fossil_cast: ['#8a5a3a', '<circle cx="32" cy="34" r="23" fill="#e8d8b8"/><path d="M32 18c11 0 18 11 17 19-4 5-10 7-17 7s-13-2-17-7c-1-8 6-19 17-19z" fill="#c9ab80"/><path d="M32 18v26M24 20l8 24M40 20l-8 24M18 27l14 17M46 27 32 44" stroke="#8a6a44" stroke-width="2.200" fill="none"/><path d="M26 44h12l-2 6h-8z" fill="#8a6a44"/>'],
    tutankhamun_tomb: ['#4a3a1a', '<path d="M10 58V14h44v44z" fill="#c8a26a"/><path d="M14 22h36M14 30h36M14 38h36M14 46h36" stroke="#9a7a48" stroke-width="2"/><path d="M22 58V30l10-6 10 6v28z" fill="#160f08"/><path d="m32 34 12 24H20z" fill="#ffd166" opacity=".55"/><circle cx="32" cy="42" r="4" fill="#ffe9a8"/><path d="M26 16h12l-6 6z" fill="#2a4f9a"/>'],
    great_pyramid: ['#3a7ab0', '<circle cx="48" cy="15" r="7" fill="#ffe28a"/><path d="M4 52 27 18l23 34z" fill="#e2bd74"/><path d="M27 18l23 34H33z" fill="#b8914c"/><path d="M34 52 46 34l14 18z" fill="#d4ac62"/><path d="M2 52h60v8H2z" fill="#c8a058"/><path d="M15 40h20M11 46h28" stroke="#b8914c" stroke-width="1.500"/>'],
    mummification: ['#5a2a3a', '<path d="M20 26h24l-3 30a9 9 0 0 1-9 5 9 9 0 0 1-9-5z" fill="#e8d8b8"/><path d="M20 26h24v6H20z" fill="#2a4f9a"/><path d="M22 26c0-8 4-18 10-18s10 10 10 18z" fill="#c8a26a"/><path d="M26 17h4M34 17h4M28 22h8" stroke="#2a1a10" stroke-width="2.200" stroke-linecap="round"/><path d="M27 40h10M32 40v12M27 46h10" stroke="#a9731d" stroke-width="2.200"/>'],
    hieroglyphs: ['#6a5230', '<path d="M12 10q20-6 40 0l-2 46q-18 4-36 0z" fill="#dcc394"/><g stroke="#5a3a1c" stroke-width="2.400" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M19 20q5-6 10 0-5 6-10 0zM24 26v4M37 15v12M37 15q8 0 4 6h-4"/><path d="M19 38l3-4 3 4 3-4 3 4M38 34h9l-4 8h-5M20 48h10M25 44v9M37 50q5-7 10 0"/></g>'],
    lake_toba: ['#1f4a6a', '<circle cx="47" cy="14" r="6" fill="#ffe9a8"/><path d="M4 30 18 14l12 16 10-10 20 12z" fill="#3a6a44"/><path d="M4 30h56v26H4z" fill="#2a8ac0"/><ellipse cx="42" cy="34" rx="12" ry="4" fill="#4a7a3a"/><path d="M13 46c6-7 17-7 23 0-6 7-17 7-23 0z" fill="#f2b830"/><path d="m36 46 9-6v12z" fill="#e2a020"/><circle cx="19" cy="44" r="1.800" fill="#1b1b1b"/><path d="M8 38h10M40 54h14" stroke="#9ad8f0" stroke-width="2" stroke-linecap="round"/>'],
    roro_jonggrang: ['#3a2a58', '<circle cx="50" cy="14" r="6" fill="#f4ecd8"/><g fill="#a8a294"><path d="M32 6l6 14h-12zM24 20h16l3 14H21zM18 34h28l3 14H15zM10 48h44v10H10z"/><path d="M12 30l4 8H8zM52 30l4 8h-8zM8 38h8v10H8zM48 38h8v10h-8z"/></g><path d="M28 58V44a4 4 0 0 1 8 0v14z" fill="#2a2430"/><path d="M26 27h12M22 41h20" stroke="#7a7468" stroke-width="2"/>'],
    borobudur: ['#4a6a80', '<g fill="#a8a294"><path d="M6 46h52v10H6zM12 37h40v9H12zM18 29h28v8H18z"/><path d="M26 29a6 8 0 0 1 12 0zM16 37a4 5 0 0 1 8 0zM40 37a4 5 0 0 1 8 0zM8 46a4 5 0 0 1 8 0zM48 46a4 5 0 0 1 8 0z"/><path d="M31 9h2v13h-2z"/></g><path d="M6 46h52M12 37h40" stroke="#6a6458" stroke-width="2"/>'],
    batik_tulis: ['#24365f', '<rect x="10" y="12" width="36" height="40" rx="2" fill="#8a4a24"/><g stroke="#f0d49a" stroke-width="2" fill="none"><circle cx="19" cy="22" r="5"/><circle cx="37" cy="22" r="5"/><circle cx="28" cy="32" r="5"/><circle cx="19" cy="42" r="5"/><circle cx="37" cy="42" r="5"/></g><path d="M58 14 46 36" stroke="#c8965a" stroke-width="5" stroke-linecap="round"/><path d="M41 36h12l-3 8h-7z" fill="#d98a3a"/><path d="M44 43l-6 6" stroke="#d98a3a" stroke-width="3" stroke-linecap="round"/>'],
    raden_saleh_diponegoro: ['#5a2028', '<rect x="8" y="10" width="48" height="44" fill="#c9a227"/><rect x="12" y="14" width="40" height="36" fill="#8aa8c8"/><path d="M12 38h40v12H12z" fill="#7a6a50"/><path d="M27 50V32q5-6 10 0v18z" fill="#f4f0e6"/><circle cx="32" cy="24" r="5" fill="#d29a6c"/><path d="M26 22q6-9 12 0z" fill="#f4f0e6"/><path d="M16 50V36h7v14zM43 50V34h7v16z" fill="#2a3a5a"/><circle cx="19.500" cy="32" r="3.500" fill="#f0c8a8"/><circle cx="46.500" cy="30" r="3.500" fill="#f0c8a8"/>'],
    starry_night: ['#1e3a7a', '<circle cx="48" cy="15" r="8" fill="#f2d04e"/><circle cx="51" cy="13" r="7" fill="#1e3a7a"/><path d="M6 24c10-10 22-6 22 2s-12 8-10 0 14-10 24-4 8 16 18 10" stroke="#8fc0f8" stroke-width="3.500" fill="none" stroke-linecap="round"/><g fill="#f2d04e"><circle cx="12" cy="12" r="2.500"/><circle cx="28" cy="10" r="2"/><circle cx="56" cy="34" r="2"/></g><path d="M6 58c6-10 2-22 8-34 6 12 2 24 8 34z" fill="#122014"/><path d="M22 58v-9l6-5 6 5v-5l4-8 4 8v5l6-4 6 6v7z" fill="#2a2440"/><path d="M27 52h3v3h-3zM46 52h3v3h-3z" fill="#ffd166"/>'],
    mona_lisa_found: ['#4a4438', '<path d="M9 9h46v46H9z" fill="#efe6cf"/><path d="M13 13h38v5H13z" fill="#2a2418"/><rect x="22" y="22" width="20" height="24" fill="#6a7a5a" stroke="#c9a227" stroke-width="2.500"/><path d="M26 46q0-12 6-12t6 12z" fill="#3a2a22"/><circle cx="32" cy="31" r="5" fill="#e2b28a"/><path d="M26.500 31q0-8 5.500-8t5.500 8l-2 1q0-5-3.500-5t-3.500 5z" fill="#2a1a12"/><path d="M13 23h5M13 28h5M13 33h5M46 23h5M46 28h5M46 33h5M13 50h38" stroke="#8a8070" stroke-width="2"/>'],
    affandi: ['#2f6a5a', '<g transform="rotate(35 32 30)"><path d="M24 8h16l-3 30H27z" fill="#e8e4da"/><path d="M24 8h16v4H24z" fill="#9aa0ac"/><path d="M26 20h12l-1 10H27z" fill="#d23a3f"/><path d="M29 38h6v6h-6z" fill="#8a8f9c"/></g><path d="M20 45c-6 6-14 3-12 10s14 3 22 5 24 2 22-5-14-2-18-8" stroke="#f2b830" stroke-width="5.500" fill="none" stroke-linecap="round"/>'],
    krakatoa: ['#3a2438', '<circle cx="24" cy="15" r="9" fill="#8a7a8a"/><circle cx="36" cy="11" r="10" fill="#a0909c"/><circle cx="46" cy="18" r="8" fill="#8a7a8a"/><path d="M8 50 25 26h14l17 24z" fill="#5a4038"/><path d="M25 26h14l-3 6 2 10-6-6-4 12-2-14z" fill="#ff6a2a"/><path d="M28 26q4-8 8 0z" fill="#ffd166"/><path d="M4 50q7-5 14 0t14 0 14 0 14 0v10H4z" fill="#2a8ac0"/>'],
    apollo11: ['#14182e', '<circle cx="50" cy="13" r="7" fill="#3f7fd0"/><path d="M46 10q4 1 3 5 3-1 5 2" stroke="#4caa5a" stroke-width="3" fill="none"/><path d="M2 54q30-14 60 0v8H2z" fill="#a8a8b0"/><ellipse cx="16" cy="55" rx="6" ry="2" fill="#86868e"/><path d="M20 26h24v12H20z" fill="#e8c048"/><path d="M24 14h16l4 12H20z" fill="#c8ccd6"/><rect x="28" y="17" width="8" height="6" fill="#2a3a5a"/><path d="M22 38 14 50M42 38l8 12M32 38v8M10 50h8M46 50h8" stroke="#d8dce6" stroke-width="3" stroke-linecap="round"/>'],
    museum_telescope: ['#24204a', '<g fill="#fff"><circle cx="12" cy="14" r="1.500"/><circle cx="52" cy="40" r="1.200"/><circle cx="30" cy="8" r="1"/></g><circle cx="49" cy="15" r="8" fill="#f4ecd8"/><circle cx="46" cy="13" r="2" fill="#c8c0a8"/><g transform="rotate(-32 28 30)"><rect x="10" y="24" width="34" height="12" rx="3" fill="#d8d0c0"/><rect x="42" y="22" width="8" height="16" rx="2" fill="#c9a227"/><rect x="6" y="26" width="6" height="8" fill="#8a8f9c"/></g><path d="M28 34 17 58M28 34l11 24M28 34v24" stroke="#c9a227" stroke-width="3" stroke-linecap="round"/>'],
    pluto_debate: ['#101428', '<g fill="#fff"><circle cx="10" cy="12" r="1.500"/><circle cx="52" cy="10" r="1.200"/><circle cx="56" cy="44" r="1.500"/><circle cx="12" cy="50" r="1"/></g><circle cx="30" cy="34" r="18" fill="#d8b890"/><path d="M26 38c0-6 6-7 8-3 2-4 9-2 7 4l-7 9z" fill="#f4e4cc"/><circle cx="23" cy="26" r="4" fill="#b8926a"/><circle cx="50" cy="22" r="6" fill="#9a9aa8"/><path d="M38 6q3-4 8-2t1 6l-3 2v3M44 20v.1" stroke="#ffd166" stroke-width="3" fill="none" stroke-linecap="round" transform="translate(-24 0)"/>'],
    closing_notice: ['#7a2433', '<path d="M12 26h10l22-13v38L22 38H12z" fill="#f4f0e6"/><path d="M15 38h9l4 16h-9z" fill="#c9a227"/><rect x="8" y="24" width="7" height="16" rx="3" fill="#c9a227"/><path d="M49 22q6 10 0 20M55 17q10 15 0 30" stroke="#ffd166" stroke-width="3.500" fill="none" stroke-linecap="round"/>'],
    museum_history: ['#3a5a7a', '<path d="M6 24 32 8l26 16z" fill="#e8dcc0"/><circle cx="32" cy="18" r="3.500" fill="#7a1424"/><path d="M9 24h46v4H9z" fill="#c8b890"/><path d="M13 28h6v22h-6zM25 28h6v22h-6zM37 28h6v22h-6zM47 28h6v22h-6z" fill="#e8dcc0"/><path d="M6 50h52v5H6zM4 55h56v4H4z" fill="#c8b890"/>'],
    why_visit_museums: ['#2a5a48', '<path d="M4 24 32 12l28 12-28 12z" fill="#24262e"/><path d="M16 31v13c8 8 24 8 32 0V31l-16 7z" fill="#383b46"/><path d="M52 27v16" stroke="#ffd166" stroke-width="3" stroke-linecap="round"/><path d="m49 42 3 12 3-12z" fill="#ffd166"/><circle cx="32" cy="24" r="3" fill="#ffd166"/>'],
  };
  function exhibit(id, cls) {
    const [bg, art] = EX[id] || EX.museum_history;
    return `<svg class="ex-art${cls ? ' ' + cls : ''}" viewBox="0 0 64 64" aria-hidden="true" focusable="false"><rect width="64" height="64" rx="12" fill="${bg}"/>${art}<rect x="1" y="1" width="62" height="62" rx="11" fill="none" stroke="#c9a227" stroke-width="2"/></svg>`;
  }

  /* ---------- detective rank insignia ---------- */
  const RANK_COL = ['#6fa36a', '#4a98e0', '#7a6ae0', '#d98a2a', '#d0603a', '#c9a227', '#b44aa8', '#e2b830'];
  function rank(k, cls) {
    const chevron = (y) => `<path d="M21 ${y}l11 8 11-8" stroke="#fff" stroke-width="4.500" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    const star = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" d="m0-9 2.600 5.400 6 .9-4.300 4.200 1 6L0 4.600l-5.300 2.900 1-6-4.300-4.200 6-.9z" fill="#fff"/>`;
    const glyph = [
      '<circle cx="29" cy="28" r="9" fill="none" stroke="#fff" stroke-width="4"/><path d="m36 35 8 8" stroke="#fff" stroke-width="5" stroke-linecap="round"/>',
      chevron(26),
      chevron(20) + chevron(31),
      chevron(16) + chevron(26) + chevron(36),
      star(32, 30, 1.6),
      star(23, 30, 1.1) + star(41, 30, 1.1),
      star(32, 21, 1.1) + star(22, 37, 1) + star(42, 37, 1),
      '<path d="m18 40-3-20 10 8 7-13 7 13 10-8-3 20z" fill="#fff"/><path d="M19 45h26" stroke="#fff" stroke-width="4" stroke-linecap="round"/>',
    ][k] || '';
    return `<svg class="rank-art${cls ? ' ' + cls : ''}" viewBox="0 0 64 64" aria-hidden="true" focusable="false"><path d="M32 3 57 12v19c0 15-11 25-25 30C18 56 7 46 7 31V12z" fill="${RANK_COL[k] || RANK_COL[0]}"/><path d="M32 3 57 12v19c0 15-11 25-25 30z" fill="#000" opacity=".16"/><path d="M32 8 52 15.500V31c0 12-8.500 20-20 24.500C20.500 51 12 43 12 31V15.500z" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="2"/>${glyph}</svg>`;
  }

  /* ---------- badges: medal with an icon ---------- */
  const BADGE = {
    first: ['search', '#3a7bd0'], flawless: ['star', '#c9941f'], fire: ['flame', '#d0502a'], unstoppable: ['bolt', '#7a4ad0'],
    gotcha: ['scale', '#b02a40'], pursuit: ['run', '#2a8a6a'], sharp: ['cuffs', '#4a5a7a'], speed: ['clock', '#c2641f'],
    grammar: ['book', '#2f7a4a'], scholar: ['museum', '#8a6a3a'], cat: ['paw', '#3a3448'], liar: ['mask', '#8a2a6a'],
    g10: ['grad', '#2f8a50', 'X'], g11: ['grad', '#2a6ab0', 'XI'], g12: ['grad', '#b0522a', 'XII'], legend: ['crown', '#b8861f'],
  };
  function badge(id, locked, cls) {
    const [name, col, label] = BADGE[id] || BADGE.first;
    const fill = locked ? '#3a3f4e' : col;
    return `<svg class="badge-art${cls ? ' ' + cls : ''}" viewBox="0 0 64 64" aria-hidden="true" focusable="false">`
      + `<path d="M16 36 9 60l10-4 6 7 7-24zM48 36l7 24-10-4-6 7-7-24z" fill="${locked ? '#2c303c' : '#8a1f2e'}"/>`
      + `<circle cx="32" cy="28" r="26" fill="${locked ? '#565c6c' : '#f2c14e'}"/><circle cx="32" cy="28" r="21" fill="${fill}"/>`
      + `<g transform="translate(17.600 ${label ? 10 : 13.600}) scale(1.2)" fill="none" stroke="${locked ? '#9aa0b2' : '#fff'}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${IC[locked ? 'lock' : name]}</g>`
      + (label ? `<text x="32" y="45" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="900" font-size="11" fill="${locked ? '#9aa0b2' : '#fff'}">${label}</text>` : '')
      + '</svg>';
  }

  function stars(n, cls) {
    let h = `<span class="star-row${cls ? ' ' + cls : ''}" role="img" aria-label="${n} of 3 stars">`;
    for (let i = 0; i < 3; i++) h += `<svg class="st${i < n ? ' on' : ''}" viewBox="0 0 24 24" aria-hidden="true" style="--i:${i}">${IC.star}</svg>`;
    return h + '</span>';
  }

  /* ---------- title emblem: moon, museum, detective ---------- */
  function emblem() {
    return '<svg class="emblem" viewBox="0 0 320 170" aria-hidden="true" focusable="false">'
      + '<circle cx="160" cy="76" r="72" fill="#ffe9b0" opacity=".10"/><circle cx="160" cy="76" r="60" fill="#f6e6b8"/>'
      + '<circle cx="136" cy="56" r="9" fill="#e2cd94"/><circle cx="191" cy="90" r="13" fill="#e2cd94"/><circle cx="182" cy="44" r="5" fill="#e2cd94"/>'
      + '<g fill="#fff6d8"><circle class="tw" cx="28" cy="30" r="2"/><circle class="tw" cx="70" cy="66" r="1.500"/><circle class="tw" cx="262" cy="24" r="2"/><circle class="tw" cx="296" cy="78" r="1.500"/><circle class="tw" cx="44" cy="104" r="1.200"/></g>'
      + '<g fill="#232a44"><path d="M30 112 86 84l56 28zM178 112l56-28 56 28z"/><path d="M34 112h104v6H34zM182 112h104v6H182z"/><path d="M40 118h9v38h-9zM62 118h9v38h-9zM84 118h9v38h-9zM106 118h9v38h-9zM126 118h9v38h-9zM185 118h9v38h-9zM205 118h9v38h-9zM227 118h9v38h-9zM249 118h9v38h-9zM271 118h9v38h-9z"/><path d="M20 156h280v8H20zM6 164h308v6H6z"/></g>'
      + '<g fill="#ffd166" opacity=".8"><path d="M52 128h7v14h-7zM96 128h7v14h-7zM217 128h7v14h-7zM261 128h7v14h-7z"/></g>'
      + '<g fill="#0c0e18"><path d="M108 170c3-30 17-42 33-47l19 12 19-12c16 5 30 17 33 47z"/><path d="M137 84c0 26 9 42 23 42s23-16 23-42z"/><ellipse cx="160" cy="83" rx="46" ry="9"/><path d="M134 82c0-22 8-33 15-33 4 0 7 4 11 4s7-4 11-4c7 0 15 11 15 33z"/></g>'
      + '<path d="M134 75q26 8 52 0v7q-26 8-52 0z" fill="#7a1f2b"/>'
      + '<path d="m141 123 19 12-13 14zM179 123l-19 12 13 14z" fill="#232a44"/><path d="m155 138 5-3 5 3-3 20h-4z" fill="#7a1f2b"/>'
      + '<path d="M150 100q6-4 11 0" stroke="#f6e6b8" stroke-width="2.500" fill="none" stroke-linecap="round"/>'
      + '<g class="lens"><circle cx="190" cy="104" r="21" fill="#9ad4ff" opacity=".35"/><circle cx="190" cy="104" r="21" fill="none" stroke="#c9a227" stroke-width="6"/><path d="M205 120l22 24" stroke="#8a5a34" stroke-width="10" stroke-linecap="round"/><path d="M178 98q4-10 14-11" stroke="#fff" stroke-width="3.500" fill="none" stroke-linecap="round"/><ellipse cx="190" cy="106" rx="9" ry="6" fill="#fff"/><circle cx="191" cy="106" r="4.500" fill="#141826"/><circle cx="193" cy="104" r="1.500" fill="#fff"/></g>'
      + '</svg>';
  }

  /** Fill every element that has data-ic="name" with its icon (keeps the text label). */
  function mount(root) {
    (root || document).querySelectorAll('[data-ic]').forEach((e) => {
      if (e.dataset.mounted) return;
      e.dataset.mounted = '1';
      e.insertAdjacentHTML('afterbegin', ic(e.dataset.ic));
    });
  }

  return { ic, item, exhibit, rank, badge, stars, emblem, mount };
})();
