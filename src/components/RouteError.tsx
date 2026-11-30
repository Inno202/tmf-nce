import { useEffect } from 'react';
import { useRouteError } from 'react-router-dom';
import { isStaleFileError, reloadOnce } from '../lib/updates';

/** Shown if a page fails. After a new release it reloads quietly onto the new version. */
export function RouteError() {
  const error = useRouteError();
  const stale = isStaleFileError(error);
  useEffect(() => { if (stale) reloadOnce(); }, [stale]);
  return (
    <div className="min-h-screen grid place-items-center px-6 bg-bone text-ink">
      <div className="max-w-md text-center">
        <h1 className="h2">{stale ? 'Updating the website…' : 'Something went wrong'}</h1>
        <p className="mt-3 text-ink-soft">{stale ? 'A newer version of the site is out. If this page does not refresh by itself, tap Reload.' : 'Please reload the page. If it keeps happening, email info@tmfnce.co.za.'}</p>
        <button type="button" className="btn btn-primary mt-8" onClick={() => window.location.reload()}>Reload</button>
      </div>
    </div>
  );
}
