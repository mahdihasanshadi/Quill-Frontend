'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlignCenter,
  AlignLeft,
  Check,
  Image as ImageIcon,
  Layers,
  Plus,
  Quote,
  Sparkles,
  Type as TypeIcon,
} from 'lucide-react';

import { Notch, type NotchItem } from '@/components/ui/notch';
import { TripRenderer } from '@/components/trip-renderer';
import { cn } from '@/lib/utils';
import {
  ACCENTS,
  BACKGROUNDS,
  DEFAULT_THEME,
  TEMPLATES,
  applyTemplate,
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

/**
 * The builder.
 *
 * Three surfaces, in order of how much the author uses them: the notch along the bottom for
 * the handful of choices that restyle the whole post, the inspector on the right for the
 * selected block, and the blocks rail on the left for adding more. The preview in the middle
 * is the real renderer, not a mock-up of one.
 */
export function Builder({ trip }: { trip: Trip }) {
  const [theme, setTheme] = useState<TripTheme>(DEFAULT_THEME);
  const [blocks, setBlocks] = useState<TripBlock[]>(trip.blocks);
  const [selected, setSelected] = useState<string>(trip.blocks[0]?.id ?? 'hero');
  const [device, setDevice] = useState<'desktop' | 'phone'>('desktop');

  const set = <K extends keyof TripTheme>(key: K, value: TripTheme[K]) =>
    setTheme((t) => ({ ...t, [key]: value }));

  const previewTrip = useMemo(() => ({ ...trip, blocks }), [trip, blocks]);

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

  /* ------------------------------------------------- the notch's controls */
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
        icon: (
          <span
            className="inline-block size-3.5 rounded-full"
            style={{ background: a.id }}
            aria-hidden
          />
        ),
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
      id: 'hero',
      label: 'Hero',
      icon: <Quote className="size-4" />,
      value: theme.hero,
      options: [
        { id: 'full', label: 'Full bleed' },
        { id: 'framed', label: 'Framed' },
        { id: 'split', label: 'Split' },
      ],
      onChange: (id) => set('hero', id as TripTheme['hero']),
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

  return (
    <div className="min-h-screen">
      {/* top bar */}
      <header className="sticky top-[61px] z-30 border-b border-white/8 bg-ink/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center gap-4 px-6 py-3 sm:px-8">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-faint">Draft</p>
            <p className="text-[17px] font-semibold tracking-[-0.015em]">{trip.title}</p>
          </div>

          <div className="flex-1" />

          <div className="inline-flex gap-0.5 rounded-full border border-white/10 bg-white/5 p-1">
            {(['desktop', 'phone'] as const).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDevice(d)}
                aria-pressed={device === d}
                className={cn(
                  'rounded-full px-3.5 py-1.5 text-[13px] font-medium capitalize transition-colors',
                  device === d ? 'bg-bone text-ink' : 'text-neutral-300 hover:text-bone',
                )}
              >
                {d}
              </button>
            ))}
          </div>

          <span className="inline-flex items-center gap-2 text-[13px] text-faint">
            <Check className="size-3.5 text-teal" aria-hidden />
            Saved
          </span>

          <Link
            href={`/trip/${trip.slug}`}
            className="inline-flex min-h-10 items-center rounded-xl border border-white/14 px-4 text-sm font-semibold hover:bg-white/7"
          >
            Preview
          </Link>
          <button
            type="button"
            className="inline-flex min-h-10 items-center rounded-xl px-4 text-sm font-semibold text-ink"
            style={{ background: theme.accent }}
          >
            Publish
          </button>
        </div>
      </header>

      <div className="mx-auto flex max-w-[1600px] flex-wrap items-start gap-5 px-6 pb-44 pt-5 sm:px-8">
        {/* blocks rail */}
        <aside className="flex-[1_1_210px] rounded-[20px] border border-white/10 bg-surface p-4 lift">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-faint">Blocks</p>
          <p className="mb-3 mt-1 text-[13px] text-faint">Click to add to the page.</p>
          <div className="flex flex-col gap-2">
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
          <ol className="mt-3 flex flex-col gap-1.5">
            {blocks.map((b) => (
              <li key={b.id}>
                <button
                  type="button"
                  onClick={() => setSelected(b.id)}
                  aria-pressed={selected === b.id}
                  className={cn(
                    'w-full truncate rounded-lg px-2.5 py-2 text-left text-[13px] transition-colors',
                    selected === b.id ? 'bg-white/10 text-bone' : 'text-neutral-400 hover:bg-white/5',
                  )}
                >
                  {b.type}
                </button>
              </li>
            ))}
          </ol>
        </aside>

        {/* live preview — the real renderer */}
        <main className="min-w-0 flex-[999_1_600px]">
          <div
            className={cn(
              'mx-auto overflow-hidden rounded-[20px] border border-white/10 lift transition-[max-width] duration-300',
              device === 'phone' ? 'max-w-[400px]' : 'max-w-none',
            )}
          >
            <TripRenderer trip={previewTrip} theme={theme} />
          </div>
        </main>

        {/* inspector */}
        <aside className="flex-[1_1_250px] space-y-4">
          <Panel title="Background">
            <div className="flex flex-wrap gap-2">
              {BACKGROUNDS.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => set('background', b.id)}
                  aria-label={b.label}
                  aria-pressed={theme.background === b.id}
                  className={cn(
                    'size-9 rounded-full border-2 transition-transform',
                    theme.background === b.id ? 'border-bone scale-110' : 'border-white/15',
                  )}
                  style={{ background: b.id }}
                />
              ))}
            </div>
          </Panel>

          {theme.effect === 'dither' && (
            <Panel title="Dither">
              <Choice
                options={['bayer', 'halftone', 'noise', 'crosshatch']}
                value={theme.ditherMode}
                onPick={(v) => set('ditherMode', v as TripTheme['ditherMode'])}
              />
              <p className="mb-2 mt-4 text-[12px] text-faint">Colour</p>
              <Choice
                options={['grayscale', 'duotone', 'original']}
                value={theme.colorMode}
                onPick={(v) => set('colorMode', v as TripTheme['colorMode'])}
              />
              <label className="mt-4 block text-[12px] text-faint">
                Grid size · {theme.grid}px
                <input
                  type="range"
                  min={1}
                  max={8}
                  value={theme.grid}
                  onChange={(e) => set('grid', Number(e.target.value))}
                  className="mt-2 w-full accent-clay"
                />
              </label>
            </Panel>
          )}

          <Panel title="Density">
            <Choice
              options={['compact', 'comfortable', 'roomy']}
              value={theme.density}
              onPick={(v) => set('density', v as TripTheme['density'])}
            />
          </Panel>

          <Panel title="Corners">
            <Choice
              options={['sharp', 'soft', 'round']}
              value={theme.corners}
              onPick={(v) => set('corners', v as TripTheme['corners'])}
            />
          </Panel>

          <Panel title="Extras">
            <div className="flex flex-col gap-2.5">
              <Toggle label="Tilt cards toward pointer" on={theme.tilt} onToggle={() => set('tilt', !theme.tilt)} />
              <Toggle label="Film grain overlay" on={theme.grain} onToggle={() => set('grain', !theme.grain)} />
            </div>
          </Panel>

          <Panel title="Starting point">
            <p className="mb-3 text-[13px] leading-relaxed text-faint">
              {TEMPLATES.find((t) => t.id === theme.template)?.blurb}
            </p>
            <div className="grid grid-cols-2 gap-2">
              {TEMPLATES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTheme((cur) => applyTemplate(cur, t.id))}
                  aria-pressed={theme.template === t.id}
                  className={cn(
                    'rounded-[14px] border p-2 text-left transition-colors',
                    theme.template === t.id ? 'border-white/40 bg-white/10' : 'border-white/8 hover:bg-white/5',
                  )}
                >
                  <span className="mb-1.5 block h-10 rounded-lg" style={{ background: t.swatch }} />
                  <span className="text-[13px] font-medium">{t.label}</span>
                </button>
              ))}
            </div>
          </Panel>
        </aside>
      </div>

      {/* the notch — the controls that restyle the whole post */}
      <Notch items={notchItems} position="bottom" accentColor={theme.accent} showSelectedValue />
    </div>
  );
}

