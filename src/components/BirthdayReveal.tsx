import { useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { FloatingHearts } from './FloatingHearts';

interface BirthdayRevealProps {
  title: string;
  subtitle: string;
  onComplete: () => void;
}

export function BirthdayReveal({ title, subtitle, onComplete }: BirthdayRevealProps) {
  const words = useMemo(() => title.trim().split(/\s+/), [title]);

  useEffect(() => {
    const timer = window.setTimeout(onComplete, 3400);
    return () => window.clearTimeout(timer);
  }, [onComplete]);

  let globalCharIndex = 0;

  return (
    <motion.section
      key="birthday-reveal"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, y: -24, filter: 'blur(10px)' }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      onClick={onComplete}
      className="relative z-10 flex min-h-[100dvh] w-full cursor-pointer flex-col items-center justify-center overflow-hidden px-5 text-center"
      aria-label={title}
    >
      {/* Floating glowing hearts */}
      <FloatingHearts count={18} />

      {/* Initial radial burst */}
      <motion.div
        initial={{ scale: 0.3, opacity: 0.9 }}
        animate={{ scale: 2.2, opacity: 0 }}
        transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
        className="pointer-events-none absolute h-64 w-64 rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(255,94,176,0.45) 0%, rgba(168,85,247,0.22) 45%, transparent 72%)',
        }}
      />

      {/* Glowing eyebrow ornament */}
      <motion.div
        initial={{ opacity: 0, scale: 0.7 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.75, delay: 0.15 }}
        className="mb-6 flex items-center gap-3"
      >
        <span className="h-px w-10 bg-gradient-to-r from-transparent to-pink-400/80 sm:w-14" />
        <svg
          viewBox="0 0 24 24"
          className="h-5 w-5 text-pink-400 drop-shadow-[0_0_14px_rgba(255,46,147,0.95)]"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
        </svg>
        <span className="h-px w-10 bg-gradient-to-l from-transparent to-purple-400/80 sm:w-14" />
      </motion.div>

      {/* Letter-by-letter HAPPY BIRTHDAY reveal */}
      <h1 className="text-glow-pink relative z-10 flex flex-wrap items-center justify-center gap-x-[0.3em] gap-y-2 font-display text-[clamp(2.9rem,11vw,6.8rem)] font-bold uppercase leading-[1.06] tracking-[0.06em] text-pink-50">
        {words.map((word, wIdx) => (
          <span key={`${word}-${wIdx}`} className="inline-flex whitespace-nowrap">
            {Array.from(word).map((char, cIdx) => {
              const delay = 0.2 + globalCharIndex * 0.055;
              globalCharIndex += 1;
              return (
                <motion.span
                  key={`${wIdx}-${cIdx}-${char}`}
                  initial={{ opacity: 0, y: 34, scale: 0.82, filter: 'blur(10px)' }}
                  animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
                  transition={{
                    duration: 0.65,
                    delay,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="inline-block"
                >
                  {char}
                </motion.span>
              );
            })}
          </span>
        ))}
      </h1>

      {/* Shimmering divider */}
      <motion.div
        initial={{ scaleX: 0, opacity: 0 }}
        animate={{ scaleX: 1, opacity: 1 }}
        transition={{ duration: 0.9, delay: 1.05, ease: [0.22, 1, 0.36, 1] }}
        className="mt-7 h-px w-44 bg-gradient-to-r from-transparent via-pink-300 to-transparent shadow-[0_0_16px_rgba(255,46,147,0.8)] sm:w-64"
      />

      {/* Subtitle */}
      <motion.p
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.85, delay: 1.25, ease: [0.22, 1, 0.36, 1] }}
        className="mt-5 max-w-md font-serif text-lg italic tracking-wide text-pink-100/85 sm:max-w-xl sm:text-2xl"
      >
        {subtitle}
      </motion.p>
    </motion.section>
  );
}
