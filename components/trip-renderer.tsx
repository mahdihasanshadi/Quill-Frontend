'use client';

import dynamic from 'next/dynamic';

import { ChromaticImage } from '@/components/ui/chromatic-image';
import { CardBody, CardContainer, CardItem } from '@/components/ui/3d-card';
import { cn } from '@/lib/utils';
import { CORNERS, DENSITY, TYPESETS, type TripTheme } from '@/lib/theme';
import type { Trip, TripBlock } from '@/lib/trips';

/** WebGL, and only needed when the author actually picks the dither effect. */
const DitherShader = dynamic(() => import('@/components/ui/dither-shader'), { ssr: false });

/**
 * Renders a trip from its blocks and its theme.
 *
 * Used by both the published page and the builder's preview — same component, same props, so
 * what the author tunes is literally what a reader gets. A separate "preview" renderer is the
 * usual way these two drift apart.
 */
export function TripRenderer({
  trip,
  theme,
  chrome = true,
}: {
  trip: Trip;
  theme: TripTheme;
  chrome?: boolean;
}) {
  const d = DENSITY[theme.density];
  const corner = CORNERS[theme.corners];
  const type = TYPESETS[theme.typeSet];
  const centered = theme.align === 'center';

  return (
    <article
      className={cn('relative w-full overflow-hidden', type.body, corner)}
      style={{ background: theme.background }}
    >
      {theme.grain && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-20 opacity-[0.12] mix-blend-overlay"
          style={{
            backgroundImage:
              'repeating-radial-gradient(circle at 0 0, rgba(255,255,255,0.6) 0 1px, transparent 1px 3px)',
            backgroundSize: '3px 3px',
          }}
        />
      )}

      <Hero trip={trip} theme={theme} corner={corner} type={type} centered={centered} />

      <div
        className={cn(
          'mx-auto flex max-w-3xl flex-col px-6 pb-16 sm:px-10',
          d.gap,
          theme.hero === 'full' ? 'pt-12' : 'pt-10',
          centered && 'items-center text-center',
        )}
      >
        {chrome && (
          <div className={cn('flex flex-wrap items-center gap-3', centered && 'justify-center')}>
            <span
              className="inline-flex size-10 items-center justify-center rounded-full text-sm font-bold text-ink"
              style={{ background: theme.accent }}
            >
              {trip.author.initial}
            </span>
            <div className={cn(centered && 'text-center')}>
              <p className="text-[15px] font-semibold">{trip.author.name}</p>
              <p className="text-[13px] text-neutral-500">
                {trip.when} · {trip.days} days · {trip.countryCode}
              </p>
            </div>
          </div>
        )}

        {trip.blocks.map((block) => (
          <Block key={block.id} block={block} theme={theme} corner={corner} type={type} trip={trip} />
        ))}
      </div>
    </article>
  );
}

/* ------------------------------------------------------------------ hero */

function Hero({
  trip,
  theme,
  corner,
  type,
  centered,
}: {
  trip: Trip;
  theme: TripTheme;
  corner: string;
  type: { display: string };
  centered: boolean;
}) {
  const title = (
    <div className={cn('max-w-3xl', centered && 'mx-auto text-center')}>
      <p
        className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em]"
        style={{ color: theme.accent }}
      >
        {trip.countryCode} · {trip.region}
      </p>
      <h1
        className={cn(
          'text-balance font-extrabold leading-[0.95] tracking-[-0.04em]',
          type.display,
          theme.density === 'compact' ? 'text-[40px]' : 'text-[clamp(34px,5vw,60px)]',
        )}
      >
        {trip.title}
      </h1>
      <p className="mt-4 max-w-xl text-[17px] leading-relaxed text-neutral-400">
        {trip.subtitle}
      </p>
    </div>
  );

  if (theme.hero === 'split') {
    return (
      <header className="grid grid-cols-1 items-center gap-8 px-6 pt-12 sm:px-10 md:grid-cols-2">
        {title}
        <Figure trip={trip} theme={theme} className={cn('h-[320px] w-full', corner)} />
      </header>
    );
  }

  if (theme.hero === 'framed') {
    return (
      <header className="px-6 pt-12 sm:px-10">
        <Figure trip={trip} theme={theme} className={cn('h-[380px] w-full', corner)} />
        <div className="pt-8">{title}</div>
      </header>
    );
  }

  // full bleed
  return (
    <header className="relative">
      <Figure trip={trip} theme={theme} className="h-[520px] w-full" />
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/60 to-transparent px-6 pb-10 pt-28 sm:px-10">
        {title}
      </div>
    </header>
  );
}

/**
 * One image, rendered through whichever effect the theme asks for.
 *
 * Both effects are real WebGL components, so this is where the cost lives — one canvas per
 * figure. Blocks that repeat imagery (the gallery) deliberately stay plain `img`.
 */
