import { Vector2D, GameObject, FruitType } from './types';
import { FRUIT_CONFIGS, BOMB_CONFIG, getRandomFruitType } from './config';
import { randomRange, vectorMultiply, vectorAdd } from './utils';

export class Fruit implements GameObject {
  id: number;
  position: Vector2D;
  velocity: Vector2D;
  radius: number;
  isActive: boolean;
  isSliced: boolean;
  type: 'fruit';
  fruitType: FruitType;
  rotation: number;
  rotationSpeed: number;
  color: string;
  gradientColors: string[];
  innerColor: string;

  private static nextId: number = 0;

  constructor(
    position: Vector2D,
    velocity: Vector2D,
    fruitType?: FruitType
  ) {
    this.id = Fruit.nextId++;
    this.position = { ...position };
    this.velocity = { ...velocity };
    this.type = 'fruit';
    this.isActive = true;
    this.isSliced = false;
    this.rotation = randomRange(0, Math.PI * 2);
    this.rotationSpeed = randomRange(-3, 3);

    this.fruitType = fruitType || getRandomFruitType();
    const config = FRUIT_CONFIGS[this.fruitType];
    this.radius = config.radius;
    this.color = config.color;
    this.gradientColors = [...config.gradientColors];
    this.innerColor = config.innerColor;
  }

  update(deltaTime: number): void {
    if (!this.isActive) return;

    this.velocity.y += 800 * deltaTime;

    this.position = vectorAdd(
      this.position,
      vectorMultiply(this.velocity, deltaTime)
    );

    this.rotation += this.rotationSpeed * deltaTime;
  }

  draw(ctx: CanvasRenderingContext2D): void {
    if (!this.isActive) return;

    ctx.save();
    ctx.translate(this.position.x, this.position.y);
    ctx.rotate(this.rotation);

    const gradient = ctx.createRadialGradient(
      -this.radius * 0.3,
      -this.radius * 0.3,
      0,
      0,
      0,
      this.radius
    );

    gradient.addColorStop(0, this.gradientColors[0]);
    gradient.addColorStop(1, this.gradientColors[1]);

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.beginPath();
    ctx.arc(
      -this.radius * 0.25,
      -this.radius * 0.25,
      this.radius * 0.4,
      0,
      Math.PI * 2
    );
    ctx.fill();

    ctx.strokeStyle = 'rgba(0, 0, 0, 0.2)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
  }

  drawSliced(ctx: CanvasRenderingContext2D): void {
    if (!this.isActive || !this.isSliced) return;

    ctx.save();
    ctx.translate(this.position.x, this.position.y);
    ctx.rotate(this.rotation);

    const gradient = ctx.createRadialGradient(
      -this.radius * 0.3,
      -this.radius * 0.3,
      0,
      0,
      0,
      this.radius
    );

    gradient.addColorStop(0, this.gradientColors[0]);
    gradient.addColorStop(1, this.gradientColors[1]);

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(0, 0, this.radius, Math.PI, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = this.innerColor;
    ctx.beginPath();
    ctx.arc(0, 0, this.radius * 0.7, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-this.radius, 0);
    ctx.lineTo(this.radius, 0);
    ctx.stroke();

    ctx.restore();
  }

  slice(): void {
    this.isSliced = true;
    this.isActive = false;
  }
}

export class Bomb implements GameObject {
  id: number;
  position: Vector2D;
  velocity: Vector2D;
  radius: number;
  isActive: boolean;
  isSliced: boolean;
  type: 'bomb';
  rotation: number;
  rotationSpeed: number;
  color: string;
  gradientColors: string[];
  fuseTime: number;

  private static nextId: number = 0;

  constructor(position: Vector2D, velocity: Vector2D) {
    this.id = Bomb.nextId++;
    this.position = { ...position };
    this.velocity = { ...velocity };
    this.type = 'bomb';
    this.isActive = true;
    this.isSliced = false;
    this.rotation = 0;
    this.rotationSpeed = randomRange(-2, 2);
    this.radius = BOMB_CONFIG.radius;
    this.color = BOMB_CONFIG.color;
    this.gradientColors = [...BOMB_CONFIG.gradientColors];
    this.fuseTime = 0;
  }

