import { useEffect, useRef } from 'react';
import { useLang } from '../i18n.jsx';
import { FLEET } from '../data.js';
import Vehicle from '../components/Vehicle.jsx';
import { Link } from 'react-router-dom';
import { gsap, ScrollTrigger, coarse, reduced } from '../lib/motion.js';
import { vehicleSlug } from '../data2.js';

// Desktop: vertical scroll drives a pinned horizontal track. Touch: native swipe with snap.
export default function Fleet() {
  const { t, lang } = useLang();
  const root = useRef(null);
  const track = useRef(null);

  useEffect(() => {
    if (reduced() || coarse() || innerWidth < 900) return;
    const ctx = gsap.context(() => {
      const dist = () => track.current.scrollWidth - innerWidth;
      const tween = gsap.to(track.current, {
        x: () => -dist(), ease: 'none',
        scrollTrigger: { trigger: root.current, pin: true, scrub: 1, start: 'top top', end: () => `+=${dist()}`, invalidateOnRefresh: true },
      });
      gsap.utils.toArray('.fcard').forEach((card) => {
        gsap.from(card.querySelector('.vehicle'), {
          xPercent: -40, opacity: 0, ease: 'none',
          scrollTrigger: { trigger: card, containerAnimation: tween, start: 'left 95%', end: 'left 55%', scrub: true },
        });
      });
    }, root);
    const r = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(r);
    return () => ctx.revert();
  }, [lang]);

  return (
    <section className="fleet" id="fleet" ref={root} data-sound="road">
      <div className="fleet__track" ref={track}>
        <header className="fleet__intro">
          <span className="label">{t.fleet.eyebrow}</span>
          <h2 className="display">{t.fleet.title}</h2>
          <p className="fleet__drag" aria-hidden="true">→</p>
        </header>
        {FLEET.map((v, i) => (
          <Link
            key={v.seats}
            className="fcard"
            data-cursor={t.fleet.seats}
            to={`/fleet/${vehicleSlug(v)}`}
            viewTransition
            aria-label={`${v.seats} ${t.fleet.seats} ${v.name[lang]}`}
          >
            <span className="fcard__idx">{String(i + 1).padStart(2, '0')} / {FLEET.length}</span>
            <span className="fcard__num display">{v.seats}</span>
            <span className="fcard__art"><Vehicle kind={v.kind} /></span>
            <span className="fcard__meta">
              <strong>{v.name[lang]}</strong>
              <span>{v.seats} {t.fleet.seats} · {t.fleet.ac}</span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
