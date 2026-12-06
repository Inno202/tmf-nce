/**
 * Photos are stored on Cloudinary (cloud "dpvkfc93p"), in the tmf-nce folder with one
 * subfolder per part of the site: tmf-nce/events, tmf-nce/gallery, tmf-nce/news,
 * tmf-nce/sponsors and tmf-nce/content/<page>.
 *
 * Uploads use the unsigned preset "tmf-nce", so no secret is needed in the browser.
 * The preset only allows image uploads. What a photo is attached to (and who may attach it)
 * is still decided by the database rules, which only accept links to this cloud.
 */
export const CLOUD_NAME = 'dpvkfc93p';
export const UPLOAD_PRESET = 'tmf-nce';
export const ROOT_FOLDER = 'tmf-nce';
const ENDPOINT = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`;

/** True for a Cloudinary public id (these cannot be deleted from the browser). */
export const isCloudinaryPath = (path?: string) => !!path && path.startsWith(`${ROOT_FOLDER}/`);

/** Serves the best format and quality for each browser (WebP/AVIF, compressed). */
export const optimised = (url: string) => url.replace('/image/upload/', '/image/upload/f_auto,q_auto/');

export function uploadToCloudinary(sub: string, file: File, onProgress?: (p: number) => void): Promise<{ url: string; path: string }> {
  const folder = `${ROOT_FOLDER}/${sub.replace(/^\/+|\/+$/g, '')}`;
  const body = new FormData();
  body.append('file', file);
  body.append('upload_preset', UPLOAD_PRESET);
  body.append('folder', folder);
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', ENDPOINT);
    xhr.timeout = 120000;
    xhr.upload.onprogress = e => { if (e.lengthComputable) onProgress?.(e.loaded / e.total); };
    const fail = (message: string) => reject(Object.assign(new Error(message), { friendly: message }));
    xhr.onerror = () => fail('The upload could not reach the photo service. Check your connection and try again.');
    xhr.ontimeout = () => fail('The upload took too long. Check your connection and try again.');
    xhr.onload = () => {
      let res: { secure_url?: string; public_id?: string; error?: { message?: string } } = {};
      try { res = JSON.parse(xhr.responseText); } catch { /* handled below */ }
      if (xhr.status >= 200 && xhr.status < 300 && res.secure_url && res.public_id) {
        resolve({ url: optimised(res.secure_url), path: res.public_id });
        return;
      }
      const why = res.error?.message || '';
      if (/preset/i.test(why)) fail('The photo service refused the upload: the "tmf-nce" upload preset is missing or not set to Unsigned in Cloudinary.');
      else if (/file size|too large/i.test(why)) fail('That photo is too large for the photo service.');
      else fail(why ? `The photo service refused the upload: ${why}` : 'The upload failed. Try again.');
    };
    xhr.send(body);
  });
}
