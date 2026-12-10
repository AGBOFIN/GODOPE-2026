import { EVENT, FOOTER } from '../data/content.js';

export default function Footer() {
  return (
    <footer className="relative overflow-hidden bg-gradient-to-b from-red to-bordeaux">
      <div
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{
          background:
            'radial-gradient(ellipse 70% 60% at 50% 120%, rgba(11,10,16,0.55), transparent 70%)',
        }}
        aria-hidden="true"
      />
      <div className="relative mx-auto max-w-6xl px-5 py-16 text-center sm:px-8">
        <p className="text-xs font-bold uppercase tracking-[0.3em] text-cream/80">{FOOTER.line1}</p>
        <p className="mt-2 text-5xl font-extrabold tracking-tight text-cream sm:text-6xl">{FOOTER.line2}</p>

        <div className="mx-auto mt-8 flex max-w-md flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm font-medium text-cream/85">
          <span>{FOOTER.date}</span>
          <span aria-hidden="true">·</span>
          <span>{FOOTER.time}</span>
          <span aria-hidden="true">·</span>
          <span>{FOOTER.venue}</span>
        </div>

        <p className="mt-6 inline-block rounded-full border border-cream/30 bg-cream/10 px-5 py-2 text-sm font-bold text-cream">
          {FOOTER.entry}
        </p>

        <p className="mt-10 text-xs text-cream/60">
          © 2026 {EVENT.name} — {EVENT.tagline}. Fait avec passion à Lomé.
        </p>
      </div>
    </footer>
  );
}
