import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { useBackToClose } from '../components/useBackToClose';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { PageHero } from '../components/PageHero';
import { useContent, str, registrationOpen } from '../content/store';
import { useAuth } from '../lib/auth';
import { fileSize, newReference, useLive } from '../lib/data';
import { qCategories, qPublishedSheets } from '../lib/queries';
import { COUNTRIES, DEFAULT_COUNTRY, PROVINCES, type Category, type Sheet } from '../lib/types';
import { RichText, safeUrl } from '../lib/text';
import { GENERAL } from './SongList';
import { F } from './Contact';
import { toast } from '../services/toast';
import { useTitle } from '../lib/useTitle';
import { Spinner } from '../components/Spinner';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^[+\d][\d\s()-]{6,19}$/;

const EMPTY = {
  choirName: '', categoryId: '', country: 'South Africa', province: '', town: '', institution: '', choristers: '',
  conductorName: '', conductorPhone: '', conductorEmail: '',
  sameContact: true, contactName: '', contactPhone: '', contactEmail: '',
  africanPiece: '', westernPiece: '',
  notes: '', agree: false,
};

export default function Register() {
  useTitle('Choir registration');
  const reg = useContent('registration');
  const { user, loading } = useAuth();
  // Re-checked every half minute, so a page left open closes on time.
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const t = window.setInterval(() => setNow(Date.now()), 30000); return () => window.clearInterval(t); }, []);
  const open = registrationOpen(reg, now);
  // Anyone who arrives (or tries to submit) after closing is told so in a dialog.
  const [closedNotice, setClosedNotice] = useState(false);
  const [shown, setShown] = useState(false);
  useEffect(() => { if (!open && !shown) { setClosedNotice(true); setShown(true); } }, [open, shown]);

  return (
    <>
      <PageHero title="Choir registration" image="photos/choir-white.webp" />
      <section className="section container-page grid gap-12 lg:grid-cols-12">
        <aside className="lg:col-span-4 space-y-6">
          <RichText text={str(reg, 'intro')} className="prose-tmf text-lg text-ink-soft" />
          <ul className="panel !p-6 space-y-5">
            <Fact label="Registration fee"><span className="num">{str(reg, 'fee')}</span> (non-refundable)</Fact>
            <Fact label="Registration closes"><span className="num">{str(reg, 'closes')}</span></Fact>
            <Fact label="To complete">Register, pay by EFT or deposit, then upload your proof of payment.</Fact>
          </ul>
          <p className="text-sm text-ink-soft">Please read the <Link to="/rules" className="underline">rules</Link> and download the <Link to="/prescribed-music" className="underline">prescribed music</Link> for your category.</p>
        </aside>

        <div className="lg:col-span-8">
          {!open ? (
            <div className="panel">             <h2 className="h3 text-3xl mt-4">Registrations are closed</h2>
              <RichText text={str(reg, 'closedText')} className="prose-tmf mt-3 text-ink-soft" />
              {user && <Link to="/account" className="btn btn-outline mt-8">See my registrations</Link>}
            </div>
          ) : loading ? (
            <div className="skeleton h-96" />
          ) : !user ? (
            <div className="panel">
              <h2 className="h3 text-3xl">Start with an account</h2>
              <p className="mt-3 text-ink-soft">Your account keeps your registrations together, so you can upload your proof of payment and follow its status. It takes a minute.</p>
              <div className="mt-8 even-row sm-natural">
                <Link to="/login" state={{ from: '/register', mode: 'signup' }} className="btn btn-primary">Create an account <ArrowRight size={18} className="btn-arrow" aria-hidden="true" /></Link>
                <Link to="/login" state={{ from: '/register' }} className="btn btn-outline">I have an account</Link>
              </div>
            </div>
          ) : (
            <RegistrationForm season={Number(str(reg, 'season')) || new Date().getFullYear()} stillOpen={() => registrationOpen(reg)} onClosed={() => setClosedNotice(true)} />
          )}
        </div>
      </section>
      <ClosedDialog open={closedNotice} onClose={() => setClosedNotice(false)} text={str(reg, 'closedText')} signedIn={!!user} />
    </>
  );
}

