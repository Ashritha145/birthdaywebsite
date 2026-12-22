import { useState } from 'react';
import { Heart, ImageOff, Sparkles } from 'lucide-react';
import type { BirthdayPageItem } from '../data/birthdayContent';

/** Hardcover Front Cover */
export function FrontCoverPage({
  coverTitle,
  coverSubtitle,
  friendName,
  coverDateLine,
}: {
  coverTitle: string;
  coverSubtitle: string;
  friendName: string;
  coverDateLine: string;
}) {
  return (
    <div className="book-cover-surface relative h-full w-full overflow-hidden rounded-r-md border border-pink-400/35 shadow-[inset_10px_0_24px_rgba(0,0,0,0.68)]">
      {/* Subtle spine seam line */}
      <div className="pointer-events-none absolute inset-y-0 left-3 w-px bg-gradient-to-b from-transparent via-pink-200/25 to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 left-0 w-4 bg-gradient-to-r from-black/60 to-transparent" />

      {/* Ornate rose-gold/pink foil border frame */}
      <div className="pointer-events-none absolute inset-4 rounded-sm border border-pink-300/35 sm:inset-5" />
      <div className="pointer-events-none absolute inset-5 rounded-sm border border-purple-300/20 sm:inset-6" />

      {/* Corner ornaments */}
      <span className="pointer-events-none absolute left-4 top-4 h-3 w-3 border-l-2 border-t-2 border-pink-300/60 sm:left-5 sm:top-5" />
      <span className="pointer-events-none absolute right-4 top-4 h-3 w-3 border-r-2 border-t-2 border-pink-300/60 sm:right-5 sm:top-5" />
      <span className="pointer-events-none absolute bottom-4 left-4 h-3 w-3 border-b-2 border-l-2 border-pink-300/60 sm:bottom-5 sm:left-5" />
      <span className="pointer-events-none absolute bottom-4 right-4 h-3 w-3 border-b-2 border-r-2 border-pink-300/60 sm:bottom-5 sm:right-5" />

      {/* Content */}
      <div className="relative z-10 flex h-full flex-col items-center justify-between px-7 py-10 text-center sm:px-9 sm:py-12">
        <div className="flex items-center gap-2 text-pink-200/75">
          <span className="h-px w-6 bg-pink-300/40" />
          <span className="font-sans text-[10px] uppercase tracking-[0.26em]">
            {coverSubtitle}
          </span>
          <span className="h-px w-6 bg-pink-300/40" />
        </div>

        <div className="flex flex-col items-center">
          <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-full border border-pink-300/40 bg-pink-500/10 shadow-[0_0_28px_rgba(255,46,147,0.38)]">
            <Heart className="h-5 w-5 fill-pink-400 text-pink-300" />
          </div>

          <h3 className="text-glow-soft font-display text-3xl font-semibold tracking-wide text-pink-50 sm:text-4xl">
            {coverTitle}
          </h3>

          <div className="my-4 h-px w-20 bg-gradient-to-r from-transparent via-pink-300/75 to-transparent" />

          <p className="font-script text-3xl text-pink-300 drop-shadow-[0_0_16px_rgba(255,46,147,0.65)] sm:text-4xl">
            {friendName}
          </p>
        </div>

        <div className="flex flex-col items-center gap-2">
          <span className="font-serif text-xs italic tracking-[0.2em] text-purple-200/75">
            {coverDateLine}
          </span>
          <span className="font-sans text-[9px] uppercase tracking-[0.24em] text-pink-200/60">
            Click or swipe to open
          </span>
        </div>
      </div>
    </div>
  );
}

/** Inside Front Cover Dedication Page */
export function DedicationPage({
  label,
  heading,
  message,
  from,
  side,
}: {
  label: string;
  heading: string;
  message: string;
  from: string;
  side: 'left' | 'right';
}) {
  return (
    <div
      className={`book-paper paper-grain relative h-full w-full overflow-hidden border border-[#e6d2c5] ${
        side === 'left' ? 'spine-shadow-left rounded-l-sm' : 'spine-shadow-right rounded-r-sm'
      }`}
    >
      <div className="pointer-events-none absolute inset-4 rounded-sm border border-pink-900/10" />
      <div className="relative z-10 flex h-full flex-col items-center justify-center px-6 py-8 text-center sm:px-9">
        <span className="font-sans text-[10px] font-semibold uppercase tracking-[0.28em] text-pink-700/70">
          {label}
        </span>

        <div className="my-4 flex items-center gap-2 text-pink-400">
          <span className="h-px w-8 bg-pink-300/60" />
          <Sparkles className="h-3.5 w-3.5" />
          <span className="h-px w-8 bg-pink-300/60" />
        </div>

        <h4 className="font-display text-2xl font-semibold italic leading-snug text-[#32122f] sm:text-[1.65rem]">
          {heading}
        </h4>

        <p className="mt-5 max-w-[268px] whitespace-pre-line font-serif text-[1.03rem] leading-relaxed text-[#4f2d49] sm:text-lg">
          {message}
        </p>

        <p className="mt-7 font-script text-2xl text-pink-700/85 sm:text-3xl">{from}</p>
      </div>
    </div>
  );
}

