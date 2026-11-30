// mali-mailer — sends the enquiry email through Cloudflare Email Sending.
// Recipient and sender are fixed here on purpose: callers can only supply the subject and body.
const TO = 'mohadanxil@gmail.com';
const FROM = 'enquiries@maliholidays.com';

export default {
  async fetch(request, env) {
    if (request.method !== 'POST') return new Response('Method not allowed', { status: 405 });
    let m;
    try { m = await request.json(); } catch { return new Response('Bad request', { status: 400 }); }
    const subject = String(m.subject || '').slice(0, 200);
    const text = String(m.text || '').slice(0, 5000);
    const html = String(m.html || '').slice(0, 20000);
    if (!subject || !text) return new Response('Bad request', { status: 400 });
    try {
      const r = await env.EMAIL.send({ to: TO, from: FROM, subject, text, html });
      return Response.json({ ok: true, id: r.messageId });
    } catch (e) {
      return Response.json({ ok: false, code: e?.code || 'send_failed', message: String(e?.message || e).slice(0, 200) }, { status: 502 });
    }
  },
};
