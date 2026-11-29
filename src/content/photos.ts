/**
 * Photos shipped with the site (public/photos). Each has a large (1600px) and a small
 * (800px, "-sm") WebP. Content stores them as "photos/name.webp"; uploads from the admin
 * area are full https links. resolveImg turns either into something an <img> can use.
 */
const BASE = import.meta.env.BASE_URL;

export const P = (name: string) => `photos/${name}.webp`;

export function resolveImg(src?: string): string {
  if (!src) return '';
  if (/^(https?:|data:|blob:)/.test(src)) return src;
  return BASE + src.replace(/^\//, '');
}

/** src + srcSet for an image; bundled photos get both sizes so phones load the small one. */
export function img(src: string | undefined, sizes = '100vw') {
  const url = resolveImg(src);
  if (url && src && !/^(https?:|data:|blob:)/.test(src) && url.endsWith('.webp')) {
    return { src: url, srcSet: `${url.replace(/\.webp$/, '-sm.webp')} 800w, ${url} 1600w`, sizes };
  }
  return { src: url };
}
