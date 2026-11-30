import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { addDoc, collection, deleteDoc, doc, serverTimestamp, updateDoc, writeBatch } from 'firebase/firestore';
import { ArrowDown, ArrowUp, Copy, Eye, EyeOff, FileText, Pencil, Trash2, X } from 'lucide-react';
import { db } from '../lib/firebase';
import { checkFile, fileSize, removeFile, storageMessage, uploadFile, useLive, FILE_RULES } from '../lib/data';
import { qAllSheets, qCategories } from '../lib/queries';
import type { Category, PieceType, Sheet } from '../lib/types';
import { useContent, str } from '../content/store';
import { GENERAL } from '../pages/SongList';
import { toast } from '../services/toast';
import { confirmAction } from '../services/confirm';
import { useBackToClose } from '../components/useBackToClose';
import { AdminTitle } from './AdminApp';
import { musicVisible } from '../lib/season';

const TYPES: PieceType[] = ['African', 'Western', 'Other'];
const DEFAULT_CATEGORIES = [
  { name: 'Advanced', description: 'African unaccompanied music by an African composer and a Western piece, both from the TMF-NCE list.', minChoristers: 30, maxChoristers: 50 },
  { name: 'Premier', description: 'League format: the top 10 choirs go to the finals. African accompanied music by an African composer and a Western piece, both from the TMF-NCE list.', maxChoristers: 65 },
  { name: 'Tertiary', description: 'Choirs of universities, colleges and TVET colleges.', maxChoristers: 60 },
  { name: 'Interdenominational', description: 'Church and interdenominational choirs.' },
  { name: 'Great Champions', description: 'Champion choirs, by qualification only.' },
];

export default function Sheets() {
  const [tab, setTab] = useState<'sheets' | 'categories'>('sheets');
  return (
    <>
      <AdminTitle title="Music sheets" />
      <div className="even-cols sm:flex mb-8" role="tablist">
        <button type="button" role="tab" aria-selected={tab === 'sheets'} className={`btn btn-sm ${tab === 'sheets' ? 'btn-dark' : 'btn-outline'}`} onClick={() => setTab('sheets')}>Sheets and documents</button>
        <button type="button" role="tab" aria-selected={tab === 'categories'} className={`btn btn-sm ${tab === 'categories' ? 'btn-dark' : 'btn-outline'}`} onClick={() => setTab('categories')}>Categories</button>
      </div>
      {tab === 'sheets' ? <SheetsTab /> : <CategoriesTab />}
    </>
  );
}

