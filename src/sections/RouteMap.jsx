import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLang } from '../i18n.jsx';
import { routeSlug } from '../data2.js';
import { CATEGORIES, COAST, HOME, project, ROUTES } from '../data.js';
import { gsap, reduced } from '../lib/motion.js';

// Curved leg between two projected points (bows to the right of travel)
function leg([x1, y1], [x2, y2], bend = 0.18) {
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  const dx = x2 - x1, dy = y2 - y1;
  return `Q${mx - dy * bend} ${my + dx * bend} ${x2} ${y2}`;
}

export default function RouteMap() {
  const { t, lang } = useLang();
  const [cat, setCat] = useState('all');
  const [hover, setHover] = useState(null);
  const root = useRef(null);

  const home = project(HOME.at);
  const coast = useMemo(() => 'M' + COAST.map((c) => project(c).map((n) => n.toFixed(1)).join(' ')).join(' L') + ' Z', []);
  const paths = useMemo(() => ROUTES.map((r) => {
    const pts = r.stops.map(project);
    let d = `M${home[0]} ${home[1]} `;
    let prev = home;
    pts.forEach((p) => { d += leg(prev, p) + ' '; prev = p; });
    return { ...r, d, end: pts[pts.length - 1], pts };
  }), []);

  // Draw the lines when they enter / when the filter changes
  useEffect(() => {
    const ctx = gsap.context(() => {
      const els = gsap.utils.toArray('.rmap__route.is-in path.rmap__line');
      els.forEach((p) => { const L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = reduced() ? 0 : L; });
      if (reduced()) return;
      gsap.to(els, {
        strokeDashoffset: 0, duration: 1.4, ease: 'power2.inOut', stagger: 0.06,
        scrollTrigger: { trigger: '.rmap__svg', start: 'top 70%', once: true },
      });
      gsap.from('.rmap__route.is-in .rmap__dot', { scale: 0, transformOrigin: 'center', transformBox: 'fill-box', duration: 0.5, ease: 'back.out(3)', stagger: 0.06, delay: 0.8, scrollTrigger: { trigger: '.rmap__svg', start: 'top 70%', once: true } });
    }, root);
    return () => ctx.revert();
  }, [cat]);

  const active = hover != null ? paths[hover] : null;
  const shown = (r) => cat === 'all' || r.cat === cat;

  return (
    <section className="rmap" id="routes" ref={root} data-sound="rain" aria-labelledby="routes-title">
      <div className="rmap__head wrap">
        <span className="label">{t.routes.eyebrow}</span>
        <h2 className="display" id="routes-title">{t.routes.title}</h2>
        <p>{t.routes.sub}</p>
        <div className="rmap__chips" role="group" aria-label="Filter trips">
          <button aria-pressed={cat === 'all'} onClick={() => setCat('all')}>{t.routes.all}</button>
          {CATEGORIES.map((c) => (
            <button key={c.id} aria-pressed={cat === c.id} onClick={() => setCat(c.id)}>{c[lang]}</button>
          ))}
        </div>
      </div>

      <div className="rmap__body wrap">
        <div className="rmap__mapwrap">
          <svg className="rmap__svg" viewBox="0 0 600 760" role="img" aria-label={t.routes.title}>
            <defs>
              <pattern id="dots" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r="1.1" fill="var(--ink-4)" /></pattern>
            </defs>
            <path d={coast} fill="url(#dots)" stroke="var(--ink-3)" strokeWidth="1.2" strokeLinejoin="round" />
            <text x="40" y="700" className="rmap__sea">Arabian Sea</text>
            <text x="470" y="470" className="rmap__sea">Bay of Bengal</text>
            {paths.map((r, i) => (
              <g key={r.en} className={`rmap__route ${shown(r) ? 'is-in' : 'is-out'} ${hover === i ? 'is-hover' : ''}`} onPointerEnter={() => setHover(i)} onPointerLeave={() => setHover(null)}>
                <path className="rmap__line" d={r.d} fill="none" />
                <path className="rmap__hit" d={r.d} fill="none" />
                {r.pts.map((p, k) => (<circle key={k} className="rmap__dot" cx={p[0]} cy={p[1]} r={k === r.pts.length - 1 ? 6 : 4} />))}
                <text className="rmap__name" x={r.end[0] > 420 ? r.end[0] - 10 : r.end[0] + 10} y={r.end[1] + 4} textAnchor={r.end[0] > 420 ? 'end' : 'start'}>{r[lang]}</text>
              </g>
            ))}
            <g className="rmap__home">
              <circle cx={home[0]} cy={home[1]} r="16" className="rmap__pulse" />
              <circle cx={home[0]} cy={home[1]} r="7" />
              <text x={home[0] - 14} y={home[1] + 4} textAnchor="end">{HOME.name[lang]}</text>
            </g>
          </svg>

          <div className={`rmap__card ${active?.photo ? 'is-on' : ''}`} aria-hidden="true">
            {active?.photo && <img src={active.photo} alt="" />}
            {active && <p>{active[lang]}</p>}
          </div>
        </div>

        <ol className="rmap__list">
          {CATEGORIES.map((c) => (
            <li key={c.id} className={cat === 'all' || cat === c.id ? '' : 'is-dim'}>
              <span className="rmap__cat">{c[lang]}</span>
              <ul>
                {paths.map((r, i) => r.cat === c.id && (
                  <li key={r.en}>
                    <Link to={`/routes/${routeSlug(r)}`} viewTransition onPointerEnter={() => setHover(i)} onPointerLeave={() => setHover(null)} onFocus={() => setHover(i)} onBlur={() => setHover(null)} data-cursor="Go">
                      {r[lang]} <span aria-hidden="true">→</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
          ))}
          <li className="rmap__more">{t.routes.more} <Link to="/trip-builder" viewTransition className="rmap__builder">{t.nav2.builder} →</Link></li>
        </ol>
      </div>
    </section>
  );
}
