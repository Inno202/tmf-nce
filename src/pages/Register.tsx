import { useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, CalendarClock, CircleDollarSign, Download, FileCheck2, Lock, Music } from 'lucide-react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { PageHero } from '../components/PageHero';
import { useContent, str } from '../content/store';
import { useAuth } from '../lib/auth';
import { fileSize, newReference, useLive } from '../lib/data';
import { qCategories, qPublishedSheets } from '../lib/queries';
import { COUNTRIES, DEFAULT_COUNTRY, PROVINCES, type Category, type Sheet } from '../lib/types';
import { RichText, safeUrl } from '../lib/text';
import { GENERAL } from './SongList';
import { F } from './Contact';
import { toast } from '../services/toast';
import { useTitle } from '../lib/useTitle';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^[+\d][\d\s()-]{6,19}$/;

const EMPTY = {
  choirName: '', categoryId: '', country: 'South Africa', province: '', town: '', institution: '', choristers: '',
  conductorName: '', conductorPhone: '', conductorEmail: '',
  sameContact: true, contactName: '', contactPhone: '', contactEmail: '',
  notes: '', agree: false,
};

export default function Register() {
  useTitle('Choir registration');
  const reg = useContent('registration');
  const { user, loading } = useAuth();
  const open = reg.open === true;

  return (
    <>
      <PageHero title="Choir registration" />
      <section className="section container-page grid gap-12 lg:grid-cols-12">
        <aside className="lg:col-span-4 space-y-6">
          <RichText text={str(reg, 'intro')} className="prose-tmf text-lg text-ink-soft" />
          <ul className="panel !p-6 space-y-5">
            <Fact icon={<CircleDollarSign size={20} />} label="Registration fee"><span className="num">{str(reg, 'fee')}</span> (non-refundable)</Fact>
            <Fact icon={<CalendarClock size={20} />} label="Registration closes"><span className="num">{str(reg, 'closes')}</span></Fact>
            <Fact icon={<FileCheck2 size={20} />} label="To complete">Register, pay by EFT or deposit, then upload your proof of payment.</Fact>
          </ul>
          <p className="text-sm text-ink-soft">Please read the <Link to="/rules" className="underline">rules</Link> and download the <Link to="/song-list" className="underline">prescribed music</Link> for your category.</p>
        </aside>

        <div className="lg:col-span-8">
          {!open ? (
            <div className="panel">
              <Lock size={28} className="text-ink-soft" aria-hidden="true" />
              <h2 className="h3 text-3xl mt-4">Registrations are closed</h2>
              <RichText text={str(reg, 'closedText')} className="prose-tmf mt-3 text-ink-soft" />
              {user && <Link to="/account" className="btn btn-outline mt-8">See my registrations</Link>}
            </div>
          ) : loading ? (
            <div className="skeleton h-96" />
          ) : !user ? (
            <div className="panel">
              <h2 className="h3 text-3xl">Start with an account</h2>
              <p className="mt-3 text-ink-soft">Your account keeps your registrations together, so you can upload your proof of payment and follow its status. It takes a minute.</p>
              <div className="mt-8 flex flex-col sm:flex-row gap-3">
                <Link to="/login" state={{ from: '/register', mode: 'signup' }} className="btn btn-primary">Create an account <ArrowRight size={18} className="btn-arrow" aria-hidden="true" /></Link>
                <Link to="/login" state={{ from: '/register' }} className="btn btn-outline">I have an account</Link>
              </div>
            </div>
          ) : (
            <RegistrationForm season={Number(str(reg, 'season')) || new Date().getFullYear()} />
          )}
        </div>
      </section>
    </>
  );
}

function Fact({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <li className="flex gap-4">
      <span className="w-11 h-11 rounded-full bg-red/10 text-red-deep flex items-center justify-center shrink-0" aria-hidden="true">{icon}</span>
      <div><p className="text-sm text-ink-soft">{label}</p><p className="font-medium">{children}</p></div>
    </li>
  );
}

