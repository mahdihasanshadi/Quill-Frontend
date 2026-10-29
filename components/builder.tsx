'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlignCenter,
  AlignLeft,
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  Image as ImageIcon,
  Layers,
  Plus,
  RotateCcw,
  Shuffle,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  X,
  Type as TypeIcon,
} from 'lucide-react';

import { Notch, type NotchItem } from '@/components/ui/notch';
import { useIsNarrow } from '@/lib/use-media';
import { TripRenderer } from '@/components/trip-renderer';
import { Group, Segmented, Slider, Swatches, Toggle } from '@/components/builder-controls';
import { cn } from '@/lib/utils';
import {
  ACCENTS,
  BACKGROUNDS,
  DEFAULT_THEME,
  TEMPLATES,
  applyTemplate,
  randomTheme,
  type TripTheme,
} from '@/lib/theme';
import type { Trip, TripBlock } from '@/lib/trips';

const BLOCK_KINDS: { type: TripBlock['type']; label: string; swatch: string }[] = [
  { type: 'day', label: 'Day', swatch: '#2A9D8F' },
  { type: 'gallery', label: 'Gallery', swatch: '#E8A05C' },
  { type: 'tip', label: 'Tip', swatch: '#7C6CE4' },
  { type: 'quote', label: 'Quote', swatch: '#E2674A' },
  { type: 'stats', label: 'Stats', swatch: '#fafafa' },
  { type: 'text', label: 'Text', swatch: '#525252' },
];

const TABS = ['Design', 'Type', 'Imagery', 'Blocks', 'Motion'] as const;
type Tab = (typeof TABS)[number];

