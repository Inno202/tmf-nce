import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FileText, Download, Search } from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { useLive, fileSize } from '../lib/data';
import { qCategories, qPublishedSheets } from '../lib/queries';
import type { Category, Sheet } from '../lib/types';
import { useTitle } from '../lib/useTitle';
import { safeUrl } from '../lib/text';

export const GENERAL = '_all';

const TYPE_STYLE: Record<string, string> = {
  African: 'bg-gold/20 text-gold-deep',
  Western: 'bg-indigo/10 text-indigo',
  Other: 'bg-sand text-ink-soft',
};

export default function SongList() {
  useTitle('Song list');
  const sheets = useLive<Sheet>(qPublishedSheets(), []);
  const cats = useLive<Category>(qCategories(), []);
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
      <PageHero title="Song list" />
      <section className="section container-page">
        <div className="max-w-3xl">
          <p className="text-lg text-ink-soft">
            The prescribed music for each category, free to download. Every choir performs one African and one Western piece at the eliminations and the National Finals.
          </p>
        </div>

        <div className="mt-10 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Category">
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
              <span className="sr-only">Search songs</span>
              <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-soft" aria-hidden="true" />
              <input type="search" className="field !min-h-[44px] !py-2 pl-11" placeholder="Search title or composer" value={q} onChange={e => setQ(e.target.value)} />
            </label>
          </div>
        </div>

        <div className="mt-10 space-y-6">
          {loading && [0, 1].map(i => <div key={i} className="skeleton h-48" />)}
          {!loading && groups.length === 0 && (
            <div className="panel text-center py-14">
              <FileText size={32} className="mx-auto text-ink-soft" aria-hidden="true" />
              <p className="h3 mt-4">{sheets.data.length ? 'No music matches your choice' : 'The music will be published here soon'}</p>
              <p className="text-ink-soft mt-2">{sheets.data.length ? 'Try another category or clear the search.' : 'Check back after registrations open, or follow our news page.'}</p>
            </div>
          )}
          {groups.map(g => (
            <section key={g.cat.id} className="panel" aria-labelledby={`cat-${g.cat.id}`}>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 id={`cat-${g.cat.id}`} className="display text-3xl">{g.cat.name}</h2>
                <span className="num text-sm text-ink-soft">{activeYear} season</span>
              </div>
              <ul className="mt-5 divide-y divide-line">
                {g.items.map(s => <SheetRow key={s.id} sheet={s} />)}
              </ul>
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
        <span className="w-11 h-11 rounded-full bg-sand flex items-center justify-center shrink-0" aria-hidden="true"><FileText size={20} /></span>
        <div className="min-w-0">
          <p className="font-medium text-lg leading-snug break-words">{sheet.title}</p>
          <p className="text-sm text-ink-soft mt-0.5">
            <span className={`chip mr-2 ${TYPE_STYLE[sheet.type] || TYPE_STYLE.Other}`}>{sheet.type}</span>
            {credit && <span className="mr-2">{credit}</span>}
            <span className="num">PDF, {fileSize(sheet.size)}</span>
          </p>
        </div>
      </div>
      {url && (
        <a href={url} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm sm:shrink-0" aria-label={`Download ${sheet.title} (PDF)`}>
          <Download size={16} aria-hidden="true" /> Download
        </a>
      )}
    </li>
  );
}
