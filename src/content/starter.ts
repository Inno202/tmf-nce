import { P } from './photos';
import type { EventItem, NewsPost, Photo, ResultTable } from '../lib/types';

/**
 * Starter content: shown on the site while the database has no news or gallery photos yet,
 * and imported into the database (photos uploaded to storage) from the admin area with one
 * click, after which it is edited like everything else.
 */

type StarterPhoto = Omit<Photo, 'id' | 'order'> & { file: string };
const ph = (file: string, caption: string, album: string, season: number): StarterPhoto => ({ file, url: P(file), caption, album, season });

export const STARTER_PHOTOS: StarterPhoto[] = [
  ph('stage-black', 'A choir on the TMF-NCE stage', 'Regional Eliminations', 2026),
  ph('stage-eswatini', 'A choir in traditional colours performs', 'Regional Eliminations', 2026),
  ph('choir-red', 'A choir in traditional attire', 'Regional Eliminations', 2026),
  ph('conductor', 'A conductor leads his choir', 'Regional Eliminations', 2026),
  ph('choir-coral', 'A choir and its conductor before their performance', 'Regional Eliminations', 2026),
  ph('choir-white', 'A choir lines up on stage', 'Regional Eliminations', 2026),
  ph('choir-navy', 'A choir performs for the assessors', 'Regional Eliminations', 2026),
  ph('choir-rehearsal', 'A choir on stage with its accompanist', 'Regional Eliminations', 2026),
  ph('choir-theatre', 'A choir in costume for its performance', 'Regional Eliminations', 2026),
  ph('orchestra-choir', 'Choir and orchestra together on stage', 'Regional Eliminations', 2026),
];

type StarterNews = Omit<NewsPost, 'id'> & { id: string; file?: string };

