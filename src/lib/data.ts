import { useEffect, useState } from 'react';
import { onSnapshot, type DocumentData, type Query } from 'firebase/firestore';
import { deleteObject, getDownloadURL, ref, uploadBytesResumable } from 'firebase/storage';
import { storage } from './firebase';
import { isCloudinaryPath } from './cloudinary';

export interface Live<T> { data: T[]; loading: boolean; error: string | null }

/** Live list from a Firestore query. Pass null to wait (for example until signed in). */
export function useLive<T>(q: Query<DocumentData> | null, deps: unknown[]): Live<T> {
  const [state, setState] = useState<Live<T>>({ data: [], loading: true, error: null });
  useEffect(() => {
    if (!q) { setState({ data: [], loading: true, error: null }); return; }
    setState(s => ({ ...s, loading: true }));
    return onSnapshot(q,
      snap => setState({ data: snap.docs.map(d => ({ id: d.id, ...d.data() }) as T), loading: false, error: null }),
      err => setState({ data: [], loading: false, error: err.code === 'permission-denied' ? 'You do not have access to this.' : 'Could not load. Check your connection.' }),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return state;
}

export const MB = 1024 * 1024;

export const FILE_RULES = {
  pdf: { types: ['application/pdf'], max: 20 * MB, label: 'PDF up to 20 MB' },
  image: { types: ['image/jpeg', 'image/png', 'image/webp'], max: 8 * MB, label: 'JPG, PNG or WebP up to 8 MB' },
  pop: { types: ['application/pdf', 'image/jpeg', 'image/png'], max: 5 * MB, label: 'PDF, JPG or PNG up to 5 MB' },
} as const;

/** Checks a chosen file against a rule; returns a message, or null when it is fine. */
export function checkFile(file: File, rule: keyof typeof FILE_RULES): string | null {
  const r = FILE_RULES[rule];
  if (!(r.types as readonly string[]).includes(file.type)) return `That file type is not allowed. Use a ${r.label}.`;
  if (file.size > r.max) return `That file is too large. Use a ${r.label}.`;
  if (file.size === 0) return 'That file is empty.';
  return null;
}

const safeName = (name: string) => name.toLowerCase().replace(/\.[a-z0-9]+$/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'file';
const ext = (file: File) => ({ 'application/pdf': 'pdf', 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' } as Record<string, string>)[file.type] || 'bin';

/** Uploads to Storage under folder/, reporting progress (0 to 1). Returns path and public URL. */
export function uploadFile(folder: string, file: File, onProgress?: (p: number) => void, withUrl = true): Promise<{ path: string; url: string }> {
  const path = `${folder}/${Date.now().toString(36)}-${safeName(file.name)}.${ext(file)}`;
  const task = uploadBytesResumable(ref(storage, path), file, {
    contentType: file.type,
    contentDisposition: file.type === 'application/pdf' ? `inline; filename="${safeName(file.name)}.pdf"` : undefined,
    cacheControl: folder.startsWith('pop/') ? 'private, max-age=0' : 'public, max-age=86400',
  });
  return new Promise((resolve, reject) => {
    task.on('state_changed',
      s => onProgress?.(s.totalBytes ? s.bytesTransferred / s.totalBytes : 0),
      reject,
      async () => resolve({ path, url: withUrl ? await getDownloadURL(task.snapshot.ref) : '' }),
    );
  });
}

export async function removeFile(path?: string) {
  // Cloudinary photos can only be deleted from the Cloudinary console (unsigned uploads cannot delete).
  if (!path || isCloudinaryPath(path)) return;
  await deleteObject(ref(storage, path)).catch(err => {
    if (err?.code !== 'storage/object-not-found') throw err;
  });
}

export function storageMessage(err: unknown): string {
  const code = (err as { code?: string })?.code || '';
  if (code.includes('unauthorized')) return 'Upload refused. Check the file type and size, and that you are signed in.';
  if (code.includes('quota') || code.includes('bucket-not-found') || code.includes('project-not-found')) return 'File storage is not switched on for this site yet. Ask the administrator (see README, "File storage").';
  if (code.includes('canceled')) return 'Upload cancelled.';
  if (code.includes('retry-limit')) return 'The upload got no answer from file storage. Check your connection; if it keeps happening, file storage may not be switched on in Firebase (see README, "File storage").';
  if (code.includes('network')) return 'The connection dropped during the upload. Try again.';
  return 'The upload did not finish. Please try again.';
}

export const fileSize = (n: number) => (n >= MB ? `${(n / MB).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

/** A short registration number that doubles as the payment reference, e.g. TMF26-7KQ4X. */
export function newReference(year: number) {
  const alphabet = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'; // no 0/O or 1/I confusion
  const bytes = crypto.getRandomValues(new Uint8Array(5));
  return `TMF${String(year).slice(-2)}-${Array.from(bytes, b => alphabet[b % alphabet.length]).join('')}`;
}

export const formatDate = (iso: string) => {
  const d = new Date(`${iso}T12:00:00`);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString('en-ZA', { day: 'numeric', month: 'long', year: 'numeric' });
};

export const formatStamp = (t?: { toDate?: () => Date } | null) =>
  t?.toDate ? t.toDate().toLocaleString('en-ZA', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';

/** Seasons to choose from: 2024 (the first season) to next year, newest first. */
export function seasonOptions(extra?: number) {
  const last = Math.max(new Date().getFullYear() + 1, extra || 0);
  return Array.from({ length: last - 2024 + 1 }, (_, i) => last - i);
}

/** Loads a picture shipped with the site as a File, so it can be uploaded to storage. */
export async function bundledFile(url: string, name: string): Promise<File> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Could not load ${name}`);
  const blob = await res.blob();
  return new File([blob], `${name}.webp`, { type: blob.type || 'image/webp' });
}

/** A notice's send time, e.g. "30 Nov 2026, 09:40". */
export function formatWhen(iso: string) {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleString('en-ZA', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}
