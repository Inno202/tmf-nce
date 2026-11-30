import { useEffect, useRef, useState, type FormEvent } from 'react';
import { addDoc, collection, deleteDoc, doc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { Eye, EyeOff, Pencil, Trash2, X } from 'lucide-react';
import { db } from '../lib/firebase';
import { formatDate, useLive } from '../lib/data';
import { resolveImg } from '../content/photos';
import { STARTER_EVENTS } from '../content/starter';
import { qAllEvents } from '../lib/queries';
import type { EventItem } from '../lib/types';
import { toast } from '../services/toast';
import { confirmAction } from '../services/confirm';
import { useBackToClose } from '../components/useBackToClose';
import { ImageField } from './Uploads';
import { AdminTitle } from './AdminApp';
import { Spinner } from '../components/Spinner';
import { todaySA } from '../pages/Events';

const EMPTY = { title: '', date: todaySA(), time: '', venue: '', region: '', details: '', ticketUrl: '', image: '', published: true };

export default function EventsAdmin() {
  const events = useLive<EventItem>(qAllEvents(), []);
  const [editing, setEditing] = useState<EventItem | 'new' | null>(null);
  const [importing, setImporting] = useState<string | null>(null);
  const importStarter = async () => {
    for (let i = 0; i < STARTER_EVENTS.length; i++) {
      const { id, file: _file, image, ...ev } = STARTER_EVENTS[i];
      setImporting(`${i + 1} of ${STARTER_EVENTS.length}`);
      try {
        // The posters ship with the website, so they are linked, not uploaded again.
        await setDoc(doc(db, 'events', id), { ...ev, image: image || '', createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
      } catch (err) { toast.error(`${ev.title}: ${(err as { code?: string }).code === 'permission-denied' ? 'The database refused it. Publish the latest database rules.' : 'Could not add it. Try again.'}`); setImporting(null); return; }
    }
    setImporting(null);
    toast.success('The events are added. Edit or hide them below.');
  };
  const toggle = (e: EventItem) => updateDoc(doc(db, 'events', e.id), { published: !e.published }).then(() => toast.success(e.published ? 'Hidden from the website.' : 'Published.'), () => toast.error('Could not update. Try again.'));
  const remove = async (e: EventItem) => {
    if (!(await confirmAction({ title: `Delete "${e.title}"?`, message: 'This cannot be undone.', confirmLabel: 'Delete', tone: 'danger' }))) return;
    deleteDoc(doc(db, 'events', e.id)).then(() => toast.success('Deleted.'), () => toast.error('Could not delete. Try again.'));
  };
  return (
    <>
      <AdminTitle title="Events"><button type="button" className="btn btn-primary" onClick={() => setEditing('new')}>New event</button></AdminTitle>
      {events.loading && <div className="skeleton h-48" />}
      {events.error && <p className="error-text">{events.error}</p>}
      {!events.loading && events.data.length === 0 && (
        <div className="panel text-center py-12">
          <p className="h3">No events yet</p>
          <p className="text-ink-soft mt-2 max-w-xl mx-auto">Until you add events, the website shows the <span className="num">{STARTER_EVENTS.length}</span> 2026 eliminations from the posters. Add them here to edit or remove them.</p>
          <button type="button" className="btn btn-primary mt-6" onClick={importStarter} disabled={!!importing}>{importing ? <span className="num">Adding {importing}</span> : 'Add the supplied events'}</button>
        </div>
      )}
      <ul className="grid gap-3 grid-cols-[minmax(0,1fr)]">
        {events.data.map(e => (
          <li key={e.id} className="panel !p-4 flex items-center gap-4">
            <div className="frame w-16 aspect-[3/4] shrink-0 !rounded-xl">{e.image && <img src={resolveImg(e.image)} alt="" className="w-full h-full object-cover" />}</div>
            <div className="min-w-0 flex-grow">
              <p className="font-medium text-lg truncate">{e.title} {!e.published && <span className="chip bg-sand text-ink-soft align-middle">Draft</span>}</p>
              <p className="text-sm text-ink-soft"><span className="num">{formatDate(e.date)}</span>{e.venue ? ` · ${e.venue}` : ''}</p>
            </div>
            <div className="flex shrink-0">
              <button type="button" className="icon-btn" onClick={() => toggle(e)} aria-label={e.published ? `Hide ${e.title}` : `Publish ${e.title}`}>{e.published ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}</button>
              <button type="button" className="icon-btn" onClick={() => setEditing(e)} aria-label={`Edit ${e.title}`}><Pencil size={18} aria-hidden="true" /></button>
              <button type="button" className="icon-btn text-red-deep" onClick={() => remove(e)} aria-label={`Delete ${e.title}`}><Trash2 size={18} aria-hidden="true" /></button>
            </div>
          </li>
        ))}
      </ul>
      <EventDialog event={editing} onClose={() => setEditing(null)} />
    </>
  );
}

function EventDialog({ event, onClose }: { event: EventItem | 'new' | null; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const current = event && event !== 'new' ? event : null;
  const [f, setF] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useBackToClose(!!event, onClose);
  const key = event === 'new' ? 'new' : event?.id || null;
  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (!event) { if (d.open) d.close(); return; }
    setF(current ? { title: current.title, date: current.date, time: current.time || '', venue: current.venue || '', region: current.region || '', details: current.details || '', ticketUrl: current.ticketUrl || '', image: current.image || '', published: current.published } : { ...EMPTY, date: todaySA() });
    setError('');
    if (!d.open) d.showModal();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (f.title.trim().length < 3) { setError('Enter a title.'); return; }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(f.date)) { setError('Choose a date.'); return; }
    let ticketUrl = f.ticketUrl.trim();
    if (ticketUrl && !/^https?:\/\//i.test(ticketUrl)) ticketUrl = `https://${ticketUrl}`;
    if (ticketUrl && !/^https:\/\/[^\s]+\.[^\s]+$/i.test(ticketUrl.replace(/^http:/i, 'https:'))) { setError('Enter a full ticket link, e.g. https://www.webtickets.co.za'); return; }
    ticketUrl = ticketUrl.replace(/^http:/i, 'https:');
    setBusy(true);
    const data = { title: f.title.trim().slice(0, 140), date: f.date, time: f.time.trim().slice(0, 20), venue: f.venue.trim().slice(0, 200), region: f.region.trim().slice(0, 80), details: f.details.trim().slice(0, 3000), ticketUrl: ticketUrl.slice(0, 300), image: f.image, published: f.published, updatedAt: serverTimestamp() };
    try {
      if (current) await updateDoc(doc(db, 'events', current.id), data);
      else await addDoc(collection(db, 'events'), { ...data, createdAt: serverTimestamp() });
      toast.success(f.published ? 'Saved and live on the website.' : 'Saved as a draft.');
      onClose();
    } catch { setError('Could not save. Try again.'); } finally { setBusy(false); }
  };
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF(s => ({ ...s, [k]: e.target.value }));

  return (
    <dialog ref={dialog} className="confirm-dialog !w-[min(46rem,calc(100vw-1.5rem))] max-h-[calc(100dvh-1.5rem)]" onCancel={e => { e.preventDefault(); onClose(); }} aria-labelledby="event-title">
      {event && (
        <form onSubmit={submit} noValidate className="p-6 sm:p-8 grid gap-5 grid-cols-2">
          <div className="flex items-start justify-between gap-4 col-span-2">
            <h2 id="event-title" className="h3-lg">{current ? 'Edit event' : 'New event'}</h2>
            <button type="button" className="icon-btn -mr-2 -mt-2" onClick={onClose} aria-label="Close"><X size={22} aria-hidden="true" /></button>
          </div>
          <label className="block col-span-2"><span className="label">Title</span><input className="field" value={f.title} onChange={set('title')} maxLength={140} placeholder="Gauteng Regional Eliminations" /></label>
          <label className="block"><span className="label">Date</span><input className="field num" type="date" value={f.date} onChange={set('date')} /></label>
          <label className="block"><span className="label">Start time</span><input className="field num" type="time" value={f.time} onChange={set('time')} /></label>
          <label className="block col-span-2"><span className="label">Venue</span><input className="field" value={f.venue} onChange={set('venue')} maxLength={200} placeholder="ZK Matthews Hall, UNISA, Pretoria" /></label>
          <label className="block col-span-2 sm:col-span-1"><span className="label">Region or cluster (optional)</span><input className="field" value={f.region} onChange={set('region')} maxLength={80} /></label>
          <label className="block col-span-2 sm:col-span-1"><span className="label">Ticket link (optional)</span><input className="field" type="url" inputMode="url" value={f.ticketUrl} onChange={set('ticketUrl')} maxLength={300} placeholder="https://www.webtickets.co.za/…" /></label>
          <label className="block col-span-2"><span className="label">Details (optional)</span><textarea className="field" rows={3} value={f.details} onChange={set('details')} maxLength={3000} /><span className="hint block">A blank line starts a new paragraph. Start lines with "- " for a list.</span></label>
          <div className="col-span-2"><span className="label">Poster</span><ImageField value={f.image} onChange={url => setF(s => ({ ...s, image: url }))} folder="photos/events" /></div>
          <label className="flex items-center gap-3 min-h-[44px] col-span-2"><input type="checkbox" className="w-5 h-5 accent-red" checked={f.published} onChange={e => setF(s => ({ ...s, published: e.target.checked }))} /> Publish on the website</label>
          {error && <p className="error-text !mt-0 col-span-2" role="alert">{error}</p>}
          <div className="dialog-actions even-cols sm:flex sm:justify-end col-span-2">
            <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? <><Spinner label="Saving" /> Saving</> : 'Save'}</button>
          </div>
        </form>
      )}
    </dialog>
  );
}
