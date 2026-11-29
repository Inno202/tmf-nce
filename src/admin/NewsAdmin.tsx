import { useEffect, useRef, useState, type FormEvent } from 'react';
import { addDoc, collection, deleteDoc, doc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { Eye, EyeOff, Pencil, Plus, Trash2, X } from 'lucide-react';
import { db } from '../lib/firebase';
import { formatDate, useLive } from '../lib/data';
import { qAllNews } from '../lib/queries';
import type { NewsPost } from '../lib/types';
import { toast } from '../services/toast';
import { confirmAction } from '../services/confirm';
import { useBackToClose } from '../components/useBackToClose';
import { ImageField } from './Uploads';
import { AdminTitle } from './AdminApp';

const today = () => new Date(Date.now() + 2 * 3600e3).toISOString().slice(0, 10);

export default function NewsAdmin() {
  const news = useLive<NewsPost>(qAllNews(), []);
  const [editing, setEditing] = useState<NewsPost | 'new' | null>(null);
  const toggle = (p: NewsPost) => updateDoc(doc(db, 'news', p.id), { published: !p.published }).then(() => toast.success(p.published ? 'Hidden from the website.' : 'Published.'), () => toast.error('Could not update. Try again.'));
  const remove = async (p: NewsPost) => {
    if (!(await confirmAction({ title: `Delete "${p.title}"?`, message: 'This cannot be undone.', confirmLabel: 'Delete', tone: 'danger' }))) return;
    deleteDoc(doc(db, 'news', p.id)).then(() => toast.success('Deleted.'), () => toast.error('Could not delete. Try again.'));
  };
  return (
    <>
      <AdminTitle title="News"><button type="button" className="btn btn-primary" onClick={() => setEditing('new')}><Plus size={18} aria-hidden="true" /> New post</button></AdminTitle>
      {news.loading && <div className="skeleton h-48" />}
      {!news.loading && news.data.length === 0 && <div className="panel text-center text-ink-soft py-12">No news yet.</div>}
      <ul className="grid gap-3">
        {news.data.map(p => (
          <li key={p.id} className="panel !p-4 flex items-center gap-4">
            <div className="frame w-24 aspect-[4/3] shrink-0 !rounded-xl">{p.image && <img src={p.image} alt="" className="w-full h-full object-cover" />}</div>
            <div className="min-w-0 flex-grow">
              <p className="font-medium text-lg truncate">{p.title} {!p.published && <span className="chip bg-sand text-ink-soft align-middle">Draft</span>}</p>
              <p className="text-sm text-ink-soft num">{formatDate(p.date)}</p>
            </div>
            <div className="flex shrink-0">
              <button type="button" className="icon-btn" onClick={() => toggle(p)} aria-label={p.published ? `Hide ${p.title}` : `Publish ${p.title}`}>{p.published ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}</button>
              <button type="button" className="icon-btn" onClick={() => setEditing(p)} aria-label={`Edit ${p.title}`}><Pencil size={18} aria-hidden="true" /></button>
              <button type="button" className="icon-btn text-red-deep" onClick={() => remove(p)} aria-label={`Delete ${p.title}`}><Trash2 size={18} aria-hidden="true" /></button>
            </div>
          </li>
        ))}
      </ul>
      <NewsDialog post={editing} onClose={() => setEditing(null)} />
    </>
  );
}

function NewsDialog({ post, onClose }: { post: NewsPost | 'new' | null; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const current = post && post !== 'new' ? post : null;
  const [f, setF] = useState({ title: '', date: today(), summary: '', body: '', image: '', published: true });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useBackToClose(!!post, onClose);
  const key = post === 'new' ? 'new' : post?.id || null;
  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (!post) { if (d.open) d.close(); return; }
    setF(current ? { title: current.title, date: current.date, summary: current.summary, body: current.body, image: current.image || '', published: current.published } : { title: '', date: today(), summary: '', body: '', image: '', published: true });
    setError('');
    if (!d.open) d.showModal();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (f.title.trim().length < 3) { setError('Enter a title.'); return; }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(f.date)) { setError('Choose a date.'); return; }
    if (f.summary.trim().length < 10) { setError('Write a short summary (shown on the news cards).'); return; }
    setBusy(true);
    const data = { title: f.title.trim().slice(0, 140), date: f.date, summary: f.summary.trim().slice(0, 300), body: f.body.trim().slice(0, 20000), image: f.image, published: f.published, updatedAt: serverTimestamp() };
    try {
      if (current) await updateDoc(doc(db, 'news', current.id), data);
      else await addDoc(collection(db, 'news'), { ...data, createdAt: serverTimestamp() });
      toast.success(f.published ? 'Saved and live on the website.' : 'Saved as a draft.');
      onClose();
    } catch { setError('Could not save. Try again.'); } finally { setBusy(false); }
  };
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF(s => ({ ...s, [k]: e.target.value }));

  return (
    <dialog ref={dialog} className="confirm-dialog !w-[min(46rem,calc(100vw-1.5rem))] max-h-[calc(100dvh-1.5rem)]" onCancel={e => { e.preventDefault(); onClose(); }} aria-labelledby="news-title">
      {post && (
        <form onSubmit={submit} noValidate className="p-6 sm:p-8 grid gap-5">
          <div className="flex items-start justify-between gap-4">
            <h2 id="news-title" className="h3 text-3xl">{current ? 'Edit post' : 'New post'}</h2>
            <button type="button" className="icon-btn -mr-2 -mt-2" onClick={onClose} aria-label="Close"><X size={22} aria-hidden="true" /></button>
          </div>
          <label className="block"><span className="label">Title</span><input className="field" value={f.title} onChange={set('title')} maxLength={140} /></label>
          <label className="block sm:w-60"><span className="label">Date</span><input className="field num" type="date" value={f.date} onChange={set('date')} /></label>
          <label className="block"><span className="label">Summary (on the news cards)</span><textarea className="field !min-h-[5rem]" rows={2} value={f.summary} onChange={set('summary')} maxLength={300} /></label>
          <label className="block"><span className="label">Full story</span><textarea className="field" rows={10} value={f.body} onChange={set('body')} maxLength={20000} /><span className="hint block">A blank line starts a new paragraph. Start lines with "- " for a list.</span></label>
          <div><span className="label">Photo</span><ImageField value={f.image} onChange={url => setF(s => ({ ...s, image: url }))} folder="photos/news" /></div>
          <label className="flex items-center gap-3 min-h-[44px]"><input type="checkbox" className="w-5 h-5 accent-red" checked={f.published} onChange={e => setF(s => ({ ...s, published: e.target.checked }))} /> Publish on the website</label>
          {error && <p className="error-text !mt-0" role="alert">{error}</p>}
          <div className="flex gap-3 justify-end">
            <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
          </div>
        </form>
      )}
    </dialog>
  );
}
