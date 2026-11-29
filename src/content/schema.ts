/**
 * Every editable page: its fields (how the admin editor draws them) and the text the
 * site shows until something is saved in the admin area. Saved content lives in
 * Firestore at content/{pageId} and is merged over these defaults field by field.
 *
 * Long text: a blank line starts a new paragraph; lines starting "- " become a list.
 */

export type FieldType = 'text' | 'textarea' | 'image' | 'images' | 'boolean' | 'list';

export interface Field {
  key: string;
  label: string;
  type: FieldType;
  help?: string;
  max?: number;
  /** For 'list': the fields of one item, and what one item is called ("Rule"). */
  item?: Field[];
  itemName?: string;
}

export interface PageSchema {
  id: PageId;
  title: string;
  fields: Field[];
}

export type PageId = 'site' | 'home' | 'about' | 'rules' | 'registration' | 'contact' | 'legal';

export const SCHEMAS: PageSchema[] = [
  {
    id: 'site', title: 'Whole site',
    fields: [
      { key: 'tagline', label: 'Tagline (footer)', type: 'text', max: 120 },
      { key: 'announcement', label: 'Announcement bar (leave empty to hide)', type: 'text', max: 140 },
      { key: 'email', label: 'Email address', type: 'text', max: 120 },
      { key: 'phone', label: 'Phone number', type: 'text', max: 40 },
      { key: 'address', label: 'Address', type: 'textarea', max: 300 },
      { key: 'facebook', label: 'Facebook link', type: 'text', max: 300 },
      { key: 'instagram', label: 'Instagram link', type: 'text', max: 300 },
      { key: 'youtube', label: 'YouTube link', type: 'text', max: 300 },
      { key: 'tiktok', label: 'TikTok link', type: 'text', max: 300 },
    ],
  },
  {
    id: 'home', title: 'Home page',
    fields: [
      { key: 'heroTitle', label: 'Main heading', type: 'text', max: 80, help: 'The last word is shown in red.' },
      { key: 'heroText', label: 'Line under the heading', type: 'text', max: 200 },
      { key: 'heroImages', label: 'Slideshow photos', type: 'images', help: 'Wide photos of choirs on stage work best. The first one loads first.' },
      { key: 'introTitle', label: 'Welcome heading', type: 'text', max: 100 },
      { key: 'introText', label: 'Welcome text', type: 'textarea', max: 2000 },
      { key: 'introImage', label: 'Welcome photo', type: 'image' },
      {
        key: 'stats', label: 'Numbers', type: 'list', itemName: 'Number',
        item: [{ key: 'value', label: 'Number', type: 'text', max: 12 }, { key: 'label', label: 'What it counts', type: 'text', max: 60 }],
      },
      { key: 'highlightsTitle', label: 'Highlights heading', type: 'text', max: 100 },
      {
        key: 'highlights', label: 'Highlights', type: 'list', itemName: 'Highlight',
        item: [{ key: 'title', label: 'Title', type: 'text', max: 60 }, { key: 'text', label: 'Text', type: 'textarea', max: 300 }],
      },
      { key: 'journeyTitle', label: 'Milestones heading', type: 'text', max: 120 },
      { key: 'journeyText', label: 'Line under the milestones heading', type: 'text', max: 240 },
      {
        key: 'journey', label: 'Milestones', type: 'list', itemName: 'Milestone',
        item: [{ key: 'title', label: 'Title', type: 'text', max: 80 }, { key: 'text', label: 'Text', type: 'textarea', max: 300 }],
      },
      { key: 'galleryTitle', label: 'Gallery heading', type: 'text', max: 100 },
      { key: 'galleryText', label: 'Line under the gallery heading', type: 'text', max: 200 },
      { key: 'newsTitle', label: 'News heading', type: 'text', max: 100 },
      { key: 'ctaTitle', label: 'Registration banner heading', type: 'text', max: 100 },
      { key: 'ctaText', label: 'Registration banner text', type: 'text', max: 240 },
      { key: 'ctaImage', label: 'Registration banner photo', type: 'image' },
    ],
  },
  {
    id: 'about', title: 'About page',
    fields: [
      { key: 'heroImage', label: 'Header photo', type: 'image' },
      { key: 'title', label: 'Heading', type: 'text', max: 100 },
      { key: 'body', label: 'About text', type: 'textarea', max: 5000 },
      { key: 'image', label: 'Photo beside the text', type: 'image' },
      {
        key: 'pillars', label: 'What we stand for', type: 'list', itemName: 'Value',
        item: [{ key: 'title', label: 'Title', type: 'text', max: 60 }, { key: 'text', label: 'Text', type: 'textarea', max: 400 }],
      },
      { key: 'foundationTitle', label: 'Foundation heading', type: 'text', max: 100 },
      { key: 'foundationText', label: 'About the Tiro Mpane Foundation', type: 'textarea', max: 3000 },
    ],
  },
  {
    id: 'rules', title: 'Rules page',
    fields: [
      { key: 'heroImage', label: 'Header photo', type: 'image' },
      { key: 'intro', label: 'Introduction', type: 'textarea', max: 1500 },
      { key: 'rulesPdf', label: 'Official rules document (PDF link)', type: 'text', max: 600, help: 'Upload the PDF under Music sheets (category: All categories), press its copy-link button, and paste the link here. Leave empty to hide the download button.' },
      {
        key: 'sections', label: 'Rule sections', type: 'list', itemName: 'Rule',
        item: [{ key: 'title', label: 'Heading', type: 'text', max: 100 }, { key: 'text', label: 'Text', type: 'textarea', max: 4000 }],
      },
    ],
  },
  {
    id: 'registration', title: 'Registration',
    fields: [
      { key: 'open', label: 'Registrations are open', type: 'boolean' },
      { key: 'season', label: 'Season (year)', type: 'text', max: 4, help: 'Registrations are filed under this year.' },
      { key: 'closes', label: 'Closing date (shown to choirs)', type: 'text', max: 60 },
      { key: 'fee', label: 'Registration fee (shown to choirs)', type: 'text', max: 40 },
      { key: 'intro', label: 'Text above the form', type: 'textarea', max: 1500 },
      { key: 'bankName', label: 'Bank', type: 'text', max: 60 },
      { key: 'accountName', label: 'Account name', type: 'text', max: 100 },
      { key: 'accountNumber', label: 'Account number', type: 'text', max: 30 },
      { key: 'branchCode', label: 'Branch code', type: 'text', max: 20 },
      { key: 'accountType', label: 'Account type', type: 'text', max: 40 },
      { key: 'referenceNote', label: 'Payment reference instruction', type: 'text', max: 200 },
      { key: 'closedText', label: 'Text when registrations are closed', type: 'textarea', max: 600 },
    ],
  },
  {
    id: 'contact', title: 'Contact page',
    fields: [
      { key: 'heroImage', label: 'Header photo', type: 'image' },
      { key: 'intro', label: 'Text above the form', type: 'textarea', max: 800 },
    ],
  },
  {
    id: 'legal', title: 'Legal pages',
    fields: [
      { key: 'updated', label: 'Last updated (date shown on the legal page)', type: 'text', max: 40 },
      { key: 'informationOfficer', label: 'Information officer (name and email)', type: 'text', max: 160 },
    ],
  },
];

