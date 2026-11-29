import { useEffect, useState } from 'react';
import { doc, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { DEFAULTS, SCHEMAS, type PageContent, type PageId } from './schema';

// One live listener per page, shared by every component that shows it.
const cache = new Map<PageId, PageContent>();
const listeners = new Map<PageId, Set<(c: PageContent) => void>>();
const started = new Set<PageId>();

/** Keeps only fields the page actually has, of the right kind, so stray data never renders. */
export function clean(id: PageId, saved: Record<string, unknown> | undefined): PageContent {
  const out: PageContent = { ...DEFAULTS[id] };
  const schema = SCHEMAS.find(s => s.id === id)!;
  if (!saved) return out;
  for (const f of schema.fields) {
    const v = saved[f.key];
    if (v === undefined || v === null) continue;
    if (f.type === 'boolean' && typeof v === 'boolean') out[f.key] = v;
    else if (f.type === 'images' && Array.isArray(v)) out[f.key] = v.filter((x): x is string => typeof x === 'string');
    else if (f.type === 'list' && Array.isArray(v)) {
      out[f.key] = v.filter(x => x && typeof x === 'object').map(x => {
        const item: Record<string, string> = {};
        for (const sub of f.item || []) item[sub.key] = typeof (x as Record<string, unknown>)[sub.key] === 'string' ? (x as Record<string, string>)[sub.key] : '';
        return item;
      });
    } else if (typeof v === 'string' && ['text', 'textarea', 'image'].includes(f.type)) out[f.key] = v;
  }
  return out;
}

function start(id: PageId) {
  if (started.has(id)) return;
  started.add(id);
  onSnapshot(doc(db, 'content', id), snap => {
    const value = clean(id, snap.data() as Record<string, unknown> | undefined);
    cache.set(id, value);
    listeners.get(id)?.forEach(l => l(value));
  }, () => { /* offline or blocked: keep showing defaults */ });
}

export function useContent<T extends PageContent = PageContent>(id: PageId): T {
  const [value, setValue] = useState<PageContent>(() => cache.get(id) || DEFAULTS[id]);
  useEffect(() => {
    start(id);
    if (!listeners.has(id)) listeners.set(id, new Set());
    const set = listeners.get(id)!;
    set.add(setValue);
    const cached = cache.get(id);
    if (cached) setValue(cached);
    return () => { set.delete(setValue); };
  }, [id]);
  return value as T;
}

export async function saveContent(id: PageId, value: PageContent, uid: string) {
  await setDoc(doc(db, 'content', id), { ...value, updatedAt: serverTimestamp(), updatedBy: uid });
}

export const str = (c: PageContent, k: string) => (typeof c[k] === 'string' ? (c[k] as string) : '');
export const list = (c: PageContent, k: string) => (Array.isArray(c[k]) ? (c[k] as Record<string, string>[]) : []);
export const imgs = (c: PageContent, k: string) => (Array.isArray(c[k]) ? (c[k] as string[]).filter(x => typeof x === 'string') : []);
