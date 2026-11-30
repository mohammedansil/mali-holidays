import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLang } from '../i18n.jsx';
import { usePlan } from '../state.jsx';
import { TRIP_PAGES } from '../data2.js';

const IMG = {
  wedding: '/img/night-lights.webp',
  pilgrim: '/img/temple-traditional.webp',
  school: '/img/green-valley.webp',
  corporate: '/img/fleet-red-soil.webp',
};

// Expanding panels — hover/focus/tap one to open it.
export default function Trips() {
  const { t } = useLang();
  const { plan } = usePlan();
  const [open, setOpen] = useState(0);
  return (
    <section className="trips" aria-labelledby="trips-title" data-sound="road">
      <div className="wrap trips__head">
        <span className="label" id="trips-title">{t.trips.eyebrow}</span>
      </div>
      <div className="trips__row">
        {t.trips.items.map((it, i) => (
          <article
            key={it.id}
            className={`trip ${open === i ? 'is-open' : ''}`}
            onPointerEnter={() => setOpen(i)}
            onFocus={() => setOpen(i)}
            onClick={() => setOpen(i)}
            tabIndex={0}
            data-cursor={open === i ? 'Plan' : 'Open'}
          >
            <img src={IMG[it.id]} alt="" loading="lazy" />
            <div className="trip__shade" />
            <span className="trip__n">0{i + 1}</span>
            <div className="trip__body">
              <h3 className="display">{it.t}</h3>
              <p>{it.d}</p>
              <span className="trip__ctas">
                <Link className="trip__cta" to={`/trips/${TRIP_PAGES.find((p) => p.id === it.id).slug}`} viewTransition onClick={(e) => e.stopPropagation()}>
                  {t.trip.explore} →
                </Link>
                <button className="trip__cta" onClick={(e) => { e.stopPropagation(); plan({ type: it.id }); }}>
                  {t.nav.plan} →
                </button>
              </span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
