import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { gsap, reduced } from '../lib/motion.js';

// Shared header for inner pages: breadcrumb, eyebrow, big split title, optional lede + aside.
export default function PageHead({ crumbs = [], eyebrow, title, lede, aside, className = '' }) {
  const root = useRef(null);
  useEffect(() => {
    if (reduced()) return;
    const ctx = gsap.context(() => {
      gsap.from('.phead .line-inner', { yPercent: 110, duration: 1.1, stagger: 0.1, ease: 'power4.out' });
      gsap.from('.phead__fade', { y: 24, opacity: 0, duration: 0.8, stagger: 0.08, delay: 0.25 });
    }, root);
    return () => ctx.revert();
  }, [title]);
  const lines = Array.isArray(title) ? title : [title];
  return (
    <header className={`phead wrap ${className}`} ref={root} data-sound="road">
      {crumbs.length > 0 && (
        <nav className="phead__crumbs phead__fade" aria-label="Breadcrumb">
          {crumbs.map((c, i) => (
            <span key={i}>{c.to ? <Link to={c.to} viewTransition>{c.label}</Link> : <span aria-current="page">{c.label}</span>}{i < crumbs.length - 1 && <i>/</i>}</span>
          ))}
        </nav>
      )}
      {eyebrow && <span className="label phead__fade">{eyebrow}</span>}
      <h1 className="display phead__title">
        {lines.map((l, i) => (<span key={i} className="line-mask"><span className="line-inner">{l}</span></span>))}
      </h1>
      <div className="phead__row">
        {lede && <p className="phead__lede phead__fade">{lede}</p>}
        {aside && <div className="phead__aside phead__fade">{aside}</div>}
      </div>
    </header>
  );
}
