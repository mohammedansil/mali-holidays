import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { bestFit } from './data.js';
import { scrollToId } from './lib/motion.js';

// ── Shared trip-plan state: any page can prefill the "Plan your trip" form ──
const PlanCtx = createContext(null);
export function PlanProvider({ children }) {
  const [people, setPeople] = useState(14);
  const [type, setType] = useState('family');
  const [to, setTo] = useState('');
  const [seats, setSeats] = useState(bestFit(14).seats);
  useEffect(() => { setSeats(bestFit(people).seats); }, [people]);
  const plan = useCallback((p = {}) => {
    if (p.people) setPeople(p.people);
    if (p.type) setType(p.type);
    if (p.to !== undefined) setTo(p.to);
    requestAnimationFrame(() => scrollToId('plan'));
  }, []);
  const v = useMemo(() => ({ people, setPeople, type, setType, to, setTo, seats, setSeats, plan }), [people, type, to, seats, plan]);
  return <PlanCtx.Provider value={v}>{children}</PlanCtx.Provider>;
}
export const usePlan = () => useContext(PlanCtx);

// ── Day / night, driven by real Kerala time (IST) unless the visitor overrides ──
export function keralaHour(d = new Date()) {
  const s = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).format(d);
  const [h, m] = s.split(':').map(Number);
  return h + m / 60;
}
export const isNightIST = (h = keralaHour()) => h >= 18.5 || h < 6;

const TimeCtx = createContext(null);
export function TimeProvider({ children }) {
  const [night, setNight] = useState(false); // server renders day; client corrects after mount
  const [hour, setHour] = useState(12);
  const [manual, setManual] = useState(false);
  useEffect(() => {
    const tick = () => { const h = keralaHour(); setHour(h); if (!manual) setNight(isNightIST(h)); };
    tick();
    const id = setInterval(tick, 60_000);
    return () => clearInterval(id);
  }, [manual]);
  useEffect(() => { document.documentElement.dataset.time = night ? 'night' : 'day'; }, [night]);
  const toggle = useCallback(() => { setManual(true); setNight((n) => !n); }, []);
  const v = useMemo(() => ({ night, hour, toggle }), [night, hour, toggle]);
  return <TimeCtx.Provider value={v}>{children}</TimeCtx.Provider>;
}
export const useTime = () => useContext(TimeCtx);