function Figure({
  trip,
  theme,
  className,
}: {
  trip: Trip;
  theme: TripTheme;
  className?: string;
}) {
  if (theme.effect === 'chromatic') {
    return (
      <ChromaticImage
        src={trip.image}
        alt={trip.title}
        className={cn('object-cover', className)}
        chromaticShift={3}
        displacement={2}
      />
    );
  }

  if (theme.effect === 'dither') {
    return (
      <div className={cn('relative overflow-hidden', className)}>
        <DitherShader
          src={trip.image}
          gridSize={theme.grid}
          ditherMode={theme.ditherMode}
          colorMode={theme.colorMode === 'duotone' ? 'duotone' : theme.colorMode}
          primaryColor="#0a0a0a"
          secondaryColor={theme.colorMode === 'duotone' ? theme.accent : '#f5f5f5'}
          threshold={0.5}
          className="size-full"
        />
      </div>
    );
  }

  return (
    <div className={cn('relative overflow-hidden', className)} style={{ background: trip.gradient }}>
      <img src={trip.image} alt={trip.title} className="size-full object-cover" />
    </div>
  );
}

/* ---------------------------------------------------------------- blocks */

function Block({
  block,
  theme,
  corner,
  type,
  trip,
}: {
  block: TripBlock;
  theme: TripTheme;
  corner: string;
  type: { display: string };
  trip: Trip;
}) {
  const d = DENSITY[theme.density];

  switch (block.type) {
    case 'stats':
      return (
        <section className="grid w-full grid-cols-2 gap-3 md:grid-cols-4">
          {block.items.map((s) => (
            <div
              key={s.label}
              className={cn('border border-white/10 bg-white/[0.03] p-4', corner)}
            >
              <p
                className={cn('text-[26px] font-extrabold leading-none tracking-[-0.03em]', type.display)}
                style={{ color: theme.accent }}
              >
                {s.value}
              </p>
              <p className="mt-1.5 text-[13px] text-neutral-400">{s.label}</p>
            </div>
          ))}
        </section>
      );

    case 'day':
      return (
        <section className={cn('w-full border border-white/10 bg-white/[0.03]', corner, d.pad)}>
          <div className="mb-3 flex flex-wrap items-center gap-3">
            <span
              className="inline-flex size-11 items-center justify-center rounded-xl text-base font-extrabold text-ink"
              style={{ background: theme.accent }}
            >
              {String(block.day).padStart(2, '0')}
            </span>
            <h2 className={cn('text-[22px] font-bold tracking-[-0.02em]', type.display)}>
              {block.title}
            </h2>
            {block.duration && (
              <span className="ml-auto rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[13px] text-neutral-300">
                {block.duration}
              </span>
            )}
          </div>
          <p className={cn('text-[17px] text-neutral-300', d.lead)}>{block.body}</p>
        </section>
      );

    case 'gallery':
      return (
        <section className="grid w-full grid-cols-3 gap-3">
          {block.tone.map((tone, i) => (
            <div
              key={`${tone}-${i}`}
              className={cn('dither relative h-36 overflow-hidden', corner)}
              style={{ background: tone }}
            >
              <img src={trip.image} alt="" className="size-full object-cover opacity-80" />
            </div>
          ))}
        </section>
      );

    case 'tip':
      return (
        <section
          className={cn('w-full border p-6', corner)}
          style={{ borderColor: `${theme.accent}55`, background: `${theme.accent}14` }}
        >
          <p
            className="mb-2 text-[11px] font-semibold uppercase tracking-[0.16em]"
            style={{ color: theme.accent }}
          >
            Know before you go
          </p>
          <h3 className={cn('mb-2 text-[19px] font-bold tracking-[-0.02em]', type.display)}>
            {block.title}
          </h3>
          <p className={cn('text-[16px] text-neutral-300', d.lead)}>{block.body}</p>
        </section>
      );

    case 'quote':
      return (
        <section className="w-full py-2">
          <blockquote
            className={cn(
              'border-l-2 pl-6 text-[26px] font-bold leading-[1.2] tracking-[-0.025em]',
              type.display,
            )}
            style={{ borderColor: theme.accent }}
          >
            “{block.body}”
          </blockquote>
          {block.attribution && (
            <p className="mt-3 pl-6 text-[14px] text-neutral-500">— {block.attribution}</p>
          )}
        </section>
      );

    case 'text':
      return <p className={cn('w-full text-[17px] text-neutral-300', d.lead)}>{block.body}</p>;

    default:
      return null;
  }
}

/** The card the gallery shows, themed — so a trip's styling reaches its thumbnail too. */
export function ThemedTripCard({ trip, theme }: { trip: Trip; theme: TripTheme }) {
  const inner = (
    <div
      className={cn('overflow-hidden border border-white/10', CORNERS[theme.corners])}
      style={{ background: theme.background }}
    >
      <Figure trip={trip} theme={theme} className="h-44 w-full" />
      <div className="p-5">
        <p
          className="text-[11px] font-semibold uppercase tracking-[0.16em]"
          style={{ color: theme.accent }}
        >
          {trip.countryCode} · {trip.days} days
        </p>
        <h3
          className={cn(
            'mt-2 text-[19px] font-bold leading-tight tracking-[-0.02em]',
            TYPESETS[theme.typeSet].display,
          )}
        >
          {trip.title}
        </h3>
      </div>
    </div>
  );

  if (!theme.tilt) return inner;

  return (
    <CardContainer containerClassName="py-0">
      <CardBody className="h-auto w-full">
        <CardItem translateZ="50" className="w-full">
          {inner}
        </CardItem>
      </CardBody>
    </CardContainer>
  );
}