export const STARTER_NEWS: StarterNews[] = [
  {
    id: 'gauteng-2026-lineup', date: '2026-11-02', published: true, file: 'lineup-gauteng-2026', image: P('lineup-gauteng-2026'),
    title: 'Gauteng Regional Eliminations: the line-up',
    summary: 'The Advanced and Premier choirs taking the stage at ZK Matthews Hall on 7 November 2026, with their Western and African pieces.',
    body: [
      'Gauteng Regional Eliminations, 7 November 2026, ZK Matthews Hall, Unisa, Pretoria.',
      'Advanced category',
      '- Limopopo Community Choir: Dal tuo stellato soglio from Mosè in Egitto (Gioachino Rossini); Famban Kahle (SJ Khosa)',
      '- Soshanguve Chorus: Dal tuo stellato soglio from Mosè in Egitto (Gioachino Rossini); Matimba ya Vuyimbeleri',
      '- Rearabetswe Choral Society: O Voto Tremendo… Scenda Amor from Idomeneo (WA Mozart); Matimba ya Vuyimbeleri',
      '- Ubuntu Chorale: Dal tuo stellato soglio from Mosè in Egitto (Gioachino Rossini); Amasiko Nezithethe (M Ngxokolo)',
      '- Chitungwiza Harmony Singers: O di cromwell & A Festa from I puritani (Vincenzo Bellini); Ingumangaliso (M. Ngxokolo)',
      '- Lephalale Exalted Musicians: Bridal chorus from Lohengrin (Richard Wagner); Mintirho ya vulavula (SJ Khosa)',
      '- Harmonious Melodies: Dal tuo stellato soglio from Mosè in Egitto (Gioachino Rossini); Mintirho ya vulavula (SJ Khosa)',
      '- DoH Dithakga: Dal tuo stellato soglio from Mosè in Egitto (Gioachino Rossini); Halala Bahumagadi (T.L. Tsambo)',
      '- Soweto Suoni Corali: Spargi d\'amaro pianto (final scene ensemble) from Lucia di Lammermoor (Gaetano Donizetti); Ifundo no Michael Dingaan (T Nkabinde)',
      '- Heavenly Sweet Serenaders: Serbate oh dei custodi and Della Patria from La clemenza di Tito (Wolfgang Amadeus Mozart); Hlokomela (T. Sitsholwana)',
      '- Harmonious Chorus: Dal tuo stellato soglio from Mosè in Egitto (Gioachino Rossini); Ingumangaliso imisebenzi kaThixo',
      '- Mabopane Chorus: Dal tuo stellato soglio from Mosè in Egitto (Gioachino Rossini); Fambani Kahle (SJ Khosa)',
      '- Tshwane Chorus: Spargi d\'amaro pianto (final scene ensemble) from Lucia di Lammermoor (Gaetano Donizetti); Malo! Zwo Tshinyala (NG Mugovhani)',
      '- Capricorn Chorus: O di cromwell & A Festa from I puritani (Vincenzo Bellini); Malo! Zwo Tshinyala (NG Mugovhani)',
      'Premier category',
      '- Hammanskraal Chorus: Magnificat, Et Misericordia, Fecit Potentiam (Johann Sebastian Bach); Waza wamuhle Mzansi (S Njeza)',
      '- Serumula Performing Art Academy: Domine Deus, Cum Sancto Spiritu from Messa di Gloria (Giacomo Puccini); Lingaze Likutshonele (Mohau Mogale)',
      '- Da Capo Arts Society: Magnificat from Magnificat (J.S. Bach); Ziyeza Izingqungqulu (Mnomiya)',
    ].join('\n\n'),
  },
  {
    id: 'gauteng-2026', date: '2026-10-20', published: true, file: 'poster-gauteng-2026', image: P('poster-gauteng-2026'),
    title: 'Gauteng Regional Eliminations on 7 November 2026',
    summary: 'The Gauteng Regional Eliminations take place on Saturday 7 November 2026 at 09:00 at ZK Matthews Hall, UNISA, Pretoria.',
    body: 'The Gauteng Regional Eliminations take place on 7 November 2026 at 09:00 at ZK Matthews Hall, UNISA, Pretoria.\n\nThe programme directors are Mongezi Boloshe and Ms Tranquility.\n\nTickets are available at www.webtickets.co.za and at Pick n Pay.',
  },
  {
    id: 'cluster3-2026', date: '2026-10-15', published: true, file: 'lineup-cluster3-2026', image: P('lineup-cluster3-2026'),
    title: 'Cluster 3 Regional Eliminations: Mpumalanga, Eswatini and Limpopo',
    summary: 'The line-up for Saturday 24 October 2026 at the Mbombela Theatre, in the Advanced, Tertiary and Premier categories.',
    body: [
      'Cluster 3 (Mpumalanga, Eswatini, Limpopo) Regional Eliminations, Saturday 24 October 2026, Mbombela Theatre.',
      'Advanced category',
      '- Lebowa Choristers: O Voto Tremendo… Scenda Amor from La Clemenza di Tito (WA Mozart); Famban\' Kahle (SJ Khosa)',
      '- Solidarity Vocal Project: O Voto Tremendo… Scenda Amor from La Clemenza di Tito (WA Mozart); Famban\' Kahle (SJ Khosa)',
      '- Emmanuel Methodist Choir: Serbate oh dei custodi and Della Patria from La clemenza di Tito (WA Mozart); Tikoloshe (R Caluza)',
      'Tertiary category',
      '- Mopani TVET Choir: Sanctus & Agnus Dei from Messa di Gloria (G Puccini); Dinokeng tsa Babelone (JSP Motuba)',
      'Premier category',
      '- Royal Eswatini Police Services Choir: Sanctus, Benedictus, Agnus Dei from Emperor Mass in D Major (Antonio Salieri); Dikeledi (M. Mogale)',
      '- Mkhuhlu Chorale Project: Dies Irae from Requiem in C Minor (Michael Haydn); Izikhulu zabantu zibuthene (Q Sibisi)',
      '- Limpopo Police Choir: Gloria from Emperor Mass in D Major (Antonio Salieri); A go nne jalo! (M Mogale)',
      '- Mpumalanga United Voices: Gloria from Emperor Mass in D Major (Antonio Salieri); Dikeledi (M. Mogale)',
      '- Mbabane Methodist Church Choir: Domine Deus, Cum Sancto Spiritu, Sanctus from Missa di Gloria (Giacomo Puccini); Umthetho (S Njeza)',
      '- Manzini Choir: Domine Deus, Cum Sancto Spiritu, Sanctus from Missa di Gloria (Giacomo Puccini); Siyakudumisa (Q Sibisi)',
    ].join('\n\n'),
  },
  {
    id: 'assessors-2026', date: '2026-09-10', published: true, file: 'poster-assessors-2026', image: P('poster-assessors-2026'),
    title: 'Meet our regional assessors',
    summary: 'The panel assessing the 2026 Regional Eliminations, led by Artistic Head Mohau Mogale.',
    body: 'The 2026 Regional Eliminations are assessed by:\n\n- Letlhogonolo Moaisi\n- Robert Maxym\n- Mohau Mogale, Artistic Head\n- Kiwiet Pali\n- Michael Dingaan ka Mnguni',
  },
  {
    id: 'north-west-2026', date: '2026-09-01', published: true, file: 'poster-north-west-2026', image: P('poster-north-west-2026'),
    title: 'North West Regional Eliminations on 26 September 2026',
    summary: 'The North West Regional Eliminations take place on 26 September 2026 at 09:00 at the Vryburg Theatre.',
    body: 'The North West Regional Eliminations take place on 26 September 2026 at 09:00 at the Vryburg Theatre, 19B Market Street, Vryburg.\n\nTickets are available at www.webtickets.co.za and at Pick n Pay.\n\nIn partnership with the Department of Arts, Culture, Sports and Recreation, North West Provincial Government.',
  },
  {
    id: 'gauteng-2025', date: '2025-08-04', published: true, image: P('stage-black'),
    title: 'Gauteng Raises the Roof: TMF-NCE Regional Eliminations Deliver a Spectacle of Choral Brilliance',
    summary: "The Tiro Mpane Foundation National Choral Eisteddfod (TMF-NCE) set the stage for an extraordinary musical year with a vibrant and packed Gauteng Regional Elimination held on Sunday, 3 August 2025 at the ZK Matthews Hall. A sold-out audience…",
    body: "The Tiro Mpane Foundation National Choral Eisteddfod (TMF-NCE) set the stage for an extraordinary musical year with a vibrant and packed Gauteng Regional Elimination held on Sunday, 3 August 2025 at the ZK Matthews Hall. A sold-out audience witnessed a thrilling daytime event filled with world-class performances and unforgettable moments.\n\nFrom the opening item to the final note, the atmosphere was electric as choirs across the province competed in both the Standard and Large categories, delivering performances that combined technical precision, emotional depth, and sheer musical brilliance. It was a true celebration of South African choral excellence and a powerful display of what lies ahead in the TMF-NCE 2025 season.\n\nEmerging victorious in the Standard Category was Meadowlands Chorale, whose performance captivated the adjudicators and audience alike. They were followed by Amazwi KaNtu in second place and Ingoma Chorus in third. In the Large Category, Kopano Chorus delivered a commanding musical experience that secured them the top spot, with Gauteng Choristers and African Sweet Melodies placing second and third respectively in a tightly contested lineup.\n\nAs excitement builds, the Eisteddfod’s next destination is the North West Province, where the Matlosana Auditorium Hall will host the regional eliminations on Saturday, 9 August 2025. With anticipation running high, the journey toward the national finals continues to gain momentum.\n\nFor more information and updates, follow TMF-NCE on social media or contact the Marketing & PR office directly.\n\nIssued by: Tiro Mpane Foundation National Choral Eisteddfod – Marketing & PR\nContact: media@tmfnce.co.za",
  },
  {
    id: 'gauteng-tickets-2025', date: '2025-06-12', published: true,
    title: 'Tickets Now Available for the TMF-NCE Gauteng Regional Eliminations.',
    summary: "The Tiro Mpane Foundation is proud to announce that ticket sales are now officially open for the 2025 TMF-NCE Gauteng Regional Eliminations, taking place on Sunday, 3 August 2025 at the prestigious ZK Matthews Hall, UNISA, Pretoria.",
    body: "The Tiro Mpane Foundation is proud to announce that ticket sales are now officially open for the 2025 TMF-NCE Gauteng Regional Eliminations, taking place on Sunday, 3 August 2025 at the prestigious ZK Matthews Hall, UNISA, Pretoria.\n\nThis powerful musical event will showcase Gauteng’s most outstanding choirs as they compete for a place in the National Finals of the Tiro Mpane Foundation National Choral Eisteddfod. Expect a day filled with soaring harmonies, passionate performances, and a celebration of African cultural excellence.\n\nWhether you’re a choral music lover, supporter of the arts, or simply looking for an unforgettable musical experience—this is the event for you!\n\nGet Your Tickets Now!\n\nTickets are available online at: www.webtickets.co.za\n\nHurry—seating is limited, and demand is high!\n\nEvent Details:\n\n- Event: TMF-NCE Gauteng Regional Eliminations\n- Date: Sunday, 3 August 2025\n- Time: 09:00 AM\n- Venue: ZK Matthews Hall, UNISA, Pretoria\n\nWhy You Should Attend:\n\n- Enjoy live performances by top Gauteng choirs\n- Witness the power of African choral traditions\n- Support local talent on their journey to the National Finals\n- Be part of an inspiring and uplifting cultural experience\n\nStay connected for choir features, interviews, and event build-up via our social media channels and website.\n\nFor group bookings or media inquiries, contact us at: media@tmfnce.co.za",
  },
  {
    id: 'finals-tickets-2024', date: '2024-11-19', published: true,
    title: 'Tickets Now Available for the TMFNCE National Finals at Ellis Park Arena!',
    summary: "The stage is set for the grandest celebration of choral music at the Tiro Mpane Foundation National Choral Eisteddfod (TMFNCE) National Finals! Join us at the renowned Ellis Park Arena as South Africa’s most talented choirs from around the nation…",
    body: "The stage is set for the grandest celebration of choral music at the Tiro Mpane Foundation National Choral Eisteddfod (TMFNCE) National Finals! Join us at the renowned Ellis Park Arena as South Africa’s most talented choirs from around the nation come together in a breathtaking display of musical mastery and artistry. With unforgettable performances in every category, this year’s finals promise to be a spectacular event for all music lovers.\n\nTickets are on sale now, priced between R200 and R350, and can be purchased through Webtickets or at any Pick n Pay outlet nationwide. Don’t miss your chance to secure your seat at one of South Africa’s most anticipated music events. Grab your tickets early to be part of this unique national experience, where each choir will showcase their finest, reaching new heights in choral excellence.\n\nBe there at Ellis Park Arena to support your favorite choir and celebrate South Africa’s vibrant choral culture! Visit Webtickets to book your spot today.\n\nNational Finals Voting Results Announced!\n\nCongratulations to all the choirs that participated, and a special round of applause to those advancing to the TMFNCE National Finals! Your dedication and musical talent have truly inspired audiences across the nation. The choirs marked with stars have won their place in the National Finals – let’s keep supporting them on their journey to musical excellence!\n\nLarge Category Voting Results\n\n- The Matthews Singers – 17,545\n- Eskhawini Choristers – 16,911\n- The Great CUT Choir – 12,681\n- Da Capo Chorus – 7,924\n- Manzini Choir – 3,862\n\nStandard Category Voting Results\n\n- Maikano Serenaders – 11,994\n- Tshwane South TVET College Choir – 1,770\n- Amazwi Kantu – 1,365\n- Classical Choral Singers – 1,027\n- Gaborone Philharmonic BOTS – 784\n\nThank you to everyone who cast their vote to support these amazing choirs. We can’t wait to see the stars of the Large and Standard Categories take the stage at the National Finals! Keep cheering for your favorites as they prepare for this prestigious platform to showcase their brilliance.",
  },
  {
    id: 'great-champions-2024', date: '2024-11-19', published: true,
    title: 'Great Champions Category Set for National Finals as Gauteng Choirs Dominate',
    summary: 'Voices of the Nation, Kopano Chorus, Gauteng Choristers, His Majesty Correctional Services Choir and newcomer African Sweet Melodies make up the Great Champions line-up.',
    body: 'Ahead of the National Finals, the Great Champions Category brings together Voices of the Nation, Kopano Chorus, Gauteng Choristers, His Majesty Correctional Services Choir and, new to the category, African Sweet Melodies.',
  },
  {
    id: 'durban-2024', date: '2024-11-19', published: true,
    title: 'TMFNCE Concludes Regional Eliminations with Stellar Performances in Durban',
    summary: 'The KwaZulu-Natal Regional Eliminations in Durban closed the regional rounds ahead of the National Finals.',
    body: 'The TMFNCE completed its Regional Eliminations in Durban, KwaZulu-Natal, at the Playhouse Company, the final regional round before the National Finals.',
  },
  {
    id: 'masterclass-2024', date: '2024-11-19', published: true,
    title: 'TMFNCE Hosts Inspiring Conductor\'s Masterclass at Linder Auditorium, Wits University',
    summary: 'A Conductor\'s Masterclass was held at the Linder Auditorium, Wits University, from 8 to 10 November 2024.',
    body: 'The TMFNCE hosted a Conductor\'s Masterclass at the Linder Auditorium, Wits University, from 8 to 10 November 2024, part of its work to strengthen choral music in South Africa.',
  },
  {
    id: 'inland-2024', date: '2024-09-04', published: true,
    title: 'TMFNCE Inland Regional Eliminations Set to Electrify Bloemfontein and Lesotho',
    summary: 'The Free State and Northern Cape Regional Eliminations took place on Saturday 7 September 2024 at PACOFS in Bloemfontein.',
    body: 'After the inaugural Gauteng round, where the top five Large Category choirs secured places in the Great Champions Category, the Free State and Northern Cape Regional Eliminations took place on Saturday 7 September 2024 at the Performing Arts Centre of the Free State (PACOFS) in Bloemfontein.',
  },
  {
    id: 'gauteng-2024', date: '2024-09-02', published: true,
    title: 'TMFNCE Gauteng Regional Eliminations: A Resounding Success at ZK Matthews Great Hall',
    summary: 'The inaugural Gauteng Regional Eliminations at ZK Matthews Great Hall welcomed more than 600 guests.',
    body: 'The first TMFNCE Gauteng Regional Eliminations, held at ZK Matthews Great Hall, UNISA, welcomed more than 600 guests.',
  },
  {
    id: 'dates-2024', date: '2024-07-23', published: true,
    title: 'TMFNCE Date Announcement',
    summary: 'The TMFNCE will take place across all provinces and neighbouring countries from August to October.',
    body: 'The TMFNCE takes place across all provinces and neighbouring countries from August to October.',
  },
];

