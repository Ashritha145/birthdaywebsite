import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';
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

interface BirthdayBookProps {
  content: BirthdayContentConfig;
  onFinishBook: () => void;
  onOpenQR: () => void;
}

interface BookDimensions {
  pageWidth: number;
  pageHeight: number;
  isPortrait: boolean;
}

interface DragState {
  sheetIndex: number;
  direction: 'forward' | 'backward';
  startX: number;
  angle: number; // 0 (flat right) .. -180 (flat left)
  pointerId: number;
}

interface MobileDragState {
  direction: 'forward' | 'backward';
  startX: number;
  progress: number; // 0 .. 1
  pointerId: number;
}

/** Realistic weighted physical paper turn duration (ms). */
const FLIP_DURATION_MS = 860;
const FLIP_EASING = 'cubic-bezier(0.32, 0.04, 0.16, 1)';
/** Gentle pause after book enters before automatically swinging the hardcover open. */
const AUTO_OPEN_DELAY_MS = 950;
/** Minimum drag distance (px) on click vs scrub detection. */
const DRAG_THRESHOLD_PX = 6;
/** Progress fraction required to complete a dragged turn instead of snapping back. */
const COMMIT_PROGRESS = 0.24;

function computeBookDimensions(): BookDimensions {
  if (typeof window === 'undefined') {
    return { pageWidth: 420, pageHeight: 560, isPortrait: false };
  }
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const isPortrait = vw < 768;

  if (isPortrait) {
    const availW = Math.min(vw - 32, 390);
    const availH = Math.min(vh - 215, 560);
    const pageWidth = Math.max(264, Math.min(availW, availH * 0.72));
    const pageHeight = Math.round(Math.min(pageWidth / 0.72, Math.max(390, availH)));
    return {
      pageWidth: Math.round(pageWidth),
      pageHeight,
      isPortrait: true,
    };
  }

  // Two-page physical spread (desktop & tablet, guaranteed zero horizontal overflow)
  const maxSpreadW = Math.min(vw - 96, 920);
  const maxH = Math.min(vh - 220, 595);
  const pageWByWidth = maxSpreadW / 2;
  const pageWByHeight = maxH * 0.75;
  const pageWidth = Math.round(Math.max(296, Math.min(pageWByWidth, pageWByHeight)));
  const pageHeight = Math.round(pageWidth / 0.75);
  return { pageWidth, pageHeight, isPortrait: false };
}

interface BookSheet {
  key: string;
  front: ReactNode;
  back: ReactNode;
  isFrontCover?: boolean;
  isBackCover?: boolean;
}

