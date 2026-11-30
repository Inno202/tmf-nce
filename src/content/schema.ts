/**
 * Every editable page: its fields (how the admin editor draws them) and the text the
 * site shows until something is saved in the admin area. Saved content lives in
 * Firestore at content/{pageId} and is merged over these defaults field by field.
 *
 * Long text: a blank line starts a new paragraph; lines starting "- " become a list.
 */

export type FieldType = 'text' | 'textarea' | 'image' | 'images' | 'boolean' | 'list' | 'datetime' | 'date';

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

export type PageId = 'site' | 'home' | 'about' | 'rules' | 'registration' | 'music' | 'contact' | 'legal';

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
      { key: 'heroTitle', label: 'Main heading', type: 'text', max: 80, help: 'Wrap words in **double stars** to show them in bold.' },
      { key: 'heroText', label: 'Line under the main heading', type: 'text', max: 160 },
      { key: 'heroImages', label: 'Slideshow photos', type: 'images', help: 'Wide photos of choirs on stage work best. The first one loads first.' },
      { key: 'introTitle', label: 'Welcome heading', type: 'text', max: 140, help: 'Wrap words in **double stars** to show them in bold.' },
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
      {
        key: 'journey', label: 'Milestones', type: 'list', itemName: 'Milestone',
        item: [{ key: 'title', label: 'Title', type: 'text', max: 80 }, { key: 'text', label: 'Text', type: 'textarea', max: 300 }],
      },
      { key: 'journeyText', label: 'Text under the milestones', type: 'textarea', max: 1500 },
      { key: 'galleryTitle', label: 'Gallery heading', type: 'text', max: 100 },
      { key: 'galleryText', label: 'Gallery text', type: 'textarea', max: 600 },
      { key: 'newsTitle', label: 'News heading', type: 'text', max: 100 },
      { key: 'newsText', label: 'News text', type: 'textarea', max: 600 },
      { key: 'ctaTitle', label: 'Registration banner heading', type: 'text', max: 140, help: 'Wrap words in **double stars** to show them in bold.' },
      { key: 'ctaText', label: 'Registration banner text', type: 'textarea', max: 1000 },
      { key: 'ctaImage', label: 'Registration banner photo', type: 'image' },
    ],
  },
  {
    id: 'about', title: 'About page',
    fields: [
      { key: 'heroImage', label: 'Header photo', type: 'image' },
      { key: 'title', label: 'Heading', type: 'text', max: 140, help: 'Wrap words in **double stars** to show them in bold.' },
      { key: 'body', label: 'About text', type: 'textarea', max: 5000 },
      { key: 'image', label: 'Photo beside the text', type: 'image' },
      { key: 'impactTitle', label: 'Impact heading', type: 'text', max: 100 },
      { key: 'impactText', label: 'Impact text', type: 'textarea', max: 2000 },
      { key: 'pillarsTitle', label: 'What makes TMF-NCE unique: heading', type: 'text', max: 100 },
      {
        key: 'pillars', label: 'What makes TMF-NCE unique', type: 'list', itemName: 'Point',
        item: [{ key: 'text', label: 'Text', type: 'textarea', max: 400 }],
      },
      { key: 'foundationTitle', label: 'Join the movement: heading', type: 'text', max: 300, help: 'Wrap words in **double stars** to show them in bold.' },
      { key: 'foundationText', label: 'Join the movement: text', type: 'textarea', max: 3000 },
    ],
  },
  {
    id: 'rules', title: 'Rules page',
    fields: [
      { key: 'heroImage', label: 'Header photo', type: 'image' },
      { key: 'intro', label: 'Introduction', type: 'textarea', max: 1500 },
      { key: 'definitions', label: 'Definitions (shown before rule 1)', type: 'textarea', max: 6000, help: 'Lines starting "- " become a list.' },
      { key: 'rulesPdf', label: 'Official rules document (PDF link)', type: 'text', max: 600, help: 'Upload the PDF under Music sheets (category: All categories), press its copy-link button, and paste the link here. Leave empty to hide the download button.' },
      {
        key: 'sections', label: 'Rule sections', type: 'list', itemName: 'Rule',
        item: [{ key: 'title', label: 'Heading', type: 'text', max: 140, help: 'Wrap words in **double stars** to show them in bold.' }, { key: 'text', label: 'Text', type: 'textarea', max: 6000 }],
      },
      { key: 'declaration', label: 'Declaration (shown after the last rule)', type: 'textarea', max: 3000 },
    ],
  },
  {
    id: 'registration', title: 'Registration',
    fields: [
      { key: 'open', label: 'Registrations are open', type: 'boolean', help: 'Also under Registered choirs: Close registrations.' },
      { key: 'closesAt', label: 'Close automatically at (South African time)', type: 'datetime', help: 'Registrations close by themselves at this date and time. Leave empty to close them only with the button.' },
      { key: 'season', label: 'Season (year)', type: 'text', max: 4, help: 'Registrations are filed under this year. When a new season starts, change it to the new year.' },
      { key: 'finalsStartDate', label: 'National Finals (first day)', type: 'date', help: 'Leave empty if the finals are on one day. The Results page counts down to this day and shows "Game Day" on every finals day.' },
      { key: 'finalsDate', label: 'National Finals (last day)', type: 'date', help: 'The Results page counts down to it. Seven days later the season closes by itself: its music leaves the website and registration closes.' },
      { key: 'closes', label: 'Closing date (shown to choirs)', type: 'text', max: 60 },
      { key: 'fee', label: 'Registration fee (shown to choirs)', type: 'text', max: 40 },
      { key: 'intro', label: 'Text above the form', type: 'textarea', max: 1500 },
      { key: 'bankName', label: 'Bank', type: 'text', max: 60 },
      { key: 'accountName', label: 'Account name', type: 'text', max: 100 },
      { key: 'accountNumber', label: 'Account number', type: 'text', max: 30 },
      { key: 'branchCode', label: 'Branch code', type: 'text', max: 20 },
      { key: 'accountType', label: 'Account type', type: 'text', max: 40 },
      { key: 'swift', label: 'Swift code (for payments from outside South Africa)', type: 'text', max: 20 },
      { key: 'referenceNote', label: 'Payment reference instruction', type: 'text', max: 200 },
      { key: 'closedText', label: 'Text when registrations are closed', type: 'textarea', max: 600 },
    ],
  },
  {
    id: 'music', title: 'Prescribed music page',
    fields: [
      { key: 'title', label: 'Heading', type: 'text', max: 140 },
      { key: 'text', label: 'Categories and music rules', type: 'textarea', max: 8000, help: 'A blank line starts a new paragraph. A line starting "## " becomes a heading. Shown above the music downloads.' },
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
    heroTitle: 'Thousands of voices. **One stage.**',
    heroText: 'A Celebration of Harmony, Heritage, and Excellence.',
    heroImages: [ph('stage-black'), ph('stage-eswatini'), ph('choir-red'), ph('choir-coral')],
    introTitle: 'Welcome to the **Tiro Mpane Foundation National Choral Eisteddfod** (TMFNCE)',
    introText: "Welcome to the Tiro Mpane Foundation National Choral Eisteddfod — a celebration of voices, culture, and musical excellence that unites choirs from South Africa and beyond on one grand stage. More than just a competition, the Eisteddfod is a powerful showcase of harmony, where every note sung carries the pride of tradition, the energy of our diverse communities, and the promise of artistic brilliance.\n\nFrom electrifying regional eliminations to the highly anticipated finals, this event is where passion meets performance, where stories are told through song, and where the rich choral heritage of our nation shines. Whether you’re a performer, a music lover, or a supporter of the arts, we invite you to be part of this extraordinary journey — because together, we don’t just sing; we make history.",
    introImage: ph('conductor'),
    stats: [
      { value: '120+', label: 'Choirs in the first season' },
      { value: '5', label: 'Nations taking part' },
      { value: '2024', label: 'Year founded' },
    ],
    highlightsTitle: 'Why You Can’t Miss This',
    highlights: [
      { title: "5 Nations, 1 Stage", text: "Witness choirs from South Africa, Zimbabwe, Lesotho, Botswana, and Eswatini." },
      { title: "Thousands of Voices", text: "Experience spine-tingling harmonies and unforgettable performances." },
      { title: "Masterclasses & Mentorship", text: "Learn from the best in the industry." },
      { title: "Cultural Exchange", text: "Celebrate the rich, diverse traditions of African choral music." },
      { title: "National Glory Awaits", text: "One choir will rise — will it be yours?" },
    ],
    journeyTitle: 'The Journey So Far — Building Africa’s Biggest Choral Stage',
    journey: [
      { title: "A Prestigious National Finale", text: "World-class performances, unforgettable moments, and audiences united by the power of choral music." },
      { title: "A Growing Continental Footprint", text: "Bringing together choirs from across Southern Africa in a celebration of musical excellence, cultural exchange, and unity." },
      { title: "Champions of Choral Excellence", text: "Outstanding choirs, conductors, and singers continue to raise the standard and inspire the next generation of performers." },
      { title: "Diverse and Dynamic Repertoire", text: "From African indigenous music to Western classical masterpieces, TMF-NCE showcases the richness, creativity, and diversity of the choral art form." },
      { title: "A Platform for Growth and Opportunity", text: "Creating pathways for talent development, networking, mentorship, and artistic collaboration across borders." },
    ],
    journeyText: "Every edition of TMF-NCE adds a new chapter to a growing legacy of excellence. As Africa’s Ultimate Choral Singing Excellence Platform, we remain committed to discovering talent, celebrating achievement, and creating opportunities for choirs to perform on the continent’s biggest choral stage.\n\nThe journey continues. New voices will rise. New stories will be written. New champions will emerge.",
    galleryTitle: 'Relive the Magic, the Music, and the Moments',
    galleryText: 'Step into the heart of the Tiro Mpane Foundation National Choral Eisteddfod. Explore captivating photos and videos that showcase the powerful performances, vibrant energy, and unforgettable memories from our past events.',
    newsTitle: 'Stay Connected — Don’t Miss a Note',
    newsText: 'Get the latest updates, stories, and exclusive content straight from the stage.',
    ctaTitle: 'Where voices rise. Nations unite. **Legends are made.**',
    ctaText: "Join us for Africa’s most prestigious choral celebration — a powerful showcase of talent, tradition, and unity. The National Choral Eisteddfod brings together the top choirs to compete, inspire, and celebrate the profound beauty of choral music. From electrifying Provincial/Regional eliminations to the grand finale, this is where history is made and voices echo for generations.\n\nBe part of the legacy — experience the sound of nations rising in harmony.",
    ctaImage: ph('stage-eswatini'),
  },
  about: {
    heroImage: ph('choir-coral'),
    title: '**Tiro Mpane Foundation National Choral Eisteddfod**',
    body: "The Tiro Mpane Foundation National Choral Eisteddfod (TMF-NCE) is a premier choral music initiative of the Tiro Mpane Foundation, founded in 2024. Rooted in a vision of unity, artistic excellence, and cultural celebration, TMF-NCE exists to provide choirs from across the African continent with a prestigious platform to showcase their talent, grow professionally, and contribute to the preservation and evolution of African choral traditions.\n\nIn its inaugural year, the Eisteddfod welcomed over 120 choirs from South Africa, Eswatini, Botswana, Lesotho, and Zimbabwe, demonstrating the immense passion and potential within the region’s choral communities. TMF-NCE offers a unique opportunity for choirs at all levels from community ensembles to university and professional groups—to compete, collaborate, and connect through the universal language of music.\n\nAt its core, TMF-NCE is more than just a competition. It is a movement that celebrates cultural identity, nurtures musical talent, and elevates African composers and conductors onto the continental and global stage. Through workshops, mentorship, and world-class performance opportunities, the festival is shaping the next generation of choral leaders and visionaries.",
    image: ph('conductor'),
    impactTitle: 'TMF-NCE Impact',
    impactText: "TMF-NCE is one of Southern Africa’s fastest-growing choral platforms, bringing together choirs, conductors, composers, and music enthusiasts from across the SADC region. Each year, the festival creates opportunities for artistic growth, cultural exchange, and musical excellence, culminating in a spectacular Grand Finale every December.\n\nToday, TMF-NCE continues to inspire audiences, nurture emerging talent, and raise the standard of choral performance across the continent.",
    pillarsTitle: 'What Makes TMF-NCE Unique?',
    pillars: [
      { title: '', text: "Participation from choirs across Southern Africa." },
      { title: '', text: "Diverse competition categories celebrating African and Western Classical traditions." },
      { title: '', text: "Professional development through masterclasses, workshops, and mentorship programmes." },
      { title: '', text: "A platform for discovering and showcasing outstanding choral talent." },
      { title: '', text: "Thousands of audience members engaged through live performances and digital platforms." },
      { title: '', text: "Meaningful cultural exchange that strengthens unity through music." },
    ],
    foundationTitle: 'Whether you’re a choir, sponsor, music lover, or supporter of the arts — there is a place for you at the **Tiro Mpane Foundation National Choral Eisteddfod**.',
    foundationText: 'Together, let’s raise our voices and shape the future of African choral music.',
  },
  rules: {
    heroImage: ph('choir-rehearsal'),
    intro: '',
    rulesPdf: '',
    definitions: "In these rules the following terms or expressions shall bear the meanings assigned to them below:\n\n- “TMF – NCE” shall mean the Tiro Mpane Foundation National Choral Eisteddfod including all events and activities related thereto.\n- “National Organising Committee (NOC)” shall mean a committee of the TMF – NCE with a mandate to manage the day-to-day operations of the TMF – NCE.\n- “Local Volunteers (LV)” shall mean volunteers from the hosting province or region with a mandate to help facilitate the Regional Elimination.\n- “Artistic Committee (AC)” shall mean a committee of the TMF – NCE with a mandate to manage the day-to-day technical, artistic, and musical aspects of the TMF – NCE.\n- “Sponsors” shall mean Tiro Mpane Foundation and any other financially quantifiable contributor to the TMF – NCE in line with the attached sponsorship grading.\n- “Provincial Eliminations” shall mean all nine (9) SA Provinces, i.e. (Eastern Cape, Free State, Gauteng, KwaZulu Natal, Mpumalanga, Limpopo, Northern Cape, North West, Western Cape)\n- “Neighbouring Countries” i.e. (Botswana, Eswatini, Lesotho, and Zimbabwe)\n- “Assessors” shall mean a panel appointed by the TMF – NCE to assess performances at Provincial/Regional Eliminations.\n- “Transgressing” shall mean any act or process or instance that violates the TMF – NCE rules.\n- “Sanctioned” shall mean to be subjected to a penalty or punishment for a wrongdoing or violation of the rules of the TMF – NCE.\n- “Disqualify” shall mean an act of declaring a Choir ineligible to take further part in the Eisteddfod as a punitive action to an offence or misconduct the Choir committed, and “disqualification” shall mean the action of disqualifying or being disqualified.\n- “The League” will represent a “Premier and Tertiary Categories” comparative average score ranking of all choirs based on their performance and assessment during their respective Provincial/Regional Eliminations. These rankings will be consolidated into a “per Category” single table, in order to determine the choirs that will advance to compete in the National Finals under each stated Category.",
    sections: [
      { title: "Eligibility", text: "1.1 Only adult choirs are eligible to apply to participate in the TMF – NCE subject to the terms and conditions set out in these rules. Choristers must at least be eighteen (18) years of age to participate in the Eisteddfod except for Tertiary Choirs.\n\n1.2 For the National Choral Eisteddfod, the participating choirs are to submit to the NOC a fully completed chorister list indicating age and ID number. This document should reach the NOC fourteen (14) days prior to the Friday of the National Finals. This exercise will assist to secure logistics.\n\n1.3 In the event there is doubt that a Chorister meets the age criteria (as per Rule 1.2), onus lies with the Choir/Chorister to prove otherwise. An original Identity Document must immediately be provided to dispel such notion. Failure to provide proof will result in the disqualification of the Choir concerned.\n\n1.4 To be eligible to host the Provincial/Regional Eliminations, a minimum total of eight (8) registered choirs will be required. A region that has less than a total of eight (8) registered choirs, will be required to compete at another Provincial/Region as determined by the NOC. These choirs will be assessed according to their Provincial/regional belonging for the sake of awarding, and they will then be positioned accordingly in the League rankings which will ultimately confirm if they have met the criterion to proceed to the National Finals." },
      { title: "Choir Composition", text: "2.1 Provincial/Regional eliminations will have three categories – Tertiary, Advanced and Premier Categories.\n\n2.2 The size of a choir participating in the Tertiary Category should be 60 choristers.\n\n2.3 The size of a choir participating in the Advanced category should be 50 choristers.\n\n2.4 The size of a choir participating in the Premier Category should be no more than 65 choristers.\n\n2.5 Choirs who fail to meet these criteria will not be allowed to partake.\n\n2.6 Each chorister may sing in only one choir in which he/she is a registered member for that particular year. While the first choir the chorister participated under will face no repercussions, the other choir(s) where the chorister partakes shall be disqualified.\n\n2.7 A conductor may choose to sing with another choir, however in a different category than the one he/she directs in." },
      { title: "The Categories", text: "3.1 The competition in both the Tertiary and Premier categories will be structured as a League, with choirs’ rankings determined by their performance in the Provincial/Regional Eliminations.\n\n3.2 Advanced Category: Provincial/Regional winning choirs will advance to the National Finals provided they scored 75% or above.\n\n3.3 Premier Category: Choirs ranked second (2) to eleven (11) will advance to the National Finals.\n\n3.4 Great Champs’ Category: His Majesty Correctional Services choir, Voices of the Nation, SA Singers, KTM Choir will proceed automatically to the 2026 finals. The top ranked choir in the Premier category league will form part of the five (5) Great Champs Category choirs in the National Finals.\n\n3.5 In the event that a chorister who participated during the Provincial/Regional Eliminations intends to participate with a choir competing in the Interdenominational Category at the National Finals, the choir concerned must declare such participation in writing to the organisers timeously and before the prescribed declaration deadline.\n\n## 2026 Amendment\n\nTaking into consideration the number of registered choirs, TMF-NCE will combine participating regions into CLUSTERS for the elimination stage. This approach is intended to ensure a fair, practical and competitive process across all participating choirs.\n\nThere will be no individual Regional Winners who automatically qualify for the National Finals. All participating choirs will instead compete in a LEAGUE FORMAT within their respective categories.\n\nChoirs will be ranked according to their scores and overall performance, and the final league standings will determine qualification for the National Finals.\n\nThe top 10 highest-ranked choirs in the Advanced and Premier categories, and the top 5 highest-ranked choirs in the Tertiary category, across all clusters, will qualify for the National Finals.\n\nQualification will therefore be based on merit and league ranking, rather than geographical representation.\nThis format ensures that every choir has an equal opportunity to qualify, regardless of the region or cluster in which it competes, while allowing TMF-NCE to effectively accommodate the number of registered choirs." },
      { title: "Assessment", text: "4.1 The selection and appointment of the Assessors to serve in the Panel shall be at the sole discretion of the TMF-NCE.\n\n4.2 Any decision of the Assessors shall be final and binding and no discussion or correspondence will be entered into.\n\n4.3 Choirs or choir management or officials who dispute, threaten, or attempt to intimidate sponsors, assessors and NOC in any way or who attempt to disrupt a TMF – NCE event with any form of protest action could be disqualified by the NOC from some or all future events." },
      { title: "Competition Dates and Venues", text: "The TMF – NCE will determine the dates and venues of all competitions, after considering the availability of suitable venues." },
      { title: "Starting Times", text: "6.1 All competitions, both Provincial/Regional Eliminations and National Finals, shall commence at 09h00 or such other time as may be determined by the NOC.\n\n6.2 Choirs are to report to the organisers one (1) hour before starting time (i.e. 08h00).\n\n6.3 Please note that the starting times will be strictly adhered to. Any choir arriving late at the Provincial/Regional Eliminations or National Finals shall be penalized according to the discretion of the NOC.\n\n6.4 The performance order of choirs at the Provincial/Regional Eliminations shall be based on the reverse order of confirmation of participation in the Provincial/Regional Eliminations i.e. the first choir to submit its application/confirmation and registration fee will be last to perform. Choirs will be advised of the performance order prior to the Provincial/Regional Eliminations.\n\n6.5 The performance order of choirs at the National Finals will be decided via a live draw." },
      { title: "Registration", text: "7.1 Choirs that are interested in participating in the Provincial/Regional Eliminations must register online, through a link, pay a non-refundable registration fee of R1000, and upload the proof of payment. Registration closes on the 31st of July 2026 at midnight.\n\n7.2 Choirs must deposit the registration fee directly into the bank account as directed by the NOC:\n\nAccount name: TMF-NCE\nBank: FIRST NATIONAL BANK\nAccount number: 63165093675\nBranch code: 252645\nSwift Code: FIRNZAJJ\nReference number: Choir Name\n\n7.3 For reference purposes please use the name of the choir. The choir shall bear the risk of payment not reaching the NOC by 31st July or not reaching the NOC at all.\n\n7.4 If a registered choir is unable to participate in the Provincial/Regional Eliminations, the NOC must be informed in writing 7 days prior to the event.\n\n7.5 Choirs who qualify to participate in the National Finals must submit a list of names, identity numbers, next of kin contact details, known allergies of the choristers and conductor to the NOC fourteen (14) days prior to the event.\n\n7.6 Choirs are eligible to register regardless of their music association affiliations." },
      { title: "Dress Code", text: "8.1 Choristers are expected to perform in their choir uniforms.\n\n8.2 Choristers will be provided with branded wristbands specified by NOC. The wristbands will be used for identification purposes when performing and for special access.\n\n8.3 The choir conductor must be formally dressed (western or traditional) for the awarding ceremony. In the absence of the choir conductor, a formally dressed (western or traditional) official may collect the award. Should a choir fail to collect its award or send an improperly dressed official to collect the award as it is announced, the choir will be penalized according to the discretion of the NOC." },
      { title: "Conductors", text: "9.1 A conductor may conduct more than one choir that she/he is registered with per Eisteddfod year provided the choirs are not in the same category. Refer to clause 2.6 above.\n\n9.2 A conductor may not be changed between Provincial/Regional Eliminations and National Finals unless there are reasonable merits presented to and approved by the NOC condoning the change." },
      { title: "The Provincial/Regional Eliminations", text: "10.1 In the event that any of the activities are cancelled for any reason, the TMF-NCE shall not be held liable for any costs, damages or losses incurred by any choir, choir members, management or officials.\n\n10.2 In the event that twenty-five (25) or more choirs confirm their participation in a region, the NOC may decide at its sole discretion to extend the Provincial/Regional Eliminations to cover two (2) days, or to engage two panels of assessors, provided that the Tertiary/Advanced and Premier categories are each completed in a single day. It will be compulsory for choirs to sing both prescribed pieces consecutively in a single appearance on stage or in alternation; whereby odd numbered choirs will present the African piece and even numbered choirs present the Western piece and/or vice versa.\n\n10.3 Under no circumstances will Provincial/Regional Eliminations exceed two (2) days in duration, nor will any one category exceed one day.\n\n10.4 In the event that twenty-four (24) choirs confirm their participation in a Provincial/region, they are eligible to sing the selected prescribed pieces in two separate appearances on stage. However, should the starting times be compromised, the NOC may decide at its sole discretion to make it compulsory for choirs to sing both prescribed pieces consecutively in a single appearance, or in alternation; whereby odd numbered choirs will present the African piece and even numbered choirs present the Western piece and/or vice versa.\n\n10.5 The NOC reserves the right to, at its sole discretion, disqualify any choir or chorister from participating in the competition over reasons that go against the TMF – NCE policies.\n\n10.6 For all the Provincial/Regional Eliminations, choirs shall be responsible for their own transport and accommodation costs." },
      { title: "National Finals", text: "11.1 Transport: The Organisers will pay the transport costs to the National Finals for all choirs competing in the National Finals from and to all nine (9) provinces of the Republic of South Africa. This includes 50 choristers and 1 conductor for the Advanced Category, 60 choristers and 1 conductor for the Tertiary Category, 65 and 1 conductor for the Premier Category and 70 choristers and 1 conductor for the Great Champions’ Categories.\n\nThe TMF-NCE decision on bus company and type of bus shall be final. The TMF-NCE shall not be responsible for payment for the transport of any additional numbers other than the numbers stipulated above. Such charges shall be for the account of individual choirs. The reserve bus driver will be used for all journeys longer than 600 km.\n\n11.2 Accommodation: Choirs will be accommodated for the duration of their competition performance and are expected to check out on the morning of their last performance day.\n\n11.3 Meals: Only breakfast will be provided to all participating choirs. Choirs should make their own lunch and dinner arrangements.\n\n11.4 Notification of Non-attendance: If a choir qualifying to participate at the National Finals is unable to attend, the TMF-NCE must be informed two (2) weeks after the last Provincial/Regional Eliminations and prior to the Conductor’s Masterclass. The TMF-NCE reserves the right to replace or not.\n\n11.5 A participation fee will be paid to choirs that perform both prescribed pieces (i.e. Western and African) in their entirety at the National Finals.\n\n11.5.1 Participation fee for Advanced Category choirs will be R10,000.00.\n11.5.2 Participation fee for Tertiary Category choirs will be R10,000.00.\n11.5.3 Participation fee for Interdenominational Category choirs will be R10,000.00.\n11.5.4 Participation fee for Premier Category choirs will be R15,000.00.\n11.5.5 Participation fee for Great Champions’ Category will be R30,000.00." },
      { title: "Prizes", text: "National Prizes:\n\n## Tertiary category\n\n- Champion Choir – R80 000 + trophy\n- 1st Runner Up – R60 000 + trophy\n- 2nd Runner Up – R40 000 + trophy\n\n## Interdenominational\n\n- Champion Choir – R80 000 + trophy\n- 1st Runner Up – R60 000 + trophy\n- 2nd Runner Up – R40 000 + trophy\n\n## Advanced Category\n\n- Champion Choir – R130 000 + trophy\n- 1st Runner Up – R90 000 + trophy\n- 2nd Runner Up – R60 000 + trophy\n\n## Premier Category\n\n- Champion Choir – R150 000 + trophy\n- 1st Runner Up – R130 000 + trophy\n- 2nd Runner Up – R80 000 + trophy\n\n## Great Champions Category\n\n- Champion Choir – R200 000 + trophy\n- 1st Runner Up – R130 000 + trophy\n- 2nd Runner Up – R80 000 + trophy\n\n12.2 All prizes and participation fees will be paid in South African Currency.\n\n12.3 The fees will be paid into the choir’s specified bank account." },
      { title: "Admission and Gate Takings", text: "13.1 The admission fee will be determined by the TMF-NCE.\n\n13.2 Admission to the venue where the Provincial/Regional Eliminations or National Finals are held is strictly reserved. Choristers who wish to enter the venue as part of the audience must pay the admission fee and produce a valid ticket at the entrance. For Conductors to receive free entry, they must be wearing their means of identification that the TMF-NCE may require." },
      { title: "Music Accompaniment", text: "14.1 Choirs who participate at the Provincial/Regional Eliminations must provide their own pianist. The TMF-NCE will ensure the availability of a piano and/or a suitable substitute accompanying instrument at all Provincial/Regional Eliminations and/or an orchestra at the National Finals.\n\n14.2 Choirs are responsible for arranging rehearsal venues and pianists at their own cost.\n\n14.3 A piano and/or a suitable substitute accompanying instrument are the only accompaniment permitted at the Provincial/Regional Eliminations.\n\n14.4 The TMF-NCE will fix the position of the piano and/or a suitable substitute accompanying instrument on the stage, and it may not be moved at any time thereafter." },
      { title: "Communication", text: "15.1 Choirs are required to provide the name, email address and cell phone number of the person to whom all correspondence should be addressed.\n\n15.2 All communications to the NOC or the TMF-NCE should be addressed to the Project Manager.\n\n- Telephone: +27 79 241 4007\n- Email: info@tmfnce.co.za\n- WhatsApp: +27 79 241 4007\n\n15.3 All communication with the NOC or TMF-NCE committees should be directed through the Choir Management." },
      { title: "General", text: "16.1 Each chorister and choir as well as its management participate in the TMF-NCE at their own risk and indemnify the NOC, the Sponsors and their employees against liability arising from participation in the TMF-NCE.\n\n16.2 Illegal use of the TMF-NCE’s and the Sponsors’ trademarks will be regarded as a criminal offence.\n\n16.3 The person signing the application form on behalf of the choir warrants that these rules and in particular the indemnity were read to each chorister/s and choir management who agreed to be bound thereto.\n\n16.4 Any transgression of or non-compliance with these rules will lead to a disqualification/penalty. On entering the TMF-NCE, choirs undertake to observe these rules and that all administrative, disciplinary and assessment decisions connected to the competitions will be dealt with in terms of these rules, and where the rules are silent the decision by the TMF-NCE (NOC) shall apply.\n\n16.5 A Choir and/or choristers will immediately be disqualified if chorister(s) and/or the choir conducts themselves in a way that will harm the public image of the TMF-NCE or the maintaining of discipline, whether inside or outside of choir context.\n\n16.6 The TMF-NCE NOC reserves the right to amend the rules and regulations as and when they deem necessary." },
      { title: "Process of registering a Protest", text: "17.1 A Choir may lodge a formal protest (in writing) with the TMF-NCE against another/other choir(s) in respect of any Provincial/Regional Eliminations and/or National Finals held under TMF-NCE auspices.\n\n17.2 Where the protest relates to a Chorister/s who is/are alleged to be a transgressor(s), the protesting choir will lodge the protest on the day of the event.\n\n17.2.1 If the protest is lodged before the choir takes the stage, the choir can withdraw the chorister(s) and the protest is cancelled. If the protest arises after the choir has competed, the protest must be lodged, in writing, within 48 hours after the competition.\n\n17.2.2 The protesting choir should provide all evidence to substantiate the protest.\n\n17.3 A non-refundable protest deposit fee of R3 000 must be paid to the TMF-NCE account on submission of a protest. The dispute referral must contain the relevant names, addresses and contact numbers.\n\n17.4 In the event that the protest is lodged successfully, the transgressing choir will be disqualified.\n\n17.5 TMF-NCE shall, in its sole discretion, decide on the manner and procedure for resolving protests and its decision shall be final and binding." },
      { title: "Media Rights", text: "18.1 Media rights for all competitions of the TMF-NCE will belong to the TMF-NCE, and no TMF-NCE material may be filmed, televised, or published online without the written consent of the NOC.\n\n18.2 It will constitute a misconduct for a choir to enter into a contractual agreement with a broadcaster, whether television, radio or any other media or format, without written permission from the TMF-NCE.\n\n18.3 The TMF-NCE retains the ownership rights to all audio and visual recordings made during Provincial/regional eliminations and finals. By participating in the competition, Choirs grant the Eisteddfod the right to use, reproduce, and distribute these recordings across various media, including but not limited to social media platforms, promotional materials, and digital archives, without requiring additional consent or compensation." },
      { title: "Memberships and Affiliations", text: "TMF-NCE is open to reasonable partnerships and working relationships with Choral Music Organisations/Associations/Bodies/Structures; however, it does not report to any Choral Music Structure or an individual.\n\nShould a Choral Music Organisation/Association/Body/Structure/individual voluntarily express interest to assist or partake in any or all activities of the TMF-NCE, they will be requested to do so in writing detailing exactly the role or support they intend rendering also specifically stipulating their expectation. Upon receipt, the TMF-NCE will then determine a Memorandum Of Understanding (MOU)." },
    ],
    declaration: "The TMF-NCE fully complies with the Protection of Personal Information Act (POPIA), 2013. We recognize that some of the information provided for participation in this Eisteddfod is confidential. Such information will not be shared or distributed to any unintended parties or platforms. We assure participants that this data will only be used for the sole purpose of organizing and facilitating the Eisteddfod. We are committed to safeguarding this information, ensuring it remains protected and inaccessible to unauthorized individuals.",
  },
  registration: {
    open: true,
    season: '2026',
    finalsStartDate: '',
    finalsDate: '',
    closesAt: '',
    closes: '31 July 2026 at midnight',
    fee: 'R1,000',
    intro: "We’re excited to welcome choirs from across the nation and beyond to be part of the Tiro Mpane Foundation National Choral Eisteddfod. This is your opportunity to showcase your choir’s talent, compete on a prestigious stage, and be part of a musical legacy that inspires generations.\n\nComplete the registration form below to secure your place in the upcoming Eisteddfod. We can’t wait to hear your voices rise!",
    bankName: 'First National Bank',
    accountName: 'TMF-NCE',
    accountNumber: '63165093675',
    branchCode: '252645',
    accountType: '',
    swift: 'FIRNZAJJ',
    referenceNote: 'For reference purposes please use the name of the choir.',
    closedText: 'Registrations for this season are closed. Follow our news page for the next season.',
  },
  music: {
    title: 'Prescribed Music and Categories',
    text: "## 1. Advanced Category: (30 – 50 choristers only)\n\nFor the 2026 TMF-NCE, only a Provincial/Regional champion choir will proceed to the finals, having met the minimum threshold of 75 marks aggregate.\n\n1.1 African unaccompanied music composed by an African composer from a list provided by TMF-NCE.\n1.2 Western pieces, choirs to choose from a list of songs provided by TMF-NCE.\n1.3 Each Advanced Category prescribed Western repertoire can only be selected by a maximum of two choirs within a given Province/Regional Eliminations.\n1.4 Songs will be allocated on a first-to-register, first-served basis, and choirs advancing to the National Finals may not change their song choices.\n1.5 Choirs need to submit sheet music upon registration for approval by the Artistic Committee.\n\nChoristers in this category are not allowed to sing in other categories except the interdenominational.\n\n## 2. Tertiary Category (51 – 60 choristers only)\n\nFor the 2026 TMF-NCE, this category will follow the league format, with only the top 10 choirs proceeding to the finals.\n\n2.1 African unaccompanied music composed by an African composer from a list provided by TMF-NCE.\n2.2 Western pieces, choirs to choose from a list provided by TMF-NCE.\n2.3 Provincial/Regional, only two (2) choirs in the Tertiary Category will be allowed to perform the same piece.\n2.4 Songs will be allocated on a first-to-register, first-served basis, and choirs advancing to the National Finals cannot change their song choices.\n\nChoristers in this category are not allowed to sing in other categories except the interdenominational.\n\n## 3. Premier Category (65 choristers only)\n\nFor the 2026 TMF-NCE, this category will follow the league format, with only the top 10 choirs proceeding to the finals.\n\n3.1 African accompanied music composed by an African composer from a list provided by TMF-NCE.\n3.2 Western pieces, choirs to choose from a list provided by TMF-NCE.\n3.3 Provincial/Regional, only two (2) choirs in the Premier Category will be allowed to perform the same piece.\n3.4 Songs will be allocated on a first-to-register, first-served basis, and choirs advancing to the National Finals cannot change their song choices.\n3.5 The leader of the league will automatically advance to the Great Champs category.\n\nChoristers in this category are not allowed to sing in other categories except the interdenominational.\n\n## 4. Great Champs: (70 choristers only)\n\nFor the 2026 TMF-NCE, 4 choirs are chosen for the Great Champs Category.\n\n4.1 Commissioned African music will be chosen from a list provided by TMF-NCE.\n4.2 Western pieces; choirs to choose from a list provided by TMF-NCE.\n4.3 Songs/excerpts will be allocated on a first-come, first-served basis, and the order of performance at the finals will follow the progression of the score of the Mass in B minor.\n4.4 Choristers in this category are not allowed to sing in other categories except the interdenominational.\n\n## 5. Interdenominational (60 choristers only)\n\nFor the 2026 TMF-NCE, 5 choirs will represent various church denominations only at the finals.\nThe choice of music (African and Western) will be determined by the church denomination.\nScores should be submitted to the AC by the 31st August 2026.\nChoristers in this category are allowed to sing in other categories.\n\n## 6. Performance Permissions\n\n6.1 Each choir is responsible for obtaining the necessary permissions, licenses, and authorizations from composers, arrangers, publishers, or relevant copyright holders for any works performed during the competition. Proof of such permissions may be requested by the organisers.",
  },
  contact: {
    heroImage: ph('choir-navy'),
    intro: 'Questions about registration, the rules or sponsorship? Send us a message and the team will get back to you.',
  },
  legal: {
    updated: '30 November 2026',
    informationOfficer: '',
  },
};
