import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import HTMLFlipBook, { type HTMLFlipBookHandle } from 'react-pageflip';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, QrCode, Sparkles } from 'lucide-react';
import type { BirthdayContentConfig } from '../data/birthdayContent';
import { FloatingHearts } from './FloatingHearts';
import {
  BackCoverPage,
  BookPage,
  ClosingNotePage,
  DedicationPage,
  FinalePromptPage,
  FrontCoverPage,
} from './BookPage';

type FlipState = 'read' | 'fold_corner' | 'flipping' | 'user_fold';

interface BirthdayBookProps {
  content: BirthdayContentConfig;
  onFinishBook: () => void;
  onOpenQR: () => void;
}

interface BookDimensions {
  width: number;
  height: number;
  isPortrait: boolean;
}

/** Heavier, slower keepsake paper turn duration (ms). */
const FLIPPING_TIME_MS = 980;
/** Delay after outer entrance settles before swinging the front cover open automatically. */
const AUTO_OPEN_DELAY_MS = 1150;

function computeBookDimensions(): BookDimensions {
  if (typeof window === 'undefined') {
    return { width: 410, height: 550, isPortrait: false };
  }
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const isPortrait = vw < 768;

  if (isPortrait) {
    const availW = Math.min(vw - 28, 390);
    const availH = Math.min(vh - 210, 560);
    const width = Math.max(260, Math.min(availW, availH * 0.72));
    const height = Math.round(width / 0.72);
    return {
      width: Math.round(width),
      height: Math.min(height, Math.max(380, availH)),
      isPortrait: true,
    };
  }

  // Two-page spread on tablet & desktop (guaranteed zero horizontal overflow)
  const maxSpreadW = Math.min(vw - 96, 920);
  const maxH = Math.min(vh - 215, 600);
  const pageWByWidth = maxSpreadW / 2;
  const pageWByHeight = maxH * 0.75;
  const width = Math.round(Math.max(290, Math.min(pageWByWidth, pageWByHeight)));
  const height = Math.round(width / 0.75);
  return { width, height, isPortrait: false };
}

