import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHero } from '../components/PageHero';
import { useLive } from '../lib/data';
import { qPublishedResults } from '../lib/queries';
import type { ResultTable } from '../lib/types';
import { withStarterResults } from '../content/useStarter';
import { pct, placeName, rank, STAGE_LABEL, tableOrder } from '../lib/results';
import { Eyebrow } from '../lib/text';
import { useTitle } from '../lib/useTitle';

export default function Results() {
  useTitle('Results');
  const live = withStarterResults(useLive<ResultTable>(qPublishedResults(), []));
  const seasons = useMemo(() => [...new Set(live.data.map(t => t.season))].sort((a, b) => b - a), [live.data]);
  const [seasonPick, setSeason] = useState<number | null>(null);
  const season = seasonPick ?? seasons[0];
  const inSeason = useMemo(() => live.data.filter(t => t.season === season), [live.data, season]);
  const categories = useMemo(() => [...new Set(inSeason.map(t => t.category))], [inSeason]);
  const [catPick, setCat] = useState<string>('all');
  const cat = catPick !== 'all' && categories.includes(catPick) ? catPick : 'all';
  const tables = inSeason.filter(t => cat === 'all' || t.category === cat).sort((a, b) => a.category.localeCompare(b.category) || tableOrder(a, b));

  return (
    <>
      <PageHero title="Results" image="photos/stage-eswatini.webp" />
      <section className="section container-page">
        {live.loading && <div className="skeleton h-96" />}
        {!live.loading && live.data.length === 0 && (
          <div className="panel text-center py-14">
            <p className="h3">Results will be published here</p>
            <p className="text-ink-soft mt-2">League standings and winners appear after each round of the Eisteddfod.</p>
          </div>
        )}
        {!live.loading && live.data.length > 0 && (
          <>
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              {categories.length > 1 && (
                <div className="even-row fit lg:flex-1" role="group" aria-label="Category">
                  {['all', ...categories].map(c => (
                    <button key={c} type="button" aria-pressed={cat === c} onClick={() => setCat(c)} className={`btn btn-sm ${cat === c ? 'btn-dark' : 'btn-outline'}`}>{c === 'all' ? 'All' : c}</button>
                  ))}
                </div>
              )}
              {seasons.length > 1 && (
                <label className="shrink-0 lg:ml-auto">
                  <span className="sr-only">Season</span>
                  <select className="field !min-h-[44px] !py-2 num" value={season} onChange={e => { setSeason(Number(e.target.value)); setCat('all'); }}>
                    {seasons.map(y => <option key={y} value={y}>{y} season</option>)}
                  </select>
                </label>
              )}
            </div>
            <div className="mt-10 space-y-6">
              {tables.map(t => <ResultPanel key={t.id} table={t} />)}
            </div>
          </>
        )}
        <p className="mt-10 text-sm text-ink-soft max-w-3xl">Scores are percentages. A choir's score is the average of its African and Western pieces. The decision of the assessors is final, as set out in the <Link to="/rules" className="underline">rules</Link>.</p>
      </section>
    </>
  );
}

function ResultPanel({ table }: { table: ResultTable }) {
  const rows = rank(table.rows.filter(r => r.choir.trim()));
  const scored = rows.some(r => r.total !== null);
  const pieces = rows.some(r => r.african !== null || r.western !== null);
  const podium = table.stage !== 'league' ? rows.filter(r => r.rank <= 3) : [];
  const q = table.stage === 'league' ? table.qualify : 0;
  return (
    <article className="panel" aria-labelledby={`t-${table.id}`}>
      <Eyebrow>{STAGE_LABEL[table.stage]} · <span className="num">{table.season}</span></Eyebrow>
      <h2 id={`t-${table.id}`} className="h3 text-2xl sm:text-3xl">{table.category}{table.label ? <span className="text-ink-soft font-normal"> · {table.label}</span> : null}</h2>
      {q > 0 && <p className="text-ink-soft mt-2">The top <span className="num">{q}</span> choirs qualify for the National Finals.</p>}

      {podium.length > 0 && (
        <ol className="mt-6 grid gap-3 sm:grid-cols-3">
          {podium.map((r, i) => (
            <li key={i} className={`rounded-2xl p-5 ${r.rank === 1 ? 'bg-ink text-white' : 'bg-sand'}`}>
              <p className={`text-sm font-medium ${r.rank === 1 ? 'text-white/75' : 'text-red-deep'}`}>{placeName(table.stage, r.rank)}</p>
              <p className="font-display font-semibold text-xl mt-1 break-words">{r.choir}</p>
              {(r.region || r.total !== null) && <p className={`text-sm mt-1 ${r.rank === 1 ? 'text-white/75' : 'text-ink-soft'}`}>{[r.region, r.total !== null ? pct(r.total) : ''].filter(Boolean).join(' · ')}</p>}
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
                {pieces && <th scope="col" className="py-3 pr-3 font-medium text-right hidden sm:table-cell">African</th>}
                {pieces && <th scope="col" className="py-3 pr-3 font-medium text-right hidden sm:table-cell">Western</th>}
                {scored && <th scope="col" className="py-3 font-medium text-right">Score</th>}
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
                    {pieces && <span className="block text-sm text-ink-soft sm:hidden num">African {pct(r.african)} · Western {pct(r.western)}</span>}
                  </td>
                  {pieces && <td className="py-3 pr-3 num text-right hidden sm:table-cell">{pct(r.african)}</td>}
                  {pieces && <td className="py-3 pr-3 num text-right hidden sm:table-cell">{pct(r.western)}</td>}
                  {scored && <td className="py-3 num text-right font-medium">{pct(r.total)}</td>}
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
