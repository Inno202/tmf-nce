import { useState, type FormEvent } from 'react';
import { collection, doc, getDocs, limit, query, updateDoc, where } from 'firebase/firestore';
import { UserPlus } from 'lucide-react';
import { db } from '../lib/firebase';
import { useAuth } from '../lib/auth';
import { useLive } from '../lib/data';
import { qUsersStaff } from '../lib/queries';
import { ROLE_LABEL, type Role, type UserProfile } from '../lib/types';
import { toast } from '../services/toast';
import { confirmAction } from '../services/confirm';
import { AdminTitle } from './AdminApp';

const ROLES: Role[] = ['ADMIN', 'EDITOR', 'REGISTRAR', 'CHOIR'];
const ROLE_HELP: Record<Role, string> = {
  ADMIN: 'Everything, including staff roles.',
  EDITOR: 'Page content, news, gallery, sponsors, categories and music sheets.',
  REGISTRAR: 'Registrations, proof of payment and messages.',
  CHOIR: 'A normal account: registers choirs. No admin access.',
};

export default function Staff() {
  const { user } = useAuth();
  const live = useLive<UserProfile & { id: string }>(qUsersStaff(), []);
  const staff = { ...live, data: live.data.map(p => ({ ...p, uid: p.id })) };
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<Role>('EDITOR');
  const [busy, setBusy] = useState(false);

  const setRoleFor = async (p: UserProfile, next: Role) => {
    if (p.uid === user?.uid) { toast.error('You cannot change your own role. Ask another administrator.'); return; }
    if (!(await confirmAction({ title: `Make ${p.name} ${ROLE_LABEL[next].toLowerCase()}?`, message: ROLE_HELP[next], confirmLabel: 'Change role', tone: next === 'CHOIR' ? 'danger' : 'default' }))) return;
    try { await updateDoc(doc(db, 'users', p.uid), { role: next }); toast.success(`${p.name} is now ${ROLE_LABEL[next].toLowerCase()}.`); }
    catch { toast.error('Could not change the role. Try again.'); }
  };

  const add = async (e: FormEvent) => {
    e.preventDefault();
    const em = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) { toast.error('Enter a valid email address.'); return; }
    setBusy(true);
    try {
      const snap = await getDocs(query(collection(db, 'users'), where('email', '==', em), limit(1)));
      if (snap.empty) { toast.error('No account uses that email yet. Ask them to create an account on the website first (Sign in > Create an account), then add them here.'); return; }
      const d = snap.docs[0];
      await setRoleFor({ uid: d.id, ...d.data() } as UserProfile, role);
      setEmail('');
    } catch { toast.error('Could not look up that account. Try again.'); } finally { setBusy(false); }
  };

  return (
    <>
      <AdminTitle title="Staff and roles" />
      <form onSubmit={add} className="panel !p-5 grid gap-3 md:grid-cols-[1fr_auto_auto] md:items-end mb-3" noValidate>
        <label><span className="label">Email of their website account</span><input className="field" type="email" value={email} onChange={e => setEmail(e.target.value)} maxLength={120} /></label>
        <label><span className="label">Role</span>
          <select className="field" value={role} onChange={e => setRole(e.target.value as Role)}>{ROLES.filter(r => r !== 'CHOIR').map(r => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}</select>
        </label>
        <button type="submit" className="btn btn-primary" disabled={busy}><UserPlus size={18} aria-hidden="true" /> Give access</button>
      </form>
      <p className="text-sm text-ink-soft mb-8">{ROLE_HELP[role]}</p>
      {staff.loading && <div className="skeleton h-40" />}
      <ul className="grid gap-3">
        {staff.data.sort((a, b) => ROLES.indexOf(a.role) - ROLES.indexOf(b.role) || a.name.localeCompare(b.name)).map(p => (
          <li key={p.uid} className="panel !p-5 flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
            <div className="min-w-0">
              <p className="font-medium text-lg">{p.name}{p.uid === user?.uid && <span className="text-ink-soft font-normal"> (you)</span>}</p>
              <p className="text-sm text-ink-soft break-all">{p.email}</p>
            </div>
            <label className="shrink-0"><span className="sr-only">Role for {p.name}</span>
              <select className="field !min-h-[44px] !py-2" value={p.role} disabled={p.uid === user?.uid} onChange={e => setRoleFor(p, e.target.value as Role)}>
                {ROLES.map(r => <option key={r} value={r}>{r === 'CHOIR' ? 'Remove admin access' : ROLE_LABEL[r]}</option>)}
              </select>
            </label>
          </li>
        ))}
      </ul>
    </>
  );
}
