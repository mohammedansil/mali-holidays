import { useState } from 'react';
import { useLang } from '../i18n.jsx';
import { CONTACT, FLEET, TRIP_TYPES } from '../data.js';
import { waLink } from '../components/Chrome.jsx';
import Magnetic from '../components/Magnetic.jsx';
import { Mail, Phone, WhatsApp } from '../components/Icons.jsx';
import { usePlan } from '../state.jsx';
import ShareCard from '../components/ShareCard.jsx';
import { track } from '../lib/track.js';
import { sfx } from '../lib/sound.js';

// Enquiries go to our own server function (functions/api/enquiry.js), which emails the owner via
// Cloudflare Email Sending and keeps a 30-day copy. The owner's address never reaches the browser.
const ENDPOINT = '/api/enquiry';
const MAX = FLEET[FLEET.length - 1].seats;

// Inline "mad-lib" sentence form: the enquiry reads like a sentence.
export default function PlanTrip() {
  const { t, lang } = useLang();
  const { people, setPeople, type, setType, to, setTo } = usePlan();
  const [f, setF] = useState({ from: '', date: '', days: '', name: '', phone: '', hp: '' });
  const [status, setStatus] = useState('idle');
  const [card, setCard] = useState(false);
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));

  const payload = {
    people,
    type: t.plan.types[type],
    from: f.from || t.plan.from,
    to,
    date: f.date,
    days: f.days,
    name: f.name,
    phone: f.phone,
  };
  const msg = t.waMsg(payload);

  async function sendEmail(e) {
    e.preventDefault();
    if (f.hp) return; // bot trap
    setStatus('sending');
    track('email');
    // Never hang and never claim success unless the service really confirms it.
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 15000);
    try {
      const r = await fetch(ENDPOINT, {
        method: 'POST',
        signal: ctl.signal,
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ ...payload, lang, page: location.pathname, hp: f.hp }),
      });
      let j = {};
      try { j = await r.json(); } catch { j = {}; }
      if (r.ok && j.ok) { setStatus('sent'); sfx('ding'); }
      else setStatus(j.error === 'phone' ? 'phone' : j.error === 'rate' ? 'rate' : 'error');
    } catch {
      setStatus('error');
    } finally {
      clearTimeout(timer);
    }
  }

  const w = (v, min = 4) => ({ width: `${Math.max(min, String(v || '').length + 1)}ch` });

  return (
    <section className="plan" id="plan" aria-labelledby="plan-title" data-sound="road">
      <div className="wrap">
        <span className="label">{t.plan.eyebrow}</span>
        <h2 className="display plan__title" id="plan-title">{t.plan.title}</h2>
      </div>

      <form className="plan__form wrap" onSubmit={sendEmail}>
        <p className="plan__sentence display">
          {t.plan.s1}{' '}
          <span className="pill pill--num">
            <button type="button" aria-label={lang === 'ml' ? 'ആളുകളുടെ എണ്ണം കുറയ്ക്കുക' : 'Fewer people'} onClick={() => setPeople(Math.max(1, people - 1))}>−</button>
            <input type="number" min="1" max={MAX} value={people} onChange={(e) => setPeople(Math.min(MAX, Math.max(1, +e.target.value || 1)))} aria-label="People" style={w(people, 2)} />
            <button type="button" aria-label={lang === 'ml' ? 'ആളുകളുടെ എണ്ണം കൂട്ടുക' : 'More people'} onClick={() => setPeople(Math.min(MAX, people + 1))}>+</button>
          </span>{' '}
          {t.plan.s2}{' '}
          <span className="pill">
            <select value={type} onChange={(e) => setType(e.target.value)} aria-label="Trip type">
              {TRIP_TYPES.map((k) => (<option key={k} value={k}>{t.plan.types[k]}</option>))}
            </select>
          </span>{' '}
          {t.plan.s3}{' '}
          <span className="pill"><input value={f.from} onChange={set('from')} placeholder={t.plan.from} aria-label="From" style={w(f.from || t.plan.from)} /></span>{' '}
          {t.plan.s4}{' '}
          <span className="pill"><input value={to} onChange={(e) => setTo(e.target.value)} placeholder={t.plan.to} aria-label="To" style={w(to || t.plan.to)} /></span>{' '}
          {t.plan.s5}{' '}
          <span className="pill"><input type="date" value={f.date} onChange={set('date')} aria-label="Date" /></span>{' '}
          {t.plan.s6}{' '}
          <span className="pill pill--num"><input type="number" min="1" value={f.days} onChange={set('days')} placeholder="2" aria-label="Days" style={w(f.days, 2)} /></span>{' '}
          {t.plan.s7}
        </p>

        <div className="plan__who">
          <label><span>{t.plan.name}</span><input value={f.name} onChange={set('name')} autoComplete="name" /></label>
          <label><span>{t.plan.phone}</span><input value={f.phone} onChange={set('phone')} type="tel" inputMode="tel" autoComplete="tel" minLength={7} required aria-invalid={status === 'phone' || undefined} aria-describedby={status === 'phone' ? 'plan-status' : undefined} /></label>
          <input className="sr-only" tabIndex={-1} autoComplete="off" value={f.hp} onChange={set('hp')} aria-hidden="true" />
        </div>

        <div className="plan__actions">
          <Magnetic>
            <a className="btn btn--red plan__wa" href={waLink(msg)} target="_blank" rel="noopener" data-cursor="Send" onClick={() => sfx('ding')}>
              <WhatsApp /> {t.plan.wa}
            </a>
          </Magnetic>
          <button className="btn btn--ghost" type="submit" disabled={status === 'sending'}>
            <Mail /> {status === 'sending' ? t.plan.sending : t.plan.email}
          </button>
          <a className="btn btn--ghost" href={`tel:${CONTACT.phones[0]}`}><Phone /> {t.plan.call}</a>
          <button type="button" className="chip" onClick={() => setCard(true)}>{t.builder.share}</button>
        </div>
        <p className="plan__status" id="plan-status" role="status">
          {status === 'sent' && t.plan.sent}
          {status === 'phone' && t.plan.needPhone}
          {status === 'rate' && t.plan.rate}
          {status === 'error' && (<>{t.plan.err} <a href={waLink(msg)} target="_blank" rel="noopener" className="plan__fallback">{t.plan.wa} →</a></>)}
        </p>
        <p className="plan__note">{t.plan.note}</p>
      </form>
      <ShareCard open={card} onClose={() => setCard(false)} people={people} dest={to || t.plan.to} />
    </section>
  );
}
