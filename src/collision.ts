import { Vector2D, GameObject, Trail } from './types';
import { lineCircleIntersection } from './utils';

export interface CollisionResult {
  object: GameObject;
  intersectionPoint: Vector2D;
}

export class CollisionDetector {
  private canvasWidth: number;
  private canvasHeight: number;

  constructor(canvasWidth: number, canvasHeight: number) {
    this.canvasWidth = canvasWidth;
    this.canvasHeight = canvasHeight;
  }

  checkTrailCollision(trail: Trail, objects: GameObject[]): CollisionResult[] {
    const results: CollisionResult[] = [];
    const segments = trail.getSegments();

    if (segments.length < 1) return results;

    const hitObjects = new Set<number>();

    for (const segment of segments) {
      for (const obj of objects) {
        if (!obj.isActive || obj.isSliced || hitObjects.has(obj.id)) continue;

        const collisionRadius = obj.radius * 0.8;

        if (lineCircleIntersection(
          segment.start,
          segment.end,
          obj.position,
          collisionRadius
        )) {
          const intersectionPoint = this.findIntersectionPoint(
            segment.start,
            segment.end,
            obj.position,
            collisionRadius
          );

          results.push({
            object: obj,
            intersectionPoint
          });

          hitObjects.add(obj.id);
        }
      }
    }

    return results;
  }

  private findIntersectionPoint(
    lineStart: Vector2D,
    lineEnd: Vector2D,
    circleCenter: Vector2D,
    circleRadius: number
  ): Vector2D {
    const dx = lineEnd.x - lineStart.x;
    const dy = lineEnd.y - lineStart.y;
    const fx = lineStart.x - circleCenter.x;
    const fy = lineStart.y - circleCenter.y;

    const a = dx * dx + dy * dy;
    const b = 2 * (fx * dx + fy * dy);
    const c = fx * fx + fy * fy - circleRadius * circleRadius;

    const discriminant = Math.sqrt(b * b - 4 * a * c);
    const t1 = (-b - discriminant) / (2 * a);

    const t = Math.max(0, Math.min(1, t1));

    return {
      x: lineStart.x + dx * t,
      y: lineStart.y + dy * t
    };
  }

  isObjectOffScreen(obj: GameObject): boolean {
    const margin = 100;
    return (
      obj.position.x < -margin ||
      obj.position.x > this.canvasWidth + margin ||
      obj.position.y > this.canvasHeight + margin
    );
  }

  checkMouseOverObject(
    mousePosition: Vector2D,
    objects: GameObject[]
  ): GameObject | null {
    for (const obj of objects) {
      if (!obj.isActive) continue;

      const dx = mousePosition.x - obj.position.x;
      const dy = mousePosition.y - obj.position.y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance < obj.radius) {
        return obj;
      }
    }

    return null;
  }
}
