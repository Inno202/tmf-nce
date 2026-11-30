import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { doc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { getDownloadURL, ref } from 'firebase/storage';
import { ArrowRight } from 'lucide-react';
import { db, storage } from '../lib/firebase';
import { logOut, useAuth } from '../lib/auth';
import { checkFile, fileSize, formatStamp, removeFile, storageMessage, uploadFile, useLive, FILE_RULES } from '../lib/data';
import { qMyRegistrations, qRegistrationsByEmail } from '../lib/queries';
import { isStaff, place, STATUS_LABEL, type Registration, type RegStatus } from '../lib/types';
import { useContent, str } from '../content/store';
import { toast } from '../services/toast';
import { confirmAction } from '../services/confirm';
import { useTitle } from '../lib/useTitle';
import { BankingDialog, ChoirDetailsDialog, ProfileDetails } from './AccountDialogs';
import { formatWhen } from '../lib/data';

export const STATUS_STYLE: Record<RegStatus, string> = {
  awaiting_payment: 'bg-gold/20 text-gold-deep',
  pop_submitted: 'bg-indigo/10 text-indigo',
  verified: 'bg-green/10 text-green-deep',
  rejected: 'bg-red/10 text-red-deep',
  withdrawn: 'bg-sand text-ink-soft',
};

export default function Account() {
  useTitle('My account');
  const { user, profile } = useAuth();
  // The choir's registrations: those this account created, and those that name this
  // account's confirmed email as the conductor's or contact's email (so a conductor can
  // use the choir's account or their own and see the same registration).
  const email = user?.emailVerified && user.email ? user.email : '';
  const own = useLive<Registration>(user ? qMyRegistrations(user.uid) : null, [user?.uid]);
  const asConductor = useLive<Registration>(email ? qRegistrationsByEmail('conductorEmail', email) : null, [email]);
  const asContact = useLive<Registration>(email ? qRegistrationsByEmail('contactEmail', email) : null, [email]);
  const regs = {
    loading: own.loading || (!!email && (asConductor.loading || asContact.loading) && !asConductor.error && !asContact.error),
    error: own.error,
    data: [...new Map([...own.data, ...(asConductor.error ? [] : asConductor.data), ...(asContact.error ? [] : asContact.data)].map(r => [r.id, r])).values()],
  };
  const { hash } = useLocation();
  const sorted = [...regs.data].sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));

  useEffect(() => {
    if (!hash || regs.loading) return;
    document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [hash, regs.loading]);

  return (
    <section className="container-page py-12 md:py-16">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
        <div>
          <p className="text-ink-soft break-anywhere">Signed in as <span className="font-medium text-ink">{profile?.name || user?.displayName || user?.email}</span></p>
          <h1 className="display text-4xl sm:text-5xl mt-2">My account</h1>
        </div>
        <div className="even-row sm-natural">
          {isStaff(profile?.role) && <Link to="/admin" className="btn btn-dark">Admin area</Link>}
          <Link to="/register" className="btn btn-primary">Register a choir</Link>
          <button type="button" className="btn btn-outline" onClick={() => logOut()}>Sign out</button>
        </div>
      </div>

      {user && !user.emailVerified && user.providerData.some(p => p.providerId === 'password') && (
        <p className="mt-8 rounded-2xl bg-gold/15 text-gold-deep px-5 py-4">Please confirm your email address with the link we sent you. Once it is confirmed, any registration that gives this email as the conductor's or contact's email also appears here.</p>
      )}

      <h2 className="h2 mt-12">My choirs</h2>
      <div className="mt-6 space-y-6">
        {regs.loading && <div className="skeleton h-72" />}
        {regs.error && <p className="error-text">{regs.error}</p>}
        {!regs.loading && sorted.length === 0 && (
          <div className="panel text-center py-14">
            <p className="h3 text-3xl">No registrations yet</p>
            <p className="text-ink-soft mt-2">Register your choir to take part this season.</p>
            <Link to="/register" className="btn btn-primary mt-8">Register a choir <ArrowRight size={18} className="btn-arrow" aria-hidden="true" /></Link>
          </div>
        )}
        {sorted.map(r => <RegistrationCard key={r.id} reg={r} />)}
      </div>

      <div className="mt-12"><ProfileDetails /></div>
    </section>
  );
}

