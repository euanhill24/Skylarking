"use client";

import { useEffect, useRef } from "react";
import { BOID_COLORS, createBoids, stepBoids, type Boid } from "@/lib/boids";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const BOID_COUNT = 150;

function drawBoid(ctx: CanvasRenderingContext2D, boid: Boid) {
  const angle = Math.atan2(boid.vy, boid.vx);
  const length = boid.size * 2.5;
  const width = boid.size * 0.9;

  ctx.save();
  ctx.translate(boid.x, boid.y);
  ctx.rotate(angle);

  ctx.beginPath();
  ctx.ellipse(0, 0, length, width, 0, 0, Math.PI * 2);
  ctx.fillStyle = BOID_COLORS[boid.colorIndex];
  ctx.globalAlpha = 0.75;
  ctx.fill();

  ctx.restore();
}

function drawStaticDots(ctx: CanvasRenderingContext2D, boids: Boid[]) {
  for (const boid of boids) {
    ctx.beginPath();
    ctx.arc(boid.x, boid.y, boid.size, 0, Math.PI * 2);
    ctx.fillStyle = BOID_COLORS[boid.colorIndex];
    ctx.globalAlpha = 0.5;
    ctx.fill();
  }
}

export default function MurmurationCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId: number;
    let boids: Boid[] = [];

    function resize() {
      if (!canvas) return;
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
      boids = createBoids(BOID_COUNT, canvas.width, canvas.height);

      if (reducedMotion) {
        ctx!.clearRect(0, 0, canvas.width, canvas.height);
        ctx!.globalAlpha = 1;
        drawStaticDots(ctx!, boids);
      }
    }

    function animate() {
      if (!canvas || !ctx) return;

      // Fade trail — paint semi-transparent background over previous frame
      ctx.globalAlpha = 0.18;
      ctx.fillStyle = "#1E0F09"; // coffee-900
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.globalAlpha = 1;
      stepBoids(boids, canvas.width, canvas.height);
      for (const boid of boids) drawBoid(ctx, boid);

      rafId = requestAnimationFrame(animate);
    }

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();

    if (!reducedMotion) {
      rafId = requestAnimationFrame(animate);
    }

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full"
      aria-hidden="true"
    />
  );
}
