/**
 * Keeps open pages on the newest version of the site.
 *
 * Every release has new file names. A page opened before a release still asks for the
 * old files when it moves to another page. The publish step keeps the previous release's
 * files so that still works, and this module quietly reloads onto the new version:
 * - it checks for a new release every few minutes and when the tab comes back into view,
 *   and reloads at the next page change (never in the middle of filling in a form);
 * - if a page part fails to load anyway, it reloads once.
 */

const RELOADED_AT = 'tmf-reloaded-at';
let newVersion = false;

function currentEntry(): string | null {
  const s = document.querySelector<HTMLScriptElement>('script[type="module"][src*="/assets/index-"]');
  return s ? new URL(s.src).pathname : null;
}

async function check() {
  if (newVersion || !import.meta.env.PROD) return;
  const mine = currentEntry();
  if (!mine) return;
  try {
    const html = await (await fetch(`${import.meta.env.BASE_URL}index.html?v=${Date.now()}`, { cache: 'no-store' })).text();
    const latest = html.match(/\/assets\/index-[\w-]+\.js/)?.[0];
    if (latest && !mine.endsWith(latest)) newVersion = true;
  } catch { /* offline: try again later */ }
}

/** Reload once; if the page already reloaded in the last 30 seconds, do not loop. */
export function reloadOnce(): boolean {
  try {
    const last = Number(sessionStorage.getItem(RELOADED_AT) || 0);
    if (Date.now() - last < 30000) return false;
    sessionStorage.setItem(RELOADED_AT, String(Date.now()));
  } catch { /* storage blocked: reload anyway */ }
  window.location.reload();
  return true;
}

/** Called on every page change: moves to the new version if one is out. */
export function onPageChange() {
  if (newVersion) window.location.reload();
}

export function startUpdateChecks() {
  if (!import.meta.env.PROD) return;
  window.addEventListener('vite:preloadError', e => { if (reloadOnce()) e.preventDefault(); });
  setInterval(check, 5 * 60 * 1000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') check(); });
  window.addEventListener('focus', () => { check(); });
}

/** True for the error a browser gives when a page part from an older release is gone. */
export const isStaleFileError = (err: unknown) =>
  /dynamically imported module|Importing a module script failed|error loading dynamically imported|Failed to fetch/i.test(String((err as Error)?.message || err));
