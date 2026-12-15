import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, MapPin, Search } from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { useLive } from '../lib/data';
import { qCategories, qPublishedResults } from '../lib/queries';
import type { Category, ResultTable } from '../lib/types';
import { withStarterResults } from '../content/useStarter';
import { pct, placeName, rank, STAGE_LABEL, roundName } from '../lib/results';
import { Eyebrow } from '../lib/text';
import { useTitle } from '../lib/useTitle';

export default function Results() {
  useTitle('Results');
  const live = withStarterResults(useLive<ResultTable>(qPublishedResults(), []));
  const cats = useLive<Category>(qCategories(), []);
  const seasons = useMemo(() => [...new Set(live.data.map(t => t.season))].sort((a, b) => b - a), [live.data]);
  const [seasonPick, setSeason] = useState<number | null>(null);
  const season = seasonPick ?? seasons[0];
  const inSeason = useMemo(() => live.data.filter(t => t.season === season), [live.data, season]);

  // Categories in the order set in admin. A season with older categories (2025: Standard,
  // Large, Great Champions) uses the competition's usual order instead.
  const categories = useMemo(() => {
    const present = [...new Set(inSeason.map(t => t.category))];
    const admin = cats.data.map(c => c.name);
    const usual = ['Standard', 'Large', 'Tertiary', 'Advanced', 'Premier', 'Interdenominational', 'Great Champions'];
    const byUsual = (x: string, y: string) => (usual.indexOf(x) + 1 || 99) - (usual.indexOf(y) + 1 || 99) || x.localeCompare(y);
    if (admin.length && present.every(n => admin.includes(n))) return admin.filter(n => present.includes(n));
    return present.sort(byUsual);
  }, [inSeason, cats.data]);
  const [catPick, setCat] = useState<string | null>(null);
  const cat = catPick && categories.includes(catPick) ? catPick : categories[0];

  // Rounds of the category in the order they happen; the latest opens first.
  const rounds = useMemo(() => inSeason.filter(t => t.category === cat).sort(roundOrder), [inSeason, cat]);
  // The chosen round is remembered by name (e.g. "League standings", "Cluster 2"), so it
  // stays selected when switching to another category that has the same round.
  const [roundPick, setRound] = useState<string | null>(null);
  const table = rounds.find(t => roundName(t) === roundPick) || rounds[rounds.length - 1];

  const [q, setQ] = useState('');
  const needle = q.trim().toLowerCase();
  const matches = useMemo(() => {
    if (needle.length < 2) return [];
    return [...inSeason].sort(roundOrder).flatMap(t => rank(t.rows.filter(r => r.choir.trim()))
      .filter(r => r.choir.toLowerCase().includes(needle))
      .map(r => ({ t, r })));
  }, [inSeason, needle]);

  const open = (t: ResultTable) => { setCat(t.category); setRound(roundName(t)); setQ(''); window.scrollTo({ top: document.getElementById('results-top')?.offsetTop ?? 0, behavior: 'smooth' }); };

  return (
    <>
      <PageHero title="Results" image="photos/stage-eswatini.webp" />
      <section id="results-top" className="section container-page scroll-mt-24">
        {live.loading && <div className="skeleton h-96" />}
        {!live.loading && live.data.length === 0 && (
          <div className="panel text-center py-14">
            <p className="h3">Results will be published here</p>
            <p className="text-ink-soft mt-2">League standings and winners appear after each round of the Eisteddfod.</p>
          </div>
        )}
        {!live.loading && live.data.some(t => t.id.startsWith('sample-')) && (
          <p className="mb-8 rounded-2xl bg-gold/15 text-gold-deep px-5 py-4"><span className="font-medium">Sample results.</span> These choirs and scores are made up, to show how results will look. They disappear as soon as TMF publishes real results.</p>
        )}
        {!live.loading && live.data.length > 0 && (
          <>
            <div className="flex flex-col sm:flex-row gap-3">
              <label className="relative flex-grow">
                <span className="sr-only">Find a choir</span>
                <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-soft pointer-events-none" aria-hidden="true" />
                <input type="search" className="field !pl-11" placeholder="Find your choir" value={q} onChange={e => setQ(e.target.value)} />
              </label>
            </div>
            {seasons.length > 1 && (
              <div className="mt-4 even-row sm-natural" style={{ '--even-min': '7rem' } as React.CSSProperties} role="group" aria-label="Season">
                {seasons.map(y => (
                  <button key={y} type="button" aria-pressed={season === y} onClick={() => { setSeason(y); setCat(null); setRound(null); }} className={`btn btn-sm num ${season === y ? 'btn-dark' : 'btn-outline'}`}>{y} season</button>
                ))}
              </div>
            )}
            {needle.length < 2 && <h2 className="eyebrow num mt-8 mb-0">{season} season</h2>}

            {needle.length >= 2 ? (
              <div className="mt-8" aria-live="polite">
                <p className="text-ink-soft"><span className="num">{matches.length}</span> {matches.length === 1 ? 'result' : 'results'} for “{q.trim()}” in the <span className="num">{season}</span> season</p>
                <ul className="mt-4 grid gap-3 grid-cols-[minmax(0,1fr)]">
                  {matches.map(({ t, r }, i) => (
                    <li key={i}>
                      <button type="button" onClick={() => open(t)} className="panel !p-5 w-full text-left flex items-center gap-4 hover:ring-2 hover:ring-ink/10 transition">
                        <span className="num font-display font-semibold text-3xl w-12 shrink-0 text-center">{r.rank}</span>
                        <span className="min-w-0 flex-grow">
                          <span className="font-medium text-lg block break-words">{r.choir}</span>
                          <span className="text-sm text-ink-soft block">{t.category} · {roundName(t)}{t.stage === 'league' && t.qualify > 0 && r.rank <= t.qualify ? ' · Qualified' : ''}{t.stage !== 'league' && placeName(t.stage, r.rank) ? ` · ${placeName(t.stage, r.rank)}` : ''}</span>
                        </span>
                        {r.total !== null && <span className="num font-medium shrink-0">{pct(r.total, t.decimals)}</span>}
                      </button>
                    </li>
                  ))}
                </ul>
                {matches.length === 0 && <p className="panel mt-4 text-center text-ink-soft py-10">No choir by that name in the published results.</p>}
              </div>
            ) : (
              <>
                {categories.length > 1 && (
                  <div className="mt-6 even-row fit" role="group" aria-label="Category">
                    {categories.map(c => (
                      <button key={c} type="button" aria-pressed={cat === c} onClick={() => setCat(c)} className={`btn btn-sm ${cat === c ? 'btn-dark' : 'btn-outline'}`}>{c}</button>
                    ))}
                  </div>
                )}
                {rounds.length > 1 && (
                  <div className="mt-4 flex gap-1 p-1 rounded-full bg-sand overflow-x-auto" role="tablist" aria-label="Round">
                    {rounds.map(t => (
                      <button key={t.id} type="button" role="tab" aria-selected={table?.id === t.id} onClick={() => setRound(roundName(t))}
                        className={`min-h-[44px] px-4 rounded-full text-[0.9375rem] font-medium whitespace-nowrap flex-1 transition-colors ${table?.id === t.id ? 'bg-white text-ink shadow-sm' : 'text-ink-soft hover:text-ink'}`}>
                        {roundName(t)}
                      </button>
                    ))}
                  </div>
                )}
                <div className="mt-6">{table && <ResultPanel key={table.id} table={table} finals={rounds.some(t => t.stage === 'finals' && t.rows.length > 0) ? () => setRound(STAGE_LABEL.finals) : undefined} />}</div>
              </>
            )}
          </>
        )}
        <p className="mt-10 text-sm text-ink-soft max-w-3xl">Scores are out of 100. A choir's overall score is the average of its Western and African pieces, and choirs are ranked by it. The decision of the assessors is final, as set out in the <Link to="/rules" className="underline">rules</Link>.</p>
      </section>
    </>
  );
}

