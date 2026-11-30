import { initializeApp } from 'firebase/app';
import { initializeAppCheck, ReCaptchaV3Provider } from 'firebase/app-check';
import {
  browserLocalPersistence, browserPopupRedirectResolver, connectAuthEmulator,
  indexedDBLocalPersistence, initializeAuth,
} from 'firebase/auth';
import { connectFirestoreEmulator, initializeFirestore, persistentLocalCache, persistentMultipleTabManager } from 'firebase/firestore';
import { connectStorageEmulator, getStorage } from 'firebase/storage';
import firebaseConfig from '../../firebase-config.json';

// These values identify the Firebase project; they are public by design and are not
// secrets. What anyone may read or change is decided by firestore.rules and storage.rules.
// Sign-in runs through the site's own address when VITE_AUTH_DOMAIN is set (the sign-in
// helper pages are copied onto the site at build time), so Google's account chooser says
// "Sign in to tmf.clientdev.co.za" instead of the Firebase project address.
const AUTH_DOMAIN = (import.meta.env.VITE_AUTH_DOMAIN as string | undefined) || firebaseConfig.authDomain;
export const app = initializeApp({ ...firebaseConfig, authDomain: AUTH_DOMAIN });

// Bot protection. Once a reCAPTCHA v3 site key is set (VITE_RECAPTCHA_SITE_KEY) and App
// Check is enforced in the Firebase console, scripted requests are refused. See README.
const SITE_KEY = import.meta.env.VITE_RECAPTCHA_SITE_KEY as string | undefined;
const USE_EMULATORS = import.meta.env.VITE_USE_EMULATORS === 'true' && (import.meta.env.DEV || import.meta.env.MODE === 'emulator');
export const APP_CHECK_ENABLED = Boolean(SITE_KEY) && !USE_EMULATORS;
if (APP_CHECK_ENABLED) {
  initializeAppCheck(app, { provider: new ReCaptchaV3Provider(SITE_KEY!), isTokenAutoRefreshEnabled: true });
}

export const db = initializeFirestore(app, {
  localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
  ignoreUndefinedProperties: true,
});

export const auth = initializeAuth(app, {
  persistence: [indexedDBLocalPersistence, browserLocalPersistence],
  popupRedirectResolver: browserPopupRedirectResolver,
});

export const storage = getStorage(app);
// Give up after 40 seconds instead of retrying for minutes, so a problem is reported.
storage.maxUploadRetryTime = 40000;
storage.maxOperationRetryTime = 40000;

if (USE_EMULATORS) {
  connectFirestoreEmulator(db, '127.0.0.1', 8080);
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
  connectStorageEmulator(storage, '127.0.0.1', 9199);
}
