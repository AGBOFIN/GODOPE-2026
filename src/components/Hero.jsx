import { HERO } from '../data/content.js';
import { Icon, ArrowRight } from './icons.jsx';
import Countdown from './Countdown.jsx';
import { useEffect, useState, useRef } from 'react';

export default function Hero() {
  const [year, setYear] = useState(0);
  const [loaderVisible, setLoaderVisible] = useState(true);
  const [lettersVisible, setLettersVisible] = useState(false);
  const [percent, setPercent] = useState(0);
  const [orbitLetters, setOrbitLetters] = useState([]);
  const targetYear = 2026;
  const animationRef = useRef(null);

  // Lettres GODOPÉ + accent (7 éléments)
  const letters = ['G', 'O', 'D', 'O', 'P', 'E', '´'];

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setYear(targetYear);
      setLoaderVisible(false);
      setLettersVisible(true);
      return;
    }

    // Initialise les positions orbitales
    const orbitSymbols = letters.map((char, idx) => ({
      char,
      angle: (idx / letters.length) * Math.PI * 2,
      x: 0,
      y: 0,
      rotation: 0,
      scale: 1,
    }));
    setOrbitLetters(orbitSymbols);

    // Animation du loader circulaire + pourcentage
    const duration = 1800;
    const startTime = performance.now();
    const isDesktop = window.innerWidth >= 640;
    const baseRadius = isDesktop ? 165 : 132;

    function animateOrbit(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easeProgress = 1 - Math.pow(1 - progress, 3);

      setPercent(Math.round(easeProgress * 100));

      const radius = baseRadius * (1 - easeProgress * 0.25);
      const speedBoost = progress * Math.PI * 4.5;
      const dynamicScale = 0.9 + Math.sin(progress * Math.PI) * 0.55;

      setOrbitLetters((prev) =>
        prev.map((node) => {
          const currentAngle = node.angle + speedBoost;
          const x = Math.cos(currentAngle) * radius;
          const y = Math.sin(currentAngle) * radius;
          return {
            ...node,
            x,
            y,
            rotation: currentAngle * 22,
            scale: dynamicScale,
          };
        })
      );

      if (progress < 1) {
        animationRef.current = requestAnimationFrame(animateOrbit);
      } else {
        // Fin du loader : transition vers le rassemblement
        setLoaderVisible(false);
        setTimeout(() => {
          setLettersVisible(true);
          // Lancer le compteur 2026
          animateYearCounter();
        }, 180);
      }
    }

    animationRef.current = requestAnimationFrame(animateOrbit);

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, []);

  function animateYearCounter() {
    const duration = 1450;
    const start = performance.now();
    function step(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      setYear(Math.floor(eased * targetYear));
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  return (
    <section id="top" className="relative flex min-h-svh flex-col overflow-hidden">
      {/* Loader circulaire avec lettres orbitales */}
      {loaderVisible && (
        <div className="hero-loader">
          <div className="relative flex items-center justify-center">
            <div className="loader-ring" aria-hidden="true" />
            <div className="loader-g-logo">G</div>
            {/* Lettres orbitales */}
            <div className="absolute inset-0 flex items-center justify-center" aria-hidden="true">
              {orbitLetters.map((node, i) => (
                <span
                  key={i}
                  className="absolute font-display font-extrabold text-4xl sm:text-6xl text-burgundy select-none drop-shadow-sm"
                  style={{
                    transform: `translate(${node.x}px, ${node.y}px) rotate(${node.rotation}deg) scale(${node.scale})`,
                  }}
                >
                  {node.char === '´' ? (
                    <span className="text-crimson text-5xl sm:text-7xl">´</span>
                  ) : (
                    node.char
                  )}
                </span>
              ))}
            </div>
          </div>
          <p className="loader-percent">{percent}%</p>
          <p className="loader-status">Assemblage de GODOPÉ 2026...</p>
        </div>
      )}

      {/* Image de fond hero */}
      <img
        src={HERO.image}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 h-full w-full object-cover"
        fetchPriority="high"
      />
      {/* Voile clair pour lisibilité */}
      <div
        className="absolute inset-0 bg-gradient-to-b from-cream/95 via-cream/80 to-cream"
        aria-hidden="true"
      />
      {/* Lueurs radiales */}
      <div className="hero-glow absolute inset-0" aria-hidden="true" />
      <div className="hero-grain absolute inset-0" aria-hidden="true" />

      <div className="relative mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center px-5 pb-16 pt-28 text-center sm:px-8">
        <p className="reveal-up is-visible inline-flex items-center gap-2.5 rounded-full border border-crimson/15 bg-[#FCECEF] px-4 py-1.5 text-[11px] sm:text-xs font-bold tracking-[0.14em] uppercase text-crimson">
          <span className="h-1.5 w-1.5 rounded-full bg-crimson animate-pulse" aria-hidden="true" />
          {HERO.badge}
          <span className="opacity-50" aria-hidden="true">•</span>
          <span>Réveillon</span>
        </p>

        <h1 className="mt-6 font-extrabold leading-[0.95] tracking-tight">
          <span
            className={`block text-[clamp(3.2rem,14vw,7.5rem)] text-burgundy hero-letters ${
              lettersVisible ? 'visible' : ''
            }`}
          >
            {letters.map((ch, i) => {
              if (i === 6) {
                return (
                  <span key={i} className="e-accent-container">
                    <span className="fly-piece">E</span>
                    <span className="e-accent fly-piece">´</span>
                  </span>
                );
              }
              return <span key={i}>{ch}</span>;
            })}
          </span>
          <span className="block font-display font-extrabold text-[clamp(2.6rem,11vw,6rem)] text-crimson leading-none tracking-tight mt-1 sm:mt-2 tabular-nums hero-year-counter">
            {String(year).padStart(4, '0')}
          </span>
        </h1>

        <p className="reveal-up delay-150 mt-6 max-w-lg text-burgundy/75 text-base sm:text-lg leading-relaxed">
          {HERO.tagline}
        </p>

        {/* 4 infos */}
        <dl className="reveal-up delay-300 mt-10 grid w-full max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4 text-left">
          {HERO.infos.map((info) => (
            <div key={info.label} className="card card-hover bg-white/90 p-4 sm:p-5">
              <dt className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-burgundy/50 uppercase">
                <Icon name={info.icon} size={14} className="text-crimson" />
                {info.label}
              </dt>
              <dd className="mt-2 text-sm font-bold leading-snug text-burgundy sm:text-base">
                {info.value}
              </dd>
            </div>
          ))}
        </dl>

        <div className="reveal-up delay-500 mt-10 flex flex-col items-center gap-3.5 sm:flex-row">
          <a
            href="#inscription"
            className="btn-primary inline-flex items-center gap-2.5 rounded-full px-7 py-3.5 text-sm sm:text-base font-bold"
          >
            {HERO.ctaPrimary}
            <ArrowRight size={18} weight="bold" />
          </a>
          <a
            href="#inscription"
            className="btn-ghost inline-flex items-center gap-2.5 rounded-full px-7 py-3.5 text-sm sm:text-base font-semibold"
          >
            {HERO.ctaSecondary}
          </a>
        </div>

        <Countdown />
      </div>
    </section>
  );
}
