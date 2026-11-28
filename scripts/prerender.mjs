// Writes a static, crawlable HTML file for every route (Google sees full content), plus sitemap.xml and robots.txt.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const { render, metaFor, canonical, ALL_PATHS, SITE } = await import(pathToFileURL(path.join(root, 'dist-ssr/entry-server.js')).href);
const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

for (const url of ALL_PATHS) {
  const m = metaFor(url);
  let html = template
    .replace('<!--app-->', render(url))
    .replace(/<title>.*?<\/title>/s, `<title>${esc(m.title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*/, `$1${esc(m.description)}`)
    .replace(/(<meta property="og:title" content=")[^"]*/, `$1${esc(m.title)}`)
    .replace(/(<meta property="og:description" content=")[^"]*/, `$1${esc(m.description)}`)
    .replace(/(<meta property="og:image" content=")[^"]*/, `$1${SITE}${m.image}`)
    .replace(/(<link rel="canonical" href=")[^"]*/, `$1${canonical(url)}`)
    .replace(/(<meta property="og:url" content=")[^"]*/, `$1${canonical(url)}`);
  const out = url === '/' ? path.join(dist, 'index.html') : path.join(dist, url, 'index.html');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html);
}
// 404 page for the host
fs.writeFileSync(path.join(dist, '404.html'), template.replace('<!--app-->', render('/__404')).replace(/<title>.*?<\/title>/s, '<title>Page not found · Mali Holidays</title>'));

const today = new Date().toISOString().slice(0, 10);
fs.writeFileSync(path.join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${ALL_PATHS.map((u) => `  <url><loc>${canonical(u)}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(dist, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
fs.rmSync(path.join(root, 'dist-ssr'), { recursive: true, force: true });
console.log(`prerendered ${ALL_PATHS.length} pages + 404, sitemap.xml, robots.txt`);
