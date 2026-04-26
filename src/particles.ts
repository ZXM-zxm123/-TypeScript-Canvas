import { Vector2D, Particle } from './types';
import { randomRange, vectorMultiply, vectorAdd } from './utils';

export class ParticleClass implements Particle {
  id: number;
  position: Vector2D;
  velocity: Vector2D;
  radius: number;
  color: string;
  life: number;
  maxLife: number;
  isActive: boolean;

  private static nextId: number = 0;

  constructor(
    position: Vector2D,
    velocity: Vector2D,
    radius: number,
    color: string,
    maxLife: number
  ) {
    this.id = ParticleClass.nextId++;
    this.position = { ...position };
    this.velocity = { ...velocity };
    this.radius = radius;
    this.color = color;
    this.maxLife = maxLife;
    this.life = maxLife;
    this.isActive = true;
  }

  update(deltaTime: number): void {
    if (!this.isActive) return;

    this.life -= deltaTime * 1000;
    
    if (this.life <= 0) {
      this.isActive = false;
      return;
    }

    this.position = vectorAdd(
      this.position,
      vectorMultiply(this.velocity, deltaTime)
    );

    this.velocity.y += 400 * deltaTime;
  }

  draw(ctx: CanvasRenderingContext2D): void {
    if (!this.isActive) return;

    const alpha = Math.max(0, this.life / this.maxLife);
    const currentRadius = this.radius * alpha;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = this.color;
    ctx.shadowColor = this.color;
    ctx.shadowBlur = 10;

    ctx.beginPath();
    ctx.arc(this.position.x, this.position.y, currentRadius, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}

export class ParticleSystem {
  private particles: ParticleClass[] = [];
  private maxParticles: number = 500;

  constructor() {}

  emit(
    position: Vector2D,
    color: string,
    count: number = 15,
    speedMin: number = 100,
    speedMax: number = 400,
    lifeMin: number = 0.3,
    lifeMax: number = 0.8
  ): void {
    for (let i = 0; i < count; i++) {
      if (this.particles.length >= this.maxParticles) break;

      const angle = randomRange(0, Math.PI * 2);
      const speed = randomRange(speedMin, speedMax);
      const velocity: Vector2D = {
        x: Math.cos(angle) * speed,
        y: Math.sin(angle) * speed
      };

      const particle = new ParticleClass(
        position,
        velocity,
        randomRange(3, 8),
        color,
        randomRange(lifeMin, lifeMax)
      );

      this.particles.push(particle);
    }
  }

  emitSliceEffect(
    position: Vector2D,
    color: string,
    velocity: Vector2D
  ): void {
    this.emit(position, color, 20, 50, 300, 0.4, 0.7);
    
    for (let i = 0; i < 10; i++) {
      if (this.particles.length >= this.maxParticles) break;

      const angle = randomRange(0, Math.PI * 2);
      const speed = randomRange(200, 500);
      const particleVelocity: Vector2D = {
        x: velocity.x * 0.3 + Math.cos(angle) * speed,
        y: velocity.y * 0.3 + Math.sin(angle) * speed
      };

      const particle = new ParticleClass(
        position,
        particleVelocity,
        randomRange(2, 5),
        '#ffffff',
        randomRange(0.2, 0.5)
      );

      this.particles.push(particle);
    }
  }

  emitBombExplosion(position: Vector2D): void {
    const colors = ['#e74c3c', '#f39c12', '#e67e22', '#2c3e50'];
    
    for (const color of colors) {
      this.emit(position, color, 15, 200, 600, 0.5, 1.0);
    }

    for (let i = 0; i < 30; i++) {
      if (this.particles.length >= this.maxParticles) break;

      const angle = randomRange(0, Math.PI * 2);
      const speed = randomRange(300, 800);
      const velocity: Vector2D = {
        x: Math.cos(angle) * speed,
        y: Math.sin(angle) * speed
      };

      const particle = new ParticleClass(
        position,
        velocity,
        randomRange(1, 4),
        '#ffff00',
        randomRange(0.3, 0.6)
      );

      this.particles.push(particle);
    }
  }

  update(deltaTime: number): void {
    for (const particle of this.particles) {
      particle.update(deltaTime);
    }

    this.particles = this.particles.filter(p => p.isActive);
  }

  draw(ctx: CanvasRenderingContext2D): void {
    for (const particle of this.particles) {
      particle.draw(ctx);
    }
  }

  clear(): void {
    this.particles = [];
  }
}
