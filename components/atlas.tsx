'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';

import { ShareAtlas } from '@/components/share-atlas';
import type { GlobeMarker } from '@/components/ui/3d-globe';
import { COUNTRY_NAMES, countriesVisited, type Trip } from '@/lib/trips';

/**
 * The globe is WebGL and ships three.js with it, so it is loaded only in the browser and only
 * on this route — importing it statically would put the whole renderer in the shared bundle
 * for screens that never draw a globe.
 */
const Globe3D = dynamic(() => import('@/components/ui/3d-globe').then((m) => m.Globe3D), {
  ssr: false,
  loading: () => (
    <div className="grid h-[360px] place-items-center rounded-[20px] border border-white/10 bg-surface sm:h-[460px] lg:h-[560px]">
      <p className="text-sm text-faint">Spinning up the globe…</p>
    </div>
  ),
});

const TOTAL_COUNTRIES = 195;

export function Atlas({ trips, owner }: { trips: Trip[]; owner: { name: string; handle: string } }) {
  const [activeSlug, setActiveSlug] = useState(trips[0]?.slug ?? null);
  const [hovered, setHovered] = useState<string | null>(null);
  const globeWrapRef = useRef<HTMLDivElement | null>(null);
  const [globeReady, setGlobeReady] = useState(false);

  /**
   * Hold the placeholder until the globe has actually drawn something.
   *
   * The obvious signal — preloading the earth texture and lifting on `onload` — is wrong:
   * once the image is cached that fires immediately while three.js still has to decode it,
   * upload it to the GPU and render a frame, so the placeholder vanished and left the same
   * empty black box it was meant to cover. Sampling the canvas is the honest test, because
   * the question being asked is literally "is there anything on screen yet". The drawing
   * buffer is preserved for the share card, which is what makes it readable at all.
   */
  useEffect(() => {
    let timer = 0;
    let stopped = false;

    const painted = () => {
      const canvas = globeWrapRef.current?.querySelector('canvas');
      if (!canvas || !canvas.width) return false;
      try {
        const probe = document.createElement('canvas');
        probe.width = 48;
        probe.height = 48;
        const ctx = probe.getContext('2d');
        if (!ctx) return false;
        ctx.drawImage(canvas, 0, 0, 48, 48);
        const { data } = ctx.getImageData(0, 0, 48, 48);
        for (let i = 0; i < data.length; i += 4) {
          if (data[i]! > 12 || data[i + 1]! > 12 || data[i + 2]! > 12) return true;
        }
      } catch {
        // A tainted or not-yet-ready canvas: fall through and try again.
      }
      return false;
    };

    const poll = () => {
      if (stopped) return;
      if (painted()) {
        setGlobeReady(true);
        return;
      }
      timer = window.setTimeout(poll, 250);
    };
    poll();

    // Never trap the viewer behind a placeholder: if WebGL fails outright, show the panel.
    const bail = window.setTimeout(() => setGlobeReady(true), 25_000);

    return () => {
      stopped = true;
      window.clearTimeout(timer);
      window.clearTimeout(bail);
    };
  }, []);

  /** The share card draws the live globe exactly as the viewer has spun it. */
  const getGlobeCanvas = useCallback(
    () => globeWrapRef.current?.querySelector('canvas') ?? null,
    [],
  );

  /**
   * One marker per stop, carrying its trip's cover photo. `label` is what the globe shows on
   * hover and what we match back on click — the component hands the marker itself to the
   * callback, so the lookup is by identity of the data we gave it, not by index.
   */
  const { markers, markerTrip } = useMemo(() => {
    const markers: GlobeMarker[] = [];
    const markerTrip = new Map<string, Trip>();

    for (const trip of trips) {
      for (const loc of trip.locations) {
        const label = `${loc.placeName} · ${trip.title}`;
        markers.push({ lat: loc.lat, lng: loc.lng, src: trip.image, label, size: 0.055 });
        markerTrip.set(label, trip);
      }
    }
    return { markers, markerTrip };
  }, [trips]);

  const visited = countriesVisited(trips);
  const active = trips.find((t) => t.slug === activeSlug) ?? trips[0];
  const days = trips.reduce((sum, t) => sum + t.days, 0);

  /**
   * Config and handlers are memoised, and that is load-bearing rather than a micro-optimisation.
   *
   * Globe3D merges `config` through a useMemo keyed on the object itself, so a fresh literal
   * each render re-renders the scene and remounts every marker. Each marker is a drei <Html>,
   * which tears down its own React root on unmount — under React 19 that throws
   * `removeChild ... not a child of this node` and kills the whole canvas. Selecting or
   * hovering a pin re-renders this component, so with inline props the globe destroyed itself
   * on first interaction. Stable references keep the markers mounted.
   */
  const globeConfig = useMemo(
    () => ({
      atmosphereColor: '#4da6ff',
      atmosphereIntensity: 20,
      bumpScale: 5,
      autoRotateSpeed: 0.3,
      backgroundColor: null,
    }),
    [],
  );

  const handleMarkerClick = useCallback(
    (marker: GlobeMarker) => {
      const trip = marker.label ? markerTrip.get(marker.label) : undefined;
      if (trip) setActiveSlug(trip.slug);
    },
    [markerTrip],
  );

  const handleMarkerHover = useCallback(
    (marker: GlobeMarker | null) => setHovered(marker?.label ?? null),
    [],
  );

  return (
    <main className="mx-auto max-w-7xl px-4 pb-24 sm:px-10">
      <section className="flex flex-wrap items-end gap-4 pb-6 pt-8 sm:gap-5 sm:pb-7 sm:pt-12">
        <div className="min-w-0 flex-[999_1_420px]">
          <p className="mb-3.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-faint">
            {owner.name} · @{owner.handle}
          </p>
          <h1 className="text-[38px] font-extrabold leading-[0.98] tracking-[-0.04em] sm:text-[52px]">
            My atlas<span className="text-clay">.</span>
          </h1>
          <p className="mt-3 max-w-xl text-[17px] text-neutral-400">
            Every place you have written up, pinned where it happened. Click a pin to open the
            trip it belongs to.
          </p>
        </div>
      </section>

      <div className="flex flex-wrap items-start gap-7">
        <div className="min-w-0 flex-[999_1_560px]">
          <div
            ref={globeWrapRef}
            className="relative h-[360px] overflow-hidden rounded-[20px] border border-white/10 bg-surface lift sm:h-[460px] lg:h-[560px]"
          >
            <Globe3D
              markers={markers}
              config={globeConfig}
              onMarkerClick={handleMarkerClick}
              onMarkerHover={handleMarkerHover}
            />

            {!globeReady && (
              <div className="absolute inset-0 grid place-items-center bg-surface">
                <div className="flex flex-col items-center gap-4">
                  <div className="size-28 animate-pulse rounded-full bg-gradient-to-br from-[#2a4a6a] via-[#1b2c3d] to-[#101317] ring-1 ring-white/10" />
                  <p className="text-sm text-faint">Bringing the world into focus…</p>
                </div>
              </div>
            )}

            {hovered && (
              <p className="pointer-events-none absolute bottom-4 left-4 rounded-full border border-white/14 bg-ink/80 px-3.5 py-2 text-[13px] backdrop-blur-sm">
                {hovered}
              </p>
            )}
          </div>
        </div>

        <aside className="flex flex-[1_1_330px] flex-col gap-5">
          <div className="rounded-[20px] border border-white/10 bg-surface p-6 lift">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-faint">
              Ground covered
            </p>
            <div className="mb-3.5 mt-3 flex items-baseline gap-2.5">
              <span className="text-[44px] font-extrabold leading-none tracking-[-0.04em] sm:text-[54px]">
                {visited.length}
              </span>
              <span className="text-base text-neutral-400">of {TOTAL_COUNTRIES} countries</span>
            </div>

            <div
              className="h-2.5 overflow-hidden rounded-full bg-white/8"
              role="img"
              aria-label={`${visited.length} of ${TOTAL_COUNTRIES} countries visited`}
            >
              <div
                className="h-full rounded-full bg-teal"
                style={{ width: `${(visited.length / TOTAL_COUNTRIES) * 100}%` }}
              />
            </div>

            <div className="mt-4 flex flex-wrap gap-2 text-[13px]">
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5">
                {trips.length} trips
              </span>
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5">
                {days} days away
              </span>
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5">
                {markers.length} stops
              </span>
            </div>

            <div className="mt-5">
              <ShareAtlas
                stats={{
                  name: owner.name,
                  handle: owner.handle,
                  countries: visited,
                  trips: trips.length,
                  days,
                  stops: markers.length,
                }}
                getGlobeCanvas={getGlobeCanvas}
              />
            </div>
          </div>

          {active && (
            <div className="overflow-hidden rounded-[20px] border border-white/10 bg-surface lift">
              <div className="dither relative h-40" style={{ background: active.gradient }}>
                <img src={active.image} alt="" className="size-full object-cover opacity-90" />
              </div>
              <div className="p-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-faint">
                  {active.countryCode} · {COUNTRY_NAMES[active.countryCode] ?? active.region}
                </p>
                <h2 className="mt-2 text-[22px] font-bold leading-[1.12] tracking-[-0.025em]">
                  {active.title}
                </h2>
                <p className="mt-2 text-[15px] leading-relaxed text-neutral-400">{active.blurb}</p>
                <Link
                  href={`/trip/${active.slug}`}
                  className="mt-4 inline-flex min-h-11 items-center justify-center rounded-xl bg-bone px-5 text-[15px] font-semibold text-ink hover:bg-neutral-200"
                >
                  Open trip
                </Link>
              </div>
            </div>
          )}

          <div className="rounded-[20px] border border-white/10 bg-surface p-6 lift">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-faint">
              Countries pinned
            </p>
            <div className="mt-3.5 flex flex-wrap gap-2">
              {visited.map((c) => (
                <span
                  key={c}
                  className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[13px]"
                >
                  {COUNTRY_NAMES[c] ?? c}
                </span>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
