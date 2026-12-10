import { useEffect, useState } from 'react';
import { EVENT, NAV_LINKS } from '../data/content.js';
import { List, X } from './icons.jsx';

export default function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        scrolled || open ? 'bg-cream-50/80 backdrop-blur-xl border-b border-burgundy/10' : 'bg-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
        <a href="#top" className="flex items-center gap-3" aria-label="GODOPÉ 2026 — retour en haut">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-crimson font-extrabold text-burgundy text-xl shadow-[0_8px_24px_-8px_rgba(200,16,46,0.8)]">
            G
          </span>
          <span className="leading-tight">
            <span className="block font-extrabold tracking-wide text-burgundy">GODOPÉ</span>
            <span className="block text-[0.65rem] font-semibold uppercase tracking-[0.22em] text-burgundy/50">
              Réveillon 2026
            </span>
          </span>
        </a>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Navigation principale">
          {NAV_LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="text-sm font-medium text-burgundy/70 transition-colors hover:text-burgundy"
            >
              {l.label}
            </a>
          ))}
          <a
            href="#inscription"
            className="btn-primary rounded-full px-5 py-2.5 text-sm font-bold"
          >
            Je m’inscris
          </a>
        </nav>

        <button
          type="button"
          className="grid h-11 w-11 place-items-center rounded-xl border border-burgundy/10 text-burgundy md:hidden"
          aria-expanded={open}
          aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X size={22} /> : <List size={22} />}
        </button>
      </div>

      {open && (
        <nav
          className="border-t border-burgundy/10 bg-cream-50/95 px-5 pb-6 pt-3 backdrop-blur-xl md:hidden"
          aria-label="Navigation mobile"
        >
          {NAV_LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="block rounded-xl px-3 py-3.5 text-base font-semibold text-burgundy/85 hover:bg-burgundy/5"
            >
              {l.label}
            </a>
          ))}
          <a
            href="#inscription"
            onClick={() => setOpen(false)}
            className="btn-primary mt-3 block rounded-full px-5 py-3.5 text-center font-bold"
          >
            Je m’inscris
          </a>
          <p className="mt-4 text-xs text-burgundy/40">
            {EVENT.dateLabel} · {EVENT.timeLabel} · {EVENT.venue}
          </p>
        </nav>
      )}
    </header>
  );
}
