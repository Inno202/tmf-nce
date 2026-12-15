import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { addDoc, collection, deleteDoc, doc, getDocs, query, serverTimestamp, setDoc, updateDoc, where } from 'firebase/firestore';
import { ArrowDown, ArrowUp, Eye, EyeOff, Pencil, Trash2, X } from 'lucide-react';
import { db } from '../lib/firebase';
import { useAuth } from '../lib/auth';
import { useLive } from '../lib/data';
import { qAllResults, qCategories } from '../lib/queries';
import { canRegistrar, place, type Category, type Registration, type ResultRow, type ResultStage, type ResultTable } from '../lib/types';
import { pct, rank, score, STAGE_LABEL, tableOrder, roundKey } from '../lib/results';
import { STARTER_RESULTS } from '../content/starter';
import { OFFICIAL_RESULTS } from '../content/officialResults';
import { useContent, str } from '../content/store';
import { toast } from '../services/toast';
import { confirmAction } from '../services/confirm';
import { useBackToClose } from '../components/useBackToClose';
import { AdminTitle } from './AdminApp';
import { Spinner } from '../components/Spinner';
import { PublishActions, wantsPublish } from './PublishActions';

type Draft = { season: string; category: string; stage: ResultStage; label: string; qualify: string; published: boolean; rows: { choir: string; region: string; african: string; western: string }[] };
const num = (v: string): number | null => { const t = v.trim().replace(',', '.').replace('%', ''); if (!t) return null; const n = Number(t); return Number.isFinite(n) ? Math.round(n * 1000) / 1000 : NaN; };
const blankRow = () => ({ choir: '', region: '', african: '', western: '' });

