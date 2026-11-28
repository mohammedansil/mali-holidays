// Generates the link-preview images (WhatsApp, Facebook, Google) for every page into public/og/.
// Run after changing routes/fleet/wording:  npm run og
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createCanvas, GlobalFonts, loadImage } from '@napi-rs/canvas';
import { COAST, FLEET, HOME, project, ROUTES } from '../src/data.js';
import { ALL_PATHS, km, routeBySlug, routeSlug, TRIP_PAGES, tripBySlug, vehicleBySlug } from '../src/data2.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const nm = (p) => path.join(root, 'node_modules', p);
GlobalFonts.registerFromPath(nm('@fontsource/fraunces/files/fraunces-latin-400-normal.woff2'), 'Fraunces');
GlobalFonts.registerFromPath(nm('@fontsource/fraunces/files/fraunces-latin-400-italic.woff2'), 'Fraunces Italic');
GlobalFonts.registerFromPath(nm('@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2'), 'Manrope');

const W = 1200, H = 630;
const C = { cream: '#f4ede2', ink: '#2a1f1a', ink3: '#7a6a60', red: '#9b1e23', line: 'rgba(42,31,26,0.12)' };
const outDir = path.join(root, 'public/og');
fs.mkdirSync(outDir, { recursive: true });
const logo = await loadImage(fs.readFileSync(path.join(root, 'public/logo.svg')));

export const ogKey = (p) => (p === '/' ? 'home' : p.split('/').filter(Boolean).join('-'));

const TRIP_NAMES = { wedding: 'Weddings & family', pilgrim: 'Pilgrimage & parish', school: 'Schools & colleges', corporate: 'Corporate & staff' };

function spec(p) {
  const seg = p.split('/').filter(Boolean);
  if (!seg.length) return { eyebrow: 'Contract carriage · Irinjalakuda · since 2012', title: ['Your people.', 'Our road.'], italic: 1 };
  if (seg[0] === 'fleet' && seg[1]) { const v = vehicleBySlug(seg[1]); return { eyebrow: `AC ${v.name.en} for hire`, title: [`${v.seats} seats`, v.name.en], italic: 1, big: String(v.seats) }; }
  if (seg[0] === 'fleet') return { eyebrow: 'The fleet', title: ['Ten vehicles.', 'All AC.'], italic: 1, big: '5–49' };
  if (seg[0] === 'trips') { const t = tripBySlug(seg[1]); return { eyebrow: 'Trips with Mali Holidays', title: TRIP_NAMES[t.id].split(' & ').map((s, i) => (i ? `& ${s}` : s)), italic: 1, photo: t.img }; }
  if (seg[0] === 'routes') {
    const r = routeBySlug(seg[1]);
    const k = Math.round(km(HOME.at, r.stops[0]) / 10) * 10;
    return { eyebrow: `From Irinjalakuda · approx. ${k} km`, title: ['Irinjalakuda', `to ${r.en}`], italic: 1, stops: r.stops };
  }
  if (seg[0] === 'trip-builder') return { eyebrow: 'Trip builder', title: ['Build a', 'multi-stop trip.'], italic: 1, stops: [[10.089, 77.06], [10.238, 77.489], [9.925, 78.12]] };
  if (seg[0] === 'faq') return { eyebrow: 'Questions', title: ['Good', 'to know.'], italic: 1 };
  if (seg[0] === 'guides' && seg[1]) return null; // guide images are made below from guide data
  if (seg[0] === 'guides') return { eyebrow: 'Trip guides', title: ['Plan it', 'like a local.'], italic: 1 };
  return null;
}

function fitFont(c, text, family, max, width) {
  let s = max;
  do { c.font = `400 ${s}px "${family}"`; s -= 4; } while (c.measureText(text).width > width && s > 40);
  return s + 4;
}

