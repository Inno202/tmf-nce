/**
 * Security-rule tests, run against the Firebase emulators:
 *   npm run test:rules   (needs Java; runs in GitHub Actions before every publish)
 * They check the things that matter most: nobody can give themselves a role, read or
 * change another choir's registration, forge a "verified" status, or upload files they
 * should not.
 */
import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';
import { assertFails, assertSucceeds, initializeTestEnvironment, type RulesTestEnvironment } from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc, updateDoc, serverTimestamp, collection, query, where, getDocs, addDoc, deleteDoc } from 'firebase/firestore';
import { ref, uploadBytes, getBytes } from 'firebase/storage';

let env: RulesTestEnvironment;

const REG_ID = 'TMF26-ABCDE';
const regData = (uid: string, extra: Record<string, unknown> = {}) => ({
  ownerUid: uid, year: 2026, choirName: 'Welkom Voices', categoryId: 'adv', categoryName: 'Advanced',
  country: 'South Africa', province: 'Free State', town: 'Welkom', institution: '', choristers: 40,
  conductorName: 'Thabo Mokoena', conductorPhone: '082 555 1234', conductorEmail: 'thabo@example.com',
  contactName: 'Thabo Mokoena', contactPhone: '082 555 1234', contactEmail: 'thabo@example.com',
  africanPiece: 'Famban Kahle - SJ Khosa', westernPiece: 'Dal tuo stellato soglio - Gioachino Rossini',
  notes: '', status: 'awaiting_payment', pop: null, adminNote: '',
  createdAt: serverTimestamp(), updatedAt: serverTimestamp(), ...extra,
});

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-tmf',
    firestore: { rules: readFileSync('firestore.rules', 'utf8'), host: '127.0.0.1', port: 8080 },
    storage: { rules: readFileSync('storage.rules', 'utf8'), host: '127.0.0.1', port: 9199 },
  });
});
afterAll(async () => { await env?.cleanup(); });

beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async ctx => {
    const db = ctx.firestore();
    await setDoc(doc(db, 'users/admin'), { name: 'Admin', email: 'a@x.com', role: 'ADMIN' });
    await setDoc(doc(db, 'users/editor'), { name: 'Editor', email: 'e@x.com', role: 'EDITOR' });
    await setDoc(doc(db, 'users/registrar'), { name: 'Reg', email: 'r@x.com', role: 'REGISTRAR' });
    await setDoc(doc(db, 'users/alice'), { name: 'Alice', email: 'alice@x.com', role: 'CHOIR' });
    await setDoc(doc(db, 'users/bob'), { name: 'Bob', email: 'bob@x.com', role: 'CHOIR' });
    await setDoc(doc(db, 'categories/adv'), { name: 'Advanced', description: '', minChoristers: 30, maxChoristers: 50, open: true, order: 0 });
    await setDoc(doc(db, 'categories/closed'), { name: 'Closed', description: '', maxChoristers: null, open: false, order: 1 });
    await setDoc(doc(db, 'content/registration'), { open: true, season: '2026' });
    await setDoc(doc(db, 'sheets/pub'), { title: 'Song', published: true });
    await setDoc(doc(db, 'sheets/hidden'), { title: 'Draft', published: false });
  });
});

const as = (uid: string | null) => (uid ? env.authenticatedContext(uid) : env.unauthenticatedContext());