function SheetsTab() {
  const sheets = useLive<Sheet>(qAllSheets(), []);
  const cats = useLive<Category>(qCategories(), []);
  const reg = useContent('registration');
  const season = Number(str(reg, 'season')) || new Date().getFullYear();
  const [editing, setEditing] = useState<Sheet | 'new' | null>(null);
  const [year, setYear] = useState<number | 'all'>('all');
  const catName = (id: string) => (id === GENERAL ? 'All categories' : cats.data.find(c => c.id === id)?.name || 'Unknown category');
  const years = useMemo(() => [...new Set([season, ...sheets.data.map(s => s.year)])].sort((a, b) => b - a), [sheets.data, season]);
  const shown = sheets.data
    .filter(s => year === 'all' || s.year === year)
    .sort((a, b) => b.year - a.year || catName(a.categoryId).localeCompare(catName(b.categoryId)) || a.title.localeCompare(b.title));

  const togglePublish = async (s: Sheet) => {
    try { await updateDoc(doc(db, 'sheets', s.id), { published: !s.published }); toast.success(s.published ? 'Hidden from the Prescribed music.' : 'Published on the Prescribed music.'); }
    catch { toast.error('Could not update. Try again.'); }
  };
  const remove = async (s: Sheet) => {
    if (!(await confirmAction({ title: `Delete "${s.title}"?`, message: 'The PDF is removed from the website and cannot be recovered.', confirmLabel: 'Delete', tone: 'danger' }))) return;
    try { await deleteDoc(doc(db, 'sheets', s.id)); await removeFile(s.path); toast.success('Deleted.'); }
    catch { toast.error('Could not delete. Try again.'); }
  };
  const copyLink = (s: Sheet) => navigator.clipboard?.writeText(s.url).then(() => toast.success('Link copied. Paste it where you need it, for example the rules PDF field.'), () => undefined);

  // Music of a closed or earlier season is hidden from the website; offer to delete it to free storage.
  const old = sheets.data.filter(x => !musicVisible(x.year, reg));
  const [clearing, setClearing] = useState<string | null>(null);
  const clearOld = async () => {
    const years = [...new Set(old.map(x => x.year))].sort().join(', ');
    if (!(await confirmAction({ title: `Delete the ${years} music?`, message: `${old.length} sheet${old.length === 1 ? '' : 's'} from finished seasons will be deleted, with their PDF files, to free storage. Results and photos stay. This cannot be undone.`, confirmLabel: 'Delete', tone: 'danger' }))) return;
    for (let i = 0; i < old.length; i++) {
      setClearing(`${i + 1} of ${old.length}`);
      try { await removeFile(old[i].path); await deleteDoc(doc(db, 'sheets', old[i].id)); }
      catch { toast.error(`Could not delete "${old[i].title}". Try again.`); setClearing(null); return; }
    }
    setClearing(null);
    toast.success('The old music is deleted.');
  };

  return (
    <>
      {old.length > 0 && (
        <div className="mb-6 rounded-2xl bg-gold/15 text-gold-deep px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p><span className="font-medium">{old.length} sheet{old.length === 1 ? '' : 's'} from finished seasons</span> {old.length === 1 ? 'is' : 'are'} hidden from the website. Delete them to free storage; results and photos stay.</p>
          <button type="button" className="btn btn-sm btn-danger shrink-0" onClick={clearOld} disabled={!!clearing}>{clearing ? <span className="num">Deleting {clearing}</span> : 'Delete old music'}</button>
        </div>
      )}
      <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between mb-6">
        <div className="even-row sm-natural" style={{ '--even-min': '6rem' } as React.CSSProperties} role="group" aria-label="Season">
          {(['all', ...years] as const).map(y => <button key={y} type="button" aria-pressed={year === y} onClick={() => setYear(y)} className={`btn btn-sm num ${year === y ? 'btn-dark' : 'btn-outline'}`}>{y === 'all' ? 'All seasons' : y}</button>)}
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setEditing('new')} disabled={cats.loading}> Upload a PDF</button>
      </div>
      {cats.data.length === 0 && !cats.loading && <p className="rounded-2xl bg-gold/15 text-gold-deep px-5 py-4 mb-6">Add the categories first (Categories tab), so each sheet can be filed under one.</p>}
      {sheets.loading && <div className="skeleton h-48" />}
      {!sheets.loading && shown.length === 0 && <div className="panel text-center text-ink-soft py-12">No sheets yet. Upload the first PDF.</div>}
      <ul className="grid gap-3">
        {shown.map(s => (
          <li key={s.id} className="panel !p-5 flex flex-col md:flex-row md:items-center gap-4">
            <div className="flex items-start gap-4 flex-grow min-w-0">
              <div className="min-w-0">
                <p className="font-medium text-lg break-words">{s.title} {!s.published && <span className="chip bg-sand text-ink-soft align-middle ml-1">Hidden</span>}</p>
                <p className="text-sm text-ink-soft"><span className="num">{s.year}</span> · {catName(s.categoryId)} · {s.type}{s.composer ? ` · ${s.composer}` : ''} · <span className="num">{fileSize(s.size)}</span></p>
              </div>
            </div>
            <div className="flex flex-wrap gap-1 shrink-0">
              <a href={s.url} target="_blank" rel="noopener noreferrer" className="icon-btn" aria-label={`Open ${s.title}`}><FileText size={18} aria-hidden="true" /></a>
              <button type="button" className="icon-btn" onClick={() => copyLink(s)} aria-label={`Copy link to ${s.title}`}><Copy size={18} aria-hidden="true" /></button>
              <button type="button" className="icon-btn" onClick={() => togglePublish(s)} aria-label={s.published ? `Hide ${s.title}` : `Publish ${s.title}`}>{s.published ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}</button>
              <button type="button" className="icon-btn" onClick={() => setEditing(s)} aria-label={`Edit ${s.title}`}><Pencil size={18} aria-hidden="true" /></button>
              <button type="button" className="icon-btn text-red-deep" onClick={() => remove(s)} aria-label={`Delete ${s.title}`}><Trash2 size={18} aria-hidden="true" /></button>
            </div>
          </li>
        ))}
      </ul>
      <SheetDialog sheet={editing} cats={cats.data} season={season} onClose={() => setEditing(null)} />
    </>
  );
}

