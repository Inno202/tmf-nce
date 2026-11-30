import { useEffect, useMemo, useState } from 'react';
import { useBlocker, useSearchParams } from 'react-router-dom';
import { ArrowDown, ArrowUp, Trash2 } from 'lucide-react';
import { SCHEMAS, type Field, type PageContent, type PageId } from '../content/schema';
import { saveContent, useContent } from '../content/store';
import { finalsDatesProblem } from '../lib/season';
import { useAuth } from '../lib/auth';
import { toast } from '../services/toast';
import { confirmAction } from '../services/confirm';
import { ImageField, ImagesField } from './Uploads';
import { AdminTitle } from './AdminApp';
import { Spinner } from '../components/Spinner';

type Item = Record<string, string>;

export default function ContentEditor() {
  const [params, setParams] = useSearchParams();
  const pageId = (SCHEMAS.find(s => s.id === params.get('page'))?.id || 'home') as PageId;
  const schema = SCHEMAS.find(s => s.id === pageId)!;
  const live = useContent(pageId);
  const { user } = useAuth();
  const [draft, setDraft] = useState<PageContent>(live);
  // The version the draft started from. "Unsaved changes" means the draft differs from it,
  // so content arriving from the database after the page opens is never mistaken for an edit.
  const [base, setBase] = useState<PageContent>(live);
  const [busy, setBusy] = useState(false);
  const dirty = useMemo(() => JSON.stringify(draft) !== JSON.stringify(base), [draft, base]);

  // A fresh copy whenever another page is chosen, or when the saved content changes and
  // nothing is being edited here.
  useEffect(() => { setDraft(live); setBase(live); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [pageId]);
  // Newer saved content (first load, or another editor saving): take it if nothing is being edited.
  useEffect(() => { if (!dirty) { setDraft(live); setBase(live); } else setBase(live); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [live]);

  // Warn before leaving with unsaved changes (inside the app and when closing the tab).
  const blocker = useBlocker(({ currentLocation, nextLocation }) => dirty && (currentLocation.pathname !== nextLocation.pathname || currentLocation.search !== nextLocation.search));
  useEffect(() => {
    if (blocker.state !== 'blocked') return;
    confirmAction({ title: 'Leave without saving?', message: 'Your changes on this page will be lost.', confirmLabel: 'Leave', tone: 'danger' })
      .then(ok => (ok ? blocker.proceed() : blocker.reset()));
  }, [blocker]);
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => { if (dirty) { e.preventDefault(); } };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const save = async () => {
    if (!user) return;
    const problem = pageId === 'registration' ? finalsDatesProblem(draft) : null;
    if (problem) {
      toast.error(problem.message);
      const el = document.getElementById(`f-${problem.field}`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      el?.focus({ preventScroll: true });
      return;
    }
    setBusy(true);
    try {
      await saveContent(pageId, draft, user.uid);
      toast.success(`${schema.title} saved. It is live on the website now.`);
    } catch {
      toast.error('Could not save. Check your connection and try again.');
    } finally { setBusy(false); }
  };

  const setField = (key: string, value: PageContent[string]) => setDraft(d => ({ ...d, [key]: value }));

  return (
    <>
      <AdminTitle title="Page content" />
      <div className="even-row fit mb-8" style={{ '--even-min': '8rem' } as React.CSSProperties} role="tablist" aria-label="Page">
        {SCHEMAS.map(s => (
          <button key={s.id} type="button" role="tab" aria-selected={s.id === pageId} onClick={() => setParams({ page: s.id })} className={`btn btn-sm ${s.id === pageId ? 'btn-dark' : 'btn-outline'}`}>{s.title}</button>
        ))}
      </div>

      <div className="space-y-6 pb-28">
        {schema.fields.map(f => (
          <section key={f.key} className="panel">
            <FieldInput field={f} value={draft[f.key]} onChange={v => setField(f.key, v)} folder={`photos/content/${pageId}`} />
          </section>
        ))}
      </div>

      {/* Save bar stays in view while editing. */}
      <div className="fixed bottom-0 inset-x-0 lg:left-72 z-40 px-4 sm:px-6 lg:px-10 pb-4">
        <div className={`panel !py-3 !px-4 sm:!px-5 flex items-center justify-between gap-3 transition ${dirty ? 'ring-2 ring-red/40' : ''}`}>
          <p className="text-sm text-ink-soft">{dirty ? 'You have unsaved changes.' : 'All changes saved.'}</p>
          <div className="even-cols">
            {dirty && <button type="button" className="btn btn-outline btn-sm" onClick={() => setDraft(base)}>Discard</button>}
            <button type="button" className="btn btn-primary btn-sm" onClick={save} disabled={!dirty || busy}>{busy ? <><Spinner label="Saving" /> Saving</> : 'Save'}</button>
          </div>
        </div>
      </div>
    </>
  );
}

function FieldInput({ field: f, value, onChange, folder }: { field: Field; value: PageContent[string]; onChange: (v: PageContent[string]) => void; folder: string }) {
  const id = `f-${f.key}`;
  const head = (
    <div className="mb-3">
      <label htmlFor={id} className="font-semibold">{f.label}</label>
      {f.help && <p className="hint !mt-0.5">{f.help}</p>}
    </div>
  );
  if (f.type === 'boolean') {
    return (
      <label className="flex items-center gap-3 min-h-[44px]">
        <input id={id} type="checkbox" className="w-5 h-5 accent-red" checked={value === true} onChange={e => onChange(e.target.checked)} />
        <span className="font-semibold">{f.label}</span>
      </label>
    );
  }
  if (f.type === 'image') return <>{head}<ImageField value={(value as string) || ''} onChange={onChange} folder={folder} /></>;
  if (f.type === 'images') return <>{head}<ImagesField value={(value as string[]) || []} onChange={onChange} folder={folder} /></>;
  if (f.type === 'list') return <ListInput field={f} items={(value as Item[]) || []} onChange={onChange} />;
  const text = (value as string) || '';
  if (f.type === 'datetime' || f.type === 'date') {
    return (
      <>
        {head}
        <div className="flex flex-wrap gap-3 items-center">
          <input id={id} type={f.type === 'date' ? 'date' : 'datetime-local'} className="field max-w-xs num" value={text} onChange={e => onChange(e.target.value)} />
          {text && <button type="button" className="btn btn-sm btn-outline" onClick={() => onChange('')}>Clear</button>}
        </div>
      </>
    );
  }
  return (
    <>
      {head}
      {f.type === 'textarea'
        ? <textarea id={id} className="field" rows={Math.min(14, Math.max(4, text.split('\n').length + 1))} value={text} maxLength={f.max} onChange={e => onChange(e.target.value)} />
        : <input id={id} className="field" value={text} maxLength={f.max} onChange={e => onChange(e.target.value)} />}
      {f.type === 'textarea' && <p className="hint">A blank line starts a new paragraph. Start lines with "- " for a bulleted list.</p>}
    </>
  );
}

/**
 * A numbered list of items (rules, steps, values). Numbers come from each item's position,
 * so adding, deleting or moving an item renumbers everything after it automatically.
 */
function ListInput({ field: f, items, onChange }: { field: Field; items: Item[]; onChange: (v: Item[]) => void }) {
  const name = f.itemName || 'Item';
  const blank = () => Object.fromEntries((f.item || []).map(s => [s.key, ''])) as Item;
  const update = (i: number, key: string, v: string) => onChange(items.map((it, j) => (j === i ? { ...it, [key]: v } : it)));
  const move = (i: number, step: number) => {
    const j = i + step;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };
  const remove = async (i: number) => {
    const title = items[i][f.item?.[0]?.key || ''] || '';
    const ok = await confirmAction({
      title: `Delete ${name.toLowerCase()} ${i + 1}?`,
      message: `${title ? `"${title}" will be removed. ` : ''}${i < items.length - 1 ? `The ${name.toLowerCase()}s after it move up one number. ` : ''}Nothing changes on the website until you save.`,
      confirmLabel: 'Delete', tone: 'danger',
    });
    if (ok) onChange(items.filter((_, j) => j !== i));
  };
  const add = () => {
    onChange([...items, blank()]);
    setTimeout(() => document.getElementById(`${f.key}-${items.length}-0`)?.focus(), 30);
  };
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3 mb-4">
        <h2 className="h4">{f.label}</h2>
        <span className="text-sm text-ink-soft num">{items.length} {items.length === 1 ? name.toLowerCase() : `${name.toLowerCase()}s`}</span>
      </div>
      <ol className="space-y-3">
        {items.map((it, i) => (
          <li key={i} className="rounded-2xl border border-line p-4 sm:p-5">
            <div className="flex items-center justify-between gap-3 mb-3">
              <p className="font-display font-semibold text-lg min-w-0 truncate"><span className="num text-red-deep">{i + 1}.</span> <span className="text-ink-soft">{it[f.item?.[0]?.key || ''] || `New ${name.toLowerCase()}`}</span></p>
              <div className="flex shrink-0">
                <button type="button" className="icon-btn" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move ${name.toLowerCase()} ${i + 1} up`}><ArrowUp size={18} aria-hidden="true" /></button>
                <button type="button" className="icon-btn" onClick={() => move(i, 1)} disabled={i === items.length - 1} aria-label={`Move ${name.toLowerCase()} ${i + 1} down`}><ArrowDown size={18} aria-hidden="true" /></button>
                <button type="button" className="icon-btn text-red-deep" onClick={() => remove(i)} aria-label={`Delete ${name.toLowerCase()} ${i + 1}`}><Trash2 size={18} aria-hidden="true" /></button>
              </div>
            </div>
            <div className="grid gap-3">
              {(f.item || []).map((sub, k) => (
                <label key={sub.key} className="block">
                  <span className="label">{sub.label}</span>
                  {sub.type === 'textarea'
                    ? <textarea id={`${f.key}-${i}-${k}`} className="field" rows={Math.min(12, Math.max(3, (it[sub.key] || '').split('\n').length + 1))} value={it[sub.key] || ''} maxLength={sub.max} onChange={e => update(i, sub.key, e.target.value)} />
                    : <input id={`${f.key}-${i}-${k}`} className="field" value={it[sub.key] || ''} maxLength={sub.max} onChange={e => update(i, sub.key, e.target.value)} />}
                </label>
              ))}
            </div>
          </li>
        ))}
      </ol>
      <button type="button" className="btn btn-outline mt-4" onClick={add}> Add {name.toLowerCase()} <span className="num">{items.length + 1}</span></button>
    </div>
  );
}
