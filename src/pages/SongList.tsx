import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PageHero } from '../components/PageHero';
import { useLive, fileSize } from '../lib/data';
import { qCategories, qPublishedSheets } from '../lib/queries';
import type { Category, Sheet } from '../lib/types';
import { useTitle } from '../lib/useTitle';
import { RichText, safeUrl } from '../lib/text';
import { useContent, str } from '../content/store';
import { ChevronDown } from 'lucide-react';
import { SAMPLE_SONGS } from '../content/sampleSheets';

export const GENERAL = '_all';


export default function SongList() {
  useTitle('Prescribed music');
  const live = useLive<Sheet>(qPublishedSheets(), []);
  const liveCats = useLive<Category>(qCategories(), []);
  // Until real music is published, TMF's 2026 song list shows as a sample (names only).
  const sample = !live.loading && live.data.length === 0;
  const { sheets, cats } = useMemo(() => {
    if (!sample) return { sheets: live, cats: liveCats };
    const extra: Category[] = [];
    const idFor = (name: string) => {
      const key = name.split(' ')[0].toLowerCase();
      const found = liveCats.data.find(c => c.name.toLowerCase().startsWith(key)) || extra.find(c => c.name === name);
      if (found) return found.id;
      const c = { id: `sample-${key}`, name, description: '', open: true, order: 100 + extra.length } as Category;
      extra.push(c);
      return c.id;
    };
    const data = SAMPLE_SONGS.map((x, i) => ({ id: `sample-${i}`, title: x.title, composer: x.composer, type: 'Western', categoryId: idFor(x.category), year: 2026, url: '', path: '', size: 0, published: true }) as Sheet);
    return { sheets: { ...live, data: data }, cats: { ...liveCats, data: [...liveCats.data, ...extra] } };
  }, [sample, live, liveCats]);
  const music = useContent('music');
  const years = useMemo(() => [...new Set(sheets.data.map(s => s.year))].sort((a, b) => b - a), [sheets.data]);
  const [year, setYear] = useState<number | null>(null);
  const [params] = useSearchParams();
  const [cat, setCat] = useState<string>(params.get('cat') || 'all');
  const [q, setQ] = useState('');
  const activeYear = year ?? years[0];

  const groups = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const shown = sheets.data
      .filter(s => s.year === activeYear)
      .filter(s => cat === 'all' || s.categoryId === cat || s.categoryId === GENERAL)
      .filter(s => !needle || [s.title, s.composer, s.arranger].some(v => v?.toLowerCase().includes(needle)));
    const order = [{ id: GENERAL, name: 'All categories' } as Category, ...cats.data];
    return order
      .map(c => ({ cat: c, items: shown.filter(s => s.categoryId === c.id).sort((a, b) => a.type.localeCompare(b.type) || a.title.localeCompare(b.title)) }))
      .filter(g => g.items.length > 0);
  }, [sheets.data, cats.data, activeYear, cat, q]);

  const loading = sheets.loading || cats.loading;

  return (
    <>
      <PageHero title="Prescribed music" image="photos/choir-theatre.webp" />
      <section className="section container-page">
        {sample && (
          <p className="mb-8 rounded-2xl bg-gold/15 text-gold-deep px-5 py-4"><span className="font-medium">Sample list.</span> The 2026 song names from TMF's current list, without the music files. Downloads appear here once the sheet music is uploaded.</p>
        )}
        {str(music, 'text') && (
          <details className="panel mb-10 group/rules">
            <summary className="cursor-pointer list-none flex items-center justify-between gap-4 min-h-[44px]">
              <h2 className="h3-lg">{str(music, 'title') || 'Prescribed music and categories'}</h2>
              <ChevronDown size={22} aria-hidden="true" className="shrink-0 transition-transform group-open/rules:rotate-180" />
            </summary>
            <RichText text={str(music, 'text')} className="prose-tmf mt-6 text-ink-soft max-w-3xl" />
          </details>
        )}

        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className={`even-row fit lg:flex-1 ${cats.data.length ? '' : 'hidden'}`} style={{ '--even-min': '7.5rem' } as React.CSSProperties} role="group" aria-label="Category">
            {[{ id: 'all', name: 'All' }, ...cats.data].map(c => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCat(c.id)}
                aria-pressed={cat === c.id}
                className={`btn btn-sm ${cat === c.id ? 'btn-dark' : 'btn-outline'}`}
              >
                {c.name}
              </button>
            ))}
          </div>
          <div className="flex gap-3">
            {years.length > 1 && (
              <label className="shrink-0">
                <span className="sr-only">Season</span>
                <select className="field !min-h-[44px] !py-2 num" value={activeYear} onChange={e => setYear(Number(e.target.value))}>
                  {years.map(y => <option key={y} value={y}>{y}</option>)}
                </select>
              </label>
            )}
            <label className="relative flex-grow lg:w-72">
              <span className="sr-only">Search songs</span>               <input type="search" className="field !min-h-[44px] !py-2" placeholder="Search title or composer" value={q} onChange={e => setQ(e.target.value)} />
            </label>
          </div>
        </div>

        <div className="mt-10 space-y-6">
          {loading && [0, 1].map(i => <div key={i} className="skeleton h-48" />)}
          {!loading && groups.length === 0 && (
            <div className="panel text-center py-14">             <p className="h3">{sheets.data.length ? 'No music matches your choice' : 'The music will be published here soon'}</p>
            </div>
          )}
          {groups.map(g => (
            <section key={g.cat.id} className="panel" aria-labelledby={`cat-${g.cat.id}`}>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 id={`cat-${g.cat.id}`} className="h3-lg">{g.cat.name}</h2>
                <span className="num text-sm text-ink-soft">{activeYear} season</span>
              </div>
              {/* Pieces are grouped under African and Western headings instead of a tag on each line. */}
              {(['African', 'Western', 'Other'] as const).map(type => {
                const items = g.items.filter(x => (x.type || 'Other') === type);
                if (!items.length) return null;
                return (
                  <div key={type} className="mt-6 first-of-type:mt-5">
                    <h3 className="flex items-baseline gap-2 border-b-2 border-ink pb-2 font-display font-semibold text-[0.9375rem]">
                      {type === 'Other' ? 'Other music and documents' : `${type} pieces`}
                      <span className="num font-sans font-normal text-sm text-ink-soft">{items.length}</span>
                    </h3>
                    <ul className="divide-y divide-line">
                      {items.map(s => <SheetRow key={s.id} sheet={s} />)}
                    </ul>
                  </div>
                );
              })}
            </section>
          ))}
        </div>
      </section>
    </>
  );
}

function SheetRow({ sheet }: { sheet: Sheet }) {
  const credit = [sheet.composer, sheet.arranger && `arr. ${sheet.arranger}`].filter(Boolean).join(', ');
  const url = safeUrl(sheet.url);
  return (
    <li className="py-4 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6">
      <div className="flex items-start gap-4 flex-grow min-w-0">
        <div className="min-w-0">
          <p className="font-medium text-lg leading-snug break-words">{sheet.title}</p>
          <p className="text-sm text-ink-soft mt-0.5">
            {credit && <>{credit} · </>}
            {sheet.url ? <span className="num">PDF, {fileSize(sheet.size)}</span> : <span>Sheet music to follow</span>}
          </p>
        </div>
      </div>
      {url && (
        <a href={url} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm sm:shrink-0" aria-label={`Download ${sheet.title} (PDF)`}> Download
        </a>
      )}
    </li>
  );
}
