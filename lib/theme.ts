/**
 * A trip's presentation.
 *
 * One serialisable object describing every visual choice an author can make. The builder edits
 * it, the renderer reads it, and both the preview and the published page run the same renderer
 * — so there is no second code path that can drift from what the author was shown.
 */

export type TemplateId = 'editorial' | 'cinema' | 'field' | 'zine' | 'minimal' | 'postcard';
export type ImageEffect = 'none' | 'dither' | 'chromatic';
export type DitherMode = 'bayer' | 'halftone' | 'noise' | 'crosshatch';
export type ColorMode = 'original' | 'grayscale' | 'duotone';
export type TypeSet = 'sans' | 'serif' | 'mono';
export type Density = 'compact' | 'comfortable' | 'roomy';
export type HeroStyle = 'full' | 'framed' | 'split' | 'stacked';
export type HeroHeight = 'short' | 'medium' | 'tall';
export type Align = 'left' | 'center';
export type Width = 'narrow' | 'regular' | 'wide';
export type CardStyle = 'flat' | 'outline' | 'glass' | 'solid';
export type GalleryLayout = 'grid' | 'filmstrip' | 'stack' | 'mosaic';
export type StatsLayout = 'grid' | 'row' | 'inline';
export type QuoteStyle = 'bar' | 'large' | 'boxed';
export type DayBadge = 'square' | 'circle' | 'plain';

export type TripTheme = {
  // identity
  template: TemplateId;
  accent: string;
  accentGradient: boolean;
  background: string;

  // type
  typeSet: TypeSet;
  headingScale: number; // 0.75 – 1.4
  tracking: number; // -0.05 – 0.02 em
  align: Align;

  // layout
  width: Width;
  density: Density;
  radius: number; // px
  heroStyle: HeroStyle;
  heroHeight: HeroHeight;
  overlay: number; // 0 – 100, darkness under hero text

  // imagery
  effect: ImageEffect;
  ditherMode: DitherMode;
  colorMode: ColorMode;
  grid: number; // dither cell size
  chromaticShift: number;
  displacement: number;
  brightness: number; // 0.5 – 1.5
  contrast: number; // 0.5 – 1.6
  saturation: number; // 0 – 1.8
  vignette: number; // 0 – 100
  grain: number; // 0 – 100

  // blocks
  cardStyle: CardStyle;
  galleryLayout: GalleryLayout;
  statsLayout: StatsLayout;
  quoteStyle: QuoteStyle;
  dayBadge: DayBadge;
  showDividers: boolean;

  // motion
  tilt: boolean;
  tiltStrength: number; // degrees
  reveal: boolean; // fade blocks in on scroll
  parallax: boolean;
};

export const DEFAULT_THEME: TripTheme = {
  template: 'editorial',
  accent: '#E2674A',
  accentGradient: false,
  background: '#0a0a0a',

  typeSet: 'sans',
  headingScale: 1,
  tracking: -0.04,
  align: 'left',

  width: 'regular',
  density: 'comfortable',
  radius: 16,
  heroStyle: 'full',
  heroHeight: 'tall',
  overlay: 70,

  effect: 'none',
  ditherMode: 'bayer',
  colorMode: 'grayscale',
  grid: 2,
  chromaticShift: 3,
  displacement: 2,
  brightness: 1,
  contrast: 1,
  saturation: 1,
  vignette: 0,
  grain: 0,

  cardStyle: 'outline',
  galleryLayout: 'grid',
  statsLayout: 'grid',
  quoteStyle: 'bar',
  dayBadge: 'square',
  showDividers: false,

  tilt: true,
  tiltStrength: 12,
  reveal: true,
  parallax: true,
};

/**
 * Templates are starting points, not cages: picking one writes its values into the theme and
 * every one of them stays editable afterwards.
 */
