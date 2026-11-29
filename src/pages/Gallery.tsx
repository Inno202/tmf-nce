import { useMemo, useState } from 'react';
import { Images } from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { useLive } from '../lib/data';
import { qPhotos } from '../lib/queries';
import type { Photo } from '../lib/types';
import { lightbox } from '../services/lightbox';
import { useTitle } from '../lib/useTitle';

export default function Gallery() {
  useTitle('Gallery');
  const photos = useLive<Photo>(qPhotos(), []);
  const albums = useMemo(() => [...new Set(photos.data.map(p => p.album).filter(Boolean))], [photos.data]);
  const [album, setAlbum] = useState('all');
  const shown = photos.data.filter(p => album === 'all' || p.album === album);

  return (
    <>
      <PageHero title="Media gallery" image={photos.data[0]?.url} />
      <section className="section container-page">
        {albums.length > 1 && (
          <div className="flex flex-wrap gap-2 mb-10" role="group" aria-label="Album">
            {['all', ...albums].map(a => (
              <button key={a} type="button" onClick={() => setAlbum(a)} aria-pressed={album === a} className={`btn btn-sm ${album === a ? 'btn-dark' : 'btn-outline'}`}>{a === 'all' ? 'All photos' : a}</button>
            ))}
          </div>
        )}
        {photos.loading && <div className="grid grid-cols-2 md:grid-cols-3 gap-4">{[0, 1, 2, 3, 4, 5].map(i => <div key={i} className="skeleton aspect-[4/3]" />)}</div>}
        {!photos.loading && shown.length === 0 && (
          <div className="panel text-center py-14">
            <Images size={32} className="mx-auto text-ink-soft" aria-hidden="true" />
            <p className="h3 mt-4">Photos are on their way</p>
            <p className="text-ink-soft mt-2">Photos from the eliminations and finals will appear here.</p>
          </div>
        )}
        <ul className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
          {shown.map((p, i) => (
            <li key={p.id}>
              <button type="button" className="group frame block w-full aspect-[4/3]" onClick={() => lightbox.open(shown.map(x => ({ src: x.url, alt: x.caption })), i)} aria-label={`Open photo: ${p.caption || 'Eisteddfod photo'}`}>
                <img src={p.url} alt={p.caption} loading="lazy" decoding="async" className="w-full h-full object-cover zoom-photo" />
              </button>
              {p.caption && <p className="text-sm text-ink-soft mt-2 line-clamp-2">{p.caption}</p>}
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
