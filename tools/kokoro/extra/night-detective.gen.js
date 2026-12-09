#!/usr/bin/env node
'use strict';
/* ============================================================
   Night Detective: runtime lines from finite templates -> night-detective.txt
   Loads the game's data scripts in a node vm (DOM stubbed) and enumerates
   every line the game can speak with Voice.speak (single female voice):
   - dialogue: staff greetings, challenge intros, praise, every witness
     testimony (templateFor / selfClue per grade, {item} filled), "I already told you:"
   - confrontation: excuses, retorts, busted, confession, withdraw, innocent pieces
   - case briefs (whole text, one per case)
   - voicemail pieces (intro, plan phrase, meeting place, outro)
   - handbook lesson examples (🔊 buttons)
   Plaque texts (EXHIBITS.text) come from rules/night-detective.json.
   node night-detective.gen.js
   ============================================================ */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const GAME = path.resolve(__dirname, '../../../../Night Detective');
const OUT = path.join(__dirname, 'night-detective.txt');

/* ---------- load the game in a vm ---------- */
const stub = new Proxy(function () {}, {
  get: (t, k) => (k === Symbol.toPrimitive ? () => '' : k === 'length' ? 0 : stub),
  apply: () => stub, construct: () => stub, set: () => true,
});
const ctx = { console, Math, JSON, Date, Set, Map, Object, Array, String, Number, Proxy, Symbol, Int32Array, Float32Array, Uint8Array };
Object.assign(ctx, {
  document: stub, navigator: { userAgent: '', maxTouchPoints: 0 }, localStorage: { getItem: () => null, setItem() {} },
  addEventListener() {}, requestAnimationFrame() {}, setTimeout() {}, setInterval() {}, clearInterval() {},
  matchMedia: () => ({ matches: false }), innerWidth: 1280, innerHeight: 720, devicePixelRatio: 1,
  Image: function () { return stub; }, AudioContext: undefined, location: { search: '', hash: '' },
});
ctx.window = ctx;
vm.createContext(ctx);
for (const f of ['core', 'bank', 'exhibits', 'people', 'world', 'cases', 'ui', 'drama']) {
  vm.runInContext(fs.readFileSync(path.join(GAME, 'js', f + '.js'), 'utf8'), ctx, { filename: f + '.js' });
}
const R = (expr) => vm.runInContext(expr, ctx);
const { CASES, ITEM_NAME, ROOM, ATTR_VALUES, NOT_OK, CLUE_ATTRS, LIE_ATTRS, ROLE_LINES, CHALLENGE_INTRO, PRAISE, GENERIC_EXCUSE, BUSTED, RETORT, TOPICS } =
  R('({ CASES, ITEM_NAME, ROOM, ATTR_VALUES, NOT_OK, CLUE_ATTRS, LIE_ATTRS, ROLE_LINES, CHALLENGE_INTRO, PRAISE, GENERIC_EXCUSE, BUSTED, RETORT, TOPICS })');
const fn = (name) => R(name);
const stripTags = fn('stripTags'), cap = fn('cap'), factText = fn('factText'), selfClue = fn('selfClue'), planPhrase = fn('planPhrase');
const excuseFor = fn('excuseFor'), confessionLine = fn('confessionLine'), selfLine = fn('selfLine'), fmtTime = fn('fmtTime');
// every template a clue can produce (templateFor picks one at random)
const templatesFor = R('(' + fn('templateFor').toString().replace('function templateFor', 'function').replace('return pick(list)(v);', 'return list.map((f) => f(v));') + ')');
if (!/list\.map/.test(templatesFor.toString())) throw new Error('templateFor changed: update the generator');

const lines = [];
const seen = new Set();
// voice for the next lines: 'both' for characters (staff and suspects are men and women), 'f' for the narrator
let V = 'f';
const add = (t, note, v = V) => {
  t = stripTags(t).replace(/_{2,}/g, 'blank').replace(/\s+/g, ' ').trim();
  if (!t || seen.has(t.toLowerCase())) return;
  seen.add(t.toLowerCase());
  if (note) lines.push('# ' + note);
  lines.push('[' + v + '] ' + t);
};

/* ---------- clue objects that can occur, per grade ---------- */
function cluesFor(grade) {
  const attrs = new Set(CLUE_ATTRS[grade]);
  if (CASES.some((c) => c.grade === grade && c.uv)) attrs.add('shoes');
  const out = [];
  for (const a of attrs) {
    for (const v of ATTR_VALUES[a]) out.push({ attr: a, type: 'is', value: v });
    for (const v of NOT_OK[a] || []) out.push({ attr: a, type: 'not', value: v });
  }
  return out;
}
const grades = [10, 11, 12];
const itemsOf = (g) => CASES.filter((c) => c.grade === g).map((c) => ITEM_NAME[c.item]);

/* ---------- dialogue ---------- */
lines.push('', '# ===== dialogue: staff greetings, challenge intros, praise =====');
V = 'both';
Object.values(ROLE_LINES).forEach((l) => l.forEach((x) => add(x[0])));
CHALLENGE_INTRO.forEach((x) => add(x[0]));
PRAISE.forEach((x) => add(x[0]));
add('I already told you:'); // + the testimony again (pieces)

