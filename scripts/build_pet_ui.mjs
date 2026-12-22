#!/usr/bin/env node
import { readFileSync, writeFileSync, mkdirSync, rmSync, readdirSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const spritesPath = path.join(root, 'assets', 'sprites.json');
const srcDir = path.join(root, 'sidecars', 'gemini-pet', 'src');
const legacyTplPath = path.join(root, 'sidecars', 'gemini-pet', 'pet_ui.template.js');
const outPath = path.join(root, 'sidecars', 'gemini-pet', 'pet_ui.js');
const packsDir = path.join(root, 'sidecars', 'gemini-pet', 'packs');

const sprites = JSON.parse(readFileSync(spritesPath, 'utf8'));
let tpl;
if (existsSync(srcDir)) {
  const parts = readdirSync(srcDir).filter((f) => f.endsWith('.js')).sort();
  if (!parts.length) throw new Error(`No .js module files found in ${srcDir}`);
  tpl = parts.map((f) => readFileSync(path.join(srcDir, f), 'utf8')).join('');
} else {
  tpl = readFileSync(legacyTplPath, 'utf8');
}

// 按服饰拆分懒加载皮肤包：仅将 default 帧内嵌进 pet_ui.js，其余套装放入 sidecars/gemini-pet/packs/<outfit>.json
const KNOWN_OUTFITS = ['santa', 'cny', 'moon', 'witch', 'jk', 'lolita'];
const baseFrames = {};
const outfitPacks = {};
for (const [k, v] of Object.entries(sprites.frames || {})) {
  const matched = KNOWN_OUTFITS.find((o) => k.startsWith(`${o}_`));
  if (matched) {
    if (!outfitPacks[matched]) outfitPacks[matched] = {};
    outfitPacks[matched][k] = v;
  } else {
    baseFrames[k] = v;
  }
}

rmSync(packsDir, { recursive: true, force: true });
mkdirSync(packsDir, { recursive: true });
const availableOutfits = [];
for (const [outfit, frames] of Object.entries(outfitPacks)) {
  if (!frames[`${outfit}_sit_idle`]) continue;
  const packPath = path.join(packsDir, `${outfit}.json`);
  const packPayload = JSON.stringify({ width: sprites.width, height: sprites.height, outfit, frames });
  writeFileSync(packPath, packPayload, 'utf8');
  availableOutfits.push(outfit);
  console.log(`Pack ${outfit}: ${Object.keys(frames).length} frames (${Buffer.byteLength(packPayload)} bytes)`);
}

const embeddedSprites = {
  width: sprites.width,
  height: sprites.height,
  outfits: availableOutfits,
  frames: baseFrames,
};

const hash = createHash('sha256')
  .update(tpl)
  .update(JSON.stringify(sprites))
  .digest('hex')
  .slice(0, 12);

const output = tpl
  .replace(/\/\*__PET_HASH__\*\/\s*'dev'/, JSON.stringify(hash))
  .replace(/\/\*__SPRITES_JSON__\*\/\s*null/, JSON.stringify(embeddedSprites));

writeFileSync(outPath, output, 'utf8');
console.log(`Built ${outPath} hash=${hash} bytes=${Buffer.byteLength(output)} outfits=[${availableOutfits.join(',')}]`);