/** Main Personalized Photo + Message Page */
export function BookPage({
  page,
  side,
  pageNumber,
  totalMemoryPages,
}: {
  page: BirthdayPageItem;
  side: 'left' | 'right';
  pageNumber: number;
  totalMemoryPages: number;
}) {
  const [imgError, setImgError] = useState(false);
  const isLandscape = page.aspectHint === 'landscape';

  return (
    <div
      className={`book-paper paper-grain relative h-full w-full overflow-hidden border border-[#e6d2c5] ${
        side === 'left' ? 'spine-shadow-left rounded-l-sm' : 'spine-shadow-right rounded-r-sm'
      }`}
    >
      {/* Subtle delicate inner frame */}
      <div className="pointer-events-none absolute inset-2.5 rounded-sm border border-[#7c355c]/10 sm:inset-3" />

      <div className="relative z-10 flex h-full flex-col justify-between px-4 py-4 sm:px-6 sm:py-5">
        {/* Top chapter label */}
        <div className="flex items-center justify-between border-b border-pink-900/10 pb-1.5">
          <span className="font-sans text-[9px] font-semibold uppercase tracking-[0.24em] text-pink-700/75 sm:text-[10px]">
            {page.dateLabel || `Memory ${String(pageNumber).padStart(2, '0')}`}
          </span>
          <span className="font-serif text-[11px] italic text-[#7b526d]">
            {pageNumber} / {totalMemoryPages}
          </span>
        </div>

        {/* Photographic Mat Frame (preserves exact aspect ratio without stretching or cropping) */}
        <div className="my-2 flex min-h-0 flex-1 flex-col items-center justify-center sm:my-2.5">
          <div
            className={`relative flex w-full flex-col items-center justify-center rounded-[3px] bg-white p-2 shadow-[0_8px_22px_rgba(52,14,40,0.15)] ring-1 ring-black/5 ${
              isLandscape ? 'max-h-[62%] py-2' : 'h-full max-h-[96%]'
            }`}
          >
            {/* Delicate corner photo-mount tabs */}
            <span className="pointer-events-none absolute left-1 top-1 h-2.5 w-2.5 border-l-2 border-t-2 border-pink-300/80" />
            <span className="pointer-events-none absolute right-1 top-1 h-2.5 w-2.5 border-r-2 border-t-2 border-pink-300/80" />
            <span className="pointer-events-none absolute bottom-1 left-1 h-2.5 w-2.5 border-b-2 border-l-2 border-pink-300/80" />
            <span className="pointer-events-none absolute bottom-1 right-1 h-2.5 w-2.5 border-b-2 border-r-2 border-pink-300/80" />

            {imgError ? (
              <div className="flex h-40 w-full flex-col items-center justify-center gap-2 rounded-sm bg-pink-50/70 px-3 text-center text-[#7c355c]">
                <ImageOff className="h-6 w-6 opacity-60" />
                <p className="font-sans text-[11px] font-medium">Image not found</p>
                <p className="break-all font-sans text-[9px] opacity-75">{page.image}</p>
              </div>
            ) : (
              <img
                src={page.image}
                alt={page.alt}
                loading="eager"
                decoding="sync"
                draggable={false}
                onError={() => setImgError(true)}
                className={`block max-h-full max-w-full select-none rounded-[2px] object-contain ${
                  isLandscape ? 'w-full' : 'h-full w-auto'
                }`}
              />
            )}
          </div>

          {page.caption && (
            <p className="mt-1.5 font-serif text-[11px] italic text-[#7a4b68] sm:text-xs">
              {page.caption}
            </p>
          )}
        </div>

        {/* Bottom Heading + Personal Message */}
        <div className="shrink-0 border-t border-pink-900/10 pt-2 text-center sm:pt-2.5">
          <h4 className="font-display text-base font-semibold leading-tight text-[#2d102a] sm:text-[1.14rem]">
            {page.heading}
          </h4>
          <p
            onPointerDown={(e) => {
              const el = e.currentTarget;
              if (el.scrollHeight > el.clientHeight) e.stopPropagation();
            }}
            onTouchStart={(e) => {
              const el = e.currentTarget;
              if (el.scrollHeight > el.clientHeight) e.stopPropagation();
            }}
            onWheel={(e) => {
              const el = e.currentTarget;
              if (el.scrollHeight > el.clientHeight) e.stopPropagation();
            }}
            className="book-message-scroll mt-1.5 max-h-[8.2rem] overflow-y-auto whitespace-pre-line pr-1 font-serif text-[0.86rem] leading-[1.4] text-[#4c2b46] sm:max-h-[9rem] sm:text-[0.94rem]"
          >
            {page.message}
          </p>
        </div>
      </div>
    </div>
  );
}

