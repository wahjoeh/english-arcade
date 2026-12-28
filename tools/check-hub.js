#!/usr/bin/env node
/* Validates the avatar catalogue + hub wiring. Exits 1 on any failure.
   Usage: node tools/check-hub.js */
'use strict';
const fs = require('fs');
const path = require('path');
const { HUB, loadHub } = require('./load-avatar');

const errors = [];
const fail = (m) => errors.push(m);

let ctx;
try { ctx = loadHub(); } catch (e) { console.error('Could not load js/avatar.js: ' + e.stack); process.exit(1); }
const { AVATAR_CATALOG: CAT, AVATAR_SLOTS: SLOTS, DEFAULT_AVATAR: DEF, renderAvatar, normalizeAvatar } = ctx;

if (!Array.isArray(CAT) || !CAT.length) fail('AVATAR_CATALOG missing or empty');
if (!Array.isArray(SLOTS) || !SLOTS.length) fail('AVATAR_SLOTS missing');
if (typeof renderAvatar !== 'function') fail('renderAvatar missing');
if (errors.length) { errors.forEach((e) => console.error('✗ ' + e)); process.exit(1); }

const slotIds = SLOTS.map((s) => s.id);

/* ---- ids, slots, prices ---- */
const seen = new Set();
for (const it of CAT) {
  if (seen.has(it.id)) fail('duplicate id ' + it.id);
  seen.add(it.id);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(it.id)) fail('bad id format: ' + it.id);
  if (it.id.length > 40) fail('id too long: ' + it.id);
  if (!slotIds.includes(it.slot)) fail(it.id + ': unknown slot ' + it.slot);
  if (!Number.isInteger(it.price)) fail(it.id + ': price not an integer');
  else if (it.price !== 0 && (it.price < 3 || it.price > 60)) fail(it.id + ': price ' + it.price + ' outside 3–60');
  if (!it.name || typeof it.name !== 'string' || it.name.length > 40) fail(it.id + ': bad name');
  if (!Number.isInteger(it.sort)) fail(it.id + ': sort not an integer');
}

/* ---- per-slot rules ---- */
for (const s of slotIds) {
  const items = CAT.filter((i) => i.slot === s);
  const free = items.filter((i) => i.price === 0);
  if (free.length < 2) fail('slot ' + s + ' has only ' + free.length + ' free item(s) (need ≥2)');
}

/* ---- default avatar ---- */
for (const s of slotIds) {
  const v = DEF[s];
  const it = CAT.find((i) => i.id === v);
  if (!it) fail('DEFAULT_AVATAR.' + s + ' → unknown item ' + v);
  else if (it.slot !== s) fail('DEFAULT_AVATAR.' + s + ' → item from slot ' + it.slot);
  else if (it.price !== 0) fail('DEFAULT_AVATAR.' + s + ' → paid item ' + v);
}
Object.keys(DEF).forEach((k) => { if (!slotIds.includes(k)) fail('DEFAULT_AVATAR has unknown slot ' + k); });

/* ---- normalizeAvatar ---- */
const norm = normalizeAvatar({ hair: 'pet-cat', eyes: 'nope', top: 'top-hoodie', extra: 'x' });
if (norm.hair !== DEF.hair || norm.eyes !== DEF.eyes || norm.top !== 'top-hoodie' || 'extra' in norm) fail('normalizeAvatar does not sanitise correctly');

