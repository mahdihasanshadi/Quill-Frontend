/**
 * Trip data.
 *
 * Shapes here mirror the Phase 6 backend schema (`posts` + `post_blocks` + `post_locations` +
 * `votes`) so swapping this module for real fetches is a change of source, not of shape.
 * Until the admin/travel API ships, these are the fixtures every screen renders from.
 */

export type BlockType =
  | 'hero'
  | 'text'
  | 'gallery'
  | 'day'
  | 'map'
  | 'tip'
  | 'quote'
  | 'stats'
  | 'video'
  | 'divider';

export type TripLocation = {
  countryCode: string;
  placeName: string;
  lat: number;
  lng: number;
  /** Metres. Shown on walking trips; omitted elsewhere. */
  elevation?: number;
};

export type TripBlock =
  | { id: string; type: 'text'; body: string }
  | { id: string; type: 'quote'; body: string; attribution?: string }
  | { id: string; type: 'tip'; title: string; body: string }
  | { id: string; type: 'day'; day: number; title: string; body: string; duration?: string }
  | { id: string; type: 'gallery'; tone: string[] }
  | { id: string; type: 'stats'; items: { value: string; label: string }[] };

export type Trip = {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  blurb: string;
  author: { name: string; initial: string; handle: string };
  when: string;
  days: number;
  countryCode: string;
  region: string;
  upvotes: number;
  downvotes: number;
  comments: number;
  /** Cover photograph. The dither and chromatic shaders need real pixels to work on. */
  image: string;
  /** Fallback tone behind the image while it loads. */
  gradient: string;
  sun: string;
  glow: string;
  ridge: 'a' | 'b';
  locations: TripLocation[];
  blocks: TripBlock[];
};

export const RIDGES: Record<'a' | 'b', string> = {
  a: 'polygon(0 100%, 13% 40%, 30% 72%, 48% 28%, 66% 66%, 82% 36%, 100% 60%, 100% 100%)',
  b: 'polygon(0 100%, 9% 54%, 26% 30%, 44% 66%, 60% 34%, 78% 70%, 92% 42%, 100% 100%)',
};

export const score = (t: Trip) => t.upvotes - t.downvotes;

