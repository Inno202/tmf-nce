import { useState, type FormEvent } from 'react';
import { doc, serverTimestamp, writeBatch } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../lib/auth';
import { isPaid, STATUS_LABEL, type Registration, type RegStatus } from '../lib/types';
import { useContent, str } from '../content/store';
import { toast } from '../services/toast';
import { confirmAction } from '../services/confirm';
import { FormDialog } from '../pages/AccountDialogs';

const MAX = 1000;

/**
 * Sends one notice to every choir in the current list (withdrawn choirs are skipped).
 * The notice is added to each registration and shows on the choir's account page.
 */
export function BulkNotice({ open, onClose, choirs, audience, onOnlyPaid }: {
  open: boolean; onClose: () => void; choirs: Registration[]; audience: string; onOnlyPaid: () => void;
}) {
  const { user } = useAuth();
  const reg = useContent('registration');
  const [text, setText] = useState('');
  const [kind, setKind] = useState<'' | 'reminder' | 'thanks'>('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const to = choirs.filter(r => r.status !== 'withdrawn');
  const unverified = to.filter(r => !isPaid(r.status)).length;
  const counts = Object.entries(to.reduce<Record<string, number>>((m, r) => ({ ...m, [r.status]: (m[r.status] || 0) + 1 }), {}));

  const template = (k: 'reminder' | 'thanks') => {
    setKind(k); setError('');
    const closes = str(reg, 'closes');
    setText(k === 'reminder'
      ? `Reminder: we have not yet verified a payment for your registration. Please pay the ${str(reg, 'fee') || 'registration'} fee and upload your proof of payment on this page${closes ? ` by ${closes}` : ''}. Use your choir name as the payment reference.`
      : `Thank you. We have received and verified your registration fee. Your choir is registered for the ${str(reg, 'season')} season.`);
  };

  const emails = [...new Set(to.flatMap(r => [r.contactEmail, r.conductorEmail]).filter(Boolean))];
  const copyEmails = () => navigator.clipboard?.writeText(emails.join(', ')).then(() => toast.success(`${emails.length} email addresses copied. Paste them into BCC.`), () => toast.error('Could not copy.'));

  const send = async (e: FormEvent) => {
    e.preventDefault();
    const t = text.trim();
    if (!t) { setError('Write the notice.'); return; }
    if (!user || to.length === 0) return;
    const ok = await confirmAction({
      title: `Send this notice to ${to.length} ${to.length === 1 ? 'choir' : 'choirs'}?`,
      message: 'It appears on each choir\'s account page straight away and cannot be unsent.',
      confirmLabel: 'Send notice',
    });
    if (!ok) return;
    setBusy(true);
    try {
      const notice = { text: t.slice(0, MAX), at: new Date().toISOString(), by: user.uid };
      // Firestore takes up to 500 writes per batch.
      for (let i = 0; i < to.length; i += 400) {
        const batch = writeBatch(db);
        for (const r of to.slice(i, i + 400)) {
          batch.update(doc(db, 'registrations', r.id), { notices: [...(r.notices || []), notice].slice(-50), updatedAt: serverTimestamp(), reviewedBy: user.uid });
        }
        await batch.commit();
      }
      toast.success(`Notice sent to ${to.length} ${to.length === 1 ? 'choir' : 'choirs'}.`);
      setText(''); setKind(''); onClose();
    } catch (err) {
      console.error(err);
      const code = (err as { code?: string }).code;
      toast.error(code === 'permission-denied' ? 'The database refused the notice. Make sure the latest database rules are published.' : 'Could not send. Check your connection and try again.');
    } finally { setBusy(false); }
  };

  return (
    <FormDialog open={open} title="Send a notice" onClose={() => { if (!busy) onClose(); }} onSubmit={send} busy={busy} saveLabel={`Send to ${to.length}`}>
      <div className="sm:col-span-2">
        <p className="text-ink">To <span className="num font-medium">{to.length}</span> {to.length === 1 ? 'choir' : 'choirs'}: {audience}</p>
        {counts.length > 0 && <p className="text-sm text-ink-soft mt-1">{counts.map(([s, n]) => `${n} ${STATUS_LABEL[s as RegStatus].toLowerCase()}`).join(' · ')}</p>}
        <p className="text-sm text-ink-soft mt-1">Change the filters on the page to choose who receives it. Withdrawn choirs are never included.</p>
      </div>
      <div className="sm:col-span-2 even-row sm-natural">
        <button type="button" className={`btn btn-sm ${kind === 'reminder' ? 'btn-dark' : 'btn-outline'}`} onClick={() => template('reminder')}>Payment reminder</button>
        <button type="button" className={`btn btn-sm ${kind === 'thanks' ? 'btn-dark' : 'btn-outline'}`} onClick={() => template('thanks')}>Payment acknowledged</button>
      </div>
      {kind === 'thanks' && unverified > 0 && (
        <div className="sm:col-span-2 rounded-2xl bg-red/5 text-red-deep px-4 py-3 text-sm">
          <span className="num">{unverified}</span> of these choirs do not have a verified payment yet. Verify their proof of payment first, or send this only to paid choirs.
          <button type="button" className="underline font-medium ml-1" onClick={onOnlyPaid}>Show only paid choirs</button>
        </div>
      )}
      <label className="block sm:col-span-2">
        <span className="label">Notice</span>
        <textarea className="field !min-h-[9rem]" value={text} onChange={e => { setText(e.target.value); setError(''); }} maxLength={MAX} aria-invalid={!!error} placeholder="For example: the final date for proof of payment is 15 August 2026." />
        <span className="flex justify-between gap-3 text-sm mt-1">
          <span className="error-text">{error}</span>
          <span className="num text-ink-soft">{text.length}/{MAX}</span>
        </span>
      </label>
      <div className="sm:col-span-2 text-sm text-ink-soft">
        Choirs see notices on their account page; the site does not email them. To email them as well,
        <button type="button" className="underline font-medium ml-1" onClick={copyEmails} disabled={!emails.length}>copy their email addresses</button>.
      </div>
    </FormDialog>
  );
}
