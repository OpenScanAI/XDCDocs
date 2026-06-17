import React, { useEffect, useRef, useCallback } from 'react';

/**
 * Premium mesh gradient hero background.
 * Uses a canvas-based flowing gradient mesh with subtle mouse parallax.
 * Inspired by Vercel/Stripe hero aesthetics — restrained, elegant, high-quality.
 * < 10KB code, 60fps, mobile-safe, reduced-motion accessible.
 */

interface MeshPoint {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: [number, number, number];
  radius: number;
}

export function Hero3D({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointsRef = useRef<MeshPoint[]>([]);
  const mouseRef = useRef({ x: 0.5, y: 0.5 }); // normalized 0-1
  const rafRef = useRef<number>();
  const timeRef = useRef(0);

  const initPoints = useCallback((w: number, h: number, isDark: boolean) => {
    // Color palette: XDC Blue + subtle surrounding hues
    // Dark mode: deeper blues, navy teals
    // Light mode: soft sky blues, light indigos
    const palette: Array<[number, number, number]> = isDark
      ? [
          [30, 100, 200],   // deep XDC blue
          [15, 70, 160],    // navy blue
          [40, 130, 230],   // bright blue
          [20, 60, 120],    // dark navy
          [60, 150, 220],   // sky blue
          [10, 50, 100],    // very deep blue
        ]
      : [
          [100, 180, 255],  // light sky blue
          [60, 140, 240],   // XDC blue light
          [130, 200, 255],  // pale blue
          [80, 160, 250],   // medium blue
          [150, 210, 255],  // very light blue
          [50, 120, 220],   // normal blue
        ];

    const count = 6;
    const points: MeshPoint[] = [];
    for (let i = 0; i < count; i++) {
      points.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        color: palette[i % palette.length],
        radius: Math.min(w, h) * (0.35 + Math.random() * 0.25),
      });
    }
    pointsRef.current = points;
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = 0;
    let height = 0;
    let animationStopped = false;

    const isDark = () =>
      document.documentElement.getAttribute('data-theme') === 'dark';

    const resize = () => {
      width = canvas.offsetWidth;
      height = canvas.offsetHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initPoints(width, height, isDark());
    };

    resize();
    window.addEventListener('resize', resize);

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouseRef.current = {
        x: (e.clientX - rect.left) / rect.width,
        y: (e.clientY - rect.top) / rect.height,
      };
    };

    window.addEventListener('mousemove', handleMouseMove);

    const draw = () => {
      if (animationStopped) return;
      timeRef.current += 0.004; // very slow, smooth
      const t = timeRef.current;
      const dark = isDark();
      const points = pointsRef.current;

      // Clear with base background
      ctx.clearRect(0, 0, width, height);

      // Move points gently — Lissajous-like orbits
      for (let i = 0; i < points.length; i++) {
        const p = points[i];
        // Gentle sinusoidal drift
        p.x += p.vx + Math.sin(t * 0.8 + i * 1.1) * 0.12;
        p.y += p.vy + Math.cos(t * 0.7 + i * 0.9) * 0.12;

        // Soft boundary bounce with wrap
        if (p.x < -p.radius * 0.5) p.x = width + p.radius * 0.5;
        if (p.x > width + p.radius * 0.5) p.x = -p.radius * 0.5;
        if (p.y < -p.radius * 0.5) p.y = height + p.radius * 0.5;
        if (p.y > height + p.radius * 0.5) p.y = -p.radius * 0.5;
      }

      // Apply subtle mouse parallax shift to points
      const mx = (mouseRef.current.x - 0.5) * 20;
      const my = (mouseRef.current.y - 0.5) * 12;

      // Draw each gradient blob
      for (const p of points) {
        const gx = p.x + mx;
        const gy = p.y + my;
        const grad = ctx.createRadialGradient(gx, gy, 0, gx, gy, p.radius);
        const [r, g, b] = p.color;
        const alpha = dark ? 0.13 : 0.09;
        grad.addColorStop(0, `rgba(${r},${g},${b},${alpha})`);
        grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
        ctx.beginPath();
        ctx.arc(gx, gy, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();
      }

      rafRef.current = requestAnimationFrame(draw);
    };

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)');

    if (!prefersReduced.matches) {
      draw();
    } else {
      // Static fallback — draw once, no animation
      initPoints(width, height, isDark());
      const dark = isDark();
      for (const p of pointsRef.current) {
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius);
        const [r, g, b] = p.color;
        const alpha = dark ? 0.1 : 0.07;
        grad.addColorStop(0, `rgba(${r},${g},${b},${alpha})`);
        grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();
      }
    }

    return () => {
      animationStopped = true;
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouseMove);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [initPoints]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      aria-hidden="true"
      style={{ width: '100%', height: '100%', display: 'block' }}
    />
  );
}

export default Hero3D;