export const TRIPS: Trip[] = [
  {
    id: 't1',
    image: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?q=80&w=1600&auto=format&fit=crop',
    slug: 'eleven-days-walking-out-of-pokhara',
    title: 'Eleven days walking out of Pokhara',
    subtitle: 'Annapurna Base Camp the slow way, and the teahouse worth going back for alone.',
    blurb: 'Annapurna Base Camp the slow way, and the teahouse worth going back for alone.',
    author: { name: 'Nadia Rahman', initial: 'N', handle: 'nadia' },
    when: 'Oct 2026',
    days: 11,
    countryCode: 'NP',
    region: 'Annapurna',
    upvotes: 361,
    downvotes: 19,
    comments: 28,
    gradient: 'linear-gradient(165deg,#2A9D8F,#17413f 70%,#0f1416)',
    sun: '#E8A05C',
    glow: 'rgba(232,160,92,0.45)',
    ridge: 'a',
    locations: [
      { countryCode: 'NP', placeName: 'Pokhara', lat: 28.2096, lng: 83.9856, elevation: 822 },
      { countryCode: 'NP', placeName: 'Ghandruk', lat: 28.3758, lng: 83.8103, elevation: 1940 },
      { countryCode: 'NP', placeName: 'Chhomrong', lat: 28.4142, lng: 83.8215, elevation: 2170 },
      { countryCode: 'NP', placeName: 'Annapurna Base Camp', lat: 28.5308, lng: 83.8784, elevation: 4130 },
    ],
    blocks: [
      {
        id: 'b1',
        type: 'stats',
        items: [
          { value: '11', label: 'days on foot' },
          { value: '104 km', label: 'walked' },
          { value: '4,130 m', label: 'highest night' },
          { value: '£412', label: 'all in, per person' },
        ],
      },
      {
        id: 'b2',
        type: 'day',
        day: 1,
        title: 'Pokhara → Ghandruk',
        duration: '6 h 20 m',
        body: 'The jeep gives up where the stone staircase begins, and so does the idea that this is a holiday. Two thousand steps in, the valley turns and Machhapuchhre is just there, close enough to feel rude about.',
      },
      { id: 'b3', type: 'gallery', tone: ['#2A9D8F', '#E8A05C', '#6E8A94'] },
      {
        id: 'b4',
        type: 'tip',
        title: 'Buy the ACAP permit in Pokhara',
        body: 'Not at the gate — the trailhead office keeps its own hours and none of them are the ones on the sign. Take cash in small notes above Chhomrong; the card machines are decorative.',
      },
      {
        id: 'b5',
        type: 'quote',
        body: 'You do not walk to the mountain. You walk until the mountain is the only thing left to look at.',
        attribution: 'Dorje, who carried twice my pack and waited anyway',
      },
      {
        id: 'b6',
        type: 'day',
        day: 7,
        title: 'Deurali → Base Camp',
        duration: '4 h 05 m',
        body: 'Snow from Machhapuchhre Base Camp onward, and the sanctuary opens like someone pulled the walls back. We got in at two, ate dal bhat at four, and were asleep before the stars were properly out.',
      },
    ],
  },
  {
    id: 't2',
    image: 'https://images.unsplash.com/photo-1555881400-74d7acaacd8b?q=80&w=1600&auto=format&fit=crop',
    slug: 'tram-28-taken-badly',
    title: 'Tram 28, taken badly, four times',
    subtitle: 'One hill, repeated, with better pastries each time.',
    blurb: 'A short trip that turned out to be one hill, repeated, with better pastries each time.',
    author: { name: 'Jonas Pereira', initial: 'J', handle: 'jonas' },
    when: 'Sep 2026',
    days: 5,
    countryCode: 'PT',
    region: 'Lisbon',
    upvotes: 233,
    downvotes: 15,
    comments: 41,
    gradient: 'linear-gradient(165deg,#E2674A,#5c2419 72%,#140f0f)',
    sun: '#E8A05C',
    glow: 'rgba(232,160,92,0.4)',
    ridge: 'b',
    locations: [
      { countryCode: 'PT', placeName: 'Lisbon', lat: 38.7223, lng: -9.1393 },
      { countryCode: 'PT', placeName: 'Sintra', lat: 38.7979, lng: -9.3907 },
    ],
    blocks: [],
  },
  {
    id: 't3',
    image: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?q=80&w=1600&auto=format&fit=crop',
    slug: 'night-buses-and-konbini',
    title: 'Night buses and konbini egg sandwiches',
    subtitle: 'Two weeks of sleeping between cities to afford staying in them.',
    blurb: 'Two weeks of sleeping between cities to afford staying in them.',
    author: { name: 'Mei Watanabe', initial: 'M', handle: 'mei' },
    when: 'Sep 2026',
    days: 14,
    countryCode: 'JP',
    region: 'Honshu',
    upvotes: 534,
    downvotes: 27,
    comments: 63,
    gradient: 'linear-gradient(165deg,#7C6CE4,#2b2558 70%,#111118)',
    sun: '#fafafa',
    glow: 'rgba(250,250,250,0.3)',
    ridge: 'a',
    locations: [
      { countryCode: 'JP', placeName: 'Tokyo', lat: 35.6762, lng: 139.6503 },
      { countryCode: 'JP', placeName: 'Kyoto', lat: 35.0116, lng: 135.7681 },
      { countryCode: 'JP', placeName: 'Kanazawa', lat: 36.5613, lng: 136.6562 },
    ],
    blocks: [],
  },
  {
    id: 't4',
    image: 'https://images.unsplash.com/photo-1539020140153-e479b8c22e70?q=80&w=1600&auto=format&fit=crop',
    slug: 'getting-lost-in-fes',
    title: 'Getting lost in Fes on purpose',
    subtitle: 'The medina does not have a route. That was the entire point.',
    blurb: 'The medina does not have a route. That was the entire point of going.',
    author: { name: 'Omar Haddad', initial: 'O', handle: 'omar' },
    when: 'Aug 2026',
    days: 8,
    countryCode: 'MA',
    region: 'Fes',
    upvotes: 181,
    downvotes: 17,
    comments: 19,
    gradient: 'linear-gradient(165deg,#E8A05C,#6b3c19 70%,#17110c)',
    sun: '#E2674A',
    glow: 'rgba(226,103,74,0.45)',
    ridge: 'b',
    locations: [
      { countryCode: 'MA', placeName: 'Fes', lat: 34.0181, lng: -5.0078 },
      { countryCode: 'MA', placeName: 'Chefchaouen', lat: 35.1688, lng: -5.2636 },
    ],
    blocks: [],
  },
  {
    id: 't5',
    image: 'https://images.unsplash.com/photo-1504829857797-ddff29c27927?q=80&w=1600&auto=format&fit=crop',
    slug: 'ring-road-clockwise',
    title: 'The ring road, clockwise, in a dented Yaris',
    subtitle: 'Nine days, one road, and considerably more weather than road.',
    blurb: 'Nine days, one road, and considerably more weather than road.',
    author: { name: 'Sigrún Olafs', initial: 'S', handle: 'sigrun' },
    when: 'Jul 2026',
    days: 9,
    countryCode: 'IS',
    region: 'Ring road',
    upvotes: 402,
    downvotes: 13,
    comments: 34,
    gradient: 'linear-gradient(165deg,#6E8A94,#243238 70%,#0f1315)',
    sun: '#fafafa',
    glow: 'rgba(250,250,250,0.28)',
    ridge: 'a',
    locations: [
      { countryCode: 'IS', placeName: 'Reykjavík', lat: 64.1466, lng: -21.9426 },
      { countryCode: 'IS', placeName: 'Höfn', lat: 64.2539, lng: -15.2082 },
      { countryCode: 'IS', placeName: 'Akureyri', lat: 65.6885, lng: -18.1262 },
    ],
    blocks: [],
  },
  {
    id: 't6',
    image: 'https://images.unsplash.com/photo-1555881400-74d7acaacd8b?q=80&w=1600&auto=format&fit=crop',
    slug: 'yes-to-the-wrong-train',
    title: 'Two weeks of saying yes to the wrong train',
    subtitle: 'An itinerary built entirely out of mistakes, in the right order.',
    blurb: 'An itinerary built entirely out of mistakes, in the right order.',
    author: { name: 'Theo Lindqvist', initial: 'T', handle: 'theo' },
    when: 'Jul 2026',
    days: 13,
    countryCode: 'PT',
    region: 'Porto',
    upvotes: 291,
    downvotes: 15,
    comments: 22,
    gradient: 'linear-gradient(165deg,#2A9D8F,#1d4f54 68%,#0f1618)',
    sun: '#E2674A',
    glow: 'rgba(226,103,74,0.4)',
    ridge: 'b',
    locations: [
      { countryCode: 'PT', placeName: 'Porto', lat: 41.1579, lng: -8.6291 },
      { countryCode: 'ES', placeName: 'Vigo', lat: 42.2406, lng: -8.7207 },
    ],
    blocks: [],
  },
];

export const getTrip = (slug: string) => TRIPS.find((t) => t.slug === slug);

export const COUNTRY_NAMES: Record<string, string> = {
  NP: 'Nepal',
  PT: 'Portugal',
  JP: 'Japan',
  MA: 'Morocco',
  IS: 'Iceland',
  ES: 'Spain',
};

/** Every distinct country across a set of trips — what the atlas counts as "covered". */
export function countriesVisited(trips: Trip[]): string[] {
  return Array.from(new Set(trips.flatMap((t) => t.locations.map((l) => l.countryCode))));
}