describe('accounts and roles', () => {
  it('a new account can only be a choir account', async () => {
    const db = as('carol').firestore();
    await assertFails(setDoc(doc(db, 'users/carol'), { name: 'Carol', email: 'c@x.com', role: 'ADMIN', createdAt: serverTimestamp() }));
    await assertSucceeds(setDoc(doc(db, 'users/carol'), { name: 'Carol', email: 'c@x.com', phone: '', role: 'CHOIR', createdAt: serverTimestamp() }));
  });
  it('nobody can promote themselves', async () => {
    await assertFails(updateDoc(doc(as('alice').firestore(), 'users/alice'), { role: 'ADMIN' }));
    await assertFails(updateDoc(doc(as('editor').firestore(), 'users/editor'), { role: 'ADMIN' }));
  });
  it('an admin can change other people\'s roles, but not their own', async () => {
    await assertSucceeds(updateDoc(doc(as('admin').firestore(), 'users/alice'), { role: 'EDITOR' }));
    await assertFails(updateDoc(doc(as('admin').firestore(), 'users/admin'), { role: 'CHOIR' }));
  });
  it('people cannot read other people\'s profiles', async () => {
    await assertFails(getDoc(doc(as('alice').firestore(), 'users/bob')));
    await assertSucceeds(getDoc(doc(as('alice').firestore(), 'users/alice')));
  });
});

describe('content', () => {
  it('anyone can read content; only editors can change it', async () => {
    await assertSucceeds(getDoc(doc(as(null).firestore(), 'content/registration')));
    await assertFails(setDoc(doc(as('alice').firestore(), 'content/home'), { heroTitle: 'Hacked', updatedBy: 'alice' }));
    await assertFails(setDoc(doc(as('registrar').firestore(), 'content/home'), { heroTitle: 'x', updatedBy: 'registrar' }));
    await assertSucceeds(setDoc(doc(as('editor').firestore(), 'content/home'), { heroTitle: 'New', updatedBy: 'editor' }));
    await assertSucceeds(setDoc(doc(as('editor').firestore(), 'content/music'), { title: 'Prescribed music', updatedBy: 'editor' }));
    await assertFails(setDoc(doc(as('editor').firestore(), 'content/other'), { title: 'x', updatedBy: 'editor' }));
  });
  it('hidden music sheets are not readable by the public', async () => {
    await assertSucceeds(getDoc(doc(as(null).firestore(), 'sheets/pub')));
    await assertFails(getDoc(doc(as(null).firestore(), 'sheets/hidden')));
    await assertSucceeds(getDocs(query(collection(as(null).firestore(), 'sheets'), where('published', '==', true))));
  });
});