type Item = Record<string, string>;
export type PageContent = Record<string, string | boolean | string[] | Item[]>;

// Photos are stored as "photos/name.webp" (shipped with the site) or as upload links.
const ph = (name: string) => `photos/${name}.webp`;

export const DEFAULTS: Record<PageId, PageContent> = {
  site: {
    tagline: 'Africa\'s Ultimate Choral Singing Excellence Platform.',
    announcement: '',
    email: 'info@tmfnce.co.za',
    phone: '',
    address: '',
    facebook: 'https://www.facebook.com/p/Tiro-Mpane-Foundation-National-Choral-Eisteddfod-61556404707173/',
    instagram: '',
    youtube: '',
    tiktok: 'https://www.tiktok.com/@tmfnce',
  },
  home: {
    heroTitle: 'Thousands of voices. One stage.',
    heroText: 'A celebration of harmony, heritage and excellence, from the regional eliminations to the National Finals.',
    heroImages: [ph('stage-black'), ph('stage-eswatini'), ph('choir-red'), ph('choir-coral')],
    introTitle: 'Welcome to the Tiro Mpane Foundation National Choral Eisteddfod (TMFNCE)',
    introText:
      'A celebration of voices, culture and musical excellence that unites choirs from South Africa and beyond on one grand stage.\n\nMore than a competition, the Eisteddfod is a showcase of harmony, where every performance carries the pride of tradition, the energy of our communities and the promise of artistic brilliance.',
    introImage: ph('conductor'),
    stats: [
      { value: '120+', label: 'Choirs in the first season' },
      { value: '5', label: 'Nations taking part' },
      { value: '2024', label: 'Year founded' },
    ],
    highlightsTitle: 'Why You Can\'t Miss This',
    highlights: [
      { title: 'Choirs from five nations', text: 'South Africa, Zimbabwe, Lesotho, Botswana and Eswatini on one platform.' },
      { title: 'Performances on a grand scale', text: 'Regional eliminations in major halls lead to the National Finals.' },
      { title: 'Masterclasses and mentorship', text: 'Conductors and choristers learn from leading voices in choral music.' },
      { title: 'Cultural exchange', text: 'The rich and diverse traditions of African choral music, celebrated together.' },
      { title: 'A national title', text: 'Choirs compete in their category for the national championship.' },
    ],
    journeyTitle: 'The Journey So Far: Building Africa\'s Biggest Choral Stage',
    journeyText: 'Milestones of Excellence',
    journey: [
      { title: 'A Prestigious National Finale', text: 'World-class performances and audiences brought together by choral music.' },
      { title: 'A Growing Continental Footprint', text: 'Choirs from across Southern Africa meeting in musical excellence, cultural exchange and unity.' },
      { title: 'Champions of Choral Excellence', text: 'Choirs, conductors and singers raising the standard for the next generation.' },
      { title: 'Diverse and Dynamic Repertoire', text: 'From African indigenous music to Western classical masterpieces.' },
      { title: 'A Platform for Growth and Opportunity', text: 'Pathways for choirs, conductors and composers to grow and be seen.' },
    ],
    galleryTitle: 'Gallery Highlights',
    galleryText: 'Relive the Magic, The Music, and the Moments',
    newsTitle: 'Stay Connected: Don\'t Miss a Note',
    ctaTitle: 'Where Voices Rise. Nations Unite. Legends Are Made.',
    ctaText: 'The stage is set. Register your choir, pay the registration fee and upload your proof of payment, all in one place.',
    ctaImage: ph('stage-eswatini'),
  },
  about: {
    heroImage: ph('choir-coral'),
    title: 'Empowering Voices. Celebrating Heritage. Shaping the Future of Choral Music.',
    body:
      'The Tiro Mpane Foundation National Choral Eisteddfod (TMF-NCE) is the choral music initiative of the Tiro Mpane Foundation, founded in 2024. Rooted in unity, artistic excellence and cultural celebration, it gives choirs from across the African continent a prestigious platform to showcase their talent, grow professionally and help preserve and develop African choral traditions.\n\nIn its first year the Eisteddfod welcomed more than 120 choirs from South Africa, Eswatini, Botswana, Lesotho and Zimbabwe. Choirs at every level, from community ensembles to university and professional groups, compete, collaborate and connect through music.',
    image: ph('conductor'),
    pillars: [
      { title: 'Unity', text: 'Choirs from different provinces, countries and traditions share one stage.' },
      { title: 'Excellence', text: 'Clear rules, qualified assessors and a fair road from the regions to the finals.' },
      { title: 'Heritage', text: 'African indigenous music is performed and celebrated alongside the Western canon.' },
      { title: 'Development', text: 'Workshops, masterclasses and mentorship grow the next generation of choral leaders.' },
    ],
    foundationTitle: 'The Tiro Mpane Foundation',
    foundationText: 'The Eisteddfod was founded by the Tiro Mpane Foundation. It brings together choirs, vocal ensembles and music lovers from South Africa and neighbouring countries: more than a competition, a movement that unites nations through song.',
  },
  rules: {
    heroImage: ph('choir-rehearsal'),
    intro: 'The main rules for the current season. The official rules document is the final word: please read it in full before you register.',
    rulesPdf: '',
    sections: [
      { title: 'Who may enter', text: 'Only adult choirs may take part. Every chorister must be at least 18 years old for all TMF-NCE events of that year.' },
      { title: 'Categories', text: '- Advanced: 30 to 50 choristers\n- Premier: up to 65 choristers, in a league format\n- Tertiary: up to 60 choristers\n- Interdenominational\n- Great Champions: by qualification only' },
      { title: 'Registration and fees', text: 'Register online, pay the non-refundable registration fee of R1,000 by bank deposit into the TMF-NCE account at First National Bank, and upload your proof of payment. The choir carries the risk if the payment has not reached the National Organising Committee (NOC) by the closing date.' },
      { title: 'Prescribed music', text: 'Each choir performs two pieces, one African and one Western, at the eliminations and the National Finals.\n\n- Advanced: African unaccompanied music by an African composer, and a Western piece, both chosen from the TMF-NCE list. Each Western piece may be chosen by at most two choirs in a province or region.\n- Premier: African accompanied music by an African composer, and a Western piece, both chosen from the TMF-NCE list. At most two Premier choirs in a province or region may perform the same piece.' },
      { title: 'Qualifying for the National Finals', text: 'Choirs compete in clusters in a league. The top 10 Advanced and Premier choirs and the top 5 Tertiary choirs qualify for the National Finals.' },
      { title: 'Key dates', text: '- Registration closes: 31 July 2026 at midnight\n- Withdrawal from the eliminations: in writing, at least 7 days before the event\n- Chorister list for the National Finals: 14 days before the finals' },
      { title: 'Protests', text: 'A protest about a choir is lodged on the day, before that choir performs, or in writing within 48 hours otherwise. A non-refundable protest deposit of R3,000 applies.' },
      { title: 'Communication', text: 'All communication to the NOC or the TMF-NCE is addressed to info@tmfnce.co.za.' },
    ],
  },
  registration: {
    open: true,
    season: '2026',
    closes: '31 July 2026 at midnight',
    fee: 'R1,000',
    intro: 'Create an account, fill in your choir details, choose your pieces and pay the registration fee. Your registration is complete once our team has verified your proof of payment. You can follow its status on your account page.',
    bankName: 'First National Bank',
    accountName: 'TMF-NCE',
    accountNumber: '',
    branchCode: '',
    accountType: '',
    referenceNote: 'Use your choir name as the payment reference, as the rules require, and add your registration number if there is space.',
    closedText: 'Registrations for this season are closed. Follow our news page for the next season.',
  },
  contact: {
    heroImage: ph('choir-navy'),
    intro: 'Questions about registration, the rules or sponsorship? Send us a message and the team will get back to you.',
  },
  legal: {
    updated: '29 November 2026',
    informationOfficer: '',
  },
};
