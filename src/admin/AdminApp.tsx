import { lazy, Suspense } from 'react';
import { Link, Navigate, NavLink, Route, Routes } from 'react-router-dom';
import { ClipboardList, FileText, Home, Images, LayoutDashboard, LogOut, Mail, Newspaper, PenSquare, Handshake, Users, ExternalLink } from 'lucide-react';
import { logOut, useAuth } from '../lib/auth';
import { canEdit, canRegistrar, ROLE_LABEL, type Role } from '../lib/types';
import { Logo } from '../components/Brand';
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

type Item = { to: string; label: string; icon: React.ReactNode; allow: (r?: Role) => boolean };
const ITEMS: Item[] = [
  { to: '', label: 'Overview', icon: <LayoutDashboard size={19} />, allow: () => true },
  { to: 'registrations', label: 'Registered choirs', icon: <ClipboardList size={19} />, allow: canRegistrar },
  { to: 'messages', label: 'Messages', icon: <Mail size={19} />, allow: canRegistrar },
  { to: 'sheets', label: 'Music sheets', icon: <FileText size={19} />, allow: canEdit },
  { to: 'content', label: 'Page content', icon: <PenSquare size={19} />, allow: canEdit },
  { to: 'news', label: 'News', icon: <Newspaper size={19} />, allow: canEdit },
  { to: 'gallery', label: 'Gallery', icon: <Images size={19} />, allow: canEdit },
  { to: 'sponsors', label: 'Sponsors', icon: <Handshake size={19} />, allow: canEdit },
  { to: 'staff', label: 'Staff and roles', icon: <Users size={19} />, allow: r => r === 'ADMIN' },
];

export default function AdminApp() {
  useTitle('Admin');
  const { profile } = useAuth();
  const role = profile?.role;
  const items = ITEMS.filter(i => i.allow(role));

  return (
    <div className="min-h-screen bg-bone lg:flex">
      <aside className="lg:w-72 lg:shrink-0 lg:h-screen lg:sticky lg:top-0 bg-ink text-white lg:flex lg:flex-col">
        <div className="px-4 lg:px-6 h-16 lg:h-24 flex items-center justify-between gap-3">
          <Link to="/admin" className="flex items-center gap-3 min-w-0">
            <span className="bg-white rounded-xl p-1 lg:p-1.5 shrink-0"><Logo className="h-9 lg:h-14 w-auto" /></span>
            <span className="font-display uppercase tracking-wide text-white/80 hidden sm:inline">Admin</span>
          </Link>
          <div className="flex items-center lg:hidden">
            <Link to="/" className="icon-btn text-white/80" aria-label="View the website"><Home size={20} aria-hidden="true" /></Link>
            <button type="button" onClick={() => logOut()} className="icon-btn text-white/80" aria-label="Sign out"><LogOut size={20} aria-hidden="true" /></button>
          </div>
        </div>
        <nav aria-label="Admin" className="overflow-x-auto lg:overflow-visible lg:flex-grow">
          <ul className="flex lg:flex-col gap-1 px-3 pb-3 lg:px-3 lg:pb-0 w-max lg:w-auto">
            {items.map(i => (
              <li key={i.to}>
                <NavLink
                  to={i.to === '' ? '/admin' : `/admin/${i.to}`}
                  end={i.to === ''}
                  className={({ isActive }) => `flex items-center gap-3 rounded-full px-4 min-h-[44px] text-[0.95rem] whitespace-nowrap transition-colors ${isActive ? 'bg-white text-ink font-medium' : 'text-white/75 hover:text-white hover:bg-white/10'}`}
                >
                  <span aria-hidden="true">{i.icon}</span>{i.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="hidden lg:block p-6 border-t border-white/10 text-sm">
          <p className="font-medium truncate">{profile?.name}</p>
          <p className="text-white/60 truncate">{role ? ROLE_LABEL[role] : ''}</p>
          <div className="mt-4 flex gap-2">
            <Link to="/" className="btn btn-ghost-light btn-sm"><ExternalLink size={15} aria-hidden="true" /> Website</Link>
            <button type="button" onClick={() => logOut()} className="btn btn-ghost-light btn-sm"><LogOut size={15} aria-hidden="true" /> Sign out</button>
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
      <h1 className="display text-4xl sm:text-5xl">{title}</h1>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </div>
  );
}
