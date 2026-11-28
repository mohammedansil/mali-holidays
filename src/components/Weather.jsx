import { useEffect, useState } from 'react';
import { useLang } from '../i18n.jsx';

// Live weather at the destination from Open-Meteo (free, no account, no key, no cookies).
// Fails silently — the page simply doesn't show the card.
const CODES = [
  [[0], 'Clear sky', 'തെളിഞ്ഞ ആകാശം', '☀'],
  [[1, 2], 'Partly cloudy', 'ഭാഗികമായി മേഘാവൃതം', '⛅'],
  [[3], 'Overcast', 'മേഘാവൃതം', '☁'],
  [[45, 48], 'Misty', 'മഞ്ഞ്', '🌫'],
  [[51, 53, 55, 56, 57], 'Drizzle', 'ചാറ്റൽമഴ', '🌦'],
  [[61, 63, 65, 66, 67, 80, 81, 82], 'Rain', 'മഴ', '🌧'],
  [[95, 96, 99], 'Thunderstorm', 'ഇടിമിന്നലോടെ മഴ', '⛈'],
];
const label = (code) => CODES.find(([c]) => c.includes(code)) || [null, '—', '—', '·'];

export default function Weather({ at, place }) {
  const { lang } = useLang();
  const [w, setW] = useState(null);
  useEffect(() => {
    const ctl = new AbortController();
    const [lat, lon] = at;
    fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code&timezone=Asia%2FKolkata`, { signal: ctl.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => j?.current && setW({ t: Math.round(j.current.temperature_2m), c: j.current.weather_code }))
      .catch(() => {});
    return () => ctl.abort();
  }, [at[0], at[1]]);
  if (!w) return null;
  const [, en, ml, icon] = label(w.c);
  return (
    <div className="weather" aria-live="polite">
      <span className="weather__icon" aria-hidden="true">{icon}</span>
      <div>
        <p className="weather__t display">{w.t}°<small>C</small></p>
        <p className="weather__l">{lang === 'ml' ? `${place} ഇപ്പോൾ · ${ml}` : `${place} right now · ${en}`}</p>
      </div>
    </div>
  );
}