export function BirthdayBook({ content, onFinishBook, onOpenQR }: BirthdayBookProps) {
  const [dims, setDims] = useState<BookDimensions>(() => computeBookDimensions());

  // Desktop/Tablet single source of truth: number of turned two-sided physical sheets (0 .. sheets.length)
  const [turnedCount, setTurnedCount] = useState(0);
  // Mobile single source of truth: currently visible page index (0 .. flatPages.length - 1)
  const [mobilePageIndex, setMobilePageIndex] = useState(0);

  // Active animating sheet / page (kept elevated on z-index throughout the entire flip!)
  const [activeSheet, setActiveSheet] = useState<number | null>(null);
  const [mobileFlipping, setMobileFlipping] = useState<{
    index: number;
    direction: 'forward' | 'backward';
  } | null>(null);

  // Single-flight animation mutex preventing overlapping double-clicks or mid-air jumps
  const isAnimatingRef = useRef(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const flipTimerRef = useRef<number | null>(null);

  // Live drag/scrub state (null when idle)
  const [drag, setDrag] = useState<DragState | null>(null);
  const [mobileDrag, setMobileDrag] = useState<MobileDragState | null>(null);
  const didDragRef = useRef(false);
  const userInteractedRef = useRef(false);
  const hasAutoOpenedRef = useRef(false);

  // Preload ALL book photographs up front so zero blank frames or flashes occur mid-flip
  useEffect(() => {
    content.pages.forEach((p) => {
      const img = new Image();
      img.decoding = 'sync';
      img.src = p.image;
    });
  }, [content.pages]);

  // Build ordered flat pages (always mathematically balanced for two-sided physical sheets)
  const flatPages = useMemo<
    Array<{ key: string; node: ReactNode; isCover?: 'front' | 'back' }>
  >(() => {
    const list: Array<{ key: string; node: ReactNode; isCover?: 'front' | 'back' }> = [
      {
        key: 'front-cover',
        isCover: 'front',
        node: (
          <FrontCoverPage
            coverTitle={content.coverTitle}
            coverSubtitle={content.coverSubtitle}
            friendName={content.friendName}
            coverDateLine={content.coverDateLine}
          />
        ),
      },
      {
        key: 'dedication',
        node: (
          <DedicationPage
            label={content.dedication.label}
            heading={content.dedication.heading}
            message={content.dedication.message}
            from={content.dedication.from}
            side="left"
          />
        ),
      },
      ...content.pages.map((page, idx) => {
        const absoluteIdx = idx + 2;
        const side: 'left' | 'right' = absoluteIdx % 2 === 1 ? 'left' : 'right';
        return {
          key: page.id,
          node: (
            <BookPage
              page={page}
              side={side}
              pageNumber={idx + 1}
              totalMemoryPages={content.pages.length}
            />
          ),
        };
      }),
      {
        key: 'closing-note',
        node: (
          <ClosingNotePage
            label={content.closingNote.label}
            heading={content.closingNote.heading}
            message={content.closingNote.message}
            side={(content.pages.length + 2) % 2 === 1 ? 'left' : 'right'}
          />
        ),
      },
    ];

    // Ensure even total page count (inner pages + front + back) for real paired sheets
    if (list.length % 2 === 1) {
      list.push({
        key: 'finale-prompt',
        node: (
          <FinalePromptPage
            buttonText={content.closingNote.buttonText}
            onOpenFinale={onFinishBook}
            side="right"
          />
        ),
      });
    }

    list.push({
      key: 'back-cover',
      isCover: 'back',
      node: (
        <BackCoverPage
          friendName={content.friendName}
          buttonText={content.closingNote.buttonText}
          onOpenFinale={onFinishBook}
        />
      ),
    });

    return list;
  }, [content, onFinishBook]);

  // Pair flat pages into real physical two-sided sheets for desktop/tablet
  const sheets = useMemo<BookSheet[]>(() => {
    const result: BookSheet[] = [];
    for (let i = 0; i < flatPages.length; i += 2) {
      const front = flatPages[i];
      const back = flatPages[i + 1];
      result.push({
        key: `sheet-${front.key}-${back.key}`,
        front: front.node,
        back: back.node,
        isFrontCover: front.isCover === 'front',
        isBackCover: back.isCover === 'back',
      });
    }
    return result;
  }, [flatPages]);

  const sheetCount = sheets.length;
  const maxMobileIndex = flatPages.length - 1;

  // Keep desktop & mobile indexes synchronized if the viewport crosses the 768px breakpoint
  useEffect(() => {
    const handleResize = () => {
      const next = computeBookDimensions();
      setDims((prev) => {
        if (prev.isPortrait !== next.isPortrait) {
          if (next.isPortrait) {
            setMobilePageIndex((idx) =>
              idx === 0 && turnedCount === 0
                ? 0
                : Math.min(maxMobileIndex, turnedCount === sheetCount ? maxMobileIndex : turnedCount * 2 - 1)
            );
          } else {
            setTurnedCount((prevT) =>
              prevT === 0 && mobilePageIndex === 0
                ? 0
                : mobilePageIndex >= maxMobileIndex
                  ? sheetCount
                  : Math.ceil(mobilePageIndex / 2)
            );
          }
          return next;
        }
        return Math.abs(prev.pageWidth - next.pageWidth) > 10 ||
          Math.abs(prev.pageHeight - next.pageHeight) > 10
          ? next
          : prev;
      });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [maxMobileIndex, mobilePageIndex, sheetCount, turnedCount]);

  // Clean up timer on unmount
  useEffect(() => {
    return () => {
      if (flipTimerRef.current !== null) window.clearTimeout(flipTimerRef.current);
    };
  }, []);

  const finishFlipAfter = useCallback((durationMs: number, onDone?: () => void) => {
    if (flipTimerRef.current !== null) window.clearTimeout(flipTimerRef.current);
    flipTimerRef.current = window.setTimeout(() => {
      isAnimatingRef.current = false;
      setIsAnimating(false);
      setActiveSheet(null);
      setMobileFlipping(null);
      flipTimerRef.current = null;
      onDone?.();
    }, durationMs);
  }, []);

  // Desktop sheet turn (locked cleanly while animating)
  const flipDesktopNext = useCallback(() => {
    if (isAnimatingRef.current || drag) return;
    if (turnedCount >= sheetCount) {
      onFinishBook();
      return;
    }
    const targetSheet = turnedCount;
    isAnimatingRef.current = true;
    setIsAnimating(true);
    setActiveSheet(targetSheet);
    setTurnedCount(targetSheet + 1);
    finishFlipAfter(FLIP_DURATION_MS + 40);
  }, [drag, finishFlipAfter, onFinishBook, sheetCount, turnedCount]);

  const flipDesktopPrev = useCallback(() => {
    if (isAnimatingRef.current || drag) return;
    if (turnedCount <= 0) return;
    const targetSheet = turnedCount - 1;
    isAnimatingRef.current = true;
    setIsAnimating(true);
    setActiveSheet(targetSheet);
    setTurnedCount(targetSheet);
    finishFlipAfter(FLIP_DURATION_MS + 40);
  }, [drag, finishFlipAfter, turnedCount]);

  // Mobile single-page turn (locked cleanly while animating; double rAF ensures compositor paints start angle)
  const flipMobileNext = useCallback(() => {
    if (isAnimatingRef.current || mobileDrag) return;
    if (mobilePageIndex >= maxMobileIndex) {
      onFinishBook();
      return;
    }
    const outgoing = mobilePageIndex;
    isAnimatingRef.current = true;
    setIsAnimating(true);
    setMobileFlipping({ index: outgoing, direction: 'forward' });
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        setMobilePageIndex(outgoing + 1);
      });
    });
    finishFlipAfter(FLIP_DURATION_MS + 40);
  }, [finishFlipAfter, maxMobileIndex, mobileDrag, mobilePageIndex, onFinishBook]);

  const flipMobilePrev = useCallback(() => {
    if (isAnimatingRef.current || mobileDrag) return;
    if (mobilePageIndex <= 0) return;
    const incoming = mobilePageIndex - 1;
    isAnimatingRef.current = true;
    setIsAnimating(true);
    setMobileFlipping({ index: incoming, direction: 'backward' });
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        setMobilePageIndex(incoming);
      });
    });
    finishFlipAfter(FLIP_DURATION_MS + 40);
  }, [finishFlipAfter, mobileDrag, mobilePageIndex]);

  const handleNext = useCallback(() => {
    userInteractedRef.current = true;
    if (dims.isPortrait) flipMobileNext();
    else flipDesktopNext();
  }, [dims.isPortrait, flipDesktopNext, flipMobileNext]);

  const handlePrev = useCallback(() => {
    userInteractedRef.current = true;
    if (dims.isPortrait) flipMobilePrev();
    else flipDesktopPrev();
  }, [dims.isPortrait, flipDesktopPrev, flipMobilePrev]);

  // Gentle automatic hardcover swing-open after entrance settles (cancelled if user touches/clicks first)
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
      if (hasAutoOpenedRef.current || userInteractedRef.current || isAnimatingRef.current) return;
      hasAutoOpenedRef.current = true;
      if (dims.isPortrait) {
        if (mobilePageIndex === 0) flipMobileNext();
      } else {
        if (turnedCount === 0) flipDesktopNext();
      }
    }, AUTO_OPEN_DELAY_MS);

    return () => window.clearTimeout(timer);
    // Intentionally run once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keyboard arrow navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') handleNext();
      if (e.key === 'ArrowLeft') handlePrev();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleNext, handlePrev]);

  // --- Desktop real-time drag/scrub & click-side handling ---
  const onDesktopPointerDown = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if ((e.target as HTMLElement).closest('button, a')) return;
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      userInteractedRef.current = true;
      if (isAnimatingRef.current) return;

      const rect = e.currentTarget.getBoundingClientRect();
      const relX = e.clientX - rect.left;
      const isRightSide = relX >= rect.width / 2;

      didDragRef.current = false;

      if (isRightSide && turnedCount < sheetCount) {
        e.currentTarget.setPointerCapture(e.pointerId);
        setActiveSheet(turnedCount);
        setDrag({
          sheetIndex: turnedCount,
          direction: 'forward',
          startX: e.clientX,
          angle: 0,
          pointerId: e.pointerId,
        });
      } else if (!isRightSide && turnedCount > 0) {
        e.currentTarget.setPointerCapture(e.pointerId);
        setActiveSheet(turnedCount - 1);
        setDrag({
          sheetIndex: turnedCount - 1,
          direction: 'backward',
          startX: e.clientX,
          angle: -180,
          pointerId: e.pointerId,
        });
      }
    },
    [sheetCount, turnedCount]
  );

  const onDesktopPointerMove = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if (!drag || e.pointerId !== drag.pointerId) return;
      const dx = e.clientX - drag.startX;
      if (Math.abs(dx) > DRAG_THRESHOLD_PX) didDragRef.current = true;

      const span = Math.max(180, dims.pageWidth * 0.92);
      if (drag.direction === 'forward') {
        const progress = Math.max(0, Math.min(1, -dx / span));
        setDrag((prev) => (prev ? { ...prev, angle: -180 * progress } : null));
      } else {
        const progress = Math.max(0, Math.min(1, dx / span));
        setDrag((prev) => (prev ? { ...prev, angle: -180 + 180 * progress } : null));
      }
    },
    [dims.pageWidth, drag]
  );

  const onDesktopPointerUp = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if (!drag || e.pointerId !== drag.pointerId) return;
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }

      const { sheetIndex, direction, angle } = drag;
      const wasClick = !didDragRef.current;

      setDrag(null);
      isAnimatingRef.current = true;
      setIsAnimating(true);

      if (direction === 'forward') {
        const progress = -angle / 180;
        const shouldCommit = wasClick || progress >= COMMIT_PROGRESS;
        const remaining = shouldCommit ? 1 - progress : progress;
        const dur = Math.max(260, Math.round(FLIP_DURATION_MS * Math.max(0.35, remaining)));
        setActiveSheet(sheetIndex);
        setTurnedCount(shouldCommit ? sheetIndex + 1 : sheetIndex);
        finishFlipAfter(dur + 35);
      } else {
        const progress = (180 + angle) / 180;
        const shouldCommit = wasClick || progress >= COMMIT_PROGRESS;
        const remaining = shouldCommit ? 1 - progress : progress;
        const dur = Math.max(260, Math.round(FLIP_DURATION_MS * Math.max(0.35, remaining)));
        setActiveSheet(sheetIndex);
        setTurnedCount(shouldCommit ? sheetIndex : sheetIndex + 1);
        finishFlipAfter(dur + 35);
      }
    },
    [drag, finishFlipAfter]
  );

  // --- Mobile touch-drag/swipe & tap-side handling ---
  const onMobilePointerDown = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if ((e.target as HTMLElement).closest('button, a')) return;
      userInteractedRef.current = true;
      if (isAnimatingRef.current) return;

      const rect = e.currentTarget.getBoundingClientRect();
      const relX = e.clientX - rect.left;
      const isRightSide = relX >= rect.width * 0.45;
      didDragRef.current = false;

      if (isRightSide && mobilePageIndex < maxMobileIndex) {
        e.currentTarget.setPointerCapture(e.pointerId);
        setMobileDrag({
          direction: 'forward',
          startX: e.clientX,
          progress: 0,
          pointerId: e.pointerId,
        });
      } else if (!isRightSide && mobilePageIndex > 0) {
        e.currentTarget.setPointerCapture(e.pointerId);
        setMobileDrag({
          direction: 'backward',
          startX: e.clientX,
          progress: 0,
          pointerId: e.pointerId,
        });
      }
    },
    [maxMobileIndex, mobilePageIndex]
  );

  const onMobilePointerMove = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if (!mobileDrag || e.pointerId !== mobileDrag.pointerId) return;
      const dx = e.clientX - mobileDrag.startX;
      if (Math.abs(dx) > DRAG_THRESHOLD_PX) didDragRef.current = true;

      const span = Math.max(160, dims.pageWidth * 0.85);
      const progress =
        mobileDrag.direction === 'forward'
          ? Math.max(0, Math.min(1, -dx / span))
          : Math.max(0, Math.min(1, dx / span));

      setMobileDrag((prev) => (prev ? { ...prev, progress } : null));
    },
    [dims.pageWidth, mobileDrag]
  );

  const onMobilePointerUp = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if (!mobileDrag || e.pointerId !== mobileDrag.pointerId) return;
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }

      const { direction, progress } = mobileDrag;
      const wasClick = !didDragRef.current;
      const shouldCommit = wasClick || progress >= 0.22;
      const dur = Math.max(
        280,
        Math.round(FLIP_DURATION_MS * (shouldCommit ? Math.max(0.4, 1 - progress) : Math.max(0.3, progress)))
      );

      setMobileDrag(null);
      isAnimatingRef.current = true;
      setIsAnimating(true);

      if (direction === 'forward') {
        if (shouldCommit) {
          setMobileFlipping({ index: mobilePageIndex, direction: 'forward' });
          setMobilePageIndex(mobilePageIndex + 1);
        }
        finishFlipAfter(dur + 35);
      } else {
        if (shouldCommit) {
          setMobileFlipping({ index: mobilePageIndex - 1, direction: 'backward' });
          setMobilePageIndex(mobilePageIndex - 1);
        }
        finishFlipAfter(dur + 35);
      }
    },
    [finishFlipAfter, mobileDrag, mobilePageIndex]
  );

  // Derived states for UI sync
  const isOnCover = dims.isPortrait ? mobilePageIndex === 0 : turnedCount === 0;
  const isOnBackCover = dims.isPortrait
    ? mobilePageIndex >= maxMobileIndex
    : turnedCount >= sheetCount;
  const isOpenSpread = !isOnCover && !isOnBackCover;

  const statusText = useMemo(() => {
    if (isOnCover) return 'Cover';
    if (isOnBackCover) return 'Back Cover';
    const innerTotal = flatPages.length - 2;
    if (dims.isPortrait) return `Page ${mobilePageIndex} of ${innerTotal}`;
    const leftIdx = turnedCount * 2 - 1;
    const rightIdx = Math.min(leftIdx + 1, innerTotal);
    return leftIdx === rightIdx
      ? `Page ${leftIdx} of ${innerTotal}`
      : `Pages ${leftIdx}–${rightIdx} of ${innerTotal}`;
  }, [dims.isPortrait, flatPages.length, isOnBackCover, isOnCover, mobilePageIndex, turnedCount]);

  // Smooth book-centering horizontal offset on desktop (keeps closed front/back cover dead-center!)
  const desktopShiftX = useMemo(() => {
    if (isOnCover) return -dims.pageWidth / 2;
    if (isOnBackCover) return dims.pageWidth / 2;
    return 0;
  }, [dims.pageWidth, isOnBackCover, isOnCover]);

  return (
    <motion.section
      key="book"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, filter: 'blur(8px)' }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="relative z-10 flex min-h-[100dvh] w-full flex-col items-center justify-center overflow-x-hidden px-3 py-6 sm:px-6"
      aria-label="Interactive birthday memory book"
    >
      {/* Subtle floating hearts around the open spread */}
      <div
        className={`pointer-events-none absolute inset-0 transition-opacity duration-1000 ${
          isOpenSpread ? 'opacity-70' : 'opacity-30'
        }`}
      >
        <FloatingHearts count={10} />
      </div>

      {/* Outer cinematic entrance (fade + tiny gentle rise) */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 flex w-full flex-col items-center"
      >
        {/* Top subtle caption */}
        <div className="mb-4 text-center sm:mb-5">
          <p className="font-sans text-[10px] uppercase tracking-[0.3em] text-pink-200/75 sm:text-xs">
            {content.coverTitle}
          </p>
          <p className="mt-1 font-serif text-sm italic text-pink-100/65 sm:text-base">
            {isOnCover
              ? 'Click or swipe the cover to open your book'
              : isOnBackCover
                ? 'Ready for your final birthday wish?'
                : 'Click either side, drag a page, swipe, or use arrows'}
          </p>
        </div>

        {/* Book Stage */}
        <div className="relative flex w-full items-center justify-center">
          {/* Soft pink/purple ambient aura bloom behind book */}
          <div
            className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full blur-[86px] transition-all duration-700"
            style={{
              width: dims.isPortrait ? dims.pageWidth * 1.45 : dims.pageWidth * 2.1,
              height: dims.pageHeight * 0.92,
              opacity: isAnimating || drag || mobileDrag ? 0.92 : isOpenSpread ? 0.72 : 0.48,
              background:
                'radial-gradient(ellipse, rgba(255,46,147,0.34) 0%, rgba(147,51,234,0.22) 52%, transparent 76%)',
            }}
          />

          {/* ================= DESKTOP / TABLET TWO-PAGE 3D BOOK ================= */}
          {!dims.isPortrait && (
            <div
              className="relative select-none"
              style={{
                width: dims.pageWidth * 2,
                height: dims.pageHeight,
                perspective: '2200px',
                touchAction: 'pan-y',
              }}
            >
              {/* Centered translating spine cradle */}
              <div
                onPointerDown={onDesktopPointerDown}
                onPointerMove={onDesktopPointerMove}
                onPointerUp={onDesktopPointerUp}
                onPointerCancel={onDesktopPointerUp}
                className="relative h-full w-full cursor-pointer"
                style={{
                  transform: `translate3d(${desktopShiftX}px, 0, 0)`,
                  transformStyle: 'preserve-3d',
                  transition: drag ? 'none' : `transform ${FLIP_DURATION_MS}ms ${FLIP_EASING}`,
                }}
              >
                {/* Grounded drop shadow bed matching open/closed shape */}
                <div
                  className="pointer-events-none absolute -bottom-5 h-11 rounded-[100%] bg-black/75 blur-xl"
                  style={{
                    left: isOnCover ? '52%' : '3%',
                    right: isOnBackCover ? '52%' : '3%',
                    transition: `left ${FLIP_DURATION_MS}ms ${FLIP_EASING}, right ${FLIP_DURATION_MS}ms ${FLIP_EASING}`,
                  }}
                />

                {/* Layered physical page-stack thickness cues on right & left edges */}
                {!isOnBackCover && (
                  <div
                    className="pointer-events-none absolute bottom-[3px] top-[3px] left-1/2 rounded-r-sm bg-gradient-to-r from-[#d8c4b5] via-[#efe3d7] to-[#cbb2a1] shadow-[4px_0_12px_rgba(0,0,0,0.4)]"
                    style={{
                      width: dims.pageWidth + Math.min(10, Math.max(0, (sheetCount - turnedCount) * 2)),
                      zIndex: 0,
                      transition: `width ${FLIP_DURATION_MS}ms ${FLIP_EASING}`,
                    }}
                  />
                )}
                {!isOnCover && (
                  <div
                    className="pointer-events-none absolute bottom-[3px] top-[3px] right-1/2 rounded-l-sm bg-gradient-to-l from-[#d8c4b5] via-[#efe3d7] to-[#cbb2a1] shadow-[-4px_0_12px_rgba(0,0,0,0.4)]"
                    style={{
                      width: dims.pageWidth + Math.min(10, Math.max(0, turnedCount * 2)),
                      zIndex: 0,
                      transition: `width ${FLIP_DURATION_MS}ms ${FLIP_EASING}`,
                    }}
                  />
                )}

                {/* Physical Two-Sided Sheets (NO cloning, NO DOM hijacking, ZERO z-fighting!) */}
                {sheets.map((sheet, i) => {
                  const isTurned = i < turnedCount;
                  const isDraggingThis = drag?.sheetIndex === i;
                  const isActiveThis = activeSheet === i || isDraggingThis;

                  const angle = isDraggingThis ? drag.angle : isTurned ? -180 : 0;
                  const turnProgress = Math.max(0, Math.min(1, -angle / 180)); // 0 (flat right) -> 1 (flat left)
                  // Sinusoidal bend shadow peaks sharply when the leaf stands upright at 90°!
                  const midArc = Math.sin(turnProgress * Math.PI);

                  const zIndex = isActiveThis
                    ? sheetCount + 20
                    : isTurned
                      ? i + 1
                      : sheetCount - i;

                  const transitionStyle = isDraggingThis
                    ? 'none'
                    : `transform ${FLIP_DURATION_MS}ms ${FLIP_EASING}`;

                  return (
                    <div
                      key={sheet.key}
                      className="book-sheet"
                      style={{
                        zIndex,
                        transform: `rotateY(${angle}deg)`,
                        transition: transitionStyle,
                      }}
                    >
                      {/* FRONT FACE (right-side surface when flat) */}
                      <div className="book-face-front">
                        {sheet.front}
                        {/* Dynamic curl lighting & specular sheen synchronized to sheet angle */}
                        <div
                          className="pointer-events-none absolute inset-0 rounded-r-sm"
                          style={{
                            opacity: Math.max(0, midArc * 0.65 + (turnProgress > 0.5 ? 0.18 : 0)),
                            background:
                              'linear-gradient(to left, rgba(16,4,18,0.42) 0%, rgba(16,4,18,0.12) 24%, rgba(255,244,250,0.22) 52%, rgba(24,6,20,0.26) 100%)',
                            transition: isDraggingThis
                              ? 'none'
                              : `opacity ${FLIP_DURATION_MS}ms ${FLIP_EASING}`,
                          }}
                        />
                        {/* Cast shadow left behind on the right stack as an earlier sheet lifts over it */}
                        {!isTurned && i === turnedCount && isAnimating && activeSheet === i - 1 && (
                          <div
                            className="pointer-events-none absolute inset-0 rounded-r-sm"
                            style={{
                              background:
                                'linear-gradient(to right, rgba(12,3,14,0.34) 0%, rgba(12,3,14,0.08) 45%, transparent 80%)',
                            }}
                          />
                        )}
                      </div>

                      {/* BACK FACE (left-side surface when turned) */}
                      <div className="book-face-back">
                        {sheet.back}
                        {/* Dynamic curl lighting synchronized to sheet angle */}
                        <div
                          className="pointer-events-none absolute inset-0 rounded-l-sm"
                          style={{
                            opacity: Math.max(0, midArc * 0.62 + (turnProgress < 0.5 ? 0.18 : 0)),
                            background:
                              'linear-gradient(to right, rgba(16,4,18,0.42) 0%, rgba(16,4,18,0.12) 24%, rgba(255,244,250,0.2) 52%, rgba(24,6,20,0.24) 100%)',
                            transition: isDraggingThis
                              ? 'none'
                              : `opacity ${FLIP_DURATION_MS}ms ${FLIP_EASING}`,
                          }}
                        />
                        {/* Cast shadow left behind on the left stack as a later sheet returns over it */}
                        {isTurned && i === turnedCount - 1 && isAnimating && activeSheet === i + 1 && (
                          <div
                            className="pointer-events-none absolute inset-0 rounded-l-sm"
                            style={{
                              background:
                                'linear-gradient(to left, rgba(12,3,14,0.34) 0%, rgba(12,3,14,0.08) 45%, transparent 80%)',
                            }}
                          />
                        )}
                      </div>
                    </div>
                  );
                })}

                {/* Dynamic subtle center spine shadow sitting cleanly in the crease only when open */}
                <div
                  className="pointer-events-none absolute inset-y-0 left-1/2 w-10 -translate-x-1/2"
                  style={{
                    zIndex: sheetCount + 5,
                    opacity: isOpenSpread ? 0.72 : 0,
                    background:
                      'linear-gradient(to right, transparent 0%, rgba(20,5,18,0.22) 38%, rgba(8,2,10,0.44) 50%, rgba(20,5,18,0.22) 62%, transparent 100%)',
                    transition: `opacity ${Math.round(FLIP_DURATION_MS * 0.6)}ms ease`,
                  }}
                />
              </div>
            </div>
          )}

          {/* ================= MOBILE SINGLE-PAGE 3D BOOK ================= */}
          {dims.isPortrait && (
            <div
              onPointerDown={onMobilePointerDown}
              onPointerMove={onMobilePointerMove}
              onPointerUp={onMobilePointerUp}
              onPointerCancel={onMobilePointerUp}
              className="relative select-none"
              style={{
                width: dims.pageWidth,
                height: dims.pageHeight,
                perspective: '1900px',
                touchAction: 'pan-y',
              }}
            >
              {/* Soft grounded shadow */}
              <div className="pointer-events-none absolute inset-x-4 -bottom-4 h-9 rounded-[100%] bg-black/75 blur-xl" />

              {/* Subtle right-edge page stack depth */}
              {mobilePageIndex < maxMobileIndex && (
                <div className="pointer-events-none absolute bottom-[3px] -right-1.5 top-[3px] w-2 rounded-r-sm bg-gradient-to-r from-[#d6c1b3] to-[#f1e5d8] shadow-[3px_0_10px_rgba(0,0,0,0.35)]" />
              )}

              {flatPages.map((item, i) => {
                const isCurrent = i === mobilePageIndex;
                const isNext = i === mobilePageIndex + 1;
                const isPrev = i === mobilePageIndex - 1;
                const isDraggingForward =
                  mobileDrag?.direction === 'forward' && i === mobilePageIndex;
                const isDraggingBackward =
                  mobileDrag?.direction === 'backward' && i === mobilePageIndex - 1;
                const isOutgoingForward =
                  mobileFlipping?.direction === 'forward' && i === mobileFlipping.index;
                const isIncomingBackward =
                  mobileFlipping?.direction === 'backward' && i === mobileFlipping.index;

                // Keep prev, current, next, and active flipping leaves composited so reverse flips never snap
                const shouldShow =
                  isPrev || isCurrent || isNext || isDraggingBackward || isOutgoingForward || isIncomingBackward;

                let rotateY = 0;
                let opacity = 1;
                let zIndex = 1;

                if (isDraggingForward) {
                  rotateY = -108 * mobileDrag.progress;
                  opacity = mobileDrag.progress > 0.72 ? 1 - (mobileDrag.progress - 0.72) / 0.28 : 1;
                  zIndex = flatPages.length + 20;
                } else if (isDraggingBackward) {
                  rotateY = -108 * (1 - mobileDrag.progress);
                  opacity = mobileDrag.progress < 0.28 ? mobileDrag.progress / 0.28 : 1;
                  zIndex = flatPages.length + 20;
                } else if (i < mobilePageIndex) {
                  rotateY = -108;
                  opacity = 0;
                  zIndex = flatPages.length + 20;
                } else if (isCurrent) {
                  rotateY = 0;
                  opacity = 1;
                  zIndex = flatPages.length + 12;
                } else if (isNext) {
                  rotateY = 0;
                  opacity = 1;
                  zIndex = flatPages.length + 6;
                } else if (isPrev) {
                  rotateY = -108;
                  opacity = 0;
                  zIndex = flatPages.length + 1;
                }

                const useInstant = isDraggingForward || isDraggingBackward;
                const opacityDelayMs =
                  isOutgoingForward || i < mobilePageIndex ? Math.round(FLIP_DURATION_MS * 0.38) : 0;
                const flipTransition = useInstant
                  ? 'none'
                  : `transform ${FLIP_DURATION_MS}ms ${FLIP_EASING}, opacity ${Math.round(
                      FLIP_DURATION_MS * 0.45
                    )}ms ease ${opacityDelayMs}ms`;

                const shadeOpacity = isDraggingForward
                  ? Math.sin(mobileDrag.progress * Math.PI) * 0.5
                  : isDraggingBackward
                    ? Math.sin((1 - mobileDrag.progress) * Math.PI) * 0.5
                    : 0;

                return (
                  <div
                    key={item.key}
                    className="absolute inset-0 will-change-transform"
                    style={{
                      display: shouldShow ? 'block' : 'none',
                      zIndex,
                      transformOrigin: 'left center',
                      transform: `rotateY(${rotateY}deg)`,
                      opacity,
                      pointerEvents: isCurrent ? 'auto' : 'none',
                      transition: flipTransition,
                      backfaceVisibility: 'hidden',
                      WebkitBackfaceVisibility: 'hidden',
                    }}
                  >
                    {item.node}
                    <div
                      className="pointer-events-none absolute inset-0 rounded-r-sm"
                      style={{
                        opacity: shadeOpacity,
                        background:
                          'linear-gradient(to left, rgba(16,4,18,0.45) 0%, rgba(16,4,18,0.12) 35%, transparent 100%)',
                      }}
                    />
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Minimal Controls synced strictly to single source of truth & animation lock */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3 sm:mt-7 sm:gap-4">
          <button
            type="button"
            onClick={handlePrev}
            disabled={isOnCover || isAnimating}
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
              onClick={handleNext}
              disabled={isAnimating}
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
