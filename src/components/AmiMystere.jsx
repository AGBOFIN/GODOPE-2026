import { AMI } from '../data/content.js';
import { Icon } from './icons.jsx';
import Reveal from './Reveal.jsx';

function GiftVisual() {
  return (
    <svg viewBox="0 0 200 200" className="mx-auto h-40 w-40 sm:h-48 sm:w-48" role="img" aria-label="Cadeau enveloppé">
      <defs>
        <radialGradient id="giftGlow" cx="50%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#C8102E" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#C8102E" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="100" cy="105" r="85" fill="url(#giftGlow)" />
      <rect x="45" y="95" width="110" height="80" rx="8" fill="#8F0F22" stroke="#C8102E" strokeWidth="2" />
      <rect x="45" y="120" width="110" height="14" fill="#C8102E" opacity="0.85" />
      <rect x="93" y="95" width="14" height="80" fill="#C8102E" />
      <path d="M100 95 C 100 70, 78 72, 78 88 C 78 100, 92 100, 100 95 Z" fill="#C8102E" />
      <path d="M100 95 C 100 70, 122 72, 122 88 C 122 100, 108 100, 100 95 Z" fill="#a5122b" />
      <circle cx="100" cy="150" r="10" fill="#F5F1EC" opacity="0.9" />
      <text x="100" y="155" textAnchor="middle" fontSize="12" fontWeight="800" fill="#8F0F22" fontFamily="sans-serif">?</text>
    </svg>
  );
}

export default function AmiMystere() {
  return (
    <section id="ami-mystere" className="relative scroll-mt-24 px-5 py-24 sm:px-8">
      {/* Image de fond */}
      <img
        src={AMI.image}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 h-full w-full object-cover"
        loading="lazy"
      />
      {/* Voile clair pour lisibilité */}
      <div
        className="absolute inset-0 bg-gradient-to-b from-cream/70 via-cream/60 to-cream/80"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-6xl">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-xl">
              <p className="text-xs font-bold uppercase tracking-[0.24em] text-crimson">Le jeu de la soirée</p>
              <h2 className="mt-3 text-4xl font-extrabold tracking-tight sm:text-5xl">{AMI.title}</h2>
              <p className="mt-4 text-burgundy/60">{AMI.intro}</p>
            </div>
            <GiftVisual />
          </div>
        </Reveal>

        <div className="mt-12 grid gap-5 lg:grid-cols-2">
          <Reveal>
            <article className="card h-full p-7">
              <h3 className="flex items-center gap-3 text-xl font-bold text-burgundy">
                <Icon name="gift" size={22} className="text-crimson" weight="duotone" />
                {AMI.principleTitle}
              </h3>
              <ul className="mt-4 space-y-3">
                {AMI.principle.map((p) => (
                  <li key={p} className="flex gap-3 text-sm leading-relaxed text-burgundy/65">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-crimson" aria-hidden="true" />
                    {p}
                  </li>
                ))}
              </ul>
            </article>
          </Reveal>

          <Reveal delay={120}>
            <article className="card h-full p-7">
              <h3 className="text-xl font-bold text-burgundy">{AMI.rulesTitle}</h3>
              <ul className="mt-4 space-y-3">
                {AMI.rules.map((r) => (
                  <li key={r} className="flex gap-3 text-sm leading-relaxed text-burgundy/65">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-burgundy/30" aria-hidden="true" />
                    {r}
                  </li>
                ))}
              </ul>
            </article>
          </Reveal>
        </div>

        {/* Calendrier */}
        <Reveal className="mt-12">
          <h3 className="text-2xl font-bold text-burgundy">{AMI.calendarTitle}</h3>
          <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {AMI.calendar.map((c) => (
              <li
                key={c.date}
                className={`card p-5 ${c.highlight ? 'border-crimson/60 bg-gradient-to-b from-red/15 to-transparent' : ''}`}
              >
                <p className={`text-sm font-extrabold ${c.highlight ? 'text-crimson' : 'text-burgundy/80'}`}>{c.date}</p>
                <p className="mt-1.5 text-sm leading-snug text-burgundy/60">{c.label}</p>
              </li>
            ))}
          </ol>
        </Reveal>
      </div>
    </section>
  );
}
