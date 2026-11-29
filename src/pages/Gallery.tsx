import { useMemo, useState } from 'react';
import { PageHero } from '../components/PageHero';
import { useLive } from '../lib/data';
import { qPhotos } from '../lib/queries';
import type { Photo } from '../lib/types';
import { img, resolveImg } from '../content/photos';
import { withStarterPhotos } from '../content/useStarter';
import { lightbox } from '../services/lightbox';
import { useTitle } from '../lib/useTitle';

/** Photos grouped by season (newest first), then by event within a season. */
export default function Gallery() {
  useTitle('Gallery');
  const photos = withStarterPhotos(useLive<Photo>(qPhotos(), []));
  const seasons = useMemo(() => [...new Set(photos.data.map(p => p.season || 0))].sort((a, b) => b - a), [photos.data]);
  const [season, setSeason] = useState<number | 'all'>('all');
  const shown = seasons.filter(s => season === 'all' || s === season);
  const open = (list: Photo[], i: number) => lightbox.open(list.map(x => ({ src: resolveImg(x.url), alt: x.caption })), i);

  return (
    <>
      <PageHero title="Media gallery" image="photos/stage-eswatini.webp" />
      <section className="section container-page">
        {seasons.length > 1 && (
          <div className="flex flex-wrap gap-2 mb-10" role="group" aria-label="Season">
            {(['all', ...seasons] as const).map(s => (
              <button key={s} type="button" onClick={() => setSeason(s)} aria-pressed={season === s} className={`btn btn-sm num ${season === s ? 'btn-dark' : 'btn-outline'}`}>{s === 'all' ? 'All seasons' : s || 'Earlier'}</button>
            ))}
          </div>
        )}
        {photos.loading && <div className="grid grid-cols-2 md:grid-cols-3 gap-4">{[0, 1, 2, 3, 4, 5].map(i => <div key={i} className="skeleton aspect-[4/3]" />)}</div>}
        <div className="space-y-14">
          {shown.map(s => {
            const inSeason = photos.data.filter(p => (p.season || 0) === s);
            const events = [...new Set(inSeason.map(p => p.album || ''))];
            return (
              <section key={s} aria-labelledby={`season-${s}`}>
                <h2 id={`season-${s}`} className="h2 num">{s ? `${s} season` : 'Earlier seasons'}</h2>
                {events.map(ev => {
                  const list = inSeason.filter(p => (p.album || '') === ev);
                  return (
                    <div key={ev} className="mt-6">
                      {ev && events.length > 0 && <h3 className="h3 mb-4 text-ink-soft !text-lg">{ev}</h3>}
                      <ul className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
                        {list.map((p, i) => (
                          <li key={p.id}>
                            <button type="button" className="group frame block w-full aspect-[4/3]" onClick={() => open(list, i)} aria-label={`Open photo: ${p.caption || 'Eisteddfod photo'}`}>
                              <img {...img(p.url, '(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 50vw')} alt={p.caption} loading="lazy" decoding="async" className="w-full h-full object-cover zoom-photo" />
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </section>
            );
          })}
        </div>
      </section>
    </>
  );
}
