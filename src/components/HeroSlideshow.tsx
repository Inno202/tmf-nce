import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { Pause, Play } from 'lucide-react';
import { img } from '../content/photos';

const SLIDE_MS = 6000;
const reduced = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * Home page opener: real photos that cross-fade, with dots and a pause button. It pauses
 * on hover and focus and never moves for people who ask for reduced motion. With no photos
 * uploaded yet it is a deep indigo band, so the page still looks finished.
 */
export function HeroSlideshow({ images, children }: { images: string[]; children: ReactNode }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [autoplay, setAutoplay] = useState(false);
  useEffect(() => { setAutoplay(!reduced() && images.length > 1); }, [images.length]);
  useEffect(() => { if (index >= images.length) setIndex(0); }, [images.length, index]);

  const running = autoplay && !paused && !hovering;
  const next = useCallback(() => setIndex(i => (i + 1) % Math.max(images.length, 1)), [images.length]);
  useEffect(() => {
    if (!running) return;
    const t = window.setTimeout(next, SLIDE_MS);
    return () => window.clearTimeout(t);
  }, [running, index, next]);

  return (
    <section
      className="px-3 sm:px-4 pt-3"
      aria-roledescription="carousel"
      aria-label="Photographs from the Eisteddfod"
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      onFocus={() => setHovering(true)}
      onBlur={() => setHovering(false)}
    >
      <div className="relative overflow-hidden rounded-[1.75rem] bg-charcoal text-white min-h-[min(calc(100svh-6rem),46rem)] md:min-h-[max(34rem,calc(100svh-7rem))] flex items-end">
        {images.map((src, i) => (
          <div key={src + i} className="slide absolute inset-0" data-active={i === index} aria-hidden={i !== index}>
            <img {...img(src)} alt="" loading={i === 0 ? 'eager' : 'lazy'} {...(i === 0 ? { fetchPriority: 'high' as const } : {})} decoding="async" className="w-full h-full object-cover" />
          </div>
        ))}
        {images.length > 0 && (
          <>
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/40" aria-hidden="true" />
            <div className="absolute inset-0 bg-gradient-to-r from-black/45 via-transparent to-transparent" aria-hidden="true" />
          </>
        )}

        <div className="relative w-full container-page pb-24 md:pb-28 pt-28">{children}</div>

        {images.length > 1 && (
          <div className="absolute bottom-6 inset-x-0">
            <div className="container-page flex items-center gap-2">
              <ol className="flex items-center gap-1" aria-label="Choose a photo">
                {images.map((_, i) => (
                  <li key={i}>
                    <button type="button" onClick={() => setIndex(i)} aria-label={`Show photo ${i + 1} of ${images.length}`} aria-current={i === index} className="group w-8 h-11 flex items-center justify-center">
                      <span className={`block h-2.5 rounded-full transition-all duration-300 ${i === index ? 'w-7 bg-white' : 'w-2.5 bg-white/45 group-hover:bg-white/75'}`} />
                    </button>
                  </li>
                ))}
              </ol>
              {autoplay && (
                <button type="button" onClick={() => setPaused(p => !p)} aria-label={paused ? 'Play slideshow' : 'Pause slideshow'} className="icon-btn text-white/90 hover:bg-white/15">
                  {paused ? <Play size={18} aria-hidden="true" /> : <Pause size={18} aria-hidden="true" />}
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