type StarterEvent = Omit<EventItem, 'id'> & { id: string; file?: string };

/** Events from the 2026 posters. */
export const STARTER_EVENTS: StarterEvent[] = [
  {
    id: 'gauteng-2026', date: '2026-11-07', time: '09:00', published: true, file: 'poster-gauteng-2026', image: P('poster-gauteng-2026'),
    title: 'Gauteng Regional Eliminations', venue: 'ZK Matthews Hall, UNISA, Pretoria', region: 'Gauteng',
    details: 'Programme directors: Mongezi Boloshe and Ms Tranquility.\n\nTickets are available at www.webtickets.co.za and at Pick n Pay.',
    ticketUrl: 'https://www.webtickets.co.za',
  },
  {
    id: 'cluster3-2026', date: '2026-10-24', time: '', published: true, file: 'lineup-cluster3-2026', image: P('lineup-cluster3-2026'),
    title: 'Cluster 3 Regional Eliminations', venue: 'Mbombela Theatre', region: 'Mpumalanga, Eswatini and Limpopo',
    details: 'Advanced, Tertiary and Premier categories.',
    ticketUrl: '',
  },
  {
    id: 'north-west-2026', date: '2026-09-26', time: '09:00', published: true, file: 'poster-north-west-2026', image: P('poster-north-west-2026'),
    title: 'North West Regional Eliminations', venue: 'Vryburg Theatre, 19B Market Street, Vryburg', region: 'North West',
    details: 'Tickets are available at www.webtickets.co.za and at Pick n Pay.\n\nIn partnership with the Department of Arts, Culture, Sports and Recreation, North West Provincial Government.',
    ticketUrl: 'https://www.webtickets.co.za',
  },
];

const row = (choir: string, region = '') => ({ choir, region, african: null, western: null });

/** Results published in TMF's news (placings only; scores were not published). */
export const STARTER_RESULTS: ResultTable[] = [
  {
    id: 'gauteng-2025-standard', season: 2025, category: 'Standard', stage: 'regional', label: 'Gauteng Regional Eliminations', qualify: 0, published: true,
    rows: [row('Meadowlands Chorale', 'Gauteng'), row('Amazwi KaNtu', 'Gauteng'), row('Ingoma Chorus', 'Gauteng')],
  },
  {
    id: 'gauteng-2025-large', season: 2025, category: 'Large', stage: 'regional', label: 'Gauteng Regional Eliminations', qualify: 0, published: true,
    rows: [row('Kopano Chorus', 'Gauteng'), row('Gauteng Choristers', 'Gauteng'), row('African Sweet Melodies', 'Gauteng')],
  },
];
