import '@fontsource/great-vibes/latin-400.css';
import { useEffect, useState } from 'react';
import { finalsDay, finalsStartMs, formatSA, seasonOf } from '../lib/season';
import { useContent } from '../content/store';

/** Countdown to the National Finals, or the Game Day banner on each finals day. Nothing otherwise. */
export function FinalsBanner({ className = '' }: { className?: string }) {
  const reg = useContent('registration');
  const start = finalsStartMs(reg);
  const day = finalsDay(reg);
  if (day) return <div className={className}><GameDay season={seasonOf(reg)} day={day.day} of={day.of} /></div>;
  if (start === null || start <= Date.now()) return null;
  return <div className={className}><Countdown to={start} season={seasonOf(reg)} /></div>;
}

/** Days, hours, minutes and seconds to the finals, ticking every second.
 *  Same card, heading and message styles as the Game Day banner; only the script lettering differs. */
export function Countdown({ to, season }: { to: number; season: number }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const t = window.setInterval(() => setNow(Date.now()), 1000); return () => window.clearInterval(t); }, []);
  const left = Math.max(0, to - now);
  if (left === 0) return null;
  const parts: [number, string][] = [
    [Math.floor(left / 86400000), 'days'],
    [Math.floor(left / 3600000) % 24, 'hours'],
    [Math.floor(left / 60000) % 60, 'min'],
    [Math.floor(left / 1000) % 60, 'sec'],
  ];
  return (
    <FinalsCard label={`Countdown to the ${season} National Finals`}>
      <p className="eyebrow eyebrow-light mb-5 whitespace-nowrap" style={EYEBROW}>The TMF-NCE {season} National Finals</p>
      <ol className="mx-auto grid max-w-xl grid-cols-4 gap-2 sm:gap-3" aria-live="off">
        {parts.map(([n, label]) => (
          <li key={label} className="rounded-2xl bg-white/10 px-1 py-3 sm:py-4">
            <span className="block font-display font-bold num text-[clamp(1.75rem,8vw,3rem)] leading-none">{String(n).padStart(2, '0')}</span>
            <span className="block mt-2 text-xs sm:text-sm font-medium uppercase tracking-[0.2em] text-white/60">{label}</span>
          </li>
        ))}
      </ol>
      <p className={`statement mt-5 text-white/90 whitespace-nowrap ${MESSAGE}`}>The finals start on {formatSA(to)}.</p>
    </FinalsCard>
  );
}

const EYEBROW = { fontSize: 'clamp(0.625rem, 2.9vw, 0.75rem)', letterSpacing: 'clamp(0.1em, 0.6vw, 0.2em)' };
const MESSAGE = 'text-[clamp(0.75rem,3.2vw,1.0625rem)]';

function FinalsCard({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <section className="relative overflow-hidden rounded-3xl bg-ink text-white px-4 py-7 sm:p-10 text-center" aria-label={label}>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgb(225_17_29/0.45),transparent_65%)]" aria-hidden="true" />
      <div className="relative">{children}</div>
    </section>
  );
}

/** Shown on each day of the finals instead of the countdown. */
export function GameDay({ season, day, of }: { season: number; day: number; of: number }) {
  return (
    <FinalsCard label="Game day">
      <p className="eyebrow eyebrow-light mb-4 whitespace-nowrap" style={EYEBROW}>The TMF-NCE {season} National Finals</p>
      <h2 className="game-day text-[4.5rem] sm:text-[7rem] leading-[1.05]">Game Day</h2>
      {of > 1 && <p className="mt-2 text-xs sm:text-sm font-medium uppercase tracking-[0.2em] text-white/60 num">Day {day} of {of}</p>}
      <p className={`statement mt-5 text-white/90 whitespace-nowrap ${MESSAGE}`}>Good luck to every choir taking the stage.</p>
    </FinalsCard>
  );
}
