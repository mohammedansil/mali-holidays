import { useEffect, useRef, useState } from 'react';
import { featuredSeason, keralaMonth } from '../data2.js';
import { usePlan } from '../state.jsx';
import { useLang } from '../i18n.jsx';
import { CONTACT, FLEET, ROUTES } from '../data.js';
import Vehicle from '../components/Vehicle.jsx';
import Magnetic from '../components/Magnetic.jsx';
import { Arrow, Star } from '../components/Icons.jsx';
import { gsap, reduced, scrollToId } from '../lib/motion.js';

export default function Hero({ ready }) {
  const { t, lang } = useLang();
  const root = useRef(null);
  const { plan } = usePlan();
  const [season, setSeason] = useState(null);
  useEffect(() => { setSeason(featuredSeason(keralaMonth())); }, []);

  // Intro once the loader lifts
  useEffect(() => {
    if (!ready) return;
    const ctx = gsap.context(() => {
      if (reduced()) return;
      gsap.timeline()
        .from('.hero .line-inner', { yPercent: 110, rotate: 2, duration: 1.2, stagger: 0.12 })
        .from('.hero__meta > *, .hero__side > *', { y: 24, opacity: 0, stagger: 0.07, duration: 0.8 }, '-=0.8')
        .from('.hero__road', { scaleX: 0, transformOrigin: 'left', duration: 1.2, ease: 'power4.inOut' }, '-=1')
        .from('.hero__bus', { xPercent: -160, duration: 1.6, ease: 'power3.out' }, '-=0.9');
    }, root);
    return () => ctx.revert();
  }, [ready, lang]);

  // Scroll: the sun rises, the vehicle drives off, the type drifts
  useEffect(() => {
    if (reduced()) return;
    const ctx = gsap.context(() => {
      const st = { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true };
      gsap.to('.hero__sun', { yPercent: -55, scale: 1.25, scrollTrigger: st, ease: 'none' });
      gsap.to('.hero__bus', { x: () => innerWidth * 0.9, scrollTrigger: st, ease: 'none' });
      gsap.to('.hero__l1', { xPercent: -6, scrollTrigger: st, ease: 'none' });
      gsap.to('.hero__l2', { xPercent: 5, scrollTrigger: st, ease: 'none' });
      gsap.to('.hero__marquee-track', { xPercent: -50, ease: 'none', duration: 40, repeat: -1 });
    }, root);
    return () => ctx.revert();
  }, []);

  const names = ROUTES.map((r) => r[lang]);

  return (
    <section className="hero" id="top" ref={root} data-sound="dawn">
      <div className="hero__sun" aria-hidden="true" />
      <div className="hero__meta wrap">
        <span className="label"><span className="hero__day">{t.hero.eyebrow}</span><span className="hero__night">{t.night.eyebrow}</span></span>
        <ul className="hero__stats">
          <li><strong>{CONTACT.rating}</strong><Star /><span>{t.hero.stats[0]}</span></li>
          <li><strong>{FLEET.length}</strong><span>{t.hero.stats[1]}</span></li>
          <li><strong>24h</strong><span>{t.hero.stats[2]}</span></li>
        </ul>
      </div>

      {season && (
        <div className="wrap hero__season-wrap">
          <button className="hero__season" onClick={() => plan({ type: season.type, to: season.to })} data-cursor="Plan">
            <span className="hero__season-dot" aria-hidden="true" />
            {season.msg[lang]} <span aria-hidden="true">→</span>
          </button>
        </div>
      )}

      <h1 className="hero__title display wrap">
        <span className="line-mask hero__l1"><span className="line-inner">{t.hero.l1}</span></span>
        <span className="line-mask hero__l2"><span className="line-inner"><em>{t.hero.l2}</em></span></span>
      </h1>

      <div className="hero__side wrap">
        <p className="hero__sub">{t.hero.sub}</p>
        <Magnetic>
          <a href="#plan" className="btn btn--red" data-cursor="Go" onClick={(e) => { e.preventDefault(); scrollToId('plan'); }}>
            {t.hero.cta} <Arrow />
          </a>
        </Magnetic>
      </div>

      <div className="hero__stage" aria-hidden="true">
        <div className="hero__bus"><Vehicle kind="traveller" moving /></div>
        <div className="hero__road" />
      </div>

      <div className="hero__marquee" aria-hidden="true">
        <div className="hero__marquee-track display">
          {[...names, ...names].map((n, i) => (<span key={i}>{n}<i>✦</i></span>))}
        </div>
      </div>
      <p className="hero__scroll">{t.hero.scroll}</p>
    </section>
  );
}
