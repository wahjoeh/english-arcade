#!/usr/bin/env node
'use strict';
/* Copy the KVoice player into every game (js/kvoice.js) and make sure
   audio/index.js exists. Run after editing kvoice.js. */
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '../../..');
const CONF = JSON.parse(fs.readFileSync(path.join(__dirname, 'games.json'), 'utf8'));
const src = fs.readFileSync(path.join(__dirname, 'kvoice.js'), 'utf8');
for (const [slug, g] of Object.entries(CONF)) {
  const dir = path.join(ROOT, g.src);
  fs.writeFileSync(path.join(dir, 'js', 'kvoice.js'), src);
  const idx = path.join(dir, 'audio', 'index.js');
  if (!fs.existsSync(idx)) {
    fs.mkdirSync(path.dirname(idx), { recursive: true });
    fs.writeFileSync(idx, '/* Kokoro voice clips in this folder (made by Game Hub/tools/kokoro). */\nwindow.KVOICE_INDEX = {};\n');
  }
  const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
  const hooked = html.includes('js/kvoice.js');
  console.log(`${slug.padEnd(16)} kvoice.js copied${hooked ? '' : '   (index.html does not load it yet)'}`);
}
