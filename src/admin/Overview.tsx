import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '../lib/auth';
import { canEdit, canRegistrar, type Message, type Registration, type RegStatus } from '../lib/types';
import { useLive } from '../lib/data';
import { qMessages, qRegistrations } from '../lib/queries';
import { useContent, str, registrationOpen } from '../content/store';
import { finalsDate, finalsFirstDate, formatSA, seasonClosed, seasonClosesMs } from '../lib/season';
import { AdminTitle } from './AdminApp';

export default function Overview() {
  const { profile } = useAuth();
  const role = profile?.role;
  const reg = useContent('registration');
  const season = Number(str(reg, 'season')) || new Date().getFullYear();

  return (
    <>
      <AdminTitle title={`Hello, ${(profile?.name || '').split(' ')[0] || 'there'}`} />
      {canRegistrar(role) && <RegistrarStats season={season} open={registrationOpen(reg)} />}
      {canEdit(role) && (
        <section className="mt-10">
          <h2 className="h3">Update the website</h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {[
              ['/admin/sheets', 'Upload music sheets', 'PDFs for each category, free for choirs to download.'],
              ['/admin/content', 'Edit page content', 'Text, photos, bank details and registration dates.'],
              ['/admin/news', 'Post news', 'Announcements, dates and results.'],
              ['/admin/gallery', 'Add photos', 'Photos from the eliminations and finals.'],
            ].map(([to, title, text]) => (
              <li key={to}>
                <Link to={to} className="panel !p-6 block h-full hover:ring-2 hover:ring-ink/10 transition">
                  <p className="font-medium text-lg flex items-center justify-between gap-2">{title} <ArrowRight size={18} aria-hidden="true" /></p>
                  <p className="text-ink-soft text-sm mt-2">{text}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

function RegistrarStats({ season, open }: { season: number; open: boolean }) {
  const regs = useLive<Registration>(qRegistrations(season), [season]);
  const reg = useContent('registration');
  const msgs = useLive<Message>(qMessages(), []);
  const count = (s: RegStatus) => regs.data.filter(r => r.status === s).length;
  const active = regs.data.filter(r => r.status !== 'withdrawn');
  const byCat = Object.entries(active.reduce<Record<string, number>>((m, r) => ({ ...m, [r.categoryName]: (m[r.categoryName] || 0) + 1 }), {})).sort((a, b) => b[1] - a[1]);
  const unhandled = msgs.data.filter(m => !m.handled).length;

  const tiles: [string, number, string][] = [
    ['Proof to check', count('pop_submitted'), '/admin/registrations?pay=check'],
    ['Unpaid', regs.data.filter(r => !['verified', 'withdrawn'].includes(r.status)).length, '/admin/registrations?pay=unpaid'],
    ['Paid', count('verified'), '/admin/registrations?pay=paid'],
    ['New messages', unhandled, '/admin/messages'],
  ];

  return (
    <section>
      <p className="text-ink-soft">
        <span className="num">{season}</span> season{finalsDate(reg) ? <> · National Finals {finalsFirstDate(reg) !== finalsDate(reg) ? 'start ' : ''}<span className="num">{formatSA(Date.parse(`${finalsFirstDate(reg)}T12:00:00+02:00`))}</span> · season {seasonClosed(reg) ? 'closed' : 'closes'} <span className="num">{formatSA(seasonClosesMs(reg)!)}</span></> : null} · registrations are <span className={open ? 'text-green-deep font-medium' : 'text-red-deep font-medium'}>{open ? 'open' : 'closed'}</span> · <span className="num">{active.length}</span> active registrations
      </p>
      <ul className="mt-6 grid gap-3 grid-cols-2 xl:grid-cols-4">
        {tiles.map(([label, n, to]) => (
          <li key={label}>
            <Link to={to} className="panel !p-6 block hover:ring-2 hover:ring-ink/10 transition">
              <p className="text-sm text-ink-soft">{label}</p>
              {regs.loading ? <div className="skeleton h-12 w-16 mt-2" /> : <p className="display num text-5xl mt-2">{n}</p>}
            </Link>
          </li>
        ))}
      </ul>
      {byCat.length > 0 && (
        <div className="panel mt-6">
          <h2 className="h3">By category</h2>
          <ul className="mt-4 divide-y divide-line">
            {byCat.map(([name, n]) => <li key={name} className="py-3 flex justify-between"><span>{name}</span><span className="num font-medium">{n}</span></li>)}
          </ul>
          <p className="text-sm text-ink-soft mt-4">Withdrawn registrations are not counted.</p>
        </div>
      )}
    </section>
  );
}
