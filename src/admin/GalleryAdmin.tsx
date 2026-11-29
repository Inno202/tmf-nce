import { useRef, useState } from 'react';
import { addDoc, collection, deleteDoc, doc, updateDoc, writeBatch } from 'firebase/firestore';
import { ArrowLeft, ArrowRight, Trash2 } from 'lucide-react';
import { db } from '../lib/firebase';
import { removeFile, useLive } from '../lib/data';
import { qPhotos } from '../lib/queries';
import type { Photo } from '../lib/types';
import { toast } from '../services/toast';
import { confirmAction } from '../services/confirm';
import { ImageButton } from './Uploads';
import { AdminTitle } from './AdminApp';

export default function GalleryAdmin() {
  const photos = useLive<Photo>(qPhotos(), []);
  const [album, setAlbum] = useState('');
  const nextOrder = useRef(0);
  nextOrder.current = Math.max(nextOrder.current, photos.data.length ? Math.max(...photos.data.map(p => p.order)) + 1 : 0);
  const albums = [...new Set(photos.data.map(p => p.album).filter(Boolean))];

  const added = async (url: string, path: string) => {
    await addDoc(collection(db, 'gallery'), { url, path, caption: '', album: album.trim().slice(0, 60), order: nextOrder.current++ });
  };
  const update = (p: Photo, patch: Partial<Photo>) => updateDoc(doc(db, 'gallery', p.id), patch).catch(() => toast.error('Could not save. Try again.'));
  const move = async (i: number, step: number) => {
    const a = photos.data[i], b = photos.data[i + step];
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

  return (
    <>
      <AdminTitle title="Gallery" />
      <div className="panel !p-5 flex flex-col sm:flex-row gap-3 sm:items-end mb-6">
        <label className="flex-grow"><span className="label">Album for new photos (optional)</span>
          <input className="field" list="albums" value={album} onChange={e => setAlbum(e.target.value)} maxLength={60} placeholder="For example: Gauteng Eliminations 2025" />
          <datalist id="albums">{albums.map(a => <option key={a} value={a} />)}</datalist>
        </label>
        <ImageButton folder="photos/gallery" multiple label="Add photos" className="btn btn-primary" onDone={added} />
      </div>
      <p className="text-sm text-ink-soft mb-6">The first six photos also appear on the home page. Large photos are made smaller automatically before upload.</p>
      {photos.loading && <div className="skeleton h-48" />}
      {!photos.loading && photos.data.length === 0 && <div className="panel text-center text-ink-soft py-12">No photos yet.</div>}
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {photos.data.map((p, i) => (
          <li key={p.id} className="panel !p-3">
            <div className="frame aspect-[4/3] relative !rounded-2xl">
              <img src={p.url} alt={p.caption} loading="lazy" className="w-full h-full object-cover" />
              <span className="absolute top-2 left-2 chip bg-black/60 text-white num">{i + 1}</span>
            </div>
            <div className="p-2 grid gap-2 mt-1">
              <input className="field !min-h-[44px] !py-2" defaultValue={p.caption} placeholder="Caption (also read aloud to blind visitors)" maxLength={160} onBlur={e => e.target.value !== p.caption && update(p, { caption: e.target.value.trim() })} aria-label={`Caption for photo ${i + 1}`} />
              <input className="field !min-h-[44px] !py-2" list="albums" defaultValue={p.album} placeholder="Album" maxLength={60} onBlur={e => e.target.value !== p.album && update(p, { album: e.target.value.trim() })} aria-label={`Album for photo ${i + 1}`} />
              <div className="flex justify-between">
                <span className="flex">
                  <button type="button" className="icon-btn" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move photo ${i + 1} earlier`}><ArrowLeft size={18} aria-hidden="true" /></button>
                  <button type="button" className="icon-btn" onClick={() => move(i, 1)} disabled={i === photos.data.length - 1} aria-label={`Move photo ${i + 1} later`}><ArrowRight size={18} aria-hidden="true" /></button>
                </span>
                <button type="button" className="icon-btn text-red-deep" onClick={() => remove(p)} aria-label={`Delete photo ${i + 1}`}><Trash2 size={18} aria-hidden="true" /></button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