export default function ResultsAdmin() {
  const tables = useLive<ResultTable>(qAllResults(), []);
  const [editing, setEditing] = useState<ResultTable | 'new' | null>(null);
  const [importing, setImporting] = useState(false);
  const sorted = [...tables.data].sort((a, b) => b.season - a.season || a.category.localeCompare(b.category) || tableOrder(a, b));

  const importStarter = async () => {
    setImporting(true);
    try {
      for (const { id, ...t } of STARTER_RESULTS) await setDoc(doc(db, 'results', id), { ...t, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
      toast.success('The results are added. Edit or hide them below.');
    } catch { toast.error('Could not add the results. Try again.'); } finally { setImporting(false); }
  };
  // Official results built into the website that are not in the database yet.
  // Built-in rounds with no results (the 2026 regional eliminations) are not copied: add a
  // results table for that round (same category, Regional, same round name) and it replaces it.
  const inDb = new Set(tables.data.map(roundKey));
  const builtIn = OFFICIAL_RESULTS.filter(t => t.rows.length > 0 && !inDb.has(roundKey(t)));
  const [copying, setCopying] = useState(false);
  const copyOfficial = async () => {
    setCopying(true);
    try {
      for (const { id, date: _d, dateText: _dt, venue: _v, ...t } of builtIn) await setDoc(doc(db, 'results', id), { ...t, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
      toast.success('Copied. You can edit them below.');
    } catch { toast.error('Could not copy the results. Try again.'); } finally { setCopying(false); }
  };
  const toggle = (t: ResultTable) => updateDoc(doc(db, 'results', t.id), { published: !t.published, updatedAt: serverTimestamp() }).then(() => toast.success(t.published ? 'Unpublished. It is a draft again.' : 'Published on the website.'), () => toast.error('Could not update. Try again.'));
  const remove = async (t: ResultTable) => {
    if (!(await confirmAction({ title: `Delete the ${t.category} ${STAGE_LABEL[t.stage].toLowerCase()} table?`, message: 'This cannot be undone.', confirmLabel: 'Delete', tone: 'danger' }))) return;
    deleteDoc(doc(db, 'results', t.id)).then(() => toast.success('Deleted.'), () => toast.error('Could not delete. Try again.'));
  };

  return (
    <>
      <AdminTitle title="Results"><button type="button" className="btn btn-primary" onClick={() => setEditing('new')}>New results table</button></AdminTitle>
      <p className="text-ink-soft -mt-2 mb-6 max-w-3xl">One table per category and round: a league table, a regional round or the National Finals. Enter each choir's Western and African scores; the website ranks them by their average (the overall score). Tables stay hidden until you publish them.</p>
      {!tables.loading && builtIn.length > 0 && (
        <div className="panel mb-6">
          <p className="h4">Official {[...new Set(builtIn.map(t => t.season))].join(', ')} National Finals results are live</p>
          <p className="text-ink-soft mt-2 max-w-3xl">The {builtIn.map(t => t.category).join(', ')} results are built into the website from the official result sheets, so they are already on the Results page. Copy them here only if you need to correct something; your copy then replaces the built-in one.</p>
          <button type="button" className="btn btn-outline mt-4" onClick={copyOfficial} disabled={copying}>{copying ? <><Spinner /> Copying</> : 'Copy here to edit'}</button>
        </div>
      )}
      {tables.loading && <div className="skeleton h-48" />}
      {tables.error && <p className="error-text">{tables.error}</p>}
      {!tables.loading && tables.data.length === 0 && (
        <div className="panel text-center py-12">
          <p className="h3">No results yet</p>
          <p className="text-ink-soft mt-2 max-w-xl mx-auto">Until you add results, the website shows the 2025 Gauteng placings published in TMF's news. Add them here to edit or remove them.</p>
          <button type="button" className="btn btn-primary mt-6" onClick={importStarter} disabled={importing}>{importing ? <><Spinner /> Adding</> : 'Add the supplied results'}</button>
        </div>
      )}
      <ul className="grid gap-3 grid-cols-[minmax(0,1fr)]">
        {sorted.map(t => (
          <li key={t.id} className="panel !p-4 flex items-center gap-4">
            <div className="min-w-0 flex-grow">
              <p className="font-medium text-lg break-words">{t.category} · {STAGE_LABEL[t.stage]}{t.label ? ` · ${t.label}` : ''} {!t.published && <span className="chip bg-sand text-ink-soft align-middle">Draft</span>}</p>
              <p className="text-sm text-ink-soft"><span className="num">{t.season}</span> season · <span className="num">{t.rows.length}</span> choirs{t.stage === 'league' && t.qualify ? <> · top <span className="num">{t.qualify}</span> qualify</> : null}</p>
            </div>
            <div className="flex shrink-0">
              <button type="button" className="icon-btn" onClick={() => toggle(t)} aria-label={t.published ? 'Unpublish this table' : 'Publish this table'}>{t.published ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}</button>
              <button type="button" className="icon-btn" onClick={() => setEditing(t)} aria-label="Edit this table"><Pencil size={18} aria-hidden="true" /></button>
              <button type="button" className="icon-btn text-red-deep" onClick={() => remove(t)} aria-label="Delete this table"><Trash2 size={18} aria-hidden="true" /></button>
            </div>
          </li>
        ))}
      </ul>
      <TableDialog table={editing} onClose={() => setEditing(null)} />
    </>
  );
}

function TableDialog({ table, onClose }: { table: ResultTable | 'new' | null; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const { profile } = useAuth();
  const reg = useContent('registration');
  const cats = useLive<Category>(qCategories(), []);
  const current = table && table !== 'new' ? table : null;
  const season = str(reg, 'season') || String(new Date().getFullYear());
  const empty = (): Draft => ({ season, category: '', stage: 'league', label: '', qualify: '10', published: false, rows: [blankRow()] });
  const [f, setF] = useState<Draft>(empty);
  const [busy, setBusy] = useState<'draft' | 'publish' | null>(null);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState('');
  useBackToClose(!!table, onClose);
  const key = table === 'new' ? 'new' : table?.id || null;
  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (!table) { if (d.open) d.close(); return; }
    setF(current ? {
      season: String(current.season), category: current.category, stage: current.stage, label: current.label || '', qualify: String(current.qualify || 0), published: current.published,
      rows: current.rows.length ? current.rows.map(r => ({ choir: r.choir, region: r.region || '', african: r.african === null ? '' : String(r.african), western: r.western === null ? '' : String(r.western) })) : [blankRow()],
    } : empty());
    setError('');
    if (!d.open) d.showModal();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const setRow = (i: number, k: keyof Draft['rows'][number], v: string) => setF(s => ({ ...s, rows: s.rows.map((r, j) => (j === i ? { ...r, [k]: v } : r)) }));
  const move = (i: number, by: number) => setF(s => { const rows = [...s.rows]; const j = i + by; if (j < 0 || j >= rows.length) return s; [rows[i], rows[j]] = [rows[j], rows[i]]; return { ...s, rows }; });
  const removeRow = (i: number) => setF(s => ({ ...s, rows: s.rows.length > 1 ? s.rows.filter((_, j) => j !== i) : [blankRow()] }));
  const preview = useMemo(() => rank(f.rows.filter(r => r.choir.trim()).map(r => ({ choir: r.choir, region: r.region, african: num(r.african) ?? null, western: num(r.western) ?? null }))), [f.rows]);

  // Registration staff can fill the table with the season's paid choirs in the category.
  const addRegistered = async () => {
    if (!f.category) { setError('Choose the category first.'); return; }
    setAdding(true);
    try {
      const snap = await getDocs(query(collection(db, 'registrations'), where('year', '==', Number(f.season))));
      const have = new Set(f.rows.map(r => r.choir.trim().toLowerCase()));
      const add = snap.docs.map(d => d.data() as Registration)
        .filter(r => r.categoryName === f.category && r.status === 'verified' && !have.has(r.choirName.trim().toLowerCase()))
        .sort((a, b) => a.choirName.localeCompare(b.choirName))
        .map(r => ({ choir: r.choirName, region: place(r), african: '', western: '' }));
      if (!add.length) { toast.info('No more paid choirs in this category.'); return; }
      setF(s => ({ ...s, rows: [...s.rows.filter(r => r.choir.trim() || r.african || r.western), ...add] }));
      toast.success(`${add.length} choirs added.`);
    } catch { toast.error('Could not load the registered choirs.'); } finally { setAdding(false); }
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const publish = wantsPublish(e);
    const year = Number(f.season);
    if (!Number.isInteger(year) || year < 2020 || year > 2100) { setError('Enter the season, e.g. 2026.'); return; }
    if (f.category.trim().length < 1) { setError('Choose the category.'); return; }
    const rows: ResultRow[] = [];
    for (const r of f.rows) {
      if (!r.choir.trim()) { if (r.african || r.western) { setError('Every scored line needs a choir name.'); return; } continue; }
      const a = num(r.african), w = num(r.western);
      if ([a, w].some(v => v !== null && (Number.isNaN(v) || v < 0 || v > 100))) { setError(`Scores for ${r.choir.trim()} must be between 0 and 100.`); return; }
      rows.push({ choir: r.choir.trim().slice(0, 100), region: r.region.trim().slice(0, 80), african: a, western: w });
    }
    if (!rows.length) { setError('Add at least one choir.'); return; }
    const qualify = f.stage === 'league' ? Math.max(0, Math.min(100, Math.floor(Number(f.qualify) || 0))) : 0;
    const data = { season: year, category: f.category.trim().slice(0, 60), stage: f.stage, label: f.label.trim().slice(0, 120), qualify, rows, published: publish, updatedAt: serverTimestamp() };
    setBusy(publish ? 'publish' : 'draft');
    try {
      if (current) await updateDoc(doc(db, 'results', current.id), data);
      else await addDoc(collection(db, 'results'), { ...data, createdAt: serverTimestamp() });
      toast.success(publish ? (current?.published ? 'Saved. The changes are live.' : 'Published on the website.') : current?.published ? 'Unpublished. It is a draft again.' : 'Saved as a draft. Publish it when it is final.');
      onClose();
    } catch (err) {
      setError((err as { code?: string }).code === 'permission-denied' ? 'The database refused the table. Make sure the latest database rules are published.' : 'Could not save. Try again.');
    } finally { setBusy(null); }
  };

  const catNames = [...new Set([...cats.data.map(c => c.name), ...(f.category && !cats.data.some(c => c.name === f.category) ? [f.category] : [])])];

  return (
    <dialog ref={dialog} className="confirm-dialog !w-[min(60rem,calc(100vw-1.5rem))] max-h-[calc(100dvh-1.5rem)]" onCancel={e => { e.preventDefault(); onClose(); }} aria-labelledby="results-title">
      {table && (
        <form onSubmit={submit} noValidate className="p-5 sm:p-8 grid gap-5">
          <div className="flex items-start justify-between gap-4">
            <h2 id="results-title" className="h3-lg">{current ? 'Edit results' : 'New results table'}</h2>
            <button type="button" className="icon-btn -mr-2 -mt-2" onClick={onClose} aria-label="Close"><X size={22} aria-hidden="true" /></button>
          </div>
          <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
            <label className="block"><span className="label">Season</span><input className="field num" inputMode="numeric" value={f.season} onChange={e => setF(s => ({ ...s, season: e.target.value.replace(/\D/g, '').slice(0, 4) }))} /></label>
            <label className="block"><span className="label">Category</span>
              <select className="field" value={f.category} onChange={e => setF(s => ({ ...s, category: e.target.value }))}>
                <option value="">Choose…</option>
                {catNames.map(c => <option key={c}>{c}</option>)}
              </select>
            </label>
            <label className={`block ${f.stage === 'league' ? '' : 'col-span-2 lg:col-span-1'}`}><span className="label">Round</span>
              <select className="field" value={f.stage} onChange={e => setF(s => ({ ...s, stage: e.target.value as ResultStage }))}>
                {(Object.keys(STAGE_LABEL) as ResultStage[]).map(k => <option key={k} value={k}>{STAGE_LABEL[k]}</option>)}
              </select>
            </label>
            {f.stage === 'league'
              ? <label className="block"><span className="label">Top who qualify</span><input className="field num" inputMode="numeric" value={f.qualify} onChange={e => setF(s => ({ ...s, qualify: e.target.value.replace(/\D/g, '').slice(0, 3) }))} /></label>
              : <span className="hidden lg:block" />}
            <label className="block col-span-2 lg:col-span-4"><span className="label">Round name (optional)</span><input className="field" value={f.label} onChange={e => setF(s => ({ ...s, label: e.target.value }))} maxLength={120} placeholder={f.stage === 'regional' ? 'Gauteng Regional Eliminations' : f.stage === 'league' ? 'All clusters' : 'Ellis Park Arena'} /></label>
          </div>

          <div>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <p className="label !mb-0">Choirs and scores: Western, African</p>
              {canRegistrar(profile?.role) && <button type="button" className="btn btn-sm btn-outline" onClick={addRegistered} disabled={adding}>{adding ? <Spinner /> : null}Add the paid choirs in this category</button>}
            </div>
            <ul className="mt-3 grid gap-3">
              {f.rows.map((r, i) => {
                const sc = score({ choir: r.choir, region: r.region, african: num(r.african) ?? null, western: num(r.western) ?? null });
                return (
                  <li key={i} className="rounded-2xl bg-sand p-2 grid gap-2 grid-cols-[minmax(0,1fr)_4.75rem_4.75rem] md:grid-cols-[minmax(0,2fr)_minmax(0,1.2fr)_5.5rem_5.5rem_4rem_auto] items-center">
                    <span className="col-span-3 md:col-span-1 flex gap-1 items-center min-w-0">
                      <input className="field min-w-0" aria-label={`Choir ${i + 1}`} placeholder="Choir" value={r.choir} onChange={e => setRow(i, 'choir', e.target.value)} maxLength={100} />
                      <button type="button" className="icon-btn text-red-deep md:hidden" onClick={() => removeRow(i)} aria-label={`Remove choir ${i + 1}`}><Trash2 size={18} aria-hidden="true" /></button>
                    </span>
                    <input className="field" aria-label={`Region of choir ${i + 1}`} placeholder="Region" value={r.region} onChange={e => setRow(i, 'region', e.target.value)} maxLength={80} />
                    <label className="block"><span className="sr-only">Western</span><input className="field num" inputMode="decimal" aria-label={`Western score of choir ${i + 1}`} placeholder="West." value={r.western} onChange={e => setRow(i, 'western', e.target.value)} /></label>
                    <label className="block"><span className="sr-only">African</span><input className="field num" inputMode="decimal" aria-label={`African score of choir ${i + 1}`} placeholder="Afr." value={r.african} onChange={e => setRow(i, 'african', e.target.value)} /></label>
                    <span className="num text-sm text-ink-soft text-right hidden md:block" aria-label="Average">{sc !== null && !Number.isNaN(sc) ? pct(sc) : ''}</span>
                    <span className="hidden md:flex justify-end">
                      <button type="button" className="icon-btn" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move choir ${i + 1} up`}><ArrowUp size={18} aria-hidden="true" /></button>
                      <button type="button" className="icon-btn" onClick={() => move(i, 1)} disabled={i === f.rows.length - 1} aria-label={`Move choir ${i + 1} down`}><ArrowDown size={18} aria-hidden="true" /></button>
                      <button type="button" className="icon-btn text-red-deep" onClick={() => removeRow(i)} aria-label={`Remove choir ${i + 1}`}><Trash2 size={18} aria-hidden="true" /></button>
                    </span>
                  </li>
                );
              })}
            </ul>
            <button type="button" className="btn btn-sm btn-outline mt-3" onClick={() => setF(s => ({ ...s, rows: [...s.rows, blankRow()] }))}>Add a choir</button>
            <p className="hint mt-2">Choirs with scores are ranked by their average automatically. Without scores, the order here is the placing (1st, 2nd, 3rd); reorder on a computer.</p>
          </div>

          {preview.length > 0 && (
            <div className="rounded-2xl border border-line p-4">
              <p className="label">Ranking as it will show</p>
              <ol className="grid gap-1 text-sm">
                {preview.slice(0, 12).map((r, i) => <li key={i} className="flex gap-3"><span className="num w-6 font-medium">{r.rank}</span><span className="flex-grow min-w-0 truncate">{r.choir}</span><span className="num">{pct(r.total)}</span>{f.stage === 'league' && Number(f.qualify) > 0 && r.rank <= Number(f.qualify) && <span className="text-green-deep">Qualifies</span>}</li>)}
                {preview.length > 12 && <li className="text-ink-soft">and <span className="num">{preview.length - 12}</span> more</li>}
              </ol>
            </div>
          )}

          {error && <p className="error-text !mt-0" role="alert">{error}</p>}
          <PublishActions live={!!current?.published} busy={busy} onClose={onClose} />
        </form>
      )}
    </dialog>
  );
}
