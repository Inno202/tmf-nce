import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { useContent, str, list } from '../content/store';
import { RichText, safeUrl } from '../lib/text';
import { useLive } from '../lib/data';
import { qCategories } from '../lib/queries';
import type { Category } from '../lib/types';
import { useTitle } from '../lib/useTitle';

export default function Rules() {
  useTitle('Rules and regulations');
  const c = useContent('rules');
  const cats = useLive<Category>(qCategories(), []);
  const pdf = safeUrl(str(c, 'rulesPdf'));
  const sections = list(c, 'sections');
  return (
    <>
      <PageHero title="Rules and regulations" image={str(c, 'heroImage')} />
      <section className="section container-page grid gap-12 lg:grid-cols-12">
        <aside className={`lg:col-span-4 min-w-0 ${str(c, 'intro') || pdf ? '' : 'hidden lg:block'}`}>
          <div className="lg:sticky lg:top-28 space-y-6">
            {str(c, 'intro') && <RichText text={str(c, 'intro')} className="prose-tmf text-lg text-ink-soft" />}
            {pdf && <a href={pdf} target="_blank" rel="noopener noreferrer" className="btn btn-primary"> Official rules (PDF)</a>}
            <nav aria-label="On this page" className="hidden lg:block">
              <ul className="border-l border-line">
                {str(c, 'definitions') && <li><a href="#definitions" className="block pl-4 py-1.5 text-ink-soft hover:text-ink -ml-px border-l border-transparent hover:border-ink">Definitions</a></li>}
                {sections.map((s, i) => <li key={i}><a href={`#rule-${i}`} className="block pl-4 py-1.5 text-ink-soft hover:text-ink -ml-px border-l border-transparent hover:border-ink"><span className="num">{i + 1}.</span> {s.title}</a></li>)}
                {cats.data.length > 0 && <li><a href="#categories" className="block pl-4 py-1.5 text-ink-soft hover:text-ink">Categories this season</a></li>}
              </ul>
            </nav>
          </div>
        </aside>
        <div className="lg:col-span-8 space-y-4 min-w-0">
          {str(c, 'definitions') && (
            <article id="definitions" className="panel scroll-mt-28">
              <h2 className="h3 text-3xl">Definitions</h2>
              <RichText text={str(c, 'definitions')} className="prose-tmf mt-4 text-ink-soft" />
            </article>
          )}
          {sections.map((s, i) => (
            <article key={i} id={`rule-${i}`} className="panel scroll-mt-28">
              <h2 className="h3 text-3xl flex gap-3"><span className="num text-red-deep shrink-0">{i + 1}.</span><span>{s.title}</span></h2>
              <RichText text={s.text} className="prose-tmf mt-4 text-ink-soft" />
            </article>
          ))}
          {str(c, 'declaration') && (
            <article id="declaration" className="panel scroll-mt-28">
              <h2 className="h3 text-3xl">Declaration</h2>
              <RichText text={str(c, 'declaration')} className="prose-tmf mt-4 text-ink-soft" />
            </article>
          )}
          {cats.data.length > 0 && (
            <article id="categories" className="panel scroll-mt-28">
              <h2 className="h3 text-3xl">Categories this season</h2>
              <ul className="mt-6 divide-y divide-line sm:grid sm:grid-cols-[max-content_1fr] sm:gap-x-10">
                {cats.data.map(cat => (
                  <li key={cat.id} className="py-4 grid gap-y-1 gap-x-10 sm:col-span-2 sm:grid-cols-subgrid sm:items-baseline">
                    <span className="font-display font-semibold text-lg break-words">{cat.name}</span>
                    <span className="text-ink-soft">{cat.description}{cat.maxChoristers ? <> Up to <span className="num">{cat.maxChoristers}</span> choristers.</> : null}</span>
                  </li>
                ))}
              </ul>
            </article>
          )}
          <div className="pt-6 even-row sm-natural">
            <Link to="/register" className="btn btn-primary">Register your choir <ArrowRight size={18} className="btn-arrow" aria-hidden="true" /></Link>
            <Link to="/prescribed-music" className="btn btn-outline">Prescribed music</Link>
          </div>
        </div>
      </section>
    </>
  );
}