export const TEMPLATES: {
  id: TemplateId;
  label: string;
  blurb: string;
  swatch: string;
  preset: Partial<TripTheme>;
}[] = [
  {
    id: 'editorial',
    label: 'Editorial',
    blurb: 'Big type, generous margins, photography left to speak.',
    swatch: 'linear-gradient(135deg,#404040,#171717)',
    preset: {
      accent: '#E2674A', background: '#0a0a0a', effect: 'none', typeSet: 'sans',
      heroStyle: 'full', heroHeight: 'tall', align: 'left', radius: 16, density: 'comfortable',
      cardStyle: 'outline', quoteStyle: 'bar', headingScale: 1, grain: 0, vignette: 0,
      galleryLayout: 'grid', statsLayout: 'grid', width: 'regular', accentGradient: false,
    },
  },
  {
    id: 'cinema',
    label: 'Cinema',
    blurb: 'Wide hero, heavy grade, chromatic split on every frame.',
    swatch: 'linear-gradient(135deg,#E2674A,#1a1a1a)',
    preset: {
      accent: '#E2674A', background: '#070707', effect: 'chromatic', typeSet: 'sans',
      heroStyle: 'full', heroHeight: 'tall', align: 'center', radius: 0, density: 'roomy',
      cardStyle: 'flat', quoteStyle: 'large', headingScale: 1.25, grain: 28, vignette: 45,
      contrast: 1.15, saturation: 0.9, galleryLayout: 'filmstrip', statsLayout: 'row',
      width: 'wide', chromaticShift: 5, accentGradient: true,
    },
  },
  {
    id: 'field',
    label: 'Field notes',
    blurb: 'Monospace, tight rows, built for day-by-day detail.',
    swatch: 'linear-gradient(135deg,#2A9D8F,#121212)',
    preset: {
      accent: '#2A9D8F', background: '#0b0f0f', effect: 'none', typeSet: 'mono',
      heroStyle: 'split', heroHeight: 'short', align: 'left', radius: 4, density: 'compact',
      cardStyle: 'outline', quoteStyle: 'boxed', headingScale: 0.85, dayBadge: 'plain',
      showDividers: true, galleryLayout: 'stack', statsLayout: 'inline', width: 'narrow',
      tracking: -0.02, accentGradient: false,
    },
  },
  {
    id: 'zine',
    label: 'Zine',
    blurb: 'Dithered photography, hard edges, printed-matter feel.',
    swatch: 'linear-gradient(135deg,#7C6CE4,#17171f)',
    preset: {
      accent: '#7C6CE4', background: '#0c0b10', effect: 'dither', ditherMode: 'halftone',
      colorMode: 'duotone', typeSet: 'serif', heroStyle: 'framed', heroHeight: 'medium',
      align: 'left', radius: 0, density: 'comfortable', cardStyle: 'solid', quoteStyle: 'boxed',
      headingScale: 1.1, grain: 40, grid: 3, galleryLayout: 'mosaic', statsLayout: 'grid',
      width: 'regular', accentGradient: false,
    },
  },
  {
    id: 'minimal',
    label: 'Minimal',
    blurb: 'Almost nothing. One column, one accent, no effects.',
    swatch: 'linear-gradient(135deg,#e5e5e5,#171717)',
    preset: {
      accent: '#fafafa', background: '#0a0a0a', effect: 'none', typeSet: 'sans',
      heroStyle: 'framed', heroHeight: 'medium', align: 'center', radius: 28, density: 'roomy',
      cardStyle: 'flat', quoteStyle: 'large', headingScale: 0.95, grain: 0, vignette: 0,
      galleryLayout: 'grid', statsLayout: 'inline', width: 'narrow', showDividers: false,
      accentGradient: false,
    },
  },
  {
    id: 'postcard',
    label: 'Postcard',
    blurb: 'Saturated, rounded, sunlit — holiday-album energy.',
    swatch: 'linear-gradient(135deg,#E8A05C,#2A9D8F)',
    preset: {
      accent: '#E8A05C', background: '#14100d', effect: 'none', typeSet: 'sans',
      heroStyle: 'stacked', heroHeight: 'medium', align: 'center', radius: 32,
      density: 'comfortable', cardStyle: 'glass', quoteStyle: 'bar', headingScale: 1.05,
      saturation: 1.3, brightness: 1.05, galleryLayout: 'mosaic', statsLayout: 'row',
      width: 'wide', accentGradient: true, grain: 0,
    },
  },
];

