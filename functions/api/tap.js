// Cloudflare Pages Function: POST /api/tap  { a: action, p: page }
// Increments daily counters in the STATS KV namespace. Keys look like:
//   2026-11-28:whatsapp            (all pages)
//   2026-11-28:whatsapp:/routes/velankanni/
// View them in Cloudflare → Storage & databases → Workers KV → mali-stats.
const ACTIONS = new Set(['whatsapp', 'call', 'email', 'builder', 'share', 'sound']);

export async function onRequestPost({ request, env }) {
  if (!env.STATS) return new Response(null, { status: 204 });
  let body;
  try { body = await request.json(); } catch { return new Response(null, { status: 400 }); }
  const a = String(body?.a || '');
  if (!ACTIONS.has(a)) return new Response(null, { status: 400 });
  const p = String(body?.p || '/').slice(0, 120).replace(/[^a-z0-9/_-]/gi, '');
  const day = new Date().toISOString().slice(0, 10);
  const bump = async (k) => { const n = parseInt((await env.STATS.get(k)) || '0', 10); await env.STATS.put(k, String(n + 1)); };
  await Promise.all([bump(`${day}:${a}`), bump(`${day}:${a}:${p}`)]);
  return new Response(null, { status: 204 });
}

export const onRequest = () => new Response('Method not allowed', { status: 405 });
