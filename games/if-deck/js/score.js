'use strict';
/* ============================================================
   SCORE: the rules of one played pair, without any drawing.
   The table plays the steps back; tools/check-balance.js uses
   the same function to simulate whole runs.
   ============================================================ */
const COMMA_POINTS = 10, INV_POINTS = 20;
/* s = { ifc, resc, order, comma, streak (glitch-free hands before this one), boss, perks: [perk], levels } */
function scorePair(s) {
  const { ifc, resc, order, comma, boss, perks, levels } = s;
  const has = (id) => perks.some((p) => p.id === id);
  const type = comboType(ifc.form, resc.form);
  if (type == null) return { type: null, total: 0, logic: false, steps: [] };
  const key = typeKey(type), lv = levels[key] || 1, steps = [];
  const base = handStats(key, lv);
  let { chips, mult } = base;
  const step = (text, cls, extra) => steps.push(Object.assign({ text, cls, chips, mult: Math.round(mult * 100) / 100 }, extra));
  // points printed on the two cards
  (order === 'if-first' ? [ifc, resc] : [resc, ifc]).forEach((c, i) => { chips += c.chips; step(`Card +${c.chips}`, 'chips', { card: i }); });
  if (ifc.inv) { chips += INV_POINTS; step(`Inversion +${INV_POINTS}`, 'chips'); }
  // comma rule
  const commaOk = comma === (order === 'if-first');
  if (commaOk) { chips += COMMA_POINTS; step(order === 'if-first' ? `Comma ✓ +${COMMA_POINTS}` : `No comma ✓ +${COMMA_POINTS}`, 'chips'); }
  else { chips = Math.floor(chips / 2); step('Comma glitch ½', 'bad'); }
  // meaning
  const logic = isLogic(ifc.pair, resc.pair);
  if (logic) { const x = has('brain') ? 4 : 3; mult *= x; step(`LOGIC ×${x}`, 'logic'); }
  // perks, from left to right
  const words = joinClauses(ifc.text, resc.text, comma, false).split(/\s+/).length;
  const c = { hand: key, type, inv: ifc.inv, unless: ifc.unless, logic, order, commaOk, words, streak: s.streak + 1 };
  perks.forEach((p) => {
    const e = p.fx && p.fx(c); if (!e) return;
    if (e.chips) { chips += e.chips; step(`${p.name} +${e.chips}`, 'chips', { perk: p.id }); }
    if (e.mult) { mult += e.mult; step(`${p.name} +${e.mult} Mult`, 'mult', { perk: p.id }); }
    if (e.xmult) { mult *= e.xmult; step(`${p.name} ×${e.xmult} Mult`, 'xmult', { perk: p.id }); }
  });
  // boss rules
  let zero = '';
  if (boss === 'formal') { if (ifc.inv) { mult *= 2; step('Formal Core ×2', 'xmult'); } else { chips = Math.floor(chips / 2); step('Not inverted ½', 'bad'); } }
  if (boss === 'tide' && key !== 3) zero = 'tide';
  if (boss === 'paradox' && !logic) zero = 'paradox';
  return { type, key, lv, base, steps, chips, mult, logic, commaOk, zero, total: zero ? 0 : Math.round(chips * mult) };
}

/* ---------- cards, deck and drawing ---------- */
let UID = 0;
const chipVal = (text) => clamp(text.split(/\s+/).length, 2, 10);
const IF_INV = /^(Had|Were|Should)\b/;
function makeCard(p, kind) {
  const f = pairForms(p), text = kind === 'if' ? p.if : p.res;
  return { uid: ++UID, kind, text, pid: p.pid, form: kind === 'if' ? f.i : f.r, inv: IF_INV.test(p.if), unless: /^Unless\b/.test(p.if), chips: chipVal(text), pair: p };
}
/* pairs a boss needs so that the timeline can be won */
const bossWants = (boss) => (boss === 'tide' ? (p) => p.t === 3 : boss === 'formal' ? (p) => IF_INV.test(p.if) : null);
function buildDeck(pools, boss) {
  const want = bossWants(boss);
  const nMain = pools.rift.length ? 12 : 15;
  let main = shuffle(pools.main);
  if (want) main = main.filter(want).slice(0, 10).concat(shuffle(main.filter((p) => !want(p))));
  main = main.slice(0, nMain);
  const ids = new Set(main.map((p) => p.pid));
  const rift = shuffle(pools.rift.filter((p) => !ids.has(p.pid))).slice(0, 3);
  return shuffle(main.concat(rift).flatMap((p) => [makeCard(p, 'if'), makeCard(p, 'res')]));
}
/* fill the hand. At most 5 of a kind, and there is always at least one LOGIC pair to find while the deck allows it. */
function drawCards(deck, hand, size, boss) {
  const want = bossWants(boss) || (() => true);
  const has = (h) => h.some((a) => a.kind === 'if' && want(a.pair) && h.some((b) => b.kind === 'res' && isLogic(a.pair, b.pair)));
  const n = (k) => hand.filter((c) => c.kind === k).length;
  const take = (i) => { const c = deck.splice(i, 1)[0]; c.fresh = true; hand.push(c); };
  while (hand.length < size && deck.length) {
    const left = size - hand.length;
    if (left <= 2 && !has(hand)) {
      // the partner of a card that is already in the hand
      const i = deck.findIndex((d) => hand.some((h) => h.kind !== d.kind && want(h.pair) && h.pid === d.pid));
      if (i >= 0) { take(i); continue; }
      if (left === 2) {
        const a = deck.findIndex((d) => want(d.pair) && deck.some((e) => e !== d && e.pid === d.pid));
        if (a >= 0) { const pid = deck[a].pid; take(a); take(deck.findIndex((e) => e.pid === pid)); continue; }
      }
    }
    let i = 0;
    if (n('if') >= 5) i = deck.findIndex((c) => c.kind === 'res'); else if (n('res') >= 5) i = deck.findIndex((c) => c.kind === 'if');
    take(Math.max(0, i));
  }
  hand.sort((a, b) => (a.kind === b.kind ? a.uid - b.uid : a.kind === 'if' ? -1 : 1));
}
const targetFor = (mode, kind, tier, loop, boss) => (mode === 'endless'
  ? Math.round(280 * Math.pow(1.6, loop - 1) * (boss ? 1.25 : 1) / 10) * 10
  : Math.round(TARGETS[kind] * TIER_SCALE[tier] / 10) * 10);
