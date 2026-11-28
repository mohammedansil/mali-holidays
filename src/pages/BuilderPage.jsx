import { useMemo, useState } from 'react';
import { useLang } from '../i18n.jsx';
import { usePlan } from '../state.jsx';
import { bestFit } from '../data.js';
import { hours, PLACES, routeKm, START } from '../data2.js';
import PageHead from '../components/PageHead.jsx';
import Magnetic from '../components/Magnetic.jsx';
import ShareCard from '../components/ShareCard.jsx';
import { WhatsApp } from '../components/Icons.jsx';
import { waLink } from '../components/Chrome.jsx';
import { MiniMap } from './RoutePage.jsx';
import { track } from '../lib/track.js';
import { sfx } from '../lib/sound.js';

export default function BuilderPage() {
  const { t, lang } = useLang();
  const { people, setPeople } = usePlan();
  const [ids, setIds] = useState([]);
  const [ret, setRet] = useState(true);
  const [card, setCard] = useState(false);

  const stops = ids.map((id) => PLACES.find((p) => p.id === id));
  const path = useMemo(() => [START.at, ...stops.map((s) => s.at), ...(ret && stops.length ? [START.at] : [])], [ids, ret]);
  const k = Math.round(routeKm(path) / 10) * 10;
  const drive = hours(k);
  const days = stops.length ? Math.max(1, Math.ceil(drive / 7) + Math.floor(stops.length / 2)) : 0;

  const toggle = (id) => sfx('click') || setIds((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const move = (i, d) => setIds((s) => { const n = [...s]; const j = i + d; if (j < 0 || j >= n.length) return s; [n[i], n[j]] = [n[j], n[i]]; return n; });
  const names = stops.map((s) => s[lang]);
  const msg = t.builder.msg(names, k, days, ret) + ` — ${people} ${t.matcher.people}.`;

  return (
    <>
      <PageHead
        crumbs={[{ to: '/', label: t.nav2.home }, { label: t.nav2.builder }]}
        eyebrow={t.builder.eyebrow}
        title={t.builder.title}
        lede={t.builder.sub}
      />
      <section className="builder wrap" data-sound="rain">
        <div className="builder__pick">
          <span className="label">{t.builder.add}</span>
          <ul className="builder__places">
            {PLACES.map((p) => {
              const n = ids.indexOf(p.id);
              return (
                <li key={p.id}>
                  <button aria-pressed={n >= 0} onClick={() => toggle(p.id)}>
                    {n >= 0 && <b>{n + 1}</b>}{p[lang]}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="builder__map"><MiniMap stops={path.slice(1)} /></div>

        <div className="builder__route">
          <span className="label">{t.builder.yours}</span>
          <ol className="builder__list">
            <li className="is-fixed"><span className="builder__dot" />{START[lang]}</li>
            {stops.length === 0 && <li className="builder__empty">{t.builder.empty}</li>}
            {stops.map((s, i) => (
              <li key={s.id}>
                <span className="builder__dot builder__dot--red">{i + 1}</span>{s[lang]}
                <span className="builder__ops">
                  <button onClick={() => move(i, -1)} aria-label={t.builder.up} disabled={i === 0}>↑</button>
                  <button onClick={() => move(i, 1)} aria-label={t.builder.down} disabled={i === stops.length - 1}>↓</button>
                  <button onClick={() => toggle(s.id)} aria-label={t.builder.remove}>✕</button>
                </span>
              </li>
            ))}
            {ret && stops.length > 0 && <li className="is-fixed"><span className="builder__dot" />{START[lang]}</li>}
          </ol>
          <label className="builder__ret"><input type="checkbox" checked={ret} onChange={(e) => setRet(e.target.checked)} /> {t.builder.ret}</label>

          <dl className="builder__stats" aria-live="polite">
            <div><dt>{t.builder.total}</dt><dd className="display">~{k}<small> km</small></dd></div>
            <div><dt>{t.builder.drive}</dt><dd className="display">~{Math.round(drive)}<small> {t.route.hrs}</small></dd></div>
            <div><dt>{t.builder.days}</dt><dd className="display">{days || '–'}</dd></div>
            <div>
              <dt>{t.share.people}</dt>
              <dd className="builder__people">
                <button onClick={() => setPeople(Math.max(1, people - 1))} aria-label="−">−</button>
                <span className="display">{people}</span>
                <button onClick={() => setPeople(Math.min(49, people + 1))} aria-label="+">+</button>
                <small>→ {bestFit(people).seats} {t.fleet.seats}</small>
              </dd>
            </div>
          </dl>
          <p className="builder__note">{t.builder.note}</p>

          <div className="builder__actions">
            <Magnetic>
              <a className={`btn btn--red ${stops.length ? '' : 'is-disabled'}`} aria-disabled={!stops.length} href={stops.length ? waLink(msg) : undefined} target="_blank" rel="noopener" onClick={() => track('builder')}>
                <WhatsApp /> {t.builder.send}
              </a>
            </Magnetic>
            <button className="btn btn--ghost" onClick={() => setCard(true)} disabled={!stops.length}>{t.builder.share}</button>
            {stops.length > 0 && <button className="chip" onClick={() => setIds([])}>{t.builder.clear}</button>}
          </div>
        </div>
      </section>
      <ShareCard open={card} onClose={() => setCard(false)} people={people} dest={names.join(' → ')} stops={stops.map((s) => s.at)} />
    </>
  );
}
