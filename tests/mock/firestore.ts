// In-memory stand-in for firebase/firestore, for browser checks only (vite --mode mock).
type Data = Record<string, any>;
const store: Record<string, Data> = (window as any).__seed || {};
(window as any).__store = store;
const subs = new Set<() => void>();
const notify = () => setTimeout(() => subs.forEach(f => f()), 0);
let auto = 0;
export class Timestamp { constructor(public ms: number) {} toMillis() { return this.ms; } toDate() { return new Date(this.ms); } }
export const serverTimestamp = () => new Timestamp(Date.now());
const fix = (d: Data): Data => { const o: Data = {}; for (const [k, v] of Object.entries(d)) o[k] = v && typeof v === 'object' && 'ms' in v ? new Timestamp(v.ms) : v; return o; };
export const initializeFirestore = () => ({});
export const persistentLocalCache = () => ({}); export const persistentMultipleTabManager = () => ({}); export const connectFirestoreEmulator = () => {};
export const doc = (_db: any, path: string, ...rest: string[]) => ({ path: [path, ...rest].join('/'), id: [path, ...rest].join('/').split('/').pop() });
export const collection = (_db: any, path: string) => ({ path, filters: [] as any[], order: null as any, lim: 0 });
export const where = (f: string, op: string, v: any) => ({ t: 'w', f, op, v });
export const orderBy = (f: string, dir = 'asc') => ({ t: 'o', f, dir });
export const limit = (n: number) => ({ t: 'l', n });
export const query = (c: any, ...cs: any[]) => ({ ...c, filters: cs.filter(x => x.t === 'w'), order: cs.find(x => x.t === 'o'), lim: cs.find(x => x.t === 'l')?.n || 0 });
const snapDoc = (path: string) => ({ id: path.split('/').pop(), exists: () => path in store, data: () => (store[path] ? { ...store[path] } : undefined) });
function run(q: any) {
  let docs = Object.keys(store).filter(p => p.startsWith(q.path + '/') && p.split('/').length === q.path.split('/').length + 1).map(snapDoc);
  for (const f of q.filters) docs = docs.filter(d => { const v = d.data()![f.f]; return f.op === '==' ? v === f.v : f.op === 'in' ? f.v.includes(v) : true; });
  if (q.order) { const k = q.order.f, s = q.order.dir === 'desc' ? -1 : 1; docs.sort((a, b) => { const x = a.data()![k], y = b.data()![k]; const xv = x?.ms ?? x, yv = y?.ms ?? y; return xv > yv ? s : xv < yv ? -s : 0; }); }
  if (q.lim) docs = docs.slice(0, q.lim);
  return { docs, empty: docs.length === 0 };
}
export function onSnapshot(target: any, next: any) {
  const fire = () => next('filters' in target ? run(target) : snapDoc(target.path));
  subs.add(fire); setTimeout(fire, 30);
  return () => subs.delete(fire);
}
export const getDoc = async (r: any) => snapDoc(r.path);
export const getDocs = async (q: any) => run(q);
export const setDoc = async (r: any, d: Data) => { store[r.path] = fix(d); notify(); };
export const addDoc = async (c: any, d: Data) => { const id = 'auto' + (++auto) + Date.now(); store[`${c.path}/${id}`] = fix(d); notify(); return { id }; };
export const updateDoc = async (r: any, d: Data) => { if (!store[r.path]) throw Object.assign(new Error('nf'), { code: 'not-found' }); store[r.path] = { ...store[r.path], ...fix(d) }; notify(); };
export const deleteDoc = async (r: any) => { delete store[r.path]; notify(); };
export const writeBatch = () => { const ops: (() => void)[] = []; return { update: (r: any, d: Data) => ops.push(() => { store[r.path] = { ...store[r.path], ...d }; }), commit: async () => { ops.forEach(o => o()); notify(); } }; };
export type DocumentData = Data; export type Query<T = Data> = T; export type Firestore = any;