function SheetDialog({ sheet, cats, season, onClose }: { sheet: Sheet | 'new' | null; cats: Category[]; season: number; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const isNew = sheet === 'new';
  const current = sheet && sheet !== 'new' ? sheet : null;
  const [form, setForm] = useState({ title: '', composer: '', arranger: '', type: 'African' as PieceType, categoryId: '', year: String(season), published: true });
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState('');
  useBackToClose(!!sheet, onClose);

  // Open/close the dialog and load the form whenever a sheet is chosen.
  const key = sheet === 'new' ? 'new' : sheet?.id || null;
  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (!sheet) { if (d.open) d.close(); return; }
    setForm(current
      ? { title: current.title, composer: current.composer || '', arranger: current.arranger || '', type: current.type, categoryId: current.categoryId, year: String(current.year), published: current.published }
      : { title: '', composer: '', arranger: '', type: 'African', categoryId: cats[0]?.id || GENERAL, year: String(season), published: true });
    setFile(null); setError(''); setProgress(null);
    if (!d.open) d.showModal();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const pick = (f?: File) => {
    if (!f) return;
    const problem = checkFile(f, 'pdf');
    if (problem) { setError(problem); return; }
    setError('');
    setFile(f);
    if (!form.title) setForm(s => ({ ...s, title: f.name.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' ').trim().slice(0, 120) }));
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const year = Number(form.year);
    if (form.title.trim().length < 2) { setError('Enter the song title.'); return; }
    if (!Number.isInteger(year) || year < 2024 || year > 2100) { setError('Enter the season, for example 2026.'); return; }
    if (isNew && !file) { setError('Choose the PDF file.'); return; }
    setError('');
    const data = {
      title: form.title.trim().slice(0, 120), composer: form.composer.trim().slice(0, 100), arranger: form.arranger.trim().slice(0, 100),
      type: form.type, categoryId: form.categoryId || GENERAL, year, published: form.published,
    };
    try {
      let fileData = {};
      if (file) {
        setProgress(0);
        const up = await uploadFile('sheets', file, setProgress);
        fileData = { url: up.url, path: up.path, size: file.size };
      }
      if (current) {
        await updateDoc(doc(db, 'sheets', current.id), { ...data, ...fileData });
        if (file) removeFile(current.path).catch(() => undefined);
      } else {
        await addDoc(collection(db, 'sheets'), { ...data, ...fileData, createdAt: serverTimestamp() });
      }
      toast.success(current ? 'Sheet updated.' : data.published ? 'Uploaded and published on the Prescribed music.' : 'Uploaded (hidden until you publish it).');
      onClose();
    } catch (err) {
      setError((err as { code?: string }).code?.startsWith('storage/') ? storageMessage(err) : 'Could not save. Try again.');
    } finally { setProgress(null); }
  };

  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => setForm(s => ({ ...s, [k]: e.target.value }));

  return (
    <dialog ref={dialog} className="confirm-dialog !w-[min(38rem,calc(100vw-1.5rem))] max-h-[calc(100dvh-1.5rem)]" onCancel={e => { e.preventDefault(); if (progress === null) onClose(); }} aria-labelledby="sheet-title">
      {sheet && (
        <form onSubmit={submit} className="p-6 sm:p-8 grid gap-5" noValidate>
          <div className="flex items-start justify-between gap-4">
            <h2 id="sheet-title" className="h3-lg">{isNew ? 'Upload a PDF' : 'Edit sheet'}</h2>
            <button type="button" className="icon-btn -mr-2 -mt-2" onClick={onClose} disabled={progress !== null} aria-label="Close"><X size={22} aria-hidden="true" /></button>
          </div>
          <div>
            <span className="label">PDF file</span>
            <label className="flex items-center gap-3 rounded-2xl border border-dashed border-ink/25 p-4 cursor-pointer hover:border-ink/50"
              onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); pick(e.dataTransfer.files[0]); }}>
              <input type="file" accept="application/pdf" className="sr-only" onChange={e => pick(e.target.files?.[0])} />
              <span className="min-w-0 break-all">{file ? <>{file.name} <span className="num text-ink-soft">({fileSize(file.size)})</span></> : current ? 'Keep the current file, or choose a new PDF to replace it' : 'Choose a PDF, or drop it here'}</span>
            </label>
            <p className="hint">{FILE_RULES.pdf.label}.</p>
          </div>
          <label className="block"><span className="label">Title</span><input className="field" value={form.title} onChange={set('title')} maxLength={120} /></label>
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block"><span className="label">Composer (optional)</span><input className="field" value={form.composer} onChange={set('composer')} maxLength={100} /></label>
            <label className="block"><span className="label">Arranger (optional)</span><input className="field" value={form.arranger} onChange={set('arranger')} maxLength={100} /></label>
            <label className="block"><span className="label">Category</span>
              <select className="field" value={form.categoryId} onChange={set('categoryId')}>
                {cats.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                <option value={GENERAL}>All categories (general document)</option>
              </select>
            </label>
            <label className="block"><span className="label">Piece</span>
              <select className="field" value={form.type} onChange={set('type')}>{TYPES.map(t => <option key={t} value={t}>{t === 'Other' ? 'Other or document' : `${t} piece`}</option>)}</select>
            </label>
            <label className="block"><span className="label">Season</span><input className="field num" inputMode="numeric" value={form.year} onChange={set('year')} maxLength={4} /></label>
            <label className="flex items-center gap-3 min-h-[48px] sm:mt-7">
              <input type="checkbox" className="w-5 h-5 accent-red" checked={form.published} onChange={e => setForm(s => ({ ...s, published: e.target.checked }))} />
              <span>Show on the Prescribed music</span>
            </label>
          </div>
          {error && <p className="error-text !mt-0" role="alert">{error}</p>}
          <div className="dialog-actions even-cols sm:flex sm:justify-end">
            <button type="button" className="btn btn-outline" onClick={onClose} disabled={progress !== null}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={progress !== null}>{progress !== null ? <span className="num">Uploading {Math.round(progress * 100)}%</span> : isNew ? 'Upload' : 'Save'}</button>
          </div>
        </form>
      )}
    </dialog>
  );
}

