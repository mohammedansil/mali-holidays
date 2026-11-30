import { useEffect, useRef, useState } from 'react';
import { useLang } from '../i18n.jsx';
import { usePlan } from '../state.jsx';
import { MONTHS, SEASONS } from '../data2.js';
import { gsap, reduced } from '../lib/motion.js';

// Year strip with one bar per busy season. Highlights the current Kerala month.
export default function Seasons({ only }) {
  const { t, lang } = useLang();
  const { plan } = usePlan();
  const [month, setMonth] = useState(null); // set on client to avoid prerender mismatch
  const [hover, setHover] = useState(null);
  const root = useRef(null);
  const list = only ? SEASONS.filter((s) => only.includes(s.id)) : SEASONS;

  useEffect(() => {
    setMonth(+new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', month: 'numeric' }).format(new Date()) - 1);
  }, []);
  useEffect(() => {
    if (reduced()) return;
    const ctx = gsap.context(() => {
      gsap.from('.season__cell.is-on', { scaleX: 0, transformOrigin: 'left', stagger: 0.015, duration: 0.6, ease: 'power3.out', scrollTrigger: { trigger: root.current, start: 'top 70%', once: true } });
    }, root);
    return () => ctx.revert();
  }, [lang]);

  const busyNow = month == null ? [] : list.filter((s) => s.months.includes(month));
  const soon = month == null ? [] : list.filter((s) => !s.months.includes(month) && (s.months.includes((month + 1) % 12) || s.months.includes((month + 2) % 12)));
  const go = (s) => plan({ type: s.type, to: s.to });

  return (
    <section className={`seasons ${only ? 'seasons--compact' : ''}`} id="seasons" ref={root} data-sound="rain" aria-labelledby={only ? undefined : 'seasons-title'}>
      {!only && (
        <div className="wrap seasons__head">
          <span className="label">{t.seasons.eyebrow}</span>
          <h2 className="display" id="seasons-title">{t.seasons.title}</h2>
          <p>{t.seasons.sub}</p>
        </div>
      )}
      <div className="wrap">
        {(busyNow.length > 0 || soon.length > 0) && (
          <div className="seasons__now" aria-live="polite">
            {busyNow.length > 0 && <p><strong>{t.seasons.now}:</strong> {busyNow.map((s) => s[lang]).join(' · ')}</p>}
            {soon.length > 0 && <p><strong>{t.seasons.soon}:</strong> {soon.map((s) => s[lang]).join(' · ')}</p>}
          </div>
        )}
        <div className="seasons__grid" role="table" aria-label={t.seasons.title}>
          <div className="seasons__row seasons__months" role="row">
            <span role="columnheader" className="seasons__name" />
            {MONTHS[lang].map((m, i) => (
              <span role="columnheader" key={m} className={`seasons__m ${i === month ? 'is-now' : ''} ${hover != null && list[hover].months.includes(i) ? 'is-hot' : ''}`}>{m}</span>
            ))}
          </div>
          {list.map((s, k) => (
            <div
              key={s.id}
              className={`seasons__row season ${hover === k ? 'is-hover' : ''} ${month != null && s.months.includes(month) ? 'is-busy' : ''}`}
              role="row"
              onPointerEnter={() => setHover(k)} onPointerLeave={() => setHover(null)} onFocus={() => setHover(k)} onBlur={() => setHover(null)}
            >
              <span role="rowheader" className="seasons__name">
                <button type="button" onClick={() => go(s)} data-cursor="Plan"
                  aria-label={`${s[lang]} — ${t.seasons.book}`}
                  aria-description={s.months.map((i) => MONTHS[lang][i]).join(', ')}>
                  {s[lang]}
                </button>
              </span>
              {Array.from({ length: 12 }, (_, i) => (
                <span role="cell" key={i} className={`season__cell ${s.months.includes(i) ? 'is-on' : ''} ${i === month ? 'is-now' : ''}`} />
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
