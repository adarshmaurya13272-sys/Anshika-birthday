import { useEffect, useRef } from 'react';

interface ConfettiBurstCanvasProps {
  triggerKey: number;
  active: boolean;
}

interface Piece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  aspect: number;
  color: string;
  rotation: number;
  rotSpeed: number;
  tilt: number;
  tiltSpeed: number;
  life: number;
  maxLife: number;
  shape: 'ribbon' | 'circle' | 'star';
}

const COLORS = [
  '#f2a6be',
  '#f8d0de',
  '#d3bcf2',
  '#f0d295',
  '#fff6f0',
  '#c9738b',
  '#b89ce2',
];

export function ConfettiBurstCanvas({ triggerKey, active }: ConfettiBurstCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (triggerKey === 0 || !active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const rect = canvas.getBoundingClientRect();
    const width = rect.width || 600;
    const height = rect.height || 460;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const originX = width * 0.5;
    const originY = height * 0.48;

    const pieces: Piece[] = Array.from({ length: 92 }, (_, idx) => {
      const spread = -Math.PI / 2 + (Math.random() - 0.5) * 1.65;
      const speed = 4.2 + Math.random() * 8.4;
      const shapeRoll = idx % 7;
      return {
        x: originX + (Math.random() - 0.5) * 44,
        y: originY + (Math.random() - 0.5) * 20,
        vx: Math.cos(spread) * speed,
        vy: Math.sin(spread) * speed - 1.4,
        size: 5 + Math.random() * 6,
        aspect: 0.45 + Math.random() * 0.55,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.22,
        tilt: Math.random() * Math.PI * 2,
        tiltSpeed: 0.08 + Math.random() * 0.14,
        life: 0,
        maxLife: 110 + Math.random() * 65,
        shape: shapeRoll === 0 ? 'star' : shapeRoll === 1 ? 'circle' : 'ribbon',
      };
    });

    const drawStar = (r: number) => {
      ctx.beginPath();
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        ctx.lineTo(Math.cos(a + Math.PI / 4) * (r * 0.34), Math.sin(a + Math.PI / 4) * (r * 0.34));
      }
      ctx.closePath();
      ctx.fill();
    };

    const tick = () => {
      ctx.clearRect(0, 0, width, height);
      let alive = 0;

      for (const p of pieces) {
        if (p.life >= p.maxLife) continue;
        alive += 1;
        p.life += 1;
        p.vx *= 0.985;
        p.vy += 0.16;
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.rotSpeed;
        p.tilt += p.tiltSpeed;

        const fadeStart = p.maxLife * 0.68;
        const alpha =
          p.life < fadeStart ? 1 : Math.max(0, 1 - (p.life - fadeStart) / (p.maxLife - fadeStart));

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.scale(1, Math.max(0.25, Math.abs(Math.cos(p.tilt))));
        ctx.fillStyle = p.color;

        if (p.shape === 'star') {
          drawStar(p.size * 1.15);
        } else if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.45, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.size / 2, (-p.size * p.aspect) / 2, p.size, p.size * p.aspect);
        }
        ctx.restore();
      }

      if (alive > 0) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, width, height);
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      ctx.clearRect(0, 0, width, height);
    };
  }, [triggerKey, active]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20 h-full w-full"
    />
  );
}
