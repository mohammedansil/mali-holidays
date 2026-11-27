import { useState } from 'react';
import { useLang } from '../i18n.jsx';
import { FAQ } from '../data2.js';
import PageHead from '../components/PageHead.jsx';
import { WhatsApp } from '../components/Icons.jsx';
import { waLink } from '../components/Chrome.jsx';

// Answers are placeholders until the owner provides them (see BRIEF.md).
// To add an answer: give the FAQ item `a: { en: '…', ml: '…' }` in data2.js.
export default function FaqPage() {
  const { t, lang } = useLang();
  const [open, setOpen] = useState(0);
  return (
    <>
      <PageHead crumbs={[{ to: '/', label: t.nav2.home }, { label: t.nav2.faq }]} eyebrow={t.faq.eyebrow} title={t.faq.title} />
      <section className="faq wrap">
        <ol className="faq__list">
          {FAQ.map((q, i) => {
            const isOpen = open === i;
            return (
              <li key={i} className={isOpen ? 'is-open' : ''}>
                <h2>
                  <button aria-expanded={isOpen} aria-controls={`faq-${i}`} id={`faq-q-${i}`} onClick={() => setOpen(isOpen ? -1 : i)} data-cursor={isOpen ? '−' : '+'}>
                    <span className="faq__n">{String(i + 1).padStart(2, '0')}</span>
                    <span className="faq__q display">{q[lang]}</span>
                    <span className="faq__icon" aria-hidden="true" />
                  </button>
                </h2>
                <div className="faq__a" id={`faq-${i}`} role="region" aria-labelledby={`faq-q-${i}`}>
                  <div>
                    {q.a ? <p>{q.a[lang]}</p> : (
                      <p className="faq__pending">{t.faq.pending} <a href={waLink(q.en)} target="_blank" rel="noopener"><WhatsApp /> {t.faq.ask}</a></p>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </section>
    </>
  );
}
