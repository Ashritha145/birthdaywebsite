import { useEffect, useRef } from 'react';

interface PinkMatrixRainProps {
  opacity?: number;
}

const CHARS = '01HAPPYBIRTHDAYLOVE✦♥♡+*•';

export function PinkMatrixRain({ opacity = 1 }: PinkMatrixRainProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let fontSize = 15;
    let columns = 0;
    let drops: number[] = [];
    let speeds: number[] = [];
    let animationId = 0;
    let lastTime = 0;

    const setup = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      fontSize = width < 640 ? 13 : 16;
      columns = Math.ceil(width / (fontSize * 0.92));
      drops = Array.from({ length: columns }, () => Math.random() * -(height / fontSize) * 0.8 + 4);
      speeds = Array.from({ length: columns }, () => 0.48 + Math.random() * 0.65);

      ctx.fillStyle = '#050208';
      ctx.fillRect(0, 0, width, height);
    };

    setup();
    window.addEventListener('resize', setup);

    const drawFrame = (time: number) => {
      if (time - lastTime < 34) {
        animationId = window.requestAnimationFrame(drawFrame);
        return;
      }
      lastTime = time;

      // Keep canvas gently fading to transparent so underlying dark nebula & stars breathe through
      ctx.fillStyle = 'rgba(5, 2, 8, 0.14)';
      ctx.fillRect(0, 0, width, height);

      ctx.font = `600 ${fontSize}px ui-monospace, SFMono-Regular, Menlo, monospace`;
      ctx.textAlign = 'center';

      for (let i = 0; i < columns; i++) {
        const x = i * fontSize * 0.92 + fontSize * 0.45;
        const y = drops[i] * fontSize;
        const char = CHARS[Math.floor(Math.random() * CHARS.length)];

        // Subtle vertical column shimmer variation
        const brighten = Math.random();
        if (brighten > 0.82) {
          ctx.fillStyle = '#ffe6f4';
          ctx.shadowColor = 'rgba(255, 46, 147, 0.95)';
          ctx.shadowBlur = 12;
        } else if (brighten > 0.35) {
          ctx.fillStyle = '#ff3f9c';
          ctx.shadowColor = 'rgba(255, 46, 147, 0.65)';
          ctx.shadowBlur = 7;
        } else {
          ctx.fillStyle = '#d91b7f';
          ctx.shadowBlur = 3;
        }

        if (y > -fontSize && y < height + fontSize) {
          ctx.fillText(char, x, y);
        }

        ctx.shadowBlur = 0;

        if (!prefersReduced) {
          drops[i] += speeds[i];
          if (y > height + fontSize * 4 && Math.random() > 0.92) {
            drops[i] = -Math.random() * 14;
            speeds[i] = 0.48 + Math.random() * 0.65;
          }
        }
      }

      if (!prefersReduced) {
        animationId = window.requestAnimationFrame(drawFrame);
      }
    };

    if (prefersReduced) {
      // Render a calm static pink vertical rain frame
      for (let k = 0; k < 24; k++) {
        for (let i = 0; i < columns; i++) {
          const x = i * fontSize * 0.92 + fontSize * 0.45;
          const y = ((k * 1.4 + i * 0.7) % Math.max(12, Math.floor(height / fontSize))) * fontSize;
          ctx.fillStyle = k % 5 === 0 ? '#ff9ece' : 'rgba(255, 46, 147, 0.52)';
          ctx.font = `600 ${fontSize}px ui-monospace, SFMono-Regular, Menlo, monospace`;
          ctx.textAlign = 'center';
          ctx.fillText(CHARS[(i + k) % CHARS.length], x, y);
        }
      }
    } else {
      animationId = window.requestAnimationFrame(drawFrame);
    }

    return () => {
      window.removeEventListener('resize', setup);
      if (animationId) window.cancelAnimationFrame(animationId);
    };
  }, []);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-[1] transition-opacity duration-700"
      style={{ opacity }}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="h-full w-full" />
      {/* Subtle radial dark vignette so center typography always stays razor crisp */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 50%, rgba(5,2,8,0.42) 0%, rgba(5,2,8,0.22) 55%, rgba(5,2,8,0.68) 100%)',
        }}
      />
    </div>
  );
}
