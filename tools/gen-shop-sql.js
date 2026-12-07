#!/usr/bin/env node
/* Writes supabase/shop_items.sql from the catalogue in js/avatar.js.
   Usage: node tools/gen-shop-sql.js   → then run the SQL file in Supabase (after schema.sql). */
'use strict';
const fs = require('fs');
const path = require('path');
const { HUB, loadHub } = require('./load-avatar');

const ctx = loadHub();
const items = ctx.AVATAR_CATALOG;
const q = (s) => "'" + String(s).replace(/'/g, "''") + "'";

const rows = items.map((it) => `  (${q(it.id)}, ${q(it.slot)}, ${q(it.name)}, ${it.price | 0}, true, ${it.sort | 0})`);
const sql = `-- ============================================================
--  ENGLISH ARCADE · shop items (GENERATED — do not edit by hand)
--  Source: js/avatar.js · regenerate with: node tools/gen-shop-sql.js
--  Run in Supabase → SQL Editor after schema.sql. Safe to run again.
--  ${items.length} items · ${items.filter((i) => i.price > 0).length} paid · total price ${items.reduce((t, i) => t + i.price, 0)} stars
-- ============================================================
begin;

insert into public.shop_items (id, slot, name, price, active, sort) values
${rows.join(',\n')}
on conflict (id) do update set
  slot   = excluded.slot,
  name   = excluded.name,
  price  = excluded.price,
  active = true,
  sort   = excluded.sort;

-- Items that are no longer in the catalogue stay (purchases reference them) but can't be bought.
update public.shop_items set active = false
where id not in (
${items.map((it) => '  ' + q(it.id)).join(',\n')}
);

commit;
`;

const out = path.join(HUB, 'supabase', 'shop_items.sql');
fs.writeFileSync(out, sql);
console.log('Wrote ' + path.relative(HUB, out) + ' (' + items.length + ' items)');
