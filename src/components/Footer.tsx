import { Link } from 'react-router-dom';
import { Logo } from './Brand';
import { NAV } from './Navbar';
import { useContent, str } from '../content/store';
import { safeUrl } from '../lib/text';

// Brand marks drawn inline (no third-party requests).
const ICONS: Record<string, React.ReactNode> = {
  Facebook: <path d="M14 8.5V7c0-.7.3-1 1-1h1.5V3H14c-2.4 0-3.5 1.5-3.5 3.6v1.9H8.5V11.5h2V21h3.5v-9.5h2.3l.4-3H14z" />,
  Instagram: <><rect x="3.5" y="3.5" width="17" height="17" rx="5" fill="none" stroke="currentColor" strokeWidth="1.8" /><circle cx="12" cy="12" r="3.8" fill="none" stroke="currentColor" strokeWidth="1.8" /><circle cx="17.2" cy="6.8" r="1.1" /></>,
  TikTok: <path d="M16.6 3c.4 2.1 1.6 3.4 3.7 3.6v3.1c-1.4.1-2.6-.3-3.7-1v6.1c0 3.6-2.9 5.7-5.7 5.7a5.6 5.6 0 0 1-1-11.2v3.2a2.5 2.5 0 1 0 2 2.5V3h4.7z" />,
  YouTube: <path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.3 5 12 5 12 5s-6.3 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8C5.7 19 12 19 12 19s6.3 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8zM10 15V9l5.2 3L10 15z" />,
};

export function Footer() {
  const site = useContent('site');
  const socials = (['Facebook', 'Instagram', 'TikTok', 'YouTube'] as const)
    .map(label => [label, safeUrl(str(site, label.toLowerCase()))] as const)
    .filter(([, url]) => url);
  const email = str(site, 'email');
  const phone = str(site, 'phone');
  const address = str(site, 'address');
  const contact = [
    phone && <a key="p" href={`tel:${phone.replace(/\s/g, '')}`} className="num">{phone}</a>,
    email && <a key="e" href={`mailto:${email}`}>{email}</a>,
    address && <span key="a">{address.replace(/\n/g, ', ')}</span>,
  ].filter(Boolean);

  return (
    <footer className="bg-ink text-white/80 mt-16">
      <div className="container-page flex flex-col items-center text-center gap-7 pt-16 pb-12 md:pt-20">
        <Link to="/" className="inline-block bg-white rounded-2xl p-2.5" aria-label="TMF-NCE home"><Logo className="h-20 w-auto" /></Link>
        <ul className="flex flex-wrap justify-center gap-x-7 gap-y-0 max-w-5xl">
          <li><Link to="/" className="footer-link">Home</Link></li>
          {NAV.map(n => <li key={n.to}><Link to={n.to} className="footer-link">{n.label}</Link></li>)}
          <li><Link to="/register" className="footer-link">Registration</Link></li>
        </ul>
        {contact.length > 0 && (
          <p className="flex flex-wrap justify-center items-center gap-x-3 text-sm [&_a]:min-h-11 [&_a]:inline-flex [&_a]:items-center [&_a:hover]:text-white [&_a:hover]:underline">
            {contact.map((c, i) => <span key={i} className="inline-flex items-center gap-3">{i > 0 && <span aria-hidden="true" className="text-white/30">·</span>}{c}</span>)}
          </p>
        )}
        {socials.length > 0 && (
          <ul className="flex justify-center gap-2">
            {socials.map(([label, url]) => (
              <li key={label}>
                <a href={url} target="_blank" rel="noopener noreferrer" aria-label={label} className="w-11 h-11 inline-flex items-center justify-center rounded-full border border-white/20 text-white hover:bg-red hover:border-red transition-colors">
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">{ICONS[label]}</svg>
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="border-t border-white/10">
        <div className="container-page grid gap-1 justify-items-center text-center text-sm text-white/60 py-5 md:grid-cols-[1fr_auto_1fr] md:items-center">
          <p className="md:justify-self-start order-2 md:order-none">© <span className="num">{new Date().getFullYear()}</span> Tiro Mpane Foundation National Choral Eisteddfod</p>
          <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="font-display font-medium text-white/80 hover:text-white min-h-11 order-1 md:order-none">Back to top</button>
          <ul className="flex gap-5 md:justify-self-end order-3 md:order-none">
            <li><Link to="/legal#privacy" className="min-h-11 inline-flex items-center hover:text-white hover:underline">Privacy</Link></li>
            <li><Link to="/legal#terms" className="min-h-11 inline-flex items-center hover:text-white hover:underline">Terms</Link></li>
            <li><Link to="/legal#cookies" className="min-h-11 inline-flex items-center hover:text-white hover:underline">Cookies</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