/* ------------------------------------------------------------- bits */

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-[20px] border border-white/10 bg-surface p-4 lift">
      <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-faint">
        {title}
      </p>
      {children}
    </section>
  );
}

function Choice({
  options,
  value,
  onPick,
}: {
  options: string[];
  value: string;
  onPick: (v: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {options.map((o) => (
        <button
          key={o}
          type="button"
          onClick={() => onPick(o)}
          aria-pressed={value === o}
          className={cn(
            'rounded-full border px-3 py-1.5 text-[12px] font-medium capitalize transition-colors',
            value === o
              ? 'border-transparent bg-bone text-ink'
              : 'border-white/10 bg-white/5 text-neutral-300 hover:bg-white/10',
          )}
        >
          {o}
        </button>
      ))}
    </div>
  );
}

function Toggle({ label, on, onToggle }: { label: string; on: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      role="switch"
      aria-checked={on}
      className="flex items-center justify-between gap-3 text-left text-[13px] text-neutral-300"
    >
      {label}
      <span
        className={cn(
          'relative h-5 w-9 shrink-0 rounded-full transition-colors',
          on ? 'bg-teal' : 'bg-white/15',
        )}
      >
        <span
          className={cn(
            'absolute top-0.5 size-4 rounded-full bg-bone transition-all',
            on ? 'left-[18px]' : 'left-0.5',
          )}
        />
      </span>
    </button>
  );
}
