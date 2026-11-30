import { useEffect, useLayoutEffect, useRef } from 'react';
import { useLang } from '../i18n.jsx';
import { FLEET } from '../data.js';
import Vehicle from '../components/Vehicle.jsx';
import { Link } from 'react-router-dom';
import { gsap, ScrollTrigger } from '../lib/motion.js';
import { vehicleSlug } from '../data2.js';

const usePinEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

// Desktop: vertical scroll drives a pinned horizontal track. Touch: native swipe with snap.
export default function Fleet() {
  const { t, lang } = useLang();
  const root = useRef(null);
  const track = useRef(null);

  // ScrollTrigger must remove its pin spacer before React removes the section.
  usePinEffect(() => {
    const section = root.current;
    const rail = track.current;
    const media = gsap.matchMedia();
    media.add('(min-width: 900px) and (pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
      const dist = () => rail.scrollWidth - section.clientWidth;
      const tween = gsap.to(rail, {
        x: () => -dist(), ease: 'none',
        scrollTrigger: { trigger: root.current, pin: true, scrub: 1, start: 'top top', end: () => `+=${dist()}`, invalidateOnRefresh: true },
      });
      rail.querySelectorAll('.fcard').forEach((card) => {
        gsap.from(card.querySelector('.vehicle'), {
          xPercent: -40, opacity: 0, ease: 'none',
          scrollTrigger: { trigger: card, containerAnimation: tween, start: 'left 95%', end: 'left 55%', scrub: true },
        });
      });
      const revealFocusedCard = ({ target }) => {
        if (!target.matches('.fcard:focus-visible')) return;
        const { left, right } = target.getBoundingClientRect();
        if (left >= 0 && right <= section.clientWidth) return;
        const trigger = tween.scrollTrigger;
        const centered = target.offsetLeft - (section.clientWidth - target.offsetWidth) / 2;
        trigger.scroll(trigger.start + gsap.utils.clamp(0, dist(), centered));
        ScrollTrigger.update();
        trigger.getTween()?.progress(1);
      };
      rail.addEventListener('focusin', revealFocusedCard);
      return () => rail.removeEventListener('focusin', revealFocusedCard);
    }, section);
    return () => media.revert();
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
          >
            <span className="fcard__idx" aria-hidden="true">{String(i + 1).padStart(2, '0')} / {FLEET.length}</span>
            <span className="fcard__num display" aria-hidden="true">{v.seats}</span>
            <span className="fcard__art" aria-hidden="true"><Vehicle kind={v.kind} /></span>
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
