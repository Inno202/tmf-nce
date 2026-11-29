import { useEffect, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { authMessage, resetPassword, signIn, signInWithGoogle, signUp, useAuth } from '../lib/auth';
import { isStaff } from '../lib/types';
import { GoogleMark } from '../components/GoogleMark';
import { F } from './Contact';
import { toast } from '../services/toast';
import { useTitle } from '../lib/useTitle';

type Mode = 'signin' | 'signup' | 'reset';

export default function Login() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, profile, loading } = useAuth();
  const from = (location.state as { from?: string } | null)?.from;
  const [mode, setMode] = useState<Mode>((location.state as { mode?: Mode } | null)?.mode || 'signin');
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useTitle(mode === 'signup' ? 'Create an account' : mode === 'reset' ? 'Reset password' : 'Sign in');

  // Once signed in (and the profile has loaded), go where the visitor was heading.
  useEffect(() => {
    if (loading || !user || !profile) return;
    navigate(from || (isStaff(profile.role) ? '/admin' : '/account'), { replace: true });
  }, [user, profile, loading, from, navigate]);

  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => setForm(f => ({ ...f, [k]: e.target.value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) { setError('Enter a valid email address.'); return; }
    if (mode === 'signup') {
      if (form.name.trim().length < 2) { setError('Enter your full name.'); return; }
      if (form.password.length < 8) { setError('Choose a password of at least 8 characters.'); return; }
    }
    setBusy(true);
    try {
      if (mode === 'signin') await signIn(form.email, form.password);
      else if (mode === 'signup') { await signUp(form.name, form.email, form.password, form.phone); toast.success('Account created. We sent you an email to confirm your address.'); }
      else { await resetPassword(form.email); toast.success('If an account exists for that email, a reset link is on its way.'); setMode('signin'); }
    } catch (err) {
      // For password reset, never reveal whether an account exists.
      if (mode === 'reset') { toast.success('If an account exists for that email, a reset link is on its way.'); setMode('signin'); }
      else setError(authMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const google = async () => {
    setError('');
    setBusy(true);
    try { await signInWithGoogle(); } catch (err) { setError(authMessage(err)); } finally { setBusy(false); }
  };

  return (
    <section className="container-page py-12 md:py-20">
      <div className="max-w-md mx-auto">
        <h1 className="display text-5xl text-center">
          {mode === 'signup' ? <>Create an <span className="text-red">account</span></> : mode === 'reset' ? <>Reset your <span className="text-red">password</span></> : <>Welcome <span className="text-red">back</span></>}
        </h1>
        <p className="text-center text-ink-soft mt-4">
          {mode === 'signup' ? 'One account lets you register your choirs and upload proof of payment.' : mode === 'reset' ? 'Enter your email and we will send you a link to choose a new password.' : 'Sign in to register your choir or see your registrations.'}
        </p>

        <div className="panel mt-10">
          {mode !== 'reset' && (
            <>
              <button type="button" onClick={google} disabled={busy} className="btn btn-outline w-full">
                <GoogleMark className="w-5 h-5" /> Continue with Google
              </button>
              <div className="flex items-center gap-4 my-6 text-sm text-ink-soft"><span className="h-px bg-line flex-grow" />or with email<span className="h-px bg-line flex-grow" /></div>
            </>
          )}
          <form onSubmit={submit} noValidate className="grid gap-5">
            {mode === 'signup' && (
              <>
                <F label="Full name"><input className="field" autoComplete="name" value={form.name} onChange={set('name')} maxLength={80} /></F>
                <F label="Cellphone (optional)"><input className="field num" type="tel" autoComplete="tel" value={form.phone} onChange={set('phone')} maxLength={20} /></F>
              </>
            )}
            <F label="Email address"><input className="field" type="email" autoComplete="email" value={form.email} onChange={set('email')} maxLength={120} /></F>
            {mode !== 'reset' && (
              <div>
                <label className="label" htmlFor="password">Password</label>
                <div className="relative">
                  <input id="password" className="field pr-14" type={show ? 'text' : 'password'} autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} value={form.password} onChange={set('password')} maxLength={128} />
                  <button type="button" className="icon-btn absolute right-1 top-1/2 -translate-y-1/2 text-ink-soft" onClick={() => setShow(s => !s)} aria-label={show ? 'Hide password' : 'Show password'}>
                    {show ? <EyeOff size={19} aria-hidden="true" /> : <Eye size={19} aria-hidden="true" />}
                  </button>
                </div>
                {mode === 'signup' && <p className="hint">At least 8 characters.</p>}
              </div>
            )}
            {error && <p className="error-text !mt-0" role="alert">{error}</p>}
            <button type="submit" className="btn btn-primary w-full" disabled={busy}>
              {busy ? 'Please wait…' : mode === 'signup' ? 'Create account' : mode === 'reset' ? 'Send reset link' : 'Sign in'}
            </button>
          </form>
          <div className="mt-6 text-sm text-center space-y-2">
            {mode === 'signin' && (
              <>
                <p><button type="button" className="underline text-ink-soft hover:text-ink" onClick={() => setMode('reset')}>Forgot your password?</button></p>
                <p>New here? <button type="button" className="font-medium text-red-deep underline" onClick={() => setMode('signup')}>Create an account</button></p>
              </>
            )}
            {mode !== 'signin' && <p>Already have an account? <button type="button" className="font-medium text-red-deep underline" onClick={() => setMode('signin')}>Sign in</button></p>}
          </div>
        </div>
        <p className="text-xs text-ink-soft text-center mt-6">By continuing you agree to our <Link to="/legal#terms" className="underline">terms</Link> and <Link to="/legal#privacy" className="underline">privacy policy</Link>.</p>
      </div>
    </section>
  );
}
