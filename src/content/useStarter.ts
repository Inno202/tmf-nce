import { useMemo } from 'react';
import type { Live } from '../lib/data';
import type { EventItem, NewsPost, Photo, ResultTable } from '../lib/types';
import { STARTER_EVENTS, STARTER_NEWS, STARTER_PHOTOS, STARTER_RESULTS } from './starter';
import { SAMPLE_RESULTS } from './sampleResults';
import { OFFICIAL_RESULTS } from './officialResults';
import { roundKey } from '../lib/results';

/**
 * Until news and photos are added in the admin area (or when the database cannot be reached),
 * the site shows the starter news and photos, so it never looks empty.
 */
export function withStarterNews(live: Live<NewsPost>, n?: number): Live<NewsPost> {
  return useMemo(() => {
    if (live.error) console.error('News could not be loaded from the database; showing the starter news.', live.error);
    if (live.loading) return live;
    if (live.data.length) {
      const made = (x: NewsPost) => (x as { createdAt?: { seconds?: number } }).createdAt?.seconds ?? 0;
      // Newest date first; on the same date, the post created last comes first (as in Admin).
      const sorted = [...live.data].sort((a, b) => b.date.localeCompare(a.date) || made(b) - made(a));
      return { ...live, data: n ? sorted.slice(0, n) : sorted };
    }
    const data = STARTER_NEWS.map(({ file: _f, ...p }) => p as NewsPost).sort((a, b) => b.date.localeCompare(a.date));
    return { data: n ? data.slice(0, n) : data, loading: false, error: null };
  }, [live, n]);
}

export function withStarterPhotos(live: Live<Photo>, n?: number): Live<Photo> {
  return useMemo(() => {
    if (live.loading || live.data.length) return live;
    const data = STARTER_PHOTOS.map(({ file, ...p }, i) => ({ ...p, id: `starter-${file}`, order: i }) as Photo);
    return { data: n ? data.slice(0, n) : data, loading: false, error: null };
  }, [live, n]);
}

export const starterNewsPost = (id: string) => {
  const p = STARTER_NEWS.find(x => x.id === id);
  if (!p) return null;
  const { file: _f, ...post } = p;
  return post as NewsPost;
};

export function withStarterEvents(live: Live<EventItem>): Live<EventItem> {
  return useMemo(() => {
    if (live.loading || live.data.length) return live;
    return { data: STARTER_EVENTS.map(({ file: _f, ...e }) => e as EventItem), loading: false, error: null };
  }, [live]);
}

export function withStarterResults(live: Live<ResultTable>): Live<ResultTable> {
  return useMemo(() => {
    if (live.loading) return live;
    const base = live.data.length ? live.data : STARTER_RESULTS;
    // Built-in official results, unless the database has a published table for the same round.
    const have = new Set(base.map(roundKey));
    const real = [...base, ...OFFICIAL_RESULTS.filter(t => !have.has(roundKey(t)))];
    // Sample results fill any season with no real results yet, so the page can be previewed.
    const seasons = new Set(real.map(t => t.season));
    return { data: [...SAMPLE_RESULTS.filter(t => !seasons.has(t.season)), ...real], loading: false, error: null };
  }, [live]);
}
