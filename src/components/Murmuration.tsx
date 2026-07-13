"use client";

import { useEffect, useRef } from "react";

interface Boid {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

/**
 * The Skylark signature: a lightweight starling murmuration on a canvas. A small
 * flock with classic boid steering (cohesion, alignment, separation) plus a
 * gentle wandering attractor. Pauses when off-screen and honours
 * prefers-reduced-motion.
 */
export default function Murmuration() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let dpr = 1;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const N = 90;
    const boids: Boid[] = Array.from({ length: N }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 2,
      vy: (Math.random() - 0.5) * 2,
    }));

    let t = 0;
    const inkColor = () =>
      getComputedStyle(document.documentElement).getPropertyValue("--ink-3").trim() || "#8a7461";

    const step = () => {
      t += 0.006;
      // wandering attractor keeps the flock drifting like a real murmuration
      const ax = width * (0.5 + 0.32 * Math.sin(t * 1.3) * Math.cos(t * 0.7));
      const ay = height * (0.5 + 0.34 * Math.sin(t * 0.9));

      for (const b of boids) {
        let cx = 0, cy = 0, ax2 = 0, ay2 = 0, sx = 0, sy = 0, n = 0;
        for (const o of boids) {
          if (o === b) continue;
          const dx = o.x - b.x;
          const dy = o.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 4000) {
            cx += o.x; cy += o.y;
            ax2 += o.vx; ay2 += o.vy;
            n++;
            if (d2 < 320) { sx -= dx; sy -= dy; }
          }
        }
        if (n > 0) {
          b.vx += ((cx / n - b.x) * 0.0009 + (ax2 / n - b.vx) * 0.03);
          b.vy += ((cy / n - b.y) * 0.0009 + (ay2 / n - b.vy) * 0.03);
        }
        b.vx += sx * 0.004 + (ax - b.x) * 0.00035;
        b.vy += sy * 0.004 + (ay - b.y) * 0.00035;

        const sp = Math.hypot(b.vx, b.vy) || 1;
        const max = 2.4;
        if (sp > max) { b.vx = (b.vx / sp) * max; b.vy = (b.vy / sp) * max; }
        b.x += b.vx;
        b.y += b.vy;
        if (b.x < -10) b.x = width + 10;
        if (b.x > width + 10) b.x = -10;
        if (b.y < -10) b.y = height + 10;
        if (b.y > height + 10) b.y = -10;
      }

      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = inkColor();
      for (const b of boids) {
        const a = Math.atan2(b.vy, b.vx);
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(a);
        ctx.globalAlpha = 0.55;
        ctx.beginPath();
        ctx.moveTo(3.4, 0);
        ctx.lineTo(-2.4, 1.9);
        ctx.lineTo(-2.4, -1.9);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    };

    if (reduced) {
      step();
      window.removeEventListener("resize", resize);
      return () => window.removeEventListener("resize", resize);
    }

    let raf = 0;
    let running = true;
    const loop = () => {
      if (running) step();
      raf = requestAnimationFrame(loop);
    };
    loop();

    const io = new IntersectionObserver(
      ([entry]) => {
        running = entry.isIntersecting;
      },
      { threshold: 0 },
    );
    io.observe(canvas);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" />;
}
