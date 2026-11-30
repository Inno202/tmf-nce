import { useEffect, useState } from 'react';
import { formatSA } from '../lib/season';

/** Days, hours, minutes and seconds to a moment, ticking every second. */
export function Countdown({ to, title, place }: { to: number; title: string; place?: string }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const t = window.setInterval(() => setNow(Date.now()), 1000); return () => window.clearInterval(t); }, []);
  const left = Math.max(0, to - now);
  if (left === 0) return null;
  const parts: [number, string][] = [
    [Math.floor(left / 86400000), 'days'],
    [Math.floor(left / 3600000) % 24, 'hours'],
    [Math.floor(left / 60000) % 60, 'minutes'],
    [Math.floor(left / 1000) % 60, 'seconds'],
  ];
  return (
    <section className="rounded-3xl bg-ink text-white p-6 sm:p-8 grid gap-6 md:grid-cols-12 md:items-center" aria-label={`${title}: countdown`}>
      <div className="md:col-span-5">
        <p className="eyebrow eyebrow-light mb-3">Countdown</p>
        <h2 className="h3-lg">{title}</h2>
        <p className="mt-2 text-white/75 num">{formatSA(to)}{place ? ` · ${place}` : ''}</p>
      </div>
      <ol className="md:col-span-7 grid grid-cols-4 gap-2 sm:gap-3" aria-live="off">
        {parts.map(([n, label]) => (
          <li key={label} className="rounded-2xl bg-white/10 px-2 py-4 text-center">
            <span className="block font-display font-bold num text-3xl sm:text-5xl leading-none">{String(n).padStart(2, '0')}</span>
            <span className="block mt-2 text-xs sm:text-sm text-white/70">{label}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
