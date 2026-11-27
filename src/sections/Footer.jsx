import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLang } from '../i18n.jsx';
import { usePlan, useTime } from '../state.jsx';
import { CONTACT } from '../data.js';
import Logo from '../components/Logo.jsx';
import Vehicle from '../components/Vehicle.jsx';
import { Insta, Phone, WhatsApp } from '../components/Icons.jsx';
import { waLink } from '../components/Chrome.jsx';
import { coarse, gsap, reduced } from '../lib/motion.js';

// Sky colours by Kerala hour: [top, bottom]
function skyFor(h) {
  if (h >= 19 || h < 5) return ['#0f1530', '#2a2550'];       // night
  if (h >= 17.5) return ['#2b2a55', '#e07a4f'];               // dusk
  if (h < 7) return ['#2b2f5c', '#e7a173'];                   // dawn
  return ['#3b3566', '#d9825a'];                              // day → warm dusk version of the scene
}

// Synthesised two-tone horn (no audio file). Only plays after a user gesture.
function honk() {
  try {
    const A = window.AudioContext || window.webkitAudioContext; const ctx = new A();
    [370, 466].forEach((f) => {
      const o = ctx.createOscillator(); const g = ctx.createGain();
      o.type = 'sawtooth'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.12, ctx.currentTime + 0.03);
      g.gain.setValueAtTime(0.12, ctx.currentTime + 0.18); g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.5);
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1400;
      o.connect(lp).connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + 0.55);
    });
    setTimeout(() => ctx.close(), 800);
  } catch { /* audio unavailable */ }
}

