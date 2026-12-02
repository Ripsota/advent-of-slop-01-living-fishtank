export type SenshiId =
  | 'moon'
  | 'mercury'
  | 'mars'
  | 'jupiter'
  | 'venus'
  | 'chibimoon'
  | 'luna'
  | 'tuxedo'
  | 'uranus'
  | 'neptune'
  | 'pluto'
  | 'saturn';

export interface SenshiProfile {
  id: SenshiId;
  name: string;
  title: string;
  bodyMain: string;
  bodyShadow: string;
  belly: string;
  hairMain: string;
  hairShadow: string;
  collar: string;
  bow: string;
  bowHighlight: string;
  eyeIris: string;
  eyeHighlight: string;
  auraColor: string;
  scale: number;
  baseSpeed: number;
  accessory:
    | 'odango-twins'
    | 'bob-visor'
    | 'long-flame'
    | 'ponytail-rose'
    | 'big-red-bow'
    | 'chibi-cones'
    | 'cat-moon'
    | 'tuxedo-rose'
    | 'sporty-wind'
    | 'wavy-mirror'
    | 'garnet-veil'
    | 'saturn-bob';
  hasCrescent?: boolean;
}

export const SENSHI_ROSTER: readonly SenshiProfile[] = [
  {
    id: 'moon',
    name: 'Sailor Moon',
    title: 'Moonlight Odango Koi',
    bodyMain: '#fff4de',
    bodyShadow: '#f5cf9e',
    belly: '#ffffff',
    hairMain: '#ffe26a',
    hairShadow: '#e2a833',
    collar: '#2957b8',
    bow: '#e8385d',
    bowHighlight: '#ff8da5',
    eyeIris: '#2b6ef0',
    eyeHighlight: '#9ce0ff',
    auraColor: '#ffe98a',
    scale: 1.04,
    baseSpeed: 64,
    accessory: 'odango-twins',
    hasCrescent: true,
  },
  {
    id: 'mercury',
    name: 'Sailor Mercury',
    title: 'Aqua Bubble Angelfish',
    bodyMain: '#e8f7ff',
    bodyShadow: '#a7d6f2',
    belly: '#ffffff',
    hairMain: '#5ab4f2',
    hairShadow: '#2b6cb3',
    collar: '#1e58b8',
    bow: '#6ad2ff',
    bowHighlight: '#c6f1ff',
    eyeIris: '#1c63c9',
    eyeHighlight: '#8be9ff',
    auraColor: '#8ae3ff',
    scale: 0.96,
    baseSpeed: 68,
    accessory: 'bob-visor',
  },
  {
    id: 'mars',
    name: 'Sailor Mars',
    title: 'Crimson Flame Fantail',
    bodyMain: '#fdeef2',
    bodyShadow: '#e5b8c9',
    belly: '#fff9fb',
    hairMain: '#2b2042',
    hairShadow: '#150e24',
    collar: '#d82b47',
    bow: '#8933a8',
    bowHighlight: '#cf7ee8',
    eyeIris: '#7c28a8',
    eyeHighlight: '#ff90b8',
    auraColor: '#ff7096',
    scale: 1.0,
    baseSpeed: 74,
    accessory: 'long-flame',
  },
  {
    id: 'jupiter',
    name: 'Sailor Jupiter',
    title: 'Emerald Rose Betta',
    bodyMain: '#f9efe6',
    bodyShadow: '#d9c0a8',
    belly: '#fffaf4',
    hairMain: '#8c4c2f',
    hairShadow: '#582916',
    collar: '#258756',
    bow: '#f05f9a',
    bowHighlight: '#ffb0d0',
    eyeIris: '#26945d',
    eyeHighlight: '#a5ffcf',
    auraColor: '#8df0b8',
    scale: 1.08,
    baseSpeed: 66,
    accessory: 'ponytail-rose',
  },
  {
    id: 'venus',
    name: 'Sailor Venus',
    title: 'Starlight Bow Goldfish',
    bodyMain: '#fff4d4',
    bodyShadow: '#f2c86b',
    belly: '#fffdf2',
    hairMain: '#ffd24c',
    hairShadow: '#d6921d',
    collar: '#f2871d',
    bow: '#264fa8',
    bowHighlight: '#6f9eff',
    eyeIris: '#2564d8',
    eyeHighlight: '#a8d5ff',
    auraColor: '#ffd466',
    scale: 1.0,
    baseSpeed: 71,
    accessory: 'big-red-bow',
  },
  {
    id: 'chibimoon',
    name: 'Sailor Chibi Moon',
    title: 'Strawberry Moon Fry',
    bodyMain: '#ffeaf2',
    bodyShadow: '#f5b3cd',
    belly: '#ffffff',
    hairMain: '#ff96c2',
    hairShadow: '#d9548d',
    collar: '#e84182',
    bow: '#e82e52',
    bowHighlight: '#ff8da4',
    eyeIris: '#d9386b',
    eyeHighlight: '#ffb8cf',
    auraColor: '#ffb3d6',
    scale: 0.82,
    baseSpeed: 78,
    accessory: 'chibi-cones',
    hasCrescent: true,
  },
  {
    id: 'luna',
    name: 'Luna',
    title: 'Midnight Moon Catfish',
    bodyMain: '#382a59',
    bodyShadow: '#1e1536',
    belly: '#56437d',
    hairMain: '#281d45',
    hairShadow: '#140e26',
    collar: '#4d3a78',
    bow: '#ffe066',
    bowHighlight: '#fff6b8',
    eyeIris: '#d63e75',
    eyeHighlight: '#ff9ec4',
    auraColor: '#c9a6ff',
    scale: 0.88,
    baseSpeed: 75,
    accessory: 'cat-moon',
    hasCrescent: true,
  },
  {
    id: 'tuxedo',
    name: 'Tuxedo Mask',
    title: 'Phantom Rose Butterfly',
    bodyMain: '#f5f6fa',
    bodyShadow: '#cdd3e6',
    belly: '#ffffff',
    hairMain: '#222133',
    hairShadow: '#11101d',
    collar: '#1f1e30',
    bow: '#d62848',
    bowHighlight: '#ff7d95',
    eyeIris: '#3154b8',
    eyeHighlight: '#a1beff',
    auraColor: '#ff8da1',
    scale: 1.06,
    baseSpeed: 69,
    accessory: 'tuxedo-rose',
  },
  {
    id: 'uranus',
    name: 'Sailor Uranus',
    title: 'Sky Tempest Tang',
    bodyMain: '#f2f6ff',
    bodyShadow: '#bccbe8',
    belly: '#ffffff',
    hairMain: '#f2d372',
    hairShadow: '#c79b36',
    collar: '#1e357a',
    bow: '#f5c43d',
    bowHighlight: '#ffeba6',
    eyeIris: '#2b58b8',
    eyeHighlight: '#9ed0ff',
    auraColor: '#99d6ff',
    scale: 1.06,
    baseSpeed: 79,
    accessory: 'sporty-wind',
  },
  {
    id: 'neptune',
    name: 'Sailor Neptune',
    title: 'Deep Sea Mirror Veil',
    bodyMain: '#e8fcf7',
    bodyShadow: '#9fdcd0',
    belly: '#ffffff',
    hairMain: '#36b59d',
    hairShadow: '#1d786a',
    collar: '#187570',
    bow: '#264fa8',
    bowHighlight: '#7ba6ff',
    eyeIris: '#1f8a7c',
    eyeHighlight: '#9efae8',
    auraColor: '#7af0dd',
    scale: 1.02,
    baseSpeed: 62,
    accessory: 'wavy-mirror',
  },
  {
    id: 'pluto',
    name: 'Sailor Pluto',
    title: 'Garnet Time Angelfish',
    bodyMain: '#f0ebf5',
    bodyShadow: '#c4b4d6',
    belly: '#faf7fc',
    hairMain: '#245247',
    hairShadow: '#112e28',
    collar: '#36213e',
    bow: '#8f2441',
    bowHighlight: '#de6a89',
    eyeIris: '#9e2647',
    eyeHighlight: '#ff96b2',
    auraColor: '#d988b9',
    scale: 1.08,
    baseSpeed: 60,
    accessory: 'garnet-veil',
  },
  {
    id: 'saturn',
    name: 'Sailor Saturn',
    title: 'Twilight Starlight Tetra',
    bodyMain: '#f3ecff',
    bodyShadow: '#cbb4eb',
    belly: '#ffffff',
    hairMain: '#362457',
    hairShadow: '#1b1030',
    collar: '#692a5b',
    bow: '#8a2b52',
    bowHighlight: '#db749e',
    eyeIris: '#7846b8',
    eyeHighlight: '#d7b5ff',
    auraColor: '#cba6ff',
    scale: 0.9,
    baseSpeed: 65,
    accessory: 'saturn-bob',
  },
];

export const STARTER_IDS: readonly SenshiId[] = ['moon', 'mercury', 'mars'];

export function getProfileById(id: SenshiId): SenshiProfile {
  const found = SENSHI_ROSTER.find((profile) => profile.id === id);
  return found ?? SENSHI_ROSTER[0]!;
}