describe('registrations', () => {
  it('a choir can register for itself in an open category', async () => {
    await assertSucceeds(setDoc(doc(as('alice').firestore(), `registrations/${REG_ID}`), regData('alice')));
  });
  it('cannot register on behalf of someone else, or as already verified', async () => {
    await assertFails(setDoc(doc(as('alice').firestore(), `registrations/${REG_ID}`), regData('bob')));
    await assertFails(setDoc(doc(as('alice').firestore(), `registrations/${REG_ID}`), regData('alice', { status: 'verified' })));
  });
  it('enforces the category: open, real name and chorister limit', async () => {
    const db = as('alice').firestore();
    await assertFails(setDoc(doc(db, `registrations/${REG_ID}`), regData('alice', { categoryId: 'closed', categoryName: 'Closed' })));
    await assertFails(setDoc(doc(db, `registrations/${REG_ID}`), regData('alice', { categoryName: 'Premier' })));
    await assertFails(setDoc(doc(db, `registrations/${REG_ID}`), regData('alice', { choristers: 51 })));
    await assertFails(setDoc(doc(db, `registrations/${REG_ID}`), regData('alice', { choristers: 20 })));
  });
  it('South African choirs need a province; other countries must not have one', async () => {
    const db = as('alice').firestore();
    await assertFails(setDoc(doc(db, `registrations/${REG_ID}`), regData('alice', { province: '' })));
    await assertFails(setDoc(doc(db, `registrations/${REG_ID}`), regData('alice', { country: 'Lesotho', province: 'Free State' })));
    await assertFails(setDoc(doc(db, `registrations/${REG_ID}`), regData('alice', { country: 'Narnia', province: '' })));
    await assertSucceeds(setDoc(doc(db, `registrations/${REG_ID}`), regData('alice', { country: 'Lesotho', province: '' })));
  });
  it('is refused while registrations are closed', async () => {
    await env.withSecurityRulesDisabled(ctx => setDoc(doc(ctx.firestore(), 'content/registration'), { open: false }));
    await assertFails(setDoc(doc(as('alice').firestore(), `registrations/${REG_ID}`), regData('alice')));
  });
  it('a choir cannot see or change another choir\'s registration', async () => {
    await assertSucceeds(setDoc(doc(as('alice').firestore(), `registrations/${REG_ID}`), regData('alice')));
    await assertFails(getDoc(doc(as('bob').firestore(), `registrations/${REG_ID}`)));
    await assertFails(updateDoc(doc(as('bob').firestore(), `registrations/${REG_ID}`), { status: 'withdrawn', updatedAt: serverTimestamp() }));
    // Taking over an existing number counts as changing it, so it is refused.
    await assertFails(setDoc(doc(as('bob').firestore(), `registrations/${REG_ID}`), regData('bob')));
    await assertSucceeds(getDocs(query(collection(as('alice').firestore(), 'registrations'), where('ownerUid', '==', 'alice'))));
    await assertFails(getDocs(collection(as('alice').firestore(), 'registrations')));
  });
  it('a choir can attach proof of payment but cannot mark itself verified or change its category', async () => {
    const db = as('alice').firestore();
    await assertSucceeds(setDoc(doc(db, `registrations/${REG_ID}`), regData('alice')));
    const pop = { path: `pop/alice/${REG_ID}/x.pdf`, name: 'x.pdf', type: 'application/pdf', size: 1000, uploadedAt: serverTimestamp() };
    await assertSucceeds(updateDoc(doc(db, `registrations/${REG_ID}`), { pop, status: 'pop_submitted', updatedAt: serverTimestamp() }));
    await assertFails(updateDoc(doc(db, `registrations/${REG_ID}`), { status: 'verified', updatedAt: serverTimestamp() }));
    await assertFails(updateDoc(doc(db, `registrations/${REG_ID}`), { categoryId: 'closed', categoryName: 'Closed', updatedAt: serverTimestamp() }));
    await assertFails(updateDoc(doc(db, `registrations/${REG_ID}`), { pop: { ...pop, path: `pop/bob/${REG_ID}/x.pdf` }, status: 'pop_submitted', updatedAt: serverTimestamp() }));
  });
  it('registration staff can verify but not edit the choir\'s details', async () => {
    await assertSucceeds(setDoc(doc(as('alice').firestore(), `registrations/${REG_ID}`), regData('alice')));
    const db = as('registrar').firestore();
    await assertSucceeds(updateDoc(doc(db, `registrations/${REG_ID}`), { status: 'verified', adminNote: 'Thanks', reviewedBy: 'registrar', updatedAt: serverTimestamp() }));
    await assertFails(updateDoc(doc(db, `registrations/${REG_ID}`), { choirName: 'Other', reviewedBy: 'registrar', updatedAt: serverTimestamp() }));
    await assertFails(updateDoc(doc(as('editor').firestore(), `registrations/${REG_ID}`), { status: 'verified', adminNote: '', reviewedBy: 'editor', updatedAt: serverTimestamp() }));
  });
});

