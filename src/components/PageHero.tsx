import { AccentTitle } from '../lib/text';

/**
 * Header of every inner page: a rounded photo band inset from the edges with the title
 * at its foot (last word in red). Without a photo it is a deep indigo band. Title only.
 */
export function PageHero({ title, image }: { title: string; image?: string }) {
  return (
    <header className="px-3 sm:px-4 pt-3">
      <div className="relative overflow-hidden rounded-[2rem] bg-indigo-deep text-white min-h-[14rem] md:min-h-[20rem] flex items-end">
        {image && (
          <>
            <img src={image} alt="" fetchPriority="high" decoding="async" className="absolute inset-0 w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/10" aria-hidden="true" />
          </>
        )}
        <div className="relative w-full container-page pb-8 md:pb-12 pt-20 hero-rise">
          <h1 className="display text-5xl sm:text-6xl md:text-7xl"><AccentTitle text={title} soft /></h1>
        </div>
      </div>
    </header>
  );
}