/** Rounds in the order they happen: regional rounds, the league, then the finals. */
const roundOrder = (a: ResultTable, b: ResultTable) =>
  ['regional', 'league', 'finals'].indexOf(a.stage) - ['regional', 'league', 'finals'].indexOf(b.stage)
  || (a.date && b.date ? a.date.localeCompare(b.date) : 0) || a.label.localeCompare(b.label);

function ResultPanel({ table, finals }: { table: ResultTable; finals?: () => void }) {
  const rows = rank(table.rows.filter(r => r.choir.trim()));
  const scored = rows.some(r => r.total !== null);
  const pieces = rows.some(r => r.african !== null || r.western !== null);
  const podium = table.stage !== 'league' ? rows.filter(r => r.rank <= 3) : [];
  const q = table.stage === 'league' ? table.qualify : 0;
  return (
    <article className="panel" aria-labelledby={`t-${table.id}`}>
      <Eyebrow>{STAGE_LABEL[table.stage]} · <span className="num">{table.season}</span></Eyebrow>
      <h2 id={`t-${table.id}`} className="h3-lg">{table.category}{table.label ? <span className="text-ink-soft font-normal"> · {table.label.split(':')[0]}</span> : null}</h2>
      {table.label.includes(':') && <p className="text-ink-soft mt-1">{table.label.slice(table.label.indexOf(':') + 1).trim()}</p>}
      {(table.dateText || table.venue) && (
        <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-ink">
          {table.dateText && <li className="flex gap-2 items-center"><CalendarDays size={18} className="shrink-0 text-red-deep" aria-hidden="true" /><span className="num">{table.dateText}</span></li>}
          {table.venue && <li className="flex gap-2 items-center"><MapPin size={18} className="shrink-0 text-red-deep" aria-hidden="true" /><span>{table.venue}</span></li>}
        </ul>
      )}
      {q > 0 && <p className="text-ink-soft mt-2">The top <span className="num">{q}</span> choirs qualify for the National Finals.</p>}
      {rows.length === 0 && (
        <div className="mt-6 rounded-2xl bg-sand p-5 sm:p-6">
          <p className="font-medium">No results published for this round</p>
          <p className="text-ink-soft mt-1">Only the National Finals results are published for the <span className="num">{table.season}</span> season.</p>
          {finals && <button type="button" className="btn btn-outline btn-sm mt-4" onClick={finals}>See the National Finals results</button>}
        </div>
      )}

      {podium.length > 0 && (
        <ol className="mt-6 grid gap-3 sm:grid-cols-3">
          {podium.map((r, i) => (
            <li key={i} className={`rounded-2xl p-5 ${r.rank === 1 ? 'bg-ink text-white' : 'bg-sand'}`}>
              <p className={`text-sm font-medium ${r.rank === 1 ? 'text-white/75' : 'text-red-deep'}`}>{placeName(table.stage, r.rank)}</p>
              <p className="font-display font-semibold text-xl mt-1 break-words">{r.choir}</p>
              {(r.region || r.total !== null) && <p className={`text-sm mt-1 ${r.rank === 1 ? 'text-white/75' : 'text-ink-soft'}`}>{[r.region, r.total !== null ? pct(r.total, table.decimals) : ''].filter(Boolean).join(' · ')}</p>}
            </li>
          ))}
        </ol>
      )}

      {(table.stage === 'league' || rows.length > podium.length) && (
        <div className="mt-6 overflow-x-auto -mx-2 px-2">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="text-sm text-ink-soft border-b border-line">
                <th scope="col" className="py-3 pr-3 font-medium w-12">#</th>
                <th scope="col" className="py-3 pr-3 font-medium">Choir</th>
                {pieces && <th scope="col" className="py-3 pr-3 font-medium text-right hidden sm:table-cell">Western</th>}
                {pieces && <th scope="col" className="py-3 pr-3 font-medium text-right hidden sm:table-cell">African</th>}
                {scored && <th scope="col" className="py-3 font-medium text-right">Overall</th>}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i} className={`border-b ${q > 0 && i === q - 1 && i < rows.length - 1 ? 'border-red border-b-2' : 'border-line'}`}>
                  <td className="py-3 pr-3 num font-display font-semibold">{r.rank}</td>
                  <td className="py-3 pr-3">
                    <span className="font-medium break-words">{r.choir}</span>
                    {q > 0 && r.rank <= q && <span className="chip bg-green/10 text-green-deep ml-2 align-middle">Qualified</span>}
                    {r.region && <span className="block text-sm text-ink-soft">{r.region}</span>}
                    {pieces && <span className="block text-sm text-ink-soft sm:hidden num">Western {pct(r.western, table.decimals)} · African {pct(r.african, table.decimals)}</span>}
                  </td>
                  {pieces && <td className="py-3 pr-3 num text-right hidden sm:table-cell">{pct(r.western, table.decimals)}</td>}
                  {pieces && <td className="py-3 pr-3 num text-right hidden sm:table-cell">{pct(r.african, table.decimals)}</td>}
                  {scored && <td className="py-3 num text-right font-medium">{pct(r.total, table.decimals)}</td>}
                </tr>
              ))}
            </tbody>
          </table>
          {q > 0 && rows.length > q && <p className="text-sm text-ink-soft mt-3"><span className="inline-block w-6 border-t-2 border-red align-middle mr-2" aria-hidden="true" />Qualification line</p>}
        </div>
      )}
    </article>
  );
}
