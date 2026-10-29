'use client';

import Link from 'next/link';
import { MessageSquare, Share2 } from 'lucide-react';

import { CardBody, CardContainer, CardItem } from '@/components/ui/3d-card';
import { cn } from '@/lib/utils';
import type { Trip } from '@/lib/trips';

import { VoteBar } from './vote-bar';

/**
 * A trip in the grid. Wrapped in the 3d-card so the whole card tilts toward the pointer and
 * the title, image and controls separate on the Z axis — the depth is doing the work that a
 * drop shadow alone cannot.
 */
export function TripCard({ trip, className }: { trip: Trip; className?: string }) {
  return (
    <CardContainer containerClassName="py-0" className={cn('w-full', className)}>
      <CardBody className="group/card h-auto w-full rounded-[20px] border border-white/10 bg-surface p-3 lift">
        <CardItem translateZ="60" className="w-full">
          <Link
            href={`/trip/${trip.slug}`}
            className="dither relative block h-[190px] w-full overflow-hidden rounded-[14px]"
            style={{ background: trip.gradient }}
          >
            <img
              src={trip.image}
              alt=""
              className="size-full object-cover opacity-90 transition-transform duration-500 group-hover/card:scale-105"
            />
            <span className="absolute left-3 top-3 z-10 rounded-full border border-white/16 bg-ink/60 px-2.5 py-1 text-xs font-semibold backdrop-blur-sm">
              {trip.countryCode} · {trip.region}
            </span>
            <span className="absolute bottom-3 right-3 z-10 rounded-full bg-bone px-2.5 py-1 text-xs font-semibold text-ink">
              {trip.days} days
            </span>
          </Link>
        </CardItem>

        <div className="px-2 pb-1 pt-4">
          <CardItem translateZ="40" as="div" className="w-full">
            <h3 className="text-[20px] font-bold leading-[1.14] tracking-[-0.025em]">
              <Link href={`/trip/${trip.slug}`} className="hover:text-clay">
                {trip.title}
              </Link>
            </h3>
          </CardItem>

          <CardItem translateZ="25" as="div" className="mt-3 flex items-center gap-2.5 text-sm text-neutral-400">
            <span
              className="inline-flex size-6 items-center justify-center rounded-full text-[11px] font-bold text-ink"
              style={{ background: trip.sun }}
            >
              {trip.author.initial}
            </span>
            <span>{trip.author.name}</span>
            <span aria-hidden>·</span>
            <span>{trip.when}</span>
          </CardItem>

          <CardItem translateZ="50" as="div" className="mt-4 flex w-full items-center gap-2.5">
            <VoteBar tripId={trip.id} upvotes={trip.upvotes} downvotes={trip.downvotes} />

            <span className="inline-flex items-center gap-1.5 text-sm text-neutral-400">
              <MessageSquare className="size-4" aria-hidden />
              {trip.comments}
            </span>

            <div className="flex-1" />

            <button
              type="button"
              aria-label={`Share ${trip.title}`}
              className="inline-flex size-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-neutral-300 transition-colors hover:bg-white/10 hover:text-bone"
            >
              <Share2 className="size-4" aria-hidden />
            </button>
          </CardItem>
        </div>
      </CardBody>
    </CardContainer>
  );
}
