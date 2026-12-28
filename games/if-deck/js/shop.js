'use strict';
/* ============================================================
   SHOP: buy Perks (always-on bonuses) and Lenses (level up a
   conditional type), reroll, sell, then deal the next timeline
   ============================================================ */
const LENS_PRICE = 3;
function perkRelevant(p) {
  if (p.hand !== undefined && !R.types.includes(p.hand)) return false;
  if (p.needs === 'unless' && !R.hasUnless) return false;
  if (p.needs === 'inv' && !R.hasInv) return false;
  return true;
}
function rollShop() {
  const owned = new Set(R.perks.map((p) => p.id));
  // rare perks only show up half of the time
  const pool = PERKS.filter((p) => !owned.has(p.id) && perkRelevant(p) && (p.rar !== 'r' || Math.random() < 0.5));
  R.shop = {
    perks: shuffle(pool).slice(0, 3).map((p) => ({ p, sold: false })),
    lenses: shuffle(R.types).slice(0, 2).map((k) => ({ k, sold: false })),
  };
}
function openShop(resumed) {
  Music.setMood('shop');
  if (!resumed || !R.shop) { R.rerollCost = 2; rollShop(); saveRun(); UI.banner('The Shop', 'Spend your coins', '', '#14785a', 'shop'); }
  renderSide(); renderPerks();
  renderShop();
}
function renderShop() {
  const S = R.shop, full = R.perks.length >= PERK_SLOTS, nx = R.flow[R.stage + 1];
  const nextLabel = R.mode === 'endless' ? `Loop ${R.ante + 1} ›` : nx && nx.kind === 'boss' ? `${ic(BOSSES[R.world.boss].icon, 'inl')} Boss ›` : 'Next ›';
  const btn = (attr, i, price, off) => `<button class="btn gold sm" ${attr}="${i}" ${R.coins < price || off ? 'disabled' : ''}>${R.coins < price ? `Need $${price}` : `Buy $${price}`}</button>`;
  $('#stage').innerHTML = `<div class="shop"><div class="panel-head">${ic('shop')}<h2>SHOP</h2><div class="purse">${ic('coin', 'inl')}<b id="sh-coins">${R.coins}</b></div></div>
    <p class="id-note"><b>Perk</b> = bonus yang aktif di setiap giliran. <b>Lens</b> = menaikkan satu tipe kalimat (+${LEVEL_UP.chips} poin, +${LEVEL_UP.mult} mult).</p>
    <h3>Perks <small>${R.perks.length}/${PERK_SLOTS} slot${full ? ' · penuh, jual satu dulu' : ''}</small></h3>
    <div class="shop-row">${S.perks.map((it, i) => it.sold ? '<div class="sh-item sold">SOLD</div>' : `
      <div class="sh-item r-${it.p.rar}"><span class="sh-ic">${ic(it.p.icon)}</span><div class="sh-b"><b>${esc(it.p.name)}</b> <small class="rar r-${it.p.rar}">${RARITY[it.p.rar].name}</small>
        <p>${esc(it.p.d)}</p><p class="sh-id">${esc(it.p.dId)}</p></div>${btn('data-buy', i, it.p.price, full)}</div>`).join('') || '<p class="small">No more perks for this world.</p>'}</div>
    <h3>Lenses <small>naikkan level tipe kalimat</small></h3>
    <div class="shop-row">${S.lenses.map((it, i) => { const H = HANDS[it.k], lv = R.levels[it.k], a = handStats(it.k, lv), b = handStats(it.k, lv + 1); return it.sold ? '<div class="sh-item sold">SOLD</div>' : `
      <div class="sh-item lens" style="--hc:${H.color}"><span class="sh-ic">${ic(H.icon)}</span><div class="sh-b"><b>${H.name}</b> <small>${H.label} · Lv ${lv} → ${lv + 1}</small>
        <p class="sh-up">${a.chips} × ${a.mult} → <b>${b.chips} × ${b.mult}</b></p><p class="sh-id">${esc(H.ex)}</p></div>${btn('data-lens', i, LENS_PRICE)}</div>`; }).join('')}</div>
    <div class="dock"><button class="btn ghost" id="sh-roll" ${R.coins < R.rerollCost ? 'disabled' : ''}>${ic('swap', 'inl')} Reroll $${R.rerollCost}</button><button class="btn play" id="sh-next">${nextLabel}</button></div></div>`;
  const afterBuy = () => { saveRun(); setCounter('sd-coins', R.coins); renderPerks(); renderShop(); };
  $$('[data-buy]').forEach((b) => b.onclick = () => {
    const it = S.perks[+b.dataset.buy]; if (!it || it.sold || R.coins < it.p.price || R.perks.length >= PERK_SLOTS) return;
    R.coins -= it.p.price; R.perks.push(it.p); it.sold = true;
    Sound.play('buy'); UI.float(it.p.name + '!', b, 'coin');
    if (R.perks.length >= 4) award('perks');
    afterBuy();
  });
  $$('[data-lens]').forEach((b) => b.onclick = () => {
    const it = S.lenses[+b.dataset.lens]; if (!it || it.sold || R.coins < LENS_PRICE) return;
    R.coins -= LENS_PRICE; R.levels[it.k]++; it.sold = true;
    Sound.play('level'); UI.float(`${HANDS[it.k].name} Lv ${R.levels[it.k]}!`, b, 'mult');
    afterBuy();
  });
  $('#sh-roll').onclick = () => {
    if (R.coins < R.rerollCost) return;
    R.coins -= R.rerollCost; R.rerollCost++; rollShop(); Sound.play('flip'); afterBuy();
  };
  $('#sh-next').onclick = nextStage;
}
