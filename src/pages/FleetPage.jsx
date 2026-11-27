import { Link } from 'react-router-dom';
import { useLang } from '../i18n.jsx';
import { FLEET } from '../data.js';
import { vehicleSlug } from '../data2.js';
import PageHead from '../components/PageHead.jsx';
import Vehicle from '../components/Vehicle.jsx';
import Matcher from '../sections/Matcher.jsx';

export default function FleetPage() {
  const { t, lang } = useLang();
  return (
    <>
      <PageHead
        crumbs={[{ to: '/', label: t.nav2.home }, { label: t.fleetPage.title }]}
        eyebrow={t.fleet.eyebrow}
        title={t.fleet.title}
        lede={t.fleetPage.sub}
      />
      <ul className="fgrid wrap">
        {FLEET.map((v, i) => (
          <li key={v.seats} style={{ '--i': i }}>
            <Link to={`/fleet/${vehicleSlug(v)}`} viewTransition className="fgrid__card" data-cursor={t.fleet.seats}>
              <span className="fgrid__num display">{v.seats}</span>
              <span className="fgrid__art" style={{ viewTransitionName: `veh-${v.seats}` }}><Vehicle kind={v.kind} /></span>
              <span className="fgrid__meta"><strong>{v.name[lang]}</strong><span>{v.seats} {t.fleet.seats} · {t.fleet.ac}</span></span>
            </Link>
          </li>
        ))}
      </ul>
      <Matcher />
    </>
  );
}
