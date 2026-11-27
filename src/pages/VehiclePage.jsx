import { useEffect, useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useLang } from '../i18n.jsx';
import { usePlan } from '../state.jsx';
import { FLEET } from '../data.js';
import { vehicleBySlug, vehicleSlug } from '../data2.js';
import PageHead from '../components/PageHead.jsx';
import Vehicle from '../components/Vehicle.jsx';
import Magnetic from '../components/Magnetic.jsx';
import { WhatsApp, Arrow } from '../components/Icons.jsx';
import { waLink } from '../components/Chrome.jsx';
import Inside from '../sections/Inside.jsx';
import NotFound from './NotFound.jsx';
import { gsap, reduced } from '../lib/motion.js';

export default function VehiclePage() {
  const { slug } = useParams();
  const { t, lang } = useLang();
  const { plan } = usePlan();
  const v = vehicleBySlug(slug);
  const stage = useRef(null);

  useEffect(() => {
    if (!v || reduced()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo('.vpage__vehicle', { xPercent: -110, opacity: 0 }, { xPercent: 0, opacity: 1, duration: 1.4, ease: 'power4.out' });
      gsap.fromTo('.vpage__vehicle .wheel', { rotate: -720 }, { rotate: 0, duration: 1.4, ease: 'power4.out' });
      gsap.to('.vpage__vehicle', { y: -3, repeat: -1, yoyo: true, duration: 0.18, ease: 'sine.inOut', delay: 1.4, repeatDelay: 2.4 });
    }, stage);
    return () => ctx.revert();
  }, [slug]);

  if (!v) return <NotFound />;
  const i = FLEET.indexOf(v);
  const prev = FLEET[i - 1], next = FLEET[i + 1];

  return (
    <>
      <PageHead
        crumbs={[{ to: '/', label: t.nav2.home }, { to: '/fleet', label: t.fleetPage.title }, { label: `${v.seats} · ${v.name[lang]}` }]}
        eyebrow={`${String(i + 1).padStart(2, '0')} / ${FLEET.length} · ${t.fleet.ac}`}
        title={[`${v.seats} ${t.fleet.seats}`, v.name[lang]]}
        lede={t.vehicle.fits(v.seats)}
        aside={
          <div className="vpage__ctas">
            <Magnetic><a className="btn btn--red" href={waLink(t.waVehicle(v))} target="_blank" rel="noopener"><WhatsApp /> {t.vehicle.ask}</a></Magnetic>
            <button className="btn btn--ghost" onClick={() => plan({ people: v.seats })}>{t.nav.plan} <Arrow /></button>
          </div>
        }
      />

      <section className="vpage__stage" ref={stage} aria-label={v.name[lang]}>
        <span className="vpage__ghost display" aria-hidden="true">{v.seats}</span>
        <div className="vpage__vehicle" style={{ viewTransitionName: `veh-${v.seats}` }}><Vehicle kind={v.kind} title={`${v.seats}-seat ${v.name.en}`} /></div>
        <div className="vpage__road" />
        <p className="vpage__illus">{t.vehicle.illus}</p>
      </section>

      <section className="vpage__specs wrap" aria-label={t.vehicle.specs}>
        <dl>
          <div><dt>{t.vehicle.seats}</dt><dd className="display">{v.seats}</dd></div>
          <div><dt>{t.vehicle.ac}</dt><dd className="display">{t.vehicle.yes}</dd></div>
          <div><dt>{t.trust.points[2].t}</dt><dd>{t.trust.points[2].d}</dd></div>
          <div><dt>{t.trust.points[3].t}</dt><dd>{t.trust.points[3].d}</dd></div>
        </dl>
      </section>

      <Inside fixed={v.seats} />

      <nav className="vpage__pager wrap" aria-label="Other vehicles">
        {prev ? <Link to={`/fleet/${vehicleSlug(prev)}`} viewTransition className="vpage__pg" data-cursor="←"><small>← {t.vehicle.prev}</small><span className="display">{prev.seats}</span><em>{prev.name[lang]}</em></Link> : <span />}
        <Link to="/fleet" viewTransition className="vpage__all">{t.vehicle.back}</Link>
        {next ? <Link to={`/fleet/${vehicleSlug(next)}`} viewTransition className="vpage__pg vpage__pg--next" data-cursor="→"><small>{t.vehicle.next} →</small><span className="display">{next.seats}</span><em>{next.name[lang]}</em></Link> : <span />}
      </nav>
    </>
  );
}
