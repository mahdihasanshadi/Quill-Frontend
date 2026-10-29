'use client';

import { useState } from 'react';
import { Flag, X } from 'lucide-react';

import { cn } from '@/lib/utils';

export const REPORT_REASONS = [
  { id: 'inappropriate', label: 'Nudity or sexual content' },
  { id: 'violence', label: 'Violence or graphic content' },
  { id: 'harassment', label: 'Harassment or hate' },
  { id: 'dangerous', label: 'Dangerous or misleading advice' },
  { id: 'spam', label: 'Spam or a scam' },
  { id: 'stolen', label: "Someone else's photos or writing" },
  { id: 'other', label: 'Something else' },
] as const;

export type ReportReason = (typeof REPORT_REASONS)[number]['id'];

/**
 * Reporting a trip.
 *
 * Two deliberate choices. The reasons are specific rather than one free-text box, because a
 * chosen category is triageable and prose is not — and "dangerous or misleading advice" earns
 * its place on a travel platform, where a wrong note about a border crossing or a trail costs
 * more than a rude comment. And the trip is hidden locally the moment it is reported: the
 * person who just saw something they did not want to see should not have to keep scrolling
 * past it while a moderator catches up.
 */
export function ReportDialog({
  tripTitle,
  onClose,
  onSubmit,
}: {
  tripTitle: string;
  onClose: () => void;
  onSubmit: (reason: ReportReason, note: string) => void;
}) {
  const [reason, setReason] = useState<ReportReason | null>(null);
  const [note, setNote] = useState('');

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center">
      <button
        type="button"
        aria-label="Cancel report"
        onClick={onClose}
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Report ${tripTitle}`}
        className="relative max-h-[90vh] w-full overflow-y-auto rounded-t-[24px] border-t border-white/12 bg-surface p-5 sm:max-w-md sm:rounded-[24px] sm:border"
      >
        <div className="mb-1 flex items-center gap-3">
          <Flag className="size-4 text-clay" aria-hidden />
          <h2 className="text-[17px] font-semibold">Report this trip</h2>
          <div className="flex-1" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="inline-flex size-9 items-center justify-center rounded-full border border-white/14"
          >
            <X className="size-4" aria-hidden />
          </button>
        </div>

        <p className="mb-4 text-[13px] leading-relaxed text-faint">
          “{tripTitle}” will be hidden from your feed straight away. Reports are anonymous to the
          author.
        </p>

        <div role="radiogroup" aria-label="Reason" className="flex flex-col gap-1.5">
          {REPORT_REASONS.map((r) => (
            <button
              key={r.id}
              type="button"
              role="radio"
              aria-checked={reason === r.id}
              onClick={() => setReason(r.id)}
              className={cn(
                'rounded-[14px] border px-4 py-3 text-left text-[14px] transition-colors',
                reason === r.id
                  ? 'border-clay bg-clay/12 text-bone'
                  : 'border-white/10 bg-white/[0.03] text-neutral-300 hover:bg-white/[0.07]',
              )}
            >
              {r.label}
            </button>
          ))}
        </div>

        <label className="mt-4 block">
          <span className="mb-1.5 block text-[12px] text-neutral-400">
            Anything else we should know? (optional)
          </span>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={3}
            className="w-full resize-none rounded-[14px] border border-white/10 bg-white/[0.03] p-3 text-[14px] outline-none placeholder:text-neutral-600 focus:border-white/25"
            placeholder="Add any detail that would help a moderator."
          />
        </label>

        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-12 flex-1 items-center justify-center rounded-xl border border-white/14 text-[15px] font-medium hover:bg-white/7"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!reason}
            onClick={() => reason && onSubmit(reason, note)}
            className="inline-flex min-h-12 flex-[1.4] items-center justify-center rounded-xl bg-clay text-[15px] font-semibold text-ink disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-neutral-500"
          >
            Submit report
          </button>
        </div>
      </div>
    </div>
  );
}
