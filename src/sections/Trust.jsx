import { useEffect, useRef } from 'react';
import { useLang } from '../i18n.jsx';
import { CONTACT } from '../data.js';
import { gsap, reduced } from '../lib/motion.js';
import { Star } from '../components/Icons.jsx';

export default function Trust() {
  const { t, lang } = useLang();
  const root = useRef(null);
  const num = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const o = { v: 0 };
      gsap.to(o, {
        v: CONTACT.rating, duration: reduced() ? 0 : 1.6, ease: 'power3.out',
        onUpdate: () => { if (num.current) num.current.textContent = o.v.toFixed(1); },
        scrollTrigger: { trigger: root.current, start: 'top 65%', once: true },
      });
      if (reduced()) return;
      gsap.from('.trust__point', { y: 40, opacity: 0, stagger: 0.08, duration: 0.8, scrollTrigger: { trigger: '.trust__grid', start: 'top 80%', once: true } });
      gsap.from('.trust__q', { y: 30, opacity: 0, stagger: 0.12, duration: 0.8, scrollTrigger: { trigger: '.trust__quotes', start: 'top 85%', once: true } });
    }, root);
    return () => ctx.revert();
  }, [lang]);

  return (
    <section className="trust" id="trust" ref={root} data-sound="night" aria-labelledby="trust-title">
      <div className="wrap">
        <span className="label">{t.trust.eyebrow}</span>
        <h2 className="display" id="trust-title">{t.trust.title}</h2>
      </div>

      <div className="trust__grid wrap">
        <a className="trust__rating" href={CONTACT.google} target="_blank" rel="noopener" data-cursor="Google">
          <span className="trust__big display" ref={num}>0.0</span>
          <span className="trust__stars" aria-hidden="true">{[0, 1, 2, 3, 4].map((i) => <Star key={i} />)}</span>
          <span>{CONTACT.reviews} {t.trust.reviews} ↗</span>
        </a>
        {t.trust.points.map((p, i) => (
          <div className="trust__point" key={p.t}>
            <span className="trust__idx">0{i + 1}</span>
            <h3>{p.t}</h3>
            <p>{p.d}</p>
          </div>
        ))}
      </div>

      <div className="trust__quotes wrap">
        {t.trust.quotes.map((q) => (<blockquote className="trust__q display" key={q} lang="en">{q}</blockquote>))}
        <a className="trust__all" href={CONTACT.google} target="_blank" rel="noopener">{t.trust.readAll} ↗</a>
      </div>
    </section>
  );
}