  update(deltaTime: number): void {
    if (!this.isActive) return;

    this.velocity.y += 800 * deltaTime;

    this.position = vectorAdd(
      this.position,
      vectorMultiply(this.velocity, deltaTime)
    );

    this.rotation += this.rotationSpeed * deltaTime;
    this.fuseTime += deltaTime;
  }

  draw(ctx: CanvasRenderingContext2D): void {
    if (!this.isActive) return;

    ctx.save();
    ctx.translate(this.position.x, this.position.y);
    ctx.rotate(this.rotation);

    const gradient = ctx.createRadialGradient(
      -this.radius * 0.3,
      -this.radius * 0.3,
      0,
      0,
      0,
      this.radius
    );

    gradient.addColorStop(0, this.gradientColors[0]);
    gradient.addColorStop(1, this.gradientColors[1]);

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = BOMB_CONFIG.fuseColor;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -this.radius);
    ctx.quadraticCurveTo(
      this.radius * 0.3,
      -this.radius - this.radius * 0.5,
      0,
      -this.radius - this.radius * 0.4
    );
    ctx.stroke();

    const sparkAlpha = (Math.sin(this.fuseTime * 20) + 1) / 2;
    ctx.fillStyle = `rgba(255, 200, 0, ${0.5 + sparkAlpha * 0.5})`;
    ctx.beginPath();
    ctx.arc(0, -this.radius - this.radius * 0.4, 5 + sparkAlpha * 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = `rgba(255, 100, 0, ${0.3 + sparkAlpha * 0.4})`;
    ctx.beginPath();
    ctx.arc(0, -this.radius - this.radius * 0.4, 10 + sparkAlpha * 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#e74c3c';
    ctx.font = 'bold 20px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('💣', 0, 2);

    ctx.restore();
  }

  slice(): void {
    this.isSliced = true;
    this.isActive = false;
  }
}

export class GameObjectManager {
  private fruits: Fruit[] = [];
  private bombs: Bomb[] = [];
  private canvasWidth: number;
  private canvasHeight: number;

  constructor(canvasWidth: number, canvasHeight: number) {
    this.canvasWidth = canvasWidth;
    this.canvasHeight = canvasHeight;
  }

  spawnFruit(): Fruit {
    const x = randomRange(this.canvasWidth * 0.2, this.canvasWidth * 0.8);
    const y = this.canvasHeight + 50;

    const angle = randomRange(Math.PI * 0.3, Math.PI * 0.7);
    const speed = randomRange(500, 800);

    const velocity: Vector2D = {
      x: Math.cos(angle) * speed * (x < this.canvasWidth / 2 ? 1 : -1),
      y: -speed
    };

    const fruit = new Fruit({ x, y }, velocity);
    this.fruits.push(fruit);
    return fruit;
  }

  spawnBomb(): Bomb {
    const x = randomRange(this.canvasWidth * 0.2, this.canvasWidth * 0.8);
    const y = this.canvasHeight + 50;

    const angle = randomRange(Math.PI * 0.3, Math.PI * 0.7);
    const speed = randomRange(400, 650);

    const velocity: Vector2D = {
      x: Math.cos(angle) * speed * (x < this.canvasWidth / 2 ? 1 : -1),
      y: -speed
    };

    const bomb = new Bomb({ x, y }, velocity);
    this.bombs.push(bomb);
    return bomb;
  }

  update(deltaTime: number): void {
    for (const fruit of this.fruits) {
      fruit.update(deltaTime);
    }

    for (const bomb of this.bombs) {
      bomb.update(deltaTime);
    }

    this.fruits = this.fruits.filter(fruit => {
      return fruit.isActive && fruit.position.y < this.canvasHeight + 100;
    });

    this.bombs = this.bombs.filter(bomb => {
      return bomb.isActive && bomb.position.y < this.canvasHeight + 100;
    });
  }

  draw(ctx: CanvasRenderingContext2D): void {
    for (const fruit of this.fruits) {
      fruit.draw(ctx);
    }

    for (const bomb of this.bombs) {
      bomb.draw(ctx);
    }
  }

  getActiveObjects(): GameObject[] {
    return [...this.fruits.filter(f => f.isActive), ...this.bombs.filter(b => b.isActive)];
  }

  getFruits(): Fruit[] {
    return this.fruits;
  }

  getBombs(): Bomb[] {
    return this.bombs;
  }

  clear(): void {
    this.fruits = [];
    this.bombs = [];
  }
}
