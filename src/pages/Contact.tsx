import { useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { PageHero } from '../components/PageHero';
import { useContent, str } from '../content/store';
import { Eyebrow, RichText } from '../lib/text';
import { useTitle } from '../lib/useTitle';
import { toast } from '../services/toast';
import { Spinner } from '../components/Spinner';

const SUBJECTS = ['Choir registration', 'Rules and categories', 'Prescribed music', 'Tickets and events', 'Sponsorship and partnerships', 'Media', 'Something else'];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function Contact() {
  useTitle('Contact');
  const c = useContent('contact');
  const site = useContent('site');
  const opened = useRef(Date.now());
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: SUBJECTS[0], message: '', website: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => setForm(f => ({ ...f, [k]: e.target.value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (form.name.trim().length < 2) errs.name = 'Enter your name.';
    if (!EMAIL.test(form.email.trim())) errs.email = 'Enter a valid email address.';
    if (form.phone && !/^[+\d][\d\s()-]{6,19}$/.test(form.phone.trim())) errs.phone = 'Check the phone number.';
    if (form.message.trim().length < 10) errs.message = 'Write a little more so we can help (at least 10 characters).';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    // Bots fill hidden fields and submit instantly; quietly pretend it worked.
    if (form.website || Date.now() - opened.current < 3000) { setSent(true); return; }
    setBusy(true);
    try {
      await addDoc(collection(db, 'messages'), {
        name: form.name.trim().slice(0, 80),
        email: form.email.trim().toLowerCase().slice(0, 120),
        phone: form.phone.trim().slice(0, 20),
        subject: form.subject,
        message: form.message.trim().slice(0, 3000),
        handled: false,
        createdAt: serverTimestamp(),
      });
      setSent(true);
    } catch {
      toast.error('Your message could not be sent. Check your connection and try again.');
    } finally {
      setBusy(false);
    }
  };

  const email = str(site, 'email');

  return (
    <>
      <PageHero title="Get in touch" image={str(c, 'heroImage')} />
      <section className="section container-page grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Eyebrow>Get in touch</Eyebrow>
          <RichText text={str(c, 'intro')} className="prose-tmf text-lg text-ink-soft" />
          {email && (
            <div className="mt-10 border-t border-line pt-6">
              <p className="text-sm text-ink-soft">Email</p>
              <a href={`mailto:${email}`} className="font-display font-semibold text-xl hover:text-red-deep break-all">{email}</a>
            </div>
          )}
        </div>
        <div className="lg:col-span-7">
          {sent ? (
            <div className="panel text-center py-16" role="status">             <h2 className="h3 text-3xl mt-5">Thank you, your message is in</h2>
              <p className="text-ink-soft mt-3 max-w-md mx-auto">The team will reply to {form.email || 'you'} as soon as possible.</p>
              <button type="button" className="btn btn-outline mt-8" onClick={() => { setSent(false); setForm(f => ({ ...f, message: '' })); opened.current = Date.now(); }}>Send another message</button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate className="panel grid gap-5 sm:grid-cols-2">
              <F label="Your name" error={errors.name} className="sm:col-span-1">
                <input className="field" autoComplete="name" value={form.name} onChange={set('name')} maxLength={80} aria-invalid={!!errors.name} />
              </F>
              <F label="Email address" error={errors.email}>
                <input className="field" type="email" autoComplete="email" value={form.email} onChange={set('email')} maxLength={120} aria-invalid={!!errors.email} />
              </F>
              <F label="Phone (optional)" error={errors.phone}>
                <input className="field num" type="tel" autoComplete="tel" value={form.phone} onChange={set('phone')} maxLength={20} aria-invalid={!!errors.phone} />
              </F>
              <F label="Subject">
                <select className="field" value={form.subject} onChange={set('subject')}>{SUBJECTS.map(s => <option key={s}>{s}</option>)}</select>
              </F>
              <F label="Message" error={errors.message} className="sm:col-span-2">
                <textarea className="field" rows={6} value={form.message} onChange={set('message')} maxLength={3000} aria-invalid={!!errors.message} />
              </F>
              <div className="hidden" aria-hidden="true">
                <label>Website <input tabIndex={-1} autoComplete="off" value={form.website} onChange={set('website')} /></label>
              </div>
              <div className="sm:col-span-2 flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
                <p className="text-sm text-ink-soft">We use your details only to answer you. See our <Link to="/legal#privacy" className="underline">privacy policy</Link>.</p>
                <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? <><Spinner label="Sending" /> Sending</> : 'Send message'}</button>
              </div>
            </form>
          )}
        </div>
      </section>
    </>
  );
}


export function F({ label, error, hint, children, className = '' }: { label: string; error?: string; hint?: string; children: React.ReactElement<{ id?: string }>; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="label">{label}</span>
      {children}
      {hint && !error && <span className="hint block">{hint}</span>}
      {error && <span className="error-text block" role="alert">{error}</span>}
    </label>
  );
}
