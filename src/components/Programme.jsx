import { PROGRAMME } from '../data/content.js';
import Reveal from './Reveal.jsx';

export default function Programme() {
  return (
    <section id="programme" className="relative mx-auto max-w-4xl scroll-mt-24 px-5 py-24 sm:px-8">
      <Reveal>
        <p className="text-xs font-bold uppercase tracking-[0.24em] text-crimson">Le fil de la nuit</p>
        <h2 className="mt-3 text-4xl font-extrabold tracking-tight sm:text-5xl">Programme</h2>
      </Reveal>

      <ol className="relative mt-14 space-y-5">
        <span className="timeline-line absolute bottom-6 left-[7px] top-6 w-px sm:left-[11px]" aria-hidden="true" />
        {PROGRAMME.map((item, i) => (
          <Reveal as="li" key={item.title} delay={i * 90} className="relative pl-10 sm:pl-14">
            <span
              className={`absolute left-0 top-6 h-4 w-4 rounded-full border-2 sm:top-7 ${
                item.highlight
                  ? 'border-crimson bg-crimson shadow-[0_0_18px_rgba(200,16,46,0.9)]'
                  : item.confirmed
                    ? 'border-crimson/70 bg-cream-50'
                    : 'border-ink/25 bg-cream-50'
              }`}
              aria-hidden="true"
            />
            <article
              className={`card px-6 py-5 ${item.highlight ? 'border-crimson/50 bg-gradient-to-br from-red/15 to-transparent' : ''}`}
            >
              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <span
                  className={`font-extrabold tabular-nums ${
                    item.highlight ? 'text-2xl text-crimson' : 'text-xl text-burgundy/85'
                  }`}
                >
                  {item.time}
                </span>
                <h3 className="text-lg font-bold text-burgundy">{item.title}</h3>
                {!item.confirmed && (
                  <span className="rounded-full border border-ink/15 px-2.5 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wider text-burgundy/45">
                    À confirmer
                  </span>
                )}
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-burgundy/60">{item.desc}</p>
            </article>
          </Reveal>
        ))}
      </ol>
    </section>
  );
}
