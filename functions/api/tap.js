import { ALL_PATHS, SITE } from '../../src/data2.js';

const ACTIONS = new Set(['whatsapp', 'call', 'email', 'builder', 'share', 'sound']);
const PAGES = new Set(ALL_PATHS);
const MAX_BYTES = 256;
const reply = (status) => new Response(null, { status, headers: { 'Cache-Control': 'no-store' } });

export async function onRequestPost({ request, env }) {
  const { origin, pathname } = new URL(request.url);
  if (pathname !== '/api/tap' && pathname !== '/api/tap/') return reply(404);
  if (origin !== (env.TAP_ORIGIN || SITE) || request.headers.get('Origin') !== origin ||
      ['cross-site', 'same-site'].includes(request.headers.get('Sec-Fetch-Site'))) return reply(403);
  if (request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase() !== 'application/json') return reply(415);
  if (Number(request.headers.get('Content-Length')) > MAX_BYTES) return reply(413);
  if (!request.body) return reply(400);

  let body;
  const reader = request.body.getReader();
  try {
    const bytes = new Uint8Array(MAX_BYTES);
    let size = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (size + value.length > MAX_BYTES) {
        await reader.cancel();
        return reply(413);
      }
      bytes.set(value, size);
      size += value.length;
    }
    body = JSON.parse(new TextDecoder().decode(bytes.subarray(0, size)));
  } catch {
    return reply(400);
  }

  const { a, p } = body ?? {};
  const page = p === '/' ? '/' : typeof p === 'string' ? p.replace(/\/$/, '') : '';
  if (!ACTIONS.has(a) || !PAGES.has(page)) return reply(400);
  if (!env.TAP_DB) return reply(503);

  const day = new Date().toISOString().slice(0, 10);
  try {
    await env.TAP_DB.prepare(`
      INSERT INTO tap_counts (day, action, page, count) VALUES (?, ?, ?, 1)
      ON CONFLICT (day, action, page) DO UPDATE SET count = count + 1
    `).bind(day, a, page).run();
    return reply(204);
  } catch (error) {
    console.error('Tap count write failed', error);
    return reply(503);
  }
}

export const onRequest = () => new Response(null, { status: 405, headers: { Allow: 'POST' } });
