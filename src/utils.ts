import { Vector2D } from './types';

export const randomRange = (min: number, max: number): number => {
  return Math.random() * (max - min) + min;
};

export const randomInt = (min: number, max: number): number => {
  return Math.floor(randomRange(min, max + 1));
};

export const distance = (a: Vector2D, b: Vector2D): number => {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  return Math.sqrt(dx * dx + dy * dy);
};

export const lerp = (a: number, b: number, t: number): number => {
  return a + (b - a) * t;
};

export const clamp = (value: number, min: number, max: number): number => {
  return Math.max(min, Math.min(max, value));
};

export const degToRad = (degrees: number): number => {
  return degrees * (Math.PI / 180);
};

export const radToDeg = (radians: number): number => {
  return radians * (180 / Math.PI);
};

export const lineCircleIntersection = (
  lineStart: Vector2D,
  lineEnd: Vector2D,
  circleCenter: Vector2D,
  circleRadius: number
): boolean => {
  const dx = lineEnd.x - lineStart.x;
  const dy = lineEnd.y - lineStart.y;
  const fx = lineStart.x - circleCenter.x;
  const fy = lineStart.y - circleCenter.y;

  const a = dx * dx + dy * dy;
  const b = 2 * (fx * dx + fy * dy);
  const c = fx * fx + fy * fy - circleRadius * circleRadius;

  let discriminant = b * b - 4 * a * c;
  
  if (discriminant < 0) {
    return false;
  }

  discriminant = Math.sqrt(discriminant);
  const t1 = (-b - discriminant) / (2 * a);
  const t2 = (-b + discriminant) / (2 * a);

  return (t1 >= 0 && t1 <= 1) || (t2 >= 0 && t2 <= 1);
};

export const vectorAdd = (a: Vector2D, b: Vector2D): Vector2D => {
  return { x: a.x + b.x, y: a.y + b.y };
};

export const vectorSubtract = (a: Vector2D, b: Vector2D): Vector2D => {
  return { x: a.x - b.x, y: a.y - b.y };
};

export const vectorMultiply = (v: Vector2D, scalar: number): Vector2D => {
  return { x: v.x * scalar, y: v.y * scalar };
};

export const vectorDot = (a: Vector2D, b: Vector2D): number => {
  return a.x * b.x + a.y * b.y;
};

export const vectorMagnitude = (v: Vector2D): number => {
  return Math.sqrt(v.x * v.x + v.y * v.y);
};

export const vectorNormalize = (v: Vector2D): Vector2D => {
  const mag = vectorMagnitude(v);
  if (mag === 0) return { x: 0, y: 0 };
  return { x: v.x / mag, y: v.y / mag };
};

export const now = (): number => {
  return performance.now();
};
