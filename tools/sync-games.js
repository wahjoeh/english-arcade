#!/usr/bin/env node
'use strict';
/* ============================================================
   Copy every game from its sibling folder into games/<slug>/
   and inject the English Arcade cloud-save scripts.

   Run after editing any game:   node tools/sync-games.js
   The game folders themselves are never modified.
   ============================================================ */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const HUB = path.resolve(__dirname, '..');
const PARENT = path.resolve(HUB, '..');
const ctx = { window: {} };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(HUB, 'shared/games.js'), 'utf8'), ctx);
const GAMES = ctx.window.HUB_GAMES;

const SKIP = new Set(['.git', '.claude', 'tools', 'node_modules', 'README.md', 'Mainkan.bat', '.gitignore', '.vercel']);
const MARK = '<!-- english-arcade:cloud -->';
// Cache-buster for the shared scripts: changes whenever any of them changes.
const VER = require('crypto').createHash('sha1')
  .update(['config.js', 'games.js', 'cloud.js'].map((f) => fs.readFileSync(path.join(HUB, 'shared', f), 'utf8')).join('\n'))
  .digest('hex').slice(0, 8);

function copyDir(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  let n = 0;
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    if (SKIP.has(e.name)) continue;
    const s = path.join(src, e.name), d = path.join(dst, e.name);
    if (e.isDirectory()) n += copyDir(s, d);
    else if (e.isFile()) { fs.copyFileSync(s, d); n++; }
  }
  return n;
}

let failed = 0;
fs.mkdirSync(path.join(HUB, 'games'), { recursive: true });
for (const g of GAMES) {
  const src = path.join(PARENT, g.src);
  const dst = path.join(HUB, 'games', g.slug);
  if (!fs.existsSync(path.join(src, 'index.html'))) { console.error(`✗ ${g.slug}: ${src}/index.html not found`); failed++; continue; }
  fs.rmSync(dst, { recursive: true, force: true });
  const files = copyDir(src, dst);

  const idx = path.join(dst, 'index.html');
  let html = fs.readFileSync(idx, 'utf8');
  // Scripts must run before the game's own scripts so the save watcher is in place first.
  const inject = `${MARK}\n<script src="../../shared/config.js?v=${VER}"></script>\n<script src="../../shared/games.js?v=${VER}"></script>\n<script src="../../shared/cloud.js?v=${VER}" data-game="${g.slug}"></script>\n`;
  const m = html.match(/<meta charset[^>]*>/i) || html.match(/<head[^>]*>/i);
  if (!m) { console.error(`✗ ${g.slug}: no <head> in index.html`); failed++; continue; }
  html = html.replace(m[0], m[0] + '\n' + inject);
  fs.writeFileSync(idx, html);

  // The save key in the registry must match the game's code.
  const code = walk(dst).filter((f) => f.endsWith('.js')).map((f) => fs.readFileSync(f, 'utf8')).join('\n');
  if (!code.includes(`'${g.key}'`) && !code.includes(`"${g.key}"`)) { console.error(`✗ ${g.slug}: save key "${g.key}" not found in its code`); failed++; continue; }
  console.log(`✓ ${g.slug.padEnd(16)} ${String(files).padStart(3)} files  ← ${g.src}`);
}
function walk(d) { return fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)])); }

if (failed) { console.error(`\n${failed} game(s) failed.`); process.exit(1); }
console.log(`\nAll ${GAMES.length} games copied into games/ with cloud save.`);
