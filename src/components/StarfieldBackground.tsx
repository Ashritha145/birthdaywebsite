import { useEffect, useRef } from 'react';

interface Star {
  x: number;
  y: number;
  radius: number;
  alpha: number;
  twinkleSpeed: number;
  twinklePhase: number;
  hue: 'white' | 'pink' | 'purple';
}

interface FloatingParticle {
  x: number;
  y: number;
  size: number;
  speedY: number;
  driftX: number;
  alpha: number;
  color: string;
}

interface StarfieldBackgroundProps {
  /** Slightly intensifies glowing pink/purple orbs during countdown & reveals. */
  intensity?: 'calm' | 'vivid' | 'warm';
}

export function StarfieldBackground({ intensity = 'calm' }: StarfieldBackgroundProps) {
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
    let animationId = 0;
    let stars: Star[] = [];
    let particles: FloatingParticle[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const starCount = Math.min(130, Math.max(55, Math.floor((width * height) / 11000)));
      stars = Array.from({ length: starCount }, () => {
        const pick = Math.random();
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          radius: 0.45 + Math.random() * 1.45,
          alpha: 0.25 + Math.random() * 0.65,
          twinkleSpeed: 0.008 + Math.random() * 0.02,
          twinklePhase: Math.random() * Math.PI * 2,
          hue: pick < 0.62 ? 'white' : pick < 0.84 ? 'pink' : 'purple',
        };
      });

      const particleCount = Math.min(34, Math.max(16, Math.floor(width / 42)));
      const palette = [
        'rgba(255, 72, 160, 0.55)',
        'rgba(255, 168, 214, 0.48)',
        'rgba(183, 122, 255, 0.46)',
        'rgba(255, 224, 240, 0.42)',
      ];
      particles = Array.from({ length: particleCount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        size: 1.2 + Math.random() * 2.8,
        speedY: 0.14 + Math.random() * 0.36,
        driftX: (Math.random() - 0.5) * 0.22,
        alpha: 0.2 + Math.random() * 0.55,
        color: palette[Math.floor(Math.random() * palette.length)],
      }));
    };

    resize();
    window.addEventListener('resize', resize);

    let tick = 0;
    const render = () => {
      tick += 1;
      ctx.clearRect(0, 0, width, height);

      // Draw crisp twinkling stars
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const twinkle = prefersReduced
          ? s.alpha
          : s.alpha * (0.55 + 0.45 * Math.sin(tick * s.twinkleSpeed + s.twinklePhase));

        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
        if (s.hue === 'pink') {
          ctx.fillStyle = `rgba(255, 164, 212, ${twinkle})`;
        } else if (s.hue === 'purple') {
          ctx.fillStyle = `rgba(205, 164, 255, ${twinkle})`;
        } else {
          ctx.fillStyle = `rgba(255, 250, 255, ${twinkle})`;
        }
        ctx.fill();
      }

      // Draw subtle rising glowing particles
      const speedMult = intensity === 'vivid' ? 1.45 : intensity === 'warm' ? 1.15 : 0.85;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (!prefersReduced) {
          p.y -= p.speedY * speedMult;
          p.x += p.driftX + Math.sin(tick * 0.012 + i) * 0.12;
          if (p.y < -12) {
            p.y = height + 12;
            p.x = Math.random() * width;
          }
          if (p.x < -12) p.x = width + 12;
          if (p.x > width + 12) p.x = -12;
        }

        const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 3.6);
        glow.addColorStop(0, p.color);
        glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 3.6, 0, Math.PI * 2);
        ctx.fillStyle = glow;
        ctx.fill();
      }

      if (!prefersReduced) {
        animationId = window.requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      window.removeEventListener('resize', resize);
      if (animationId) window.cancelAnimationFrame(animationId);
    };
  }, [intensity]);

  const orbOpacity =
    intensity === 'vivid'
      ? 'opacity-90'
      : intensity === 'warm'
        ? 'opacity-75'
        : 'opacity-60';

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#050208]"
      aria-hidden="true"
    >
      {/* Deep obsidian velvet vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 45%, #16061b 0%, #09030f 52%, #030105 100%)',
        }}
      />

      {/* Ambient magenta & soft purple nebula blooms */}
      <div
        className={`ambient-aura absolute left-1/2 top-[42%] h-[68vmax] w-[68vmax] rounded-full blur-[110px] transition-opacity duration-1000 ${orbOpacity}`}
        style={{
          background:
            'radial-gradient(circle, rgba(255,46,147,0.28) 0%, rgba(157,78,221,0.16) 42%, transparent 72%)',
        }}
      />
      <div
        className="absolute -left-[15%] bottom-[-10%] h-[50vmax] w-[50vmax] rounded-full opacity-45 blur-[100px]"
        style={{
          background:
            'radial-gradient(circle, rgba(147,51,234,0.34) 0%, rgba(255,46,147,0.12) 45%, transparent 72%)',
        }}
      />
      <div
        className="absolute -right-[15%] top-[-10%] h-[44vmax] w-[44vmax] rounded-full opacity-40 blur-[95px]"
        style={{
          background:
            'radial-gradient(circle, rgba(255,94,176,0.28) 0%, rgba(107,33,168,0.12) 50%, transparent 72%)',
        }}
      />

      {/* 60fps Star & particle canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
