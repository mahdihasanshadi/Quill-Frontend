'use client';

import dynamic from 'next/dynamic';
import { motion } from 'motion/react';

import { ChromaticImage } from '@/components/ui/chromatic-image';
import { cn } from '@/lib/utils';
import {
  DENSITY,
  HERO_HEIGHTS,
  TYPESETS,
  WIDTHS,
  accentBackground,
  cardChrome,
  imageFilter,
  type TripTheme,
} from '@/lib/theme';
import type { Trip, TripBlock } from '@/lib/trips';

/** WebGL, and only pulled in when the author actually picks the dither effect. */
const DitherShader = dynamic(() => import('@/components/ui/dither-shader'), { ssr: false });

/**
 * Renders a trip from its blocks and its theme.
 *
 * Used by both the published page and the builder's live preview — same component, same props.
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
  const type = TYPESETS[theme.typeSet];
  const centered = theme.align === 'center';

  return (
    <article
      className={cn('relative w-full overflow-hidden', type.cls)}
      style={{ background: theme.background, borderRadius: theme.radius }}
    >
      {theme.grain > 0 && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-30 mix-blend-overlay"
          style={{
            opacity: theme.grain / 180,
            backgroundImage:
              'repeating-radial-gradient(circle at 0 0, rgba(255,255,255,0.7) 0 1px, transparent 1px 3px)',
            backgroundSize: '3px 3px',
          }}
        />
      )}

      {theme.vignette > 0 && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-20"
          style={{
            background: `radial-gradient(ellipse at center, transparent 42%, rgba(0,0,0,${
              theme.vignette / 110
            }) 100%)`,
          }}
        />
      )}

      <Hero trip={trip} theme={theme} centered={centered} type={type} />

      <div
        className={cn(
          'mx-auto flex w-full flex-col px-4 pb-16 sm:px-10',
          WIDTHS[theme.width],
          d.gap,
          theme.heroStyle === 'full' ? 'pt-12' : 'pt-10',
          centered && 'items-center text-center',
        )}
      >
        {chrome && (
          <div className={cn('flex w-full flex-wrap items-center gap-3', centered && 'justify-center')}>
            <span
              className="inline-flex size-10 items-center justify-center rounded-full text-sm font-bold text-ink"
              style={{ background: accentBackground(theme) }}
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

        {trip.blocks.map((block, i) => (
          <Reveal key={block.id} on={theme.reveal} index={i}>
            {theme.showDividers && i > 0 && (
              <hr className="mb-8 border-0 border-t border-white/10" aria-hidden />
            )}
            <Block block={block} theme={theme} trip={trip} type={type} />
          </Reveal>
        ))}
      </div>
    </article>
  );
}

/** Blocks fade up as they enter — off entirely when the author turns reveal off. */
function Reveal({
  on,
  index,
  children,
}: {
  on: boolean;
  index: number;
  children: React.ReactNode;
}) {
  if (!on) return <div className="w-full">{children}</div>;
  return (
    <motion.div
      className="w-full"
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.04, 0.2), ease: [0.2, 0.8, 0.2, 1] }}
    >
      {children}
    </motion.div>
  );
}

/* ------------------------------------------------------------------ hero */

function Hero({
  trip,
  theme,
  centered,
  type,
}: {
  trip: Trip;
  theme: TripTheme;
  centered: boolean;
  type: { cls: string };
}) {
  const h = HERO_HEIGHTS[theme.heroHeight];

  const title = (
    <div className={cn('w-full', WIDTHS[theme.width], centered && 'mx-auto text-center')}>
      <p
        className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em]"
        style={{ color: theme.accent }}
      >
        {trip.countryCode} · {trip.region}
      </p>
      <h1
        className={cn('text-balance font-extrabold leading-[0.95]', type.cls)}
        style={{
          fontSize: `clamp(30px, ${4.4 * theme.headingScale}vw, ${60 * theme.headingScale}px)`,
          letterSpacing: `${theme.tracking}em`,
        }}
      >
        {trip.title}
      </h1>
      <p className="mt-4 max-w-xl text-[17px] leading-relaxed text-neutral-400 [[data-center]_&]:mx-auto">
        {trip.subtitle}
      </p>
    </div>
  );

  if (theme.heroStyle === 'split') {
    return (
      <header className="grid grid-cols-1 items-center gap-6 px-4 pt-8 sm:gap-8 sm:px-10 sm:pt-12 md:grid-cols-2">
        {title}
        <Figure trip={trip} theme={theme} className={cn('w-full', h.framed)} rounded />
      </header>
    );
  }

  if (theme.heroStyle === 'framed') {
    return (
      <header className="px-4 pt-8 sm:px-10 sm:pt-12">
        <Figure trip={trip} theme={theme} className={cn('w-full', h.framed)} rounded />
        <div className={cn('mx-auto pt-8', centered && 'text-center')}>{title}</div>
      </header>
    );
  }

  if (theme.heroStyle === 'stacked') {
    return (
      <header className="px-4 pt-8 sm:px-10 sm:pt-12">
        <div className={cn('mx-auto pb-8', centered && 'text-center')}>{title}</div>
        <Figure trip={trip} theme={theme} className={cn('w-full', h.framed)} rounded />
      </header>
    );
  }

  // full bleed
  return (
    <header className="relative">
      <Figure trip={trip} theme={theme} className={cn('w-full', h.full)} />
      <div
        className="absolute inset-x-0 bottom-0 px-4 pb-8 pt-24 sm:px-10 sm:pb-10 sm:pt-32"
        style={{
          background: `linear-gradient(to top, rgba(0,0,0,${theme.overlay / 100}) 8%, rgba(0,0,0,${
            theme.overlay / 220
          }) 55%, transparent)`,
        }}
      >
        <div className={cn('mx-auto', centered && 'text-center')}>{title}</div>
      </div>
    </header>
  );
}