describe('choir details and prize banking', () => {
  it('a choir can correct its details but not its category or status', async () => {
    const db = as('alice').firestore();
    await assertSucceeds(setDoc(doc(db, `registrations/${REG_ID}`), regData('alice')));
    await assertSucceeds(updateDoc(doc(db, `registrations/${REG_ID}`), { conductorPhone: '083 111 2222', choristers: 45, updatedAt: serverTimestamp() }));
    await assertFails(updateDoc(doc(db, `registrations/${REG_ID}`), { choristers: 55, updatedAt: serverTimestamp() }));
    await assertFails(updateDoc(doc(db, `registrations/${REG_ID}`), { categoryId: 'closed', updatedAt: serverTimestamp() }));
    await assertFails(updateDoc(doc(as('bob').firestore(), `registrations/${REG_ID}`), { town: 'Elsewhere', updatedAt: serverTimestamp() }));
  });
  it('banking details are private to the choir and administrators', async () => {
    await assertSucceeds(setDoc(doc(as('alice').firestore(), `registrations/${REG_ID}`), regData('alice')));
    const bank = { ownerUid: 'alice', accountHolder: 'Welkom Voices', bankName: 'FNB', accountNumber: '62000000000', branchCode: '250655', accountType: 'Cheque', updatedAt: serverTimestamp() };
    await assertSucceeds(setDoc(doc(as('alice').firestore(), `payouts/${REG_ID}`), bank));
    await assertFails(setDoc(doc(as('bob').firestore(), `payouts/${REG_ID}`), { ...bank, ownerUid: 'bob' }));
    await assertFails(setDoc(doc(as('alice').firestore(), `payouts/${REG_ID}`), { ...bank, accountNumber: '12ab' }));
    await assertSucceeds(getDoc(doc(as('alice').firestore(), `payouts/${REG_ID}`)));
    await assertSucceeds(getDoc(doc(as('admin').firestore(), `payouts/${REG_ID}`)));
    await assertFails(getDoc(doc(as('registrar').firestore(), `payouts/${REG_ID}`)));
    await assertFails(getDoc(doc(as('bob').firestore(), `payouts/${REG_ID}`)));
  });
});

describe('gallery', () => {
  it('editors file photos under a season; the public cannot add photos', async () => {
    const photo = { url: 'https://firebasestorage.googleapis.com/v0/b/x/o/p.jpg', caption: '', album: 'Gauteng', season: 2026, order: 0 };
    await assertSucceeds(addDoc(collection(as('editor').firestore(), 'gallery'), photo));
    await assertFails(addDoc(collection(as('editor').firestore(), 'gallery'), { ...photo, season: '2026' }));
    await assertFails(addDoc(collection(as('alice').firestore(), 'gallery'), photo));
    // Photos on TMF's own Cloudinary cloud are accepted; other clouds and sites are not.
    await assertSucceeds(addDoc(collection(as('editor').firestore(), 'gallery'), { ...photo, url: 'https://res.cloudinary.com/dpvkfc93p/image/upload/f_auto,q_auto/v1/tmf-nce/gallery/a.jpg' }));
    await assertFails(addDoc(collection(as('editor').firestore(), 'gallery'), { ...photo, url: 'https://res.cloudinary.com/someone-else/image/upload/a.jpg' }));
    await assertFails(addDoc(collection(as('editor').firestore(), 'gallery'), { ...photo, url: 'https://example.com/a.jpg' }));
  });
});

describe('messages', () => {
  it('anyone can send a valid message; only registration staff can read them', async () => {
    const msg = { name: 'Visitor', email: 'v@x.com', phone: '', subject: 'Media', message: 'Hello there, a question.', handled: false, createdAt: serverTimestamp() };
    await assertSucceeds(addDoc(collection(as(null).firestore(), 'messages'), msg));
    await assertFails(addDoc(collection(as(null).firestore(), 'messages'), { ...msg, handled: true }));
    await assertFails(getDocs(collection(as('alice').firestore(), 'messages')));
    await assertSucceeds(getDocs(collection(as('registrar').firestore(), 'messages')));
  });
  it('only an admin can delete a message', async () => {
    let id = '';
    await env.withSecurityRulesDisabled(async ctx => { id = (await addDoc(collection(ctx.firestore(), 'messages'), { name: 'V', handled: false })).id; });
    await assertFails(deleteDoc(doc(as('registrar').firestore(), `messages/${id}`)));
    await assertSucceeds(deleteDoc(doc(as('admin').firestore(), `messages/${id}`)));
  });
});

