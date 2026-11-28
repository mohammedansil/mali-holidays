import { useEffect, useRef } from 'react';
import { useLang } from '../i18n.jsx';
import { gsap, reduced } from '../lib/motion.js';
import Logo from '../components/Logo.jsx';

// Words light up as you read — scroll-scrubbed.
export default function Manifesto() {
  const { t, lang } = useLang();
  const root = useRef(null);
  useEffect(() => {
    if (reduced()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo('.manifesto__w', { opacity: 0.14 }, {
        opacity: 1, stagger: 0.05, ease: 'none',
        scrollTrigger: { trigger: '.manifesto__text', start: 'top 80%', end: 'bottom 45%', scrub: true },
      });
      gsap.fromTo('.manifesto__wing', { rotate: -25, yPercent: 30 }, {
        rotate: 0, yPercent: 0, ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true },
      });
    }, root);
    return () => ctx.revert();
  }, [lang]);

  return (
    <section className="manifesto wrap" ref={root} data-sound="dawn">
      <div className="manifesto__wing" aria-hidden="true"><Logo size={180} ring="transparent" mark="var(--red-soft)" /></div>
      <p className="manifesto__text">
        {t.manifesto.split(' ').map((w, i) => (<span className="manifesto__w" key={i}>{w} </span>))}
      </p>
    </section>
  );
}
