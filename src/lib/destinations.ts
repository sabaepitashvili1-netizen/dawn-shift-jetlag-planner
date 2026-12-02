export interface DestinationPalette {
  accent: string;
  accentHover: string;
  accentSoft: string;
  bgStart: string;
  bgEnd: string;
  overlayTint: string;
}

export interface DestinationVisual {
  cityId: string;
  cityName: string;
  cityNameKa: string;
  code: string;
  photo: string;
  tagline: string;
  taglineKa: string;
  palette: DestinationPalette;
}

export const DEFAULT_DESTINATION_PALETTE: DestinationPalette = {
  accent: '#E8A24A',
  accentHover: '#DC9338',
  accentSoft: '#FFE3CC',
  bgStart: '#FFE3CC',
  bgEnd: '#DCE9F5',
  overlayTint: 'rgba(31, 42, 68, 0.35)',
};

export const DESTINATION_VISUALS: DestinationVisual[] = [
  {
    cityId: 'tokyo',
    cityName: 'Tokyo',
    cityNameKa: 'ტოკიო',
    code: 'HND',
    photo: '/assets/aistudio/tokyo_075df44a.png',
    tagline: "Tokyo is waiting. Let's get you there rested.",
    taglineKa: 'ტოკიო გელოდებათ. ჩავიდეთ დასვენებული.',
    palette: {
      accent: '#E99EB2',
      accentHover: '#DC889F',
      accentSoft: '#FCE6ED',
      bgStart: '#FBE5EC',
      bgEnd: '#DCE9F5',
      overlayTint: 'rgba(66, 31, 48, 0.36)',
    },
  },
  {
    cityId: 'dubai',
    cityName: 'Dubai',
    cityNameKa: 'დუბაი',
    code: 'DXB',
    photo: '/assets/aistudio/dubai_3b2baba4.png',
    tagline: 'Golden morning light over Dubai awaits you.',
    taglineKa: 'დუბაის ოქროსფერი დილა გელოდებათ.',
    palette: {
      accent: '#EAB352',
      accentHover: '#DC9F38',
      accentSoft: '#FDECD0',
      bgStart: '#FCE7C8',
      bgEnd: '#F5EAD8',
      overlayTint: 'rgba(56, 38, 18, 0.34)',
    },
  },
  {
    cityId: 'new-york',
    cityName: 'New York',
    cityNameKa: 'ნიუ-იორკი',
    code: 'JFK',
    photo: '/assets/aistudio/newyork_41a0130b.png',
    tagline: 'Step onto New York avenues with clear morning energy.',
    taglineKa: 'შეაბიჯეთ ნიუ-იორკის დილაში მხნე ენერგიით.',
    palette: {
      accent: '#9BC1E6',
      accentHover: '#82AFDC',
      accentSoft: '#E2EFFA',
      bgStart: '#DCECF9',
      bgEnd: '#FFE7D4',
      overlayTint: 'rgba(24, 39, 64, 0.38)',
    },
  },
  {
    cityId: 'london',
    cityName: 'London',
    cityNameKa: 'ლონდონი',
    code: 'LHR',
    photo: '/assets/aistudio/london_dd9c6e79.png',
    tagline: 'Misty London mornings feel gentler on a steady clock.',
    taglineKa: 'ნისლიანი ლონდონის დილა მშვიდი რიტმით იწყება.',
    palette: {
      accent: '#B0C2D6',
      accentHover: '#99B0CA',
      accentSoft: '#E5ECF4',
      bgStart: '#DFE7F0',
      bgEnd: '#EFECE6',
      overlayTint: 'rgba(28, 37, 52, 0.4)',
    },
  },
  {
    cityId: 'bangkok',
    cityName: 'Bangkok',
    cityNameKa: 'ბანგკოკი',
    code: 'BKK',
    photo: '/assets/aistudio/bankok_0a2c9008.png',
    tagline: 'Arrive in Bangkok ready for riverfront dawn light.',
    taglineKa: 'ჩაფრინდით ბანგკოკში განთიადისთვის მზად.',
    palette: {
      accent: '#ECA954',
      accentHover: '#DF973C',
      accentSoft: '#FDE8CE',
      bgStart: '#FDE4C6',
      bgEnd: '#DCE9F5',
      overlayTint: 'rgba(52, 34, 18, 0.34)',
    },
  },
  {
    cityId: 'istanbul',
    cityName: 'Istanbul',
    cityNameKa: 'სტამბოლი',
    code: 'IST',
    photo: '/assets/aistudio/instambul_8f829a9b.png',
    tagline: 'Wake smoothly to Bosphorus sunrise light in Istanbul.',
    taglineKa: 'გაიღვიძეთ სტამბოლში ბოსფორის აისთან ერთად.',
    palette: {
      accent: '#E2AC78',
      accentHover: '#D4975F',
      accentSoft: '#FCEAD9',
      bgStart: '#FCE5CF',
      bgEnd: '#D8E7F2',
      overlayTint: 'rgba(42, 34, 38, 0.34)',
    },
  },
  {
    cityId: 'singapore',
    cityName: 'Singapore',
    cityNameKa: 'სინგაპური',
    code: 'SIN',
    photo: '/assets/aistudio/singapore_eb3b2355.png',
    tagline: 'Meet Singapore’s warm waterfront morning well-rested.',
    taglineKa: 'შეხვდით სინგაპურის თბილ დილას დასვენებული.',
    palette: {
      accent: '#9BCEB0',
      accentHover: '#84BE9C',
      accentSoft: '#E2F2E8',
      bgStart: '#E2F0E7',
      bgEnd: '#FFE5CF',
      overlayTint: 'rgba(24, 44, 38, 0.34)',
    },
  },
  {
    cityId: 'sydney',
    cityName: 'Sydney',
    cityNameKa: 'სიდნეი',
    code: 'SYD',
    photo: '/assets/aistudio/sidney_11effa7c.png',
    tagline: 'Harbour sunrise in Sydney is even brighter when rested.',
    taglineKa: 'სიდნეის ყურის აისი დასვენებულზე უფრო ნათელია.',
    palette: {
      accent: '#EDA182',
      accentHover: '#E08C6A',
      accentSoft: '#FDE5DB',
      bgStart: '#FDE3D7',
      bgEnd: '#D9E8F6',
      overlayTint: 'rgba(44, 31, 36, 0.34)',
    },
  },
  {
    cityId: 'los-angeles',
    cityName: 'Los Angeles',
    cityNameKa: 'ლოს-ანჯელესი',
    code: 'LAX',
    photo: '/assets/aistudio/los_angeles_00189063.png',
    tagline: 'Touch down in Los Angeles aligned with Pacific dusk.',
    taglineKa: 'დაეშვით ლოს-ანჯელესში წყნარი ოკეანის რიტმით.',
    palette: {
      accent: '#ECA06B',
      accentHover: '#DF8B50',
      accentSoft: '#FDE4D3',
      bgStart: '#FDE1CC',
      bgEnd: '#EAE3F2',
      overlayTint: 'rgba(48, 30, 28, 0.34)',
    },
  },
  {
    cityId: 'frankfurt',
    cityName: 'Frankfurt',
    cityNameKa: 'ფრანკფურტი',
    code: 'FRA',
    photo: '/assets/aistudio/frankfurt_22ea77ba.png',
    tagline: 'Ease into Frankfurt’s calm river morning on schedule.',
    taglineKa: 'შეეგებეთ ფრანკფურტის მშვიდ დილას ზუსტ დროზე.',
    palette: {
      accent: '#E5AA63',
      accentHover: '#D6964B',
      accentSoft: '#FCEAD3',
      bgStart: '#FAE6CE',
      bgEnd: '#DFE9F3',
      overlayTint: 'rgba(36, 36, 44, 0.34)',
    },
  },
];

export function getDestinationVisual(cityId?: string | null): DestinationVisual | null {
  if (!cityId) return null;
  return DESTINATION_VISUALS.find((d) => d.cityId === cityId) || null;
}

export function getDestinationPalette(cityId?: string | null): DestinationPalette {
  return getDestinationVisual(cityId)?.palette ?? DEFAULT_DESTINATION_PALETTE;
}
