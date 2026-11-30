import { useMemo } from 'react';
import { useLive, type Live } from '../lib/data';
import { qCategories, qPublishedSheets } from '../lib/queries';
import type { Category, PieceType, Sheet } from '../lib/types';
import { useContent } from './store';
import { musicVisible } from '../lib/season';

/**
 * Test music: TMF's 2026 Western list as published on tmfnce.co.za, and African pieces from
 * the 2026 elimination line-ups TMF published (song names only, no files). Used by the
 * Prescribed music page, registration and choir details until real music is published.
 */
export interface SampleSong { category: string; title: string; composer?: string; type?: PieceType }

const s = (category: string, title: string, composer?: string): SampleSong => ({ category, title, composer });
const af = (category: string, title: string, composer?: string): SampleSong => ({ category, title, composer, type: 'African' });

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

  af('Tertiary', 'Dinokeng tsa Babelone', 'J.S.P. Motuba'),
  af('Advanced', 'Famban’ Kahle', 'S.J. Khosa'),
  af('Advanced', 'Matimba ya Vuyimbeleri'),
  af('Advanced', 'Amasiko Nezithethe', 'M. Ngxokolo'),
  af('Advanced', 'Ingumangaliso imisebenzi kaThixo', 'M. Ngxokolo'),
  af('Advanced', 'Mintirho ya vulavula', 'S.J. Khosa'),
  af('Advanced', 'Halala Bahumagadi', 'T.L. Tsambo'),
  af('Advanced', 'Malo! Zwo Tshinyala', 'N.G. Mugovhani'),
  af('Advanced', 'Tikoloshe', 'R. Caluza'),
  af('Premier', 'Waza wamuhle Mzansi', 'S. Njeza'),
  af('Premier', 'Lingaze Likutshonele', 'Mohau Mogale'),
  af('Premier', 'Ziyeza Izingqungqulu', 'Mnomiya'),
  af('Premier', 'Dikeledi', 'Mohau Mogale'),
  af('Premier', 'Izikhulu zabantu zibuthene', 'Q. Sibisi'),
  af('Premier', 'A go nne jalo!', 'Mohau Mogale'),
  af('Premier', 'Umthetho', 'S. Njeza'),
  af('Premier', 'Siyakudumisa', 'Q. Sibisi'),
];

const TEST_SEASON = 2026;

/**
 * Published music sheets and categories. While no music is published yet, the test songs
 * fill in, attached to the matching categories (by first word, e.g. "Great Champs").
 */
export function useMusic(): { sheets: Live<Sheet>; cats: Live<Category>; sample: boolean } {
  const raw = useLive<Sheet>(qPublishedSheets(), []);
  const liveCats = useLive<Category>(qCategories(), []);
  const reg = useContent('registration');
  // Only the current season's music, and none once the season has closed.
  const live = useMemo(() => ({ ...raw, data: raw.data.filter(s => musicVisible(s.year, reg)) }), [raw, reg]);
  const sample = !raw.loading && raw.data.length === 0 && musicVisible(TEST_SEASON, reg);
  return useMemo(() => {
    if (!sample) return { sheets: live, cats: liveCats, sample };
    const extra: Category[] = [];
    const idFor = (name: string) => {
      const key = name.split(' ')[0].toLowerCase();
      const found = liveCats.data.find(c => c.name.toLowerCase().startsWith(key)) || extra.find(c => c.name === name);
      if (found) return found.id;
      const c = { id: `sample-${key}`, name, description: '', open: true, order: 100 + extra.length } as Category;
      extra.push(c);
      return c.id;
    };
    const data = SAMPLE_SONGS.map((x, i) => ({ id: `sample-${i}`, title: x.title, composer: x.composer, type: x.type || 'Western', categoryId: idFor(x.category), year: TEST_SEASON, url: '', path: '', size: 0, published: true }) as Sheet);
    return { sheets: { ...live, data }, cats: { ...liveCats, data: [...liveCats.data, ...extra] }, sample };
  }, [sample, live, liveCats]);
}