function rand(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

function Palm({ x, h, flip, cls = '' }) {
  return (
    <g className={`palm ${cls}`} transform={`translate(${x} 0) scale(${flip ? -1 : 1} 1)`}>
      <path d={`M0 0 Q 10 ${-h * 0.5} ${-6} ${-h}`} stroke="currentColor" strokeWidth="7" fill="none" strokeLinecap="round" />
      <g transform={`translate(-6 ${-h})`} className="palm__crown">
        {[-160, -125, -90, -55, -20, 15, 200].map((a, i) => (
          <path key={i} d="M0 0 Q 30 -18 62 6 Q 30 -6 0 0" fill="currentColor" transform={`rotate(${a + 90})`} />
        ))}
      </g>
    </g>
  );
}

export default function Footer() {
  const { t, lang, setLang } = useLang();
  const { plan } = usePlan();
  const { hour, night } = useTime();
  const [sound, setSound] = useState(false);
  const [lit, setLit] = useState(false);
  const [tip, setTip] = useState('');
  const root = useRef(null);
  const scene = useRef(null);
  const flies = useRef(null);
  const [top, bottom] = skyFor(hour);
  const stars = useMemo(() => { const r = rand(7); return Array.from({ length: 70 }, () => ({ x: r() * 1600, y: r() * 260, s: r() * 1.6 + 0.4, d: r() * 4 })); }, []);

  // The vehicle drives home and parks; headlights fade out.
  useEffect(() => {
    const ctx = gsap.context(() => {
      if (reduced()) { gsap.set('.scene__bus', { x: 0 }); gsap.set('.scene__beam', { opacity: 0 }); return; }
      const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: 'top 75%', once: true } });
      tl.fromTo('.scene__bus', { x: () => -innerWidth * 0.9 }, { x: 0, duration: 2.6, ease: 'power3.out' })
        .fromTo('.scene__bus .wheel', { rotate: -1080 }, { rotate: 0, duration: 2.6, ease: 'power3.out' }, 0)
        .fromTo('.scene__beam', { opacity: 0.9 }, { opacity: 0, duration: 0.6 }, '+=0.4')
        .add(() => setLit(true), '<')
        .from('.scene__home', { opacity: 0, y: 10, duration: 0.8 }, '<');
    }, root);
    return () => ctx.revert();
  }, []);

  // Parallax layers follow the pointer (or device tilt on phones).
  useEffect(() => {
    if (reduced()) return;
    const layers = [...scene.current.querySelectorAll('[data-depth]')].map((el) => ({
      el, d: +el.dataset.depth, x: gsap.quickTo(el, 'x', { duration: 1, ease: 'power3.out' }), y: gsap.quickTo(el, 'y', { duration: 1, ease: 'power3.out' }),
    }));
    const apply = (nx, ny) => layers.forEach((l) => { l.x(nx * l.d * 40); l.y(ny * l.d * 14); });
    const move = (e) => { const r = scene.current.getBoundingClientRect(); apply((e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5); };
    const tilt = (e) => apply(Math.max(-1, Math.min(1, (e.gamma || 0) / 30)) / 2, 0);
    const el = scene.current;
    el.addEventListener('pointermove', move);
    if (coarse()) addEventListener('deviceorientation', tilt);
    return () => { el.removeEventListener('pointermove', move); removeEventListener('deviceorientation', tilt); };
  }, []);

  // Fireflies drift and lean toward the cursor.
  useEffect(() => {
    const cv = flies.current; if (!cv) return;
    const c = cv.getContext('2d'); let raf, w, h;
    const r = rand(42);
    const fs = Array.from({ length: coarse() ? 14 : 28 }, () => ({ x: r(), y: 0.45 + r() * 0.45, vx: 0, vy: 0, p: r() * 6 }));
    let mx = -1, my = -1, visible = false;
    const size = () => { w = cv.width = cv.clientWidth * devicePixelRatio; h = cv.height = cv.clientHeight * devicePixelRatio; };
    size();
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) loop(); });
    io.observe(cv);
    const move = (e) => { const b = cv.getBoundingClientRect(); mx = (e.clientX - b.left) / b.width; my = (e.clientY - b.top) / b.height; };
    const leave = () => { mx = -1; };
    cv.parentElement.addEventListener('pointermove', move);
    cv.parentElement.addEventListener('pointerleave', leave);
    addEventListener('resize', size);
    const still = reduced();
    function loop() {
      cancelAnimationFrame(raf);
      c.clearRect(0, 0, w, h);
      for (const f of fs) {
        if (!still) {
          f.p += 0.03;
          f.vx += Math.sin(f.p) * 0.00004; f.vy += Math.cos(f.p * 0.7) * 0.00003;
          if (mx >= 0) { const dx = mx - f.x, dy = my - f.y, d = Math.hypot(dx, dy); if (d < 0.25) { f.vx += dx * 0.0004; f.vy += dy * 0.0004; } }
          f.vx *= 0.97; f.vy *= 0.97; f.x += f.vx; f.y += f.vy;
          if (f.x < 0) f.x = 1; if (f.x > 1) f.x = 0; if (f.y < 0.35) f.vy += 0.0002; if (f.y > 0.95) f.vy -= 0.0002;
        }
        const a = 0.45 + Math.sin(f.p * 2) * 0.45;
        const g = c.createRadialGradient(f.x * w, f.y * h, 0, f.x * w, f.y * h, 9 * devicePixelRatio);
        g.addColorStop(0, `rgba(255,228,140,${a})`); g.addColorStop(1, 'rgba(255,228,140,0)');
        c.fillStyle = g; c.beginPath(); c.arc(f.x * w, f.y * h, 9 * devicePixelRatio, 0, Math.PI * 2); c.fill();
      }
      if (visible && !still) raf = requestAnimationFrame(loop);
    }
    return () => { cancelAnimationFrame(raf); io.disconnect(); removeEventListener('resize', size); cv.parentElement?.removeEventListener('pointermove', move); cv.parentElement?.removeEventListener('pointerleave', leave); };
  }, []);

  const hot = (label) => ({ onPointerEnter: () => setTip(label), onPointerLeave: () => setTip(''), onFocus: () => setTip(label), onBlur: () => setTip('') });

  return (
    <footer className={`foot ${night ? 'is-night' : ''}`} ref={root}>
      <div className="scene" ref={scene} style={{ '--sky-top': top, '--sky-bottom': bottom }}>
        <svg className="scene__svg" viewBox="0 0 1600 640" preserveAspectRatio="xMidYMax slice" role="img" aria-label={t.scene.home}>
          <defs>
            <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--sky-top)" /><stop offset="1" stopColor="var(--sky-bottom)" /></linearGradient>
            <radialGradient id="glow"><stop offset="0" stopColor="#ffe9a8" stopOpacity="0.9" /><stop offset="1" stopColor="#ffe9a8" stopOpacity="0" /></radialGradient>
            <linearGradient id="beam" x1="0" x2="1"><stop offset="0" stopColor="#fff3c4" stopOpacity="0.85" /><stop offset="1" stopColor="#fff3c4" stopOpacity="0" /></linearGradient>
          </defs>
          <rect width="1600" height="640" fill="url(#sky)" />
          <g className="scene__stars">
            {stars.map((s, i) => (<circle key={i} cx={s.x} cy={s.y} r={s.s} fill="#fff" style={{ animationDelay: `${s.d}s` }} />))}
          </g>

          {/* moon → language switch */}
          <g data-depth="0.15">
            <g className="scene__hot scene__moon" tabIndex={0} role="button" aria-label={t.scene.moon}
              onClick={() => setLang(lang === 'en' ? 'ml' : 'en')} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setLang(lang === 'en' ? 'ml' : 'en')}
              {...hot(t.scene.moon)} data-cursor={lang === 'en' ? 'മല' : 'EN'}>
              <circle cx="1280" cy="120" r="90" fill="url(#glow)" opacity="0.5" />
              <circle cx="1280" cy="120" r="44" fill="#f6ecd2" />
              <circle cx="1262" cy="108" r="7" fill="#e6d8b8" /><circle cx="1296" cy="134" r="5" fill="#e6d8b8" />
            </g>
          </g>

          {/* far hills */}
          <g data-depth="0.25"><path d="M-80 420 Q 160 300 380 380 T 820 360 T 1260 330 T 1700 390 V640 H-80Z" fill="#2c2a4a" /></g>
          {/* mid hills + palms */}
          <g data-depth="0.45" style={{ color: '#1d1b33' }}>
            <path d="M-80 470 Q 240 400 520 450 T 1100 440 T 1700 460 V640 H-80Z" fill="#221f3b" />
            <Palm x={120} h={170} /><Palm x={180} h={130} flip /><Palm x={1430} h={190} /><Palm x={1500} h={140} flip />
          </g>

          {/* Kerala-roof house (office) + windows */}
          <g data-depth="0.6">
            <g transform="translate(980 452)">
              <path d="M-150 0 L0 -96 L150 0 Z" fill="#3a1f1c" />
              <path d="M-120 -8 L0 -82 L120 -8" fill="none" stroke="#5a2e27" strokeWidth="5" />
              <path d="M-60 -60 L0 -120 L60 -60 Z" fill="#45231f" />
              <rect x="-118" y="0" width="236" height="96" fill="#2b2238" />
              {/* office window → call */}
              <g className={`scene__hot scene__window ${lit ? 'is-lit' : ''}`} tabIndex={0} role="link" aria-label={`${t.scene.window} ${CONTACT.phonesDisplay[0]}`}
                onClick={() => { location.href = `tel:${CONTACT.phones[0]}`; }} onKeyDown={(e) => e.key === 'Enter' && (location.href = `tel:${CONTACT.phones[0]}`)}
                {...hot(`${t.scene.window} · ${CONTACT.phonesDisplay[0]}`)} data-cursor={t.scene.window}>
                <rect x="-90" y="22" width="56" height="44" rx="2" />
                <path d="M-62 22 V66 M-90 44 H-34" stroke="#2b2238" strokeWidth="3" />
              </g>
              {/* door → map */}
              <g className="scene__hot scene__door" tabIndex={0} role="link" aria-label={t.scene.temple}
                onClick={() => open(CONTACT.google, '_blank', 'noopener')} onKeyDown={(e) => e.key === 'Enter' && open(CONTACT.google, '_blank', 'noopener')}
                {...hot(`${t.scene.temple} · Irinjalakuda`)} data-cursor="Map">
                <rect x="14" y="20" width="46" height="76" rx="2" />
                <circle cx="52" cy="60" r="2.5" fill="#2b2238" />
              </g>
              <rect x="-104" y="-6" width="80" height="12" fill="#9b1e23" />
              <text x="-64" y="3" fill="#f6ecd2" fontSize="9" fontWeight="700" textAnchor="middle" fontFamily="Manrope Variable, sans-serif">MALI HOLIDAYS</text>
            </g>
          </g>

          {/* paddy field + road */}
          <g data-depth="0.8">
            <path d="M-80 548 Q 400 520 800 540 T 1700 532 V640 H-80Z" fill="#2c3a2a" />
            {Array.from({ length: 40 }, (_, i) => (<path key={i} d={`M${i * 42 - 40} 560 q 4 -14 8 0 q 4 -16 8 0`} stroke="#3f5236" strokeWidth="2" fill="none" />))}
          </g>
          <g>
            <rect x="-80" y="576" width="1800" height="70" fill="#1a1726" />
            <path d="M-80 610 H1700" stroke="#f6ecd2" strokeWidth="3" strokeDasharray="34 26" opacity="0.5" />
          </g>
        </svg>

        <canvas className="scene__flies" ref={flies} aria-hidden="true" />

        {/* the vehicle arrives home */}
        <button className="scene__bus scene__hot" onClick={() => plan({})} {...hot(t.scene.bus)} data-cursor={t.nav.plan} aria-label={t.scene.bus}>
          <span className="scene__beam" />
          <Vehicle kind="traveller" />
        </button>

        <p className="scene__home display">{t.scene.home}</p>
        <p className={`scene__tip ${tip ? 'is-on' : ''}`} aria-hidden="true">{tip}</p>

        <div className="scene__controls">
          <button onClick={() => setSound((s) => !s)} aria-pressed={sound} className="chip chip--dark">{t.scene.sound}: {sound ? t.scene.on : t.scene.off}</button>
          <button onClick={() => { if (sound) honk(); gsap.fromTo('.scene__bus', { y: 0 }, { y: -6, yoyo: true, repeat: 3, duration: 0.07 }); }} className="chip chip--dark" data-cursor="📯">{t.scene.horn}</button>
        </div>
      </div>

      <div className="foot__grid wrap">
        <div className="foot__brand">
          <Logo size={72} ring="#f6ecd2" mark="#c8323a" />
          <p>{t.footer.made}</p>
        </div>
        <div>
          <span className="label">{t.footer.hours}</span>
          <address>{t.footer.address}</address>
        </div>
        <div className="foot__links">
          <span className="label">{t.footer.call}</span>
          {CONTACT.phones.map((p, i) => (<a key={p} href={`tel:${p}`}><Phone /> {CONTACT.phonesDisplay[i]}</a>))}
          <a href={waLink('Hi Mali Holidays!')} target="_blank" rel="noopener"><WhatsApp /> WhatsApp</a>
          <a href={CONTACT.instagram} target="_blank" rel="noopener"><Insta /> @mali_holidays</a>
        </div>
        <nav className="foot__links" aria-label="Footer">
          <span className="label">Mali</span>
          <Link to="/fleet" viewTransition>{t.nav.fleet}</Link>
          <Link to="/trip-builder" viewTransition>{t.nav2.builder}</Link>
          <Link to="/faq" viewTransition>{t.nav2.faq}</Link>
          <a href={CONTACT.google} target="_blank" rel="noopener">Google ↗</a>
        </nav>
      </div>
      <p className="foot__legal wrap">© {new Date().getFullYear()} Mali Holidays · Irinjalakuda · since {CONTACT.since}</p>
    </footer>
  );
}
