import { img } from '../content/photos';

const base = import.meta.env.BASE_URL;
export const LOGO = `${base}brand/logo.webp`;

export function Logo({ className = 'h-12 w-auto' }: { className?: string }) {
  return (
    <img
      src={`${base}brand/logo-sm.webp`}
      srcSet={`${base}brand/logo-sm.webp 240w, ${LOGO} 480w`}
      sizes="(min-width: 640px) 120px, 100px"
      alt="Tiro Mpane Foundation National Choral Eisteddfod"
      width={480}
      height={410}
      className={className}
      decoding="async"
    />
  );
}

/** A photo, or a calm sand frame with the logo while no photo has been uploaded yet. */
export function Photo({ src, alt, className = '', sizes, eager = false }: { src?: string; alt: string; className?: string; sizes?: string; eager?: boolean }) {
  if (!src) {
    return (
      <div className={`bg-sand flex items-center justify-center ${className}`} role="img" aria-label={alt || 'Photo to come'}>
        <img src={LOGO} alt="" className="w-2/5 max-w-40 opacity-20 grayscale" />
      </div>
    );
  }
  return <img {...img(src, sizes)} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" className={`object-cover ${className}`} />;
}
