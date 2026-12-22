import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

interface CountdownProps {
  onComplete: () => void;
}

const SEQUENCE = [3, 2, 1] as const;
const STEP_MS = 1150;

export function Countdown({ onComplete }: CountdownProps) {
  const [index, setIndex] = useState(0);
  const current = SEQUENCE[index];

  // Radial spark seeds per digit
  const sparks = useMemo(() => {
    return Array.from({ length: 14 }, (_, i) => {
      const angle = (i / 14) * Math.PI * 2;
      const dist = 115 + (i % 3) * 34;
      return {
        id: i,
        tx: Math.cos(angle) * dist,
        ty: Math.sin(angle) * dist,
        size: 3 + (i % 3) * 1.5,
        color: i % 2 === 0 ? '#ff5eb0' : '#c77dff',
      };
    });
  }, []);

  useEffect(() => {
    if (index < SEQUENCE.length - 1) {
      const timer = window.setTimeout(() => setIndex((prev) => prev + 1), STEP_MS);
      return () => window.clearTimeout(timer);
    }
    const doneTimer = window.setTimeout(onComplete, STEP_MS + 120);
    return () => window.clearTimeout(doneTimer);
  }, [index, onComplete]);

  return (
    <motion.section
      key="countdown"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.12, filter: 'blur(14px)' }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      className="relative z-10 flex min-h-[100dvh] w-full flex-col items-center justify-center overflow-hidden px-6"
      aria-live="polite"
      aria-label={`Countdown ${current}`}
    >
      {/* Dynamic glowing backdrop spotlight */}
      <motion.div
        key={`spot-${current}`}
        initial={{ scale: 0.55, opacity: 0.25 }}
        animate={{ scale: 1.35, opacity: [0.35, 0.85, 0.25] }}
        transition={{ duration: 1.1, ease: 'easeOut' }}
        className="pointer-events-none absolute h-[65vmin] w-[65vmin] rounded-full blur-[90px]"
        style={{
          background:
            current === 2
              ? 'radial-gradient(circle, rgba(168,85,247,0.52) 0%, rgba(255,46,147,0.28) 50%, transparent 74%)'
              : 'radial-gradient(circle, rgba(255,46,147,0.58) 0%, rgba(147,51,234,0.28) 50%, transparent 74%)',
        }}
      />

      {/* Concentric expanding rings + circular countdown sweep */}
      <div className="relative flex h-64 w-64 items-center justify-center sm:h-80 sm:w-80">
        <AnimatePresence mode="wait">
          <motion.div
            key={`ring-${current}`}
            initial={{ scale: 0.72, opacity: 0.9 }}
            animate={{ scale: 1.55, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.05, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute inset-0 rounded-full border border-pink-400/55 shadow-[0_0_40px_rgba(255,46,147,0.45)]"
          />
        </AnimatePresence>

        <AnimatePresence mode="wait">
          <motion.div
            key={`ring2-${current}`}
            initial={{ scale: 0.6, opacity: 0.75 }}
            animate={{ scale: 1.9, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.1, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute inset-0 rounded-full border border-purple-400/40"
          />
        </AnimatePresence>

        {/* Smooth SVG arc progress */}
        <svg className="pointer-events-none absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 200 200">
          <circle
            cx="100"
            cy="100"
            r="88"
            fill="none"
            stroke="rgba(255, 192, 224, 0.12)"
            strokeWidth="1.5"
          />
          <motion.circle
            key={`arc-${current}`}
            cx="100"
            cy="100"
            r="88"
            fill="none"
            stroke="url(#countdownGrad)"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray={552.92}
            initial={{ strokeDashoffset: 552.92, opacity: 0.95 }}
            animate={{ strokeDashoffset: 0, opacity: [0.95, 1, 0.4] }}
            transition={{ duration: STEP_MS / 1000, ease: 'easeInOut' }}
          />
          <defs>
            <linearGradient id="countdownGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ff2e93" />
              <stop offset="55%" stopColor="#ff9ece" />
              <stop offset="100%" stopColor="#b77aff" />
            </linearGradient>
          </defs>
        </svg>

        {/* Spark burst particles */}
        <AnimatePresence mode="popLayout">
          <motion.div
            key={`sparks-${current}`}
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
          >
            {sparks.map((s) => (
              <motion.span
                key={s.id}
                initial={{ x: 0, y: 0, opacity: 0, scale: 0 }}
                animate={{
                  x: [0, s.tx * 0.7, s.tx],
                  y: [0, s.ty * 0.7, s.ty],
                  opacity: [0, 1, 0],
                  scale: [0.4, 1.2, 0],
                }}
                transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1] }}
                className="absolute rounded-full"
                style={{
                  width: s.size,
                  height: s.size,
                  backgroundColor: s.color,
                  boxShadow: `0 0 12px ${s.color}`,
                }}
              />
            ))}
          </motion.div>
        </AnimatePresence>

        {/* Center Countdown Digit */}
        <AnimatePresence mode="wait">
          <motion.span
            key={current}
            initial={{ scale: 0.45, opacity: 0, filter: 'blur(16px)' }}
            animate={{ scale: [0.45, 1.08, 1], opacity: 1, filter: 'blur(0px)' }}
            exit={{ scale: 1.55, opacity: 0, filter: 'blur(18px)' }}
            transition={{
              duration: 0.52,
              ease: [0.22, 1, 0.36, 1],
              exit: { duration: 0.4 },
            }}
            className="text-glow-countdown select-none font-display text-[clamp(6.5rem,24vw,11.5rem)] font-bold leading-none text-white"
          >
            {current}
          </motion.span>
        </AnimatePresence>
      </div>

      {/* Tiny discrete progress dots */}
      <div className="mt-10 flex items-center gap-3" aria-hidden="true">
        {SEQUENCE.map((num, i) => (
          <span
            key={num}
            className={`h-1.5 rounded-full transition-all duration-500 ${
              i === index
                ? 'w-7 bg-gradient-to-r from-pink-400 to-purple-400 shadow-[0_0_12px_rgba(255,46,147,0.8)]'
                : i < index
                  ? 'w-2 bg-pink-400/55'
                  : 'w-2 bg-white/15'
            }`}
          />
        ))}
      </div>
    </motion.section>
  );
}
