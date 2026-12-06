import { useState } from 'react';
import { ArrowUpRight, CalendarDays, Clock, MapPin } from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { formatDate, useLive } from '../lib/data';
import { qPublishedEvents } from '../lib/queries';
import type { EventItem } from '../lib/types';
import { withStarterEvents } from '../content/useStarter';
import { resolveImg } from '../content/photos';
import { lightbox } from '../services/lightbox';
import { RichText, safeUrl } from '../lib/text';
import { useTitle } from '../lib/useTitle';
import { FinalsBanner } from '../components/Countdown';

/** Today's date in South Africa (YYYY-MM-DD). */
export const todaySA = () => new Date(Date.now() + 2 * 3600e3).toISOString().slice(0, 10);

export default function Events() {
  useTitle('Events');
  const events = withStarterEvents(useLive<EventItem>(qPublishedEvents(), []));
  const today = todaySA();
  const upcoming = events.data.filter(e => e.date >= today).sort((a, b) => a.date.localeCompare(b.date));
  const past = events.data.filter(e => e.date < today).sort((a, b) => b.date.localeCompare(a.date));
  return (
    <>
      <PageHero title="Events" image="photos/orchestra-choir.webp" />
      <section className="section container-page">
        <FinalsBanner className="mb-12" />
        {events.loading && <div className="skeleton h-72" />}
        {!events.loading && (
          <>
            <h2 className="h2">Upcoming</h2>
            {upcoming.length === 0
              ? <div className="panel mt-6 text-center py-12"><p className="h3">New dates will be announced soon</p><p className="text-ink-soft mt-2">Follow our news for the next eliminations and the National Finals.</p></div>
              : <div className="mt-6 grid gap-6">{upcoming.map(e => <EventCard key={e.id} event={e} />)}</div>}
            {past.length > 0 && (
              <>
                <h2 className="h2 mt-16">Past events</h2>
                <ul className="mt-6 grid gap-3 md:grid-cols-2">
                  {past.map(e => (
                    <li key={e.id} className="panel !p-4 flex gap-4 items-center">
                      <Poster event={e} className="w-20 aspect-[3/4] shrink-0 !rounded-xl" />
                      <div className="min-w-0">
                        <p className="num text-sm text-ink-soft">{formatDate(e.date)}</p>
                        <p className="font-medium text-lg leading-snug break-words">{e.title}</p>
                        {e.venue && <p className="text-sm text-ink-soft break-words">{e.venue}</p>}
                      </div>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </>
        )}
      </section>
    </>
  );
}

/**
 * A poster, always shown whole (posters carry dates and text, so they are never cropped).
 * "natural": as tall as the poster's own shape. "thumb": fits inside a small fixed box.
 */
function Poster({ event, className = '', fit = 'thumb', onShape }: { event: EventItem; className?: string; fit?: 'natural' | 'thumb'; onShape?: (landscape: boolean) => void }) {
  if (!event.image) return fit === 'thumb' ? <div className={`frame ${className}`} aria-hidden="true" /> : null;
  const src = resolveImg(event.image);
  return (
    <button type="button" className={`frame group block ${fit === 'thumb' ? 'bg-sand' : ''} ${className}`} onClick={() => lightbox.open([{ src, alt: `${event.title} poster` }])} aria-label={`Open the poster for ${event.title}`}>
      <img
        src={src} alt="" loading="lazy" decoding="async"
        onLoad={e => onShape?.(e.currentTarget.naturalWidth > e.currentTarget.naturalHeight * 1.05)}
        className={fit === 'thumb' ? 'w-full h-full object-contain' : 'block w-full h-auto max-h-[80svh] object-contain zoom-photo'}
      />
    </button>
  );
}

function EventCard({ event: e }: { event: EventItem }) {
  const tickets = safeUrl(e.ticketUrl);
  // Landscape posters get a wider column so their text stays readable.
  const [landscape, setLandscape] = useState(false);
  const wide = landscape ? 'md:col-span-7 lg:col-span-6' : 'md:col-span-4 lg:col-span-3';
  const rest = !e.image ? 'md:col-span-12' : landscape ? 'md:col-span-5 lg:col-span-6' : 'md:col-span-8 lg:col-span-9';
  return (
    <article className="panel grid gap-6 md:grid-cols-12 md:items-start">
      {e.image && <Poster event={e} fit="natural" className={`${wide} h-fit`} onShape={setLandscape} />}
      <div className={`${rest} min-w-0`}>
        {e.region && <p className="eyebrow mb-3">{e.region}</p>}
        <h3 className="h3-lg break-words">{e.title}</h3>
        <ul className="mt-4 grid gap-2 text-ink">
          <li className="flex gap-3 items-start"><CalendarDays size={20} className="mt-0.5 shrink-0 text-red-deep" aria-hidden="true" /><span className="num">{formatDate(e.date)}</span></li>
          {e.time && <li className="flex gap-3 items-start"><Clock size={20} className="mt-0.5 shrink-0 text-red-deep" aria-hidden="true" /><span className="num">{e.time}</span></li>}
          {e.venue && <li className="flex gap-3 items-start"><MapPin size={20} className="mt-0.5 shrink-0 text-red-deep" aria-hidden="true" /><span className="break-words">{e.venue}</span></li>}
        </ul>
        {e.details && <RichText text={e.details} className="prose-tmf mt-5 text-ink-soft" />}
        {tickets && (
          <a href={tickets} target="_blank" rel="noopener noreferrer" className="btn btn-primary mt-6">Buy tickets <ArrowUpRight size={18} aria-hidden="true" /></a>
        )}
      </div>
    </article>
  );
}
