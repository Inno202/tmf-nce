import { useState, type FormEvent } from 'react';
import { addDoc, collection, deleteDoc, doc, updateDoc, writeBatch } from 'firebase/firestore';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { db } from '../lib/firebase';
import { removeFile, useLive } from '../lib/data';
import { qSponsors } from '../lib/queries';
import type { Sponsor } from '../lib/types';
import { safeUrl } from '../lib/text';
import { toast } from '../services/toast';
import { confirmAction } from '../services/confirm';
import { ImageButton } from './Uploads';
import { AdminTitle } from './AdminApp';

export default function SponsorsAdmin() {
  const sponsors = useLive<Sponsor>(qSponsors(), []);
  const [name, setName] = useState('');
  const [website, setWebsite] = useState('');

  const add = async (e: FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) { toast.error('Enter the sponsor\'s name.'); return; }
    const url = website.trim() ? (/^https?:\/\//i.test(website.trim()) ? website.trim() : `https://${website.trim()}`) : '';
    if (url && !safeUrl(url)) { toast.error('Check the website address.'); return; }
    try {
      await addDoc(collection(db, 'sponsors'), { name: name.trim().slice(0, 80), website: url.slice(0, 300), logo: '', order: sponsors.data.length ? Math.max(...sponsors.data.map(s => s.order)) + 1 : 0 });
      setName(''); setWebsite('');
      toast.success('Sponsor added. Upload their logo below.');
    } catch { toast.error('Could not add. Try again.'); }
  };
  const move = async (i: number, step: number) => {
    const a = sponsors.data[i], b = sponsors.data[i + step];
    if (!a || !b) return;
    const batch = writeBatch(db);
    batch.update(doc(db, 'sponsors', a.id), { order: b.order });
    batch.update(doc(db, 'sponsors', b.id), { order: a.order });
    await batch.commit().catch(() => toast.error('Could not reorder. Try again.'));
  };
  const remove = async (s: Sponsor) => {
    if (!(await confirmAction({ title: `Remove ${s.name}?`, confirmLabel: 'Remove', tone: 'danger' }))) return;
    try { await deleteDoc(doc(db, 'sponsors', s.id)); await removeFile(s.path); toast.success('Removed.'); } catch { toast.error('Could not remove. Try again.'); }
  };

  return (
    <>
      <AdminTitle title="Sponsors" />
      <form onSubmit={add} className="panel !p-5 grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end mb-6" noValidate>
        <label><span className="label">Name</span><input className="field" value={name} onChange={e => setName(e.target.value)} maxLength={80} /></label>
        <label><span className="label">Website (optional)</span><input className="field" value={website} onChange={e => setWebsite(e.target.value)} maxLength={300} placeholder="www.example.co.za" /></label>
        <button type="submit" className="btn btn-primary"><Plus size={18} aria-hidden="true" /> Add sponsor</button>
      </form>
      {sponsors.loading && <div className="skeleton h-48" />}
      {!sponsors.loading && sponsors.data.length === 0 && <div className="panel text-center text-ink-soft py-12">No sponsors yet.</div>}
      <ol className="grid gap-3">
        {sponsors.data.map((s, i) => (
          <li key={s.id} className="panel !p-4 flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="w-32 h-16 rounded-xl bg-sand flex items-center justify-center shrink-0 overflow-hidden">
              {s.logo ? <img src={s.logo} alt="" className="max-w-full max-h-full object-contain" /> : <span className="text-xs text-ink-soft">No logo</span>}
            </div>
            <div className="flex-grow min-w-0">
              <p className="font-medium text-lg"><span className="num text-red-deep">{i + 1}.</span> {s.name}</p>
              {s.website && <p className="text-sm text-ink-soft break-all">{s.website}</p>}
            </div>
            <div className="flex flex-wrap items-center gap-1 shrink-0">
              <ImageButton folder="photos/sponsors" label={s.logo ? 'Replace logo' : 'Upload logo'} onDone={async (url, path) => { await updateDoc(doc(db, 'sponsors', s.id), { logo: url, path }); if (s.path) removeFile(s.path).catch(() => undefined); }} />
              <button type="button" className="icon-btn" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move ${s.name} up`}><ArrowUp size={18} aria-hidden="true" /></button>
              <button type="button" className="icon-btn" onClick={() => move(i, 1)} disabled={i === sponsors.data.length - 1} aria-label={`Move ${s.name} down`}><ArrowDown size={18} aria-hidden="true" /></button>
              <button type="button" className="icon-btn text-red-deep" onClick={() => remove(s)} aria-label={`Remove ${s.name}`}><Trash2 size={18} aria-hidden="true" /></button>
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}
