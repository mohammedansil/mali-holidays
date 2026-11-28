import { useEffect, useRef, useState } from 'react';
import { useLang } from '../i18n.jsx';
import { GALLERY } from '../data2.js';
import { coarse, gsap, reduced } from '../lib/motion.js';

// Draggable photo wall with inertia; drifts slowly on its own; tilts toward the pointer.
export default function Gallery() {
  const { t } = useLang();
  const wrap = useRef(null);
  const track = useRef(null);
  const [filter, setFilter] = useState('all');
  const tags = [...new Set(GALLERY.map((g) => g.tag))];
  const items = GALLERY.filter((g) => filter === 'all' || g.tag === filter);

  useEffect(() => {
    const el = track.current;
    const box = wrap.current;
    if (!el || !box || coarse()) return; // touch: native horizontal scroll (CSS)
    let x = 0, v = 0, dragging = false, lastX = 0, raf, hovered = false;
    const max = () => Math.min(0, box.clientWidth - el.scrollWidth);
    let dir = -1;
    const drift = reduced() ? 0 : 0.25;
    const loop = () => {
      if (!dragging) {
        v *= 0.94;
        x += v + (hovered || Math.abs(v) > 0.2 ? 0 : drift * dir);
        if (x <= max()) { x = max(); dir = 1; }
        if (x >= 0) { x = 0; dir = -1; }
      }
      el.style.transform = `translate3d(${x}px,0,0)`;
      raf = requestAnimationFrame(loop);
    };
    const down = (e) => { dragging = true; lastX = e.clientX; v = 0; box.setPointerCapture?.(e.pointerId); box.classList.add('is-drag'); };
    const move = (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX; lastX = e.clientX;
      x = Math.min(0, Math.max(max(), x + dx)); v = dx;
    };
    const up = () => { dragging = false; box.classList.remove('is-drag'); };
    const enter = () => { hovered = true; };
    const leave = () => { hovered = false; up(); };
    box.addEventListener('pointerdown', down);
    addEventListener('pointermove', move);
    addEventListener('pointerup', up);
    box.addEventListener('pointerenter', enter);
    box.addEventListener('pointerleave', leave);
    loop();
    return () => {
      cancelAnimationFrame(raf);
      box.removeEventListener('pointerdown', down);
      removeEventListener('pointermove', move);
      removeEventListener('pointerup', up);
      box.removeEventListener('pointerenter', enter);
      box.removeEventListener('pointerleave', leave);
    };
  }, [filter]);

  const tilt = (e) => {
    if (coarse() || reduced()) return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
    gsap.to(e.currentTarget, { rotateY: px * 10, rotateX: -py * 10, duration: 0.5, ease: 'power3.out' });
  };
  const untilt = (e) => gsap.to(e.currentTarget, { rotateY: 0, rotateX: 0, duration: 0.8, ease: 'elastic.out(1,0.5)' });

  return (
    <section className="gallery" aria-labelledby="gallery-title" data-sound="road">
      <div className="wrap gallery__head">
        <div>
          <span className="label">{t.gallery.eyebrow}</span>
          <h2 className="display" id="gallery-title">{t.gallery.title}</h2>
        </div>
        <div className="gallery__chips" role="group" aria-label="Filter photos">
          <button aria-pressed={filter === 'all'} onClick={() => setFilter('all')}>{t.routes.all}</button>
          {tags.map((tg) => (<button key={tg} aria-pressed={filter === tg} onClick={() => setFilter(tg)}>{t.gallery.tags[tg]}</button>))}
        </div>
      </div>
      <div className="gallery__wall" ref={wrap} data-cursor={t.gallery.drag}>
        <div className="gallery__track" ref={track}>
          {items.map((g, i) => (
            <figure key={g.src} className={`gphoto gphoto--${i % 3}`} onPointerMove={tilt} onPointerLeave={untilt}>
              <img src={g.src} alt={`${t.gallery.tags[g.tag]} — Mali Holidays`} loading="lazy" draggable="false" />
              <figcaption>{t.gallery.tags[g.tag]}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
