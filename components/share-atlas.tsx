'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Check, Download, Link2, Share2, X } from 'lucide-react';

import { COUNTRY_NAMES } from '@/lib/trips';

type Stats = {
  name: string;
  handle: string;
  countries: string[];
  trips: number;
  days: number;
  stops: number;
};

const W = 1080;
const H = 1350; // 4:5 — the tallest aspect Instagram and X both show uncropped

/**
 * Turns an atlas into a card worth posting.
 *
 * The globe is captured from the live WebGL canvas rather than re-rendered, so the card shows
 * the exact view the person had spun it to — their globe, their angle. Everything is composed
 * in a 2D canvas in the browser: no server, no screenshot service, and the PNG is a real file
 * the share sheet can attach.
 */
export function ShareAtlas({
  stats,
  getGlobeCanvas,
}: {
  stats: Stats;
  getGlobeCanvas: () => HTMLCanvasElement | null;
}) {
  const [open, setOpen] = useState(false);
  const [dataUrl, setDataUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const compose = useCallback(async () => {
    const canvas = canvasRef.current ?? document.createElement('canvas');
    canvasRef.current = canvas;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // ---- ground
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#101317');
    bg.addColorStop(0.55, '#0a0a0a');
    bg.addColorStop(1, '#140f0d');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // accent glow behind the globe
    const glow = ctx.createRadialGradient(W / 2, 640, 40, W / 2, 640, 520);
    glow.addColorStop(0, 'rgba(77,166,255,0.26)');
    glow.addColorStop(1, 'rgba(77,166,255,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 180, W, 980);

    // ---- the person's own globe, as they left it
    const globe = getGlobeCanvas();
    if (globe && globe.width > 0) {
      const size = 760;
      const side = Math.min(globe.width, globe.height);
      const sx = (globe.width - side) / 2;
      const sy = (globe.height - side) / 2;
      ctx.save();
      ctx.beginPath();
      ctx.arc(W / 2, 640, size / 2, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(globe, sx, sy, side, side, W / 2 - size / 2, 640 - size / 2, size, size);
      ctx.restore();
    }

    // ---- headline
    ctx.textAlign = 'center';
    ctx.fillStyle = '#E2674A';
    ctx.font = '600 30px Inter, system-ui, sans-serif';
    ctx.letterSpacing = '6px';
    ctx.fillText('MY TRAVEL ATLAS', W / 2, 150);

    ctx.letterSpacing = '-4px';
    ctx.fillStyle = '#fafafa';
    ctx.font = '800 112px Inter, system-ui, sans-serif';
    ctx.fillText(`${stats.countries.length} countries`, W / 2, 268);

    ctx.letterSpacing = '0px';
    ctx.fillStyle = '#a3a3a3';
    ctx.font = '400 34px Inter, system-ui, sans-serif';
    ctx.fillText(`${stats.trips} trips · ${stats.days} days away · ${stats.stops} stops`, W / 2, 322);

    // ---- country chips, wrapped to fit
    const names = stats.countries.map((c) => COUNTRY_NAMES[c] ?? c);
    ctx.font = '500 30px Inter, system-ui, sans-serif';
    const padX = 26;
    const gap = 14;
    const rowH = 58;
    const maxRowWidth = W - 120;

    const rows: { text: string; w: number }[][] = [[]];
    let rowWidth = 0;
    for (const n of names) {
      const w = ctx.measureText(n).width + padX * 2;
      if (rowWidth + w + gap > maxRowWidth && rows[rows.length - 1]!.length > 0) {
        rows.push([]);
        rowWidth = 0;
      }
      rows[rows.length - 1]!.push({ text: n, w });
      rowWidth += w + gap;
    }

    let y = 1090;
    for (const row of rows.slice(0, 3)) {
      const total = row.reduce((s, c) => s + c.w, 0) + gap * (row.length - 1);
      let x = (W - total) / 2;
      for (const chip of row) {
        ctx.fillStyle = 'rgba(255,255,255,0.07)';
        roundRect(ctx, x, y, chip.w, 48, 24);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.14)';
        ctx.lineWidth = 2;
        roundRect(ctx, x, y, chip.w, 48, 24);
        ctx.stroke();
        ctx.fillStyle = '#ECE7DD';
        ctx.textAlign = 'left';
        ctx.fillText(chip.text, x + padX, y + 33);
        x += chip.w + gap;
      }
      ctx.textAlign = 'center';
      y += rowH;
    }

    // ---- footer
    ctx.fillStyle = '#fafafa';
    ctx.font = '800 38px Inter, system-ui, sans-serif';
    ctx.letterSpacing = '-1px';
    // Measured rather than nudged by eye, so a long handle cannot collide with the wordmark.
    ctx.textAlign = 'left';
    const markW = ctx.measureText('Quill.').width;
    ctx.font = '400 30px Inter, system-ui, sans-serif';
    const handle = `@${stats.handle}`;
    const handleW = ctx.measureText(handle).width;
    const spacing = 22;
    const startX = (W - (markW + spacing + handleW)) / 2;

    ctx.font = '800 38px Inter, system-ui, sans-serif';
    ctx.fillText('Quill', startX, H - 76);
    ctx.fillStyle = '#E2674A';
    ctx.fillText('.', startX + ctx.measureText('Quill').width, H - 76);

    ctx.letterSpacing = '0px';
    ctx.fillStyle = '#737373';
    ctx.font = '400 30px Inter, system-ui, sans-serif';
    ctx.fillText(handle, startX + markW + spacing, H - 76);
    ctx.textAlign = 'center';

    setDataUrl(canvas.toDataURL('image/png'));
  }, [getGlobeCanvas, stats]);

  useEffect(() => {
    if (open) void compose();
  }, [open, compose]);

  const shareUrl =
    typeof window === 'undefined' ? '' : `${window.location.origin}/atlas?u=${stats.handle}`;
  const shareText = `I've been to ${stats.countries.length} countries — ${stats.trips} trips, ${stats.days} days away.`;

  const download = () => {
    if (!dataUrl) return;
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `quill-atlas-${stats.handle}.png`;
    a.click();
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard unavailable — the other routes still work */
    }
  };

  /**
   * The native sheet is the only path that can hand the actual PNG to Instagram, WhatsApp or
   * Messages. Where it is missing, or cannot take files, the per-network links below post the
   * text and URL instead.
   */
  const nativeShare = async () => {
    if (!dataUrl) return;
    try {
      const blob = await (await fetch(dataUrl)).blob();
      const file = new File([blob], `quill-atlas-${stats.handle}.png`, { type: 'image/png' });
      const payload: ShareData = { title: 'My travel atlas', text: shareText, url: shareUrl };
      if (navigator.canShare?.({ files: [file] })) payload.files = [file];
      await navigator.share(payload);
    } catch {
      /* dismissed, or unsupported */
    }
  };

  const canNativeShare = typeof navigator !== 'undefined' && 'share' in navigator;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-bone px-5 text-[15px] font-semibold text-ink transition-colors hover:bg-neutral-200"
      >
        <Share2 className="size-4" aria-hidden />
        Share my atlas
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
          <button
            type="button"
            aria-label="Close"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          />

          <div className="relative max-h-[92vh] w-full overflow-y-auto rounded-t-[24px] border-t border-white/12 bg-surface p-5 sm:max-w-md sm:rounded-[24px] sm:border">
            <div className="mb-4 flex items-center gap-3">
              <h2 className="text-[17px] font-semibold">Share your atlas</h2>
              <div className="flex-1" />
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close"
                className="inline-flex size-9 items-center justify-center rounded-full border border-white/14"
              >
                <X className="size-4" aria-hidden />
              </button>
            </div>

            <div className="mb-4 overflow-hidden rounded-[16px] border border-white/10 bg-ink">
              {dataUrl ? (
                <img src={dataUrl} alt="Your shareable travel atlas card" className="w-full" />
              ) : (
                <div className="grid aspect-[4/5] place-items-center text-sm text-faint">
                  Drawing your card…
                </div>
              )}
            </div>

            <div className="flex flex-col gap-2">
              {canNativeShare && (
                <button
                  type="button"
                  onClick={nativeShare}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-clay text-[15px] font-semibold text-ink"
                >
                  <Share2 className="size-4" aria-hidden />
                  Share…
                </button>
              )}

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={download}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/14 text-[14px] font-medium hover:bg-white/7"
                >
                  <Download className="size-4" aria-hidden />
                  Save PNG
                </button>
                <button
                  type="button"
                  onClick={copyLink}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/14 text-[14px] font-medium hover:bg-white/7"
                >
                  {copied ? <Check className="size-4 text-teal" aria-hidden /> : <Link2 className="size-4" aria-hidden />}
                  {copied ? 'Copied' : 'Copy link'}
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <a
                  href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center justify-center rounded-xl border border-white/14 text-[13px] font-medium hover:bg-white/7"
                >
                  X
                </a>
                <a
                  href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center justify-center rounded-xl border border-white/14 text-[13px] font-medium hover:bg-white/7"
                >
                  Facebook
                </a>
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center justify-center rounded-xl border border-white/14 text-[13px] font-medium hover:bg-white/7"
                >
                  WhatsApp
                </a>
              </div>

              <p className="mt-1 text-[12px] leading-relaxed text-faint">
                Instagram has no web share target — save the PNG and post it, or use Share… on a
                phone to send it straight there.
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