/** One image, through whichever effect the theme asks for. */
function Figure({
  trip,
  theme,
  className,
  rounded,
  src,
}: {
  trip: Trip;
  theme: TripTheme;
  className?: string;
  rounded?: boolean;
  src?: string;
}) {
  const radius = rounded ? theme.radius : 0;
  const url = src ?? trip.image;

  if (theme.effect === 'chromatic') {
    return (
      <div className={cn('overflow-hidden', className)} style={{ borderRadius: radius }}>
        <ChromaticImage
          src={url}
          alt={trip.title}
          className="size-full object-cover"
          chromaticShift={theme.chromaticShift}
          displacement={theme.displacement}
        />
      </div>
    );
  }

  if (theme.effect === 'dither') {
    return (
      <div
        className={cn('relative overflow-hidden', className)}
        style={{ borderRadius: radius, filter: imageFilter(theme) }}
      >
        <DitherShader
          src={url}
          gridSize={theme.grid}
          ditherMode={theme.ditherMode}
          colorMode={theme.colorMode === 'duotone' ? 'duotone' : theme.colorMode}
          primaryColor={theme.background}
          secondaryColor={theme.colorMode === 'duotone' ? theme.accent : '#f5f5f5'}
          threshold={0.5}
          className="size-full"
        />
      </div>
    );
  }

  return (
    <div
      className={cn('relative overflow-hidden', className)}
      style={{ borderRadius: radius, background: trip.gradient }}
    >
      <img
        src={url}
        alt={trip.title}
        className="size-full object-cover"
        style={{ filter: imageFilter(theme) }}
      />
    </div>
  );
}

/* ---------------------------------------------------------------- blocks */

