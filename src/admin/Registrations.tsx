import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { doc, getDoc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { getDownloadURL, ref } from 'firebase/storage';
import { X } from 'lucide-react';
import { db, storage } from '../lib/firebase';
import { useAuth } from '../lib/auth';
import { fileSize, formatStamp, formatWhen, useLive } from '../lib/data';
import { qCategories, qRegistrations } from '../lib/queries';
import { COUNTRIES, DEFAULT_COUNTRY, isPaid, sameContact, place, PROVINCES, STATUS_LABEL, type Category, type Registration, type RegStatus } from '../lib/types';
import { useContent, str, registrationOpen, closingMs, setRegistrationOpen } from '../content/store';
import { STATUS_STYLE } from '../pages/Account';
import { toast } from '../services/toast';
import { confirmAction } from '../services/confirm';
import { useBackToClose } from '../components/useBackToClose';
import { AdminTitle } from './AdminApp';
import { BulkNotice } from './BulkNotice';
import { Spinner } from '../components/Spinner';

/** Payment filter: paid = verified; the rest split by what the team needs to do. */
const PAYMENT = {
  all: { label: 'All', test: () => true },
  paid: { label: 'Paid', test: (r: Registration) => isPaid(r.status) },
  unpaid: { label: 'Unpaid', test: (r: Registration) => !isPaid(r.status) && r.status !== 'withdrawn' },
  check: { label: 'Proof to check', test: (r: Registration) => r.status === 'pop_submitted' },
  attention: { label: 'Needs attention', test: (r: Registration) => r.status === 'rejected' },
  withdrawn: { label: 'Withdrawn', test: (r: Registration) => r.status === 'withdrawn' },
} as const;
type PaymentKey = keyof typeof PAYMENT;

export default function Registrations() {
  const reg = useContent('registration');
  const defaultSeason = Number(str(reg, 'season')) || new Date().getFullYear();
  const [params, setParams] = useSearchParams();
  const [season, setSeason] = useState<number>(defaultSeason);
  useEffect(() => { setSeason(defaultSeason); }, [defaultSeason]);
  const regs = useLive<Registration>(qRegistrations(season), [season]);
  const cats = useLive<Category>(qCategories(), []);
  const [openId, setOpenId] = useState<string | null>(null);
  const [noticeOpen, setNoticeOpen] = useState(false);
  const [q, setQ] = useState('');

  // Filters live in the address, so a filtered list can be bookmarked or shared with a colleague.
  const cat = params.get('cat') || 'all';
  const province = params.get('province') || 'all';
  const country = params.get('country') || 'all';
  const pay = (params.get('pay') && params.get('pay')! in PAYMENT ? params.get('pay') : 'all') as PaymentKey;
  const setFilter = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value === 'all') next.delete(key); else next.set(key, value);
    if (key === 'country' && value !== 'all' && value !== DEFAULT_COUNTRY) next.delete('province');
    setParams(next, { replace: true });
  };

  // Category tabs follow the order set under Music sheets > Categories, then any old names.
  const tabs = useMemo(() => {
    const names = cats.data.map(c => c.name);
    regs.data.forEach(r => { if (!names.includes(r.categoryName)) names.push(r.categoryName); });
    return names;
  }, [cats.data, regs.data]);

  const inCat = useMemo(() => regs.data.filter(r => cat === 'all' || r.categoryName === cat), [regs.data, cat]);
  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return inCat
      .filter(r => country === 'all' || (r.country || DEFAULT_COUNTRY) === country)
      .filter(r => province === 'all' || r.province === province)
      .filter(r => PAYMENT[pay].test(r))
      .filter(r => !needle || [r.id, r.choirName, r.conductorName, r.town, r.contactEmail, r.institution].some(v => v?.toLowerCase().includes(needle)))
      .sort((a, b) => (b.updatedAt?.toMillis?.() || 0) - (a.updatedAt?.toMillis?.() || 0));
  }, [inCat, country, province, pay, q]);
  const open = regs.data.find(r => r.id === openId) || null;
  const filtered = country !== 'all' || province !== 'all' || pay !== 'all' || q.trim() !== '';

  const exportCsv = () => {
    const cols: [string, (r: Registration) => string | number][] = [
      ['Registration number', r => r.id], ['Category', r => r.categoryName], ['Choir', r => r.choirName], ['Paid', r => (isPaid(r.status) ? 'Yes' : 'No')], ['Status', r => STATUS_LABEL[r.status]],
      ['Choristers', r => r.choristers], ['Western piece', r => r.westernPiece || ''], ['African piece', r => r.africanPiece || ''], ['Country', r => r.country || DEFAULT_COUNTRY], ['Province', r => r.province], ['Town', r => r.town], ['Organisation', r => r.institution || ''],
      ['Conductor', r => r.conductorName], ['Conductor phone', r => r.conductorPhone], ['Conductor email', r => r.conductorEmail],
      ['Contact', r => r.contactName], ['Contact phone', r => r.contactPhone], ['Contact email', r => r.contactEmail],
      ['Proof of payment', r => (r.pop ? 'Yes' : 'No')], ['Registered', r => formatStamp(r.createdAt)], ['Note', r => r.adminNote || ''], ['Choir notes', r => r.notes || ''],
    ];
    // Values starting with = + - @ are prefixed so a spreadsheet never runs them as formulas.
    const cell = (v: string | number) => {
      let s = String(v ?? '');
      if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
      return `"${s.replace(/"/g, '""')}"`;
    };
    const rows = [...shown].sort((a, b) => tabs.indexOf(a.categoryName) - tabs.indexOf(b.categoryName) || a.choirName.localeCompare(b.choirName));
    const csv = [cols.map(c => cell(c[0])).join(','), ...rows.map(r => cols.map(c => cell(c[1](r))).join(','))].join('\r\n');
    const url = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }));
    const label = [season, cat !== 'all' && cat, country !== 'all' && country, province !== 'all' && province, pay !== 'all' && PAYMENT[pay].label]
      .filter(Boolean).join('-').toLowerCase().replace(/[^a-z0-9-]+/g, '-');
    const a = Object.assign(document.createElement('a'), { href: url, download: `tmf-registrations-${label}.csv` });
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const countIn = (fn: (r: Registration) => boolean) => inCat.filter(fn).length;

  return (
    <>
      <AdminTitle title="Registered choirs">
        <label><span className="sr-only">Season</span>
          <select className="field !min-h-[44px] !py-2 num" value={season} onChange={e => setSeason(Number(e.target.value))}>
            {Array.from({ length: Math.max(1, defaultSeason - 2024 + 2) }, (_, i) => defaultSeason + 1 - i).filter(y => y >= 2024).map(y => <option key={y} value={y}>{y} season</option>)}
          </select>
        </label>
        <button type="button" className="btn btn-outline" onClick={exportCsv} disabled={!shown.length}> Export to Excel</button>
      </AdminTitle>
      <OpenCloseBar />

      {/* 1. Category: the main sorting. */}
      <div className="even-row fit" style={{ '--even-min': '8rem' } as React.CSSProperties} role="tablist" aria-label="Category">
        {['all', ...tabs].map(t => (
          <button key={t} type="button" role="tab" aria-selected={cat === t} onClick={() => setFilter('cat', t)} className={`btn btn-sm ${cat === t ? 'btn-dark' : 'btn-outline'}`}>
            {t === 'all' ? 'All' : t} <span className="num opacity-70">{t === 'all' ? regs.data.length : regs.data.filter(r => r.categoryName === t).length}</span>
          </button>
        ))}
      </div>

      {/* 2. Within the category: province, payment and country, and a search. */}
      <div className="panel !p-4 mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-[repeat(3,minmax(0,1fr))_1.4fr] items-end">
        <label><span className="label">Province</span>
          <select className="field !min-h-[44px] !py-2" value={province} onChange={e => setFilter('province', e.target.value)} disabled={country !== 'all' && country !== DEFAULT_COUNTRY}>
            <option value="all">All provinces</option>
            {PROVINCES.map(p => <option key={p} value={p}>{p} ({countIn(r => r.province === p)})</option>)}
          </select>
        </label>
        <label><span className="label">Payment</span>
          <select className="field !min-h-[44px] !py-2" value={pay} onChange={e => setFilter('pay', e.target.value)}>
            {(Object.keys(PAYMENT) as PaymentKey[]).map(k => <option key={k} value={k}>{PAYMENT[k].label}{k !== 'all' ? ` (${countIn(PAYMENT[k].test)})` : ''}</option>)}
          </select>
        </label>
        <label><span className="label">Country</span>
          <select className="field !min-h-[44px] !py-2" value={country} onChange={e => setFilter('country', e.target.value)}>
            <option value="all">All countries</option>
            {COUNTRIES.map(c => <option key={c} value={c}>{c} ({countIn(r => (r.country || DEFAULT_COUNTRY) === c)})</option>)}
          </select>
        </label>
        <label className="relative sm:col-span-2 xl:col-span-1"><span className="label">Search</span>           <input type="search" className="field !min-h-[44px] !py-2" placeholder="Choir, number, conductor, town" value={q} onChange={e => setQ(e.target.value)} />
        </label>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-ink-soft">
        <p><span className="num font-medium text-ink">{shown.length}</span> of <span className="num">{inCat.length}</span> {cat === 'all' ? 'choirs' : `${cat} choirs`} · <span className="num">{shown.filter(r => isPaid(r.status)).length}</span> paid</p>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          {filtered && <button type="button" className="underline min-h-[44px]" onClick={() => { setQ(''); setParams(cat === 'all' ? {} : { cat }, { replace: true }); }}>Clear filters</button>}
          <button type="button" className="btn btn-sm btn-dark" onClick={() => setNoticeOpen(true)} disabled={!shown.some(r => r.status !== 'withdrawn')}>Send a notice to these choirs</button>
        </div>
      </div>
      <BulkNotice
        open={noticeOpen}
        onClose={() => setNoticeOpen(false)}
        choirs={shown}
        audience={[
          pay === 'all' ? 'all' : PAYMENT[pay].label.toLowerCase(),
          cat === 'all' ? 'choirs' : `${cat} choirs`,
          country !== 'all' ? `from ${country}` : '',
          province !== 'all' ? `in ${province}` : '',
          q.trim() ? `matching "${q.trim()}"` : '',
          `(${season} season)`,
        ].filter(Boolean).join(' ')}
        onOnlyPaid={() => setFilter('pay', 'paid')}
      />

      <div className="mt-4">
        {(regs.loading || cats.loading) && <div className="skeleton h-64" />}
        {regs.error && <p className="error-text">{regs.error}</p>}
        {!regs.loading && shown.length === 0 && <div className="panel text-center text-ink-soft py-12">No registered choirs match.</div>}
        {shown.length > 0 && (
          <ul className="grid gap-3">
            {shown.map(r => (
              <li key={r.id}>
                <button type="button" onClick={() => setOpenId(r.id)} className="panel !p-5 w-full text-left grid gap-2 md:grid-cols-12 md:items-center hover:ring-2 hover:ring-ink/10 transition">
                  <span className="md:col-span-4 min-w-0">
                    <span className="font-medium text-lg block truncate">{r.choirName}</span>
                    <span className="num text-sm text-ink-soft">{r.id}</span>
                  </span>
                  <span className="md:col-span-3 text-sm text-ink-soft">{r.categoryName} · <span className="num">{r.choristers}</span> choristers</span>
                  <span className="md:col-span-3 text-sm text-ink-soft truncate">{place(r)} · {r.town}</span>
                  <span className="md:col-span-2 md:text-right"><span className={`chip ${STATUS_STYLE[r.status]}`}>{isPaid(r.status) ? 'Paid' : STATUS_LABEL[r.status]}</span></span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <RegistrationDialog reg={open} onClose={() => setOpenId(null)} />
    </>
  );
}

function RegistrationDialog({ reg, onClose }: { reg: Registration | null; onClose: () => void }) {
  const { user, profile } = useAuth();
  // Prize banking details: administrators only (the database refuses everyone else).
  const [bank, setBank] = useState<Record<string, string> | null | undefined>(undefined);
  useEffect(() => {
    setBank(undefined);
    if (!reg || profile?.role !== 'ADMIN') return;
    getDoc(doc(db, 'payouts', reg.id)).then(s => setBank(s.exists() ? (s.data() as Record<string, string>) : null), () => setBank(null));
  }, [reg?.id, profile?.role]);
  const dialog = useRef<HTMLDialogElement>(null);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  useBackToClose(!!reg, onClose);
  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (reg && !d.open) { d.showModal(); setNote(reg.adminNote || ''); }
    if (!reg && d.open) d.close();
  }, [reg]);

  const setStatus = async (status: RegStatus, extra: Record<string, unknown> = {}) => {
    if (!reg || !user) return;
    setBusy(true);
    try {
      await updateDoc(doc(db, 'registrations', reg.id), { status, adminNote: note.trim().slice(0, 500), updatedAt: serverTimestamp(), reviewedBy: user.uid, ...extra });
      toast.success(`${reg.choirName}: ${STATUS_LABEL[status]}.`);
    } catch { toast.error('Could not save. Try again.'); } finally { setBusy(false); }
  };

  const verify = async () => {
    if (!reg) return;
    if (!reg.pop && !(await confirmAction({ title: 'No proof of payment uploaded', message: 'Mark as verified anyway? Do this only if you have confirmed the payment in the bank account.', confirmLabel: 'Verify' }))) return;
    setStatus('verified');
  };
  const reject = () => {
    if (!note.trim()) { toast.error('Write a note for the choir explaining what needs attention.'); document.getElementById('admin-note')?.focus(); return; }
    setStatus('rejected');
  };

  const viewPop = async () => {
    if (!reg?.pop) return;
    const tab = window.open('', '_blank');
    if (tab) tab.opener = null;
    try {
      const url = await getDownloadURL(ref(storage, reg.pop.path));
      if (tab) tab.location.href = url; else window.location.href = url;
    } catch { tab?.close(); toast.error('Could not open the proof of payment.'); }
  };

  const rows: [string, React.ReactNode][] = reg ? [
    ['Category', reg.categoryName], ['Choristers', <span className="num">{reg.choristers}</span>], ['Country', reg.country || DEFAULT_COUNTRY], ['Province', reg.province || '—'], ['Town', reg.town],
    ['Organisation', reg.institution || '—'],
    ['Western piece', reg.westernPiece || '—'], ['African piece', reg.africanPiece || '—'],
    // When the conductor is also the contact person, show them once.
    ...(sameContact(reg)
      ? [['Conductor and contact person', person(reg.conductorName, reg.conductorPhone, reg.conductorEmail)] as [string, React.ReactNode]]
      : [['Conductor', person(reg.conductorName, reg.conductorPhone, reg.conductorEmail)], ['Contact person', person(reg.contactName, reg.contactPhone, reg.contactEmail)]] as [string, React.ReactNode][]),
    ['Registered', <span className="num">{formatStamp(reg.createdAt)}</span>], ['Last change', <span className="num">{formatStamp(reg.updatedAt)}</span>],
    ['Choir notes', reg.notes || '—'],
  ] : [];

  return (
    <dialog ref={dialog} className="confirm-dialog !w-[min(44rem,calc(100vw-1.5rem))] max-h-[calc(100dvh-1.5rem)]" onCancel={e => { e.preventDefault(); onClose(); }} onClick={e => { if (e.target === e.currentTarget) onClose(); }} aria-labelledby="reg-title">
      {reg && (
        <div className="p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <span className={`chip ${STATUS_STYLE[reg.status]}`}>{STATUS_LABEL[reg.status]}</span>
              <h2 id="reg-title" className="h3-lg mt-3 break-words">{reg.choirName}</h2>
              <p className="num text-ink-soft">{reg.id} · {reg.year}</p>
            </div>
            <button type="button" className="icon-btn -mr-2 -mt-2" onClick={onClose} aria-label="Close"><X size={22} aria-hidden="true" /></button>
          </div>

          <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3">
            {rows.map(([k, v]) => <div key={k} className={/piece|Conductor|Contact|note/i.test(String(k)) ? 'col-span-2 sm:col-span-1' : ''}><dt className="text-sm text-ink-soft">{k}</dt><dd className="mt-0.5 break-anywhere">{v}</dd></div>)}
          </dl>

          <div className="mt-6 rounded-2xl bg-sand p-5">
            <p className="font-medium">Proof of payment</p>
            {reg.pop ? (
              <div className="mt-2 flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
                <p className="text-sm text-ink-soft break-all">{reg.pop.name} · <span className="num">{[fileSize(reg.pop.size), formatStamp(reg.pop.uploadedAt)].filter(Boolean).join(' · ')}</span></p>
                <button type="button" className="btn btn-dark btn-sm shrink-0" onClick={viewPop}> Open file</button>
              </div>
            ) : <p className="text-sm text-ink-soft mt-1">Not uploaded yet.</p>}
          </div>

          {profile?.role === 'ADMIN' && (
            <div className="mt-4 rounded-2xl bg-sand p-5">
              <p className="font-medium">Prize banking details</p>
              {bank === undefined ? <div className="skeleton h-10 mt-2" /> : bank === null ? <p className="text-sm text-ink-soft mt-1">Not added by the choir yet.</p> : (
                <dl className="mt-2 grid gap-x-6 gap-y-2 sm:grid-cols-2 text-sm">
                  {[['Account holder', bank.accountHolder], ['Bank', bank.bankName], ['Account number', bank.accountNumber], ['Branch code', bank.branchCode], ['Account type', bank.accountType || '—']].map(([k, v]) => (
                    <div key={k}><dt className="text-ink-soft">{k}</dt><dd className="font-medium num break-anywhere">{v}</dd></div>
                  ))}
                </dl>
              )}
            </div>
          )}

          {(reg.notices?.length ?? 0) > 0 && (
            <div className="mt-6">
              <p className="label">Notices sent to this choir</p>
              <ul className="grid gap-2">
                {[...reg.notices!].reverse().map((n, i) => (
                  <li key={i} className="rounded-xl bg-sand px-4 py-3 text-sm"><span className="num text-ink-soft block">{formatWhen(n.at)}</span><span className="whitespace-pre-line break-anywhere">{n.text}</span></li>
                ))}
              </ul>
            </div>
          )}
          <label className="block mt-6">
            <span className="label">Note to the choir (shown on their account)</span>
            <textarea id="admin-note" className="field !min-h-[6rem]" value={note} onChange={e => setNote(e.target.value)} maxLength={500} placeholder="For example: the amount on the proof of payment is R500; please pay the balance." />
          </label>

          <div className="mt-6 flex flex-col sm:flex-row flex-wrap gap-3">
            {reg.status !== 'verified' && <button type="button" className="btn btn-primary" onClick={verify} disabled={busy}> Payment verified</button>}
            {reg.status !== 'rejected' && reg.status !== 'withdrawn' && <button type="button" className="btn btn-danger" onClick={reject} disabled={busy}> Needs attention</button>}
            {(reg.status === 'verified' || reg.status === 'rejected' || reg.status === 'withdrawn') && (
              <button type="button" className="btn btn-outline" onClick={() => setStatus(reg.pop ? 'pop_submitted' : 'awaiting_payment')} disabled={busy}> Undo ({reg.pop ? 'back to proof received' : 'back to awaiting payment'})</button>
            )}
            <button type="button" className="btn btn-outline sm:ml-auto" onClick={() => setStatus(reg.status)} disabled={busy}>Save note only</button>
          </div>
        </div>
      )}
    </dialog>
  );
}

/** Whether choirs can register right now, with one button to close or reopen registrations. */
function OpenCloseBar() {
  const reg = useContent('registration');
  const { user } = useAuth();
  const [busy, setBusy] = useState(false);
  const open = registrationOpen(reg);
  const auto = closingMs(reg);
  const autoText = auto ? new Date(auto).toLocaleString('en-ZA', { timeZone: 'Africa/Johannesburg', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';
  const passed = auto !== null && Date.now() >= auto;

  const toggle = async () => {
    if (!user) return;
    const closing = open;
    const ok = await confirmAction(closing
      ? { title: 'Close registrations?', message: 'Choirs will no longer be able to register. Anyone who opens the registration page is told registrations are closed. Choirs already registered can still upload proof of payment.', confirmLabel: 'Close registrations', tone: 'danger' as const }
      : { title: 'Open registrations?', message: passed ? `The automatic closing time (${autoText}) has passed. Clear or change it under Page content > Registration, or registrations stay closed.` : 'Choirs will be able to register again.', confirmLabel: 'Open registrations' });
    if (!ok) return;
    setBusy(true);
    try {
      await setRegistrationOpen(!closing, user.uid);
      toast.success(closing ? 'Registrations are closed.' : 'Registrations are open.');
    } catch (err) {
      console.error(err);
      toast.error((err as { code?: string }).code === 'permission-denied' ? 'The database refused the change. Make sure the latest database rules are published.' : 'Could not save. Check your connection.');
    } finally { setBusy(false); }
  };

  return (
    <div className={`mb-6 rounded-2xl px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${open ? 'bg-green/10' : 'bg-red/5'}`}>
      <p className={open ? 'text-green-deep' : 'text-red-deep'}>
        <span className="font-medium">Registrations are {open ? 'open' : 'closed'}.</span>{' '}
        {open && auto ? <>They close automatically on <span className="num">{autoText}</span>.</> : null}
        {!open && passed && reg.open === true ? <>The automatic closing time (<span className="num">{autoText}</span>) has passed.</> : null}
      </p>
      <button type="button" className={`btn btn-sm shrink-0 ${open ? 'btn-danger' : 'btn-dark'}`} onClick={toggle} disabled={busy}>
        {busy ? <Spinner label="Saving" /> : null}{open ? 'Close registrations' : 'Open registrations'}
      </button>
    </div>
  );
}

function person(name: string, phone: string, email: string) {
  return <>{name}<br /><a className="underline num" href={`tel:${phone}`}>{phone}</a><br /><a className="underline break-all" href={`mailto:${email}`}>{email}</a></>;
}