/** Pre-Finale Keepsake Closing Note Page */
export function ClosingNotePage({
  label,
  heading,
  message,
  side,
}: {
  label: string;
  heading: string;
  message: string;
  side: 'left' | 'right';
}) {
  return (
    <div
      className={`book-paper paper-grain relative h-full w-full overflow-hidden border border-[#e6d2c5] ${
        side === 'left' ? 'spine-shadow-left rounded-l-sm' : 'spine-shadow-right rounded-r-sm'
      }`}
    >
      <div className="pointer-events-none absolute inset-4 rounded-sm border border-pink-900/10" />
      <div className="relative z-10 flex h-full flex-col items-center justify-center px-6 py-10 text-center sm:px-9">
        <span className="font-sans text-[10px] font-semibold uppercase tracking-[0.26em] text-pink-700/70">
          {label}
        </span>

        <h4 className="mt-4 font-display text-2xl font-semibold text-[#2e102b] sm:text-3xl">
          {heading}
        </h4>

        <div className="my-4 h-px w-16 bg-gradient-to-r from-transparent via-pink-400/70 to-transparent" />

        <p className="max-w-[268px] whitespace-pre-line font-serif text-[1.05rem] leading-relaxed text-[#4f2d49] sm:text-lg">
          {message}
        </p>

        <div className="mt-7 flex h-11 w-11 items-center justify-center rounded-full border border-pink-400/40 bg-pink-100/70 text-pink-600 shadow-[0_0_20px_rgba(255,46,147,0.2)]">
          <Heart className="h-4 w-4 fill-pink-500 text-pink-500" />
        </div>
      </div>
    </div>
  );
}

/** Inside Back Endpaper inviting user to the final full-screen message */
export function FinalePromptPage({
  buttonText,
  onOpenFinale,
  side,
}: {
  buttonText: string;
  onOpenFinale: () => void;
  side: 'left' | 'right';
}) {
  return (
    <div
      className={`book-paper paper-grain relative h-full w-full overflow-hidden border border-[#e6d2c5] ${
        side === 'left' ? 'spine-shadow-left rounded-l-sm' : 'spine-shadow-right rounded-r-sm'
      }`}
    >
      <div className="pointer-events-none absolute inset-4 rounded-sm border border-pink-900/10" />
      <div className="relative z-10 flex h-full flex-col items-center justify-center px-6 py-10 text-center">
        <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-pink-500/15 to-purple-500/15 ring-1 ring-pink-400/35">
          <Heart className="h-6 w-6 fill-pink-500 text-pink-500" />
        </div>

        <p className="font-sans text-[10px] uppercase tracking-[0.26em] text-pink-700/70">
          One Last Surprise
        </p>

        <h4 className="mt-2 font-display text-2xl font-semibold italic text-[#2e102b]">
          Turn or tap below
        </h4>

        <button
          type="button"
          onPointerDown={(e) => e.stopPropagation()}
          onMouseDown={(e) => e.stopPropagation()}
          onTouchStart={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            onOpenFinale();
          }}
          className="mt-7 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-pink-600 via-fuchsia-600 to-purple-600 px-6 py-2.5 font-sans text-xs font-medium uppercase tracking-[0.16em] text-white shadow-[0_8px_24px_rgba(219,22,116,0.38)] transition-transform duration-200 hover:scale-[1.03] active:scale-[0.98]"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>{buttonText}</span>
        </button>
      </div>
    </div>
  );
}

/** Hardcover Back Cover */
export function BackCoverPage({
  friendName,
  buttonText,
  onOpenFinale,
}: {
  friendName: string;
  buttonText: string;
  onOpenFinale: () => void;
}) {
  return (
    <div className="book-cover-surface relative h-full w-full overflow-hidden rounded-l-md border border-pink-400/35 shadow-[inset_-10px_0_24px_rgba(0,0,0,0.68)]">
      <div className="pointer-events-none absolute inset-y-0 right-3 w-px bg-gradient-to-b from-transparent via-pink-200/25 to-transparent" />
      <div className="pointer-events-none absolute inset-4 rounded-sm border border-pink-300/30 sm:inset-5" />

      <div className="relative z-10 flex h-full flex-col items-center justify-center px-8 text-center">
        <Heart className="mb-4 h-7 w-7 fill-pink-400 text-pink-300 drop-shadow-[0_0_16px_rgba(255,46,147,0.85)]" />
        <p className="font-script text-3xl text-pink-200 sm:text-4xl">{friendName}</p>
        <p className="mt-2 font-sans text-[10px] uppercase tracking-[0.26em] text-purple-200/75">
          The End of This Book
        </p>

        <button
          type="button"
          onPointerDown={(e) => e.stopPropagation()}
          onMouseDown={(e) => e.stopPropagation()}
          onTouchStart={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            onOpenFinale();
          }}
          className="mt-8 inline-flex items-center gap-2 rounded-full border border-pink-300/45 bg-pink-500/20 px-6 py-2.5 font-sans text-xs font-medium uppercase tracking-[0.18em] text-pink-50 backdrop-blur-sm transition-all duration-300 hover:bg-pink-500/35 hover:shadow-[0_0_28px_rgba(255,46,147,0.5)]"
        >
          <Sparkles className="h-3.5 w-3.5 text-pink-200" />
          <span>{buttonText}</span>
        </button>
      </div>
    </div>
  );
}
