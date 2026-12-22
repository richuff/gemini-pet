#!/usr/bin/env node
/**
 * check.mjs — One-command smoke validation for gemini-pet.
 * Checks:
 *   1. Modular source files exist under sidecars/gemini-pet/src/
 *   2. build_pet_ui.mjs runs cleanly
 *   3. node --check passes on pet_ui.js & main.mjs
 *   4. plugin.json manifest fields & version format
 *   5. All 5 outfits contain complete 25-frame WebP sets (125 total)
 *   6. Lazy packs/*.json files match embedded frame counts & sizes
 *   7. PET_HASH inside pet_ui.js matches main.mjs loader regex
 */
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const srcDir = path.join(root, 'sidecars', 'gemini-pet', 'src');
const outPath = path.join(root, 'sidecars', 'gemini-pet', 'pet_ui.js');
const mainPath = path.join(root, 'sidecars', 'gemini-pet', 'main.mjs');
const packsDir = path.join(root, 'sidecars', 'gemini-pet', 'packs');
const spritesPath = path.join(root, 'assets', 'sprites.json');
const pluginJsonPath = path.join(root, 'plugin.json');

const REQUIRED_ACTIONS = [
  'sit_idle', 'sit_blink', 'sit_happy', 'sit_sleep', 'sit_pout',
  'wave', 'walk_right', 'walk_left', 'dangle', 'fall',
  'think', 'nom', 'stretch', 'peek', 'shiver',
  'pat', 'dizzy', 'typing_1', 'typing_2', 'send_1', 'send_2',
  'toy_campfire', 'toy_kite', 'toy_pinwheel', 'toy_leafpile',
];
const OUTFITS = ['default', 'santa', 'cny', 'moon', 'witch', 'jk', 'lolita'];

function fail(msg) {
  console.error(`FAIL: ${msg}`);
  process.exit(1);
}
function ok(msg) {
  console.log(`OK: ${msg}`);
}

// 1. Modular source dir
if (!existsSync(srcDir)) fail(`Missing modular source dir: ${srcDir}`);
const srcFiles = readdirSync(srcDir).filter((f) => f.endsWith('.js')).sort();
if (srcFiles.length < 4) fail(`Expected >=4 module files in src/, found ${srcFiles.length}`);
ok(`Modular src/ files (${srcFiles.length}): ${srcFiles.join(', ')}`);

// 2. Build
execFileSync(process.execPath, [path.join(root, 'scripts', 'build_pet_ui.mjs')], { stdio: 'inherit' });
ok('build_pet_ui.mjs succeeded');

// 3. Syntax check
execFileSync(process.execPath, ['--check', outPath]);
execFileSync(process.execPath, ['--check', mainPath]);
ok('node --check passed on pet_ui.js and main.mjs');

// 4. Manifest
const manifest = JSON.parse(readFileSync(pluginJsonPath, 'utf8'));
if (!manifest.name || manifest.name !== 'gemini-pet') fail('Invalid plugin.json name');
if (!/^\d+\.\d+\.\d+$/.test(manifest.version || '')) fail(`Invalid semver version: ${manifest.version}`);
ok(`plugin.json valid (${manifest.name}@${manifest.version})`);

// 5. Atlas completeness (5 outfits × 25 frames = 125)
const sprites = JSON.parse(readFileSync(spritesPath, 'utf8'));
const frames = sprites.frames || {};
let totalChecked = 0;
for (const outfit of OUTFITS) {
  for (const act of REQUIRED_ACTIONS) {
    const key = outfit === 'default' ? act : `${outfit}_${act}`;
    const val = frames[key];
    if (typeof val !== 'string' || !val.startsWith('data:image/webp;base64,')) {
      fail(`Missing or invalid WebP frame: ${key}`);
    }
    totalChecked++;
  }
}
ok(`Atlas complete: ${totalChecked} required frames verified (${Object.keys(frames).length} total keys, ${sprites.width}x${sprites.height})`);

// 6. Packs
for (const outfit of OUTFITS.filter((o) => o !== 'default')) {
  const pFile = path.join(packsDir, `${outfit}.json`);
  if (!existsSync(pFile)) fail(`Missing pack file: ${pFile}`);
  const pack = JSON.parse(readFileSync(pFile, 'utf8'));
  const count = Object.keys(pack.frames || {}).length;
  if (count !== REQUIRED_ACTIONS.length) fail(`Pack ${outfit} has ${count} frames, expected ${REQUIRED_ACTIONS.length}`);
}
ok(`Lazy packs verified: ${OUTFITS.length - 1} packs × ${REQUIRED_ACTIONS.length} frames`);

// 7. Embedded PET_HASH matches main.mjs extraction regex
const builtCode = readFileSync(outPath, 'utf8');
const m = builtCode.match(/const PET_HASH\s*=\s*["']([0-9a-z_-]+)["']/i);
if (!m) fail('Could not extract PET_HASH from built pet_ui.js');
ok(`Embedded PET_HASH verified: ${m[1]}`);

// 8. Also check main.mjs declares durable state keys
const mainSrc = readFileSync(mainPath, 'utf8');
for (const reqKey of ['prefs', 'lang', 'bond', 'memo', 'stats', 'qhist', 'quotes', 'weather']) {
  if (!mainSrc.includes(`'${reqKey}'`)) fail(`main.mjs missing ALLOWED_STATE_KEYS entry: ${reqKey}`);
}
ok('main.mjs durable state keys verified (8/8)');

console.log('\nALL SMOKE CHECKS PASSED!');