function ClosedDialog({ open, onClose, text, signedIn }: { open: boolean; onClose: () => void; text: string; signedIn: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  useBackToClose(open, onClose);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) { d.showModal(); d.querySelector<HTMLElement>('[data-autofocus]')?.focus(); }
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog ref={ref} className="confirm-dialog" onCancel={e => { e.preventDefault(); onClose(); }} aria-labelledby="closed-title">
      {open && (
        <div className="p-6 sm:p-8">
          <h2 id="closed-title" className="h3">Registrations are closed</h2>
          <RichText text={text || 'Registrations for this season are closed.'} className="prose-tmf mt-3 text-ink-soft" />
          <p className="mt-3 text-ink-soft">For questions, contact us at <a className="underline" href="mailto:info@tmfnce.co.za">info@tmfnce.co.za</a>.</p>
          <div className="mt-6 even-cols">
            {signedIn ? <Link to="/account" className="btn btn-outline" onClick={onClose}>My registrations</Link> : <Link to="/contact" className="btn btn-outline" onClick={onClose}>Contact us</Link>}
            <button type="button" className="btn btn-primary" onClick={onClose} data-autofocus>OK</button>
          </div>
        </div>
      )}
    </dialog>
  );
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <li>
      <p className="text-sm text-ink-soft">{label}</p>
      <p className="font-medium">{children}</p>
    </li>
  );
}

