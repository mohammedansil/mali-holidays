import { MARK, RING } from '../assets/logoPaths.js';

// Owner's logo, traced 1:1 from LOGO.psd. Do not redraw or recolour.
export default function Logo({ size = 44, ring = 'var(--ink)', mark = 'var(--red)', title = 'Mali Holidays', className = '' }) {
  return (
    <svg className={className} width={size} height={size} viewBox="300 280 1560 1460" role="img" aria-label={title}>
      <path className="logo-ring" fill={ring} fillRule="evenodd" d={RING} />
      <path className="logo-mark" fill={mark} fillRule="evenodd" d={MARK} />
    </svg>
  );
}
