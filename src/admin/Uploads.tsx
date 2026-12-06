import { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Trash2 } from 'lucide-react';
import { checkFile, FILE_RULES, storageMessage } from '../lib/data';
import { uploadToCloudinary } from '../lib/cloudinary';
import { toast } from '../services/toast';
import { resolveImg } from '../content/photos';

/** Shrinks big photos in the browser before upload (max 2000px, JPEG/WebP), so pages stay fast. */
export async function downscale(file: File, max = 2000): Promise<File> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return file;
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
    if (scale === 1 && file.size < 900 * 1024) return file;
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext('2d')!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const keepAlpha = file.type === 'image/png';
    const type = keepAlpha ? 'image/png' : 'image/jpeg';
    const blob = await new Promise<Blob | null>(r => canvas.toBlob(r, type, 0.85));
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.\w+$/, keepAlpha ? '.png' : '.jpg'), { type });
  } catch {
    return file;
  }
}

/** Uploads a photo to Cloudinary, into tmf-nce/<folder> (e.g. tmf-nce/events). */
export async function uploadImage(folder: string, file: File, onProgress?: (p: number) => void) {
  const problem = checkFile(file, 'image');
  if (problem) throw Object.assign(new Error(problem), { friendly: problem });
  return uploadToCloudinary(folder, await downscale(file), onProgress);
}

export function uploadError(err: unknown) {
  return (err as { friendly?: string }).friendly || storageMessage(err);
}

/** Pick-a-photo button with progress. Calls onDone with the public URL. */
export function ImageButton({ folder, onDone, label = 'Upload photo', multiple = false, className = 'btn btn-outline btn-sm' }: {
  folder: string; onDone: (url: string, path: string) => void | Promise<void>; label?: string; multiple?: boolean; className?: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<string | null>(null);
  const run = async (files: FileList) => {
    const list = Array.from(files);
    for (let i = 0; i < list.length; i++) {
      try {
        const { url, path } = await uploadImage(folder, list[i], p => setProgress(`${list.length > 1 ? `${i + 1}/${list.length} · ` : ''}${Math.round(p * 100)}%`));
        await onDone(url, path);
      } catch (err) {
        toast.error(`${list[i].name}: ${uploadError(err)}`);
      }
    }
    setProgress(null);
    if (input.current) input.current.value = '';
  };
  return (
    <>
      <input ref={input} type="file" accept={FILE_RULES.image.types.join(',')} multiple={multiple} className="sr-only" onChange={e => e.target.files?.length && run(e.target.files)} disabled={progress !== null} tabIndex={-1} />
      <button type="button" className={className} onClick={() => input.current?.click()} disabled={progress !== null}>{progress ? <span className="num">Uploading {progress}</span> : label}
      </button>
    </>
  );
}

/** One photo field: preview, replace, remove. */
export function ImageField({ value, onChange, folder }: { value: string; onChange: (url: string) => void; folder: string }) {
  return (
    <div className="flex flex-row gap-4 items-center">
      <div className="frame w-32 sm:w-40 aspect-[4/3] shrink-0 flex items-center justify-center">
        {value ? <img src={resolveImg(value)} alt="" className="w-full h-full object-cover" /> : <span className="text-sm text-ink-soft">No photo</span>}
      </div>
      <div className="even-row sm-natural">
        <ImageButton folder={folder} onDone={url => onChange(url)} label={value ? 'Replace photo' : 'Upload photo'} />
        {value && <button type="button" className="btn btn-danger btn-sm" onClick={() => onChange('')}>Remove</button>}
      </div>
    </div>
  );
}

/** Several photos, in order (for the home slideshow). */
export function ImagesField({ value, onChange, folder }: { value: string[]; onChange: (urls: string[]) => void; folder: string }) {
  const move = (i: number, step: number) => {
    const next = [...value];
    const j = i + step;
    if (j < 0 || j >= next.length) return;
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };
  // Uploads finish one by one; keep a running list so none overwrite each other.
  const latest = useRef(value);
  latest.current = value;
  return (
    <div>
      {value.length > 0 && (
        <ul className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3 mb-4">
          {value.map((url, i) => (
            <li key={url + i} className="frame relative aspect-[4/3]">
              <img src={resolveImg(url)} alt="" className="w-full h-full object-cover" />
              <span className="absolute top-2 left-2 chip bg-black/60 text-white num">{i + 1}</span>
              <div className="absolute bottom-0 inset-x-0 p-1.5 flex justify-between bg-gradient-to-t from-black/60 to-transparent text-white">
                <span className="flex">
                  <button type="button" className="icon-btn !w-9 !h-9" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move photo ${i + 1} earlier`}><ArrowLeft size={16} aria-hidden="true" /></button>
                  <button type="button" className="icon-btn !w-9 !h-9" onClick={() => move(i, 1)} disabled={i === value.length - 1} aria-label={`Move photo ${i + 1} later`}><ArrowRight size={16} aria-hidden="true" /></button>
                </span>
                <button type="button" className="icon-btn !w-9 !h-9" onClick={() => onChange(value.filter((_, j) => j !== i))} aria-label={`Remove photo ${i + 1}`}><Trash2 size={16} aria-hidden="true" /></button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <ImageButton folder={folder} multiple label="Add photos" onDone={url => { latest.current = [...latest.current, url]; onChange(latest.current); }} />
    </div>
  );
}