/* ---- rendering: every item, plus every item with a hijab, must give well-formed SVG ---- */
function wellFormed(svg) {
  const re = /<\/?([a-zA-Z][\w:-]*)((?:\s+[\w:-]+="[^"]*")*)\s*(\/?)>/g;
  const stack = [];
  let m, last = 0, text = '';
  while ((m = re.exec(svg))) {
    text += svg.slice(last, m.index); last = re.lastIndex;
    const [tag, name, , selfClose] = m;
    if (tag[1] === '/') { if (stack.pop() !== name) return 'mismatched </' + name + '>'; }
    else if (!selfClose) stack.push(name);
  }
  text += svg.slice(last);
  if (stack.length) return 'unclosed <' + stack.join('>, <') + '>';
  if (/[<>]/.test(text)) return 'stray < or > (malformed tag?)';
  return null;
}
function checkSvg(svg, label) {
  if (typeof svg !== 'string' || !svg.startsWith('<svg') || !svg.endsWith('</svg>')) return fail(label + ': not an SVG string');
  if (/undefined|NaN|\[object|null/.test(svg)) return fail(label + ': contains undefined/NaN/null');
  const wf = wellFormed(svg);
  if (wf) fail(label + ': ' + wf);
  const ids = [...svg.matchAll(/\sid="([^"]+)"/g)].map((x) => x[1]);
  if (new Set(ids).size !== ids.length) fail(label + ': duplicate element ids inside one SVG');
  for (const ref of svg.matchAll(/url\(#([^)]+)\)/g)) if (!ids.includes(ref[1])) fail(label + ': url(#' + ref[1] + ') has no definition');
}
let svgCount = 0, svgBytes = 0;
for (const it of CAT) {
  for (const base of [DEF, Object.assign({}, DEF, { hijab: 'hijab-white' })]) {
    const av = Object.assign({}, base, { [it.slot]: it.id });
    let svg;
    try { svg = renderAvatar(av, 120, { live: true, label: it.name }); } catch (e) { fail(it.id + ': renderAvatar threw ' + e.message); continue; }
    checkSvg(svg, it.id + (base.hijab !== 'hijab-none' ? ' (+hijab)' : ''));
    svgCount++; svgBytes += svg.length;
  }
}
// two avatars in one page must not share ids
const a1 = renderAvatar(DEF, 50), a2 = renderAvatar(DEF, 50);
if (a1.match(/id="([^"]+)"/)[1] === a2.match(/id="([^"]+)"/)[1]) fail('renderAvatar reuses element ids between calls');
// garbage input must not throw
try { checkSvg(renderAvatar(null, 40), 'null avatar'); checkSvg(renderAvatar({ skin: 42 }, 40, { viewBox: '60 66 80 80', decorative: true }), 'junk avatar'); }
catch (e) { fail('renderAvatar threw on junk input: ' + e.message); }

/* ---- games + index.html wiring ---- */
const games = ctx.HUB_GAMES || [];
const maxTotal = games.reduce((t, g) => t + g.maxStars, 0);
if (games.length !== 10) fail('expected 10 games, found ' + games.length);
const htmlPath = path.join(HUB, 'index.html');
const html = fs.existsSync(htmlPath) ? fs.readFileSync(htmlPath, 'utf8') : (fail('index.html missing'), '');
const order = ['shared/config.js', 'shared/games.js', 'shared/cloud.js', 'js/avatar.js', 'js/art.js', 'js/progress.js', 'js/hub.js'];
let pos = -1;
for (const src of order) {
  const i = html.indexOf('src="' + src + '?v=');
  if (i < 0) fail('index.html: missing <script src="' + src + '?v=…">');
  else if (i < pos) fail('index.html: ' + src + ' loaded out of order');
  else pos = i;
}
for (const m of html.matchAll(/(?:src|href)="((?:js|shared|css)\/[^"?]+|style\.css)(\?v=\d+)?"/g)) {
  if (!m[2]) fail('index.html: ' + m[1] + ' has no ?v= cache-buster');
  if (!fs.existsSync(path.join(HUB, m[1]))) fail('index.html: ' + m[1] + ' does not exist');
}

/* ---- hub art: every game has an original scene and emblem ---- */
const vm = require('vm');
for (const rel of ['js/art.js', 'js/progress.js']) vm.runInContext(fs.readFileSync(path.join(HUB, rel), 'utf8'), ctx, { filename: rel });
const ART = ctx.HUB_ART, PR = ctx.HUB_PROGRESS;
const seenIds = new Set();
for (const g of games) {
  if (!ART.scenes.includes(g.slug)) fail('art.js: no scene for ' + g.slug);
  for (const [kind, svg] of [['scene', ART.gameArt(g.slug)], ['emblem', ART.gameIcon(g.slug)]]) {
    checkSvg(svg, 'art ' + kind + ' ' + g.slug);
    for (const m of svg.matchAll(/\sid="([^"]+)"/g)) { if (seenIds.has(m[1])) fail('art: id reused ' + m[1]); seenIds.add(m[1]); }
  }
  checkSvg(ART.gameArt(g.slug), 'art second render ' + g.slug);
}
for (const n of ART.icons) checkSvg(ART.icon(n), 'icon ' + n);
for (const s of SLOTS) if (!ART.icons.includes(s.id)) fail('art.js: no icon for wardrobe slot ' + s.id);

/* ---- mission / streak / next game / shop target ---- */
const eq = (a, b, label) => { if (JSON.stringify(a) !== JSON.stringify(b)) fail('progress: ' + label + ' → ' + JSON.stringify(a) + ' ≠ ' + JSON.stringify(b)); };
const noon = (d) => new Date(2026, 11, d, 12).getTime();
const bests = (o) => Object.assign(Object.fromEntries(games.map((g) => [g.slug, 0])), o);
const st = PR.blank();
eq(PR.observe(st, bests({ 'recipe-rush': 5 }), {}, noon(1)).gained, 0, 'first look on a device gains nothing');
eq(PR.todayStars(st, bests({ 'recipe-rush': 8 }), noon(1)), 3, 'stars won today');
eq(PR.observe(st, bests({ 'recipe-rush': 8 }), {}, noon(1)).gained, 3, 'gain since last look');
eq(PR.observe(st, bests({ 'recipe-rush': 8 }), {}, noon(1)).gained, 0, 'not gained twice');
eq(PR.streak(st, noon(1)).count, 1, 'streak day one');
eq(PR.streak(st, noon(2)).count, 1, 'streak still alive the next morning');
eq(PR.streak(st, noon(3)).count, 0, 'streak ends after a missed day');
// next day: a save already updated today counts against yesterday's numbers
PR.observe(st, bests({ 'recipe-rush': 11 }), { 'recipe-rush': new Date(noon(2)).toISOString() }, noon(2));
eq(PR.todayStars(st, bests({ 'recipe-rush': 11 }), noon(2)), 3, 'play before opening Home still counts');
eq(PR.streak(st, noon(2)).count, 2, 'two-day streak');
eq(PR.streak(st, noon(2)).week.length, 7, 'week strip');
eq(PR.clean('junk').days, [], 'junk state is ignored');
eq(PR.clean({ grade: 'XYZ', days: ['nope', '2026-12-01'] }).days, ['2026-12-01'], 'bad days dropped');
const pick = (b, grade, state) => PR.nextGame(games, b, state || PR.blank(), {}, grade);
eq([pick(bests({}), 'SMP').game.slug, pick(bests({}), 'SMP').reason], ['night-warden', 'start'], 'SMP newcomer');
eq(pick(bests({}), 'SMA').game.slug, 'squad-chat', 'SMA newcomer');
eq(pick(bests({ 'if-deck': 3 }), 'SMA').reason, 'continue', 'unfinished game first');
const recent = PR.blank(); PR.markLaunch(recent, 'pigeon-post', noon(5));
eq(pick(bests({ 'if-deck': 3, 'pigeon-post': 3 }), 'SMA', recent).game.slug, 'pigeon-post', 'most recently played wins');
eq(pick(Object.fromEntries(games.map((g) => [g.slug, g.maxStars])), 'SMA').reason, 'replay', 'all finished');
const cheap = PR.target(PR.blank(), CAT, new Set(), 4);
eq(cheap.item.price > 4, true, 'target is the next item out of reach');
const pinned = PR.blank(); pinned.target = 'hat-crown';
eq(PR.target(pinned, CAT, new Set(), 99).item.id, 'hat-crown', 'pinned target');
eq(PR.target(pinned, CAT, new Set(['hat-crown']), 99).pinned, false, 'owned pin is replaced');

/* ---- installable + offline files ---- */
const manifest = JSON.parse(fs.readFileSync(path.join(HUB, 'manifest.webmanifest'), 'utf8'));
for (const i of manifest.icons) if (!fs.existsSync(path.join(HUB, i.src))) fail('manifest icon missing: ' + i.src);
const sw = fs.readFileSync(path.join(HUB, 'sw.js'), 'utf8');
const cfg = fs.readFileSync(path.join(HUB, 'shared/config.js'), 'utf8').match(/supabaseJs: '([^']+)'/);
if (!cfg || !sw.includes(cfg[1])) fail('sw.js caches a different Supabase library than shared/config.js');

/* ---- report ---- */
const paid = CAT.filter((i) => i.price > 0);
const total = paid.reduce((t, i) => t + i.price, 0);
let budget = maxTotal, affordable = 0;
for (const p of paid.map((i) => i.price).sort((a, b) => a - b)) if (p <= budget) { budget -= p; affordable++; }
console.log('Catalogue: ' + CAT.length + ' items (' + (CAT.length - paid.length) + ' free, ' + paid.length + ' paid), total price ' + total + ' ⭐');
for (const s of slotIds) {
  const it = CAT.filter((i) => i.slot === s), p = it.filter((i) => i.price > 0);
  console.log('  ' + s.padEnd(11) + String(it.length).padStart(3) + ' items · ' + (it.length - p.length) + ' free · ' + p.length + ' paid · ' +
    (p.length ? p.map((i) => i.price).join('/') + ' = ' + p.reduce((t, i) => t + i.price, 0) : '—'));
}
console.log('Stars available in all games: ' + maxTotal + ' → buys ' + affordable + '/' + paid.length + ' paid items cheapest-first (' +
  Math.round((100 * affordable) / paid.length) + '%), ' + Math.round((100 * maxTotal) / total) + '% of total price');
console.log('Rendered ' + svgCount + ' SVGs (avg ' + Math.round(svgBytes / svgCount) + ' bytes)');

if (errors.length) {
  errors.forEach((e) => console.error('✗ ' + e));
  console.error(errors.length + ' problem(s).');
  process.exit(1);
}
console.log('✓ check-hub passed');
