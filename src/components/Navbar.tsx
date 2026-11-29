import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ArrowRight, Menu, UserRound, X } from 'lucide-react';
import { Logo } from './Brand';
import { useAuth } from '../lib/auth';
import { isStaff } from '../lib/types';
import { useContent, str } from '../content/store';
import { useBackToClose } from './useBackToClose';

export const NAV = [
  { to: '/about', label: 'About' },
  { to: '/rules', label: 'Rules' },
  { to: '/song-list', label: 'Song List' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/news', label: 'News' },
  { to: '/sponsors', label: 'Sponsors' },
  { to: '/contact', label: 'Contact' },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, profile } = useAuth();
  const site = useContent('site');
  const location = useLocation();
  const announcement = str(site, 'announcement');
  useEffect(() => { setOpen(false); }, [location.pathname]);
  useBackToClose(open, () => setOpen(false));
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  const accountTo = isStaff(profile?.role) ? '/admin' : '/account';

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[300] btn btn-dark">Skip to content</a>
      {announcement && (
        <div className="bg-ink text-white text-sm text-center px-4 py-2.5">
          <Link to="/register" className="hover:underline">{announcement}</Link>
        </div>
      )}
      <header className="sticky top-0 z-50 bg-bone/90 backdrop-blur-md border-b border-ink/5">
        <nav className="container-page h-[4.5rem] flex items-center justify-between gap-4" aria-label="Main">
          <Link to="/" className="shrink-0 -my-2" aria-label="TMF-NCE home">
            <Logo className="h-[3.75rem] w-auto" />
          </Link>
          <ul className="hidden lg:flex items-center gap-1">
            {NAV.map(item => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  className={({ isActive }) => `px-3 py-2 rounded-full text-[0.95rem] font-medium transition-colors ${isActive ? 'text-red-deep' : 'text-ink/80 hover:text-ink'}`}
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-1 sm:gap-2">
            <Link to={user ? accountTo : '/login'} className="icon-btn text-ink" aria-label={user ? 'My account' : 'Sign in'}>
              <UserRound size={21} aria-hidden="true" />
            </Link>
            <Link to="/register" className="btn btn-primary btn-sm hidden sm:inline-flex">
              Register your choir <ArrowRight size={16} className="btn-arrow" aria-hidden="true" />
            </Link>
            <button type="button" className="icon-btn lg:hidden text-ink" onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open} aria-controls="mobile-menu">
              <Menu size={24} aria-hidden="true" />
            </button>
          </div>
        </nav>
      </header>

      {open && (
        <div id="mobile-menu" className="fixed inset-0 z-[100] bg-bone flex flex-col lg:hidden toast-in" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="container-page w-full h-[4.5rem] flex items-center justify-between shrink-0">
            <Logo className="h-14 w-auto" />
            <button type="button" className="icon-btn text-ink" onClick={() => setOpen(false)} aria-label="Close menu">
              <X size={24} aria-hidden="true" />
            </button>
          </div>
          <ul className="container-page w-full flex-grow overflow-y-auto py-4">
            {[{ to: '/', label: 'Home' }, ...NAV].map(item => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) => `display block py-3 text-3xl ${isActive ? 'text-red-deep' : 'text-ink'}`}
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
          <div className="container-page w-full pb-8 pt-4 grid gap-3 shrink-0">
            <Link to="/register" className="btn btn-primary">Register your choir <ArrowRight size={18} className="btn-arrow" aria-hidden="true" /></Link>
            <Link to={user ? accountTo : '/login'} className="btn btn-outline">{user ? 'My account' : 'Sign in'}</Link>
          </div>
        </div>
      )}
    </>
  );
}
