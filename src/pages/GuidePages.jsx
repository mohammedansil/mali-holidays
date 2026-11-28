import { Link, useParams } from 'react-router-dom';
import { useLang } from '../i18n.jsx';
import { usePlan } from '../state.jsx';
import { HOME } from '../data.js';
import { hours, routeKm, SEASONS } from '../data2.js';
import { GUIDES, guideBySlug } from '../guides.js';
import PageHead from '../components/PageHead.jsx';
import Magnetic from '../components/Magnetic.jsx';
import { Arrow } from '../components/Icons.jsx';
import { MiniMap } from './RoutePage.jsx';
import NotFound from './NotFound.jsx';

// Drafts are visible on the dev server (for the owner to review) but never in the live build.
const visible = (g) => !g.draft || import.meta.env.DEV;

export function GuidesIndex() {
  const { t, lang } = useLang();
  const list = GUIDES.filter(visible);
  return (
    <>
      <PageHead crumbs={[{ to: '/', label: t.nav2.home }, { label: t.guide.index }]} eyebrow={t.guide.eyebrow} title={t.guide.index} lede={t.guide.indexSub} />
      <ul className="glist wrap">
        {list.map((g, i) => (
          <li key={g.slug}>
            <Link to={`/guides/${g.slug}`} viewTransition data-cursor={t.guide.read}>
              <span className="glist__n">{String(i + 1).padStart(2, '0')}{g.draft && <em> · draft</em>}</span>
              <span className="glist__t display">{g.title[lang]}</span>
              <span className="glist__s">{g.summary[lang]}</span>
              <Arrow />
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

export function GuidePage() {
  const { slug } = useParams();
  const { t, lang } = useLang();
  const { plan } = usePlan();
  const g = guideBySlug(slug);
  if (!g || !visible(g)) return <NotFound />;
  const k = Math.round(routeKm([HOME.at, ...g.stops]) / 10) * 10;
  const season = SEASONS.find((s) => s.to && s.to === g.to) || SEASONS.find((s) => s.type === g.cat);
  return (
    <article className="guide">
      {g.draft && <p className="guide__draft">{t.guide.draft}</p>}
      <PageHead
        crumbs={[{ to: '/', label: t.nav2.home }, { to: '/guides', label: t.guide.index }, { label: g.title[lang] }]}
        eyebrow={t.guide.eyebrow}
        title={g.title[lang]}
        lede={g.summary[lang]}
      />
      <div className="guide__body wrap">
        <aside className="guide__aside">
          <MiniMap stops={g.stops} />
          <dl>
            <div><dt>{t.route.approx}</dt><dd className="display">~{k}<small> km</small></dd></div>
            <div><dt>{t.route.drive}</dt><dd className="display">~{Math.round(hours(k))}<small> {t.route.hrs}</small></dd></div>
            {season && <div><dt>{t.route.season}</dt><dd className="rpage__season">{season[lang]}</dd></div>}
          </dl>
        </aside>
        <div className="guide__text" lang="en">
          {lang === 'ml' && t.guide.mlNote && <p className="guide__mlnote" lang="ml">{t.guide.mlNote}</p>}
          {g.sections.map((s) => (
            <section key={s.h}>
              <h2 className="display">{s.h}</h2>
              {s.p && <p>{s.p}</p>}
              {s.list && <ul>{s.list.map((li) => <li key={li}>{li}</li>)}</ul>}
            </section>
          ))}
          <Magnetic>
            <button className="btn btn--red" onClick={() => plan({ type: g.cat === 'hills' ? 'family' : g.cat, to: g.to })}>{t.guide.cta} <Arrow /></button>
          </Magnetic>
          <p><Link to="/guides" viewTransition className="vpage__all">← {t.guide.all}</Link></p>
        </div>
      </div>
    </article>
  );
}
