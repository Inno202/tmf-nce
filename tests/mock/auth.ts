const u = (window as any).__user || null;
const user = u ? { uid: u.uid, email: u.email, emailVerified: true, displayName: u.name, providerData: [{ providerId: 'password' }] } : null;
export const initializeAuth = () => ({}); export const connectAuthEmulator = () => {};
export const browserLocalPersistence = {}; export const indexedDBLocalPersistence = {}; export const browserPopupRedirectResolver = {};
export const onAuthStateChanged = (_a: any, cb: any) => { setTimeout(() => cb(user), 10); return () => {}; };
const no = async () => { throw Object.assign(new Error('mock'), { code: 'auth/network-request-failed' }); };
export const createUserWithEmailAndPassword = no; export const signInWithEmailAndPassword = no; export const signInWithPopup = no;
export const sendEmailVerification = async () => {}; export const sendPasswordResetEmail = async () => {}; export const updateProfile = async () => {};
export const signOut = async () => {}; export class GoogleAuthProvider {}
export type User = any;
