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
      {
        key: 'highlights', label: 'Why take part', type: 'list', itemName: 'Reason',
        item: [{ key: 'title', label: 'Title', type: 'text', max: 60 }, { key: 'text', label: 'Text', type: 'textarea', max: 300 }],
      },
      { key: 'journeyTitle', label: 'Journey heading', type: 'text', max: 100 },
      {
        key: 'journey', label: 'The road to the finals (steps)', type: 'list', itemName: 'Step',
        item: [{ key: 'title', label: 'Step', type: 'text', max: 60 }, { key: 'text', label: 'Text', type: 'textarea', max: 300 }],
      },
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
      { key: 'hours', label: 'Office hours', type: 'text', max: 120 },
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

export const DEFAULTS: Record<PageId, PageContent> = {
  site: {
    tagline: 'Uniting voices. Celebrating African choral excellence.',
    announcement: '',
    email: '',
    phone: '+27 79 258 9532',
    address: '46 Mabopane Unit, Industrial\nPretoria, South Africa',
    facebook: 'https://www.facebook.com/p/Tiro-Mpane-Foundation-National-Choral-Eisteddfod-61556404707173/',
    instagram: '',
    youtube: '',
    tiktok: '',
  },
  home: {
    heroTitle: 'Thousands of voices, one stage',
    heroText: 'A celebration of harmony, heritage and excellence, from the regional eliminations to the National Finals.',
    heroImages: [],
    introTitle: 'Welcome to the TMF-NCE',
    introText:
      'The Tiro Mpane Foundation National Choral Eisteddfod brings choirs from South Africa and its neighbours together on one stage. It is more than a competition: every performance carries the pride of a tradition, the energy of a community and the promise of new talent.\n\nFrom community ensembles to university and professional choirs, every choir has a place here.',
    introImage: '',
    stats: [
      { value: '120+', label: 'Choirs in the first season' },
      { value: '5', label: 'Countries taking part' },
      { value: '2024', label: 'Year founded' },
    ],
    highlights: [
      { title: 'Choirs from five nations', text: 'South Africa, Botswana, Eswatini, Lesotho and Zimbabwe share one platform.' },
      { title: 'Performances on a grand scale', text: 'Regional eliminations in major halls lead to a National Finals arena stage.' },
      { title: 'Masterclasses and mentorship', text: 'Conductors and choristers learn from leading voices in choral music.' },
      { title: 'Cultural exchange', text: 'African indigenous and Western classical repertoire, side by side.' },
      { title: 'A national title', text: 'Choirs compete in their category for the national championship.' },
    ],
    journeyTitle: 'The road to the National Finals',
    journey: [
      { title: 'Register', text: 'Register your choir online, pay the registration fee and upload your proof of payment.' },
      { title: 'Prepare', text: 'Download the prescribed African and Western pieces for your category.' },
      { title: 'Regional eliminations', text: 'Choirs compete in their region or cluster. The top choirs in each category qualify.' },
      { title: 'National Finals', text: 'The qualifying choirs meet on the national stage for the title.' },
    ],
    ctaTitle: 'Registrations are open',
    ctaText: 'Register your choir, pay the fee and upload your proof of payment, all in one place.',
    ctaImage: '',
  },
  about: {
    heroImage: '',
    title: 'Shaping the future of choral music',
    body:
      'The Tiro Mpane Foundation National Choral Eisteddfod (TMF-NCE) is the choral music initiative of the Tiro Mpane Foundation, founded in 2024. It gives choirs from across the continent a respected platform to perform, to grow and to help preserve and develop African choral traditions.\n\nIn its first year the Eisteddfod welcomed more than 120 choirs from South Africa, Eswatini, Botswana, Lesotho and Zimbabwe. Community ensembles, university choirs and professional groups all compete, learn from each other and connect through music.\n\nBeyond the competition, the TMF-NCE celebrates cultural identity, supports young musicians and promotes African composers and conductors on continental and global stages.',
    image: '',
    pillars: [
      { title: 'Unity', text: 'Choirs from different provinces, countries and traditions share one stage.' },
      { title: 'Excellence', text: 'Clear rules, qualified adjudicators and a fair road from the regions to the finals.' },
      { title: 'Heritage', text: 'African indigenous music is performed and celebrated alongside the Western canon.' },
      { title: 'Development', text: 'Workshops, masterclasses and mentorship grow the next generation of choral leaders.' },
    ],
    foundationTitle: 'The Tiro Mpane Foundation',
    foundationText: 'The Tiro Mpane Foundation founded the Eisteddfod to bring back the culture of choral music in Southern Africa and to give choirs a platform worthy of their talent.',
  },
  rules: {
    heroImage: '',
    intro: 'A summary of the main rules for the current season. The official rules document is the final word: please read it in full before you register.',
    rulesPdf: '',
    sections: [
      { title: 'Categories', text: '- Tertiary: up to 60 choristers\n- Advanced: up to 50 choristers\n- Premier: up to 65 choristers\n- Interdenominational\n- Great Champs: by qualification only' },
      { title: 'Registration and fees', text: 'Register online, then pay the non-refundable registration fee of R1,000 by bank deposit or EFT, using your choir name as the reference. Upload your proof of payment on your registration page. The choir carries the risk if the payment has not reached the organisers by the closing date.' },
      { title: 'Prescribed pieces', text: 'Every choir performs two prescribed pieces, one African and one Western, at both the eliminations and the National Finals. The music for each category can be downloaded from the Song List page.' },
      { title: 'Qualifying for the National Finals', text: 'Choirs compete in clusters. The top 10 Advanced and Premier choirs and the top 5 Tertiary choirs qualify for the National Finals.' },
      { title: 'Key dates', text: '- Registration closes: 31 July 2026 at midnight\n- Withdrawal from the eliminations: in writing, at least 7 days before the event\n- Chorister list for the National Finals: 14 days before the finals' },
      { title: 'Protests', text: 'A protest is lodged on the day if it concerns a choir before it performs, or in writing within 48 hours otherwise. A non-refundable protest deposit of R3,000 applies.' },
    ],
  },
  registration: {
    open: true,
    season: '2026',
    closes: '31 July 2026 at midnight',
    fee: 'R1,000',
    intro: 'Create an account, fill in your choir details and pay the registration fee. Your registration is complete once your proof of payment has been verified by our team. You can follow its status on your account page.',
    bankName: '',
    accountName: '',
    accountNumber: '',
    branchCode: '',
    accountType: '',
    referenceNote: 'Use your choir name as the payment reference, as the rules require, and add your registration number if there is space.',
    closedText: 'Registrations for this season are closed. Follow our news page for the next season.',
  },
  contact: {
    heroImage: '',
    intro: 'Questions about registration, the rules or sponsorship? Send us a message and the team will get back to you.',
    hours: 'Monday to Friday, 08:00 to 16:30',
  },
  legal: {
    updated: '29 November 2026',
    informationOfficer: '',
  },
};
