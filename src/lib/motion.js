import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);
gsap.defaults({ ease: 'power4.out', duration: 0.8 });

export const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const coarse = () => window.matchMedia('(pointer: coarse)').matches;

let lenis;
export function startSmoothScroll() {
  if (reduced() || lenis) return lenis;
  lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  return lenis;
}
export const scrollToId = (id) => {
  const el = document.getElementById(id);
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { offset: -20, duration: 1.4 });
  else el.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth' });
};

export const scrollTop = () => { if (lenis) lenis.scrollTo(0, { immediate: true }); else window.scrollTo(0, 0); };

export { gsap, ScrollTrigger };
