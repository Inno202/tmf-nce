import { lazy, Suspense, useEffect, useState } from 'react';
import { Link, Navigate, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { Menu } from 'lucide-react';
import { logOut, useAuth } from '../lib/auth';
import { canEdit, canRegistrar, ROLE_LABEL, type Role } from '../lib/types';
import { Logo } from '../components/Brand';
import { Drawer, DrawerLink } from '../components/Drawer';
import { useTitle } from '../lib/useTitle';

const Overview = lazy(() => import('./Overview'));
const Registrations = lazy(() => import('./Registrations'));
const Messages = lazy(() => import('./Messages'));
const ContentEditor = lazy(() => import('./ContentEditor'));
const Sheets = lazy(() => import('./Sheets'));
const NewsAdmin = lazy(() => import('./NewsAdmin'));
const GalleryAdmin = lazy(() => import('./GalleryAdmin'));
const SponsorsAdmin = lazy(() => import('./SponsorsAdmin'));
const Staff = lazy(() => import('./Staff'));
const EventsAdmin = lazy(() => import('./EventsAdmin'));
const ResultsAdmin = lazy(() => import('./ResultsAdmin'));

type Item = { to: string; label: string; allow: (r?: Role) => boolean };
const ITEMS: Item[] = [
  { to: '', label: 'Overview', allow: () => true },
  { to: 'registrations', label: 'Registered choirs', allow: canRegistrar },
  { to: 'messages', label: 'Messages', allow: canRegistrar },
  { to: 'sheets', label: 'Music sheets', allow: canEdit },
  { to: 'content', label: 'Page content', allow: canEdit },
  { to: 'news', label: 'News', allow: canEdit },
  { to: 'events', label: 'Events', allow: canEdit },
  { to: 'results', label: 'Results', allow: r => canEdit(r) || canRegistrar(r) },
  { to: 'gallery', label: 'Gallery', allow: canEdit },
  { to: 'sponsors', label: 'Sponsors', allow: canEdit },
  { to: 'staff', label: 'Staff and roles', allow: r => r === 'ADMIN' },
];

export default function AdminApp() {
  useTitle('Admin');
  const { profile } = useAuth();
  const role = profile?.role;
  const items = ITEMS.filter(i => i.allow(role));
  const [menu, setMenu] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => { setMenu(false); }, [pathname]);

  return (
    <div className="min-h-screen bg-bone lg:flex">
      {/* Phones and tablets: a slim top bar with a menu drawer, like the public site. */}
      <header className="lg:hidden sticky top-0 z-40 bg-white border-b border-line">
        <div className="px-4 h-16 flex items-center justify-between gap-3">
          <Link to="/admin" className="flex items-center gap-3 min-w-0" aria-label="Admin overview">
            <Logo className="h-11 w-auto" />
            <span className="font-display font-semibold">Admin</span>
          </Link>
          <button type="button" className="icon-btn bg-sand text-ink" onClick={() => setMenu(true)} aria-label="Open admin menu" aria-expanded={menu}>
            <Menu size={20} aria-hidden="true" />
          </button>
        </div>
      </header>
      <Drawer
        open={menu}
        onClose={() => setMenu(false)}
        label="Admin menu"
        foot={
          <>
            <p className="text-sm text-ink-soft text-center">{profile?.name}{role ? `, ${ROLE_LABEL[role]}` : ''}</p>
            <Link to="/" replace className="btn btn-outline w-full">View the website</Link>
            <button type="button" onClick={() => logOut()} className="btn btn-dark w-full">Sign out</button>
          </>
        }
      >
        {items.map(i => <DrawerLink key={i.to} to={i.to === '' ? '/admin' : `/admin/${i.to}`} end={i.to === ''}>{i.label}</DrawerLink>)}
      </Drawer>

      {/* Desktop: a fixed sidebar. */}
      <aside className="hidden lg:flex lg:flex-col lg:w-72 lg:shrink-0 lg:h-screen lg:sticky lg:top-0 bg-ink text-white">
        <Link to="/admin" className="px-6 h-24 flex items-center gap-3" aria-label="Admin overview">
          <span className="bg-white rounded-xl p-1.5 shrink-0"><Logo className="h-14 w-auto" /></span>
          <span className="font-display font-semibold text-white/85">Admin</span>
        </Link>
        <nav aria-label="Admin" className="flex-grow overflow-y-auto">
          <ul className="flex flex-col gap-1 px-3">
            {items.map(i => (
              <li key={i.to}>
                <NavLink
                  to={i.to === '' ? '/admin' : `/admin/${i.to}`}
                  end={i.to === ''}
                  className={({ isActive }) => `flex items-center rounded-full px-4 min-h-[44px] text-[0.95rem] transition-colors ${isActive ? 'bg-white text-ink font-medium' : 'text-white/75 hover:text-white hover:bg-white/10'}`}
                >
                  {i.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="p-6 border-t border-white/10 text-sm">
          <p className="font-medium truncate">{profile?.name}</p>
          <p className="text-white/60 truncate">{role ? ROLE_LABEL[role] : ''}</p>
          <div className="mt-4 even-cols">
            <Link to="/" className="btn btn-ghost-light btn-sm">Website</Link>
            <button type="button" onClick={() => logOut()} className="btn btn-ghost-light btn-sm">Sign out</button>
          </div>
        </div>
      </aside>
      <main id="main" className="flex-grow min-w-0 px-4 sm:px-6 lg:px-10 py-8 lg:py-12">
        <Suspense fallback={<div className="skeleton h-64" role="status" aria-label="Loading" />}>
          <Routes>
            <Route index element={<Overview />} />
            {canRegistrar(role) && <Route path="registrations" element={<Registrations />} />}
            {canRegistrar(role) && <Route path="messages" element={<Messages />} />}
            {canEdit(role) && <Route path="sheets" element={<Sheets />} />}
            {canEdit(role) && <Route path="content" element={<ContentEditor />} />}
            {canEdit(role) && <Route path="news" element={<NewsAdmin />} />}
            {canEdit(role) && <Route path="events" element={<EventsAdmin />} />}
            {(canEdit(role) || canRegistrar(role)) && <Route path="results" element={<ResultsAdmin />} />}
            {canEdit(role) && <Route path="gallery" element={<GalleryAdmin />} />}
            {canEdit(role) && <Route path="sponsors" element={<SponsorsAdmin />} />}
            {role === 'ADMIN' && <Route path="staff" element={<Staff />} />}
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Routes>
        </Suspense>
      </main>
    </div>
  );
}

export function AdminTitle({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
      <h1 className="display text-3xl sm:text-4xl">{title}</h1>
      {children && <div className="even-row sm-natural">{children}</div>}
    </div>
  );
}
