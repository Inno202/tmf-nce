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
          <Eyebrow>About TMFNCE</Eyebrow>
          <h2 className="statement text-3xl sm:text-4xl"><AccentTitle text={str(c, 'title')} /></h2>
          <RichText text={str(c, 'body')} className="prose-tmf mt-8 text-lg text-ink-soft" />
        </div>
        {str(c, 'image') && (
          <div className="lg:col-span-5 frame aspect-[4/5] self-start group">
            <Photo src={str(c, 'image')} alt="Choir on stage" className="w-full h-full zoom-photo" />
          </div>
        )}
      </section>
      <section className="pb-16 md:pb-24 container-page">
        <Eyebrow>Our values</Eyebrow>
        <h2 className="h2">What we stand for</h2>
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {list(c, 'pillars').map((p, i) => (
            <li key={i} className="panel !p-7">
              <h3 className="h3">{p.title}</h3>
              <p className="mt-3 text-ink-soft">{p.text}</p>
            </li>
          ))}
        </ul>
      </section>
      <section className="px-3 sm:px-4">
        <div className="rounded-[2rem] bg-sand section">
          <div className="container-page grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5"><Eyebrow>The Tiro Mpane Foundation</Eyebrow><h2 className="statement text-3xl sm:text-4xl"><AccentTitle text={str(c, 'foundationTitle')} /></h2></div>
            <div className={str(c, 'image') ? 'lg:col-span-7' : 'lg:col-span-9'}>
              <RichText text={str(c, 'foundationText')} className="prose-tmf text-lg text-ink-soft" />
              <div className="mt-8 flex flex-col sm:flex-row gap-3">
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
