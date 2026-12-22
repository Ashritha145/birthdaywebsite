import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { BookOpen } from 'lucide-react';
import { FloatingHearts } from './FloatingHearts';

interface NameRevealProps {
  birthdayTitle: string;
  friendName: string;
  onComplete: () => void;
}

export function NameReveal({ birthdayTitle, friendName, onComplete }: NameRevealProps) {
  useEffect(() => {
    const timer = window.setTimeout(onComplete, 3500);
    return () => window.clearTimeout(timer);
  }, [onComplete]);

  return (
    <motion.section
      key="name-reveal"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 0.96, filter: 'blur(12px)' }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      className="relative z-10 flex min-h-[100dvh] w-full flex-col items-center justify-center overflow-hidden px-6 text-center"
      aria-label={`Happy Birthday ${friendName}`}
    >
      <FloatingHearts count={20} />

      {/* Warm pink-purple halo right behind the name */}
      <motion.div
        initial={{ scale: 0.4, opacity: 0 }}
        animate={{ scale: [0.4, 1.15, 1], opacity: [0, 0.78, 0.62] }}
        transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none absolute h-[52vmin] w-[78vmin] rounded-full blur-[95px]"
        style={{
          background:
            'radial-gradient(circle, rgba(255,46,147,0.46) 0%, rgba(157,78,221,0.32) 48%, transparent 74%)',
        }}
      />

      {/* Quiet echo of Happy Birthday above */}
      <motion.p
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 0.92, y: 0 }}
        transition={{ duration: 0.75, delay: 0.15 }}
        className="relative z-10 font-sans text-xs uppercase tracking-[0.34em] text-pink-200/80 sm:text-sm"
      >
        {birthdayTitle}
      </motion.p>

      {/* Luminous friend's name reveal */}
      <motion.div
        initial={{ opacity: 0, scale: 0.78, y: 26, filter: 'blur(14px)' }}
        animate={{ opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' }}
        transition={{ duration: 1.05, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 mt-4 max-w-[92vw]"
      >
        <h2 className="text-shimmer text-glow-pink px-3 py-2 font-script text-[clamp(3.6rem,16vw,8.5rem)] leading-[1.12]">
          {friendName}
        </h2>
      </motion.div>

      {/* Glowing pulsing heart emblem */}
      <motion.div
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: [1, 1.18, 1] }}
        transition={{
          opacity: { duration: 0.6, delay: 1.05 },
          scale: { duration: 1.6, delay: 1.05, repeat: Infinity, ease: 'easeInOut' },
        }}
        className="relative z-10 mt-4 text-pink-400 drop-shadow-[0_0_20px_rgba(255,46,147,0.9)]"
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" className="h-8 w-8 fill-current sm:h-10 sm:w-10">
          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
        </svg>
      </motion.div>

      {/* Subtle tap-to-open hint */}
      <motion.button
        type="button"
        onClick={onComplete}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 1.75 }}
        className="group relative z-10 mt-10 inline-flex items-center gap-2.5 rounded-full border border-pink-300/25 bg-white/5 px-6 py-2.5 font-sans text-xs font-medium uppercase tracking-[0.2em] text-pink-100/90 backdrop-blur-md transition-all duration-300 hover:border-pink-400/60 hover:bg-pink-500/15 hover:shadow-[0_0_28px_rgba(255,46,147,0.35)]"
      >
        <BookOpen className="h-3.5 w-3.5 text-pink-300 transition-transform duration-300 group-hover:scale-110" />
        <span>Open Your Book</span>
      </motion.button>
    </motion.section>
  );
}
