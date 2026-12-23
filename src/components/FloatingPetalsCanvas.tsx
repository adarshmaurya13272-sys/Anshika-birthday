import { useEffect, useRef } from 'react';

interface FloatingPetalsCanvasProps {
  active: boolean;
}

interface Petal {
  x: number;
  y: number;
  size: number;
  depth: number; // 0 = soft far layer, 1 = crisp near layer
  speedY: number;
  speedX: number;
  driftPhase: number;
  driftAmp: number;
  angle: number;
  spin: number;
  flipPhase: number;
  flipSpeed: number;
  color: string;
  alpha: number;
}

interface Sparkle {
  x: number;
  y: number;
  r: number;
  phase: number;
  speed: number;
  driftY: number;
  color: string;
  isStar: boolean;
}

const PETAL_COLORS = ['#f9cfd9', '#fde4ec', '#e9ddf9', '#fff4ee', '#f2b8cb'];
const SPARKLE_COLORS = ['#fff7e2', '#f7d9e4', '#dfd1f6', '#ffffff'];

export function FloatingPetalsCanvas({ active }: FloatingPetalsCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    const isMobile = width < 768;
    const petalCount = isMobile ? 16 : 30;
    const sparkleCount = isMobile ? 16 : 32;

    const petals: Petal[] = Array.from({ length: petalCount }, (_, idx) => {
      const depth = idx % 3 === 0 ? 0.35 : 0.72 + Math.random() * 0.28;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        size: (depth < 0.5 ? 9 : 6) + Math.random() * 6,
        depth,
        speedY: (0.24 + Math.random() * 0.42) * (0.65 + depth * 0.65),
        speedX: (-0.16 + Math.random() * 0.32) * (0.65 + depth * 0.5),
        driftPhase: Math.random() * Math.PI * 2,
        driftAmp: 0.32 + Math.random() * 0.55,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.018,
        flipPhase: Math.random() * Math.PI * 2,
        flipSpeed: 0.014 + Math.random() * 0.02,
        color: PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)],
        alpha: depth < 0.5 ? 0.2 + Math.random() * 0.16 : 0.42 + Math.random() * 0.36,
      };
    });

    const sparkles: Sparkle[] = Array.from({ length: sparkleCount }, (_, idx) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1.4 + Math.random() * 2.1,
      phase: Math.random() * Math.PI * 2,
      speed: 0.012 + Math.random() * 0.02,
      driftY: -0.07 - Math.random() * 0.12,
      color: SPARKLE_COLORS[Math.floor(Math.random() * SPARKLE_COLORS.length)],
      isStar: idx % 3 === 0,
    }));

    // Subtle pointer breeze so moving gently shifts petals laterally
    let breezeX = 0;
    let lastPointerX: number | null = null;
    const onPointerMove = (e: PointerEvent) => {
      if (lastPointerX !== null) {
        const delta = e.clientX - lastPointerX;
        breezeX = Math.max(-1.6, Math.min(1.6, breezeX + delta * 0.008));
      }
      lastPointerX = e.clientX;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let tabHidden = document.hidden;
    const onVisibility = () => {
      tabHidden = document.hidden;
    };
    document.addEventListener('visibilitychange', onVisibility);

    const drawPetal = (p: Petal) => {
      const scaleX = Math.max(0.28, Math.abs(Math.cos(p.flipPhase)));
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.scale(scaleX, 1);
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;

      ctx.beginPath();
      ctx.moveTo(0, -p.size);
      ctx.bezierCurveTo(
        p.size * 0.9,
        -p.size * 0.75,
        p.size * 0.95,
        p.size * 0.55,
        0,
        p.size * 0.95,
      );
      ctx.bezierCurveTo(
        -p.size * 0.95,
        p.size * 0.55,
        -p.size * 0.9,
        -p.size * 0.75,
        0,
        -p.size,
      );
      ctx.closePath();
      ctx.fill();

      ctx.globalAlpha = p.alpha * 0.35;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(0, -p.size * 0.25, p.size * 0.2, p.size * 0.38, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const drawSparkle = (s: Sparkle, glow: number) => {
      ctx.save();
      ctx.globalAlpha = glow * 0.85;
      if (s.isStar) {
        const len = s.r * (2.1 + glow * 1.1);
        ctx.translate(s.x, s.y);
        ctx.fillStyle = s.color;
        ctx.beginPath();
        for (let i = 0; i < 4; i++) {
          const a = (i * Math.PI) / 2;
          ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len);
          ctx.lineTo(Math.cos(a + Math.PI / 4) * (len * 0.24), Math.sin(a + Math.PI / 4) * (len * 0.24));
        }
        ctx.closePath();
        ctx.fill();
      } else {
        const grad = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r * 3.4);
        grad.addColorStop(0, s.color);
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r * 3.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    const drawStaticFrame = () => {
      ctx.clearRect(0, 0, width, height);
      for (const s of sparkles) {
        drawSparkle(s, 0.45 + 0.35 * Math.sin(s.phase));
      }
      for (const p of petals) {
        drawPetal(p);
      }
    };

    if (!active) {
      drawStaticFrame();
      return () => {
        window.removeEventListener('resize', resize);
        window.removeEventListener('pointermove', onPointerMove);
        document.removeEventListener('visibilitychange', onVisibility);
      };
    }

    let lastTime = performance.now();

    const animate = (now: number) => {
      rafId = window.requestAnimationFrame(animate);
      if (tabHidden) {
        lastTime = now;
        return;
      }
      const dt = Math.min((now - lastTime) / 16.667, 2.2);
      lastTime = now;
      breezeX *= 0.96;

      ctx.clearRect(0, 0, width, height);

      for (const s of sparkles) {
        s.phase += s.speed * dt;
        s.y += s.driftY * dt;
        if (s.y < -14) {
          s.y = height + 14;
          s.x = Math.random() * width;
        }
        drawSparkle(s, 0.22 + 0.78 * (0.5 + 0.5 * Math.sin(s.phase)));
      }

      for (const p of petals) {
        p.driftPhase += 0.015 * dt;
        p.flipPhase += p.flipSpeed * dt;
        p.y += p.speedY * dt;
        p.x += (p.speedX + Math.sin(p.driftPhase) * p.driftAmp + breezeX * p.depth) * dt;
        p.angle += p.spin * dt;

        if (p.y > height + 26) {
          p.y = -26;
          p.x = Math.random() * width;
        }
        if (p.x < -30) p.x = width + 26;
        if (p.x > width + 30) p.x = -26;

        drawPetal(p);
      }
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [active]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10 h-full w-full"
    />
  );
}
