/* Shared by the tools: load js/avatar.js (and shared/games.js) into a vm sandbox, no browser needed. */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const HUB = path.resolve(__dirname, '..');

function loadHub() {
  const ctx = { console };
  ctx.window = ctx;
  vm.createContext(ctx);
  for (const rel of ['shared/games.js', 'js/avatar.js']) {
    vm.runInContext(fs.readFileSync(path.join(HUB, rel), 'utf8'), ctx, { filename: rel });
  }
  return ctx;
}

module.exports = { HUB, loadHub };
