// Privacy-friendly tap counter: no cookies, no personal data — just "which button, on which page, which day".
// Counts are stored by the Cloudflare Pages Function at /api/tap (functions/api/tap.js) in Workers KV.

export function track(action, page = location.pathname) {
  try {
    const body = JSON.stringify({ a: action, p: page });
    if (navigator.sendBeacon) navigator.sendBeacon('/api/tap', new Blob([body], { type: 'application/json' }));
    else fetch('/api/tap', { method: 'POST', body, keepalive: true, headers: { 'Content-Type': 'application/json' } });
  } catch { /* never block the visitor */ }
}

// One listener for the whole site: any WhatsApp or phone link is counted automatically.
export function autoTrack() {
  const on = (e) => {
    const a = e.target.closest?.('a[href]');
    if (!a) return;
    const h = a.getAttribute('href');
    if (h.startsWith('https://wa.me/')) track('whatsapp');
    else if (h.startsWith('tel:')) track('call');
  };
  document.addEventListener('click', on, { capture: true });
  return () => document.removeEventListener('click', on, { capture: true });
}
