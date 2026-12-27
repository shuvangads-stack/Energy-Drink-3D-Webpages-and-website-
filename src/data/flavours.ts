export interface FlavourSpec {
  id: 'blood-orange' | 'yuzu' | 'berry' | 'mango';
  index: number;
  navLabel: string;
  name: string;
  shortName: string;
  worldTitle: string;
  headline: string;
  subcopy: string;
  story: string;
  backdropImage: string;
  backdropAlt: string;
  /** Desktop horizontal alignment of editorial text; 3D can sits opposite */
  copySide: 'left' | 'right';
  palette: {
    bgTop: string;
    bgBottom: string;
    accent: string;
    accentDeep: string;
    accentSoft: string;
    ink: string;
    inkMuted: string;
    rimLight: string;
    fillLight: string;
    canPrimary: string;
    canSecondary: string;
    canText: string;
    canAccent: string;
    canStrip: string;
  };
  metrics: {
    caffeineMg: number;
    sugarG: number;
    calories: number;
    volumeMl: number;
    vitaminCPct: number;
    vitaminB12Pct: number;
    electrolytesMg: number;
  };
  tasting: {
    tartness: number; // 1-10
    sweetness: number; // 1-10
    sparkle: number; // 1-10
  };
  botanicals: string[];
  servingNote: string;
}