lines.push('', '# ===== witness testimony (templateFor / selfClue) =====');
for (const g of grades) {
  for (const c of cluesFor(g)) {
    for (const t of templatesFor(c, g)) {
      const en = t[0];
      if (en.includes('{item}')) itemsOf(g).forEach((it) => add(en.replace('{item}', cap(it[0]))));
      else add(en);
    }
    if (g <= 11) {
      // a witness without uniform hat / hijab, so the hair line is possible too
      const w = R("staffPerson(STAFF.find((s) => s.id === 'guide'))");
      const s = selfClue(c, w);
      if (s) add(s[0]);
    }
  }
}

/* ---------- confrontation ---------- */
lines.push('', '# ===== confrontation =====');
for (const g of grades) for (const c of cluesFor(g)) { const l = excuseFor(c, g); if (l) add(l[0]); }
add(GENERIC_EXCUSE[0]);
BUSTED.forEach((x) => add(x[0]));
RETORT.forEach((x) => add(x[0]));
add("Ha! That clue isn't even true. Somebody lied to you, Detective!");
add('Thank you, Detective. I knew you were smart... *smiles*');
add("Thank you! I told you it wasn't me.");
for (const g of grades) for (const it of itemsOf(g)) add(confessionLine(g, it[0])[0]);
// innocent suspect: "Me?! ... Detective! <selfLine> Check your clues again! And I heard that the thief ..."
add("Me?! You're making a big mistake, Detective!");
add('Check your clues again!');
add('Look at me!');
const people = [];
for (const a of Object.keys(ATTR_VALUES)) for (const v of ATTR_VALUES[a]) people.push([a, { [a]: v }]);
for (const [a, p] of people) add(selfLine(p, a)[0]);
for (const g of grades) for (const c of cluesFor(g)) add('And I heard that ' + stripTags(factText(c.attr, c.type, c.value)[0]).replace(/^The thief/, 'the thief'));

/* ---------- case briefs (whole text, as UI.brief joins it) ---------- */
lines.push('', '# ===== case briefs =====');
V = 'f';
for (const lv of CASES) {
  const item = ITEM_NAME[lv.item], room = ROOM[lv.room];
  const n = lv.clues + (lv.liar ? 2 : 0); // witnesses + evidence (= G.cs.totalClues)
  const L = [];
  L.push(`It is <b>9:47 p.m.</b> The Nusantara Grand Museum is holding its famous <b>Night Gala</b>. At 9:40 the lights went out for two minutes. When they came back on, <b>${item[0]}</b> had disappeared from the <b>${room.name}</b>!`);
  L.push(`The doors were locked at once. The thief is one of the <b>${lv.suspects} guests</b> waiting in the Grand Lobby.`);
  L.push(`Find <b>${n} clues</b>: talk to the museum staff (<b class="y">!</b>) and examine evidence (<b class="y">✨</b>). Every staff member will test your English first.`);
  if (lv.codes) L.push(`\u{1F512} Some doors are <b>locked</b>. The codes are numbers hidden in the <b>exhibit plaques</b>. Read them!`);
  if (lv.power) L.push('⚡ Somebody may cut the power again. If it happens, read the manual in the <b>fuse box</b> (Security Room).');
  if (lv.uv) L.push(`\u{1F526} You have a <b>UV light</b> (press <kbd>F</kbd>). It shows hidden footprints and invisible ink.`);
  if (lv.liar) L.push('\u{1F925} Careful: <b>one staff member is lying</b> to protect the thief. If two clues disagree, trust the majority.');
  L.push(`Then go to the <b>Grand Lobby</b>, inspect the guests and accuse the thief before sunrise. The clock only runs while you walk.`);
  add(L.join(' '), lv.id + ' ' + lv.title);
}
void fmtTime;

/* ---------- voicemail (grade 11+), spoken as pieces ---------- */
lines.push('', '# ===== voicemail pieces =====');
V = 'both'; // intro, meeting place, outro: the caller's voice can be a man's (gender clue)
add("Hi, it's me. Listen carefully.");
for (const place of ['piano', 'fountain', 'big statue', 'buffet']) add(`We meet at nine forty, near the ${place}.`);
add("Don't call me back.");
V = 'f';
add("Look for me: I'm the man near the buffet.", null, 'm');
for (const g of grades.filter((x) => x >= 11)) for (const it of itemsOf(g)) for (const c of cluesFor(g)) add(planPhrase(c, it[0])[0]);

/* ---------- handbook lesson examples ---------- */
lines.push('', '# ===== handbook lesson examples =====');
V = 'f';
for (const t of Object.values(TOPICS)) (t.lesson && t.lesson.examples || []).forEach(([en]) => add(en));

const head = ['# Night Detective: runtime-built spoken lines (generated by night-detective.gen.js, do not edit by hand)'];
fs.writeFileSync(OUT, head.concat(lines).join('\n') + '\n');
console.log('wrote', OUT, lines.filter((l) => l.startsWith('[')).length, 'lines');
