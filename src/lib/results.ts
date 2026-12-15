import type { ResultRow, ResultStage, ResultTable } from './types';

export const STAGE_LABEL: Record<ResultStage, string> = {
  league: 'League standings',
  regional: 'Regional Eliminations',
  finals: 'National Finals',
};

/** A choir's score: the average of its two pieces, or the one piece scored. */
export function score(r: ResultRow): number | null {
  const s = [r.african, r.western].filter((v): v is number => typeof v === 'number' && Number.isFinite(v));
  return s.length ? s.reduce((a, b) => a + b, 0) / s.length : null;
}

export interface Ranked extends ResultRow { rank: number; total: number | null }

/**
 * Scored choirs are ranked highest first (equal scores share a rank); choirs without
 * scores keep the order they were entered in, after the scored ones, so a table of
 * placings alone (1st, 2nd, 3rd) also works.
 */
export function rank(rows: ResultRow[]): Ranked[] {
  const withScore = rows.map((r, i) => ({ ...r, total: score(r), i }));
  const scored = withScore.filter(r => r.total !== null).sort((a, b) => b.total! - a.total! || a.i - b.i);
  const plain = withScore.filter(r => r.total === null);
  const out: Ranked[] = [];
  scored.forEach((r, i) => {
    const prev = out[i - 1];
    const same = prev && prev.total !== null && Math.abs(prev.total - r.total!) < 0.0005;
    out.push({ choir: r.choir, region: r.region, african: r.african, western: r.western, total: r.total, rank: same ? prev.rank : i + 1 });
  });
  plain.forEach(r => out.push({ choir: r.choir, region: r.region, african: r.african, western: r.western, total: null, rank: out.length + 1 }));
  return out;
}

/** Name of a place in the finals or a regional round. */
export function placeName(stage: ResultStage, rank: number): string {
  if (stage === 'finals') return ['Champion Choir', '1st Runner Up', '2nd Runner Up'][rank - 1] || '';
  return ['1st place', '2nd place', '3rd place'][rank - 1] || '';
}

/** A score as on TMF's official sheets: three decimals (e.g. 83.505). */
export const pct = (v: number | null, decimals = 3) => {
  if (v === null) return '—';
  const f = 10 ** decimals;
  // Round half up like the official sheets (89.725 -> 89.73), despite binary floating point.
  return (Math.round(v * f + 1e-7) / f).toFixed(decimals);
};

/** Name of a round: a regional round by its label before ':' (e.g. "Cluster 2"), else the stage. */
export const roundName = (t: ResultTable) => (t.stage === 'regional' && t.label ? t.label.split(':')[0].trim() : STAGE_LABEL[t.stage]);

/** Identifies one round of one category in one season (a database table replaces a built-in one with the same key). */
export const roundKey = (t: ResultTable) => `${t.season}|${t.category}|${t.stage}|${t.stage === 'regional' ? roundName(t).toLowerCase() : ''}`;

/** Tables in reading order: league, then regional rounds, then finals; by label. */
export const tableOrder = (a: ResultTable, b: ResultTable) =>
  ['finals', 'league', 'regional'].indexOf(a.stage) - ['finals', 'league', 'regional'].indexOf(b.stage) || a.label.localeCompare(b.label);
