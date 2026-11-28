import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Logo from './Logo.jsx';
import Magnetic from './Magnetic.jsx';
import { Phone, WhatsApp } from './Icons.jsx';
import { useLang } from '../i18n.jsx';
import { useTime } from '../state.jsx';
import { CONTACT } from '../data.js';
import { gsap, reduced, scrollToId } from '../lib/motion.js';
import { onSound, setSound, soundOn } from '../lib/sound.js';
import { track } from '../lib/track.js';

export const waLink = (text) => `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(text)}`;

export function Loader({ onDone }) {
  const root = useRef(null);
  const num = useRef(null);
  const { t } = useLang();
  useEffect(() => {
    let seen = false;
    try { seen = sessionStorage.getItem('mali-intro') === '1'; } catch { /* ignore */ }
    if (seen || reduced() || location.pathname !== '/') { onDone(); return; }
    const o = { v: 0 };
    const tl = gsap.timeline({
      onComplete: () => { try { sessionStorage.setItem('mali-intro', '1'); } catch { /* ignore */ } onDone(); },
    });
    tl.from('.loader .logo-mark', { scale: 0.6, rotate: -8, opacity: 0, transformOrigin: '50% 50%', duration: 0.9 })
      .from('.loader .logo-ring', { opacity: 0, scale: 1.15, transformOrigin: '50% 50%', duration: 0.9 }, '<0.1')
      .to(o, { v: CONTACT.since, duration: 1.1, ease: 'power3.inOut', onUpdate: () => { if (num.current) num.current.textContent = Math.round(o.v); } }, '<')
      .to(root.current, { yPercent: -100, duration: 0.9, ease: 'power4.inOut' }, '+=0.15');
    return () => tl.kill();
  }, []);
  return (
    <div className="loader" ref={root} aria-hidden="true">
      <Logo size={120} />
      <p className="loader__line">{t.loader} <span ref={num}>0</span></p>
    </div>
  );
}

function SoundBtn({ label }) {
  const [on, setOn] = useState(false);
  useEffect(() => { setOn(soundOn()); return onSound(setOn); }, []);
  return (
    <button className={`soundbtn ${on ? 'is-on' : ''}`} onClick={() => { setSound(!on); if (!on) track('sound'); }} aria-pressed={on} aria-label={label} title={label} data-cursor={on ? '🔇' : '🔊'}>
      <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" stroke="none" />
        {on ? <><path d="M15.5 9a4 4 0 0 1 0 6" /><path d="M18 6.5a7.5 7.5 0 0 1 0 11" /></> : <path d="M16 9.5l5 5M21 9.5l-5 5" />}
      </svg>
      <span className="soundbtn__bars" aria-hidden="true"><i /><i /><i /></span>
    </button>
  );
}

function SunMoon({ night }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="sunmoon">
      {night
        ? <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z" fill="currentColor" />
        : <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="12" cy="12" r="4.2" fill="currentColor" /><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" /></g>}
    </svg>
  );
}

export function Nav() {
  const { t, lang, setLang } = useLang();
  const { night, toggle } = useTime();
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => {
    let last = scrollY;
    const on = () => {
      const y = scrollY;
      setHidden(y > last && y > 200);
      setScrolled(y > 40);
      last = y;
    };
    addEventListener('scroll', on, { passive: true });
    return () => removeEventListener('scroll', on);
  }, []);
  const here = (p) => (pathname === p || pathname.startsWith(p + '/') ? 'page' : undefined);
  return (
    <header className={`nav ${hidden ? 'is-hidden' : ''} ${scrolled ? 'is-scrolled' : ''}`}>
      <Link to="/" className="nav__brand" aria-label="Mali Holidays — home" viewTransition>
        <Logo size={40} />
        <span className="nav__name">Mali <em>Holidays</em></span>
      </Link>
      <nav className="nav__links" aria-label="Main">
        <Link to="/fleet" aria-current={here('/fleet')} viewTransition>{t.nav.fleet}</Link>
        <Link to="/#routes" viewTransition>{t.nav.routes}</Link>
        <Link to="/trip-builder" aria-current={here('/trip-builder')} viewTransition>{t.nav2.builder}</Link>
        <Link to="/faq" aria-current={here('/faq')} viewTransition>{t.nav2.faq}</Link>
      </nav>
      <div className="nav__end">
        <SoundBtn label={t.scene.sound} />
        <button className="daynight" onClick={toggle} aria-label={t.night.toggle} title={t.night.toggle} data-cursor={night ? '☀' : '☾'}>
          <SunMoon night={night} />
        </button>
        <div className="lang" role="group" aria-label="Language">
          <button aria-pressed={lang === 'en'} onClick={() => setLang('en')}>EN</button>
          <button aria-pressed={lang === 'ml'} onClick={() => setLang('ml')} lang="ml">മല</button>
        </div>
        <Magnetic>
          <a href="#plan" className="btn btn--red nav__cta" onClick={(e) => { e.preventDefault(); scrollToId('plan'); }}>{t.nav.plan}</a>
        </Magnetic>
      </div>
    </header>
  );
}

export function MobileBar() {
  const { t } = useLang();
  return (
    <div className="mbar" role="navigation" aria-label="Quick contact">
      <a href={waLink('Hi Mali Holidays!')} target="_blank" rel="noopener" aria-label="WhatsApp"><WhatsApp /> <span>WhatsApp</span></a>
      <a href={`tel:${CONTACT.phones[0]}`} aria-label={t.plan.call}><Phone /> <span>{t.footer.call}</span></a>
      <a href="#plan" className="mbar__plan" onClick={(e) => { e.preventDefault(); scrollToId('plan'); }}>{t.nav.plan}</a>
    </div>
  );
}