function RegistrationForm({ season, stillOpen, onClosed }: { season: number; stillOpen: () => boolean; onClosed: () => void }) {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const cats = useLive<Category>(qCategories(), []);
  const openCats = useMemo(() => cats.data.filter(c => c.open), [cats.data]);
  const [f, setF] = useState({ ...EMPTY, conductorName: profile?.name || '', conductorEmail: user?.email || '', conductorPhone: profile?.phone || '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof EMPTY) => (e: { target: { value: string } }) => setF(s => ({ ...s, [k]: e.target.value }));
  const category = openCats.find(c => c.id === f.categoryId);
  const sheets = useLive<Sheet>(qPublishedSheets(), []);
  const pieces = useMemo(() => categoryPieces(sheets.data, category, season), [sheets.data, category, season]);
  // A new category has its own list: clear pieces chosen for the previous one.
  useEffect(() => { setF(s => ({ ...s, africanPiece: '', westernPiece: '' })); }, [f.categoryId]);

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
    else if (category?.minChoristers && n < category.minChoristers) e.choristers = `${category.name} needs at least ${category.minChoristers} choristers.`;
    if (pieces.african.length && !f.africanPiece) e.africanPiece = 'Choose your African piece.';
    if (pieces.western.length && !f.westernPiece) e.westernPiece = 'Choose your Western piece.';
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
    if (!stillOpen()) { onClosed(); return; }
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
      africanPiece: f.africanPiece.slice(0, 200),
      westernPiece: f.westernPiece.slice(0, 200),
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
    // The registration number is the document's ID. A clash is about one in 33 million, so
    // one retry covers it; a second refusal means the database rules refused the details.
    const slow = window.setTimeout(() => toast.info('Still saving. If your connection is weak, keep this page open.'), 12000);
    try {
      for (let attempt = 0; attempt < 2; attempt++) {
        const id = newReference(season);
        try {
          await setDoc(doc(db, 'registrations', id), data);
          toast.success('Registration saved. Now pay the fee and upload your proof of payment.');
          navigate(`/account#${id}`);
          return;
        } catch (err) {
          const code = (err as { code?: string }).code || '';
          if (code === 'permission-denied' && attempt === 0) continue;
          console.error('Registration not saved', code, err);
          toast.error(code === 'permission-denied'
            ? 'The registration was refused by the website\'s database. Please try again later or email info@tmfnce.co.za. (Error: access refused)'
            : code === 'unavailable'
              ? 'No connection to the website. Check your internet and try again.'
              : `The registration could not be saved. Please try again. (Error: ${code || 'unknown'})`);
          return;
        }
      }
    } finally {
      window.clearTimeout(slow);
      setBusy(false);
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
        <F label="Category" error={errors.categoryId} hint={category ? choristerHint(category) : undefined}>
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

      <PrescribedMusic
        category={category}
        pieces={pieces}
        value={{ african: f.africanPiece, western: f.westernPiece }}
        errors={{ african: errors.africanPiece, western: errors.westernPiece }}
        onChange={(k, v) => setF(s => ({ ...s, [k === 'african' ? 'africanPiece' : 'westernPiece']: v }))}
      />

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
          {busy ? <><Spinner label="Saving" /> Saving your registration</> : <>Save and continue to payment <ArrowRight size={18} className="btn-arrow" aria-hidden="true" /></>}
        </button>
      </div>
    </form>
  );
}

const pieceLabel = (s: Sheet) => [s.title, s.composer].filter(Boolean).join(' - ');

function choristerHint(c: Category) {
  if (c.minChoristers && c.maxChoristers) return `${c.minChoristers} to ${c.maxChoristers} choristers.`;
  if (c.maxChoristers) return `Up to ${c.maxChoristers} choristers.`;
  if (c.minChoristers) return `At least ${c.minChoristers} choristers.`;
  return undefined;
}

/** This season's list for the category (or the latest season that has one), split by type. */
function categoryPieces(all: Sheet[], category: Category | undefined, season: number) {
  if (!category) return { african: [] as Sheet[], western: [] as Sheet[], other: [] as Sheet[], year: season };
  const mine = all.filter(s => s.categoryId === category.id);
  const years = [...new Set(mine.map(s => s.year))].sort((a, b) => b - a);
  const year = years.includes(season) ? season : years[0] ?? season;
  const inYear = [...mine.filter(s => s.year === year), ...all.filter(s => s.categoryId === GENERAL && s.year === year)]
    .sort((a, b) => a.title.localeCompare(b.title));
  return { african: inYear.filter(s => s.type === 'African'), western: inYear.filter(s => s.type === 'Western'), other: inYear.filter(s => s.type === 'Other'), year };
}

type Pieces = ReturnType<typeof categoryPieces>;

/** Choose the African and Western pieces from the category's list; every sheet can be downloaded. */
function PrescribedMusic({ category, pieces, value, errors, onChange }: {
  category?: Category; pieces: Pieces; value: { african: string; western: string };
  errors: { african?: string; western?: string }; onChange: (k: 'african' | 'western', v: string) => void;
}) {
  const all = [...pieces.african, ...pieces.western, ...pieces.other];
  return (
    <section className="panel grid gap-5" aria-live="polite">
      <div>
        <h2 className="h3">Music</h2>
        <p className="mt-1 text-ink-soft">
          {!category ? 'Choose a category above to see its list of pieces.'
            : all.length === 0 ? <>The list for {category.name} has not been published yet. It will appear here and on the <Link to="/prescribed-music" className="underline">Prescribed music</Link>.</>
            : <>Choose one African and one Western piece from the {category.name} list{pieces.year ? <> (<span className="num">{pieces.year}</span>)</> : null}.</>}
        </p>
      </div>
      {category && (pieces.african.length > 0 || pieces.western.length > 0) && (
        <div className="grid gap-5 sm:grid-cols-2">
          {pieces.african.length > 0 && (
            <F label="African piece" error={errors.african}>
              <select className="field" value={value.african} onChange={e => onChange('african', e.target.value)} aria-invalid={!!errors.african}>
                <option value="">Choose a piece</option>
                {pieces.african.map(s => <option key={s.id} value={pieceLabel(s)}>{pieceLabel(s)}</option>)}
              </select>
            </F>
          )}
          {pieces.western.length > 0 && (
            <F label="Western piece" error={errors.western}>
              <select className="field" value={value.western} onChange={e => onChange('western', e.target.value)} aria-invalid={!!errors.western}>
                <option value="">Choose a piece</option>
                {pieces.western.map(s => <option key={s.id} value={pieceLabel(s)}>{pieceLabel(s)}</option>)}
              </select>
            </F>
          )}
        </div>
      )}
      {all.length > 0 && (
        <details className="rounded-2xl bg-sand px-5 py-1">
          <summary className="min-h-11 flex items-center font-medium">Download the sheet music (<span className="num">{all.length}</span>)</summary>
          <ul className="divide-y divide-line pb-2">
            {all.map(s => (
              <li key={s.id} className="py-3 flex items-center gap-4 justify-between">
                <span className="min-w-0"><span className="font-medium break-words">{s.title}</span> <span className="text-sm text-ink-soft">{s.type} · <span className="num">{fileSize(s.size)}</span></span></span>
                {safeUrl(s.url) && <a href={safeUrl(s.url)} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm shrink-0">PDF</a>}
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}
