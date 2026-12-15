import type { Timestamp } from 'firebase/firestore';

/**
 * Roles. The database rules enforce them; the interface only decides what to show.
 * CHOIR: registers choirs and uploads proof of payment for them.
 * REGISTRAR: sees and verifies registrations, reads messages.
 * EDITOR: edits page content, news, gallery, sponsors, categories and music sheets.
 * ADMIN: everything, including staff roles.
 */
export type Role = 'CHOIR' | 'REGISTRAR' | 'EDITOR' | 'ADMIN';
export const ROLE_LABEL: Record<Role, string> = {
  CHOIR: 'Choir account',
  REGISTRAR: 'Registrar',
  EDITOR: 'Editor',
  ADMIN: 'Administrator',
};

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  phone?: string;
  role: Role;
  createdAt?: Timestamp;
}

export const canEdit = (r?: Role) => r === 'EDITOR' || r === 'ADMIN';
export const canRegistrar = (r?: Role) => r === 'REGISTRAR' || r === 'ADMIN';
export const isStaff = (r?: Role) => r === 'REGISTRAR' || r === 'EDITOR' || r === 'ADMIN';

export interface Category {
  id: string;
  name: string;
  description: string;
  minChoristers?: number | null;
  maxChoristers?: number | null;
  order: number;
  open: boolean;
}

export type PieceType = 'African' | 'Western' | 'Other';

export interface Sheet {
  id: string;
  title: string;
  composer?: string;
  arranger?: string;
  type: PieceType;
  categoryId: string;
  year: number;
  url: string;
  path: string;
  size: number;
  published: boolean;
  createdAt?: Timestamp;
}

export interface NewsPost {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  summary: string;
  body: string;
  image?: string;
  published: boolean;
}

export interface EventItem {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  time: string; // e.g. 09:00, or empty
  venue: string;
  region: string;
  details: string;
  ticketUrl: string;
  image?: string;
  published: boolean;
}

/** One line of a results table. Scores are percentages; either may be empty. */
export interface ResultRow {
  choir: string;
  region: string;
  african: number | null;
  western: number | null;
}

export type ResultStage = 'league' | 'regional' | 'finals';

/** A results table: one category, one stage, one season. */
export interface ResultTable {
  id: string;
  season: number;
  category: string;
  stage: ResultStage;
  /** e.g. "Cluster 3" or "Gauteng Regional Eliminations"; optional. */
  label: string;
  /** League tables: how many choirs at the top qualify for the National Finals (0 = none marked). */
  qualify: number;
  /** Decimals shown, as on the official sheet (default 3). */
  decimals?: number;
  /** Built-in rounds only: when and where the round was held (shown when it has no results). */
  date?: string;
  dateText?: string;
  venue?: string;
  rows: ResultRow[];
  published: boolean;
}

export interface Photo {
  id: string;
  url: string;
  path?: string;
  caption: string;
  /** Event, e.g. "Gauteng Regional Eliminations". */
  album: string;
  season: number;
  order: number;
}

export interface Sponsor {
  id: string;
  name: string;
  logo?: string;
  path?: string;
  website?: string;
  order: number;
}

export type RegStatus = 'awaiting_payment' | 'pop_submitted' | 'verified' | 'rejected' | 'withdrawn';
export const STATUS_LABEL: Record<RegStatus, string> = {
  awaiting_payment: 'Awaiting payment',
  pop_submitted: 'Proof of payment received',
  verified: 'Payment verified',
  rejected: 'Needs attention',
  withdrawn: 'Withdrawn',
};

export interface ProofOfPayment {
  path: string;
  name: string;
  type: string;
  size: number;
  uploadedAt: Timestamp;
}

export interface Registration {
  id: string; // also the payment reference, e.g. TMF26-7KQ4X
  ownerUid: string;
  year: number;
  choirName: string;
  categoryId: string;
  categoryName: string;
  country: string;
  /** South African choirs only; empty for other countries. */
  province: string;
  town: string;
  institution?: string;
  choristers: number;
  /** The African and Western pieces the choir chose from the category's list. */
  africanPiece?: string;
  westernPiece?: string;
  conductorName: string;
  conductorPhone: string;
  conductorEmail: string;
  contactName: string;
  contactPhone: string;
  contactEmail: string;
  notes?: string;
  status: RegStatus;
  pop?: ProofOfPayment | null;
  adminNote?: string;
  /** Notices sent by the registrations team, oldest first (sent to many choirs at once). */
  notices?: Notice[];
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface Notice {
  text: string;
  /** When it was sent (ISO date and time). */
  at: string;
  /** Who sent it (user id). */
  by: string;
}

export interface Message {
  id: string;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  createdAt: Timestamp;
  handled: boolean;
}

export const COUNTRIES = ['South Africa', 'Botswana', 'Eswatini', 'Lesotho', 'Zimbabwe'] as const;
export const DEFAULT_COUNTRY = 'South Africa';
/** Only South African choirs choose a province. */
export const PROVINCES = [
  'Eastern Cape', 'Free State', 'Gauteng', 'KwaZulu-Natal', 'Limpopo', 'Mpumalanga',
  'North West', 'Northern Cape', 'Western Cape',
] as const;

/** Paid means the payment has been verified; everything else still open is unpaid. */
export const isPaid = (s: RegStatus) => s === 'verified';
/** Where a choir is from, for lists: the province for South Africa, otherwise the country. */
export const place = (r: { country?: string; province: string }) => (r.country && r.country !== DEFAULT_COUNTRY ? r.country : r.province || DEFAULT_COUNTRY);

const norm = (v?: string) => (v || '').trim().toLowerCase().replace(/\s+/g, ' ');
const digits = (v?: string) => (v || '').replace(/\D/g, '');
/** True when the contact person is the conductor (same name, phone and email). */
export const sameContact = (r: Pick<Registration, 'conductorName' | 'conductorPhone' | 'conductorEmail' | 'contactName' | 'contactPhone' | 'contactEmail'>) =>
  norm(r.conductorName) === norm(r.contactName) && digits(r.conductorPhone) === digits(r.contactPhone) && norm(r.conductorEmail) === norm(r.contactEmail);

