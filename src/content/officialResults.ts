import type { ResultTable } from '../lib/types';

/**
 * Official results built into the website (from TMF's official result sheets), so they are
 * live without anyone typing them in. A published table in the database for the same season,
 * category and round replaces the built-in one (Admin > Results > "Import" copies these in to edit).
 * Scores exactly as on the sheets; the website ranks by the average of Western and African.
 */
const row = (choir: string, western: number, african: number) => ({ choir, region: '', western, african });
const finals = (category: string, rows: ReturnType<typeof row>[]): ResultTable => ({
  id: `finals-2026-${category.toLowerCase().replace(/\s+/g, '-')}`,
  season: 2026, category, stage: 'finals', label: 'Mmabatho Convention Centre', qualify: 0, published: true, rows,
});

/** 2026 National Finals, 11 to 12 December 2026 (sheets dated 13 December 2026). */
export const OFFICIAL_RESULTS: ResultTable[] = [
  finals('Tertiary', [
    row('iYunivesithi Walter Sisulu Mthatha Campus Choir', 86.37, 80.64),
    row('CPUT Choir', 82.74, 77.85),
    row('College of Cape Town Choir', 79.69, 79.32),
    row('DUT MIDLANDS CHOIR', 77.11, 76.69),
    row('Tshwane South Tvet College Choir', 74.95, 73.71),
  ]),
  finals('Advanced', [
    row('Tshwane Chorus', 87.96, 86.65),
    row('Capricorn Chorus', 87.26, 84.89),
    row('Northern Cape Chamber Choir', 85.77, 81.05),
    row('Umtshezi Midlands Ensemble', 86.38, 79.13),
    row('North West Harmony Voices', 85.53, 79.24),
    row('Mompati Arts Chorus', 84.21, 77.72),
    row('Soweto Suoni Corali', 81.83, 74.4),
    row('Matlosana Melodies', 80.06, 73.85),
    row('Emmanuel Methodist Choir', 77.81, 75.33),
    row('Masibambane Heavenly Voices', 76.74, 73.58),
  ]),
  finals('Premier', [
    row('Joyful Harmonies', 86.17, 88.33),
    row('iYunivesithi Walter Sisulu BCC Choir', 83.6, 86.82),
    row('Manzini Choir', 84.42, 81.35),
    row('Mbabane Methodist Church Choir', 81.9, 83.83),
    row('Western Cape Police Choir', 80.44, 82.96),
    row('Ezibeleni Talent Development Choir', 79.7, 82.46),
    row('Da Capo arts Society', 82.53, 78.62),
    row('Mkhuhlu Chorale Project', 80.06, 80.19),
    row('Serumula Performing Art Academy', 81.08, 76.45),
    row('Western Chorale', 74.31, 79.86),
  ]),
  finals('Interdenominational', [
    row('MCSA', 79.44, 81.21),
    row('URCSA', 79.08, 79.2),
    row('TACC', 76.52, 80.14),
    row('NGK', 71.67, 72.93),
  ]),
  finals('Great Champions', [
    row('His Majesty Correction Services Choir', 83.99, 86.71),
    row('Eastern Cape Police Choir', 81.74, 84.16),
    row('Voices of the Nation', 76.49, 88.68),
    row('Pure Voices', 76.6, 84.34),
    row('SA Singers', 75.85, 80.06),
  ]),
];
