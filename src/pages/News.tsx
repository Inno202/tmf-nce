import { PageHero } from '../components/PageHero';
import { useLive } from '../lib/data';
import { qPublishedNews } from '../lib/queries';
import type { NewsPost } from '../lib/types';
import { withStarterNews } from '../content/useStarter';
import { NewsCard } from './Home';
import { useTitle } from '../lib/useTitle';

export default function News() {
  useTitle('News');
  const news = withStarterNews(useLive<NewsPost>(qPublishedNews(), []));
  return (
    <>
      <PageHero title="News and updates" image="photos/stage-black.webp" />
      <section className="section container-page">
        {news.loading && <div className="grid gap-8 md:grid-cols-3">{[0, 1, 2].map(i => <div key={i} className="skeleton aspect-[4/5]" />)}</div>}
        <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {news.data.map(p => <NewsCard key={p.id} post={p} />)}
        </div>
      </section>
    </>
  );
}
