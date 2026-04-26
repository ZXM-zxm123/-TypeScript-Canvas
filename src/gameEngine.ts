import { Vector2D, GameState, GameConfig } from './types';
import { DEFAULT_GAME_CONFIG } from './config';
import { GameObjectManager } from './gameObjects';
import { TrailSystem } from './trail';
import { ParticleSystem } from './particles';
import { ScoreSystem } from './scoreSystem';
import { CollisionDetector, CollisionResult } from './collision';
import { UIManager } from './ui';
import { randomRange, randomInt, now } from './utils';

export class GameEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width: number;
  private height: number;

  private gameState: GameState = 'start';
  private config: GameConfig = { ...DEFAULT_GAME_CONFIG };

  private objectManager: GameObjectManager;
  private trailSystem: TrailSystem;
  private particleSystem: ParticleSystem;
  private scoreSystem: ScoreSystem;
  private collisionDetector: CollisionDetector;
  private uiManager: UIManager;

  private lastTime: number = 0;
  private lastSpawnTime: number = 0;
  private animationFrameId: number | null = null;

  private isMouseDown: boolean = false;
  private lastMousePosition: Vector2D = { x: 0, y: 0 };

  private comboTimeout: number | null = null;
  private readonly COMBO_TIMEOUT_MS = 1500;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;

    this.resize();
    window.addEventListener('resize', () => this.resize());

    this.width = canvas.width;
    this.height = canvas.height;

    this.objectManager = new GameObjectManager(this.width, this.height);
    this.trailSystem = new TrailSystem();
    this.particleSystem = new ParticleSystem();
    this.scoreSystem = new ScoreSystem(this.config);
    this.collisionDetector = new CollisionDetector(this.width, this.height);
    this.uiManager = new UIManager();

    this.setupEventListeners();
    this.setupCallbacks();

    this.uiManager.showStartScreen();
  }

  private resize(): void {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
    this.width = this.canvas.width;
    this.height = this.canvas.height;
  }

  private setupEventListeners(): void {
    this.canvas.addEventListener('mousedown', (e) => this.onMouseDown(e));
    this.canvas.addEventListener('mousemove', (e) => this.onMouseMove(e));
    this.canvas.addEventListener('mouseup', () => this.onMouseUp());
    this.canvas.addEventListener('mouseleave', () => this.onMouseUp());

    this.canvas.addEventListener('touchstart', (e) => this.onTouchStart(e));
    this.canvas.addEventListener('touchmove', (e) => this.onTouchMove(e));
    this.canvas.addEventListener('touchend', () => this.onMouseUp());
  }

  private setupCallbacks(): void {
    this.uiManager.setStartCallback(() => this.startGame());
    this.uiManager.setRestartCallback(() => this.startGame());
  }

  private onMouseDown(e: MouseEvent): void {
    if (this.gameState !== 'playing') return;
    
    this.isMouseDown = true;
    const pos = this.getMousePosition(e);
    this.lastMousePosition = pos;
    this.trailSystem.addPoint(pos);
  }

  private onMouseMove(e: MouseEvent): void {
    if (this.gameState !== 'playing') return;
    
    const pos = this.getMousePosition(e);

    if (this.isMouseDown) {
      this.trailSystem.addPoint(pos);
      this.checkCollisions();
    }

    this.lastMousePosition = pos;
  }

  private onMouseUp(): void {
    if (this.gameState !== 'playing') return;
    
    this.isMouseDown = false;
    this.trailSystem.clear();
  }

  private onTouchStart(e: TouchEvent): void {
    e.preventDefault();
    if (this.gameState !== 'playing') return;

    const touch = e.touches[0];
    const pos = this.getTouchPosition(touch);
    
    this.isMouseDown = true;
    this.lastMousePosition = pos;
    this.trailSystem.addPoint(pos);
  }

  private onTouchMove(e: TouchEvent): void {
    e.preventDefault();
    if (this.gameState !== 'playing') return;

    const touch = e.touches[0];
    const pos = this.getTouchPosition(touch);

    if (this.isMouseDown) {
      this.trailSystem.addPoint(pos);
      this.checkCollisions();
    }

    this.lastMousePosition = pos;
  }

  private getMousePosition(e: MouseEvent): Vector2D {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  }

  private getTouchPosition(touch: Touch): Vector2D {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: touch.clientX - rect.left,
      y: touch.clientY - rect.top
    };
  }

  private checkCollisions(): void {
    const objects = this.objectManager.getActiveObjects();
    const collisions = this.collisionDetector.checkTrailCollision(this.trailSystem, objects);

    if (collisions.length === 0) return;

    for (const collision of collisions) {
      this.handleCollision(collision);
    }
  }

  private handleCollision(collision: CollisionResult): void {
    const { object, intersectionPoint } = collision;

    if (object.type === 'fruit') {
      this.handleFruitSlice(object, intersectionPoint);
    } else if (object.type === 'bomb') {
      this.handleBombHit(object, intersectionPoint);
    }
  }

  private handleFruitSlice(object: any, intersectionPoint: Vector2D): void {
    object.slice();

    this.particleSystem.emitSliceEffect(
      intersectionPoint,
      object.color,
      object.velocity
    );

    const scoreAdded = this.scoreSystem.addScore();

    this.resetComboTimer();

    if (this.scoreSystem.shouldShowComboBonus()) {
      const bonus = this.scoreSystem.getComboBonusAmount();
      const combo = this.scoreSystem.getCombo();
      this.uiManager.showComboBonus(bonus, combo);
    }
  }

  private handleBombHit(object: any, intersectionPoint: Vector2D): void {
    object.slice();

    this.particleSystem.emitBombExplosion(intersectionPoint);

    if (this.config.bombEndsGame) {
      this.endGame();
    } else {
      this.scoreSystem.hitBomb();
    }
  }

  private resetComboTimer(): void {
    if (this.comboTimeout) {
      clearTimeout(this.comboTimeout);
    }

    this.comboTimeout = window.setTimeout(() => {
      this.scoreSystem.resetCombo();
    }, this.COMBO_TIMEOUT_MS);
  }

  private spawnObjects(): void {
    const currentTime = now();

    if (currentTime - this.lastSpawnTime >= this.config.spawnInterval) {
      this.lastSpawnTime = currentTime;

      const fruitCount = randomInt(
        this.config.minFruitsPerSpawn,
        this.config.maxFruitsPerSpawn
      );

      for (let i = 0; i < fruitCount; i++) {
        setTimeout(() => {
          if (this.gameState === 'playing') {
            this.objectManager.spawnFruit();
          }
        }, i * randomRange(100, 300));
      }

      if (Math.random() < this.config.bombSpawnChance) {
        setTimeout(() => {
          if (this.gameState === 'playing') {
            this.objectManager.spawnBomb();
          }
        }, randomRange(200, 500));
      }
    }
  }

  private gameLoop(timestamp: number): void {
    if (this.gameState !== 'playing') return;

    const deltaTime = (timestamp - this.lastTime) / 1000;
    this.lastTime = timestamp;

    const timeUp = this.scoreSystem.updateTime(deltaTime);
    if (timeUp) {
      this.endGame();
      return;
    }

    this.spawnObjects();

    this.objectManager.update(deltaTime);
    this.trailSystem.update();
    this.particleSystem.update(deltaTime);

    this.uiManager.updateStats(this.scoreSystem.getStats());

    this.render();

    this.animationFrameId = requestAnimationFrame((t) => this.gameLoop(t));
  }

  private render(): void {
    this.uiManager.drawBackground(this.ctx, this.width, this.height);

    this.objectManager.draw(this.ctx);
    this.particleSystem.draw(this.ctx);
    this.trailSystem.draw(this.ctx);
  }

  startGame(): void {
    this.config.bombEndsGame = this.uiManager.getBombEndGame();
    this.config.theme = this.uiManager.getTheme();

    this.scoreSystem.updateConfig(this.config);
    this.scoreSystem.reset();

    this.objectManager.clear();
    this.particleSystem.clear();
    this.trailSystem.clear();

    this.lastTime = now();
    this.lastSpawnTime = 0;

    this.gameState = 'playing';
    this.uiManager.hideAllScreens();

    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
    }

    this.animationFrameId = requestAnimationFrame((t) => this.gameLoop(t));
  }

  private endGame(): void {
    this.gameState = 'gameOver';

    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }

    if (this.comboTimeout) {
      clearTimeout(this.comboTimeout);
      this.comboTimeout = null;
    }

    const stats = this.scoreSystem.getStats();
    this.uiManager.showGameOverScreen(
      stats.score,
      stats.highScore,
      stats.maxCombo
    );
  }

  getState(): GameState {
    return this.gameState;
  }

  getStats() {
    return this.scoreSystem.getStats();
  }
}
