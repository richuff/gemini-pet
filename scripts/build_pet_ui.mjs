#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const spritesPath = path.join(root, 'assets', 'sprites.json');
const tplPath = path.join(root, 'sidecars', 'gemini-pet', 'pet_ui.template.js');
const outPath = path.join(root, 'sidecars', 'gemini-pet', 'pet_ui.js');

const sprites = JSON.parse(readFileSync(spritesPath, 'utf8'));
const tpl = readFileSync(tplPath, 'utf8');

const hash = createHash('sha256')
  .update(tpl)
  .update(JSON.stringify(sprites))
  .digest('hex')
  .slice(0, 12);

const output = tpl
  .replace(/\/\*__PET_HASH__\*\/\s*'dev'/, JSON.stringify(hash))
  .replace(/\/\*__SPRITES_JSON__\*\/\s*null/, JSON.stringify(sprites));

writeFileSync(outPath, output, 'utf8');
console.log(`Built ${outPath} hash=${hash} bytes=${Buffer.byteLength(output)}`);
