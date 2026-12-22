import { useMemo } from 'react';
import { motion } from 'framer-motion';

interface FloatingHeartsProps {
  count?: number;
  className?: string;
}

interface HeartSeed {
  id: number;
  left: number;
  size: number;
  delay: number;
  duration: number;
  drift: number;
  opacity: number;
  rotate: number;
  color: string;
}

const HEART_COLORS = ['#ff2e93', '#ff6ec7', '#c77dff', '#ff9ece', '#e040fb'];

export function FloatingHearts({ count = 16, className = '' }: FloatingHeartsProps) {
  const hearts = useMemo<HeartSeed[]>(() => {
    return Array.from({ length: count }, (_, idx) => {
      const pseudo = Math.sin(idx * 12.9898 + 78.233) * 43758.5453;
      const r1 = pseudo - Math.floor(pseudo);
      const r2 = (Math.sin(idx * 39.3468) * 19423.123) % 1;
      const n2 = Math.abs(r2);
      const r3 = Math.abs((Math.sin(idx * 73.156) * 28411.77) % 1);
      const r4 = Math.abs((Math.sin(idx * 21.77) * 51234.11) % 1);

      return {
        id: idx,
        left: 6 + r1 * 88,
        size: 12 + n2 * 18,
        delay: r3 * 4.5,
        duration: 5.5 + r4 * 4.5,
        drift: (r1 - 0.5) * 60,
        opacity: 0.35 + n2 * 0.48,
        rotate: (r3 - 0.5) * 32,
        color: HEART_COLORS[idx % HEART_COLORS.length],
      };
    });
  }, [count]);

  return (
    <div
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
      aria-hidden="true"
    >
      {hearts.map((heart) => (
        <motion.div
          key={heart.id}
          initial={{ y: '108vh', x: 0, opacity: 0, scale: 0.65, rotate: heart.rotate }}
          animate={{
            y: '-12vh',
            x: [0, heart.drift * 0.5, -heart.drift * 0.35, heart.drift * 0.25],
            opacity: [0, heart.opacity, heart.opacity, 0],
            scale: [0.65, 1.05, 0.95, 0.8],
            rotate: [heart.rotate, -heart.rotate * 0.6, heart.rotate * 0.8],
          }}
          transition={{
            duration: heart.duration,
            delay: heart.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          style={{
            position: 'absolute',
            left: `${heart.left}%`,
            width: heart.size,
            height: heart.size,
            filter: `drop-shadow(0 0 10px ${heart.color})`,
          }}
        >
          <svg viewBox="0 0 24 24" className="h-full w-full fill-current" style={{ color: heart.color }}>
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
          </svg>
        </motion.div>
      ))}
    </div>
  );
}
