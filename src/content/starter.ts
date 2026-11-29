import { P } from './photos';
import type { NewsPost, Photo } from '../lib/types';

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
    summary: 'The Gauteng Regional Eliminations on Sunday 3 August 2025 at ZK Matthews Hall played to a full house.',
    body: 'The 2025 Gauteng Regional Eliminations were held on Sunday 3 August 2025 at ZK Matthews Hall, UNISA, in Pretoria, opening the TMF-NCE season in front of a sold-out audience.',
  },
  {
    id: 'gauteng-tickets-2025', date: '2025-06-12', published: true,
    title: 'Tickets Now Available for the TMF-NCE Gauteng Regional Eliminations.',
    summary: 'Ticket sales opened for the 2025 Gauteng Regional Eliminations on Sunday 3 August 2025 at ZK Matthews Hall, UNISA.',
    body: 'Ticket sales are open for the 2025 TMF-NCE Gauteng Regional Eliminations, taking place on Sunday 3 August 2025 at ZK Matthews Hall, UNISA, Pretoria.',
  },
  {
    id: 'finals-tickets-2024', date: '2024-11-19', published: true,
    title: 'Tickets Now Available for the TMFNCE National Finals at Ellis Park Arena!',
    summary: 'Tickets went on sale for the TMFNCE National Finals at Ellis Park Arena, featuring choirs from across the country.',
    body: 'Tickets are on sale for the TMFNCE National Finals at Ellis Park Arena, where the top choirs from across the country meet on one stage.',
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
