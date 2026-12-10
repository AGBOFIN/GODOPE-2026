import { STANDS } from '../data/content.js';
import { Icon } from './icons.jsx';
import Reveal from './Reveal.jsx';

export default function Stands() {
  return (
    <section id="stands" className="relative scroll-mt-24 border-y border-line bg-night-2/60 px-5 py-24 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <Reveal className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-red">Au programme</p>
          <h2 className="mt-3 text-4xl font-extrabold tracking-tight sm:text-5xl">Stands & jeux</h2>
          <p className="mt-4 text-cream/60">
            Six espaces pour danser, manger, jouer et remporter des cadeaux.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {STANDS.map((s, i) => (
            <Reveal key={s.title} delay={(i % 3) * 90}>
              <article className="card card-hover h-full p-7">
                <div className="grid h-14 w-14 place-items-center rounded-2xl border border-red/30 bg-red/10 text-red">
                  <Icon name={s.icon} size={26} weight="duotone" />
                </div>
                <h3 className="mt-5 text-xl font-bold text-cream">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-cream/60">{s.desc}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
