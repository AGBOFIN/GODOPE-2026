import { STANDS } from '../data/content.js';
import { Icon } from './icons.jsx';
import Reveal from './Reveal.jsx';

export default function Stands() {
  return (
    <section id="stands" className="relative scroll-mt-24 border-y border-burgundy/10 bg-cream-100/70 px-5 py-24 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <Reveal className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-crimson">Au programme</p>
          <h2 className="mt-3 text-4xl font-extrabold tracking-tight sm:text-5xl">Stands & jeux</h2>
          <p className="mt-4 text-burgundy/60">
            Six espaces pour danser, manger, jouer et remporter des cadeaux.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {STANDS.map((s, i) => (
            <Reveal key={s.title} delay={(i % 3) * 90} className="h-full">
              <article className="card card-hover relative h-full min-h-56 overflow-hidden">
                {/* Image de référence floutée en arrière-plan */}
                <img
                  src={s.image}
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div
                  className="absolute inset-0 bg-cream-50/20 backdrop-blur-[1px]"
                  aria-hidden="true"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-cream-100/60 via-cream/5 to-transparent"
                  aria-hidden="true"
                />
                <div className="relative flex h-full flex-col p-7">
                  <div className="grid h-14 w-14 place-items-center rounded-2xl border border-crimson/30 bg-white/80 text-crimson shadow-sm backdrop-blur">
                    <Icon name={s.icon} size={26} weight="duotone" />
                  </div>
                  <div className="mt-auto pt-6">
                    <h3 className="text-xl font-bold text-burgundy drop-shadow-sm">{s.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-burgundy/75">{s.desc}</p>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
