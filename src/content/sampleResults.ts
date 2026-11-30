import type { ResultTable } from '../lib/types';

/**
 * Made-up results (invented choirs, random scores) that preview the Results page: the 2026
 * clusters, the league and the National Finals. Shown only while no real results are
 * published, under a 'sample results' notice. Never imported into the database.
 */
export const SAMPLE_RESULTS: ResultTable[] = [
 {
  "id": "sample-1",
  "season": 2026,
  "category": "Advanced",
  "stage": "regional",
  "label": "Cluster 1: Gauteng",
  "qualify": 0,
  "rows": [
   {
    "choir": "Tembisa Chorus",
    "region": "Gauteng",
    "african": 78.6,
    "western": 78.8
   },
   {
    "choir": "Tembisa Choral Society",
    "region": "Gauteng",
    "african": 88.4,
    "western": 81.5
   },
   {
    "choir": "Daveyton Youth Choir",
    "region": "Gauteng",
    "african": 79.7,
    "western": 84.3
   },
   {
    "choir": "Mamelodi Youth Choir",
    "region": "Gauteng",
    "african": 77.0,
    "western": 66.1
   },
   {
    "choir": "Tembisa Voices",
    "region": "Gauteng",
    "african": 73.2,
    "western": 68.5
   },
   {
    "choir": "Soshanguve Community Choir",
    "region": "Gauteng",
    "african": 78.3,
    "western": 73.9
   }
  ],
  "published": true
 },
 {
  "id": "sample-2",
  "season": 2026,
  "category": "Advanced",
  "stage": "regional",
  "label": "Cluster 2: Free State, North West and Northern Cape",
  "qualify": 0,
  "rows": [
   {
    "choir": "Phuthaditjhaba Melodies",
    "region": "Free State",
    "african": 74.7,
    "western": 91.0
   },
   {
    "choir": "Klerksdorp Vocal Ensemble",
    "region": "North West",
    "african": 91.0,
    "western": 78.8
   },
   {
    "choir": "Kimberley Serenaders",
    "region": "Northern Cape",
    "african": 74.5,
    "western": 79.9
   },
   {
    "choir": "Welkom Melodies",
    "region": "Free State",
    "african": 77.4,
    "western": 87.9
   },
   {
    "choir": "Klerksdorp Harmony Singers",
    "region": "North West",
    "african": 87.2,
    "western": 75.2
   },
   {
    "choir": "Kuruman Vocal Ensemble",
    "region": "Northern Cape",
    "african": 68.3,
    "western": 88.3
   }
  ],
  "published": true
 },
 {
  "id": "sample-3",
  "season": 2026,
  "category": "Advanced",
  "stage": "regional",
  "label": "Cluster 3: Mpumalanga, Eswatini and Limpopo",
  "qualify": 0,
  "rows": [
   {
    "choir": "Bushbuckridge Voices",
    "region": "Mpumalanga",
    "african": 76.6,
    "western": 86.1
   },
   {
    "choir": "Siteki Singers",
    "region": "Eswatini",
    "african": 76.0,
    "western": 79.1
   },
   {
    "choir": "Lebowakgomo Youth Choir",
    "region": "Limpopo",
    "african": 89.2,
    "western": 78.0
   },
   {
    "choir": "Mbombela Youth Choir",
    "region": "Mpumalanga",
    "african": 71.6,
    "western": 69.2
   },
   {
    "choir": "Manzini Serenaders",
    "region": "Eswatini",
    "african": 79.1,
    "western": 82.8
   },
   {
    "choir": "Lebowakgomo Singers",
    "region": "Limpopo",
    "african": 69.6,
    "western": 88.1
   }
  ],
  "published": true
 },
 {
  "id": "sample-4",
  "season": 2026,
  "category": "Advanced",
  "stage": "regional",
  "label": "Cluster 4: KwaZulu-Natal, Eastern Cape and Western Cape",
  "qualify": 0,
  "rows": [
   {
    "choir": "Umlazi Community Choir",
    "region": "KwaZulu-Natal",
    "african": 83.5,
    "western": 82.9
   },
   {
    "choir": "Mdantsane Choristers",
    "region": "Eastern Cape",
    "african": 76.1,
    "western": 91.0
   },
   {
    "choir": "Paarl Community Choir",
    "region": "Western Cape",
    "african": 78.5,
    "western": 78.0
   },
   {
    "choir": "Ulundi Vocal Ensemble",
    "region": "KwaZulu-Natal",
    "african": 71.1,
    "western": 86.8
   },
   {
    "choir": "Mthatha Harmony Singers",
    "region": "Eastern Cape",
    "african": 69.7,
    "western": 88.1
   },
   {
    "choir": "Gugulethu Choristers",
    "region": "Western Cape",
    "african": 89.2,
    "western": 75.0
   }
  ],
  "published": true
 },
 {
  "id": "sample-5",
  "season": 2026,
  "category": "Advanced",
  "stage": "regional",
  "label": "Cluster 5: Botswana, Lesotho and Zimbabwe",
  "qualify": 0,
  "rows": [
   {
    "choir": "Gaborone Melodies",
    "region": "Botswana",
    "african": 83.3,
    "western": 77.7
   },
   {
    "choir": "Teyateyaneng Vocal Ensemble",
    "region": "Lesotho",
    "african": 79.9,
    "western": 88.7
   },
   {
    "choir": "Gweru Chorus",
    "region": "Zimbabwe",
    "african": 77.4,
    "western": 86.3
   },
   {
    "choir": "Francistown Serenaders",
    "region": "Botswana",
    "african": 83.9,
    "western": 90.1
   },
   {
    "choir": "Teyateyaneng Singers",
    "region": "Lesotho",
    "african": 89.0,
    "western": 70.6
   },
   {
    "choir": "Gweru Serenaders",
    "region": "Zimbabwe",
    "african": 78.0,
    "western": 67.6
   }
  ],
  "published": true
 },
 {
  "id": "sample-6",
  "season": 2026,
  "category": "Advanced",
  "stage": "league",
  "label": "All clusters",
  "qualify": 10,
  "rows": [
   {
    "choir": "Tembisa Chorus",
    "region": "Gauteng",
    "african": 78.6,
    "western": 78.8
   },
   {
    "choir": "Tembisa Choral Society",
    "region": "Gauteng",
    "african": 88.4,
    "western": 81.5
   },
   {
    "choir": "Daveyton Youth Choir",
    "region": "Gauteng",
    "african": 79.7,
    "western": 84.3
   },
   {
    "choir": "Mamelodi Youth Choir",
    "region": "Gauteng",
    "african": 77.0,
    "western": 66.1
   },
   {
    "choir": "Tembisa Voices",
    "region": "Gauteng",
    "african": 73.2,
    "western": 68.5
   },
   {
    "choir": "Soshanguve Community Choir",
    "region": "Gauteng",
    "african": 78.3,
    "western": 73.9
   },
   {
    "choir": "Phuthaditjhaba Melodies",
    "region": "Free State",
    "african": 74.7,
    "western": 91.0
   },
   {
    "choir": "Klerksdorp Vocal Ensemble",
    "region": "North West",
    "african": 91.0,
    "western": 78.8
   },
   {
    "choir": "Kimberley Serenaders",
    "region": "Northern Cape",
    "african": 74.5,
    "western": 79.9
   },
   {
    "choir": "Welkom Melodies",
    "region": "Free State",
    "african": 77.4,
    "western": 87.9
   },
   {
    "choir": "Klerksdorp Harmony Singers",
    "region": "North West",
    "african": 87.2,
    "western": 75.2
   },
   {
    "choir": "Kuruman Vocal Ensemble",
    "region": "Northern Cape",
    "african": 68.3,
    "western": 88.3
   },
   {
    "choir": "Bushbuckridge Voices",
    "region": "Mpumalanga",
    "african": 76.6,
    "western": 86.1
   },
   {
    "choir": "Siteki Singers",
    "region": "Eswatini",
    "african": 76.0,
    "western": 79.1
   },
   {
    "choir": "Lebowakgomo Youth Choir",
    "region": "Limpopo",
    "african": 89.2,
    "western": 78.0
   },
   {
    "choir": "Mbombela Youth Choir",
    "region": "Mpumalanga",
    "african": 71.6,
    "western": 69.2
   },
   {
    "choir": "Manzini Serenaders",
    "region": "Eswatini",
    "african": 79.1,
    "western": 82.8
   },
   {
    "choir": "Lebowakgomo Singers",
    "region": "Limpopo",
    "african": 69.6,
    "western": 88.1
   },
   {
    "choir": "Umlazi Community Choir",
    "region": "KwaZulu-Natal",
    "african": 83.5,
    "western": 82.9
   },
   {
    "choir": "Mdantsane Choristers",
    "region": "Eastern Cape",
    "african": 76.1,
    "western": 91.0
   },
   {
    "choir": "Paarl Community Choir",
    "region": "Western Cape",
    "african": 78.5,
    "western": 78.0
   },
   {
    "choir": "Ulundi Vocal Ensemble",
    "region": "KwaZulu-Natal",
    "african": 71.1,
    "western": 86.8
   },
   {
    "choir": "Mthatha Harmony Singers",
    "region": "Eastern Cape",
    "african": 69.7,
    "western": 88.1
   },
   {
    "choir": "Gugulethu Choristers",
    "region": "Western Cape",
    "african": 89.2,
    "western": 75.0
   },
   {
    "choir": "Gaborone Melodies",
    "region": "Botswana",
    "african": 83.3,
    "western": 77.7
   },
   {
    "choir": "Teyateyaneng Vocal Ensemble",
    "region": "Lesotho",
    "african": 79.9,
    "western": 88.7
   },
   {
    "choir": "Gweru Chorus",
    "region": "Zimbabwe",
    "african": 77.4,
    "western": 86.3
   },
   {
    "choir": "Francistown Serenaders",
    "region": "Botswana",
    "african": 83.9,
    "western": 90.1
   },
   {
    "choir": "Teyateyaneng Singers",
    "region": "Lesotho",
    "african": 89.0,
    "western": 70.6
   },
   {
    "choir": "Gweru Serenaders",
    "region": "Zimbabwe",
    "african": 78.0,
    "western": 67.6
   }
  ],
  "published": true
 },
 {
  "id": "sample-7",
  "season": 2026,
  "category": "Advanced",
  "stage": "finals",
  "label": "Ellis Park Arena",
  "qualify": 0,
  "rows": [
   {
    "choir": "Francistown Serenaders",
    "region": "Botswana",
    "african": 82.8,
    "western": 87.0
   },
   {
    "choir": "Tembisa Choral Society",
    "region": "Gauteng",
    "african": 79.7,
    "western": 91.5
   },
   {
    "choir": "Klerksdorp Vocal Ensemble",
    "region": "North West",
    "african": 85.4,
    "western": 86.1
   },
   {
    "choir": "Teyateyaneng Vocal Ensemble",
    "region": "Lesotho",
    "african": 78.3,
    "western": 78.0
   },
   {
    "choir": "Lebowakgomo Youth Choir",
    "region": "Limpopo",
    "african": 88.5,
    "western": 94.8
   },
   {
    "choir": "Mdantsane Choristers",
    "region": "Eastern Cape",
    "african": 79.5,
    "western": 92.3
   },
   {
    "choir": "Umlazi Community Choir",
    "region": "KwaZulu-Natal",
    "african": 82.5,
    "western": 89.2
   },
   {
    "choir": "Phuthaditjhaba Melodies",
    "region": "Free State",
    "african": 91.5,
    "western": 95.2
   },
   {
    "choir": "Welkom Melodies",
    "region": "Free State",
    "african": 90.0,
    "western": 89.4
   },
   {
    "choir": "Gugulethu Choristers",
    "region": "Western Cape",
    "african": 80.8,
    "western": 83.6
   }
  ],
  "published": true
 },
 {
  "id": "sample-8",
  "season": 2026,
  "category": "Premier",
  "stage": "regional",
  "label": "Cluster 1: Gauteng",
  "qualify": 0,
  "rows": [
   {
    "choir": "Mamelodi Serenaders",
    "region": "Gauteng",
    "african": 87.3,
    "western": 73.2
   },
   {
    "choir": "Atteridgeville Singers",
    "region": "Gauteng",
    "african": 84.1,
    "western": 93.0
   },
   {
    "choir": "Kagiso Voices",
    "region": "Gauteng",
    "african": 80.0,
    "western": 73.8
   },
   {
    "choir": "Vosloorus Youth Choir",
    "region": "Gauteng",
    "african": 77.3,
    "western": 79.9
   },
   {
    "choir": "Vosloorus Choristers",
    "region": "Gauteng",
    "african": 89.4,
    "western": 79.0
   }
  ],
  "published": true
 },
 {
  "id": "sample-9",
  "season": 2026,
  "category": "Premier",
  "stage": "regional",
  "label": "Cluster 2: Free State, North West and Northern Cape",
  "qualify": 0,
  "rows": [
   {
    "choir": "Botshabelo Vocal Ensemble",
    "region": "Free State",
    "african": 91.3,
    "western": 71.2
   },
   {
    "choir": "Klerksdorp Community Choir",
    "region": "North West",
    "african": 78.5,
    "western": 88.5
   },
   {
    "choir": "Kimberley Harmony Singers",
    "region": "Northern Cape",
    "african": 82.2,
    "western": 77.9
   },
   {
    "choir": "Welkom Singers",
    "region": "Free State",
    "african": 77.8,
    "western": 72.9
   },
   {
    "choir": "Taung Youth Choir",
    "region": "North West",
    "african": 84.8,
    "western": 74.1
   }
  ],
  "published": true
 },
 {
  "id": "sample-10",
  "season": 2026,
  "category": "Premier",
  "stage": "regional",
  "label": "Cluster 3: Mpumalanga, Eswatini and Limpopo",
  "qualify": 0,
  "rows": [
   {
    "choir": "Emalahleni Vocal Ensemble",
    "region": "Mpumalanga",
    "african": 85.0,
    "western": 81.0
   },
   {
    "choir": "Manzini Community Choir",
    "region": "Eswatini",
    "african": 87.1,
    "western": 83.1
   },
   {
    "choir": "Polokwane Choral Society",
    "region": "Limpopo",
    "african": 85.5,
    "western": 74.2
   },
   {
    "choir": "Mbombela Singers",
    "region": "Mpumalanga",
    "african": 90.8,
    "western": 85.4
   },
   {
    "choir": "Mbabane Serenaders",
    "region": "Eswatini",
    "african": 86.3,
    "western": 70.5
   }
  ],
  "published": true
 },
 {
  "id": "sample-11",
  "season": 2026,
  "category": "Premier",
  "stage": "regional",
  "label": "Cluster 4: KwaZulu-Natal, Eastern Cape and Western Cape",
  "qualify": 0,
  "rows": [
   {
    "choir": "Pietermaritzburg Choristers",
    "region": "KwaZulu-Natal",
    "african": 91.5,
    "western": 73.3
   },
   {
    "choir": "Gqeberha Vocal Ensemble",
    "region": "Eastern Cape",
    "african": 76.5,
    "western": 82.8
   },
   {
    "choir": "Khayelitsha Vocal Ensemble",
    "region": "Western Cape",
    "african": 77.3,
    "western": 78.3
   },
   {
    "choir": "Newcastle Singers",
    "region": "KwaZulu-Natal",
    "african": 81.9,
    "western": 88.7
   },
   {
    "choir": "Butterworth Melodies",
    "region": "Eastern Cape",
    "african": 81.2,
    "western": 77.8
   }
  ],
  "published": true
 },
 {
  "id": "sample-12",
  "season": 2026,
  "category": "Premier",
  "stage": "regional",
  "label": "Cluster 5: Botswana, Lesotho and Zimbabwe",
  "qualify": 0,
  "rows": [
   {
    "choir": "Francistown Singers",
    "region": "Botswana",
    "african": 72.9,
    "western": 89.1
   },
   {
    "choir": "Teyateyaneng Voices",
    "region": "Lesotho",
    "african": 90.3,
    "western": 75.6
   },
   {
    "choir": "Bulawayo Singers",
    "region": "Zimbabwe",
    "african": 85.5,
    "western": 79.8
   },
   {
    "choir": "Serowe Chorale",
    "region": "Botswana",
    "african": 93.1,
    "western": 78.4
   },
   {
    "choir": "Maseru Chorus",
    "region": "Lesotho",
    "african": 83.5,
    "western": 83.7
   }
  ],
  "published": true
 },
 {
  "id": "sample-13",
  "season": 2026,
  "category": "Premier",
  "stage": "league",
  "label": "All clusters",
  "qualify": 10,
  "rows": [
   {
    "choir": "Mamelodi Serenaders",
    "region": "Gauteng",
    "african": 87.3,
    "western": 73.2
   },
   {
    "choir": "Atteridgeville Singers",
    "region": "Gauteng",
    "african": 84.1,
    "western": 93.0
   },
   {
    "choir": "Kagiso Voices",
    "region": "Gauteng",
    "african": 80.0,
    "western": 73.8
   },
   {
    "choir": "Vosloorus Youth Choir",
    "region": "Gauteng",
    "african": 77.3,
    "western": 79.9
   },
   {
    "choir": "Vosloorus Choristers",
    "region": "Gauteng",
    "african": 89.4,
    "western": 79.0
   },
   {
    "choir": "Botshabelo Vocal Ensemble",
    "region": "Free State",
    "african": 91.3,
    "western": 71.2
   },
   {
    "choir": "Klerksdorp Community Choir",
    "region": "North West",
    "african": 78.5,
    "western": 88.5
   },
   {
    "choir": "Kimberley Harmony Singers",
    "region": "Northern Cape",
    "african": 82.2,
    "western": 77.9
   },
   {
    "choir": "Welkom Singers",
    "region": "Free State",
    "african": 77.8,
    "western": 72.9
   },
   {
    "choir": "Taung Youth Choir",
    "region": "North West",
    "african": 84.8,
    "western": 74.1
   },
   {
    "choir": "Emalahleni Vocal Ensemble",
    "region": "Mpumalanga",
    "african": 85.0,
    "western": 81.0
   },
   {
    "choir": "Manzini Community Choir",
    "region": "Eswatini",
    "african": 87.1,
    "western": 83.1
   },
   {
    "choir": "Polokwane Choral Society",
    "region": "Limpopo",
    "african": 85.5,
    "western": 74.2
   },
   {
    "choir": "Mbombela Singers",
    "region": "Mpumalanga",
    "african": 90.8,
    "western": 85.4
   },
   {
    "choir": "Mbabane Serenaders",
    "region": "Eswatini",
    "african": 86.3,
    "western": 70.5
   },
   {
    "choir": "Pietermaritzburg Choristers",
    "region": "KwaZulu-Natal",
    "african": 91.5,
    "western": 73.3
   },
   {
    "choir": "Gqeberha Vocal Ensemble",
    "region": "Eastern Cape",
    "african": 76.5,
    "western": 82.8
   },
   {
    "choir": "Khayelitsha Vocal Ensemble",
    "region": "Western Cape",
    "african": 77.3,
    "western": 78.3
   },
   {
    "choir": "Newcastle Singers",
    "region": "KwaZulu-Natal",
    "african": 81.9,
    "western": 88.7
   },
   {
    "choir": "Butterworth Melodies",
    "region": "Eastern Cape",
    "african": 81.2,
    "western": 77.8
   },
   {
    "choir": "Francistown Singers",
    "region": "Botswana",
    "african": 72.9,
    "western": 89.1
   },
   {
    "choir": "Teyateyaneng Voices",
    "region": "Lesotho",
    "african": 90.3,
    "western": 75.6
   },
   {
    "choir": "Bulawayo Singers",
    "region": "Zimbabwe",
    "african": 85.5,
    "western": 79.8
   },
   {
    "choir": "Serowe Chorale",
    "region": "Botswana",
    "african": 93.1,
    "western": 78.4
   },
   {
    "choir": "Maseru Chorus",
    "region": "Lesotho",
    "african": 83.5,
    "western": 83.7
   }
  ],
  "published": true
 },
 {
  "id": "sample-14",
  "season": 2026,
  "category": "Premier",
  "stage": "finals",
  "label": "Ellis Park Arena",
  "qualify": 0,
  "rows": [
   {
    "choir": "Mbombela Singers",
    "region": "Mpumalanga",
    "african": 87.7,
    "western": 80.0
   },
   {
    "choir": "Serowe Chorale",
    "region": "Botswana",
    "african": 90.9,
    "western": 88.0
   },
   {
    "choir": "Newcastle Singers",
    "region": "KwaZulu-Natal",
    "african": 88.2,
    "western": 81.9
   },
   {
    "choir": "Manzini Community Choir",
    "region": "Eswatini",
    "african": 83.3,
    "western": 82.8
   },
   {
    "choir": "Vosloorus Choristers",
    "region": "Gauteng",
    "african": 88.0,
    "western": 79.8
   },
   {
    "choir": "Maseru Chorus",
    "region": "Lesotho",
    "african": 82.7,
    "western": 95.2
   },
   {
    "choir": "Klerksdorp Community Choir",
    "region": "North West",
    "african": 81.1,
    "western": 90.3
   },
   {
    "choir": "Emalahleni Vocal Ensemble",
    "region": "Mpumalanga",
    "african": 91.7,
    "western": 91.0
   },
   {
    "choir": "Teyateyaneng Voices",
    "region": "Lesotho",
    "african": 81.3,
    "western": 89.3
   },
   {
    "choir": "Bulawayo Singers",
    "region": "Zimbabwe",
    "african": 87.1,
    "western": 83.0
   }
  ],
  "published": true
 },
 {
  "id": "sample-15",
  "season": 2026,
  "category": "Tertiary",
  "stage": "regional",
  "label": "Cluster 1: Gauteng",
  "qualify": 0,
  "rows": [
   {
    "choir": "Tembisa Melodies",
    "region": "Gauteng",
    "african": 88.2,
    "western": 68.2
   },
   {
    "choir": "Soshanguve Vocal Ensemble",
    "region": "Gauteng",
    "african": 86.5,
    "western": 87.5
   },
   {
    "choir": "Kagiso Vocal Ensemble",
    "region": "Gauteng",
    "african": 89.1,
    "western": 65.5
   }
  ],
  "published": true
 },
 {
  "id": "sample-16",
  "season": 2026,
  "category": "Tertiary",
  "stage": "regional",
  "label": "Cluster 2: Free State, North West and Northern Cape",
  "qualify": 0,
  "rows": [
   {
    "choir": "Thaba Nchu Harmony Singers",
    "region": "Free State",
    "african": 72.1,
    "western": 66.4
   },
   {
    "choir": "Klerksdorp Chorus",
    "region": "North West",
    "african": 84.3,
    "western": 79.8
   },
   {
    "choir": "Upington Serenaders",
    "region": "Northern Cape",
    "african": 80.0,
    "western": 88.0
   }
  ],
  "published": true
 },
 {
  "id": "sample-17",
  "season": 2026,
  "category": "Tertiary",
  "stage": "regional",
  "label": "Cluster 3: Mpumalanga, Eswatini and Limpopo",
  "qualify": 0,
  "rows": [
   {
    "choir": "KwaMhlanga Youth Choir",
    "region": "Mpumalanga",
    "african": 69.6,
    "western": 76.0
   },
   {
    "choir": "Siteki Voices",
    "region": "Eswatini",
    "african": 81.8,
    "western": 86.4
   },
   {
    "choir": "Giyani Vocal Ensemble",
    "region": "Limpopo",
    "african": 71.6,
    "western": 85.2
   }
  ],
  "published": true
 },
 {
  "id": "sample-18",
  "season": 2026,
  "category": "Tertiary",
  "stage": "regional",
  "label": "Cluster 4: KwaZulu-Natal, Eastern Cape and Western Cape",
  "qualify": 0,
  "rows": [
   {
    "choir": "Umlazi Serenaders",
    "region": "KwaZulu-Natal",
    "african": 82.6,
    "western": 86.8
   },
   {
    "choir": "Mdantsane Serenaders",
    "region": "Eastern Cape",
    "african": 72.6,
    "western": 82.9
   },
   {
    "choir": "Khayelitsha Melodies",
    "region": "Western Cape",
    "african": 84.0,
    "western": 72.3
   }
  ],
  "published": true
 },
 {
  "id": "sample-19",
  "season": 2026,
  "category": "Tertiary",
  "stage": "regional",
  "label": "Cluster 5: Botswana, Lesotho and Zimbabwe",
  "qualify": 0,
  "rows": [
   {
    "choir": "Gaborone Choristers",
    "region": "Botswana",
    "african": 88.9,
    "western": 69.1
   },
   {
    "choir": "Maseru Serenaders",
    "region": "Lesotho",
    "african": 89.9,
    "western": 68.2
   },
   {
    "choir": "Bulawayo Voices",
    "region": "Zimbabwe",
    "african": 65.0,
    "western": 77.6
   }
  ],
  "published": true
 },
 {
  "id": "sample-20",
  "season": 2026,
  "category": "Tertiary",
  "stage": "league",
  "label": "All clusters",
  "qualify": 5,
  "rows": [
   {
    "choir": "Tembisa Melodies",
    "region": "Gauteng",
    "african": 88.2,
    "western": 68.2
   },
   {
    "choir": "Soshanguve Vocal Ensemble",
    "region": "Gauteng",
    "african": 86.5,
    "western": 87.5
   },
   {
    "choir": "Kagiso Vocal Ensemble",
    "region": "Gauteng",
    "african": 89.1,
    "western": 65.5
   },
   {
    "choir": "Thaba Nchu Harmony Singers",
    "region": "Free State",
    "african": 72.1,
    "western": 66.4
   },
   {
    "choir": "Klerksdorp Chorus",
    "region": "North West",
    "african": 84.3,
    "western": 79.8
   },
   {
    "choir": "Upington Serenaders",
    "region": "Northern Cape",
    "african": 80.0,
    "western": 88.0
   },
   {
    "choir": "KwaMhlanga Youth Choir",
    "region": "Mpumalanga",
    "african": 69.6,
    "western": 76.0
   },
   {
    "choir": "Siteki Voices",
    "region": "Eswatini",
    "african": 81.8,
    "western": 86.4
   },
   {
    "choir": "Giyani Vocal Ensemble",
    "region": "Limpopo",
    "african": 71.6,
    "western": 85.2
   },
   {
    "choir": "Umlazi Serenaders",
    "region": "KwaZulu-Natal",
    "african": 82.6,
    "western": 86.8
   },
   {
    "choir": "Mdantsane Serenaders",
    "region": "Eastern Cape",
    "african": 72.6,
    "western": 82.9
   },
   {
    "choir": "Khayelitsha Melodies",
    "region": "Western Cape",
    "african": 84.0,
    "western": 72.3
   },
   {
    "choir": "Gaborone Choristers",
    "region": "Botswana",
    "african": 88.9,
    "western": 69.1
   },
   {
    "choir": "Maseru Serenaders",
    "region": "Lesotho",
    "african": 89.9,
    "western": 68.2
   },
   {
    "choir": "Bulawayo Voices",
    "region": "Zimbabwe",
    "african": 65.0,
    "western": 77.6
   }
  ],
  "published": true
 },
 {
  "id": "sample-21",
  "season": 2026,
  "category": "Tertiary",
  "stage": "finals",
  "label": "Ellis Park Arena",
  "qualify": 0,
  "rows": [
   {
    "choir": "Soshanguve Vocal Ensemble",
    "region": "Gauteng",
    "african": 88.7,
    "western": 95.5
   },
   {
    "choir": "Umlazi Serenaders",
    "region": "KwaZulu-Natal",
    "african": 83.4,
    "western": 85.6
   },
   {
    "choir": "Siteki Voices",
    "region": "Eswatini",
    "african": 80.3,
    "western": 85.5
   },
   {
    "choir": "Upington Serenaders",
    "region": "Northern Cape",
    "african": 84.8,
    "western": 92.0
   },
   {
    "choir": "Klerksdorp Chorus",
    "region": "North West",
    "african": 89.9,
    "western": 91.9
   }
  ],
  "published": true
 },
 {
  "id": "sample-22",
  "season": 2026,
  "category": "Great Champions",
  "stage": "finals",
  "label": "Ellis Park Arena",
  "qualify": 0,
  "rows": [
   {
    "choir": "Daveyton Melodies",
    "region": "Gauteng",
    "african": 94.2,
    "western": 87.0
   },
   {
    "choir": "Soshanguve Melodies",
    "region": "Gauteng",
    "african": 91.0,
    "western": 89.4
   },
   {
    "choir": "Newcastle Chorale",
    "region": "KwaZulu-Natal",
    "african": 96.3,
    "western": 91.7
   },
   {
    "choir": "Thohoyandou Choristers",
    "region": "Limpopo",
    "african": 84.5,
    "western": 95.3
   },
   {
    "choir": "Atteridgeville Singers",
    "region": "Gauteng",
    "african": 94.7,
    "western": 94.7
   }
  ],
  "published": true
 },
 {
  "id": "sample-23",
  "season": 2026,
  "category": "Interdenominational",
  "stage": "finals",
  "label": "Ellis Park Arena",
  "qualify": 0,
  "rows": [
   {
    "choir": "Zion Apostolic Choir",
    "region": "Eastern Cape",
    "african": 88.8,
    "western": 81.4
   },
   {
    "choir": "Grace Methodist Choir",
    "region": "Free State",
    "african": 84.0,
    "western": 92.5
   },
   {
    "choir": "Grace Catholic Choir",
    "region": "Free State",
    "african": 91.8,
    "western": 91.4
   },
   {
    "choir": "Emmanuel Apostolic Choir",
    "region": "Limpopo",
    "african": 92.2,
    "western": 80.0
   },
   {
    "choir": "Zion Lutheran Choir",
    "region": "Free State",
    "african": 82.4,
    "western": 83.8
   }
  ],
  "published": true
 }
];