function Block({
  block,
  theme,
  trip,
  type,
}: {
  block: TripBlock;
  theme: TripTheme;
  trip: Trip;
  type: { cls: string };
}) {
  const d = DENSITY[theme.density];
  const chrome = cardChrome(theme);
  const r = { borderRadius: theme.radius };

  switch (block.type) {
    case 'stats': {
      if (theme.statsLayout === 'inline') {
        return (
          <section className="flex w-full flex-wrap items-baseline gap-x-6 gap-y-2">
            {block.items.map((s) => (
              <p key={s.label} className="text-[15px] text-neutral-400">
                <strong className="text-[18px] font-bold" style={{ color: theme.accent }}>
                  {s.value}
                </strong>{' '}
                {s.label}
              </p>
            ))}
          </section>
        );
      }
      return (
        <section
          className={cn(
            'grid w-full gap-3',
            theme.statsLayout === 'row' ? 'grid-cols-2 md:grid-cols-4' : 'grid-cols-2',
          )}
        >
          {block.items.map((s) => (
            <div key={s.label} className={cn('p-4', chrome)} style={r}>
              <p
                className={cn('text-[26px] font-extrabold leading-none', type.cls)}
                style={{
                  color: theme.accentGradient ? undefined : theme.accent,
                  background: theme.accentGradient ? accentBackground(theme) : undefined,
                  backgroundClip: theme.accentGradient ? 'text' : undefined,
                  WebkitBackgroundClip: theme.accentGradient ? 'text' : undefined,
                  WebkitTextFillColor: theme.accentGradient ? 'transparent' : undefined,
                  letterSpacing: `${theme.tracking}em`,
                }}
              >
                {s.value}
              </p>
              <p className="mt-1.5 text-[13px] text-neutral-400">{s.label}</p>
            </div>
          ))}
        </section>
      );
    }

    case 'day':
      return (
        <section className={cn('w-full', chrome, d.pad)} style={r}>
          <div className="mb-3 flex flex-wrap items-center gap-3">
            {theme.dayBadge !== 'plain' ? (
              <span
                className={cn(
                  'inline-flex size-11 items-center justify-center text-base font-extrabold text-ink',
                  theme.dayBadge === 'circle' ? 'rounded-full' : 'rounded-xl',
                )}
                style={{ background: accentBackground(theme) }}
              >
                {String(block.day).padStart(2, '0')}
              </span>
            ) : (
              <span
                className="text-[13px] font-semibold uppercase tracking-[0.16em]"
                style={{ color: theme.accent }}
              >
                Day {block.day}
              </span>
            )}
            <h2
              className={cn('text-[22px] font-bold', type.cls)}
              style={{ letterSpacing: `${theme.tracking}em` }}
            >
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

    case 'gallery': {
      const imgs = block.tone.map(() => trip.image);
      if (theme.galleryLayout === 'filmstrip') {
        return (
          <section className="-mx-2 flex w-full snap-x gap-3 overflow-x-auto px-2 pb-2">
            {imgs.map((src, i) => (
              <Figure
                key={i}
                trip={trip}
                theme={theme}
                src={src}
                rounded
                className="h-52 w-[70%] shrink-0 snap-start md:w-[46%]"
              />
            ))}
          </section>
        );
      }
      if (theme.galleryLayout === 'stack') {
        return (
          <section className="flex w-full flex-col gap-3">
            {imgs.map((src, i) => (
              <Figure key={i} trip={trip} theme={theme} src={src} rounded className="h-64 w-full" />
            ))}
          </section>
        );
      }
      if (theme.galleryLayout === 'mosaic') {
        return (
          <section className="grid w-full grid-cols-3 grid-rows-2 gap-3">
            <Figure trip={trip} theme={theme} rounded className="col-span-2 row-span-2 h-full min-h-56" />
            <Figure trip={trip} theme={theme} rounded className="h-full min-h-26" />
            <Figure trip={trip} theme={theme} rounded className="h-full min-h-26" />
          </section>
        );
      }
      return (
        <section className="grid w-full grid-cols-3 gap-3">
          {imgs.map((src, i) => (
            <Figure key={i} trip={trip} theme={theme} src={src} rounded className="h-36 w-full" />
          ))}
        </section>
      );
    }

    case 'tip':
      return (
        <section
          className="w-full p-6"
          style={{ ...r, border: `1px solid ${theme.accent}55`, background: `${theme.accent}14` }}
        >
          <p
            className="mb-2 text-[11px] font-semibold uppercase tracking-[0.16em]"
            style={{ color: theme.accent }}
          >
            Know before you go
          </p>
          <h3 className={cn('mb-2 text-[19px] font-bold', type.cls)}>{block.title}</h3>
          <p className={cn('text-[16px] text-neutral-300', d.lead)}>{block.body}</p>
        </section>
      );

    case 'quote': {
      if (theme.quoteStyle === 'large') {
        return (
          <section className="w-full py-4 text-center">
            <blockquote
              className={cn('mx-auto max-w-2xl font-extrabold leading-[1.12]', type.cls)}
              style={{ fontSize: `${34 * theme.headingScale}px`, letterSpacing: `${theme.tracking}em` }}
            >
              “{block.body}”
            </blockquote>
            {block.attribution && (
              <p className="mt-4 text-[14px] text-neutral-500">— {block.attribution}</p>
            )}
          </section>
        );
      }
      if (theme.quoteStyle === 'boxed') {
        return (
          <section className={cn('w-full p-6', chrome)} style={r}>
            <blockquote className={cn('text-[21px] font-semibold leading-snug', type.cls)}>
              “{block.body}”
            </blockquote>
            {block.attribution && (
              <p className="mt-3 text-[14px] text-neutral-500">— {block.attribution}</p>
            )}
          </section>
        );
      }
      return (
        <section className="w-full py-2">
          <blockquote
            className={cn('border-l-2 pl-6 text-[26px] font-bold leading-[1.2]', type.cls)}
            style={{ borderColor: theme.accent, letterSpacing: `${theme.tracking}em` }}
          >
            “{block.body}”
          </blockquote>
          {block.attribution && (
            <p className="mt-3 pl-6 text-[14px] text-neutral-500">— {block.attribution}</p>
          )}
        </section>
      );
    }

    case 'text':
      return <p className={cn('w-full text-[17px] text-neutral-300', d.lead)}>{block.body}</p>;

    default:
      return null;
  }
}
