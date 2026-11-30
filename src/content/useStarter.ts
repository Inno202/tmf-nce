import { useMemo } from 'react';
import type { Live } from '../lib/data';
import type { EventItem, NewsPost, Photo, ResultTable } from '../lib/types';
import { STARTER_EVENTS, STARTER_NEWS, STARTER_PHOTOS, STARTER_RESULTS } from './starter';
import { SAMPLE_RESULTS } from './sampleResults';

/**
 * Until news and photos are added in the admin area (or when the database cannot be reached),
 * the site shows the starter news and photos, so it never looks empty.
 */
export function withStarterNews(live: Live<NewsPost>, n?: number): Live<NewsPost> {
  return useMemo(() => {
    if (live.loading || live.data.length) return live;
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
  return useMemo(() => (live.loading || live.data.length ? live : { data: [...SAMPLE_RESULTS, ...STARTER_RESULTS], loading: false, error: null }), [live]);
}
