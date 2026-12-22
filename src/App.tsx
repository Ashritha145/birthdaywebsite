import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import { birthdayContent } from './data/birthdayContent';
import { StarfieldBackground } from './components/StarfieldBackground';
import { PinkMatrixRain } from './components/PinkMatrixRain';
import { IntroEntry } from './components/IntroEntry';
import { Countdown } from './components/Countdown';
import { BirthdayReveal } from './components/BirthdayReveal';
import { NameReveal } from './components/NameReveal';
import { SparkleHeartInterlude } from './components/SparkleHeartInterlude';
import { BirthdayBook } from './components/BirthdayBook';
import { FinalMessage } from './components/FinalMessage';
import { QRGenerator } from './components/QRGenerator';

type ExperienceStage =
  | 'intro'
  | 'countdown'
  | 'birthdayReveal'
  | 'nameReveal'
  | 'interlude'
  | 'book'
  | 'finale';

export function App() {
  const [stage, setStage] = useState<ExperienceStage>('intro');
  const [qrOpen, setQrOpen] = useState(false);

  // Sync document title from centralized content file
  useEffect(() => {
    document.title = birthdayContent.siteTitle;
  }, []);

  // Optional direct shortcut for creator: visit `/?qr=1` or `/#qr` to open QR studio immediately
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.has('qr') || window.location.hash.toLowerCase() === '#qr') {
      setQrOpen(true);
    }
  }, []);

  const goToCountdown = useCallback(() => setStage('countdown'), []);
  const goToBirthdayReveal = useCallback(() => setStage('birthdayReveal'), []);
  const goToNameReveal = useCallback(() => setStage('nameReveal'), []);
  const goToInterlude = useCallback(() => setStage('interlude'), []);
  const goToBook = useCallback(() => setStage('book'), []);
  const goToFinale = useCallback(() => setStage('finale'), []);
  const replay = useCallback(() => setStage('countdown'), []);

  const showMatrixRain =
    stage === 'countdown' || stage === 'birthdayReveal' || stage === 'nameReveal';

  const bgIntensity =
    stage === 'countdown' || stage === 'birthdayReveal' || stage === 'nameReveal'
      ? 'vivid'
      : stage === 'finale' || stage === 'interlude'
        ? 'warm'
        : 'calm';

  return (
    <MotionConfig reducedMotion="user">
      <main className="relative min-h-[100dvh] w-full overflow-hidden bg-[#050208] text-white">
        <StarfieldBackground intensity={bgIntensity} />

        {/* Cascading glowing pink matrix-rain matching the reference video during countdown & reveals */}
        <PinkMatrixRain opacity={showMatrixRain ? 0.92 : 0} />

        {/* Sequence:
            Intro → 3, 2, 1 Countdown → Happy Birthday Reveal → Friend's Name Reveal
            → Candlelit Celebration Beat → Interactive 3D Birthday Book → Heart Photo Collage Finale */}
        <AnimatePresence mode="wait">
          {stage === 'intro' && (
            <IntroEntry
              key="intro"
              whisper={birthdayContent.introWhisper}
              onComplete={goToCountdown}
            />
          )}

          {stage === 'countdown' && (
            <Countdown key="countdown" onComplete={goToBirthdayReveal} />
          )}

          {stage === 'birthdayReveal' && (
            <BirthdayReveal
              key="birthdayReveal"
              title={birthdayContent.birthdayTitle}
              subtitle={birthdayContent.birthdaySubtitle}
              onComplete={goToNameReveal}
            />
          )}

          {stage === 'nameReveal' && (
            <NameReveal
              key="nameReveal"
              birthdayTitle={birthdayContent.birthdayTitle}
              friendName={birthdayContent.friendName}
              onComplete={goToInterlude}
            />
          )}

          {stage === 'interlude' && (
            <SparkleHeartInterlude
              key="interlude"
              birthdayTitle={birthdayContent.birthdayTitle}
              onComplete={goToBook}
            />
          )}

          {stage === 'book' && (
            <BirthdayBook
              key="book"
              content={birthdayContent}
              onFinishBook={goToFinale}
              onOpenQR={() => setQrOpen(true)}
            />
          )}

          {stage === 'finale' && (
            <FinalMessage
              key="finale"
              content={birthdayContent}
              onReplay={replay}
              onReopenBook={goToBook}
              onOpenQR={() => setQrOpen(true)}
            />
          )}
        </AnimatePresence>

        {/* Birthday-themed QR Generator & PNG Download Modal */}
        <QRGenerator
          isOpen={qrOpen}
          onClose={() => setQrOpen(false)}
          defaultUrl={birthdayContent.publicUrl}
          friendName={birthdayContent.friendName}
          birthdayTitle={birthdayContent.birthdayTitle}
        />
      </main>
    </MotionConfig>
  );
}

export default App;
