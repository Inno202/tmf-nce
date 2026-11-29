import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { useLive } from '../lib/data';
import { qSponsors } from '../lib/queries';
import type { Sponsor } from '../lib/types';
import { Eyebrow, safeUrl } from '../lib/text';
import { useTitle } from '../lib/useTitle';

export default function Sponsors() {
  useTitle('Sponsors');
  const sponsors = useLive<Sponsor>(qSponsors(), []);
  return (
    <>
      <PageHero title="Sponsors and partners" image="photos/choir-red.webp" />
      <section className="section container-page">
        {sponsors.loading && <div className="grid grid-cols-2 md:grid-cols-4 gap-4">{[0, 1, 2, 3].map(i => <div key={i} className="skeleton aspect-[3/2]" />)}</div>}
        {sponsors.data.length > 0 && (
          <ul className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {sponsors.data.map(s => {
              const url = s.website ? safeUrl(s.website) : undefined;
              const inner = (
                <>
                  <div className="h-24 flex items-center justify-center">
                    {s.logo ? <img src={s.logo} alt="" loading="lazy" className="max-h-24 max-w-full object-contain" /> : <span className="font-display uppercase text-2xl text-center">{s.name}</span>}
                  </div>
                  <p className="mt-5 text-center font-medium">{s.name}</p>
                </>
              );
              return <li key={s.id} className="panel !p-6">{url ? <a href={url} target="_blank" rel="noopener noreferrer" className="block">{inner}</a> : inner}</li>;
            })}
          </ul>
        )}
        <div className="mt-14 rounded-3xl bg-sand p-8 sm:p-12 grid gap-6 md:grid-cols-12 md:items-center">
          <div className="md:col-span-8">
            <Eyebrow>Sponsorship</Eyebrow>
            <h2 className="statement text-3xl sm:text-4xl">Partner <strong>with us</strong></h2>
            <p className="mt-4 text-lg text-ink-soft max-w-2xl">Support choral music across South Africa and the region, and put your brand in front of choirs, families and audiences at every round, from the eliminations to the National Finals.</p>
          </div>
          <div className="md:col-span-4 md:text-right">
            <Link to="/contact" className="btn btn-dark">Talk to us <ArrowRight size={18} className="btn-arrow" aria-hidden="true" /></Link>
          </div>
        </div>
      </section>
    </>
  );
}