function RegistrationCard({ reg }: { reg: Registration }) {
  const [editing, setEditing] = useState<'details' | 'bank' | null>(null);
  const pay = useContent('registration');
  const { user } = useAuth();
  const input = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const canUpload = ['awaiting_payment', 'pop_submitted', 'rejected'].includes(reg.status);
  const showBank = ['awaiting_payment', 'rejected'].includes(reg.status);
  const bank = [
    ['Bank', str(pay, 'bankName')], ['Account name', str(pay, 'accountName')], ['Account number', str(pay, 'accountNumber')],
    ['Branch code', str(pay, 'branchCode')], ['Account type', str(pay, 'accountType')], ['Swift code', str(pay, 'swift')],
  ].filter(([, v]) => v);

  const upload = async (file: File) => {
    const problem = checkFile(file, 'pop');
    if (problem) { toast.error(problem); return; }
    if (!user) return;
    setProgress(0);
    const old = reg.pop?.path;
    try {
      const { path } = await uploadFile(`pop/${user.uid}/${reg.id}`, file, setProgress, false);
      await updateDoc(doc(db, 'registrations', reg.id), {
        pop: { path, name: file.name.slice(0, 120), type: file.type, size: file.size, uploadedAt: serverTimestamp() },
        status: 'pop_submitted',
        updatedAt: serverTimestamp(),
      });
      if (old && old !== path) removeFile(old).catch(() => undefined);
      toast.success('Proof of payment uploaded. We will verify it and update the status here.');
    } catch (err) {
      toast.error(storageMessage(err));
    } finally {
      setProgress(null);
      if (input.current) input.current.value = '';
    }
  };

  const viewPop = async () => {
    if (!reg.pop) return;
    // Opened straight away (before the link is ready) so phones do not block the new tab.
    const tab = window.open('', '_blank');
    if (tab) tab.opener = null;
    try {
      const url = await getDownloadURL(ref(storage, reg.pop.path));
      if (tab) tab.location.href = url; else window.location.href = url;
    } catch {
      tab?.close();
      toast.error('Could not open the file. Try again.');
    }
  };

  const withdraw = async () => {
    const ok = await confirmAction({
      title: `Withdraw ${reg.choirName}?`,
      message: 'The registration fee is non-refundable. You can register again later while registrations are open.',
      confirmLabel: 'Withdraw', tone: 'danger',
    });
    if (!ok) return;
    try {
      await updateDoc(doc(db, 'registrations', reg.id), { status: 'withdrawn', updatedAt: serverTimestamp() });
      toast.success('Registration withdrawn.');
    } catch { toast.error('Could not withdraw. Try again.'); }
  };

  const copy = (text: string) => navigator.clipboard?.writeText(text).then(() => toast.success('Copied.'), () => undefined);

  return (
    <article id={reg.id} className="panel scroll-mt-28">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="min-w-0">
          <span className={`chip ${STATUS_STYLE[reg.status]}`}>{STATUS_LABEL[reg.status]}</span>
          <h2 className="h3 text-3xl mt-3 break-words">{reg.choirName}</h2>
          <p className="text-ink-soft mt-1">{reg.categoryName} · {reg.town}, {place(reg)} · <span className="num">{reg.choristers}</span> choristers · <span className="num">{reg.year}</span> season</p>
          {(reg.westernPiece || reg.africanPiece) && (
            <p className="text-sm text-ink-soft mt-2">{[reg.westernPiece && `Western: ${reg.westernPiece}`, reg.africanPiece && `African: ${reg.africanPiece}`].filter(Boolean).join(' · ')}</p>
          )}
        </div>
        <div className="sm:text-right shrink-0">
          <p className="text-sm text-ink-soft">Registration number</p>
          <button type="button" onClick={() => copy(reg.id)} className="num font-display text-2xl tracking-wide inline-flex items-center gap-2 hover:text-red-deep" aria-label={`Copy registration number ${reg.id}`}>
            {reg.id}           </button>
        </div>
      </div>

      {reg.status === 'verified' && (
        <p className="mt-6 rounded-2xl bg-green/10 text-green-deep px-5 py-4">Your payment is verified and your registration is complete.</p>
      )}
      {(reg.notices?.length ?? 0) > 0 && (
        <div className="mt-6 rounded-2xl bg-sand px-5 py-4">
          <p className="font-medium">Notices from the registrations team</p>
          <ul className="mt-2 grid gap-3">
            {[...reg.notices!].reverse().map((n, i) => (
              <li key={i}><span className="num text-sm text-ink-soft block">{formatWhen(n.at)}</span><span className="whitespace-pre-line break-anywhere">{n.text}</span></li>
            ))}
          </ul>
        </div>
      )}
      {reg.adminNote && (
        <div className={`mt-6 rounded-2xl px-5 py-4 ${reg.status === 'rejected' ? 'bg-red/5 text-red-deep' : 'bg-sand text-ink'}`} role="note">
          <p className="font-medium">{reg.status === 'rejected' ? 'Needs your attention' : 'Note from the registrations team'}</p>
          <p className="mt-1 whitespace-pre-line break-anywhere">{reg.adminNote}</p>
        </div>
      )}

      {showBank && (
        <div className="mt-6 rounded-2xl bg-sand p-5 sm:p-6">
          <h3 className="font-medium">Pay <span className="num">{str(pay, 'fee')}</span> by EFT or deposit</h3>
          {bank.length > 0 ? (
            <dl className="mt-4 grid gap-x-8 gap-y-3 sm:grid-cols-2">
              {bank.map(([k, v]) => <div key={k}><dt className="text-sm text-ink-soft">{k}</dt><dd className="font-medium num">{v}</dd></div>)}
              <div><dt className="text-sm text-ink-soft">Reference</dt><dd className="font-medium break-words">{reg.choirName} <span className="num text-ink-soft">{reg.id}</span></dd></div>
            </dl>
          ) : (
            <p className="mt-2 text-ink-soft">The banking details will be shown here shortly. If you need them now, please <Link to="/contact" className="underline">contact us</Link>.</p>
          )}
          {str(pay, 'referenceNote') && <p className="text-sm text-ink-soft mt-4">{str(pay, 'referenceNote')}</p>}
        </div>
      )}

      <div className="mt-6 flex flex-col sm:flex-row sm:items-center gap-3 sm:justify-between border-t border-line pt-6">
        <div className="text-sm text-ink-soft min-w-0">
          {reg.pop ? (
            <button type="button" onClick={viewPop} className="inline-flex flex-wrap items-center gap-x-2 hover:text-ink text-left underline-offset-2 hover:underline"><span className="break-all">{reg.pop.name}</span> <span className="num shrink-0">({[fileSize(reg.pop.size), formatStamp(reg.pop.uploadedAt)].filter(Boolean).join(', ')})</span>
            </button>
          ) : canUpload ? 'No proof of payment uploaded yet.' : null}
        </div>
        <div className="even-row sm-natural shrink-0">
          {reg.status !== 'withdrawn' && <Link to={`/prescribed-music?cat=${reg.categoryId}`} className="btn btn-outline">Music</Link>}
          {canUpload && (
            <>
              <input ref={input} type="file" accept={FILE_RULES.pop.types.join(',')} className="sr-only" id={`pop-${reg.id}`} onChange={e => e.target.files?.[0] && upload(e.target.files[0])} disabled={progress !== null} />
              <label htmlFor={`pop-${reg.id}`} className={`btn ${reg.pop ? 'btn-outline' : 'btn-primary'} ${progress !== null ? 'opacity-60 pointer-events-none' : ''}`}>{progress !== null ? <span className="num">Uploading {Math.round(progress * 100)}%</span> : reg.pop ? 'Replace proof of payment' : 'Upload proof of payment'}
              </label>
            </>
          )}
          {reg.status !== 'withdrawn' && reg.status !== 'verified' && <button type="button" className="btn btn-danger" onClick={withdraw}>Withdraw</button>}
        </div>
      </div>
      {canUpload && <p className="text-sm text-ink-soft mt-3">{FILE_RULES.pop.label}.</p>}
      {reg.status !== 'withdrawn' && (
        <div className="mt-6 pt-6 border-t border-line even-row sm-natural">
          <button type="button" className="btn btn-outline" onClick={() => setEditing('details')}>Update choir details</button>
          <button type="button" className="btn btn-outline" onClick={() => setEditing('bank')}>Prize banking details</button>
        </div>
      )}
      <ChoirDetailsDialog reg={reg} open={editing === 'details'} onClose={() => setEditing(null)} />
      <BankingDialog reg={reg} open={editing === 'bank'} onClose={() => setEditing(null)} />
    </article>
  );
}
