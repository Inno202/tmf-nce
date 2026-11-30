import { useMemo, useRef, useState } from 'react';
import { addDoc, collection, deleteDoc, doc, updateDoc, writeBatch } from 'firebase/firestore';
import { ArrowLeft, ArrowRight, Trash2 } from 'lucide-react';
import { db } from '../lib/firebase';
import { removeFile, seasonOptions, useLive } from '../lib/data';
import { qPhotos } from '../lib/queries';
import type { Photo } from '../lib/types';
import { useContent, str } from '../content/store';
import { resolveImg } from '../content/photos';
import { STARTER_PHOTOS } from '../content/starter';
import { toast } from '../services/toast';
import { confirmAction } from '../services/confirm';
import { ImageButton } from './Uploads';
import { AdminTitle } from './AdminApp';

export default function GalleryAdmin() {
  const live = useLive<Photo>(qPhotos(), []);
  const reg = useContent('registration');
  const current = Number(str(reg, 'season')) || new Date().getFullYear();
  const seasons = seasonOptions(current);
  const [season, setSeason] = useState(current);
  const [album, setAlbum] = useState('');
  const [importing, setImporting] = useState<string | null>(null);
  const nextOrder = useRef(0);
  nextOrder.current = Math.max(nextOrder.current, live.data.length ? Math.max(...live.data.map(p => p.order)) + 1 : 0);
  const albums = [...new Set(live.data.map(p => p.album).filter(Boolean))];
  // Shown newest season first; within a season in the chosen order.
  const photos = useMemo(() => [...live.data].sort((a, b) => (b.season || 0) - (a.season || 0) || a.order - b.order), [live.data]);
  const groups = [...new Set(photos.map(p => p.season || 0))];

  const added = async (url: string, path: string) => {
    await addDoc(collection(db, 'gallery'), { url, path, caption: '', album: album.trim().slice(0, 60), season, order: nextOrder.current++ });
  };
  const update = (p: Photo, patch: Partial<Photo>) => updateDoc(doc(db, 'gallery', p.id), patch).then(() => toast.success('Saved.'), () => toast.error('Could not save. Try again.'));
  const move = async (list: Photo[], i: number, step: number) => {
    const a = list[i], b = list[i + step];
    if (!a || !b) return;
    const batch = writeBatch(db);
    batch.update(doc(db, 'gallery', a.id), { order: b.order });
    batch.update(doc(db, 'gallery', b.id), { order: a.order });
    await batch.commit().catch(() => toast.error('Could not reorder. Try again.'));
  };
  const remove = async (p: Photo) => {
    if (!(await confirmAction({ title: 'Delete this photo?', message: 'It is removed from the gallery and the home page.', confirmLabel: 'Delete', tone: 'danger' }))) return;
    try { await deleteDoc(doc(db, 'gallery', p.id)); await removeFile(p.path); toast.success('Photo deleted.'); } catch { toast.error('Could not delete. Try again.'); }
  };
  const importStarter = async () => {
    for (let i = 0; i < STARTER_PHOTOS.length; i++) {
      const s = STARTER_PHOTOS[i];
      setImporting(`${i + 1} of ${STARTER_PHOTOS.length}`);
      try {
        // The photos ship with the website, so they are linked, not uploaded again.
        await addDoc(collection(db, 'gallery'), { url: s.url, path: '', caption: s.caption, album: s.album, season: s.season, order: nextOrder.current++ });
      } catch (err) { toast.error(`${s.caption}: ${(err as { code?: string }).code === 'permission-denied' ? 'The database refused it. Publish the latest database rules.' : 'Could not add it. Try again.'}`); setImporting(null); return; }
    }
    setImporting(null);
    toast.success('The starter photos are in the gallery. Edit their captions and seasons below.');
  };

  return (
    <>
      <AdminTitle title="Gallery" />
      <div className="panel !p-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-[10rem_1fr_auto] lg:items-end mb-3">
        <label><span className="label">Season</span>
          <select className="field num" value={season} onChange={e => setSeason(Number(e.target.value))}>{seasons.map(y => <option key={y} value={y}>{y}</option>)}</select>
        </label>
        <label><span className="label">Event (optional)</span>
          <input className="field" list="albums" value={album} onChange={e => setAlbum(e.target.value)} maxLength={60} placeholder="For example: Gauteng Regional Eliminations" />
          <datalist id="albums">{albums.map(a => <option key={a} value={a} />)}</datalist>
        </label>
        <div className="sm:col-span-2 lg:col-span-1"><ImageButton folder="photos/gallery" multiple label="Add photos" className="btn btn-primary w-full lg:w-auto" onDone={added} /></div>
      </div>
      <p className="text-sm text-ink-soft mb-8">New photos are filed under the season and event above. The gallery page groups photos by season, newest first; the first six also appear on the home page. Large photos are made smaller before upload.</p>

      {live.loading && <div className="skeleton h-48" />}
      {!live.loading && live.data.length === 0 && (
        <div className="panel text-center py-12">
          <p className="h3">No photos in the gallery yet</p>
          <p className="text-ink-soft mt-2 max-w-xl mx-auto">Until you add photos, the website shows the <span className="num">{STARTER_PHOTOS.length}</span> photos supplied with it. Add them to the gallery to edit or remove them.</p>
          <button type="button" className="btn btn-primary mt-6" onClick={importStarter} disabled={!!importing}>{importing ? <span className="num">Adding {importing}</span> : 'Add the supplied photos'}</button>
        </div>
      )}

      <div className="space-y-10">
        {groups.map(g => {
          const list = photos.filter(p => (p.season || 0) === g);
          return (
            <section key={g}>
              <h2 className="eyebrow num mb-5">{g ? `${g} season` : 'No season'} ({list.length})</h2>
              <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {list.map((p, i) => (
                  <li key={p.id} className="panel !p-3">
                    <div className="frame aspect-[4/3] !rounded-2xl"><img src={resolveImg(p.url)} alt={p.caption} loading="lazy" className="w-full h-full object-cover" /></div>
                    <div className="p-2 grid gap-2 mt-1">
                      <input className="field !min-h-[44px] !py-2" defaultValue={p.caption} placeholder="Caption (also read aloud to blind visitors)" maxLength={160} onBlur={e => e.target.value.trim() !== p.caption && update(p, { caption: e.target.value.trim() })} aria-label="Caption" />
                      <div className="grid grid-cols-[1fr_6.5rem] gap-2">
                        <input className="field !min-h-[44px] !py-2" list="albums" defaultValue={p.album} placeholder="Event" maxLength={60} onBlur={e => e.target.value.trim() !== p.album && update(p, { album: e.target.value.trim() })} aria-label="Event" />
                        <select className="field !min-h-[44px] !py-2 num" value={p.season || current} onChange={e => update(p, { season: Number(e.target.value) })} aria-label="Season">{seasons.map(y => <option key={y} value={y}>{y}</option>)}</select>
                      </div>
                      <div className="flex justify-between">
                        <span className="flex">
                          <button type="button" className="icon-btn" onClick={() => move(list, i, -1)} disabled={i === 0} aria-label="Move earlier"><ArrowLeft size={18} aria-hidden="true" /></button>
                          <button type="button" className="icon-btn" onClick={() => move(list, i, 1)} disabled={i === list.length - 1} aria-label="Move later"><ArrowRight size={18} aria-hidden="true" /></button>
                        </span>
                        <button type="button" className="icon-btn text-red-deep" onClick={() => remove(p)} aria-label="Delete photo"><Trash2 size={18} aria-hidden="true" /></button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </>
  );
}
