import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { updateProfile } from 'firebase/auth';
import { X } from 'lucide-react';
import { auth, db } from '../lib/firebase';
import { useAuth } from '../lib/auth';
import { useLive } from '../lib/data';
import { qCategories } from '../lib/queries';
import { COUNTRIES, DEFAULT_COUNTRY, PROVINCES, type Category, type Registration, type Sheet } from '../lib/types';
import { useBackToClose } from '../components/useBackToClose';
import { Spinner } from '../components/Spinner';
import { toast } from '../services/toast';
import { F } from './Contact';
import { sameContact } from '../lib/types';
import { useMusic } from '../content/sampleSheets';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^[+\d][\d\s()-]{6,19}$/;

/** A form in a native dialog: title on top, Save and Cancel kept visible at the bottom. */
export function FormDialog({ open, title, onClose, onSubmit, busy, children, saveLabel = 'Save' }: {
  open: boolean; title: string; onClose: () => void; onSubmit: (e: FormEvent) => void; busy: boolean; children: ReactNode; saveLabel?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useBackToClose(open, onClose);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog ref={ref} className="confirm-dialog !w-[calc(100%-2rem)] !max-w-2xl max-h-[calc(100dvh-2rem)]" onCancel={e => { e.preventDefault(); if (!busy) onClose(); }} aria-label={title}>
      {open && (
        <form onSubmit={onSubmit} noValidate className="flex flex-col max-h-[calc(100dvh-2rem)]">
          <div className="flex items-start justify-between gap-4 px-5 sm:px-6 pt-5 sm:pt-6 pb-3">
            <h2 className="h3">{title}</h2>
            <button type="button" className="icon-btn -mr-2 -mt-2" onClick={onClose} disabled={busy} aria-label="Close"><X size={22} aria-hidden="true" /></button>
          </div>
          <div className="px-5 sm:px-6 pb-4 overflow-y-auto grid gap-4 sm:grid-cols-2 items-start">{children}</div>
          <div className="px-5 sm:px-6 py-3 border-t border-line even-cols sm:flex sm:justify-end">
            <button type="button" className="btn btn-outline" onClick={onClose} disabled={busy}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? <><Spinner label="Saving" /> Saving</> : saveLabel}</button>
          </div>
        </form>
      )}
    </dialog>
  );
}

/** The signed-in person's own name and phone. */
export function ProfileDetails() {
  const { user, profile } = useAuth();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  useEffect(() => { setName(profile?.name || user?.displayName || ''); setPhone(profile?.phone || ''); }, [profile?.name, profile?.phone, user?.displayName]);
  const changed = name.trim() !== (profile?.name || '') || phone.trim() !== (profile?.phone || '');

  const save = async (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (name.trim().length < 2) errs.name = 'Enter your full name.';
    if (phone.trim() && !PHONE.test(phone.trim())) errs.phone = 'Check the phone number.';
    setErrors(errs);
    if (Object.keys(errs).length || !user) return;
    setBusy(true);
    try {
      await updateDoc(doc(db, 'users', user.uid), { name: name.trim().slice(0, 80), phone: phone.trim().slice(0, 30) });
      if (auth.currentUser) updateProfile(auth.currentUser, { displayName: name.trim() }).catch(() => undefined);
      toast.success('Your details are saved.');
    } catch { toast.error('Could not save your details. Try again.'); } finally { setBusy(false); }
  };

  return (
    <form onSubmit={save} noValidate className="panel grid gap-5 sm:grid-cols-2 items-start">
      <h2 className="h3 sm:col-span-2">My details</h2>
      <F label="Full name" error={errors.name}><input className="field" autoComplete="name" value={name} onChange={e => setName(e.target.value)} maxLength={80} aria-invalid={!!errors.name} /></F>
      <F label="Cellphone" error={errors.phone}><input className="field num" type="tel" autoComplete="tel" value={phone} onChange={e => setPhone(e.target.value)} maxLength={20} aria-invalid={!!errors.phone} /></F>
      <F label="Email address" hint="Your sign-in email. Contact us to change it." className="sm:col-span-2"><input className="field bg-sand" value={user?.email || ''} readOnly /></F>
      <div className="sm:col-span-2 even-row sm-natural">
        <button type="submit" className="btn btn-primary" disabled={busy || !changed}>{busy ? <><Spinner label="Saving" /> Saving</> : 'Save my details'}</button>
      </div>
    </form>
  );
}