describe('events and results', () => {
  const ev = (extra = {}) => ({ title: 'Gauteng Regional Eliminations', date: '2026-11-07', time: '09:00', venue: 'ZK Matthews Hall', region: 'Gauteng', details: '', ticketUrl: 'https://www.webtickets.co.za', image: '', published: false, ...extra });
  const tbl = (extra = {}) => ({ season: 2026, category: 'Advanced', stage: 'league', label: '', qualify: 10, rows: [{ choir: 'Kopano Chorus', region: 'Gauteng', african: 88.5, western: 90 }], published: false, ...extra });
  it('editors manage events; the public sees only published ones', async () => {
    await assertSucceeds(setDoc(doc(as('editor').firestore(), 'events/e1'), ev()));
    await assertFails(getDoc(doc(as(null).firestore(), 'events/e1')));
    await assertSucceeds(updateDoc(doc(as('editor').firestore(), 'events/e1'), { published: true }));
    await assertSucceeds(getDoc(doc(as(null).firestore(), 'events/e1')));
    await assertFails(setDoc(doc(as('editor').firestore(), 'events/e2'), ev({ ticketUrl: 'javascript:alert(1)' })));
    // Pictures that ship with the website can be linked; other addresses cannot.
    await assertSucceeds(setDoc(doc(as('editor').firestore(), 'events/e5'), ev({ image: 'photos/poster-gauteng-2026.webp' })));
    await assertFails(setDoc(doc(as('editor').firestore(), 'events/e6'), ev({ image: 'https://evil.example.com/x.webp' })));
    await assertFails(setDoc(doc(as('editor').firestore(), 'events/e7'), ev({ image: 'photos/../../x.webp' })));
    await assertFails(setDoc(doc(as('alice').firestore(), 'events/e3'), ev()));
    await assertFails(setDoc(doc(as('registrar').firestore(), 'events/e4'), ev()));
  });
  it('editors and registration staff manage results; hidden tables stay private', async () => {
    await assertSucceeds(setDoc(doc(as('registrar').firestore(), 'results/r1'), tbl()));
    await assertSucceeds(setDoc(doc(as('editor').firestore(), 'results/r2'), tbl({ stage: 'finals', qualify: 0 })));
    // Decimals shown (as on the official sheet): 0 to 3 only.
    await assertSucceeds(setDoc(doc(as('editor').firestore(), 'results/r3'), tbl({ stage: 'finals', qualify: 0, decimals: 2 })));
    await assertFails(setDoc(doc(as('editor').firestore(), 'results/r4'), tbl({ stage: 'finals', qualify: 0, decimals: 9 })));
    await assertFails(getDoc(doc(as(null).firestore(), 'results/r1')));
    await assertFails(getDoc(doc(as('alice').firestore(), 'results/r1')));
    await assertSucceeds(updateDoc(doc(as('registrar').firestore(), 'results/r1'), { published: true }));
    await assertSucceeds(getDoc(doc(as(null).firestore(), 'results/r1')));
    await assertFails(setDoc(doc(as('alice').firestore(), 'results/r3'), tbl()));
    await assertFails(setDoc(doc(as('editor').firestore(), 'results/r4'), tbl({ stage: 'other' })));
    await assertFails(setDoc(doc(as('editor').firestore(), 'results/r5'), tbl({ rows: [] })));
  });
});

describe('finals dates', () => {
  it('the first day of the finals cannot be after the last day', async () => {
    const r = doc(as('editor').firestore(), 'content/registration');
    await assertSucceeds(setDoc(r, { season: '2026', finalsStartDate: '2026-12-11', finalsDate: '2026-12-12', updatedBy: 'editor' }));
    await assertSucceeds(setDoc(r, { season: '2026', finalsStartDate: '', finalsDate: '2026-12-12', updatedBy: 'editor' }));
    await assertFails(setDoc(r, { season: '2026', finalsStartDate: '2026-12-12', finalsDate: '2026-12-01', updatedBy: 'editor' }));
    await assertFails(setDoc(r, { season: '2026', finalsStartDate: '2026-12-12', finalsDate: '', updatedBy: 'editor' }));
  });
});

