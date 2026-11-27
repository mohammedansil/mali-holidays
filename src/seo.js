import { useEffect } from 'react';
import { CONTACT, HOME } from './data.js';
import { km, routeBySlug, SITE, tripBySlug, vehicleBySlug } from './data2.js';

const BRAND = 'Mali Holidays';
const TRIP_TITLES = {
  wedding: ['Wedding & family trip vehicles', 'AC Tempo Travellers, coaches and cars for weddings and family functions from Irinjalakuda.'],
  pilgrim: ['Pilgrimage & parish trips', 'Sabarimala, Velankanni, Nalambalam, Guruvayur and more — AC vehicles with experienced drivers from Irinjalakuda.'],
  school: ['School & college tour buses', 'Study tours and IVs across South India in AC coaches and Tempo Travellers from Irinjalakuda.'],
  corporate: ['Corporate & staff transport', 'AC vehicles for offsites, events and staff movement — Irinjalakuda, Thrissur.'],
};

// English meta for every route — used by the browser and by the prerender script.
export function metaFor(path) {
  const base = { title: `${BRAND} — Contract carriage from Irinjalakuda`, description: `AC buses, Tempo Travellers and cars for weddings, pilgrimages, schools and corporate trips across South India. Irinjalakuda, since ${CONTACT.since}. Open 24 hours.`, image: '/img/hill-road.jpg' };
  const seg = path.split('/').filter(Boolean);
  if (seg[0] === 'fleet' && seg[1]) {
    const v = vehicleBySlug(seg[1]);
    if (v) return { ...base, title: `${v.seats}-seater AC ${v.name.en} for hire in Irinjalakuda · ${BRAND}`, description: `Hire a ${v.seats}-seat air-conditioned ${v.name.en} with an experienced driver for trips across South India. ${BRAND}, Irinjalakuda.` };
  }
  if (seg[0] === 'fleet') return { ...base, title: `Our fleet — 10 AC vehicles, 5 to 49 seats · ${BRAND}`, description: 'Cars, Tempo Travellers and coaches — all air-conditioned — for groups of every size. Irinjalakuda, Thrissur.' };
  if (seg[0] === 'trips') {
    const tp = tripBySlug(seg[1]);
    if (tp) { const [t, d] = TRIP_TITLES[tp.id]; return { ...base, title: `${t} · ${BRAND}`, description: d, image: tp.img }; }
  }
  if (seg[0] === 'routes') {
    const r = routeBySlug(seg[1]);
    if (r) {
      const k = Math.round(km(HOME.at, r.stops[0]) / 10) * 10;
      return { ...base, title: `Irinjalakuda to ${r.en} by Tempo Traveller or coach · ${BRAND}`, description: `AC vehicle hire from Irinjalakuda to ${r.en} (approx. ${k} km). Experienced drivers, permits arranged for interstate trips. Ask for a quote on WhatsApp.`, image: r.photo || base.image };
    }
  }
  if (seg[0] === 'trip-builder') return { ...base, title: `Build a multi-stop trip · ${BRAND}`, description: 'Pick your stops across South India, see approximate distance and days, and send the route to us on WhatsApp.' };
  if (seg[0] === 'faq') return { ...base, title: `Questions & answers · ${BRAND}`, description: 'Permits, driver bata, tolls, night halts, booking and cancellation — what to know before you book.' };
  return base;
}

// Cloudflare Pages serves folder pages at a trailing-slash URL (/fleet/17-seater/), so canonicals match that.
export const canonical = (path) => `${SITE}${path === "/" ? "/" : path.replace(/\/?$/, "/")}`;

export function useMeta(path) {
  useEffect(() => {
    const m = metaFor(path);
    document.title = m.title;
    const set = (sel, attr, val) => { const el = document.querySelector(sel); if (el) el.setAttribute(attr, val); };
    set('meta[name="description"]', 'content', m.description);
    set('meta[property="og:title"]', 'content', m.title);
    set('meta[property="og:description"]', 'content', m.description);
    set('link[rel="canonical"]', 'href', canonical(path));
  }, [path]);
}
export { HOME };
