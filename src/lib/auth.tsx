import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import {
  createUserWithEmailAndPassword, GoogleAuthProvider, onAuthStateChanged, sendEmailVerification,
  sendPasswordResetEmail, signInWithEmailAndPassword, signInWithPopup, signOut, updateProfile, type User,
} from 'firebase/auth';
import { doc, getDoc, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db } from './firebase';
import type { UserProfile } from './types';

interface AuthState {
  user: User | null;
  profile: UserProfile | null;
  /** True until Firebase has said whether someone is signed in. */
  loading: boolean;
}

const Ctx = createContext<AuthState>({ user: null, profile: null, loading: true });

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ user: null, profile: null, loading: true });

  useEffect(() => {
    let stopProfile: (() => void) | undefined;
    const stop = onAuthStateChanged(auth, user => {
      stopProfile?.();
      if (!user) { setState({ user: null, profile: null, loading: false }); return; }
      stopProfile = onSnapshot(doc(db, 'users', user.uid), snap => {
        setState({ user, profile: snap.exists() ? ({ uid: user.uid, ...snap.data() } as UserProfile) : null, loading: false });
      }, () => setState({ user, profile: null, loading: false }));
    });
    return () => { stop(); stopProfile?.(); };
  }, []);

  return <Ctx.Provider value={state}>{children}</Ctx.Provider>;
}

export const useAuth = () => useContext(Ctx);

/** Every new account starts as a choir account; only an administrator can change a role. */
async function ensureProfile(user: User, name?: string, phone?: string) {
  const ref = doc(db, 'users', user.uid);
  const snap = await getDoc(ref);
  if (snap.exists()) return;
  await setDoc(ref, {
    name: (name || user.displayName || '').trim().slice(0, 80) || 'Choir account',
    email: (user.email || '').toLowerCase(),
    phone: (phone || '').trim().slice(0, 30),
    role: 'CHOIR',
    createdAt: serverTimestamp(),
  });
}

export async function signUp(name: string, email: string, password: string, phone: string) {
  const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
  await updateProfile(cred.user, { displayName: name.trim() });
  await ensureProfile(cred.user, name, phone);
  sendEmailVerification(cred.user).catch(() => undefined);
  return cred.user;
}

export async function signIn(email: string, password: string) {
  const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
  await ensureProfile(cred.user);
  return cred.user;
}

export async function signInWithGoogle() {
  const cred = await signInWithPopup(auth, new GoogleAuthProvider());
  await ensureProfile(cred.user);
  return cred.user;
}

export const resetPassword = (email: string) => sendPasswordResetEmail(auth, email.trim());
export const logOut = () => signOut(auth);

/** Turns Firebase's error codes into something a visitor can act on. */
export function authMessage(err: unknown): string {
  const code = (err as { code?: string })?.code || '';
  if (code.includes('invalid-credential') || code.includes('wrong-password') || code.includes('user-not-found')) return 'That email and password do not match an account.';
  if (code.includes('email-already-in-use')) return 'An account with this email already exists. Sign in instead, or reset your password.';
  if (code.includes('weak-password')) return 'Choose a password of at least 8 characters.';
  if (code.includes('invalid-email')) return 'Check the email address.';
  if (code.includes('too-many-requests')) return 'Too many attempts. Wait a few minutes and try again.';
  if (code.includes('popup-closed') || code.includes('cancelled-popup')) return 'Google sign-in was closed before it finished.';
  if (code.includes('popup-blocked')) return 'Your browser blocked the Google window. Allow pop-ups for this site and try again.';
  if (code.includes('network')) return 'No connection. Check your internet and try again.';
  return 'Something went wrong. Please try again.';
}
