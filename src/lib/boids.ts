/**
 * Boid flocking simulation (Reynolds, 1987).
 * Pure logic — no DOM/canvas references so it can be unit-tested independently.
 *
 * Three rules drive emergent murmuration behaviour:
 *  1. Separation  – steer away from nearby neighbours
 *  2. Alignment   – match the average heading of nearby neighbours
 *  3. Cohesion    – steer toward the average position of nearby neighbours
 */

export interface Boid {
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** index into BOID_COLORS */
  colorIndex: number;
  /** radius of drawn oval in px */
  size: number;
}

export const BOID_COLORS = [
  "#A0826D", // coffee-300  (60 % of boids)
  "#A0826D",
  "#A0826D",
  "#F4A261", // amber-400   (30 %)
  "#F4A261",
  "#FFF8E7", // cream-100   (10 %)
] as const;

const MAX_SPEED = 2.2;
const MAX_FORCE = 0.04;

const SEP_RADIUS = 28;
const ALI_RADIUS = 55;
const COH_RADIUS = 55;

const SEP_WEIGHT = 1.6;
const ALI_WEIGHT = 1.0;
const COH_WEIGHT = 0.9;

function limit(vx: number, vy: number, max: number): [number, number] {
  const mag = Math.sqrt(vx * vx + vy * vy);
  if (mag > max) {
    return [(vx / mag) * max, (vy / mag) * max];
  }
  return [vx, vy];
}

function steer(
  boid: Boid,
  desiredVx: number,
  desiredVy: number
): [number, number] {
  const mag = Math.sqrt(desiredVx * desiredVx + desiredVy * desiredVy);
  if (mag === 0) return [0, 0];
  const nx = (desiredVx / mag) * MAX_SPEED - boid.vx;
  const ny = (desiredVy / mag) * MAX_SPEED - boid.vy;
  return limit(nx, ny, MAX_FORCE);
}

function separation(boid: Boid, boids: Boid[]): [number, number] {
  let fx = 0,
    fy = 0,
    count = 0;
  for (const other of boids) {
    if (other === boid) continue;
    const dx = boid.x - other.x;
    const dy = boid.y - other.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist > 0 && dist < SEP_RADIUS) {
      fx += dx / dist;
      fy += dy / dist;
      count++;
    }
  }
  if (count === 0) return [0, 0];
  return steer(boid, fx / count, fy / count);
}

function alignment(boid: Boid, boids: Boid[]): [number, number] {
  let avgVx = 0,
    avgVy = 0,
    count = 0;
  for (const other of boids) {
    if (other === boid) continue;
    const dx = other.x - boid.x;
    const dy = other.y - boid.y;
    if (Math.sqrt(dx * dx + dy * dy) < ALI_RADIUS) {
      avgVx += other.vx;
      avgVy += other.vy;
      count++;
    }
  }
  if (count === 0) return [0, 0];
  return steer(boid, avgVx / count, avgVy / count);
}

function cohesion(boid: Boid, boids: Boid[]): [number, number] {
  let cx = 0,
    cy = 0,
    count = 0;
  for (const other of boids) {
    if (other === boid) continue;
    const dx = other.x - boid.x;
    const dy = other.y - boid.y;
    if (Math.sqrt(dx * dx + dy * dy) < COH_RADIUS) {
      cx += other.x;
      cy += other.y;
      count++;
    }
  }
  if (count === 0) return [0, 0];
  return steer(boid, cx / count - boid.x, cy / count - boid.y);
}

export function createBoids(count: number, width: number, height: number): Boid[] {
  return Array.from({ length: count }, () => {
    const angle = Math.random() * Math.PI * 2;
    const speed = 1 + Math.random();
    return {
      x: Math.random() * width,
      y: Math.random() * height,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      colorIndex: Math.floor(Math.random() * BOID_COLORS.length),
      size: 2 + Math.random() * 2,
    };
  });
}

export function stepBoids(boids: Boid[], width: number, height: number): void {
  for (const boid of boids) {
    const [sx, sy] = separation(boid, boids);
    const [ax, ay] = alignment(boid, boids);
    const [cx, cy] = cohesion(boid, boids);

    boid.vx += sx * SEP_WEIGHT + ax * ALI_WEIGHT + cx * COH_WEIGHT;
    boid.vy += sy * SEP_WEIGHT + ay * ALI_WEIGHT + cy * COH_WEIGHT;

    [boid.vx, boid.vy] = limit(boid.vx, boid.vy, MAX_SPEED);

    boid.x += boid.vx;
    boid.y += boid.vy;

    // Wrap around edges
    if (boid.x < -10) boid.x = width + 10;
    if (boid.x > width + 10) boid.x = -10;
    if (boid.y < -10) boid.y = height + 10;
    if (boid.y > height + 10) boid.y = -10;
  }
}
