import { useMemo } from 'react';
import { motion } from 'framer-motion';
import type { BirthdayPageItem } from '../data/birthdayContent';

interface HeartPhotoCollageProps {
  pages: BirthdayPageItem[];
}

/**
 * Symmetrical 20-tile heart silhouette coordinates (normalized percentages inside the collage box).
 * Matches the glowing pink photo-heart finale from the reference video using ONLY the user's real photos.
 */
const HEART_SLOTS: Array<{ x: number; y: number; r: number }> = [
  // Top left & right lobes
  { x: 30, y: 12, r: -6 },
  { x: 41, y: 10, r: -2 },
  { x: 59, y: 10, r: 2 },
  { x: 70, y: 12, r: 6 },
  // Second row
  { x: 18, y: 24, r: -10 },
  { x: 32, y: 25, r: -3 },
  { x: 50, y: 26, r: 0 },
  { x: 68, y: 25, r: 3 },
  { x: 82, y: 24, r: 10 },
  // Third row (widest)
  { x: 16, y: 40, r: -8 },
  { x: 33, y: 41, r: 2 },
  { x: 50, y: 42, r: 0 },
  { x: 67, y: 41, r: -2 },
  { x: 84, y: 40, r: 8 },
  // Fourth row (tapering)
  { x: 26, y: 56, r: -6 },
  { x: 42, y: 57, r: 1 },
  { x: 58, y: 57, r: -1 },
  { x: 74, y: 56, r: 6 },
  // Lower rows converging to point
  { x: 38, y: 72, r: -4 },
  { x: 62, y: 72, r: 4 },
  { x: 50, y: 85, r: 0 },
];

export function HeartPhotoCollage({ pages }: HeartPhotoCollageProps) {
  const tiles = useMemo(() => {
    if (pages.length === 0) return [];
    return HEART_SLOTS.map((slot, idx) => {
      const page = pages[idx % pages.length];
      return {
        ...slot,
        id: `${page.id}-${idx}`,
        image: page.image,
        alt: page.alt,
        delay: 0.15 + idx * 0.045,
      };
    });
  }, [pages]);

  if (tiles.length === 0) return null;

  return (
    <div
      className="relative mx-auto mb-6 h-[240px] w-[280px] sm:h-[300px] sm:w-[360px]"
      aria-label="Heart photo collage made from your birthday memories"
    >
      {/* Luminous pink/purple glow behind the heart collage */}
      <div
        className="pointer-events-none absolute inset-4 rounded-full blur-[54px]"
        style={{
          background:
            'radial-gradient(circle, rgba(255,46,147,0.48) 0%, rgba(157,78,221,0.3) 50%, transparent 76%)',
        }}
      />

      {tiles.map((tile) => (
        <motion.div
          key={tile.id}
          initial={{
            opacity: 0,
            scale: 0.35,
            left: '50%',
            top: '50%',
            x: '-50%',
            y: '-50%',
            rotate: tile.r * 2.5,
          }}
          animate={{
            opacity: 1,
            scale: 1,
            left: `${tile.x}%`,
            top: `${tile.y}%`,
            x: '-50%',
            y: '-50%',
            rotate: tile.r,
          }}
          transition={{
            duration: 0.95,
            delay: tile.delay,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="absolute h-10 w-10 overflow-hidden rounded-md border border-pink-200/85 bg-white/95 p-[2px] shadow-[0_0_16px_rgba(255,72,160,0.62)] sm:h-12 sm:w-12"
        >
          <img
            src={tile.image}
            alt={tile.alt}
            loading="eager"
            className="h-full w-full rounded-[3px] object-cover object-top"
          />
        </motion.div>
      ))}
    </div>
  );
}
