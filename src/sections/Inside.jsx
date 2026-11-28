import { useEffect, useMemo, useRef, useState } from 'react';
import { useLang } from '../i18n.jsx';
import { FLEET } from '../data.js';
import { gsap, reduced } from '../lib/motion.js';
import { usePlan } from '../state.jsx';
import { sfx } from '../lib/sound.js';
import { Arrow } from '../components/Icons.jsx';

// Illustrative seat plan (top-down). Not an exact layout of each vehicle.
function seatPlan(seats, kind) {
  const bus = kind === 'bus' || kind === 'minibus';
  const car = kind === 'car' || kind === 'suv';
  const width = bus ? 5 : car ? 3 : 4;   // includes aisle column for bus/van
  const aisle = bus ? 2 : car ? -1 : 2;
  const rows = [];
  let n = seats;
  // front row
  if (bus) rows.push(['D', null, null, null, 'door']);
  else if (car) { rows.push(['D', null, 'S']); n -= 1; }
  else { rows.push(['D', null, 'door', 'S']); n -= 1; }
  const perRow = car ? 3 : width - 1;
  const last = car ? 0 : Math.min(width, n);
  let mid = n - last;
  while (mid > 0) {
    const take = Math.min(perRow, mid);
    const row = [];
    let placed = 0;
    for (let c = 0; c < width; c++) {
      if (c === aisle) { row.push(null); continue; }
      row.push(placed < take ? 'S' : null);
      if (placed < take) placed++;
    }
    rows.push(row);
    mid -= take;
  }
  if (last) rows.push(Array.from({ length: width }, (_, c) => (c < last ? 'S' : null)));
  let k = 0;
  // India is right-hand drive: mirror so the driver sits on the right and the door is kerb-side (left)
  return rows.map((r) => r.map((c) => (c === 'S' ? ++k : c)).reverse());
}

export default function Inside({ fixed }) {
  const { t, lang } = useLang();
  const plan = usePlan();
  const seats = fixed ?? plan.seats;
  const v = FLEET.find((f) => f.seats === seats) || FLEET[5];
  const rows = useMemo(() => seatPlan(v.seats, v.kind), [v.seats, v.kind]);
  const [picked, setPicked] = useState(() => new Set());
  const grid = useRef(null);

  useEffect(() => { setPicked(new Set()); }, [v.seats]);
  useEffect(() => {
    if (reduced()) return;
    gsap.fromTo(grid.current.querySelectorAll('.seat'), { scale: 0.4, opacity: 0 }, { scale: 1, opacity: 1, stagger: { each: 0.012, from: 'start' }, duration: 0.5, ease: 'back.out(2)' });
  }, [v.seats]);

  const toggle = (n) => (sfx('click'), setPicked((p) => { const s = new Set(p); s.has(n) ? s.delete(n) : s.add(n); return s; }));
  const fillAll = () => setPicked(new Set(Array.from({ length: v.seats }, (_, i) => i + 1)));

  return (
    <section className={`inside ${fixed ? 'inside--fixed' : ''}`} id="inside" aria-labelledby="inside-title" data-sound="road">
      <div className="inside__copy wrap">
        <span className="label">{t.inside.eyebrow}</span>
        <h2 className="display" id="inside-title">{t.inside.title}</h2>
        <p className="inside__sub">{t.inside.sub}</p>

        {!fixed && <div className="inside__tabs" role="tablist" aria-label={t.fleet.eyebrow}>
          {FLEET.map((f) => (
            <button key={f.seats} role="tab" aria-selected={f.seats === v.seats} onClick={() => plan.setSeats(f.seats)}>
              {f.seats}
            </button>
          ))}
        </div>}

        <ul className="inside__features">
          {t.inside.features.map((f) => (<li key={f}>{f}</li>))}
        </ul>

        <figure className="inside__photo">
          <img src="/img/interior-cabin.jpg" alt={t.inside.photo} loading="lazy" width="1000" height="1250" />
          <figcaption>{t.inside.photo}</figcaption>
        </figure>
      </div>

      <div className="inside__plan">
        <div className="inside__bar">
          <p><strong>{v.seats}</strong> · {v.name[lang]}</p>
          <p aria-live="polite"><strong>{picked.size}</strong> {t.inside.picked}</p>
          <div className="inside__bar-actions">
            <button onClick={fillAll} className="chip">{v.seats}✓</button>
            <button onClick={() => setPicked(new Set())} className="chip">{t.inside.reset}</button>
          </div>
        </div>
        <div className={`bodyshell bodyshell--${v.kind}`} ref={grid} style={{ '--cols': rows[0].length }}>
          <div className="bodyshell__nose" aria-hidden="true" />
          {rows.map((r, i) => (
            <div className="seatrow" key={i}>
              {r.map((c, j) => {
                if (c === 'D') return <span key={j} className="seat seat--driver" title={t.inside.driver}>⎈</span>;
                if (c === 'door') return <span key={j} className="seat seat--door">{t.inside.door}</span>;
                if (c == null) return <span key={j} className="seat seat--gap" />;
                const on = picked.has(c);
                return (
                  <button key={j} className={`seat ${on ? 'is-on' : ''}`} aria-pressed={on} aria-label={`Seat ${c}`} onClick={() => toggle(c)} data-cursor={String(c)}>
                    {c}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
        <p className="inside__note">Illustrative layout · actual seating may vary</p>
        {picked.size > 0 && (
          <button className="btn btn--red inside__go" onClick={() => plan.plan({ people: picked.size })}>
            {t.nav.plan} · {picked.size} <Arrow />
          </button>
        )}
      </div>
    </section>
  );
}
