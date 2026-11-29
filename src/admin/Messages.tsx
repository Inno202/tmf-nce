import { doc, deleteDoc, updateDoc } from 'firebase/firestore';
import { Check, Mail, Phone, Trash2, Undo2 } from 'lucide-react';
import { db } from '../lib/firebase';
import { formatStamp, useLive } from '../lib/data';
import { qMessages } from '../lib/queries';
import type { Message } from '../lib/types';
import { toast } from '../services/toast';
import { confirmAction } from '../services/confirm';
import { useAuth } from '../lib/auth';
import { AdminTitle } from './AdminApp';

export default function Messages() {
  const { profile } = useAuth();
  const msgs = useLive<Message>(qMessages(), []);
  const toggle = async (m: Message) => {
    try { await updateDoc(doc(db, 'messages', m.id), { handled: !m.handled }); } catch { toast.error('Could not update. Try again.'); }
  };
  const remove = async (m: Message) => {
    if (!(await confirmAction({ title: 'Delete this message?', message: `From ${m.name}. This cannot be undone.`, confirmLabel: 'Delete', tone: 'danger' }))) return;
    try { await deleteDoc(doc(db, 'messages', m.id)); toast.success('Message deleted.'); } catch { toast.error('Could not delete. Try again.'); }
  };
  const open = msgs.data.filter(m => !m.handled);
  const done = msgs.data.filter(m => m.handled);

  return (
    <>
      <AdminTitle title="Messages" />
      {msgs.loading && <div className="skeleton h-48" />}
      {msgs.error && <p className="error-text">{msgs.error}</p>}
      {!msgs.loading && msgs.data.length === 0 && <div className="panel text-center text-ink-soft py-12">No messages yet. Messages from the contact form appear here.</div>}
      {[['New', open], ['Handled', done]].map(([label, list]) => (list as Message[]).length > 0 && (
        <section key={label as string} className="mb-10">
          <h2 className="h3 mb-4">{label as string} <span className="num text-ink-soft">({(list as Message[]).length})</span></h2>
          <ul className="grid gap-3">
            {(list as Message[]).map(m => (
              <li key={m.id} className={`panel !p-6 ${m.handled ? 'opacity-75' : ''}`}>
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-medium text-lg">{m.subject}</p>
                    <p className="text-sm text-ink-soft">{m.name} · <span className="num">{formatStamp(m.createdAt)}</span></p>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <a className="btn btn-outline btn-sm" href={`mailto:${m.email}?subject=${encodeURIComponent('Re: ' + m.subject)}`}><Mail size={15} aria-hidden="true" /> Reply</a>
                    {m.phone && <a className="btn btn-outline btn-sm num" href={`tel:${m.phone}`}><Phone size={15} aria-hidden="true" /> Call</a>}
                  </div>
                </div>
                <p className="mt-4 whitespace-pre-line break-words">{m.message}</p>
                <p className="text-sm text-ink-soft mt-3 break-all">{m.email}{m.phone ? ` · ${m.phone}` : ''}</p>
                <div className="mt-4 flex gap-2">
                  <button type="button" className="btn btn-sm btn-outline" onClick={() => toggle(m)}>{m.handled ? <><Undo2 size={15} aria-hidden="true" /> Mark as new</> : <><Check size={15} aria-hidden="true" /> Mark as handled</>}</button>
                  {profile?.role === 'ADMIN' && <button type="button" className="btn btn-sm btn-danger" onClick={() => remove(m)}><Trash2 size={15} aria-hidden="true" /> Delete</button>}
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