function CategoriesTab() {
  const cats = useLive<Category>(qCategories(), []);
  const [draft, setDraft] = useState<Record<string, Partial<Category>>>({});
  const value = (c: Category) => ({ ...c, ...draft[c.id] });

  const save = async (c: Category) => {
    const v = value(c);
    if (!v.name || v.name.trim().length < 2) { toast.error('Enter a category name.'); return; }
    const max = v.maxChoristers ? Number(v.maxChoristers) : null;
    const min = v.minChoristers ? Number(v.minChoristers) : null;
    if (min && max && min > max) { toast.error('The minimum cannot be more than the maximum.'); return; }
    try {
      await updateDoc(doc(db, 'categories', c.id), { name: v.name.trim().slice(0, 60), description: (v.description || '').trim().slice(0, 300), minChoristers: min && min > 0 && min < 500 ? min : null, maxChoristers: max && max > 0 && max < 500 ? max : null, open: v.open !== false });
      setDraft(d => { const n = { ...d }; delete n[c.id]; return n; });
      toast.success(`${v.name} saved.`);
    } catch { toast.error('Could not save. Try again.'); }
  };
  const add = async (data?: Partial<Category>, order?: number) => {
    await addDoc(collection(db, 'categories'), { name: data?.name || 'New category', description: data?.description || '', minChoristers: data?.minChoristers || null, maxChoristers: data?.maxChoristers || null, open: true, order: order ?? (cats.data.length ? Math.max(...cats.data.map(c => c.order)) + 1 : 0) });
  };
  const addDefaults = async () => {
    try { for (let i = 0; i < DEFAULT_CATEGORIES.length; i++) await add(DEFAULT_CATEGORIES[i], i); toast.success('Categories added. Check the details and save any changes.'); }
    catch { toast.error('Could not add the categories. Try again.'); }
  };
  const move = async (i: number, step: number) => {
    const a = cats.data[i], b = cats.data[i + step];
    if (!a || !b) return;
    const batch = writeBatch(db);
    batch.update(doc(db, 'categories', a.id), { order: b.order });
    batch.update(doc(db, 'categories', b.id), { order: a.order });
    await batch.commit().catch(() => toast.error('Could not reorder. Try again.'));
  };
  const remove = async (c: Category) => {
    if (!(await confirmAction({ title: `Delete ${c.name}?`, message: 'Existing registrations keep their category name. Music sheets in this category will show as "Unknown category" until you move them.', confirmLabel: 'Delete', tone: 'danger' }))) return;
    await deleteDoc(doc(db, 'categories', c.id)).then(() => toast.success('Category deleted.'), () => toast.error('Could not delete. Try again.'));
  };

  return (
    <>
      <p className="text-ink-soft mb-6 max-w-3xl">Categories appear on the registration form, the rules page and the Prescribed music. Untick "open for registration" to keep a category visible but stop new registrations in it.</p>
      {cats.loading && <div className="skeleton h-48" />}
      {!cats.loading && cats.data.length === 0 && (
        <div className="panel text-center py-12">
          <p className="h3">No categories yet</p>
          <p className="text-ink-soft mt-2">Start with the categories from the current rules, then adjust them.</p>
          <button type="button" className="btn btn-primary mt-6" onClick={addDefaults}> Add the five standard categories</button>
        </div>
      )}
      <ol className="grid gap-3">
        {cats.data.map((c, i) => {
          const v = value(c);
          const changed = !!draft[c.id];
          const set = (patch: Partial<Category>) => setDraft(d => ({ ...d, [c.id]: { ...d[c.id], ...patch } }));
          return (
            <li key={c.id} className="panel !p-5 grid gap-4 grid-cols-2 lg:grid-cols-12 lg:items-end">
              <label className="col-span-2 lg:col-span-4"><span className="label"><span className="num text-red-deep font-semibold">{i + 1}.</span> Name</span><input className="field" value={v.name || ''} onChange={e => set({ name: e.target.value })} maxLength={60} /></label>
              <label className="col-span-2 lg:col-span-8"><span className="label">Description</span><input className="field" value={v.description || ''} onChange={e => set({ description: e.target.value })} maxLength={300} /></label>
              <label className="lg:col-span-2"><span className="label">Min choristers</span><input className="field num" inputMode="numeric" value={v.minChoristers ?? ''} onChange={e => set({ minChoristers: e.target.value ? Number(e.target.value.replace(/\D/g, '')) : undefined })} placeholder="None" /></label>
              <label className="lg:col-span-2"><span className="label">Max choristers</span><input className="field num" inputMode="numeric" value={v.maxChoristers ?? ''} onChange={e => set({ maxChoristers: e.target.value ? Number(e.target.value.replace(/\D/g, '')) : undefined })} placeholder="None" /></label>
              <label className="col-span-2 lg:col-span-3 flex items-center gap-2 min-h-[48px]"><input type="checkbox" className="w-5 h-5 accent-red" checked={v.open !== false} onChange={e => set({ open: e.target.checked })} /> Open for registration</label>
              <div className="col-span-2 lg:col-span-5 flex flex-wrap gap-1 justify-end items-center">
                <button type="button" className="icon-btn" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move ${c.name} up`}><ArrowUp size={18} aria-hidden="true" /></button>
                <button type="button" className="icon-btn" onClick={() => move(i, 1)} disabled={i === cats.data.length - 1} aria-label={`Move ${c.name} down`}><ArrowDown size={18} aria-hidden="true" /></button>
                <button type="button" className="btn btn-danger btn-sm" onClick={() => remove(c)}>Delete</button>
                <button type="button" className="btn btn-primary btn-sm" onClick={() => save(c)} disabled={!changed}>Save</button>
              </div>
            </li>
          );
        })}
      </ol>
      {cats.data.length > 0 && <button type="button" className="btn btn-outline mt-4" onClick={() => add().catch(() => toast.error('Could not add. Try again.'))}> Add category <span className="num">{cats.data.length + 1}</span></button>}
    </>
  );
}
