import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { Photo } from '../components/Brand';
import { useContent, str, list } from '../content/store';
import { AccentTitle, Eyebrow, RichText } from '../lib/text';
import { useTitle } from '../lib/useTitle';

export default function About() {
  useTitle('About');
  const c = useContent('about');
  return (
    <>
      <PageHero title="About the Eisteddfod" image={str(c, 'heroImage')} />
      <section className="section container-page grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className={str(c, 'image') ? 'lg:col-span-7' : 'lg:col-span-9'}>
          <Eyebrow>About TMF-NCE</Eyebrow>
          <h2 className="statement text-3xl sm:text-4xl"><AccentTitle text={str(c, 'title')} /></h2>
          <RichText text={str(c, 'body')} className="prose-tmf mt-8 text-lg text-ink-soft" />
        </div>
        {str(c, 'image') && (
          <div className="lg:col-span-5 frame aspect-[4/5] self-start group">
            <Photo src={str(c, 'image')} alt="Choir on stage" className="w-full h-full zoom-photo" />
          </div>
        )}
      </section>
      {str(c, 'impactText') && (
        <section className="bg-white border-y border-line">
          <div className="container-page section grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4"><Eyebrow>{str(c, 'impactTitle') || 'Impact'}</Eyebrow></div>
            <RichText text={str(c, 'impactText')} className="prose-tmf lg:col-span-8 lead" />
          </div>
        </section>
      )}
      <section className="section container-page">
        <h2 className="h2">{str(c, 'pillarsTitle')}</h2>
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {list(c, 'pillars').filter(p => p.text).map((p, i) => (
            <li key={i} className="panel !p-7 flex gap-4">
              <span className="num font-display font-semibold text-red-deep shrink-0">{String(i + 1).padStart(2, '0')}</span>
              <p className="text-ink">{p.text}</p>
            </li>
          ))}
        </ul>
      </section>
      <section className="px-3 sm:px-4">
        <div className="rounded-[2rem] bg-sand section">
          <div className="container-page grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7"><Eyebrow>Join the movement</Eyebrow><h2 className="statement text-2xl sm:text-3xl"><AccentTitle text={str(c, 'foundationTitle')} /></h2></div>
            <div className="lg:col-span-5 lg:pt-10">
              <RichText text={str(c, 'foundationText')} className="prose-tmf text-lg text-ink-soft" />
              <div className="mt-8 even-row sm-natural">
                <Link to="/rules" className="btn btn-dark">Read the rules <ArrowRight size={18} className="btn-arrow" aria-hidden="true" /></Link>
                <Link to="/contact" className="btn btn-outline">Contact us</Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
