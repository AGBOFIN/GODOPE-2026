import { useState } from 'react';
import { FAQ, CONTACT } from '../data/content.js';
import { Plus, WhatsappLogo } from './icons.jsx';
import Reveal from './Reveal.jsx';

function Item({ q, a, index }) {
  const [open, setOpen] = useState(index === 0);
  const id = `faq-${index}`;
  return (
    <div className="card overflow-hidden">
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={`${id}-panel`}
          id={`${id}-btn`}
          onClick={() => setOpen((v) => !v)}
          className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
        >
          <span className="text-base font-bold text-burgundy sm:text-lg">{q}</span>
          <span
            className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border transition-all duration-300 ${
              open ? 'rotate-45 border-crimson bg-crimson/15 text-crimson' : 'border-burgundy/10 text-burgundy/60'
            }`}
            aria-hidden="true"
          >
            <Plus size={18} weight="bold" />
          </span>
        </button>
      </h3>
      <div id={`${id}-panel`} role="region" aria-labelledby={`${id}-btn`} className={`faq-panel ${open ? 'open' : ''}`}>
        <div>
          <p className="px-6 pb-6 text-sm leading-relaxed text-burgundy/60">{a}</p>
        </div>
      </div>
    </div>
  );
}

export default function Faq() {
  return (
    <section id="faq" className="mx-auto max-w-3xl scroll-mt-24 px-5 py-24 sm:px-8">
      <Reveal className="text-center">
        <p className="text-xs font-bold uppercase tracking-[0.24em] text-crimson">Questions fréquentes</p>
        <h2 className="mt-3 text-4xl font-extrabold tracking-tight sm:text-5xl">FAQ</h2>
      </Reveal>

      <div className="mt-12 space-y-4">
        {FAQ.map((f, i) => (
          <Reveal key={f.q} delay={Math.min(i * 60, 300)}>
            <Item q={f.q} a={f.a} index={i} />
          </Reveal>
        ))}
      </div>

      <Reveal className="mt-10 text-center">
        <a
          href={CONTACT.whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-ghost inline-flex items-center gap-2 rounded-full px-7 py-3.5 font-bold"
        >
          <WhatsappLogo size={20} weight="fill" className="text-crimson" />
          {CONTACT.label}
        </a>
      </Reveal>
    </section>
  );
}
