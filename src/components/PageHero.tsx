import { img } from '../content/photos';

/**
 * Header of every inner page: a rounded photo band inset from the edges with the title
 * at its foot. Without a photo it is a dark band. Title only, no subtitle.
 */
export function PageHero({ title, image }: { title: string; image?: string }) {
  return (
    <header className="px-3 sm:px-4 pt-3">
      <div className="relative overflow-hidden rounded-[1.75rem] bg-charcoal text-white min-h-[13rem] sm:min-h-[16rem] md:min-h-[20rem] flex items-end">
        {image && (
          <>
            <img {...img(image)} alt="" fetchPriority="high" decoding="async" className="absolute inset-0 w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/10" aria-hidden="true" />
          </>
        )}
        <div className="relative w-full container-page pb-8 md:pb-12 pt-20 hero-rise">
          <h1 className="display text-[2rem] sm:text-5xl md:text-6xl max-w-4xl">{title}</h1>
        </div>
      </div>
    </header>
  );
}