export const ACCENTS = [
  { id: '#E2674A', label: 'Clay' },
  { id: '#2A9D8F', label: 'Teal' },
  { id: '#E8A05C', label: 'Amber' },
  { id: '#7C6CE4', label: 'Violet' },
  { id: '#E4C65B', label: 'Gold' },
  { id: '#4DA6FF', label: 'Sky' },
  { id: '#F26D8F', label: 'Rose' },
  { id: '#fafafa', label: 'Bone' },
];

export const BACKGROUNDS = [
  { id: '#0a0a0a', label: 'Black' },
  { id: '#121212', label: 'Charcoal' },
  { id: '#0b0f0f', label: 'Deep teal' },
  { id: '#0c0b10', label: 'Deep violet' },
  { id: '#14100d', label: 'Warm' },
  { id: '#070707', label: 'Pitch' },
];

export const DENSITY: Record<Density, { gap: string; pad: string; lead: string }> = {
  compact: { gap: 'gap-5', pad: 'p-4', lead: 'leading-snug' },
  comfortable: { gap: 'gap-9', pad: 'p-6', lead: 'leading-relaxed' },
  roomy: { gap: 'gap-16', pad: 'p-9', lead: 'leading-loose' },
};

export const WIDTHS: Record<Width, string> = {
  narrow: 'max-w-2xl',
  regular: 'max-w-3xl',
  wide: 'max-w-5xl',
};

export const HERO_HEIGHTS: Record<HeroHeight, { full: string; framed: string }> = {
  short: { full: 'h-[320px]', framed: 'h-[260px]' },
  medium: { full: 'h-[460px]', framed: 'h-[380px]' },
  tall: { full: 'h-[600px]', framed: 'h-[480px]' },
};

export const TYPESETS: Record<TypeSet, { cls: string; label: string }> = {
  sans: { cls: 'font-sans', label: 'Inter' },
  serif: { cls: 'font-serif', label: 'Serif' },
  mono: { cls: 'font-mono', label: 'Mono' },
};

/** Card chrome, resolved once rather than branched at every block. */
export function cardChrome(theme: TripTheme): string {
  switch (theme.cardStyle) {
    case 'flat':
      return 'bg-transparent';
    case 'glass':
      return 'bg-white/[0.06] backdrop-blur-md border border-white/15';
    case 'solid':
      return 'bg-white/[0.08] border border-transparent';
    default:
      return 'bg-white/[0.03] border border-white/10';
  }
}

/** CSS filter string for every image the theme touches. */
export function imageFilter(theme: TripTheme): string {
  return `brightness(${theme.brightness}) contrast(${theme.contrast}) saturate(${theme.saturation})`;
}

export function accentBackground(theme: TripTheme): string {
  return theme.accentGradient
    ? `linear-gradient(135deg, ${theme.accent}, ${shift(theme.accent, 40)})`
    : theme.accent;
}

/** Nudge a hex colour's channels, for the gradient's second stop. */
function shift(hex: string, amount: number): string {
  const n = hex.replace('#', '');
  const to = (i: number) => {
    const v = parseInt(n.slice(i, i + 2), 16);
    return Math.max(0, Math.min(255, v + amount)).toString(16).padStart(2, '0');
  };
  return `#${to(0)}${to(2)}${to(4)}`;
}

export function applyTemplate(theme: TripTheme, id: TemplateId): TripTheme {
  const t = TEMPLATES.find((x) => x.id === id);
  return t ? { ...DEFAULT_THEME, ...t.preset, template: id } : theme;
}

/** Shuffle: a real starting point, not noise — picks coherent combinations. */
export function randomTheme(): TripTheme {
  const pick = <T,>(xs: T[]): T => xs[Math.floor(Math.random() * xs.length)]!;
  const base = applyTemplate(DEFAULT_THEME, pick(TEMPLATES).id);
  return {
    ...base,
    accent: pick(ACCENTS).id,
    background: pick(BACKGROUNDS).id,
    effect: pick<ImageEffect>(['none', 'dither', 'chromatic']),
    heroStyle: pick<HeroStyle>(['full', 'framed', 'split', 'stacked']),
    galleryLayout: pick<GalleryLayout>(['grid', 'filmstrip', 'stack', 'mosaic']),
    radius: pick([0, 4, 16, 28, 32]),
    headingScale: pick([0.85, 1, 1.15, 1.3]),
  };
}
