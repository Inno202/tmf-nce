import { collection, limit, orderBy, query, where } from 'firebase/firestore';
import { db } from './firebase';

/**
 * Published news. Deliberately no orderBy: "published == true" plus "order by date" needs a
 * composite index in Firebase, and without it the query fails and the site fell back to the
 * starter news. Posts are sorted (and the home page's 3 picked) in withStarterNews instead.
 */
export const qPublishedNews = () => query(collection(db, 'news'), where('published', '==', true));
export const qAllNews = () => query(collection(db, 'news'), orderBy('date', 'desc'));
export const qPhotos = (n?: number) => n ? query(collection(db, 'gallery'), orderBy('order'), limit(n)) : query(collection(db, 'gallery'), orderBy('order'));
export const qSponsors = () => query(collection(db, 'sponsors'), orderBy('order'));
export const qCategories = () => query(collection(db, 'categories'), orderBy('order'));
export const qPublishedEvents = () => query(collection(db, 'events'), where('published', '==', true));
export const qAllEvents = () => query(collection(db, 'events'), orderBy('date', 'desc'));
export const qPublishedResults = () => query(collection(db, 'results'), where('published', '==', true));
export const qAllResults = () => query(collection(db, 'results'));
export const qPublishedSheets = () => query(collection(db, 'sheets'), where('published', '==', true));
export const qAllSheets = () => query(collection(db, 'sheets'));
export const qMyRegistrations = (uid: string) => query(collection(db, 'registrations'), where('ownerUid', '==', uid));
/** Registrations that name this email as the conductor's or contact's email. */
export const qRegistrationsByEmail = (field: 'conductorEmail' | 'contactEmail', email: string) =>
  query(collection(db, 'registrations'), where(field, '==', email.toLowerCase()));
export const qRegistrations = (year: number) => query(collection(db, 'registrations'), where('year', '==', year));
export const qMessages = () => query(collection(db, 'messages'), orderBy('createdAt', 'desc'), limit(200));
export const qUsersStaff = () => query(collection(db, 'users'), where('role', 'in', ['ADMIN', 'EDITOR', 'REGISTRAR']));
