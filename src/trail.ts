import { Vector2D, Trail, TrailPoint } from './types';
import { now } from './utils';

export class TrailSystem implements Trail {
  points: TrailPoint[] = [];
  maxLength: number = 30;
  maxAge: number = 200;

  constructor() {}

  addPoint(position: Vector2D): void {
    const point: TrailPoint = {
      position: { ...position },
      timestamp: now()
    };
    
    this.points.push(point);
    
    if (this.points.length > this.maxLength) {
      this.points.shift();
    }
  }

  update(): void {
    const currentTime = now();
    this.points = this.points.filter(point => {
      return currentTime - point.timestamp < this.maxAge;
    });
  }

  draw(ctx: CanvasRenderingContext2D): void {
    if (this.points.length < 2) return;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const currentTime = now();

    for (let i = 1; i < this.points.length; i++) {
      const prevPoint = this.points[i - 1];
      const currentPoint = this.points[i];

      const age = currentTime - currentPoint.timestamp;
      const alpha = Math.max(0, 1 - age / this.maxAge);
      const width = 4 + alpha * 8;

      const gradient = ctx.createLinearGradient(
        prevPoint.position.x,
        prevPoint.position.y,
        currentPoint.position.x,
        currentPoint.position.y
      );

      const prevAge = currentTime - prevPoint.timestamp;
      const prevAlpha = Math.max(0, 1 - prevAge / this.maxAge);

      gradient.addColorStop(0, `rgba(255, 255, 255, ${prevAlpha * 0.9})`);
      gradient.addColorStop(1, `rgba(255, 255, 255, ${alpha * 0.9})`);

      ctx.strokeStyle = gradient;
      ctx.lineWidth = width;

      ctx.beginPath();
      ctx.moveTo(prevPoint.position.x, prevPoint.position.y);
      ctx.lineTo(currentPoint.position.x, currentPoint.position.y);
      ctx.stroke();

      ctx.shadowColor = 'rgba(255, 255, 255, 0.8)';
      ctx.shadowBlur = 10;
      ctx.stroke();
      ctx.shadowBlur = 0;
    }

    ctx.restore();
  }

  getSegments(): { start: Vector2D; end: Vector2D }[] {
    const segments: { start: Vector2D; end: Vector2D }[] = [];

    for (let i = 1; i < this.points.length; i++) {
      segments.push({
        start: this.points[i - 1].position,
        end: this.points[i].position
      });
    }

    return segments;
  }

  clear(): void {
    this.points = [];
  }
}
