import { useEffect, useRef, useState } from 'react';
import { useLang } from '../i18n.jsx';
import { CONTACT, COAST, HOME, project } from '../data.js';
import { track } from '../lib/track.js';

const W = 1080, H = 1350;

async function loadLogo() {
  return new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = '/logo.svg'; });
}

// Draws the card onto a canvas. Everything is local — nothing is uploaded anywhere.
async function draw(cv, { group, people, dest, date, stops, lang, by }) {
  const c = cv.getContext('2d');
  await document.fonts?.ready;
  const disp = lang === 'ml' ? '"Noto Serif Malayalam", serif' : '"Fraunces Variable", Georgia, serif';
  const body = lang === 'ml' ? '"Anek Malayalam Variable", sans-serif' : '"Manrope Variable", sans-serif';
  c.fillStyle = '#f4ede2'; c.fillRect(0, 0, W, H);
  // sun
  const g = c.createRadialGradient(900, 190, 10, 900, 190, 170);
  g.addColorStop(0, '#e9a15b'); g.addColorStop(0.6, '#c4583a'); g.addColorStop(1, 'rgba(155,30,35,0)');
  c.fillStyle = g; c.beginPath(); c.arc(900, 190, 170, 0, Math.PI * 2); c.fill();
  // map
  c.save(); c.translate(560, 520); c.scale(0.62, 0.62);
  c.beginPath(); COAST.forEach((p, i) => { const [x, y] = project(p); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.closePath();
  c.fillStyle = 'rgba(40,30,25,0.06)'; c.fill(); c.strokeStyle = 'rgba(40,30,25,0.35)'; c.lineWidth = 2; c.stroke();
  const pts = [HOME.at, ...stops].map(project);
  if (pts.length > 1) {
    c.beginPath(); c.moveTo(...pts[0]);
    for (let i = 1; i < pts.length; i++) {
      const [x1, y1] = pts[i - 1], [x2, y2] = pts[i];
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = x2 - x1, dy = y2 - y1;
      c.quadraticCurveTo(mx - dy * 0.18, my + dx * 0.18, x2, y2);
    }
    c.strokeStyle = '#9b1e23'; c.lineWidth = 7; c.lineCap = 'round'; c.stroke();
  }
  pts.forEach(([x, y], i) => { c.beginPath(); c.arc(x, y, i ? 11 : 14, 0, Math.PI * 2); c.fillStyle = i ? '#fbf7f0' : '#2a1f1a'; c.fill(); c.lineWidth = 5; c.strokeStyle = '#9b1e23'; c.stroke(); });
  c.restore();
  // text
  c.fillStyle = '#2a1f1a';
  c.font = `600 30px ${body}`; c.fillText((date || '').toUpperCase(), 80, 150);
  c.font = `400 104px ${disp}`;
  const words = (group || 'Our trip').split(' '); let line = '', y = 300;
  for (const w of words) { const test = line ? line + ' ' + w : w; if (c.measureText(test).width > 620 && line) { c.fillText(line, 80, y); line = w; y += 112; } else line = test; }
  c.fillText(line, 80, y);
  // destination: shrink to fit, then wrap onto a second line if still too long
  c.fillStyle = '#9b1e23';
  const dtext = `→ ${dest || '…'}`; let fs = 64;
  do { c.font = `italic 400 ${fs}px ${disp}`; fs -= 4; } while (c.measureText(dtext).width > 920 && fs > 40);
  if (c.measureText(dtext).width <= 920) c.fillText(dtext, 80, y + 100);
  else {
    const parts = dtext.split(' → '); let l1 = parts.shift(), rest = parts;
    while (rest.length && c.measureText(`${l1} → ${rest[0]}`).width <= 920) l1 += ` → ${rest.shift()}`;
    c.fillText(l1, 80, y + 100); if (rest.length) c.fillText(`→ ${rest.join(' → ')}`, 80, y + 100 + fs + 12);
  }
  c.fillStyle = '#2a1f1a'; c.font = `300 240px ${disp}`; c.fillText(String(people), 70, 1090);
  c.font = `600 34px ${body}`; c.fillStyle = '#6b5a50'; c.fillText(lang === 'ml' ? 'പേർ' : 'people', 80, 1140);
  // footer
  c.fillStyle = '#2a1f1a'; c.fillRect(0, H - 150, W, 150);
  const logo = await loadLogo();
  if (logo) { c.fillStyle = '#fbf7f0'; c.beginPath(); c.arc(140, H - 75, 52, 0, Math.PI * 2); c.fill(); c.drawImage(logo, 92, H - 123, 96, 96); }
  c.fillStyle = '#fbf7f0'; c.font = `600 34px ${body}`; c.fillText(by, 220, H - 86);
  c.font = `500 28px ${body}`; c.fillStyle = 'rgba(251,247,240,0.7)'; c.fillText(`${CONTACT.phonesDisplay[0]} · @mali_holidays`, 220, H - 42);
}

export default function ShareCard({ open, onClose, people, dest, stops = [] }) {
  const { t, lang } = useLang();
  const cv = useRef(null);
  const dlg = useRef(null);
  const [group, setGroup] = useState('');
  const [date, setDate] = useState('');
  const [canShare, setCanShare] = useState(false);

  useEffect(() => { const d = dlg.current; if (!d) return; if (open && !d.open) d.showModal(); if (!open && d.open) d.close(); }, [open]);
  useEffect(() => { if (open && cv.current) draw(cv.current, { group, people, dest, date, stops, lang, by: t.share.by }); }, [open, group, people, dest, date, stops, lang]);
  useEffect(() => { setCanShare(typeof navigator !== 'undefined' && !!navigator.canShare); }, []);

  const blob = () => new Promise((r) => cv.current.toBlob(r, 'image/png'));
  const save = (b) => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(b); a.download = 'mali-holidays-trip.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };
  const download = async () => { track('share'); save(await blob()); };
  const share = async () => {
    track('share');
    const b = await blob(); const f = new File([b], 'mali-holidays-trip.png', { type: 'image/png' });
    if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f], title: group || 'Our trip' }); } catch { /* cancelled */ } } else save(b);
  };

  return (
    <dialog ref={dlg} className="sharecard" aria-label={t.share.title} onClose={onClose} onClick={(e) => { if (e.target === dlg.current) onClose(); }}>
      <div className="sharecard__inner">
        <header><h2 className="display">{t.share.title}</h2><button className="sharecard__x" onClick={onClose} aria-label="Close">✕</button></header>
        <div className="sharecard__body">
          <canvas ref={cv} width={W} height={H} aria-label={t.share.title} />
          <div className="sharecard__form">
            <label><span>{t.share.group}</span><input value={group} onChange={(e) => setGroup(e.target.value)} placeholder={t.share.groupPh} maxLength={40} /></label>
            <label><span>{t.share.date}</span><input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
            <p className="sharecard__hint">{t.share.hint}</p>
            <div className="sharecard__actions">
              {canShare && <button className="btn btn--red" onClick={share}>{t.share.native}</button>}
              <button className={`btn ${canShare ? 'btn--ghost' : 'btn--red'}`} onClick={download}>{t.share.make}</button>
            </div>
          </div>
        </div>
      </div>
    </dialog>
  );
}
