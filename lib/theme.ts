/**
 * A trip's presentation.
 *
 * This is the object the builder edits and the renderer reads — and the same shape that goes
 * into `posts.theme` (jsonb) on the backend. Keeping presentation in one serialisable object
 * is what lets the preview in the builder and the published page be the *same* component:
 * there is no second rendering path that can drift from what the author was shown.
 */

export type TemplateId = 'editorial' | 'cinema' | 'field' | 'zine' | 'minimal';
export type ImageEffect = 'none' | 'dither' | 'chromatic';
export type DitherMode = 'bayer' | 'halftone' | 'noise' | 'crosshatch';
export type ColorMode = 'original' | 'grayscale' | 'duotone';
export type TypeSet = 'sans' | 'serif' | 'mono';
export type Density = 'compact' | 'comfortable' | 'roomy';
export type Corners = 'sharp' | 'soft' | 'round';
export type HeroStyle = 'full' | 'framed' | 'split';
export type Align = 'left' | 'center';

export type TripTheme = {
  template: TemplateId;
  accent: string;
  background: string;
  effect: ImageEffect;
  ditherMode: DitherMode;
  colorMode: ColorMode;
  grid: number;
  typeSet: TypeSet;
  density: Density;
  corners: Corners;
  hero: HeroStyle;
  align: Align;
  tilt: boolean;
  grain: boolean;
};

export const DEFAULT_THEME: TripTheme = {
  template: 'editorial',
  accent: '#E2674A',
  background: '#0a0a0a',
  effect: 'none',
  ditherMode: 'bayer',
  colorMode: 'grayscale',
  grid: 2,
  typeSet: 'sans',
  density: 'comfortable',
  corners: 'soft',
  hero: 'full',
  align: 'left',
  tilt: true,
  grain: false,
};

/**
 * Templates are starting points, not cages: picking one writes these values into the theme and
 * the author is free to change any of them afterwards. That is why a template is stored as a
 * named id *and* as the resolved values — so "what did Cinema look like" survives later edits.
 */
export const TEMPLATES: {
  id: TemplateId;
  label: string;
  blurb: string;
  preset: Partial<TripTheme>;
  swatch: string;
}[] = [
  {
    id: 'editorial',
    label: 'Editorial',
    blurb: 'Big type, generous margins, photography left to speak.',
    swatch: 'linear-gradient(135deg,#404040,#171717)',
    preset: { accent: '#E2674A', effect: 'none', typeSet: 'sans', hero: 'full', align: 'left', corners: 'soft', density: 'comfortable', background: '#0a0a0a' },
  },
  {
    id: 'cinema',
    label: 'Cinema',
    blurb: 'Wide hero, heavy grade, chromatic split on every frame.',
    swatch: 'linear-gradient(135deg,#E2674A,#1a1a1a)',
    preset: { accent: '#E2674A', effect: 'chromatic', typeSet: 'sans', hero: 'full', align: 'center', corners: 'sharp', density: 'roomy', background: '#070707', grain: true },
  },
  {
    id: 'field',
    label: 'Field notes',
    blurb: 'Monospace, tight rows, built for day-by-day detail.',
    swatch: 'linear-gradient(135deg,#2A9D8F,#121212)',
    preset: { accent: '#2A9D8F', effect: 'none', typeSet: 'mono', hero: 'split', align: 'left', corners: 'sharp', density: 'compact', background: '#0b0f0f' },
  },
  {
    id: 'zine',
    label: 'Zine',
    blurb: 'Dithered photography, hard edges, printed-matter feel.',
    swatch: 'linear-gradient(135deg,#7C6CE4,#17171f)',
    preset: { accent: '#7C6CE4', effect: 'dither', ditherMode: 'halftone', colorMode: 'duotone', typeSet: 'serif', hero: 'framed', align: 'left', corners: 'sharp', density: 'comfortable', background: '#0c0b10', grain: true },
  },
  {
    id: 'minimal',
    label: 'Minimal',
    blurb: 'Almost nothing. One column, one accent, no effects.',
    swatch: 'linear-gradient(135deg,#e5e5e5,#171717)',
    preset: { accent: '#fafafa', effect: 'none', typeSet: 'sans', hero: 'framed', align: 'center', corners: 'round', density: 'roomy', background: '#0a0a0a' },
  },
];

export const ACCENTS = [
  { id: '#E2674A', label: 'Clay' },
  { id: '#2A9D8F', label: 'Teal' },
  { id: '#E8A05C', label: 'Amber' },
  { id: '#7C6CE4', label: 'Violet' },
  { id: '#E4C65B', label: 'Gold' },
  { id: '#fafafa', label: 'Bone' },
];

export const BACKGROUNDS = [
  { id: '#0a0a0a', label: 'Black' },
  { id: '#121212', label: 'Charcoal' },
  { id: '#0b0f0f', label: 'Deep teal' },
  { id: '#0c0b10', label: 'Deep violet' },
  { id: '#14100d', label: 'Warm' },
];

/** Resolved CSS per density — the renderer reads these rather than branching inline. */
export const DENSITY: Record<Density, { gap: string; pad: string; lead: string }> = {
  compact: { gap: 'gap-5', pad: 'p-4', lead: 'leading-snug' },
  comfortable: { gap: 'gap-8', pad: 'p-6', lead: 'leading-relaxed' },
  roomy: { gap: 'gap-14', pad: 'p-9', lead: 'leading-loose' },
};

export const CORNERS: Record<Corners, string> = {
  sharp: 'rounded-none',
  soft: 'rounded-2xl',
  round: 'rounded-[32px]',
};

export const TYPESETS: Record<TypeSet, { display: string; body: string; label: string }> = {
  sans: { display: 'font-sans', body: 'font-sans', label: 'Inter' },
  serif: { display: 'font-serif', body: 'font-serif', label: 'Serif' },
  mono: { display: 'font-mono', body: 'font-mono', label: 'Mono' },
};

export function applyTemplate(theme: TripTheme, id: TemplateId): TripTheme {
  const t = TEMPLATES.find((x) => x.id === id);
  return t ? { ...theme, ...t.preset, template: id } : theme;
}
