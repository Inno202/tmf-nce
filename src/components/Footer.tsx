import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone } from 'lucide-react';
import { Logo } from './Brand';
import { NAV } from './Navbar';
import { useContent, str } from '../content/store';
import { safeUrl } from '../lib/text';

export function Footer() {
  const site = useContent('site');
  const socials = [
    ['Facebook', str(site, 'facebook')],
    ['Instagram', str(site, 'instagram')],
    ['YouTube', str(site, 'youtube')],
    ['TikTok', str(site, 'tiktok')],
  ].filter(([, url]) => safeUrl(url));
  const phone = str(site, 'phone');
  const email = str(site, 'email');
  const address = str(site, 'address');

  return (
    <footer className="px-3 sm:px-4 pb-3 mt-8">
      <div className="rounded-[2rem] bg-ink text-white">
        <div className="container-page py-14 md:py-16 grid gap-12 md:grid-cols-12">
          <div className="md:col-span-4">
            <span className="inline-block bg-white rounded-3xl p-3"><Logo className="h-24 w-auto" /></span>
            <p className="mt-6 text-white/75 max-w-xs">{str(site, 'tagline')}</p>
          </div>
          <div className="md:col-span-3">
            <h2 className="font-display font-semibold uppercase tracking-wide text-white/60 text-sm">Explore</h2>
            <ul className="mt-4 grid grid-cols-2 md:grid-cols-1 gap-y-2.5 gap-x-4">
              {NAV.map(n => <li key={n.to}><Link to={n.to} className="text-white/85 hover:text-white">{n.label}</Link></li>)}
              <li><Link to="/register" className="text-white/85 hover:text-white">Choir registration</Link></li>
            </ul>
          </div>
          <div className="md:col-span-5">
            <h2 className="font-display font-semibold uppercase tracking-wide text-white/60 text-sm">Contact</h2>
            <ul className="mt-4 space-y-3 text-white/85">
              {phone && <li className="flex gap-3"><Phone size={18} className="mt-1 shrink-0 text-red-soft" aria-hidden="true" /><a href={`tel:${phone.replace(/\s/g, '')}`} className="hover:text-white num">{phone}</a></li>}
              {email && <li className="flex gap-3"><Mail size={18} className="mt-1 shrink-0 text-red-soft" aria-hidden="true" /><a href={`mailto:${email}`} className="hover:text-white break-all">{email}</a></li>}
              {address && <li className="flex gap-3"><MapPin size={18} className="mt-1 shrink-0 text-red-soft" aria-hidden="true" /><span className="whitespace-pre-line">{address}</span></li>}
            </ul>
            {socials.length > 0 && (
              <ul className="mt-6 flex flex-wrap gap-2">
                {socials.map(([label, url]) => (
                  <li key={label}><a href={safeUrl(url)} target="_blank" rel="noopener noreferrer" className="btn btn-ghost-light btn-sm">{label}</a></li>
                ))}
              </ul>
            )}
          </div>
        </div>
        <div className="border-t border-white/10">
          <div className="container-page py-6 flex flex-col sm:flex-row gap-3 sm:items-center justify-between text-sm text-white/60">
            <p>© <span className="num">{new Date().getFullYear()}</span> Tiro Mpane Foundation. All rights reserved.</p>
            <ul className="flex flex-wrap gap-x-5 gap-y-2">
              <li><Link to="/legal#privacy" className="hover:text-white">Privacy</Link></li>
              <li><Link to="/legal#terms" className="hover:text-white">Terms</Link></li>
              <li><Link to="/legal#cookies" className="hover:text-white">Cookies</Link></li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}
