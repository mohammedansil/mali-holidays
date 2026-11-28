import { useEffect, useLayoutEffect, useRef, useState } from 'react';

const useIso = typeof window === 'undefined' ? useEffect : useLayoutEffect;
import { useLang } from '../i18n.jsx';
import { bestFit, FLEET } from '../data.js';
import Vehicle from '../components/Vehicle.jsx';
import Magnetic from '../components/Magnetic.jsx';
import { WhatsApp } from '../components/Icons.jsx';
import { waLink } from '../components/Chrome.jsx';
import { gsap, reduced } from '../lib/motion.js';
import { usePlan } from '../state.jsx';

const MAX = FLEET[FLEET.length - 1].seats;

export default function Matcher() {
  const { t, lang } = useLang();
  const { people, setPeople } = usePlan();
  const fit = bestFit(people);
  const [shown, setShown] = useState(fit);
  const stage = useRef(null);
  const numRef = useRef(null);
  const shownNum = useRef(people);
  const latest = useRef(fit);
  latest.current = fit;

  // Big number counts to the new value
  useEffect(() => {
    const o = { v: shownNum.current };
    const tw = gsap.to(o, {
      v: people, duration: reduced() ? 0 : 0.5, ease: 'power3.out',
      onUpdate: () => { shownNum.current = o.v; if (numRef.current) numRef.current.textContent = Math.round(o.v); },
    });
    return () => tw.kill();
  }, [people]);

  // Vehicle drives out, the new one drives in
  useIso(() => {
    if (fit.seats === shown.seats) return;
    if (reduced()) { setShown(fit); return; }
    const el = stage.current.querySelector('.matcher__vehicle');
    gsap.killTweensOf(el);
    gsap.to(el, {
      xPercent: 120, opacity: 0, duration: 0.3, ease: 'power2.in',
      onComplete: () => setShown(latest.current),
    });
  }, [fit.seats]);

  useIso(() => {
    if (reduced()) return;
    const el = stage.current.querySelector('.matcher__vehicle');
    gsap.fromTo(el, { xPercent: -120, opacity: 0 }, { xPercent: 0, opacity: 1, duration: 0.9, ease: 'power4.out' });
    gsap.fromTo(el.querySelectorAll('.wheel'), { rotate: -540 }, { rotate: 0, duration: 0.9, ease: 'power4.out' });
  }, [shown.seats]);

  const pct = ((people - 1) / (MAX - 1)) * 100;

  return (
    <section className="matcher" id="matcher" data-sound="road" aria-labelledby="matcher-q">
      <div className="matcher__head wrap">
        <span className="label">{t.matcher.eyebrow}</span>
        <h2 className="display matcher__q" id="matcher-q">{t.matcher.q}</h2>
      </div>

      <div className="matcher__grid wrap">
        <div className="matcher__count">
          <span className="matcher__num display" ref={numRef} aria-hidden="true">{people}</span>
          <span className="matcher__unit">{t.matcher.people}</span>
        </div>

        <div className="matcher__stage" ref={stage}>
          <div className="matcher__vehicle"><Vehicle kind={shown.kind} title={`${shown.seats} ${t.matcher.seats}`} /></div>
          <div className="matcher__ground" />
          <div className="matcher__seats" aria-hidden="true">
            {Array.from({ length: shown.seats }, (_, i) => (
              <i key={i} className={i < people ? 'is-on' : ''} style={{ transitionDelay: `${i * 12}ms` }} />
            ))}
          </div>
        </div>

        <div className="matcher__fit" aria-live="polite">
          <span className="label">{t.matcher.fit}</span>
          <p className="matcher__fit-name display">{fit.seats}<small>{t.matcher.seats}</small></p>
          <p className="matcher__fit-kind">{fit.name[lang]} · AC</p>
          <Magnetic>
            <a className="btn" href={waLink(t.waVehicle(fit))} target="_blank" rel="noopener" data-cursor="Ask">
              <WhatsApp /> {t.matcher.ask}
            </a>
          </Magnetic>
        </div>
      </div>

      <div className="matcher__slider wrap" data-cursor="Drag">
        <input
          type="range" min="1" max={MAX} value={people}
          onChange={(e) => setPeople(+e.target.value)}
          aria-label={t.matcher.q} aria-valuetext={`${people} ${t.matcher.people}`}
          style={{ '--p': `${pct}%` }}
        />
        <div className="matcher__ticks" aria-hidden="true">
          {FLEET.map((v) => (
            <button key={v.seats} tabIndex={-1} style={{ left: `${((v.seats - 1) / (MAX - 1)) * 100}%` }} className={v.seats === fit.seats ? 'is-fit' : ''} onClick={() => setPeople(v.seats)}>
              {v.seats}
            </button>
          ))}
        </div>
        <p className="matcher__hint">{t.matcher.hint}</p>
      </div>
    </section>
  );
}