export function Builder({ trip }: { trip: Trip }) {
  const [theme, setTheme] = useState<TripTheme>(DEFAULT_THEME);
  const [blocks, setBlocks] = useState<TripBlock[]>(trip.blocks);
  const [selected, setSelected] = useState<string | null>(trip.blocks[0]?.id ?? null);
  const [device, setDevice] = useState<'desktop' | 'phone'>('desktop');
  const [tab, setTab] = useState<Tab>('Design');
  const [copied, setCopied] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const narrow = useIsNarrow();

  const set = <K extends keyof TripTheme>(key: K, value: TripTheme[K]) =>
    setTheme((t) => ({ ...t, [key]: value }));

  const previewTrip = useMemo(() => ({ ...trip, blocks }), [trip, blocks]);

  /* --------------------------------------------------------- block edits */

  const addBlock = (type: TripBlock['type']) => {
    const id = `${type}-${Date.now()}`;
    const made: Record<string, TripBlock> = {
      day: { id, type: 'day', day: blocks.filter((b) => b.type === 'day').length + 1, title: 'New day', body: 'What happened, where you slept, what it cost.', duration: '—' },
      gallery: { id, type: 'gallery', tone: ['#2A9D8F', '#E8A05C', '#7C6CE4'] },
      tip: { id, type: 'tip', title: 'A thing worth knowing', body: 'The detail you wish someone had told you before you went.' },
      quote: { id, type: 'quote', body: 'Something someone said that you did not want to forget.', attribution: 'Who said it' },
      stats: { id, type: 'stats', items: [{ value: '0', label: 'edit me' }] },
      text: { id, type: 'text', body: 'Write here.' },
    };
    const block = made[type];
    if (!block) return;
    setBlocks((b) => [...b, block]);
    setSelected(id);
  };

  const move = (id: string, dir: -1 | 1) =>
    setBlocks((b) => {
      const i = b.findIndex((x) => x.id === id);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= b.length) return b;
      const next = [...b];
      const a = next[i]!;
      next[i] = next[j]!;
      next[j] = a;
      return next;
    });

  const remove = (id: string) => {
    setBlocks((b) => b.filter((x) => x.id !== id));
    setSelected(null);
  };

  const copyTheme = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(theme, null, 2));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard blocked — the button simply does nothing visible */
    }
  };

  /* ----------------------------------------------- the notch's quick set */

  const notchItems: NotchItem[] = [
    {
      id: 'template',
      label: 'Template',
      icon: <Layers className="size-4" />,
      value: theme.template,
      options: TEMPLATES.map((t) => ({ id: t.id, label: t.label })),
      onChange: (id) => setTheme((t) => applyTemplate(t, id as TripTheme['template'])),
    },
    {
      id: 'accent',
      label: 'Accent',
      icon: <Sparkles className="size-4" />,
      value: theme.accent,
      options: ACCENTS.map((a) => ({
        id: a.id,
        label: a.label,
        icon: <span className="inline-block size-3.5 rounded-full" style={{ background: a.id }} aria-hidden />,
      })),
      onChange: (id) => set('accent', id),
    },
    {
      id: 'effect',
      label: 'Image',
      icon: <ImageIcon className="size-4" />,
      value: theme.effect,
      options: [
        { id: 'none', label: 'Plain' },
        { id: 'dither', label: 'Dither' },
        { id: 'chromatic', label: 'Chromatic' },
      ],
      onChange: (id) => set('effect', id as TripTheme['effect']),
    },
    {
      id: 'typeSet',
      label: 'Type',
      icon: <TypeIcon className="size-4" />,
      value: theme.typeSet,
      options: [
        { id: 'sans', label: 'Inter' },
        { id: 'serif', label: 'Serif' },
        { id: 'mono', label: 'Mono' },
      ],
      onChange: (id) => set('typeSet', id as TripTheme['typeSet']),
    },
    {
      id: 'heroStyle',
      label: 'Hero',
      icon: <Layers className="size-4" />,
      value: theme.heroStyle,
      options: [
        { id: 'full', label: 'Full bleed' },
        { id: 'framed', label: 'Framed' },
        { id: 'split', label: 'Split' },
        { id: 'stacked', label: 'Stacked' },
      ],
      onChange: (id) => set('heroStyle', id as TripTheme['heroStyle']),
    },
    {
      id: 'align',
      label: 'Align',
      icon: theme.align === 'center' ? <AlignCenter className="size-4" /> : <AlignLeft className="size-4" />,
      value: theme.align,
      options: [
        { id: 'left', label: 'Left' },
        { id: 'center', label: 'Centre' },
      ],
      onChange: (id) => set('align', id as TripTheme['align']),
    },
  ];

  const inspector = (
    <>
          <div className="flex gap-0.5 overflow-x-auto border-b border-white/8 p-2">
            {TABS.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                aria-pressed={tab === t}
                className={cn(
                  'shrink-0 rounded-full px-3 py-1.5 text-[12px] font-semibold transition-colors',
                  tab === t ? 'bg-bone text-ink' : 'text-neutral-400 hover:text-bone',
                )}
              >
                {t}
              </button>
            ))}
          </div>

          {tab === 'Design' && (
            <>
              <Group title="Template">
                <div className="grid grid-cols-2 gap-2">
                  {TEMPLATES.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTheme(applyTemplate(theme, t.id))}
                      aria-pressed={theme.template === t.id}
                      className={cn(
                        'rounded-[14px] border p-2 text-left transition-colors',
                        theme.template === t.id ? 'border-white/40 bg-white/10' : 'border-white/8 hover:bg-white/5',
                      )}
                    >
                      <span className="mb-1.5 block h-9 rounded-lg" style={{ background: t.swatch }} />
                      <span className="text-[12px] font-medium">{t.label}</span>
                    </button>
                  ))}
                </div>
                <p className="text-[12px] leading-relaxed text-faint">
                  {TEMPLATES.find((t) => t.id === theme.template)?.blurb}
                </p>
              </Group>

              <Group title="Colour">
                <Swatches label="Accent" options={ACCENTS} value={theme.accent} onPick={(v) => set('accent', v)} />
                <Swatches label="Background" options={BACKGROUNDS} value={theme.background} onPick={(v) => set('background', v)} />
                <Toggle label="Accent as gradient" on={theme.accentGradient} onToggle={() => set('accentGradient', !theme.accentGradient)} />
              </Group>

              <Group title="Layout">
                <Segmented label="Page width" options={['narrow', 'regular', 'wide'] as const} value={theme.width} onPick={(v) => set('width', v)} />
                <Segmented label="Density" options={['compact', 'comfortable', 'roomy'] as const} value={theme.density} onPick={(v) => set('density', v)} />
                <Slider label="Corner radius" value={theme.radius} min={0} max={40} suffix="px" onChange={(v) => set('radius', v)} />
                <Segmented label="Card style" options={['flat', 'outline', 'glass', 'solid'] as const} value={theme.cardStyle} onPick={(v) => set('cardStyle', v)} />
                <Toggle label="Dividers between blocks" on={theme.showDividers} onToggle={() => set('showDividers', !theme.showDividers)} />
              </Group>

              <Group title="Hero">
                <Segmented options={['full', 'framed', 'split', 'stacked'] as const} value={theme.heroStyle} onPick={(v) => set('heroStyle', v)} />
                <Segmented label="Height" options={['short', 'medium', 'tall'] as const} value={theme.heroHeight} onPick={(v) => set('heroHeight', v)} />
                <Slider label="Overlay darkness" value={theme.overlay} min={0} max={100} suffix="%" onChange={(v) => set('overlay', v)} />
              </Group>
            </>
          )}

          {tab === 'Type' && (
            <>
              <Group title="Typeface">
                <Segmented options={['sans', 'serif', 'mono'] as const} value={theme.typeSet} onPick={(v) => set('typeSet', v)} />
              </Group>
              <Group title="Scale">
                <Slider label="Heading size" value={theme.headingScale} min={0.75} max={1.4} step={0.05} suffix="×" onChange={(v) => set('headingScale', v)} />
                <Slider label="Letter spacing" value={theme.tracking} min={-0.06} max={0.02} step={0.005} suffix="em" onChange={(v) => set('tracking', v)} />
              </Group>
              <Group title="Alignment">
                <Segmented options={['left', 'center'] as const} value={theme.align} onPick={(v) => set('align', v)} />
              </Group>
            </>
          )}

          {tab === 'Imagery' && (
            <>
              <Group title="Effect">
                <Segmented options={['none', 'dither', 'chromatic'] as const} value={theme.effect} onPick={(v) => set('effect', v)} />
              </Group>

              {theme.effect === 'dither' && (
                <Group title="Dither shader">
                  <Segmented label="Pattern" options={['bayer', 'halftone', 'noise', 'crosshatch'] as const} value={theme.ditherMode} onPick={(v) => set('ditherMode', v)} />
                  <Segmented label="Colour" options={['grayscale', 'duotone', 'original'] as const} value={theme.colorMode} onPick={(v) => set('colorMode', v)} />
                  <Slider label="Cell size" value={theme.grid} min={1} max={8} suffix="px" onChange={(v) => set('grid', v)} />
                </Group>
              )}

              {theme.effect === 'chromatic' && (
                <Group title="Chromatic split">
                  <Slider label="Shift" value={theme.chromaticShift} min={0} max={12} onChange={(v) => set('chromaticShift', v)} />
                  <Slider label="Displacement" value={theme.displacement} min={0} max={10} onChange={(v) => set('displacement', v)} />
                </Group>
              )}

              <Group title="Grade">
                <Slider label="Brightness" value={theme.brightness} min={0.5} max={1.5} step={0.05} suffix="×" onChange={(v) => set('brightness', v)} />
                <Slider label="Contrast" value={theme.contrast} min={0.5} max={1.6} step={0.05} suffix="×" onChange={(v) => set('contrast', v)} />
                <Slider label="Saturation" value={theme.saturation} min={0} max={1.8} step={0.05} suffix="×" onChange={(v) => set('saturation', v)} />
              </Group>

              <Group title="Finish">
                <Slider label="Film grain" value={theme.grain} min={0} max={100} suffix="%" onChange={(v) => set('grain', v)} />
                <Slider label="Vignette" value={theme.vignette} min={0} max={100} suffix="%" onChange={(v) => set('vignette', v)} />
              </Group>
            </>
          )}

          {tab === 'Blocks' && (
            <>
              <Group title="Gallery">
                <Segmented options={['grid', 'filmstrip', 'stack', 'mosaic'] as const} value={theme.galleryLayout} onPick={(v) => set('galleryLayout', v)} />
              </Group>
              <Group title="Stats">
                <Segmented options={['grid', 'row', 'inline'] as const} value={theme.statsLayout} onPick={(v) => set('statsLayout', v)} />
              </Group>
              <Group title="Quote">
                <Segmented options={['bar', 'large', 'boxed'] as const} value={theme.quoteStyle} onPick={(v) => set('quoteStyle', v)} />
              </Group>
              <Group title="Day marker">
                <Segmented options={['square', 'circle', 'plain'] as const} value={theme.dayBadge} onPick={(v) => set('dayBadge', v)} />
              </Group>
            </>
          )}

          {tab === 'Motion' && (
            <Group title="Motion">
              <Toggle label="Fade blocks in on scroll" on={theme.reveal} onToggle={() => set('reveal', !theme.reveal)} />
              <Toggle label="Tilt cards toward pointer" on={theme.tilt} onToggle={() => set('tilt', !theme.tilt)} />
              <Slider label="Tilt strength" value={theme.tiltStrength} min={0} max={24} suffix="°" onChange={(v) => set('tiltStrength', v)} />
              <Toggle label="Parallax on hero" on={theme.parallax} onToggle={() => set('parallax', !theme.parallax)} />
              <p className="text-[12px] leading-relaxed text-faint">
                Motion respects the reader&apos;s system setting — with reduced motion on, these are
                ignored.
              </p>
            </Group>
          )}
            </>
  );

  return (
    <div className="min-h-screen">
      <header className="sticky top-[61px] z-30 border-b border-white/8 bg-ink/80 backdrop-blur-xl">
        <div className="flex flex-wrap items-center gap-2 px-4 py-2.5 sm:gap-4 sm:px-6 sm:py-3">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-faint">Draft</p>
            <p className="truncate text-[17px] font-semibold tracking-[-0.015em]">{trip.title}</p>
          </div>

          <div className="flex-1" />

          <button
            type="button"
            onClick={() => setTheme(randomTheme())}
            className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-white/14 px-3 text-[13px] font-medium hover:bg-white/7 sm:px-3.5"
          >
            <Shuffle className="size-4" aria-hidden />
            <span className="hidden sm:inline">Surprise me</span>
          </button>

          <button
            type="button"
            onClick={() => setTheme(DEFAULT_THEME)}
            aria-label="Reset the design"
            className="inline-flex size-10 items-center justify-center rounded-xl border border-white/14 hover:bg-white/7"
          >
            <RotateCcw className="size-4" aria-hidden />
          </button>

          <button
            type="button"
            onClick={copyTheme}
            className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-white/14 px-3 text-[13px] font-medium hover:bg-white/7 sm:px-3.5"
          >
            {copied ? <Check className="size-4 text-teal" aria-hidden /> : <Copy className="size-4" aria-hidden />}
            <span className="hidden sm:inline">{copied ? 'Copied' : 'Theme JSON'}</span>
          </button>

          <div className="hidden gap-0.5 rounded-full border border-white/10 bg-white/5 p-1 lg:inline-flex">
            {(['desktop', 'phone'] as const).map((dv) => (
              <button
                key={dv}
                type="button"
                onClick={() => setDevice(dv)}
                aria-pressed={device === dv}
                className={cn(
                  'rounded-full px-3.5 py-1.5 text-[13px] font-medium capitalize transition-colors',
                  device === dv ? 'bg-bone text-ink' : 'text-neutral-300 hover:text-bone',
                )}
              >
                {dv}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="inline-flex min-h-10 items-center rounded-xl px-4 text-sm font-semibold text-ink"
            style={{ background: theme.accent }}
          >
            Publish
          </button>
        </div>
      </header>

      <div className="flex flex-wrap items-start gap-5 px-3 pb-48 pt-4 sm:px-6 sm:pt-5">
        {/* ------------------------------------------------ blocks rail */}
        <aside className="hidden flex-[1_1_200px] rounded-[20px] border border-white/10 bg-surface p-4 lift lg:block">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-faint">Add a block</p>
          <div className="mt-3 flex flex-col gap-2">
            {BLOCK_KINDS.map((b) => (
              <button
                key={b.type}
                type="button"
                onClick={() => addBlock(b.type)}
                className="flex items-center gap-2.5 rounded-[14px] border border-white/8 bg-white/[0.03] px-3 py-2.5 text-left text-sm font-medium transition-colors hover:border-white/20 hover:bg-white/[0.07]"
              >
                <span className="size-6 rounded-lg" style={{ background: b.swatch }} aria-hidden />
                {b.label}
                <Plus className="ml-auto size-4 text-faint" aria-hidden />
              </button>
            ))}
          </div>

          <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.14em] text-faint">
            On the page
          </p>
          <ol className="mt-3 flex flex-col gap-1">
            {blocks.map((b) => (
              <li
                key={b.id}
                className={cn(
                  'group flex items-center gap-1 rounded-lg px-1 transition-colors',
                  selected === b.id ? 'bg-white/10' : 'hover:bg-white/5',
                )}
              >
                <button
                  type="button"
                  onClick={() => setSelected(b.id)}
                  className="flex-1 truncate py-2 text-left text-[13px] capitalize"
                >
                  {b.type}
                </button>
                <button type="button" onClick={() => move(b.id, -1)} aria-label={`Move ${b.type} up`} className="p-1 text-faint hover:text-bone">
                  <ArrowUp className="size-3.5" aria-hidden />
                </button>
                <button type="button" onClick={() => move(b.id, 1)} aria-label={`Move ${b.type} down`} className="p-1 text-faint hover:text-bone">
                  <ArrowDown className="size-3.5" aria-hidden />
                </button>
                <button type="button" onClick={() => remove(b.id)} aria-label={`Remove ${b.type}`} className="p-1 text-faint hover:text-clay">
                  <Trash2 className="size-3.5" aria-hidden />
                </button>
              </li>
            ))}
          </ol>
        </aside>

        {/* ------------------------------------------------ live preview */}
        <main className="min-w-0 flex-[999_1_560px]">
          <div
            className={cn(
              'mx-auto overflow-hidden rounded-[20px] border border-white/10 lift transition-[max-width] duration-300',
              device === 'phone' ? 'max-w-[400px]' : 'max-w-none',
            )}
          >
            <TripRenderer trip={previewTrip} theme={theme} />
          </div>
        </main>

        {/* ------------------------------------------------ inspector */}
        <aside className="hidden flex-[1_1_270px] overflow-hidden rounded-[20px] border border-white/10 bg-surface lift lg:block">
          {inspector}
        </aside>
      </div>


      {/* ------------------------------------------------ mobile controls */}
      {narrow && (
        <>
          {/* One thumb-sized button opens the whole inspector. */}
          <button
            type="button"
            onClick={() => setSheetOpen(true)}
            className="fixed bottom-5 left-1/2 z-40 inline-flex -translate-x-1/2 items-center gap-2 rounded-full px-5 py-3.5 text-[15px] font-semibold text-ink shadow-[0_18px_40px_-12px_rgba(0,0,0,0.9)]"
            style={{ background: theme.accent }}
          >
            <SlidersHorizontal className="size-4" aria-hidden />
            Customise
          </button>

          {sheetOpen && (
            <div className="fixed inset-0 z-50 flex flex-col justify-end">
              <button
                type="button"
                aria-label="Close the customiser"
                onClick={() => setSheetOpen(false)}
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              />
              <div className="relative max-h-[78vh] overflow-y-auto rounded-t-[24px] border-t border-white/12 bg-surface pb-8">
                <div className="sticky top-0 z-10 flex items-center gap-3 border-b border-white/8 bg-surface/95 px-4 py-3 backdrop-blur-md">
                  <span className="text-[15px] font-semibold">Customise</span>
                  <div className="flex-1" />
                  <button
                    type="button"
                    onClick={() => setTheme(randomTheme())}
                    aria-label="Surprise me"
                    className="inline-flex size-9 items-center justify-center rounded-full border border-white/14"
                  >
                    <Shuffle className="size-4" aria-hidden />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSheetOpen(false)}
                    aria-label="Close"
                    className="inline-flex size-9 items-center justify-center rounded-full border border-white/14"
                  >
                    <X className="size-4" aria-hidden />
                  </button>
                </div>
                <div className="border-b border-white/8 px-4 py-4">
                  <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-faint">
                    Add a block
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {BLOCK_KINDS.map((b) => (
                      <button
                        key={b.type}
                        type="button"
                        onClick={() => addBlock(b.type)}
                        className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-2 text-[13px] font-medium"
                      >
                        <span className="size-3.5 rounded-full" style={{ background: b.swatch }} aria-hidden />
                        {b.label}
                        <Plus className="size-3.5 text-faint" aria-hidden />
                      </button>
                    ))}
                  </div>
                </div>
                {inspector}
              </div>
            </div>
          )}
        </>
      )}

      {/* The notch is a pointer instrument — on a phone the sheet above replaces it. */}
      {!narrow && (
        <Notch items={notchItems} position="bottom" accentColor={theme.accent} showSelectedValue />
      )}
    </div>
  );
}