describe('opening and closing registrations', () => {
  it('registration staff can open or close registrations but change nothing else', async () => {
    const r = doc(as('registrar').firestore(), 'content/registration');
    await assertSucceeds(setDoc(r, { open: false, updatedAt: serverTimestamp(), updatedBy: 'registrar' }, { merge: true }));
    await assertFails(setDoc(r, { open: true, fee: 'R5', updatedAt: serverTimestamp(), updatedBy: 'registrar' }, { merge: true }));
    await assertFails(setDoc(doc(as('registrar').firestore(), 'content/home'), { open: true, updatedAt: serverTimestamp(), updatedBy: 'registrar' }, { merge: true }));
    await assertFails(setDoc(doc(as('alice').firestore(), 'content/registration'), { open: true, updatedAt: serverTimestamp(), updatedBy: 'alice' }, { merge: true }));
  });
  it('no new registrations after the automatic closing time', async () => {
    await env.withSecurityRulesDisabled(ctx => setDoc(doc(ctx.firestore(), 'content/registration'), { open: true, season: '2026', closesAtMs: Date.now() - 60000 }));
    await assertFails(setDoc(doc(as('alice').firestore(), `registrations/${REG_ID}`), regData('alice')));
    await env.withSecurityRulesDisabled(ctx => setDoc(doc(ctx.firestore(), 'content/registration'), { open: true, season: '2026', closesAtMs: Date.now() + 3600000 }));
    await assertSucceeds(setDoc(doc(as('alice').firestore(), `registrations/${REG_ID}`), regData('alice')));
  });
});

describe('notices to many choirs', () => {
  const n = (by: string, text = 'Final date for proof of payment: 15 August 2026.') => ({ text, at: '2026-11-30T09:40:00.000Z', by });
  it('registration staff can add a notice; choirs and editors cannot', async () => {
    await assertSucceeds(setDoc(doc(as('alice').firestore(), `registrations/${REG_ID}`), regData('alice')));
    const r = doc(as('registrar').firestore(), `registrations/${REG_ID}`);
    await assertSucceeds(updateDoc(r, { notices: [n('registrar')], updatedAt: serverTimestamp(), reviewedBy: 'registrar' }));
    await assertSucceeds(updateDoc(r, { notices: [n('registrar'), n('registrar', 'Thank you.')], updatedAt: serverTimestamp(), reviewedBy: 'registrar' }));
    // Rewriting or dropping an earlier notice is refused.
    await assertFails(updateDoc(r, { notices: [n('registrar', 'Changed'), n('registrar', 'Thank you.'), n('registrar', 'Third')], updatedAt: serverTimestamp(), reviewedBy: 'registrar' }));
    await assertFails(updateDoc(r, { notices: [], updatedAt: serverTimestamp(), reviewedBy: 'registrar' }));
    // Signed as someone else, or with the status changed in the same write, is refused.
    await assertFails(updateDoc(r, { notices: [n('registrar'), n('registrar', 'Thank you.'), n('admin')], updatedAt: serverTimestamp(), reviewedBy: 'registrar' }));
    await assertFails(updateDoc(r, { notices: [n('registrar'), n('registrar', 'Thank you.'), n('registrar', 'x')], status: 'verified', updatedAt: serverTimestamp(), reviewedBy: 'registrar' }));
    await assertFails(updateDoc(doc(as('alice').firestore(), `registrations/${REG_ID}`), { notices: [n('alice')], updatedAt: serverTimestamp() }));
    await assertFails(updateDoc(doc(as('editor').firestore(), `registrations/${REG_ID}`), { notices: [n('editor')], updatedAt: serverTimestamp(), reviewedBy: 'editor' }));
  });
});

