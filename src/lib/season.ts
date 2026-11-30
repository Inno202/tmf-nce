import type { PageContent } from '../content/schema';

/**
 * The season runs to the National Finals. Seven days after the last day of the finals it
 * closes by itself: its music leaves the website and registration stops, until the next
 * season is set under Page content > Registration. Results and photos stay, by season.
 * Times are South African (UTC+2).
 */
const DAY = 86400000;

export function finalsDate(reg: PageContent): string | null {
  const v = typeof reg.finalsDate === 'string' ? reg.finalsDate.trim() : '';
  return /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : null;
}

/** The first day of the finals: the first-day field when it is set and not after the last day. */
export function finalsFirstDate(reg: PageContent): string | null {
  const last = finalsDate(reg);
  const v = typeof reg.finalsStartDate === 'string' ? reg.finalsStartDate.trim() : '';
  if (!last) return null;
  return /^\d{4}-\d{2}-\d{2}$/.test(v) && v <= last ? v : last;
}

/** When the finals start (09:00 on the first day, as the rules set). */
export function finalsStartMs(reg: PageContent): number | null {
  const d = finalsFirstDate(reg);
  return d ? Date.parse(`${d}T09:00:00+02:00`) : null;
}

/** On a finals day: which day of how many (South African dates). Otherwise null. */
export function finalsDay(reg: PageContent, now = Date.now()): { day: number; of: number } | null {
  const first = finalsFirstDate(reg), last = finalsDate(reg);
  if (!first || !last) return null;
  const today = new Date(now + 2 * 3600e3).toISOString().slice(0, 10);
  if (today < first || today > last) return null;
  const n = (d: string) => Math.round(Date.parse(`${d}T00:00:00Z`) / DAY);
  return { day: n(today) - n(first) + 1, of: n(last) - n(first) + 1 };
}

/** Seven days after the end of the finals day. */
export function seasonClosesMs(reg: PageContent): number | null {
  const d = finalsDate(reg);
  return d ? Date.parse(`${d}T23:59:59+02:00`) + 7 * DAY : null;
}

export function seasonClosed(reg: PageContent, now = Date.now()): boolean {
  const ms = seasonClosesMs(reg);
  return ms !== null && now >= ms;
}

export const seasonOf = (reg: PageContent) => Number(typeof reg.season === 'string' ? reg.season : '') || new Date().getFullYear();

/** Music on the website: the current season's, until it closes. */
export function musicVisible(year: number, reg: PageContent, now = Date.now()): boolean {
  const season = seasonOf(reg);
  if (year < season) return false;
  return !(year === season && seasonClosed(reg, now));
}

/** Checks the finals dates before they are saved. Returns the problem, or null. */
export function finalsDatesProblem(reg: PageContent): { field: 'finalsStartDate' | 'finalsDate'; message: string } | null {
  const first = typeof reg.finalsStartDate === 'string' ? reg.finalsStartDate.trim() : '';
  const last = typeof reg.finalsDate === 'string' ? reg.finalsDate.trim() : '';
  if (first && !last) return { field: 'finalsDate', message: 'Set the last day of the National Finals as well (the same day if the finals are on one day).' };
  if (first && last && first > last) return { field: 'finalsStartDate', message: 'The first day of the National Finals cannot be after the last day.' };
  if (first && last && (Date.parse(last) - Date.parse(first)) / 86400000 > 6) return { field: 'finalsDate', message: 'The National Finals cannot run longer than a week. Check the first and last days.' };
  return null;
}

export const formatSA = (ms: number, withTime = false) =>
  new Date(ms).toLocaleString('en-ZA', { timeZone: 'Africa/Johannesburg', day: 'numeric', month: 'long', year: 'numeric', ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}) });