function RegistrationForm({ season }: { season: number }) {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const cats = useLive<Category>(qCategories(), []);
  const openCats = useMemo(() => cats.data.filter(c => c.open), [cats.data]);
  const [f, setF] = useState({ ...EMPTY, conductorName: profile?.name || '', conductorEmail: user?.email || '', conductorPhone: profile?.phone || '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof EMPTY) => (e: { target: { value: string } }) => setF(s => ({ ...s, [k]: e.target.value }));
  const category = openCats.find(c => c.id === f.categoryId);

  const validate = () => {
    const e: Record<string, string> = {};
    if (f.choirName.trim().length < 2) e.choirName = 'Enter the choir name.';
    if (!category) e.categoryId = 'Choose a category.';
    if (!(COUNTRIES as readonly string[]).includes(f.country)) e.country = 'Choose a country.';
    if (f.country === DEFAULT_COUNTRY && !f.province) e.province = 'Choose your province.';
    if (f.town.trim().length < 2) e.town = 'Enter the town or city.';
    const n = Number(f.choristers);
    if (!Number.isInteger(n) || n < 4 || n > 300) e.choristers = 'Enter the number of choristers (4 to 300).';
    else if (category?.maxChoristers && n > category.maxChoristers) e.choristers = `${category.name} allows up to ${category.maxChoristers} choristers.`;
    if (f.conductorName.trim().length < 2) e.conductorName = 'Enter the conductor\'s name.';
    if (!PHONE.test(f.conductorPhone.trim())) e.conductorPhone = 'Enter a valid phone number.';
    if (!EMAIL.test(f.conductorEmail.trim())) e.conductorEmail = 'Enter a valid email address.';
    if (!f.sameContact) {
      if (f.contactName.trim().length < 2) e.contactName = 'Enter the contact person\'s name.';
      if (!PHONE.test(f.contactPhone.trim())) e.contactPhone = 'Enter a valid phone number.';
      if (!EMAIL.test(f.contactEmail.trim())) e.contactEmail = 'Enter a valid email address.';
    }
    if (!f.agree) e.agree = 'Please confirm to continue.';
    return e;
  };

  const submit = async (ev: FormEvent) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) {
      toast.error('Please check the highlighted fields.');
      document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
      return;
    }
    if (!user || !category) return;
    setBusy(true);
    const t = (s: string, n: number) => s.trim().slice(0, n);
    const data = {
      ownerUid: user.uid,
      year: season,
      choirName: t(f.choirName, 100),
      categoryId: category.id,
      categoryName: category.name,
      country: f.country,
      province: f.country === DEFAULT_COUNTRY ? f.province : '',
      town: t(f.town, 60),
      institution: t(f.institution, 100),
      choristers: Number(f.choristers),
      conductorName: t(f.conductorName, 80),
      conductorPhone: t(f.conductorPhone, 20),
      conductorEmail: t(f.conductorEmail, 120).toLowerCase(),
      contactName: f.sameContact ? t(f.conductorName, 80) : t(f.contactName, 80),
      contactPhone: f.sameContact ? t(f.conductorPhone, 20) : t(f.contactPhone, 20),
      contactEmail: (f.sameContact ? t(f.conductorEmail, 120) : t(f.contactEmail, 120)).toLowerCase(),
      notes: t(f.notes, 1000),
      status: 'awaiting_payment',
      pop: null,
      adminNote: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    // The registration number is the document's ID. If (very rarely) it is taken, try another.
    for (let attempt = 0; attempt < 3; attempt++) {
      const id = newReference(season);
      try {
        await setDoc(doc(db, 'registrations', id), data);
        toast.success('Registration saved. Now pay the fee and upload your proof of payment.');
        navigate(`/account#${id}`);
        return;
      } catch (err) {
        if ((err as { code?: string }).code !== 'permission-denied' || attempt === 2) {
          toast.error('The registration could not be saved. Check your connection and try again.');
          setBusy(false);
          return;
        }
      }
    }
  };

  if (cats.loading) return <div className="skeleton h-96" />;
  if (openCats.length === 0) {
    return (
      <div className="panel">
        <h2 className="h3 text-3xl">Categories are being set up</h2>
        <p className="mt-3 text-ink-soft">The categories for this season are not open yet. Please check back soon or <Link to="/contact" className="underline">contact us</Link>.</p>
      </div>
    );
  }

  const inv = (k: string) => ({ 'aria-invalid': !!errors[k] });

  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      <fieldset className="panel grid gap-5 sm:grid-cols-2">
        <legend className="h3 text-3xl float-left w-full mb-2">The choir</legend>
        <F label="Choir name" error={errors.choirName} className="sm:col-span-2"><input className="field" value={f.choirName} onChange={set('choirName')} maxLength={100} {...inv('choirName')} /></F>
        <F label="Category" error={errors.categoryId} hint={category?.maxChoristers ? `Up to ${category.maxChoristers} choristers.` : undefined}>
          <select className="field" value={f.categoryId} onChange={set('categoryId')} {...inv('categoryId')}>
            <option value="">Choose a category</option>
            {openCats.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </F>
        <F label="Number of choristers" error={errors.choristers}><input className="field num" inputMode="numeric" value={f.choristers} onChange={set('choristers')} maxLength={3} {...inv('choristers')} /></F>
        <F label="Country" error={errors.country}>
          <select className="field" value={f.country} onChange={e => setF(s => ({ ...s, country: e.target.value, province: e.target.value === DEFAULT_COUNTRY ? s.province : '' }))} {...inv('country')}>
            {COUNTRIES.map(c => <option key={c}>{c}</option>)}
          </select>
        </F>
        {f.country === DEFAULT_COUNTRY ? (
          <F label="Province" error={errors.province}>
            <select className="field" value={f.province} onChange={set('province')} {...inv('province')}>
              <option value="">Choose your province</option>
              {PROVINCES.map(p => <option key={p}>{p}</option>)}
            </select>
          </F>
        ) : <div className="hidden sm:block" aria-hidden="true" />}
        <F label="Town or city" error={errors.town}><input className="field" value={f.town} onChange={set('town')} maxLength={60} {...inv('town')} /></F>
        <F label="School, university, church or organisation (optional)"><input className="field" value={f.institution} onChange={set('institution')} maxLength={100} /></F>
      </fieldset>

      <PrescribedMusic category={category} season={season} />

      <fieldset className="panel grid gap-5 sm:grid-cols-2">
        <legend className="h3 text-3xl float-left w-full mb-2">Conductor</legend>
        <F label="Full name" error={errors.conductorName} className="sm:col-span-2"><input className="field" value={f.conductorName} onChange={set('conductorName')} maxLength={80} {...inv('conductorName')} /></F>
        <F label="Cellphone" error={errors.conductorPhone}><input className="field num" type="tel" value={f.conductorPhone} onChange={set('conductorPhone')} maxLength={20} {...inv('conductorPhone')} /></F>
        <F label="Email" error={errors.conductorEmail}><input className="field" type="email" value={f.conductorEmail} onChange={set('conductorEmail')} maxLength={120} {...inv('conductorEmail')} /></F>
        <label className="sm:col-span-2 flex items-center gap-3 min-h-[44px]">
          <input type="checkbox" className="w-5 h-5 accent-red" checked={f.sameContact} onChange={e => setF(s => ({ ...s, sameContact: e.target.checked }))} />
          <span>The conductor is also the contact person for this registration</span>
        </label>
        {!f.sameContact && (
          <>
            <F label="Contact person" error={errors.contactName} className="sm:col-span-2"><input className="field" value={f.contactName} onChange={set('contactName')} maxLength={80} {...inv('contactName')} /></F>
            <F label="Contact cellphone" error={errors.contactPhone}><input className="field num" type="tel" value={f.contactPhone} onChange={set('contactPhone')} maxLength={20} {...inv('contactPhone')} /></F>
            <F label="Contact email" error={errors.contactEmail}><input className="field" type="email" value={f.contactEmail} onChange={set('contactEmail')} maxLength={120} {...inv('contactEmail')} /></F>
          </>
        )}
      </fieldset>

      <div className="panel grid gap-5">
        <F label="Anything we should know? (optional)"><textarea className="field" rows={4} value={f.notes} onChange={set('notes')} maxLength={1000} /></F>
        <label className="flex items-start gap-3">
          <input type="checkbox" className="w-5 h-5 mt-1 accent-red shrink-0" checked={f.agree} onChange={e => setF(s => ({ ...s, agree: e.target.checked }))} aria-invalid={!!errors.agree} />
          <span>I have read the <Link to="/rules" className="underline">rules</Link>, I understand the registration fee is non-refundable, and I agree that the details above may be used to manage this registration (see the <Link to="/legal#privacy" className="underline">privacy policy</Link>).</span>
        </label>
        {errors.agree && <p className="error-text !mt-0" role="alert">{errors.agree}</p>}
        <button type="submit" className="btn btn-primary sm:justify-self-start" disabled={busy}>
          {busy ? 'Saving…' : <>Save and continue to payment <ArrowRight size={18} className="btn-arrow" aria-hidden="true" /></>}
        </button>
      </div>
    </form>
  );
}

/** The prescribed music for the category chosen above, ready to download. */
function PrescribedMusic({ category, season }: { category?: Category; season: number }) {
  const sheets = useLive<Sheet>(qPublishedSheets(), []);
  const pieces = useMemo(() => {
    if (!category) return [];
    const forCat = sheets.data.filter(s => s.categoryId === category.id || s.categoryId === GENERAL);
    // This season's music; if none is published yet, the most recent season's.
    const years = [...new Set(forCat.map(s => s.year))].sort((a, b) => b - a);
    const year = years.includes(season) ? season : years[0];
    return forCat.filter(s => s.year === year).sort((a, b) => a.type.localeCompare(b.type) || a.title.localeCompare(b.title));
  }, [sheets.data, category, season]);

  return (
    <section className="panel" aria-live="polite">
      <h2 className="h3 text-3xl flex items-center gap-3"><Music size={24} className="text-red-deep" aria-hidden="true" /> Prescribed music</h2>
      {!category ? (
        <p className="mt-3 text-ink-soft">Choose a category above to see the music your choir will perform.</p>
      ) : sheets.loading ? (
        <div className="skeleton h-20 mt-4" />
      ) : pieces.length === 0 ? (
        <p className="mt-3 text-ink-soft">The music for {category.name} has not been published yet. It will appear on the <Link to="/song-list" className="underline">Song List</Link> and on your account page.</p>
      ) : (
        <>
          <p className="mt-2 text-ink-soft">For {category.name}{pieces[0].year !== season ? <>, <span className="num">{pieces[0].year}</span> season</> : null}. One African and one Western piece are performed at every round.</p>
          <ul className="mt-4 divide-y divide-line">
            {pieces.map(s => (
              <li key={s.id} className="py-3 flex items-center gap-4 justify-between">
                <div className="min-w-0">
                  <p className="font-medium break-words">{s.title}</p>
                  <p className="text-sm text-ink-soft">{s.type}{s.composer ? ` · ${s.composer}` : ''} · <span className="num">{fileSize(s.size)}</span></p>
                </div>
                {safeUrl(s.url) && <a href={safeUrl(s.url)} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm shrink-0" aria-label={`Download ${s.title}`}><Download size={16} aria-hidden="true" /> PDF</a>}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
