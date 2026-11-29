import { Newspaper } from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { useLive } from '../lib/data';
import { qPublishedNews } from '../lib/queries';
import type { NewsPost } from '../lib/types';
import { NewsCard } from './Home';
import { useTitle } from '../lib/useTitle';

export default function News() {
  useTitle('News');
  const news = useLive<NewsPost>(qPublishedNews(), []);
  return (
    <>
      <PageHero title="News and updates" />
      <section className="section container-page">
        {news.loading && <div className="grid gap-8 md:grid-cols-3">{[0, 1, 2].map(i => <div key={i} className="skeleton aspect-[4/5]" />)}</div>}
        {!news.loading && news.data.length === 0 && (
          <div className="panel text-center py-14">
            <Newspaper size={32} className="mx-auto text-ink-soft" aria-hidden="true" />
            <p className="h3 mt-4">No news yet</p>
            <p className="text-ink-soft mt-2">Announcements and results will be posted here.</p>
          </div>
        )}
        <div className="grid gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
          {news.data.map(p => <NewsCard key={p.id} post={p} />)}
        </div>
      </section>
    </>
  );
}
