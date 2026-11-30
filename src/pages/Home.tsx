import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { HeroSlideshow } from '../components/HeroSlideshow';
import { Photo } from '../components/Brand';
import { useContent, str, list, imgs, registrationOpen } from '../content/store';
import { img, resolveImg } from '../content/photos';
import { withStarterNews, withStarterPhotos } from '../content/useStarter';
import { useLive, formatDate } from '../lib/data';
import { qPhotos, qPublishedNews, qSponsors } from '../lib/queries';
import type { NewsPost, Photo as PhotoT, Sponsor } from '../lib/types';
import { AccentTitle, Eyebrow, RichText, safeUrl } from '../lib/text';
import { useTitle } from '../lib/useTitle';
import { lightbox } from '../services/lightbox';

export default function Home() {
  useTitle();
  const c = useContent('home');
  const reg = useContent('registration');
  const news = withStarterNews(useLive<NewsPost>(qPublishedNews(3), []), 3);
  const photos = withStarterPhotos(useLive<PhotoT>(qPhotos(6), []), 6);
  const sponsors = useLive<Sponsor>(qSponsors(), []);
  const open = registrationOpen(reg);
  const intro = str(c, 'introImage');

  return (
    <>
      <HeroSlideshow images={imgs(c, 'heroImages')}>
        <div className="max-w-3xl hero-rise">
          <h1 className="statement text-[2.5rem] leading-[1.08] sm:text-6xl lg:text-7xl"><AccentTitle text={str(c, 'heroTitle')} /></h1>
          {str(c, 'heroText') && <p className="mt-5 text-lg sm:text-xl text-white/85 max-w-xl">{str(c, 'heroText')}</p>}
          <div className="mt-9 flex flex-col sm:flex-row gap-3">
            <Link to="/register" className="btn btn-primary">{open ? 'Register your choir' : 'Registration'} <ArrowRight size={18} className="btn-arrow" aria-hidden="true" /></Link>
            <Link to="/prescribed-music" className="btn btn-ghost-light">Prescribed music</Link>
          </div>
        </div>
      </HeroSlideshow>

      {/* Welcome */}
      <section className="section container-page grid gap-10 lg:grid-cols-12 lg:gap-16 items-center">
        <div className={intro ? 'lg:col-span-6' : 'lg:col-span-8'}>
          <Eyebrow>Who we are</Eyebrow>
          <h2 className="statement text-3xl sm:text-4xl"><AccentTitle text={str(c, 'introTitle')} /></h2>
          <RichText text={str(c, 'introText')} className="prose-tmf mt-6 lead" />
          <dl className="mt-10 grid grid-cols-3 gap-4 border-t border-line pt-8">
            {list(c, 'stats').map((s, i) => (
              <div key={i}>
                <dt className="sr-only">{s.label}</dt>
                <dd className="font-display font-bold num text-3xl sm:text-4xl text-ink">{s.value}</dd>
                <dd className="text-sm text-ink-soft mt-1.5 leading-snug">{s.label}</dd>
              </div>
            ))}
          </dl>
          <Link to="/about" className="text-link mt-8">Find out more <ArrowRight size={16} aria-hidden="true" /></Link>
        </div>
        {intro && (
          <div className="lg:col-span-6 frame aspect-[4/3] lg:aspect-[4/5] group">
            <Photo src={intro} alt="A conductor leads his choir at the Eisteddfod" sizes="(min-width: 1024px) 50vw, 100vw" className="w-full h-full zoom-photo" />
          </div>
        )}
      </section>

      {/* Highlights */}
      <section className="bg-white border-y border-line">
        <div className="container-page section">
          <Eyebrow>A celebration of music brilliance</Eyebrow>
          <h2 className="h2 max-w-3xl"><AccentTitle text={str(c, 'highlightsTitle')} /></h2>
          <ul className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
            {list(c, 'highlights').map((h, i) => (
              <li key={i} className="border-t-2 border-ink pt-5">
                <h3 className="h3">{h.title}</h3>
                <p className="mt-2 text-ink-soft">{h.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Milestones */}
      <section className="section container-page">
        <Eyebrow>Milestones of excellence</Eyebrow>
        <h2 className="h2 max-w-3xl"><AccentTitle text={str(c, 'journeyTitle')} /></h2>
        <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {list(c, 'journey').map((s, i) => (
            <li key={i} className="panel !p-7">
              <span className="num font-display font-semibold text-red-deep">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="h3 mt-3">{s.title}</h3>
              <p className="mt-2 text-ink-soft">{s.text}</p>
            </li>
          ))}
        </ol>
        {str(c, 'journeyText') && <RichText text={str(c, 'journeyText')} className="prose-tmf mt-10 lead max-w-3xl" />}
      </section>

      {/* Gallery */}
      {photos.data.length > 0 && (
        <section className="pb-16 md:pb-24 container-page">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="max-w-3xl"><Eyebrow>Gallery highlights</Eyebrow><h2 className="h2"><AccentTitle text={str(c, 'galleryTitle')} /></h2>{str(c, 'galleryText') && <p className="mt-4 text-ink-soft text-lg">{str(c, 'galleryText')}</p>}</div>
            <Link to="/gallery" className="text-link shrink-0">View the gallery <ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
          <ul className="mt-8 grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
            {photos.data.map((p, i) => (
              <li key={p.id}>
                <button type="button" className="group frame block w-full aspect-[4/3]" onClick={() => lightbox.open(photos.data.map(x => ({ src: resolveImg(x.url), alt: x.caption })), i)} aria-label={`Open photo: ${p.caption || 'Eisteddfod photo'}`}>
                  <img {...img(p.url, '(min-width: 768px) 33vw, 50vw')} alt={p.caption} loading="lazy" decoding="async" className="w-full h-full object-cover zoom-photo" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* News */}
      {news.data.length > 0 && (
        <section className="bg-white border-y border-line">
          <div className="container-page section">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="max-w-3xl"><Eyebrow>News</Eyebrow><h2 className="h2"><AccentTitle text={str(c, 'newsTitle')} /></h2>{str(c, 'newsText') && <p className="mt-4 text-ink-soft text-lg">{str(c, 'newsText')}</p>}</div>
              <Link to="/news" className="text-link shrink-0">All news <ArrowRight size={16} aria-hidden="true" /></Link>
            </div>
            <div className="mt-10 grid gap-x-6 gap-y-10 md:grid-cols-3">
              {news.data.map(p => <NewsCard key={p.id} post={p} />)}
            </div>
          </div>
        </section>
      )}

      {/* Sponsors */}
      {sponsors.data.length > 0 && (
        <section className="section container-page">
          <div className="text-center"><Eyebrow>Our sponsors and partners</Eyebrow></div>
          <ul className="mt-8 flex flex-wrap items-center justify-center gap-x-12 gap-y-8">
            {sponsors.data.map(s => {
              const inner = s.logo ? <img src={s.logo} alt={s.name} loading="lazy" className="h-14 w-auto max-w-40 object-contain" /> : <span className="font-display font-semibold text-lg text-ink">{s.name}</span>;
              const url = s.website ? safeUrl(s.website) : undefined;
              return <li key={s.id}>{url ? <a href={url} target="_blank" rel="noopener noreferrer">{inner}</a> : inner}</li>;
            })}
          </ul>
        </section>
      )}

      {/* Call to action */}
      <section className="container-page pt-16 md:pt-24">
        <div className="relative overflow-hidden rounded-[1.75rem] bg-charcoal text-white">
          {str(c, 'ctaImage') && (
            <>
              <img {...img(str(c, 'ctaImage'))} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/70 to-black/30" aria-hidden="true" />
            </>
          )}
          <div className="relative px-6 sm:px-10 lg:px-14 py-14 md:py-20 grid gap-8 md:grid-cols-12 md:items-end">
            <div className="md:col-span-8">
              <Eyebrow light>The stage is set, are you ready?</Eyebrow>
              <h2 className="statement text-3xl sm:text-4xl lg:text-5xl"><AccentTitle text={str(c, 'ctaTitle')} /></h2>
              <RichText text={open ? str(c, 'ctaText') : str(reg, 'closedText')} className="prose-tmf mt-4 text-lg text-white/85 max-w-2xl" />
              {open && str(reg, 'closes') && <p className="mt-3 text-white/85">Registration closes <span className="num">{str(reg, 'closes')}</span>.</p>}
            </div>
            <div className="md:col-span-4 md:text-right">
              <Link to="/register" className="btn btn-light">{open ? 'Register your choir' : 'Registration'} <ArrowRight size={18} className="btn-arrow" aria-hidden="true" /></Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export function NewsCard({ post }: { post: NewsPost }) {
  return (
    <article className="group">
      <Link to={`/news/${post.id}`} className="block">
        <NewsImage src={post.image} />
        <p className="num text-sm text-ink-soft mt-5">{formatDate(post.date)}</p>
        <h3 className="h3 mt-1.5 group-hover:text-red-deep transition-colors line-clamp-3">{post.title}</h3>
        <p className="mt-2 text-ink-soft line-clamp-3">{post.summary}</p>
      </Link>
    </article>
  );
}

/** Photos fill the frame; posters and line-ups (squarer images) are shown whole on dark. */
function NewsImage({ src }: { src?: string }) {
  const [whole, setWhole] = useState(false);
  if (!src) return <div className="frame aspect-[4/3]"><Photo alt="" className="w-full h-full" /></div>;
  return (
    <div className={`frame aspect-[4/3] ${whole ? '!bg-ink' : ''}`}>
      <img
        {...img(src, '(min-width: 768px) 33vw, 100vw')}
        alt=""
        loading="lazy"
        decoding="async"
        onLoad={e => { const i = e.currentTarget; if (i.naturalWidth / i.naturalHeight < 1.25) setWhole(true); }}
        className={`w-full h-full zoom-photo ${whole ? 'object-contain' : 'object-cover'}`}
      />
    </div>
  );
}
