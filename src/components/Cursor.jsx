import { useEffect, useRef, useState } from 'react';
import { coarse, reduced } from '../lib/motion.js';

// Desktop-only cursor: dot + lagging ring. Elements with data-cursor="Label" grow the ring and show the label.
export default function Cursor() {
  const dot = useRef(null);
  const ring = useRef(null);
  const [label, setLabel] = useState('');
  const [on, setOn] = useState(false);

  useEffect(() => {
    if (coarse()) return;
    setOn(true);
    document.documentElement.classList.add('has-cursor');
    let x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y, raf;
    const lerp = reduced() ? 1 : 0.16;
    const move = (e) => {
      x = e.clientX; y = e.clientY;
      if (dot.current) dot.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      const t = e.target.closest?.('[data-cursor], a, button, input, select, [role="slider"]');
      const l = t?.getAttribute?.('data-cursor') ?? '';
      setLabel(l);
      ring.current?.classList.toggle('is-hover', !!t);
    };
    const tick = () => {
      rx += (x - rx) * lerp; ry += (y - ry) * lerp;
      if (ring.current) ring.current.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      raf = requestAnimationFrame(tick);
    };
    const down = () => ring.current?.classList.add('is-down');
    const up = () => ring.current?.classList.remove('is-down');
    const leave = () => ring.current?.classList.add('is-hidden');
    const enter = () => ring.current?.classList.remove('is-hidden');
    addEventListener('pointermove', move);
    addEventListener('pointerdown', down);
    addEventListener('pointerup', up);
    document.addEventListener('mouseleave', leave);
    document.addEventListener('mouseenter', enter);
    tick();
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener('pointermove', move);
      removeEventListener('pointerdown', down);
      removeEventListener('pointerup', up);
      document.removeEventListener('mouseleave', leave);
      document.removeEventListener('mouseenter', enter);
      document.documentElement.classList.remove('has-cursor');
    };
  }, []);

  if (!on) return null;
  return (
    <>
      <div ref={ring} className={`cursor-ring ${label ? 'has-label' : ''}`} aria-hidden="true">
        <span>{label}</span>
      </div>
      <div ref={dot} className="cursor-dot" aria-hidden="true" />
    </>
  );
}
