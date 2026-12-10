import { useEffect, useState } from 'react';
import { EVENT, COUNTDOWN_LABELS, COUNTDOWN_DONE } from '../data/content.js';

function parts(target) {
  const diff = Math.max(0, target - Date.now());
  return {
    days: Math.floor(diff / 86400000),
    hours: Math.floor((diff / 3600000) % 24),
    minutes: Math.floor((diff / 60000) % 60),
    seconds: Math.floor((diff / 1000) % 60),
    done: diff === 0,
  };
}

export default function Countdown() {
  const target = new Date(EVENT.dateISO).getTime();
  const [t, setT] = useState(() => parts(target));

  useEffect(() => {
    const id = setInterval(() => setT(parts(target)), 1000);
    return () => clearInterval(id);
  }, [target]);

  if (t.done) {
    return (
      <p className="mt-8 inline-flex items-center gap-2 rounded-full border border-red/50 bg-red/15 px-5 py-2.5 font-bold text-cream">
        <span className="relative flex h-2.5 w-2.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red opacity-75" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-red" />
        </span>
        {COUNTDOWN_DONE}
      </p>
    );
  }

  const cells = [
    { v: t.days, l: COUNTDOWN_LABELS.days },
    { v: t.hours, l: COUNTDOWN_LABELS.hours },
    { v: t.minutes, l: COUNTDOWN_LABELS.minutes },
    { v: t.seconds, l: COUNTDOWN_LABELS.seconds },
  ];

  return (
    <div className="mt-10" role="timer" aria-label="Compte à rebours avant la soirée">
      <div className="flex items-start justify-center gap-2 sm:gap-4">
        {cells.map((c, i) => (
          <div key={c.l} className="flex items-start gap-2 sm:gap-4">
            <div className="text-center">
              <div className="card count-cell flex h-16 w-16 items-center justify-center text-3xl font-extrabold sm:h-20 sm:w-20 sm:text-4xl">
                {String(c.v).padStart(2, '0')}
              </div>
              <p className="mt-1.5 text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-cream/50 sm:text-xs">
                {c.l}
              </p>
            </div>
            {i < cells.length - 1 && (
              <span className="mt-5 text-2xl font-extrabold text-red/70 sm:mt-7 sm:text-3xl" aria-hidden="true">
                :
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
