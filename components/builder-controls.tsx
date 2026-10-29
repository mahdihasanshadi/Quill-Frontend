'use client';

import { cn } from '@/lib/utils';

/** Small, consistent control primitives so the inspector reads as one instrument. */

export function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-b border-white/8 px-4 py-4 last:border-0">
      <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-faint">
        {title}
      </p>
      <div className="flex flex-col gap-3">{children}</div>
    </section>
  );
}

export function Segmented<T extends string>({
  label,
  options,
  value,
  onPick,
}: {
  label?: string;
  options: readonly T[];
  value: T;
  onPick: (v: T) => void;
}) {
  return (
    <div>
      {label && <p className="mb-1.5 text-[12px] text-neutral-400">{label}</p>}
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
    </div>
  );
}

export function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  suffix = '',
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  suffix?: string;
  onChange: (v: number) => void;
}) {
  return (
    <label className="block">
      <span className="mb-1 flex items-baseline justify-between text-[12px] text-neutral-400">
        {label}
        <span className="tabular-nums text-neutral-500">
          {value}
          {suffix}
        </span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-clay"
      />
    </label>
  );
}

export function Swatches({
  label,
  options,
  value,
  onPick,
}: {
  label?: string;
  options: { id: string; label: string }[];
  value: string;
  onPick: (v: string) => void;
}) {
  return (
    <div>
      {label && <p className="mb-1.5 text-[12px] text-neutral-400">{label}</p>}
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            onClick={() => onPick(o.id)}
            aria-label={o.label}
            aria-pressed={value === o.id}
            title={o.label}
            className={cn(
              'size-8 rounded-full border-2 transition-transform',
              value === o.id ? 'scale-110 border-bone' : 'border-white/15 hover:scale-105',
            )}
            style={{ background: o.id }}
          />
        ))}
      </div>
    </div>
  );
}

export function Toggle({
  label,
  on,
  onToggle,
}: {
  label: string;
  on: boolean;
  onToggle: () => void;
}) {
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
