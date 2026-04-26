export interface Vector2D {
  x: number;
  y: number;
}

export interface GameObject {
  id: number;
  position: Vector2D;
  velocity: Vector2D;
  radius: number;
  isActive: boolean;
  isSliced: boolean;
  type: 'fruit' | 'bomb';
  fruitType?: FruitType;
  rotation: number;
  rotationSpeed: number;
  color: string;
  gradientColors: string[];
  
  update(deltaTime: number): void;
  draw(ctx: CanvasRenderingContext2D): void;
  slice(): void;
}

export type FruitType = 'apple' | 'banana' | 'watermelon' | 'orange' | 'lemon' | 'peach';

export interface FruitConfig {
  type: FruitType;
  radius: number;
  color: string;
  gradientColors: string[];
  innerColor: string;
}

export interface Particle {
  id: number;
  position: Vector2D;
  velocity: Vector2D;
  radius: number;
  color: string;
  life: number;
  maxLife: number;
  isActive: boolean;
  
  update(deltaTime: number): void;
  draw(ctx: CanvasRenderingContext2D): void;
}

export interface TrailPoint {
  position: Vector2D;
  timestamp: number;
}

export interface Trail {
  points: TrailPoint[];
  maxLength: number;
  maxAge: number;
  
  addPoint(point: Vector2D): void;
  update(): void;
  draw(ctx: CanvasRenderingContext2D): void;
  getSegments(): { start: Vector2D; end: Vector2D }[];
  clear(): void;
}

export type GameState = 'start' | 'playing' | 'gameOver';

export type Theme = 'bright' | 'dark';

export interface GameConfig {
  bombEndsGame: boolean;
  theme: Theme;
  gameDuration: number;
  baseScore: number;
  comboBonus: number;
  bombPenalty: number;
  gravity: number;
  spawnInterval: number;
  minFruitsPerSpawn: number;
  maxFruitsPerSpawn: number;
  bombSpawnChance: number;
}

export interface GameStats {
  score: number;
  highScore: number;
  combo: number;
  maxCombo: number;
  timeRemaining: number;
}

export interface ThemeColors {
  background: string[];
  trailColor: string;
  trailGlow: string;
  uiText: string;
  buttonPrimary: string[];
  buttonSecondary: string;
}
