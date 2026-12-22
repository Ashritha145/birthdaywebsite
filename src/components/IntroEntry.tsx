import { useEffect } from 'react';
import { motion } from 'framer-motion';

interface IntroEntryProps {
  whisper: string;
  onComplete: () => void;
}

export function IntroEntry({ whisper, onComplete }: IntroEntryProps) {
  useEffect(() => {
    const timer = window.setTimeout(onComplete, 2100);
    return () => window.clearTimeout(timer);
  }, [onComplete]);

  return (
    <motion.section
      key="intro"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.04 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      onClick={onComplete}
      className="relative z-10 flex min-h-[100dvh] w-full cursor-pointer flex-col items-center justify-center px-6 text-center"
      aria-label="Opening birthday surprise"
    >
      {/* Expanding halo ring */}
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: [0.6, 1.35, 1.15], opacity: [0, 0.55, 0.28] }}
        transition={{ duration: 2, ease: 'easeOut' }}
        className="pointer-events-none absolute h-56 w-56 rounded-full border border-pink-400/30 shadow-[0_0_80px_rgba(255,46,147,0.35)] sm:h-72 sm:w-72"
      />

      {/* Luminous spark core */}
      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: [0, 1.15, 1], opacity: [0, 1, 0.9] }}
        transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
        className="mb-8 flex h-12 w-12 items-center justify-center"
      >
        <svg
          viewBox="0 0 24 24"
          className="h-9 w-9 text-pink-400 drop-shadow-[0_0_18px_rgba(255,46,147,0.9)]"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
        </svg>
      </motion.div>

      <motion.p
        initial={{ opacity: 0, y: 12, letterSpacing: '0.32em' }}
        animate={{ opacity: 1, y: 0, letterSpacing: '0.26em' }}
        transition={{ duration: 1.05, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
        className="font-sans text-xs uppercase text-pink-200/85 sm:text-sm"
      >
        {whisper}
      </motion.p>

      <motion.div
        initial={{ scaleX: 0, opacity: 0 }}
        animate={{ scaleX: 1, opacity: 0.7 }}
        transition={{ duration: 1.1, delay: 0.45, ease: 'easeOut' }}
        className="mt-5 h-px w-28 bg-gradient-to-r from-transparent via-pink-400 to-transparent"
      />
    </motion.section>
  );
}
