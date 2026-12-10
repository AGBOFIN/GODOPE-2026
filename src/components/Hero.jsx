import { HERO } from '../data/content.js';
import { Icon, ArrowRight } from './icons.jsx';
import Countdown from './Countdown.jsx';
import { useEffect, useState } from 'react';

export default function Hero() {
  const [year, setYear] = useState(0);
  const [loaderVisible, setLoaderVisible] = useState(true);
  const [lettersVisible, setLettersVisible] = useState(false);
  const targetYear = 2026;

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setYear(targetYear);
      setLoaderVisible(false);
      setLettersVisible(true);
      return;
    }
    // Loader visible pendant 2 secondes
    const loaderTimer = setTimeout(() => {
      setLoaderVisible(false);
      setLettersVisible(true);
    }, 2000);

    // Compteur 2026
    const duration = 1800;
    const start = performance.now();
    const step = (now) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setYear(Math.floor(eased * targetYear));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);

    return () => clearTimeout(loaderTimer);
  }, [targetYear]);

  // GODOPÉ décomposé en lettres (accent traité comme lettre distincte)
  const letters = ['G', 'O', 'D', 'O', 'P', 'É'];

  return (
    <section id="top" className="relative flex min-h-svh flex-col overflow-hidden">
      {/* Loader en cercle */}
      {loaderVisible && (
        <div className="hero-loader">
          <div className="hero-loader-ring" aria-hidden="true" />
        </div>
      )}

      {/* Fond : lueurs radiales animées */}
      <div className="hero-glow absolute inset-0" aria-hidden="true" />
      <div className="hero-grain absolute inset-0" aria-hidden="true" />

      <div className="relative mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center px-5 pb-16 pt-28 text-center sm:px-8">
        <p className="reveal is-visible inline-flex items-center gap-2 rounded-full border border-red/40 bg-red/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-ink/90 sm:text-sm">
          <span className="h-1.5 w-1.5 rounded-full bg-red" aria-hidden="true" />
          {HERO.badge}
          <span className="ml-1 inline-flex items-center gap-1.5 normal-case tracking-normal">
            <span className="h-1.5 w-1.5 rounded-full bg-pine" aria-hidden="true" />
            Réveillon
          </span>
        </p>

        <h1 className="mt-6 font-extrabold leading-[0.95] tracking-tight">
          <span
            className={`block text-[clamp(3.2rem,14vw,7.5rem)] text-ink hero-letters ${
              lettersVisible ? 'visible' : ''
            }`}
          >
            {letters.map((ch, i) => (
              <span key={i}>{ch}</span>
            ))}
          </span>
          <span className="block bg-gradient-to-r from-red via-[#e0314a] to-bordeaux bg-clip-text text-[clamp(2.6rem,11vw,6rem)] text-transparent hero-year-counter">
            {year}
          </span>
        </h1>

        <p className="mt-6 max-w-xl text-base leading-relaxed text-ink/65 sm:text-lg">
          {HERO.tagline}
        </p>

        {/* 4 infos */}
        <dl className="mt-10 grid w-full max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
          {HERO.infos.map((info) => (
            <div key={info.label} className="card px-4 py-4 text-left">
              <dt className="flex items-center gap-1.5 text-[0.65rem] font-bold uppercase tracking-[0.16em] text-ink/45">
                <Icon name={info.icon} size={14} className="text-red" />
                {info.label}
              </dt>
              <dd className="mt-1.5 text-sm font-bold leading-snug text-ink sm:text-base">
                {info.value}
              </dd>
            </div>
          ))}
        </dl>

        <div className="mt-10 flex flex-col items-center gap-3 sm:flex-row">
          <a
            href="#inscription"
            className="btn-primary inline-flex items-center gap-2 rounded-full px-8 py-4 text-base font-bold"
          >
            {HERO.ctaPrimary}
            <ArrowRight size={18} weight="bold" />
          </a>
          <a
            href="#inscription"
            className="btn-ghost inline-flex items-center gap-2 rounded-full px-8 py-4 text-base font-semibold"
          >
            {HERO.ctaSecondary}
          </a>
        </div>

        <Countdown />
      </div>
    </section>
  );
}