const pieceLabel = (s: Sheet) => [s.title, s.composer].filter(Boolean).join(' - ');

/** Correct a registration's details. The category, number and payment are not editable here. */
export function ChoirDetailsDialog({ reg, open, onClose }: { reg: Registration; open: boolean; onClose: () => void }) {
  const cats = useLive<Category>(qCategories(), []);
  const { sheets } = useMusic();
  const category = cats.data.find(c => c.id === reg.categoryId);
  const pieces = sheets.data.filter(s => s.categoryId === reg.categoryId && s.year === reg.year);
  const african = pieces.filter(s => s.type === 'African'), western = pieces.filter(s => s.type === 'Western');
  const init = () => ({
    choirName: reg.choirName, institution: reg.institution || '', town: reg.town, country: reg.country || DEFAULT_COUNTRY, province: reg.province || '',
    choristers: String(reg.choristers), africanPiece: reg.africanPiece || '', westernPiece: reg.westernPiece || '',
    conductorName: reg.conductorName, conductorPhone: reg.conductorPhone, conductorEmail: reg.conductorEmail,
    contactName: reg.contactName, contactPhone: reg.contactPhone, contactEmail: reg.contactEmail, notes: reg.notes || '',
  });
  const [f, setF] = useState(init);
  const [same, setSame] = useState(() => sameContact(reg));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (open) { setF(init()); setSame(sameContact(reg)); setErrors({}); } /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [open]);
  const set = (k: keyof ReturnType<typeof init>) => (e: { target: { value: string } }) => setF(s => ({ ...s, [k]: e.target.value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (f.choirName.trim().length < 2) er.choirName = 'Enter the choir name.';
    if (f.town.trim().length < 2) er.town = 'Enter the town or city.';
    if (f.country === DEFAULT_COUNTRY && !f.province) er.province = 'Choose your province.';
    const n = Number(f.choristers);
    if (!Number.isInteger(n) || n < 4 || n > 300) er.choristers = 'Enter the number of choristers (4 to 300).';
    else if (category?.maxChoristers && n > category.maxChoristers) er.choristers = `${category.name} allows up to ${category.maxChoristers} choristers.`;
    else if (category?.minChoristers && n < category.minChoristers) er.choristers = `${category.name} needs at least ${category.minChoristers} choristers.`;
    for (const k of (same ? ['conductor'] : ['conductor', 'contact']) as ('conductor' | 'contact')[]) {
      if (f[`${k}Name`].trim().length < 2) er[`${k}Name`] = 'Enter a name.';
      if (!PHONE.test(f[`${k}Phone`].trim())) er[`${k}Phone`] = 'Enter a valid phone number.';
      if (!EMAIL.test(f[`${k}Email`].trim())) er[`${k}Email`] = 'Enter a valid email address.';
    }
    setErrors(er);
    if (Object.keys(er).length) { document.querySelector<HTMLElement>('dialog [aria-invalid="true"]')?.focus(); return; }
    setBusy(true);
    const t = (s: string, m: number) => s.trim().slice(0, m);
    try {
      await updateDoc(doc(db, 'registrations', reg.id), {
        choirName: t(f.choirName, 100), institution: t(f.institution, 100), town: t(f.town, 60),
        country: f.country, province: f.country === DEFAULT_COUNTRY ? f.province : '', choristers: n,
        africanPiece: f.africanPiece.slice(0, 200), westernPiece: f.westernPiece.slice(0, 200),
        conductorName: t(f.conductorName, 80), conductorPhone: t(f.conductorPhone, 20), conductorEmail: t(f.conductorEmail, 120).toLowerCase(),
        contactName: t(same ? f.conductorName : f.contactName, 80), contactPhone: t(same ? f.conductorPhone : f.contactPhone, 20), contactEmail: t(same ? f.conductorEmail : f.contactEmail, 120).toLowerCase(),
        notes: t(f.notes, 1000), updatedAt: serverTimestamp(),
      });
      toast.success('Choir details updated.');
      onClose();
    } catch (err) {
      toast.error((err as { code?: string }).code === 'permission-denied' ? 'These details could not be saved. Check them, or contact us if the category is wrong.' : 'Could not save. Try again.');
    } finally { setBusy(false); }
  };

  const inv = (k: string) => ({ 'aria-invalid': !!errors[k] });
  return (
    <FormDialog open={open} title={`Choir details: ${reg.id}`} onClose={onClose} onSubmit={submit} busy={busy}>
      <p className="sm:col-span-2 text-sm text-ink-soft">Category: <span className="font-medium text-ink">{reg.categoryName}</span>. To change the category, contact us.</p>
      <F label="Choir name" error={errors.choirName} className="sm:col-span-2"><input className="field" value={f.choirName} onChange={set('choirName')} maxLength={100} {...inv('choirName')} /></F>
      <F label="Number of choristers" error={errors.choristers}><input className="field num" inputMode="numeric" value={f.choristers} onChange={set('choristers')} maxLength={3} {...inv('choristers')} /></F>
      <F label="Country">
        <select className="field" value={f.country} onChange={e => setF(s => ({ ...s, country: e.target.value, province: e.target.value === DEFAULT_COUNTRY ? s.province : '' }))}>
          {COUNTRIES.map(c => <option key={c}>{c}</option>)}
        </select>
      </F>
      {f.country === DEFAULT_COUNTRY && (
        <F label="Province" error={errors.province}>
          <select className="field" value={f.province} onChange={set('province')} {...inv('province')}>
            <option value="">Choose your province</option>
            {PROVINCES.map(p => <option key={p}>{p}</option>)}
          </select>
        </F>
      )}
      <F label="Town or city" error={errors.town}><input className="field" value={f.town} onChange={set('town')} maxLength={60} {...inv('town')} /></F>
      <F label="Organisation (optional)" className="sm:col-span-2"><input className="field" value={f.institution} onChange={set('institution')} maxLength={100} /></F>
      {african.length > 0 && (
        <F label="African piece">
          <select className="field" value={f.africanPiece} onChange={set('africanPiece')}>
            <option value="">Not chosen yet</option>
            {african.map(s => <option key={s.id} value={pieceLabel(s)}>{pieceLabel(s)}</option>)}
            {f.africanPiece && !african.some(s => pieceLabel(s) === f.africanPiece) && <option value={f.africanPiece}>{f.africanPiece}</option>}
          </select>
        </F>
      )}
      {western.length > 0 && (
        <F label="Western piece">
          <select className="field" value={f.westernPiece} onChange={set('westernPiece')}>
            <option value="">Not chosen yet</option>
            {western.map(s => <option key={s.id} value={pieceLabel(s)}>{pieceLabel(s)}</option>)}
            {f.westernPiece && !western.some(s => pieceLabel(s) === f.westernPiece) && <option value={f.westernPiece}>{f.westernPiece}</option>}
          </select>
        </F>
      )}
      <h3 className="sm:col-span-2 font-display font-semibold mt-2">Conductor</h3>
      <F label="Full name" error={errors.conductorName} className="sm:col-span-2"><input className="field" autoComplete="name" value={f.conductorName} onChange={set('conductorName')} maxLength={80} {...inv('conductorName')} /></F>
      <F label="Cellphone" error={errors.conductorPhone}><input className="field num" type="tel" value={f.conductorPhone} onChange={set('conductorPhone')} maxLength={20} {...inv('conductorPhone')} /></F>
      <F label="Email" error={errors.conductorEmail}><input className="field" type="email" value={f.conductorEmail} onChange={set('conductorEmail')} maxLength={120} {...inv('conductorEmail')} /></F>
      <h3 className="sm:col-span-2 font-display font-semibold mt-2">Contact person</h3>
      <label className="sm:col-span-2 flex items-center gap-3 min-h-[44px]"><input type="checkbox" className="w-5 h-5 accent-red" checked={same} onChange={e => setSame(e.target.checked)} /> The conductor is the contact person</label>
      {!same && (
        <>
          <F label="Full name" error={errors.contactName} className="sm:col-span-2"><input className="field" value={f.contactName} onChange={set('contactName')} maxLength={80} {...inv('contactName')} /></F>
          <F label="Cellphone" error={errors.contactPhone}><input className="field num" type="tel" value={f.contactPhone} onChange={set('contactPhone')} maxLength={20} {...inv('contactPhone')} /></F>
          <F label="Email" error={errors.contactEmail}><input className="field" type="email" value={f.contactEmail} onChange={set('contactEmail')} maxLength={120} {...inv('contactEmail')} /></F>
        </>
      )}
      <F label="Notes (optional)" className="sm:col-span-2"><textarea className="field" rows={3} value={f.notes} onChange={set('notes')} maxLength={1000} /></F>
    </FormDialog>
  );
}

export const SA_BANKS = ['Absa', 'African Bank', 'Capitec', 'Discovery Bank', 'First National Bank (FNB)', 'Investec', 'Nedbank', 'Standard Bank', 'TymeBank', 'Other'];

/** Banking details for paying out prize money. Only the choir and administrators can see them. */
export function BankingDialog({ reg, open, onClose }: { reg: Registration; open: boolean; onClose: () => void }) {
  const { user } = useAuth();
  const empty = { accountHolder: '', bankName: '', accountNumber: '', branchCode: '', accountType: '' };
  const [f, setF] = useState(empty);
  const [loaded, setLoaded] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!open) return;
    setErrors({}); setLoaded(false);
    getDoc(doc(db, 'payouts', reg.id))
      .then(s => { const d = s.data(); setF(d ? { accountHolder: d.accountHolder, bankName: d.bankName, accountNumber: d.accountNumber, branchCode: d.branchCode, accountType: d.accountType || '' } : { ...empty, accountHolder: reg.choirName }); })
      .catch(() => setF({ ...empty, accountHolder: reg.choirName }))
      .finally(() => setLoaded(true));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, reg.id]);
  const set = (k: keyof typeof empty) => (e: { target: { value: string } }) => setF(s => ({ ...s, [k]: k === 'accountNumber' || k === 'branchCode' ? e.target.value.replace(/\D/g, '') : e.target.value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (f.accountHolder.trim().length < 2) er.accountHolder = 'Enter the account holder\'s name.';
    if (!f.bankName) er.bankName = 'Choose the bank.';
    if (!/^\d{6,16}$/.test(f.accountNumber)) er.accountNumber = 'Enter the account number (6 to 16 digits).';
    if (!/^\d{4,8}$/.test(f.branchCode)) er.branchCode = 'Enter the branch code (4 to 8 digits).';
    setErrors(er);
    if (Object.keys(er).length || !user) return;
    setBusy(true);
    try {
      await setDoc(doc(db, 'payouts', reg.id), {
        ownerUid: user.uid, accountHolder: f.accountHolder.trim().slice(0, 100), bankName: f.bankName, accountNumber: f.accountNumber,
        branchCode: f.branchCode, accountType: f.accountType.slice(0, 40), updatedAt: serverTimestamp(),
      });
      toast.success('Banking details saved.');
      onClose();
    } catch { toast.error('Could not save the banking details. Try again.'); } finally { setBusy(false); }
  };

  const inv = (k: string) => ({ 'aria-invalid': !!errors[k] });
  return (
    <FormDialog open={open} title="Prize banking details" onClose={onClose} onSubmit={submit} busy={busy || !loaded}>
      <p className="sm:col-span-2 text-sm text-ink-soft">If {reg.choirName} wins prize money, it is paid into this account. Only you and the Foundation's administrators can see these details.</p>
      <F label="Account holder" error={errors.accountHolder} className="sm:col-span-2"><input className="field" value={f.accountHolder} onChange={set('accountHolder')} maxLength={100} {...inv('accountHolder')} /></F>
      <F label="Bank" error={errors.bankName}>
        <select className="field" value={f.bankName} onChange={set('bankName')} {...inv('bankName')}>
          <option value="">Choose the bank</option>
          {SA_BANKS.map(b => <option key={b}>{b}</option>)}
          {f.bankName && !SA_BANKS.includes(f.bankName) && <option>{f.bankName}</option>}
        </select>
      </F>
      <F label="Account type">
        <select className="field" value={f.accountType} onChange={set('accountType')}>
          <option value="">Choose (optional)</option>
          {['Cheque / Current', 'Savings', 'Business'].map(t => <option key={t}>{t}</option>)}
        </select>
      </F>
      <F label="Account number" error={errors.accountNumber}><input className="field num" inputMode="numeric" autoComplete="off" value={f.accountNumber} onChange={set('accountNumber')} maxLength={16} {...inv('accountNumber')} /></F>
      <F label="Branch code" error={errors.branchCode}><input className="field num" inputMode="numeric" autoComplete="off" value={f.branchCode} onChange={set('branchCode')} maxLength={8} {...inv('branchCode')} /></F>
    </FormDialog>
  );
}
