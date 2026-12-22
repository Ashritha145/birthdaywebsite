import { motion } from 'framer-motion';
import { BookOpen, QrCode, RotateCcw } from 'lucide-react';
import type { BirthdayContentConfig } from '../data/birthdayContent';
import { FloatingHearts } from './FloatingHearts';
import { HeartPhotoCollage } from './HeartPhotoCollage';

interface FinalMessageProps {
  content: BirthdayContentConfig;
  onReplay: () => void;
  onReopenBook: () => void;
  onOpenQR: () => void;
}

export function FinalMessage({
  content,
  onReplay,
  onReopenBook,
  onOpenQR,
}: FinalMessageProps) {
  return (
    <motion.section
      key="finale"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      className="relative z-10 flex min-h-[100dvh] w-full flex-col items-center justify-center overflow-hidden px-6 py-12 text-center"
      aria-label="Final birthday message"
    >
      <FloatingHearts count={22} />

      {/* Warm emotional pink-purple halo */}
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: [0.85, 1.12, 0.95], opacity: [0.45, 0.72, 0.5] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute h-[58vmin] w-[58vmin] rounded-full blur-[95px]"
        style={{
          background:
            'radial-gradient(circle, rgba(255,46,147,0.42) 0%, rgba(147,51,234,0.28) 50%, transparent 75%)',
        }}
      />

      <div className="relative z-10 mx-auto max-w-2xl">
        {/* Heart-shaped photo collage assembling from your real memories */}
        <HeartPhotoCollage pages={content.pages} />

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.7 }}
          className="font-sans text-[11px] uppercase tracking-[0.32em] text-pink-200/75"
        >
          {content.finalMessage.label}
        </motion.p>

        <motion.h2
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45, duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          className="text-glow-pink mt-3 font-display text-[clamp(2.3rem,7.5vw,4.2rem)] font-semibold leading-tight text-pink-50"
        >
          {content.finalMessage.heading}
        </motion.h2>

        <motion.div
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{ delay: 0.7, duration: 0.8 }}
          className="mx-auto my-6 h-px w-36 bg-gradient-to-r from-transparent via-pink-400/80 to-transparent"
        />

        {/* Personalized message card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.85, duration: 0.9 }}
          className="rounded-2xl border border-pink-300/20 bg-white/[0.045] px-6 py-7 shadow-[0_20px_60px_rgba(0,0,0,0.45)] backdrop-blur-md sm:px-10 sm:py-9"
        >
          <div className="space-y-4 font-serif text-lg leading-relaxed text-pink-50/90 sm:text-[1.28rem]">
            {content.finalMessage.paragraphs.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>

          <div className="mt-8 flex flex-col items-center">
            <span className="font-serif text-sm italic text-purple-200/75">
              {content.finalMessage.signOffLabel}
            </span>
            <span className="mt-1 font-script text-4xl text-pink-300 drop-shadow-[0_0_16px_rgba(255,46,147,0.6)] sm:text-5xl">
              {content.finalMessage.signature}
            </span>
          </div>
        </motion.div>

        {/* Actions */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2, duration: 0.7 }}
          className="mt-9 flex flex-wrap items-center justify-center gap-3"
        >
          <button
            type="button"
            onClick={onReplay}
            className="inline-flex items-center gap-2 rounded-full border border-pink-300/30 bg-white/5 px-5 py-2.5 font-sans text-xs font-medium uppercase tracking-[0.16em] text-pink-100 backdrop-blur-md transition-all hover:border-pink-400/60 hover:bg-pink-500/15"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Replay</span>
          </button>

          <button
            type="button"
            onClick={onReopenBook}
            className="inline-flex items-center gap-2 rounded-full border border-purple-300/30 bg-white/5 px-5 py-2.5 font-sans text-xs font-medium uppercase tracking-[0.16em] text-purple-100 backdrop-blur-md transition-all hover:border-purple-400/60 hover:bg-purple-500/15"
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>Reopen Book</span>
          </button>

          <button
            type="button"
            onClick={onOpenQR}
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-pink-500/90 via-fuchsia-500/90 to-purple-500/90 px-5 py-2.5 font-sans text-xs font-medium uppercase tracking-[0.16em] text-white shadow-[0_0_24px_rgba(255,46,147,0.42)] transition-transform hover:scale-[1.03]"
          >
            <QrCode className="h-3.5 w-3.5" />
            <span>QR Code</span>
          </button>
        </motion.div>
      </div>
    </motion.section>
  );
}
