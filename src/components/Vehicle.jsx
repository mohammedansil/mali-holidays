// Side-view illustrations in Mali livery (white body, red stripe, "Mali" on the nose),
// drawn to echo the real Force Travellers and coaches in the owner's photos.
// Placeholder until real photos of each vehicle are shot.

const SPECS = {
  car: { len: 300, h: 92, roof: 'sedan', wheels: [62, 236], win: 3 },
  suv: { len: 320, h: 118, roof: 'box', wheels: [66, 252], win: 3 },
  van: { len: 380, h: 150, roof: 'van', wheels: [78, 300], win: 4 },
  traveller: { len: 470, h: 168, roof: 'van', wheels: [86, 380], win: 6 },
  minibus: { len: 560, h: 186, roof: 'bus', wheels: [100, 450], win: 7 },
  bus: { len: 680, h: 204, roof: 'bus', wheels: [118, 540, 590], win: 9 },
};

export default function Vehicle({ kind = 'traveller', moving = false, className = '', title }) {
  const s = SPECS[kind];
  const W = s.len + 20;
  const H = s.h + 40;
  const base = s.h + 6; // ground line for body bottom
  const wr = kind === 'car' || kind === 'suv' ? 19 : 23;
  const winTop = s.roof === 'sedan' ? 14 : 22;
  const winH = s.roof === 'sedan' ? 30 : Math.round(s.h * 0.3);
  const front = s.len - (s.roof === 'bus' ? 18 : 58); // where windscreen starts
  const winStart = s.roof === 'bus' ? 26 : 30;
  const winGap = 6;
  const winW = (front - winStart - winGap * (s.win - 1)) / s.win;

  let body;
  if (s.roof === 'sedan') {
    body = `M10 ${base - 30} Q10 ${base - 46} 30 ${base - 50} L70 ${base - 54} Q96 ${base - 92} 140 ${base - 92} L200 ${base - 92} Q232 ${base - 90} 252 ${base - 56} L${s.len - 6} ${base - 46} Q${s.len + 6} ${base - 40} ${s.len + 6} ${base - 22} L${s.len + 6} ${base - 8} L10 ${base - 8} Z`;
  } else if (s.roof === 'bus') {
    body = `M10 ${base - s.h + 14} Q10 ${base - s.h} 26 ${base - s.h} L${s.len - 10} ${base - s.h} Q${s.len + 8} ${base - s.h} ${s.len + 8} ${base - s.h + 24} L${s.len + 8} ${base - 10} L10 ${base - 10} Z`;
  } else {
    body = `M10 ${base - s.h + 16} Q10 ${base - s.h} 28 ${base - s.h} L${s.len - 70} ${base - s.h} Q${s.len - 40} ${base - s.h} ${s.len - 26} ${base - s.h * 0.52} L${s.len + 2} ${base - s.h * 0.44} Q${s.len + 10} ${base - s.h * 0.4} ${s.len + 10} ${base - s.h * 0.28} L${s.len + 10} ${base - 10} L10 ${base - 10} Z`;
  }

  const wins = s.roof === 'sedan'
    ? [
        <path key="w1" d={`M86 ${base - 56} Q104 ${base - 84} 140 ${base - 84} L160 ${base - 84} L160 ${base - 56} Z`} />,
        <path key="w2" d={`M168 ${base - 84} L198 ${base - 84} Q224 ${base - 82} 240 ${base - 56} L168 ${base - 56} Z`} />,
      ]
    : Array.from({ length: s.win }, (_, i) => (
        <rect key={i} x={winStart + i * (winW + winGap)} y={base - s.h + winTop} width={winW} height={winH} rx="4" />
      ));

  return (
    <svg className={`vehicle vehicle--${kind} ${moving ? 'is-moving' : ''} ${className}`} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={title || kind}>
      <ellipse cx={W / 2} cy={base + wr - 2} rx={s.len / 2} ry="6" fill="oklch(0.2 0.02 40 / 0.12)" />
      <path d={body} fill="var(--paper)" stroke="var(--ink)" strokeWidth="2.2" strokeLinejoin="round" />
      {/* livery stripe */}
      <path d={`M12 ${base - s.h * 0.34} L${s.len + 8} ${base - s.h * 0.34}`} stroke="var(--red)" strokeWidth={s.h > 120 ? 7 : 5} />
      <path d={`M12 ${base - s.h * 0.34 + (s.h > 120 ? 10 : 8)} L${s.len * 0.78} ${base - s.h * 0.34 + (s.h > 120 ? 10 : 8)}`} stroke="var(--laterite)" strokeWidth="2" />
      <g fill="oklch(0.32 0.03 240 / 0.88)">{wins}</g>
      {/* windscreen */}
      {s.roof === 'van' && <path d={`M${s.len - 64} ${base - s.h + winTop} L${s.len - 72} ${base - s.h + winTop} L${s.len - 72} ${base - s.h + winTop + winH} L${s.len - 20} ${base - s.h * 0.5} Q${s.len - 36} ${base - s.h + winTop} ${s.len - 64} ${base - s.h + winTop} Z`} fill="oklch(0.32 0.03 240 / 0.88)" />}
      {s.roof === 'bus' && <rect x={s.len - 8} y={base - s.h + 18} width="12" height={s.h * 0.42} rx="3" fill="oklch(0.32 0.03 240 / 0.88)" />}
      {/* door */}
      {s.roof !== 'sedan' && <rect x={s.roof === 'bus' ? s.len - 52 : s.len - 120} y={base - s.h + winTop} width="30" height={s.h - winTop - 14} rx="3" fill="none" stroke="var(--ink)" strokeWidth="1.4" opacity="0.55" />}
      {/* nameplate */}
      {s.roof !== 'sedan' && (
        <text x={s.len * 0.42} y={base - s.h * 0.34 - 10} fontFamily="Fraunces Variable, serif" fontStyle="italic" fontWeight="700" fontSize={s.h > 160 ? 22 : 17} fill="var(--red)">Mali</text>
      )}
      {/* lights */}
      <rect x={s.len + 1} y={base - 30} width="9" height="9" rx="2" fill="oklch(0.85 0.12 85)" />
      <rect x="10" y={base - 34} width="6" height="12" rx="2" fill="var(--red)" />
      {s.wheels.map((x) => (
        <g key={x} className="wheel" style={{ transformOrigin: `${x}px ${base - 4}px` }}>
          <circle cx={x} cy={base - 4} r={wr} fill="var(--ink)" />
          <circle cx={x} cy={base - 4} r={wr * 0.5} fill="var(--sand)" />
          <path d={`M${x - wr * 0.5} ${base - 4} H${x + wr * 0.5} M${x} ${base - 4 - wr * 0.5} V${base - 4 + wr * 0.5}`} stroke="var(--ink)" strokeWidth="2" />
        </g>
      ))}
    </svg>
  );
}
