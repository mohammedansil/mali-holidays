import { useRef, useState } from 'react';
import { useLang } from '../i18n.jsx';
import { GALLERY } from '../data2.js';
import { coarse, gsap, reduced } from '../lib/motion.js';

// Native horizontal scrolling for touch and keyboard, with drag for a mouse.
export default function Gallery() {
  const { t } = useLang();
  const drag = useRef(null);
  const [filter, setFilter] = useState('all');
  const tags = [...new Set(GALLERY.map((g) => g.tag))];
  const items = GALLERY.filter((g) => filter === 'all' || g.tag === filter);

  const startDrag = (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, left: e.currentTarget.scrollLeft };
    e.currentTarget.classList.add('is-drag');
  };

  const moveDrag = (e) => {
    if (drag.current) e.currentTarget.scrollLeft = drag.current.left + drag.current.x - e.clientX;
  };

  const stopDrag = (e) => {
    drag.current = null;
    e.currentTarget.classList.remove('is-drag');
  };

  const tilt = (e) => {
    if (coarse() || reduced() || drag.current) return;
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
      <div className="gallery__wall" role="group" aria-labelledby="gallery-title" tabIndex={0} data-cursor={t.gallery.drag}
        onPointerDown={startDrag} onPointerMove={moveDrag} onLostPointerCapture={stopDrag}>
        <div className="gallery__track">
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
