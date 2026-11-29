import { Link } from 'react-router-dom';
import { useTitle } from '../lib/useTitle';
export default function NotFound() {
  useTitle('Page not found');
  return (
    <section className="container-page py-24 md:py-32 max-w-2xl">
      <p className="num font-display text-red-deep text-xl">404</p>
      <h1 className="display text-4xl sm:text-6xl mt-3">This page is not here</h1>
      <p className="text-lg text-ink-soft mt-6">The link may be old or mistyped. Try the home page or the prescribed music.</p>
      <div className="mt-10 flex flex-col sm:flex-row gap-3">
        <Link to="/" className="btn btn-dark">Home page</Link>
        <Link to="/prescribed-music" className="btn btn-outline">Prescribed music</Link>
      </div>
    </section>
  );
}