async function draw(sp, file) {
  const cv = createCanvas(W, H); const c = cv.getContext('2d');
  c.fillStyle = C.cream; c.fillRect(0, 0, W, H);
  // right panel: photo, map or sun
  if (sp.photo) {
    const img = await loadImage(fs.readFileSync(path.join(root, 'public', sp.photo)));
    const x = 760, w = W - x, r = Math.max(w / img.width, H / img.height);
    c.save(); c.beginPath(); c.rect(x, 0, w, H); c.clip();
    c.drawImage(img, x + (w - img.width * r) / 2, (H - img.height * r) / 2, img.width * r, img.height * r); c.restore();
  } else if (sp.stops) {
    c.save(); c.translate(790, 40); c.scale(0.68, 0.72);
    c.beginPath(); COAST.forEach((p, i) => { const [x, y] = project(p); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.closePath();
    c.fillStyle = 'rgba(42,31,26,0.06)'; c.fill(); c.strokeStyle = 'rgba(42,31,26,0.35)'; c.lineWidth = 2; c.stroke();
    const pts = [HOME.at, ...sp.stops].map(project);
    c.beginPath(); c.moveTo(...pts[0]);
    for (let i = 1; i < pts.length; i++) { const [x1, y1] = pts[i - 1], [x2, y2] = pts[i]; const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = x2 - x1, dy = y2 - y1; c.quadraticCurveTo(mx - dy * 0.18, my + dx * 0.18, x2, y2); }
    c.strokeStyle = C.red; c.lineWidth = 7; c.lineCap = 'round'; c.stroke();
    pts.forEach(([x, y], i) => { c.beginPath(); c.arc(x, y, i ? 11 : 14, 0, Math.PI * 2); c.fillStyle = i ? '#fbf7f0' : C.ink; c.fill(); c.lineWidth = 5; c.strokeStyle = C.red; c.stroke(); });
    c.restore();
  } else {
    const g = c.createRadialGradient(990, 250, 10, 990, 250, 230);
    g.addColorStop(0, '#e9a15b'); g.addColorStop(0.6, '#c4583a'); g.addColorStop(1, 'rgba(155,30,35,0)');
    c.fillStyle = g; c.beginPath(); c.arc(990, 250, 230, 0, Math.PI * 2); c.fill();
    if (sp.big) { c.fillStyle = 'rgba(155,30,35,0.12)'; c.font = '300 300px "Fraunces"'; c.textAlign = 'right'; c.fillText(sp.big, 1160, 560); c.textAlign = 'left'; }
  }
  // text
  c.fillStyle = C.ink3; c.font = '600 22px "Manrope"'; c.fillText(sp.eyebrow.toUpperCase(), 70, 120);
  c.fillStyle = C.red; c.fillRect(70, 136, 40, 2);
  let y = 250;
  sp.title.forEach((line, i) => {
    const fam = i === sp.italic ? 'Fraunces Italic' : 'Fraunces';
    const s = fitFont(c, line, fam, 104, 660);
    c.font = `400 ${s}px "${fam}"`; c.fillStyle = i === sp.italic ? C.red : C.ink; c.fillText(line, 64, y); y += s * 1.02;
  });
  // footer
  c.fillStyle = C.line; c.fillRect(70, 520, 660, 1);
  c.save(); c.beginPath(); c.arc(105, 568, 32, 0, Math.PI * 2); c.fillStyle = '#fbf7f0'; c.fill(); c.drawImage(logo, 75, 538, 60, 60); c.restore();
  c.fillStyle = C.ink; c.font = '700 26px "Manrope"'; c.fillText('Mali Holidays', 152, 562);
  c.fillStyle = C.ink3; c.font = '500 20px "Manrope"'; c.fillText('maliholidays.com · AC vehicles · open 24 hours', 152, 592);
  fs.writeFileSync(path.join(outDir, file), await cv.encode('jpeg', 84));
}

let n = 0;
for (const p of ALL_PATHS) { const sp = spec(p); if (sp) { await draw(sp, `${ogKey(p)}.jpg`); n++; } }
// guides
try {
  const { GUIDES } = await import('../src/guides.js');
  for (const g of GUIDES) { await draw({ eyebrow: 'Trip guide', title: g.og, italic: 1, stops: g.stops }, `guides-${g.slug}.jpg`); n++; }
} catch (e) { if (e.code !== 'ERR_MODULE_NOT_FOUND') throw e; }
console.log(`og: wrote ${n} images to public/og/`);