export function BirthdayBook({ content, onFinishBook, onOpenQR }: BirthdayBookProps) {
  const flipBookRef = useRef<HTMLFlipBookHandle | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const hasAutoOpenedRef = useRef(false);
  const userInteractedRef = useRef(false);

  const [dims, setDims] = useState<BookDimensions>(() => computeBookDimensions());
  const [currentPage, setCurrentPage] = useState(0);
  const [flipState, setFlipState] = useState<FlipState>('read');
  const [bookReady, setBookReady] = useState(false);
  const [edgePulseKey, setEdgePulseKey] = useState(0);

  // Build balanced page list so `showCover` spreads are always mathematically even
  const innerNeedsExtraLeaf = useMemo(() => {
    const innerCount = 1 + content.pages.length + 1; // dedication + photos + closingNote
    return innerCount % 2 === 1;
  }, [content.pages.length]);

  const totalPages = useMemo(() => {
    const innerCount = 1 + content.pages.length + 1 + (innerNeedsExtraLeaf ? 1 : 0);
    return 1 + innerCount + 1; // front cover + inner + back cover
  }, [content.pages.length, innerNeedsExtraLeaf]);

  useEffect(() => {
    const handleResize = () => {
      const next = computeBookDimensions();
      setDims((prev) =>
        Math.abs(prev.width - next.width) > 12 ||
        Math.abs(prev.height - next.height) > 12 ||
        prev.isPortrait !== next.isPortrait
          ? next
          : prev
      );
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Cancel auto-open as soon as user interacts manually with the book
  const markUserInteracted = useCallback(() => {
    userInteractedRef.current = true;
  }, []);

  // Initial cinematic cover swing open (runs once after outer entrance settles).
  // Note: react-pageflip attaches `onInit` AFTER `loadFromHTML()`, so we check the
  // imperative `pageFlip()` ref directly inside the timeout rather than gating on `onInit`.
  useEffect(() => {
    if (hasAutoOpenedRef.current) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      hasAutoOpenedRef.current = true;
      return;
    }

    const timer = window.setTimeout(() => {
      if (hasAutoOpenedRef.current || userInteractedRef.current) return;
      const instance = flipBookRef.current?.pageFlip();
      if (!instance) return;
      if (instance.getCurrentPageIndex() === 0) {
        hasAutoOpenedRef.current = true;
        setBookReady(true);
        setEdgePulseKey((k) => k + 1);
        instance.flipNext('bottom');
      }
    }, AUTO_OPEN_DELAY_MS);

    return () => window.clearTimeout(timer);
  }, []);

  // Sync pure-CSS active spread markers directly on page DOM nodes
  // so page inner animations settle smoothly without ever recreating `bookPages`
  useEffect(() => {
    const stageEl = stageRef.current;
    if (!stageEl) return;

    const visibleIndices = new Set<number>();
    if (currentPage === 0 || currentPage >= totalPages - 1 || dims.isPortrait) {
      visibleIndices.add(currentPage);
    } else {
      // Two-page spread with showCover=true: left is odd index, right is even index
      const leftIdx = currentPage % 2 === 1 ? currentPage : currentPage - 1;
      visibleIndices.add(leftIdx);
      visibleIndices.add(leftIdx + 1);
    }

    const pageNodes = stageEl.querySelectorAll<HTMLElement>('[data-book-page]');
    pageNodes.forEach((node) => {
      const idx = Number(node.getAttribute('data-book-page'));
      node.setAttribute('data-spread-active', visibleIndices.has(idx) ? 'true' : 'false');
    });
  }, [currentPage, totalPages, dims.isPortrait, flipState, bookReady]);

  const handleInit = useCallback((e: { data: { page: number; mode: 'portrait' | 'landscape' } }) => {
    setCurrentPage(e.data.page);
    setBookReady(true);
  }, []);

  const handleFlipEvent = useCallback((e: { data: number }) => {
    setCurrentPage(e.data);
    setEdgePulseKey((k) => k + 1);
  }, []);

  const handleChangeState = useCallback((e: { data: FlipState }) => {
    setFlipState(e.data);
    if (e.data === 'user_fold' || e.data === 'flipping') {
      userInteractedRef.current = true;
    }
    if (e.data === 'flipping') {
      setEdgePulseKey((k) => k + 1);
    }
    // Re-sync actual page index when a fold settles cleanly back to 'read'
    if (e.data === 'read') {
      const instance = flipBookRef.current?.pageFlip();
      if (instance) {
        setCurrentPage(instance.getCurrentPageIndex());
      }
    }
  }, []);

  const isBusyFlipping = flipState === 'flipping';

  const handleFlipPrev = useCallback(() => {
    markUserInteracted();
    if (isBusyFlipping) return;
    const instance = flipBookRef.current?.pageFlip();
    if (!instance || instance.getCurrentPageIndex() <= 0) return;
    setEdgePulseKey((k) => k + 1);
    instance.flipPrev('bottom');
  }, [isBusyFlipping, markUserInteracted]);

  const handleFlipNext = useCallback(() => {
    markUserInteracted();
    if (isBusyFlipping) return;
    const instance = flipBookRef.current?.pageFlip();
    const actualPage = instance ? instance.getCurrentPageIndex() : currentPage;
    if (actualPage >= totalPages - 1) {
      onFinishBook();
      return;
    }
    setEdgePulseKey((k) => k + 1);
    instance?.flipNext('bottom');
  }, [currentPage, isBusyFlipping, markUserInteracted, onFinishBook, totalPages]);

  // Keyboard navigation synced with flipState
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') handleFlipNext();
      if (e.key === 'ArrowLeft') handleFlipPrev();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleFlipNext, handleFlipPrev]);

  // Build a flat, strictly valid, memoized array of book pages:
  // - Never contains `false`/`null` (which crashes react-pageflip's cloneElement)
  // - Stays referentially stable across `currentPage` / `flipState` updates so curls never jitter
  const bookPages = useMemo(() => {
    const items = [
      <FrontCoverPage
        key="front-cover"
        pageIndex={0}
        coverTitle={content.coverTitle}
        coverSubtitle={content.coverSubtitle}
        friendName={content.friendName}
        coverDateLine={content.coverDateLine}
      />,
      <DedicationPage
        key="dedication"
        pageIndex={1}
        label={content.dedication.label}
        heading={content.dedication.heading}
        message={content.dedication.message}
        from={content.dedication.from}
        side="left"
      />,
      ...content.pages.map((page, idx) => {
        const absoluteIdx = idx + 2;
        const side: 'left' | 'right' = absoluteIdx % 2 === 1 ? 'left' : 'right';
        return (
          <BookPage
            key={page.id}
            pageIndex={absoluteIdx}
            page={page}
            side={side}
            pageNumber={idx + 1}
            totalMemoryPages={content.pages.length}
          />
        );
      }),
      <ClosingNotePage
        key="closing-note"
        pageIndex={content.pages.length + 2}
        label={content.closingNote.label}
        heading={content.closingNote.heading}
        message={content.closingNote.message}
        side={(content.pages.length + 2) % 2 === 1 ? 'left' : 'right'}
      />,
    ];

    if (innerNeedsExtraLeaf) {
      items.push(
        <FinalePromptPage
          key="finale-prompt"
          pageIndex={content.pages.length + 3}
          buttonText={content.closingNote.buttonText}
          onOpenFinale={onFinishBook}
          side="right"
        />
      );
    }

    items.push(
      <BackCoverPage
        key="back-cover"
        pageIndex={totalPages - 1}
        friendName={content.friendName}
        buttonText={content.closingNote.buttonText}
        onOpenFinale={onFinishBook}
      />
    );

    return items;
  }, [content, innerNeedsExtraLeaf, onFinishBook, totalPages]);

  const isOnCover = currentPage === 0;
  const isOnBackCover = currentPage >= totalPages - 1;
  const isOpenSpread = !isOnCover && !isOnBackCover;

  // Accurate spread-aware page indicator synced to actual visible pages
  const statusText = useMemo(() => {
    if (isOnCover) return 'Cover';
    if (isOnBackCover) return 'Back Cover';
    const innerTotal = totalPages - 2;
    if (dims.isPortrait) {
      return `Page ${currentPage} of ${innerTotal}`;
    }
    const leftIdx = currentPage % 2 === 1 ? currentPage : currentPage - 1;
    const rightIdx = Math.min(leftIdx + 1, innerTotal);
    return leftIdx === rightIdx
      ? `Page ${leftIdx} of ${innerTotal}`
      : `Pages ${leftIdx}–${rightIdx} of ${innerTotal}`;
  }, [currentPage, dims.isPortrait, isOnBackCover, isOnCover, totalPages]);

  const flipKey = `${dims.isPortrait ? 'p' : 'l'}-${dims.width}-${content.pages.length}`;

  // Visual frame width matches single closed page on mobile, full spread on desktop
  const bookFrameWidth = dims.isPortrait ? dims.width : dims.width * 2;

  return (
    <motion.section
      key="book"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, filter: 'blur(10px)' }}
      transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
      className="relative z-10 flex min-h-[100dvh] w-full flex-col items-center justify-center overflow-x-hidden px-3 py-6 sm:px-6"
      aria-label="Interactive birthday memory book"
    >
      {/* Subtle floating hearts & particles drifting around the open spread */}
      <div
        className={`pointer-events-none absolute inset-0 transition-opacity duration-1000 ${
          isOpenSpread ? 'opacity-70' : 'opacity-35'
        }`}
      >
        <FloatingHearts count={10} />
      </div>

      {/* Outer cinematic entrance container (fade + gentle rise ONLY — no scale/rotateY/x on HTMLFlipBook) */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 flex w-full flex-col items-center"
      >
        {/* Subtle warm top heading */}
        <div className="mb-4 text-center sm:mb-5">
          <p className="font-sans text-[10px] uppercase tracking-[0.3em] text-pink-200/75 sm:text-xs">
            {content.coverTitle}
          </p>
          <p className="mt-1 font-serif text-sm italic text-pink-100/65 sm:text-base">
            {isOnCover
              ? 'Opening your birthday keepsake...'
              : isOnBackCover
                ? 'Ready for the final message?'
                : 'Turn pages by clicking corners, dragging, swiping, or using arrows'}
          </p>
        </div>

        {/* Book Stage (NO Framer Motion transforms on this container or HTMLFlipBook!) */}
        <div
          ref={stageRef}
          data-flip-state={flipState}
          onPointerDownCapture={markUserInteracted}
          onTouchStartCapture={markUserInteracted}
          className="book-stage relative flex w-full max-w-[980px] items-center justify-center"
        >
          {/* Ambient pink/purple aura bloom behind the book */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: isOpenSpread ? 0.92 : 0.6 }}
            transition={{ duration: 1.1, ease: 'easeOut' }}
            className="pointer-events-none absolute left-1/2 top-1/2 h-[86%] w-[84%] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[82px]"
            style={{
              background:
                'radial-gradient(ellipse, rgba(255,46,147,0.28) 0%, rgba(147,51,234,0.2) 52%, transparent 76%)',
            }}
          />

          {/* Tightly sized keepsake frame around the book spread */}
          <div
            className="relative mx-auto max-w-full"
            style={{
              width: bookFrameWidth,
              height: dims.height,
            }}
          >
            {/* Outer reactive rim glow & shadow bed dynamically fitted to closed cover vs open spread */}
            <div
              className={`book-rim-glow pointer-events-none absolute -bottom-1 -top-1 rounded-md transition-[left,right,opacity,box-shadow] duration-700 ease-out ${
                !dims.isPortrait && isOnCover
                  ? 'left-1/2 -right-1'
                  : !dims.isPortrait && isOnBackCover
                    ? '-left-1 right-1/2'
                    : '-left-1 -right-1'
              }`}
              aria-hidden="true"
            />

            {/* Hardcover drop shadow bed */}
            <div
              className={`pointer-events-none absolute -bottom-4 h-10 rounded-[100%] bg-black/75 blur-xl transition-[left,right,opacity] duration-700 ease-out ${
                !dims.isPortrait && isOnCover
                  ? 'left-[53%] right-4'
                  : !dims.isPortrait && isOnBackCover
                    ? 'left-4 right-[53%]'
                    : 'left-4 right-4'
              }`}
              aria-hidden="true"
            />

            {/* Un-transformed HTMLFlipBook root (exact pointer & touch curl math) */}
            <HTMLFlipBook
              key={flipKey}
              ref={flipBookRef}
              width={dims.width}
              height={dims.height}
              size="fixed"
              minWidth={240}
              maxWidth={480}
              minHeight={340}
              maxHeight={640}
              drawShadow={true}
              maxShadowOpacity={0.68}
              flippingTime={FLIPPING_TIME_MS}
              showCover={true}
              usePortrait={dims.isPortrait}
              mobileScrollSupport={true}
              clickEventForward={true}
              useMouseEvents={true}
              showPageCorners={true}
              swipeDistance={22}
              onInit={handleInit}
              onFlip={handleFlipEvent}
              onChangeState={handleChangeState}
              className="relative z-10 mx-auto"
            >
              {bookPages}
            </HTMLFlipBook>

            {/* Z-layered pointer-events-none lighting overlays inside the book frame */}
            <div
              className="pointer-events-none absolute inset-0 z-20 overflow-hidden rounded-sm"
              aria-hidden="true"
            >
              {/* Dynamic center spine crease shading on open desktop spread */}
              {!dims.isPortrait && (
                <div
                  className={`book-spine-overlay absolute inset-y-0 left-1/2 w-16 -translate-x-1/2 ${
                    isOpenSpread
                      ? flipState === 'flipping' || flipState === 'user_fold'
                        ? 'opacity-95'
                        : 'opacity-70'
                      : 'opacity-0'
                  }`}
                />
              )}

              {/* Subtle pink/purple rim sheen sweep triggered on page flips */}
              {edgePulseKey > 0 && (
                <div
                  key={edgePulseKey}
                  className="book-edge-sweep absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(105deg, transparent 22%, rgba(255,119,188,0.16) 46%, rgba(183,122,255,0.14) 54%, transparent 78%)',
                  }}
                />
              )}

              {/* Delicate inner vignette tying open paper gently into dark scene */}
              <div
                className={`absolute inset-y-0 rounded-sm transition-[left,right,opacity] duration-700 ease-out ${
                  !dims.isPortrait && isOnCover
                    ? 'left-1/2 right-0 opacity-80'
                    : !dims.isPortrait && isOnBackCover
                      ? 'left-0 right-1/2 opacity-80'
                      : 'left-0 right-0 opacity-100'
                }`}
                style={{
                  boxShadow:
                    'inset 0 0 0 1px rgba(255, 196, 226, 0.14), inset 0 12px 24px -18px rgba(0, 0, 0, 0.35), inset 0 -12px 24px -18px rgba(0, 0, 0, 0.35)',
                }}
              />
            </div>
          </div>
        </div>

        {/* Minimal Elegant Controls synced to flipState & actual spread */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3 sm:mt-7 sm:gap-4">
          <button
            type="button"
            onClick={handleFlipPrev}
            disabled={isOnCover || isBusyFlipping}
            aria-label="Previous page"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-pink-300/25 bg-white/5 text-pink-100 backdrop-blur-md transition-all hover:border-pink-400/60 hover:bg-pink-500/15 disabled:cursor-not-allowed disabled:opacity-30"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <span
            aria-live="polite"
            className="min-w-[132px] text-center font-sans text-[11px] uppercase tracking-[0.18em] text-pink-100/80"
          >
            {statusText}
          </span>

          {isOnBackCover ? (
            <button
              type="button"
              onClick={onFinishBook}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-pink-500 via-fuchsia-500 to-purple-500 px-5 py-2.5 font-sans text-xs font-medium uppercase tracking-[0.18em] text-white shadow-[0_0_28px_rgba(255,46,147,0.48)] transition-transform hover:scale-[1.03]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{content.closingNote.buttonText}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleFlipNext}
              disabled={isBusyFlipping}
              aria-label="Next page"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-pink-300/25 bg-white/5 text-pink-100 backdrop-blur-md transition-all hover:border-pink-400/60 hover:bg-pink-500/15 disabled:cursor-not-allowed disabled:opacity-35"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </motion.div>

      {/* Whisper-quiet QR shortcut in corner for creator */}
      <button
        type="button"
        onClick={onOpenQR}
        title="Open QR Code Generator"
        aria-label="Open QR Code Generator"
        className="fixed bottom-4 right-4 z-30 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-black/40 text-pink-200/55 backdrop-blur-md transition-all hover:border-pink-400/50 hover:bg-pink-500/20 hover:text-pink-100"
      >
        <QrCode className="h-4 w-4" />
      </button>
    </motion.section>
  );
}
