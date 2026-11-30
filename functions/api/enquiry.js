// Cloudflare Pages Function: POST /api/enquiry
// Receives the trip-planner form, emails it to the owner via Cloudflare Email Sending (binding EMAIL — no API key),
// and keeps a 30-day copy in KV (binding STATS) so an enquiry is never lost even if email fails.
//
// Bindings (Pages → Settings → Bindings):  EMAIL (Email Sending)  ·  STATS (KV mali-stats)
// Optional variables: NOTIFY_EMAIL (default below), FROM_EMAIL (default enquiries@maliholidays.com)

const NOTIFY_DEFAULT = 'mohadanxil@gmail.com';
const FROM_DEFAULT = 'enquiries@maliholidays.com';
const json = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

const clean = (v, n = 120) => String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, n);
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export async function onRequestPost({ request, env }) {
  let b;
  try { b = await request.json(); } catch { return json({ ok: false, error: 'bad_request' }, 400); }
  if (b?.hp) return json({ ok: true }); // honeypot: pretend success to bots, send nothing

  const people = Math.min(49, Math.max(1, parseInt(b.people, 10) || 0));
  const phone = clean(b.phone, 30);
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 7 || digits.length > 15) return json({ ok: false, error: 'phone' }, 400);
  const d = {
    people,
    type: clean(b.type, 40), from: clean(b.from, 80), to: clean(b.to, 80),
    date: clean(b.date, 20), days: clean(b.days, 4), name: clean(b.name, 80), phone,
    lang: b.lang === 'ml' ? 'Malayalam' : 'English', page: clean(b.page, 120),
  };

  // light per-visitor rate limit (5 per hour)
  if (env.STATS) {
    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    const k = `rl:${ip}:${new Date().toISOString().slice(0, 13)}`;
    const n = parseInt((await env.STATS.get(k)) || '0', 10);
    if (n >= 5) return json({ ok: false, error: 'rate' }, 429);
    await env.STATS.put(k, String(n + 1), { expirationTtl: 3700 });
  }

  const id = `enq:${new Date().toISOString()}:${Math.random().toString(36).slice(2, 6)}`;
  if (env.STATS) await env.STATS.put(id, JSON.stringify(d), { expirationTtl: 60 * 60 * 24 * 30 });

  // WhatsApp reply link: bare 10-digit Indian numbers get +91
  const wa = digits.length === 10 ? `91${digits}` : digits.replace(/^0+/, '');
  const rows = [
    ['Name', d.name || '—'], ['Phone', d.phone], ['People', String(d.people)], ['Trip type', d.type || '—'],
    ['From', d.from || '—'], ['To', d.to || '—'], ['Date', d.date || '—'], ['Days', d.days || '—'],
    ['Language', d.lang], ['Sent from', d.page || '/'],
  ];
  const subject = `Trip enquiry — ${d.people} people${d.to ? ` to ${d.to}` : ''}${d.name ? ` (${d.name})` : ''}`;
  const text = `${rows.map(([k, v]) => `${k}: ${v}`).join('\n')}\n\nReply on WhatsApp: https://wa.me/${wa}\nCall: ${d.phone}`;
  const html = `<div style="font-family:system-ui,sans-serif;max-width:520px"><h2 style="margin:0 0 12px">New trip enquiry</h2><table style="border-collapse:collapse;width:100%">${rows.map(([k, v]) => `<tr><td style="padding:6px 10px;border-bottom:1px solid #eee;color:#777">${k}</td><td style="padding:6px 10px;border-bottom:1px solid #eee"><b>${esc(v)}</b></td></tr>`).join('')}</table><p style="margin-top:16px"><a href="https://wa.me/${wa}" style="background:#25d366;color:#fff;padding:10px 16px;border-radius:999px;text-decoration:none;font-weight:600">Reply on WhatsApp</a> &nbsp; <a href="tel:${esc(d.phone)}">Call ${esc(d.phone)}</a></p><p style="color:#999;font-size:12px">Sent from maliholidays.com</p></div>`;

  try {
    if (!env.EMAIL) throw new Error('EMAIL binding missing');
    await env.EMAIL.send({ to: env.NOTIFY_EMAIL || NOTIFY_DEFAULT, from: env.FROM_EMAIL || FROM_DEFAULT, subject, text, html });
    return json({ ok: true });
  } catch (e) {
    // Saved in KV, but the owner was not emailed — tell the visitor honestly so they use WhatsApp/call.
    return json({ ok: false, error: 'email', saved: !!env.STATS }, 502);
  }
}

export const onRequest = () => new Response('Method not allowed', { status: 405 });
