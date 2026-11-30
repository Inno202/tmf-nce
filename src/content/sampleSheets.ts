/**
 * TMF's 2026 prescribed repertoire as published on tmfnce.co.za (song names only, no files).
 * Shown on the Prescribed music page as a sample list until real music is published.
 */
export interface SampleSong { category: string; title: string; composer?: string }

const s = (category: string, title: string, composer?: string): SampleSong => ({ category, title, composer });

export const SAMPLE_SONGS: SampleSong[] = [
  s('Tertiary', 'Qual nuovo terrore'),
  s('Tertiary', 'Credo'),
  s('Tertiary', 'Qui si attenda'),
  s('Tertiary', 'Regina Coeli'),
  s('Tertiary', 'Sanctus e Benedictus'),
  s('Tertiary', 'Torna o bella'),
  s('Tertiary', 'Zauberflöte Finale'),

  s('Advanced', 'Bridal Chorus from the opera Lohengrin', 'Richard Wagner'),
  s('Advanced', 'Dal tuo stellato soglio from the opera Mosè in Egitto', 'Gioachino Antonio Rossini'),
  s('Advanced', 'Deh prendi un dolce amplesso … Serbate o dei custodi … Ah grazie si rendano from La clemenza di Tito', 'W.A. Mozart'),
  s('Advanced', 'O Signore, dal tetto natio (Coro di Crociati e Pellegrini) from the opera I Lombardi', 'G. Verdi'),
  s('Advanced', 'O voto tremendo … Scenda amor from La clemenza di Tito', 'W.A. Mozart'),
  s('Advanced', 'Perché tarda la luna from the opera Turandot', 'Giacomo Puccini'),
  s('Advanced', 'O di Cromwell … A festa from the opera I puritani', 'Vincenzo Bellini'),

  s('Premier', 'Domine Deus'),
  s('Premier', 'Domine Jesu Christe', 'Michael Haydn'),
  s('Premier', 'Fecit, Sicut', 'J.S. Bach'),
  s('Premier', 'Gloria', 'Antonio Salieri'),
  s('Premier', 'Magnificat', 'J.S. Bach'),
  s('Premier', 'Sanctus', 'Antonio Salieri'),
  s('Premier', 'Fuor di queste urne dolenti from the opera Lucio Silla', 'Wolfgang Amadeus Mozart'),
  s('Premier', 'Gloria Patri', 'G.F. Handel'),
  s('Premier', 'Te Deum', 'J.N. Hummel'),
  s('Premier', 'Spargi d’amaro pianto from the opera Lucia di Lammermoor', 'Gaetano Donizetti'),
  s('Premier', 'Domine Deus', 'Giacomo Puccini'),
  s('Premier', 'Dies irae', 'Michael Haydn'),

  s('Great Champions', 'Mass in B minor', 'J.S. Bach'),
];
