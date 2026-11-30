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

/** When the finals start (09:00 on the day, as the rules set). */
export function finalsStartMs(reg: PageContent): number | null {
  const d = finalsDate(reg);
  return d ? Date.parse(`${d}T09:00:00+02:00`) : null;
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

export const formatSA = (ms: number, withTime = false) =>
  new Date(ms).toLocaleString('en-ZA', { timeZone: 'Africa/Johannesburg', day: 'numeric', month: 'long', year: 'numeric', ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}) });
