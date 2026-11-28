// App icons for "Add to home screen" (run once, or after a logo change): node scripts/icons.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createCanvas, loadImage } from '@napi-rs/canvas';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const logo = await loadImage(fs.readFileSync(path.join(root, 'public/logo.svg')));
const out = path.join(root, 'public/icons'); fs.mkdirSync(out, { recursive: true });
for (const [name, size, pad] of [['icon-192.png', 192, 0.12], ['icon-512.png', 512, 0.12], ['maskable-512.png', 512, 0.22], ['apple-touch-icon.png', 180, 0.12]]) {
  const cv = createCanvas(size, size); const c = cv.getContext('2d');
  c.fillStyle = '#f4ede2'; c.fillRect(0, 0, size, size);
  const s = size * (1 - pad * 2); c.drawImage(logo, size * pad, size * pad, s, s);
  fs.writeFileSync(path.join(out, name), await cv.encode('png'));
}
console.log('icons written');
