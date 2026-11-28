import { useEffect, useMemo, useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useLang } from '../i18n.jsx';
import { usePlan } from '../state.jsx';
import { CATEGORIES, COAST, FLEET, HOME, project, ROUTES } from '../data.js';
import { hours, routeBySlug, routeKm, routeSlug, SEASONS, vehicleSlug } from '../data2.js';
import PageHead from '../components/PageHead.jsx';
import Vehicle from '../components/Vehicle.jsx';
import Magnetic from '../components/Magnetic.jsx';
import { Arrow } from '../components/Icons.jsx';
import NotFound from './NotFound.jsx';
import Weather from '../components/Weather.jsx';
import { gsap, reduced } from '../lib/motion.js';

export function MiniMap({ stops, className = '' }) {
  const coast = useMemo(() => 'M' + COAST.map((c) => project(c).map((n) => n.toFixed(1)).join(' ')).join(' L') + ' Z', []);
  const pts = [HOME.at, ...stops].map(project);
  const d = pts.map((p, i) => {
    if (i === 0) return `M${p[0]} ${p[1]}`;
    const [x1, y1] = pts[i - 1];
    const mx = (x1 + p[0]) / 2, my = (y1 + p[1]) / 2, dx = p[0] - x1, dy = p[1] - y1;
    return `Q${mx - dy * 0.18} ${my + dx * 0.18} ${p[0]} ${p[1]}`;
  }).join(' ');
  const ref = useRef(null);
  useEffect(() => {
    const path = ref.current?.querySelector('.mm__line');
    if (!path) return;
    const L = path.getTotalLength();
    path.style.strokeDasharray = L;
    path.style.strokeDashoffset = reduced() ? 0 : L;
    if (!reduced()) gsap.to(path, { strokeDashoffset: 0, duration: 1.6, ease: 'power2.inOut', delay: 0.3 });
    const bus = ref.current.querySelector('.mm__bus');
    if (bus && !reduced()) {
      const o = { p: 0 };
      gsap.to(o, { p: 1, duration: 1.6, ease: 'power2.inOut', delay: 0.3, onUpdate: () => { const pt = path.getPointAtLength(o.p * L); bus.setAttribute('transform', `translate(${pt.x} ${pt.y})`); } });
    }
  }, [d]);
  return (
    <svg ref={ref} className={`mm ${className}`} viewBox="0 0 600 760" aria-hidden="true">
      <defs><pattern id="mmdots" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r="1.1" fill="var(--ink-4)" /></pattern></defs>
      <path d={coast} fill="url(#mmdots)" stroke="var(--ink-3)" strokeWidth="1.2" />
      <path className="mm__line" d={d} fill="none" stroke="var(--red)" strokeWidth="3" strokeLinecap="round" />
      {pts.map((p, i) => (<circle key={i} cx={p[0]} cy={p[1]} r={i === 0 ? 8 : 6} fill={i === 0 ? 'var(--ink)' : 'var(--paper)'} stroke="var(--red)" strokeWidth="2.5" />))}
      <g className="mm__bus" transform={`translate(${pts[pts.length - 1][0]} ${pts[pts.length - 1][1]})`}><circle r="11" fill="var(--red)" /><circle r="4" fill="var(--paper)" /></g>
    </svg>
  );
}

export default function RoutePage() {
  const { slug } = useParams();
  const { t, lang } = useLang();
  const { plan } = usePlan();
  const r = routeBySlug(slug);
  if (!r) return <NotFound />;

  const k = Math.round(routeKm([HOME.at, ...r.stops]) / 10) * 10;
  const h = Math.round(hours(k));
  const cat = CATEGORIES.find((c) => c.id === r.cat);
  const season = SEASONS.find((s) => s.to && r.en.startsWith(s.to));
  const more = ROUTES.filter((x) => x.cat === r.cat && x.en !== r.en);

  return (
    <>
      <PageHead
        crumbs={[{ to: '/', label: t.nav2.home }, { to: '/#routes', label: t.nav.routes }, { label: r[lang] }]}
        eyebrow={`${t.route.eyebrow} · ${cat[lang]}`}
        title={[t.route.from, `→ ${r[lang]}`]}
        aside={<Magnetic><button className="btn btn--red" onClick={() => plan({ to: r[lang], type: r.cat === 'pilgrim' ? 'pilgrim' : 'family' })}>{t.route.cta} <Arrow /></button></Magnetic>}
      />
      <section className="rpage wrap" data-sound="rain">
        <div className="rpage__map"><MiniMap stops={r.stops} /></div>
        <div className="rpage__facts">
          <dl>
            <div><dt>{t.route.approx}</dt><dd className="display">~{k}<small> km</small></dd></div>
            <div><dt>{t.route.drive}</dt><dd className="display">~{h}<small> {t.route.hrs}</small></dd></div>
            {season && <div><dt>{t.route.season}</dt><dd className="rpage__season">{season[lang]}</dd></div>}
          </dl>
          <p className="rpage__note">{t.route.note}</p>
          <Weather at={r.stops[r.stops.length - 1]} place={r[lang].split(' – ').pop()} />
          {r.photo && <figure className="rpage__photo"><img src={r.photo} alt={`${r.en} — Mali Holidays`} loading="lazy" /></figure>}
        </div>
      </section>

      <section className="tpage__block wrap" aria-label={t.route.vehicles}>
        <span className="label">{t.route.vehicles}</span>
        <ul className="vstrip">
          {FLEET.map((v) => (
            <li key={v.seats}><Link to={`/fleet/${vehicleSlug(v)}`} viewTransition><Vehicle kind={v.kind} /><span><strong>{v.seats}</strong> {t.fleet.seats}</span></Link></li>
          ))}
        </ul>
      </section>

      {more.length > 0 && (
        <section className="tpage__block wrap" aria-label={t.route.more}>
          <span className="label">{t.route.more}</span>
          <ul className="rlist">
            {more.map((m) => (<li key={m.en}><Link to={`/routes/${routeSlug(m)}`} viewTransition data-cursor="Go"><span className="display">{m[lang]}</span><Arrow /></Link></li>))}
          </ul>
        </section>
      )}
    </>
  );
}
