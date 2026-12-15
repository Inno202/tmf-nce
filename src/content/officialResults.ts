import type { ResultTable } from '../lib/types';

/**
 * Official results built into the website (from TMF's official result sheets), so they are
 * live without anyone typing them in. A published table in the database for the same season,
 * category and round replaces the built-in one (Admin > Results > "Import" copies these in to edit).
 * Scores exactly as on the sheets; the website ranks by the average of Western and African.
 */
const row = (choir: string, western: number, african: number) => ({ choir, region: '', western, african });
const finals = (category: string, rows: ReturnType<typeof row>[], season = 2026, label = 'Mmabatho Convention Centre', decimals = 3): ResultTable => ({
  id: `finals-${season}-${category.toLowerCase().replace(/\s+/g, '-')}`,
  season, category, stage: 'finals', label, qualify: 0, decimals, published: true, rows,
});
/** 2025 sheets give marks and averages to two decimals. */
const finals2025 = (category: string, rows: ReturnType<typeof row>[]) => finals(category, rows, 2025, '', 2);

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

  // 2025 National Finals (categories were Standard, Large and Great Champions).
  // Names as on the sheets, in title case; "Capricon" and "Philhamonic" corrected.
  finals2025('Standard', [
    row('Pure Voices', 86.46, 90.77),
    row('Capricorn Chorus', 84.7, 87.55),
    row('WSU Mthatha Campus', 83.54, 86.99),
    row('Chitungwiza Harmony Singers', 88, 82.06),
    row('Northern Cape Chamber Choir', 82.72, 81.81),
    row('Western Cape Police Choir', 79.35, 84.54),
    row('Glorious Melodies', 82.32, 79.86),
    row('CUT Welkom Campus', 82.72, 79.06),
    row('Andante Chorus', 73.84, 84.96),
    row('Umtshezi Midlands Ensemble', 73.08, 83.17),
    row('Meadowlands Chorale', 80.37, 75.42),
    row('African Serenade Choral Project', 73.79, 79.08),
    row('Maikano Serenaders', 72.48, 76.64),
    row('Gaborone Youth Singers', 71.27, 74.46),
    row('Gaborone Philharmonic Voices', 64.87, 80.18),
  ]),
  // The Large sheet lists the African mark first; row() takes Western, then African.
  finals2025('Large', [
    row('KTM Choir', 91.72, 87.73),
    row('Gauteng Choristers', 91.16, 84.64),
    row('Mbabane Methodist Choir', 90.64, 83.27),
    row('Manzini Choir', 85.78, 85.8),
    row('Da Capo Chorus', 86.12, 84.24),
    row('Free State Choristers', 87.92, 81.84),
    row('Joyful Harmonies', 84.06, 85.68),
    row('Ezibeleni Talent Development Choir', 87.4, 80),
    row('NWU Serenaders', 85.94, 80.59),
    row('Drakensberg Choristers', 82.17, 81.8),
    row('Northern Cape Choristers', 81.24, 82.08),
    row('Dolce Chorus', 84.6, 75.24),
  ]),
  finals2025('Great Champions', [
    row("His Majesty's Correctional Services Choir", 93.8, 92.98),
    row('Eastern Cape Police Choir', 90.2, 90.38),
    row('Kopano Chorus', 90.1, 86.64),
    row('Thabong Chorus', 86.2, 87.76),
    row('Serumula Performing Arts Academy', 84.5, 85.68),
  ]),
];
