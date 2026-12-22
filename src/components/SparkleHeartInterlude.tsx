import { useEffect } from 'react';
import { motion } from 'framer-motion';

interface SparkleHeartInterludeProps {
  birthdayTitle: string;
  onComplete: () => void;
}

/** Brief celebratory candlelit birthday cake & glowing heart transition right before the book opens. */
export function SparkleHeartInterlude({
  birthdayTitle,
  onComplete,
}: SparkleHeartInterludeProps) {
  useEffect(() => {
    const timer = window.setTimeout(onComplete, 2700);
    return () => window.clearTimeout(timer);
  }, [onComplete]);

  return (
    <motion.section
      key="interlude"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, filter: 'blur(10px)' }}
      transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
      onClick={onComplete}
      className="relative z-10 flex min-h-[100dvh] w-full cursor-pointer flex-col items-center justify-center overflow-hidden px-6 text-center"
      aria-label="Birthday cake celebration"
    >
      {/* Warm candlelit golden-pink ambient halo */}
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: [0.7, 1.15, 1], opacity: [0, 0.75, 0.55] }}
        transition={{ duration: 1.5, ease: 'easeOut' }}
        className="pointer-events-none absolute h-[52vmin] w-[52vmin] rounded-full blur-[90px]"
        style={{
          background:
            'radial-gradient(circle, rgba(255,214,102,0.28) 0%, rgba(255,46,147,0.34) 48%, transparent 74%)',
        }}
      />

      {/* Glowing golden-pink title echo */}
      <motion.p
        initial={{ opacity: 0, y: 12, scale: 0.94 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.7, delay: 0.15 }}
        className="relative z-10 font-display text-3xl font-bold uppercase tracking-[0.08em] text-[#ffe999] drop-shadow-[0_0_24px_rgba(255,204,77,0.58)] sm:text-5xl"
      >
        {birthdayTitle}
      </motion.p>

      {/* Cute minimal illustrated birthday cake with flickering candle flames */}
      <motion.div
        initial={{ opacity: 0, scale: 0.75, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.75, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 mt-6 flex h-44 w-44 items-center justify-center sm:h-52 sm:w-52"
        aria-hidden="true"
      >
        <svg viewBox="0 0 220 200" className="h-full w-full overflow-visible">
          {/* Soft plate */}
          <ellipse cx="110" cy="170" rx="84" ry="13" fill="rgba(255,235,245,0.22)" />
          <ellipse cx="110" cy="166" rx="74" ry="9" fill="#fdf2f8" opacity="0.92" />

          {/* Lower cake tier */}
          <rect x="44" y="118" width="132" height="46" rx="14" fill="url(#cakeLower)" />
          <path
            d="M44 128 Q58 144 72 130 T100 132 T128 130 T156 132 T176 128 L176 118 Q176 110 162 110 L58 110 Q44 110 44 118 Z"
            fill="#fff5fa"
          />

          {/* Upper cake tier */}
          <rect x="64" y="80" width="92" height="36" rx="12" fill="url(#cakeUpper)" />
          <path
            d="M64 90 Q76 102 88 90 T112 92 T136 90 T156 90 L156 80 Q156 72 144 72 L76 72 Q64 72 64 80 Z"
            fill="#ffe4f2"
          />

          {/* Little heart topper decoration */}
          <path
            d="M110 144 l-5 -4.5 c-4 -3.6 -6.5 -6 -6.5 -9 0 -2.6 2 -4.5 4.5 -4.5 1.4 0 2.7.7 3.5 1.7.8-1 2.1-1.7 3.5-1.7 2.5 0 4.5 1.9 4.5 4.5 0 3-2.5 5.4-6.5 9z"
            fill="#ff2e93"
            opacity="0.9"
          />

          {/* Three candles */}
          {[84, 110, 136].map((cx, idx) => (
            <g key={cx}>
              <rect
                x={cx - 4}
                y={46}
                width="8"
                height="28"
                rx="3"
                fill={idx === 1 ? '#ffd166' : '#ff9ece'}
              />
              {/* Flickering glow */}
              <motion.circle
                cx={cx}
                cy={34}
                r={12}
                fill="rgba(255, 209, 102, 0.35)"
                animate={{ scale: [0.85, 1.2, 0.92], opacity: [0.55, 0.95, 0.65] }}
                transition={{
                  duration: 0.9 + idx * 0.14,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                style={{ transformOrigin: `${cx}px 34px` }}
              />
              {/* Flame teardrop */}
              <motion.path
                d={`M${cx} 22 C${cx + 7} 32 ${cx + 6} 42 ${cx} 44 C${cx - 6} 42 ${cx - 7} 32 ${cx} 22 Z`}
                fill="url(#flameGrad)"
                animate={{ scaleY: [0.92, 1.12, 0.96], rotate: [-4, 4, -2] }}
                transition={{
                  duration: 0.7 + idx * 0.12,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                style={{ transformOrigin: `${cx}px 44px` }}
              />
            </g>
          ))}

          <defs>
            <linearGradient id="cakeLower" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ff77bc" />
              <stop offset="100%" stopColor="#a855f7" />
            </linearGradient>
            <linearGradient id="cakeUpper" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ff4da6" />
              <stop offset="100%" stopColor="#d946ef" />
            </linearGradient>
            <linearGradient id="flameGrad" x1="0%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stopColor="#ff7b00" />
              <stop offset="55%" stopColor="#ffd166" />
              <stop offset="100%" stopColor="#fff9db" />
            </linearGradient>
          </defs>
        </svg>
      </motion.div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.78 }}
        transition={{ delay: 0.9, duration: 0.8 }}
        className="relative z-10 mt-3 font-serif text-base italic text-pink-100/85 sm:text-lg"
      >
        Make a wish — your keepsake book is opening next
      </motion.p>
    </motion.section>
  );
}