export const FLAVOURS: FlavourSpec[] = [
  {
    id: 'blood-orange',
    index: 0,
    navLabel: 'Blood Orange',
    name: 'Blood Orange Blitz',
    shortName: 'Blood Orange',
    worldTitle: 'Sun-Baked Sicilian Citrus',
    headline: 'Squeezed heat. Zero crash.',
    subcopy: 'Sicilian blood orange peel, cold-pressed ginger bite, and crisp green tea lift.',
    story:
      'Picked for ruby depth and sharp zest oil, then carbonated fine for a bright bite that wakes up slow mornings without syrup weight.',
    backdropImage: '/src/assets/images/world_blood_orange_1798368405593.jpg',
    backdropAlt: 'Fresh sliced Sicilian blood oranges with curling zest peels and clear ice cubes',
    copySide: 'left',
    palette: {
      bgTop: '#FFF3E8',
      bgBottom: '#FFD7BA',
      accent: '#E03A00',
      accentDeep: '#8F1900',
      accentSoft: '#FFE3D1',
      ink: '#280D05',
      inkMuted: '#6D3521',
      rimLight: '#FF6B2B',
      fillLight: '#FFD2B8',
      canPrimary: '#E83214',
      canSecondary: '#FF6A00',
      canText: '#FFF8F0',
      canAccent: '#FFD566',
      canStrip: '#6B0C05',
    },
    metrics: {
      caffeineMg: 120,
      sugarG: 0,
      calories: 15,
      volumeMl: 330,
      vitaminCPct: 120,
      vitaminB12Pct: 160,
      electrolytesMg: 240,
    },
    tasting: {
      tartness: 8,
      sweetness: 4,
      sparkle: 9,
    },
    botanicals: ['Blood orange peel', 'Cold-pressed ginger', 'Green tea extract', 'Vitamins B6 & C'],
    servingNote: 'Best over a single clear cube at 4°C.',
  },
  {
    id: 'yuzu',
    index: 1,
    navLabel: 'Yuzu',
    name: 'Yuzu Electric',
    shortName: 'Yuzu Electric',
    worldTitle: 'High-Key Greenhouse Citrus',
    headline: 'Bright enough to blink twice.',
    subcopy: 'Japanese yuzu lemon, crushed Makrut lime leaf, and crisp vitamin B-complex.',
    story:
      'Fragrant citrus rind meets garden-cut lime leaf over razor-clean bubbles. Built for deep work sessions when coffee feels too heavy.',
    backdropImage: '/src/assets/images/world_yuzu_electric_1798368406132.jpg',
    backdropAlt: 'Halved Japanese yuzu lemons, green lime wheels, mint sprigs, and sparkling ice',
    copySide: 'right',
    palette: {
      bgTop: '#F5FEE2',
      bgBottom: '#DBF599',
      accent: '#3F7D00',
      accentDeep: '#1E3F00',
      accentSoft: '#E9F9BF',
      ink: '#152905',
      inkMuted: '#3E5B1E',
      rimLight: '#A8F000',
      fillLight: '#E8FFBA',
      canPrimary: '#B8F000',
      canSecondary: '#4DA800',
      canText: '#112403',
      canAccent: '#FFF8B3',
      canStrip: '#142B04',
    },
    metrics: {
      caffeineMg: 120,
      sugarG: 0,
      calories: 10,
      volumeMl: 330,
      vitaminCPct: 140,
      vitaminB12Pct: 180,
      electrolytesMg: 260,
    },
    tasting: {
      tartness: 9,
      sweetness: 3,
      sparkle: 10,
    },
    botanicals: ['Kochi yuzu juice', 'Makrut lime leaf', 'L-theanine 100 mg', 'Vitamins B6 & B12'],
    servingNote: 'Crack straight from the fridge with a twisted lime leaf.',
  },
  {
    id: 'berry',
    index: 2,
    navLabel: 'Berry',
    name: 'Berry Hibiscus',
    shortName: 'Berry Hibiscus',
    worldTitle: 'Velvet Twilight Botanicals',
    headline: 'Tart snap. Long finish.',
    subcopy: 'Crushed wild blackberry, brewed hibiscus flower, and steady guarana seed.',
    story:
      'Whole dried hibiscus calyces give natural ruby snap balanced by dark orchard berry. Smooth steady lift with zero syrupy aftertaste.',
    backdropImage: '/src/assets/images/world_berry_hibiscus_1798368406012.jpg',
    backdropAlt: 'Fresh blackberries, raspberries, magenta hibiscus blossoms, and splashing berry ice',
    copySide: 'left',
    palette: {
      bgTop: '#FFF1F7',
      bgBottom: '#F9C9E0',
      accent: '#C4105A',
      accentDeep: '#5E082C',
      accentSoft: '#FFE0EE',
      ink: '#290617',
      inkMuted: '#6A2E4B',
      rimLight: '#FF3D8E',
      fillLight: '#FFD2E6',
      canPrimary: '#DC1869',
      canSecondary: '#6F114C',
      canText: '#FFF6FA',
      canAccent: '#FFB3D2',
      canStrip: '#330522',
    },
    metrics: {
      caffeineMg: 120,
      sugarG: 0,
      calories: 15,
      volumeMl: 330,
      vitaminCPct: 110,
      vitaminB12Pct: 160,
      electrolytesMg: 220,
    },
    tasting: {
      tartness: 7,
      sweetness: 5,
      sparkle: 8,
    },
    botanicals: ['Wild blackberry', 'Steeped hibiscus', 'Guarana seed', 'Antioxidant C'],
    servingNote: 'Chilled to 5°C to open the floral hibiscus aroma.',
  },
  {
    id: 'mango',
    index: 3,
    navLabel: 'Mango',
    name: 'Mango Passion',
    shortName: 'Mango Passion',
    worldTitle: 'Golden-Hour Coastal Fruit',
    headline: 'Sunlit lift. Clean exit.',
    subcopy: 'Ripe Alphonso mango, passionfruit seed notes, and sea-salt electrolytes.',
    story:
      'Lush golden aroma with a crisp dry finish. Designed for late-afternoon momentum, coastal drives, and pre-session focus.',
    backdropImage: '/src/assets/images/world_mango_passion_1798368407380.jpg',
    backdropAlt: 'Glossy diced Alphonso mango cubes, halved golden passionfruit, nectar splash, and ice',
    copySide: 'right',
    palette: {
      bgTop: '#FFF9E6',
      bgBottom: '#FFE194',
      accent: '#C95F00',
      accentDeep: '#6B2F00',
      accentSoft: '#FFEDBF',
      ink: '#2A1600',
      inkMuted: '#6A461C',
      rimLight: '#FFAA00',
      fillLight: '#FFECAE',
      canPrimary: '#FFB800',
      canSecondary: '#FF6A00',
      canText: '#261200',
      canAccent: '#FFFBE6',
      canStrip: '#331700',
    },
    metrics: {
      caffeineMg: 120,
      sugarG: 0,
      calories: 15,
      volumeMl: 330,
      vitaminCPct: 130,
      vitaminB12Pct: 160,
      electrolytesMg: 290,
    },
    tasting: {
      tartness: 6,
      sweetness: 6,
      sparkle: 8,
    },
    botanicals: ['Alphonso mango', 'Passionfruit pulp', 'Pink sea salt', 'Natural caffeine'],
    servingNote: 'Pair with crisp crushed ice after a warm workout.',
  },
];

export const FINALE_BACKDROP = '/src/assets/images/finale_fruit_medley_1798368406493.jpg';
export const PACK_SIZE = 12;
export const PRICE_PER_CAN = 3.25;

export interface PackPreset {
  id: string;
  label: string;
  description: string;
  counts: Record<FlavourSpec['id'], number>;
}

export const PACK_PRESETS: PackPreset[] = [
  {
    id: 'all-star',
    label: 'All-Star Mix',
    description: 'Three cans of every flavour world.',
    counts: { 'blood-orange': 3, yuzu: 3, berry: 3, mango: 3 },
  },
  {
    id: 'citrus-boost',
    label: 'Citrus Rush',
    description: 'Double Blood Orange and Yuzu Electric.',
    counts: { 'blood-orange': 5, yuzu: 5, berry: 1, mango: 1 },
  },
  {
    id: 'velvet-gold',
    label: 'Berry & Gold',
    description: 'Lush hibiscus berry meets golden mango.',
    counts: { 'blood-orange': 1, yuzu: 1, berry: 5, mango: 5 },
  },
];