describe('one registration, several accounts', () => {
  const choir = () => env.authenticatedContext('choiracc', { email: 'Thabo@Example.com', email_verified: true });
  const unverified = () => env.authenticatedContext('pending', { email: 'thabo@example.com', email_verified: false });
  it('an account whose confirmed email is on the registration can see and manage it', async () => {
    await assertSucceeds(setDoc(doc(as('alice').firestore(), `registrations/${REG_ID}`), regData('alice')));
    const db = choir().firestore();
    await assertSucceeds(getDocs(query(collection(db, 'registrations'), where('conductorEmail', '==', 'thabo@example.com'))));
    await assertSucceeds(getDocs(query(collection(db, 'registrations'), where('contactEmail', '==', 'thabo@example.com'))));
    await assertSucceeds(getDoc(doc(db, `registrations/${REG_ID}`)));
    const pdf = new Uint8Array([37, 80, 68, 70, 45]);
    await assertSucceeds(uploadBytes(ref(choir().storage(), `pop/choiracc/${REG_ID}/p.pdf`), pdf, { contentType: 'application/pdf' }));
    const pop = { path: `pop/choiracc/${REG_ID}/p.pdf`, name: 'p.pdf', type: 'application/pdf', size: 5, uploadedAt: serverTimestamp() };
    await assertSucceeds(updateDoc(doc(db, `registrations/${REG_ID}`), { pop, status: 'pop_submitted', updatedAt: serverTimestamp() }));
    // The account that created it can still open the proof the other account uploaded.
    await assertSucceeds(getBytes(ref(as('alice').storage(), `pop/choiracc/${REG_ID}/p.pdf`)));
    await assertFails(updateDoc(doc(db, `registrations/${REG_ID}`), { status: 'verified', updatedAt: serverTimestamp() }));
    await assertSucceeds(setDoc(doc(db, `payouts/${REG_ID}`), { ownerUid: 'choiracc', accountHolder: 'Choir', bankName: 'FNB', accountNumber: '1234567890', branchCode: '250655', accountType: '', updatedAt: serverTimestamp() }));
    await assertSucceeds(getDoc(doc(as('alice').firestore(), `payouts/${REG_ID}`)));
  });
  it('an unconfirmed email or a different email gets nothing', async () => {
    await assertSucceeds(setDoc(doc(as('alice').firestore(), `registrations/${REG_ID}`), regData('alice')));
    await assertFails(getDoc(doc(unverified().firestore(), `registrations/${REG_ID}`)));
    await assertFails(getDocs(query(collection(unverified().firestore(), 'registrations'), where('conductorEmail', '==', 'thabo@example.com'))));
    const other = env.authenticatedContext('bob', { email: 'bob@x.com', email_verified: true }).firestore();
    await assertFails(getDoc(doc(other, `registrations/${REG_ID}`)));
    await assertFails(getDocs(query(collection(other, 'registrations'), where('conductorEmail', '==', 'thabo@example.com'))));
    await assertFails(getDoc(doc(other, `payouts/${REG_ID}`)));
  });
});

describe('file storage', () => {
  const pdf = new Uint8Array([37, 80, 68, 70, 45]);
  it('only editors can upload music sheets, and only PDFs', async () => {
    await assertFails(uploadBytes(ref(as('alice').storage(), 'sheets/a.pdf'), pdf, { contentType: 'application/pdf' }));
    await assertFails(uploadBytes(ref(as('editor').storage(), 'sheets/a.html'), pdf, { contentType: 'text/html' }));
    await assertSucceeds(uploadBytes(ref(as('editor').storage(), 'sheets/a.pdf'), pdf, { contentType: 'application/pdf' }));
  });
  it('proof of payment is private to its choir and registration staff', async () => {
    await assertSucceeds(setDoc(doc(as('alice').firestore(), `registrations/${REG_ID}`), regData('alice')));
    const path = `pop/alice/${REG_ID}/p.pdf`;
    await assertFails(uploadBytes(ref(as('bob').storage(), `pop/bob/${REG_ID}/p.pdf`), pdf, { contentType: 'application/pdf' }));
    await assertSucceeds(uploadBytes(ref(as('alice').storage(), path), pdf, { contentType: 'application/pdf' }));
    await assertFails(getBytes(ref(as('bob').storage(), path)));
    await assertFails(getBytes(ref(as(null).storage(), path)));
    await assertSucceeds(getBytes(ref(as('registrar').storage(), path)));
  });
});
