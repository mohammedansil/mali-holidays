import { useEffect, useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useLang } from '../i18n.jsx';
import { usePlan } from '../state.jsx';
import { FLEET, ROUTES } from '../data.js';
import { routeSlug, TRIP_PAGES, tripBySlug, vehicleSlug } from '../data2.js';
import PageHead from '../components/PageHead.jsx';
import Vehicle from '../components/Vehicle.jsx';
import Magnetic from '../components/Magnetic.jsx';
import { Arrow } from '../components/Icons.jsx';
import Seasons from '../sections/Seasons.jsx';
import NotFound from './NotFound.jsx';
import { gsap, reduced } from '../lib/motion.js';

export default function TripPage() {
  const { slug } = useParams();
  const { t, lang } = useLang();
  const { plan } = usePlan();
  const tp = tripBySlug(slug);
  const hero = useRef(null);

  useEffect(() => {
    if (!tp || reduced()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo('.tpage__img img', { scale: 1.25 }, { scale: 1, duration: 1.8, ease: 'power3.out' });
      gsap.to('.tpage__img img', { yPercent: 12, ease: 'none', scrollTrigger: { trigger: '.tpage__img', start: 'top top', end: 'bottom top', scrub: true } });
    }, hero);
    return () => ctx.revert();
  }, [slug]);

  if (!tp) return <NotFound />;
  const copy = t.trips.items.find((x) => x.id === tp.id);
  const routes = ROUTES.filter((r) => tp.cats.includes(r.cat));
  const others = TRIP_PAGES.filter((x) => x.id !== tp.id);

  return (
    <div ref={hero}>
      <PageHead
        crumbs={[{ to: '/', label: t.nav2.home }, { label: copy.t }]}
        eyebrow={t.trip.eyebrow}
        title={copy.t}
        lede={copy.d}
        aside={<Magnetic><button className="btn btn--red" onClick={() => plan({ type: tp.id })}>{t.trip.cta} <Arrow /></button></Magnetic>}
      />
      <figure className="tpage__img"><img src={tp.img} alt="" /></figure>

      {tp.seasons.length > 0 && (
        <div className="tpage__block">
          <div className="wrap"><span className="label">{t.trip.when}</span></div>
          <Seasons only={tp.seasons} />
        </div>
      )}

      {routes.length > 0 && (
        <section className="tpage__block wrap" aria-label={t.trip.where}>
          <span className="label">{t.trip.where}</span>
          <ul className="rlist">
            {routes.map((r) => (
              <li key={r.en}>
                <Link to={`/routes/${routeSlug(r)}`} viewTransition data-cursor="Go">
                  <span className="display">{r[lang]}</span><Arrow />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="tpage__block wrap" aria-label={t.trip.vehicles}>
        <span className="label">{t.trip.vehicles}</span>
        <ul className="vstrip">
          {FLEET.map((v) => (
            <li key={v.seats}>
              <Link to={`/fleet/${vehicleSlug(v)}`} viewTransition>
                <Vehicle kind={v.kind} />
                <span><strong>{v.seats}</strong> {t.fleet.seats}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="tpage__block wrap" aria-label={t.trip.other}>
        <span className="label">{t.trip.other}</span>
        <ul className="tothers">
          {others.map((o) => (
            <li key={o.id}>
              <Link to={`/trips/${o.slug}`} viewTransition data-cursor="Go">
                <img src={o.img} alt="" loading="lazy" />
                <span className="display">{t.trips.items.find((x) => x.id === o.id).t}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
