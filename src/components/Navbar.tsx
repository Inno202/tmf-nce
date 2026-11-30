import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ArrowRight, Menu, UserRound } from 'lucide-react';
import { Logo } from './Brand';
import { Drawer, DrawerLink } from './Drawer';
import { logOut, useAuth } from '../lib/auth';
import { toast } from '../services/toast';
import { isStaff } from '../lib/types';
import { useContent, str } from '../content/store';

export const NAV = [
  { to: '/about', label: 'About' },
  { to: '/rules', label: 'Rules' },
  { to: '/prescribed-music', label: 'Prescribed music' },
  { to: '/events', label: 'Events' },
  { to: '/results', label: 'Results' },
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
  const email = str(site, 'email');
  useEffect(() => { setOpen(false); }, [location.pathname]);
  const accountTo = isStaff(profile?.role) ? '/admin' : '/account';

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[300] btn btn-dark">Skip to content</a>
      {announcement && (
        <div className="bg-ink text-white text-sm text-center px-4 py-2.5">
          <Link to="/register" className="hover:underline">{announcement}</Link>
        </div>
      )}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-line">
        <nav className="container-page h-[4.5rem] flex items-center justify-between gap-4" aria-label="Main">
          <Link to="/" className="shrink-0" aria-label="TMF-NCE home">
            <Logo className="h-14 w-auto" />
          </Link>
          <ul className="hidden xl:flex items-center gap-1">
            {NAV.map(item => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  className={({ isActive }) => `nav-link whitespace-nowrap px-3 py-2 font-display font-medium text-[0.9375rem] transition-colors ${isActive ? 'text-red-deep' : 'text-ink/80 hover:text-ink'}`}
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-1 sm:gap-2">
            <Link to={user ? accountTo : '/login'} className="icon-btn text-ink" aria-label={user ? 'My account' : 'Sign in'}>
              <UserRound size={20} aria-hidden="true" />
            </Link>
            <Link to="/register" className="btn btn-primary btn-sm hidden xl:inline-flex">
              Register your choir <ArrowRight size={16} className="btn-arrow" aria-hidden="true" />
            </Link>
            <button type="button" className="icon-btn xl:hidden bg-sand text-ink" onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open}>
              <Menu size={20} aria-hidden="true" />
            </button>
          </div>
        </nav>
      </header>

      <Drawer
        open={open}
        onClose={() => setOpen(false)}
        label="Menu"
        foot={
          <>
            <Link to="/register" replace className="btn btn-primary w-full">Register your choir</Link>
            {user ? (
              <div className="grid grid-cols-2 gap-2.5">
                <Link to={accountTo} replace className="btn btn-outline w-full">{isStaff(profile?.role) ? 'Admin' : 'My account'}</Link>
                <button type="button" onClick={() => { setOpen(false); logOut().then(() => toast.success('You are signed out.'), () => toast.error('Could not sign out. Try again.')); }} className="btn btn-dark w-full">Sign out</button>
              </div>
            ) : (
              <Link to="/login" replace className="btn btn-outline w-full">Sign in</Link>
            )}
            {email && <a href={`mailto:${email}`} className="text-sm text-ink-soft text-center min-h-11 inline-flex items-center justify-center hover:text-red-deep">{email}</a>}
          </>
        }
      >
        <DrawerLink to="/" end>Home</DrawerLink>
        {NAV.map(item => <DrawerLink key={item.to} to={item.to}>{item.label}</DrawerLink>)}
      </Drawer>
    </>
  );
}
