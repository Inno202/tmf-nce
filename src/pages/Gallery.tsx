import { useMemo, useState } from 'react';
import { PageHero } from '../components/PageHero';
import { useLive } from '../lib/data';
import { qPhotos } from '../lib/queries';
import type { Photo } from '../lib/types';
import { img, resolveImg } from '../content/photos';
import { withStarterPhotos } from '../content/useStarter';
import { lightbox } from '../services/lightbox';
import { useTitle } from '../lib/useTitle';

/** Photos grouped by season, newest first. */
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
          <div className="even-row sm-natural mb-10" style={{ '--even-min': '7rem' } as React.CSSProperties} role="group" aria-label="Season">
            {(['all', ...seasons] as const).map(s => (
              <button key={s} type="button" onClick={() => setSeason(s)} aria-pressed={season === s} className={`btn btn-sm num ${season === s ? 'btn-dark' : 'btn-outline'}`}>{s === 'all' ? 'All seasons' : s || 'Earlier'}</button>
            ))}
          </div>
        )}
        {photos.loading && <div className="grid grid-cols-2 md:grid-cols-3 gap-4">{[0, 1, 2, 3, 4, 5].map(i => <div key={i} className="skeleton aspect-[4/3]" />)}</div>}
        <div className="space-y-12">
          {shown.map(s => {
            const list = photos.data.filter(p => (p.season || 0) === s);
            return (
              <section key={s} aria-labelledby={`season-${s}`}>
                <h2 id={`season-${s}`} className="eyebrow num mb-6">{s ? `${s} season` : 'Earlier seasons'}</h2>
                <ul className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
                  {list.map((p, i) => (
                    <li key={p.id}>
                      <button type="button" className="group frame block w-full aspect-[4/3]" onClick={() => open(list, i)} aria-label={`Open photo: ${p.caption || 'Eisteddfod photo'}`}>
                        <img {...img(p.url, '(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 50vw')} alt={p.caption} loading="lazy" decoding="async" className="w-full h-full object-cover zoom-photo" />
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      </section>
    </>
  );
}
