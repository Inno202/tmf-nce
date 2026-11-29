import { Link } from 'react-router-dom';
import { ArrowRight, Music } from 'lucide-react';
import { HeroSlideshow } from '../components/HeroSlideshow';
import { Photo } from '../components/Brand';
import { useContent, str, list, imgs } from '../content/store';
import { useLive, formatDate } from '../lib/data';
import { qPhotos, qPublishedNews, qSponsors } from '../lib/queries';
import type { NewsPost, Photo as PhotoT, Sponsor } from '../lib/types';
import { AccentTitle, RichText, safeUrl } from '../lib/text';
import { useTitle } from '../lib/useTitle';
import { lightbox } from '../services/lightbox';

export default function Home() {
  useTitle();
  const c = useContent('home');
  const reg = useContent('registration');
  const news = useLive<NewsPost>(qPublishedNews(3), []);
  const photos = useLive<PhotoT>(qPhotos(6), []);
  const sponsors = useLive<Sponsor>(qSponsors(), []);
  const open = reg.open === true;

  return (
    <>
      <HeroSlideshow images={imgs(c, 'heroImages')}>
        <div className="max-w-4xl hero-rise">
          <h1 className="display text-[3.2rem] leading-[0.98] sm:text-7xl lg:text-8xl"><AccentTitle text={str(c, 'heroTitle')} soft /></h1>
          <p className="mt-6 text-lg sm:text-xl text-white/85 max-w-2xl">{str(c, 'heroText')}</p>
          <div className="mt-9 flex flex-col sm:flex-row gap-3">
            <Link to="/register" className="btn btn-primary">{open ? 'Register your choir' : 'Registration'} <ArrowRight size={18} className="btn-arrow" aria-hidden="true" /></Link>
            <Link to="/song-list" className="btn btn-ghost-light"><Music size={18} aria-hidden="true" /> Prescribed music</Link>
          </div>
        </div>
      </HeroSlideshow>

      {/* Welcome */}
      <section className="section container-page grid gap-12 lg:grid-cols-12 lg:gap-16 items-center">
        <div className={str(c, 'introImage') ? 'lg:col-span-6' : 'lg:col-span-8'}>
          <h2 className="h2"><AccentTitle text={str(c, 'introTitle')} /></h2>
          <RichText text={str(c, 'introText')} className="prose-tmf mt-6 text-lg text-ink-soft" />
          <dl className="mt-10 grid grid-cols-3 gap-4">
            {list(c, 'stats').map((s, i) => (
              <div key={i}>
                <dt className="sr-only">{s.label}</dt>
                <dd className="display num text-4xl sm:text-5xl text-ink">{s.value}</dd>
                <dd className="text-sm text-ink-soft mt-2 leading-snug">{s.label}</dd>
              </div>
            ))}
          </dl>
          <Link to="/about" className="btn btn-outline mt-10">About the Eisteddfod <ArrowRight size={18} className="btn-arrow" aria-hidden="true" /></Link>
        </div>
        {str(c, 'introImage') && (
          <div className="lg:col-span-6 frame aspect-[4/5] sm:aspect-[5/4] lg:aspect-[4/5] group">
            <Photo src={str(c, 'introImage')} alt="Choir performing at the Eisteddfod" className="w-full h-full zoom-photo" />
          </div>
        )}
      </section>

      {/* Why take part */}
      <section className="px-3 sm:px-4">
        <div className="rounded-[2rem] bg-indigo-deep text-white section">
          <div className="container-page">
            <h2 className="h2 max-w-3xl">Why your choir <span className="text-red-soft">belongs here</span></h2>
            <ul className="mt-12 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {list(c, 'highlights').map((h, i) => (
                <li key={i} className="border-t border-white/15 pt-6">
                  <span className="num font-display text-red-soft text-lg">{String(i + 1).padStart(2, '0')}</span>
                  <h3 className="h3 mt-2">{h.title}</h3>
                  <p className="mt-3 text-white/75">{h.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* The journey */}
      <section className="section container-page">
        <h2 className="h2 max-w-3xl"><AccentTitle text={str(c, 'journeyTitle')} /></h2>
        <ol className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {list(c, 'journey').map((s, i) => (
            <li key={i} className="panel !p-7 flex flex-col">
              <span className="w-11 h-11 rounded-full bg-red text-white flex items-center justify-center font-display text-lg num" aria-hidden="true">{i + 1}</span>
              <h3 className="h3 mt-6">{s.title}</h3>
              <p className="mt-3 text-ink-soft">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* News */}
      {(news.loading || news.data.length > 0) && (
        <section className="pb-16 md:pb-24 container-page">
          <div className="flex items-end justify-between gap-6">
            <h2 className="h2">Latest <span className="text-red">news</span></h2>
            <Link to="/news" className="btn btn-outline btn-sm hidden sm:inline-flex">All news <ArrowRight size={16} className="btn-arrow" aria-hidden="true" /></Link>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {news.loading
              ? [0, 1, 2].map(i => <div key={i} className="skeleton aspect-[4/5]" />)
              : news.data.map(p => <NewsCard key={p.id} post={p} />)}
          </div>
          <Link to="/news" className="btn btn-outline mt-8 sm:hidden w-full">All news <ArrowRight size={16} className="btn-arrow" aria-hidden="true" /></Link>
        </section>
      )}

      {/* Gallery strip */}
      {photos.data.length > 0 && (
        <section className="pb-16 md:pb-24 container-page">
          <div className="flex items-end justify-between gap-6">
            <h2 className="h2">From the <span className="text-red">stage</span></h2>
            <Link to="/gallery" className="btn btn-outline btn-sm">Gallery <ArrowRight size={16} className="btn-arrow" aria-hidden="true" /></Link>
          </div>
          <ul className="mt-10 grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
            {photos.data.map((p, i) => (
              <li key={p.id}>
                <button type="button" className="group frame block w-full aspect-[4/3]" onClick={() => lightbox.open(photos.data.map(x => ({ src: x.url, alt: x.caption })), i)} aria-label={`Open photo: ${p.caption || 'Eisteddfod photo'}`}>
                  <img src={p.url} alt={p.caption} loading="lazy" decoding="async" className="w-full h-full object-cover zoom-photo" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Sponsors */}
      {sponsors.data.length > 0 && (
        <section className="pb-16 md:pb-24 container-page">
          <h2 className="font-display uppercase font-semibold tracking-wide text-ink-soft text-center">With thanks to our sponsors and partners</h2>
          <ul className="mt-8 flex flex-wrap items-center justify-center gap-x-12 gap-y-8">
            {sponsors.data.map(s => {
              const inner = s.logo ? <img src={s.logo} alt={s.name} loading="lazy" className="h-14 w-auto max-w-40 object-contain" /> : <span className="font-display uppercase text-xl text-ink">{s.name}</span>;
              const url = s.website ? safeUrl(s.website) : undefined;
              return <li key={s.id}>{url ? <a href={url} target="_blank" rel="noopener noreferrer">{inner}</a> : inner}</li>;
            })}
          </ul>
        </section>
      )}

      {/* Registration banner */}
      <section className="px-3 sm:px-4">
        <div className="relative overflow-hidden rounded-[2rem] bg-red text-white">
          {str(c, 'ctaImage') && (
            <>
              <img src={str(c, 'ctaImage')} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/55 to-black/20" aria-hidden="true" />
            </>
          )}
          <div className="relative container-page py-16 md:py-20 grid gap-8 md:grid-cols-12 md:items-end">
            <div className="md:col-span-8">
              <h2 className="h2">{open ? str(c, 'ctaTitle') : 'Registrations are closed'}</h2>
              <p className="mt-4 text-lg text-white/90 max-w-2xl">
                {open ? str(c, 'ctaText') : str(reg, 'closedText')}
                {open && str(reg, 'closes') && <> Closes <span className="num font-medium">{str(reg, 'closes')}</span>.</>}
              </p>
            </div>
            <div className="md:col-span-4 md:text-right">
              <Link to="/register" className="btn btn-light">{open ? 'Register now' : 'See registration'} <ArrowRight size={18} className="btn-arrow" aria-hidden="true" /></Link>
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
        <div className="frame aspect-[4/3]">
          <Photo src={post.image} alt="" className="w-full h-full zoom-photo" />
        </div>
        <p className="num text-sm text-ink-soft mt-5">{formatDate(post.date)}</p>
        <h3 className="h3 mt-2 group-hover:text-red-deep transition-colors">{post.title}</h3>
        <p className="mt-2 text-ink-soft line-clamp-3">{post.summary}</p>
      </Link>
    </article>
  );
}
