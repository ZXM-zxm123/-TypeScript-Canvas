import { GameStats, GameConfig } from './types';

export class ScoreSystem {
  private stats: GameStats;
  private config: GameConfig;
  private readonly HIGH_SCORE_KEY = 'fruit_ninja_high_score';

  constructor(config: GameConfig) {
    this.config = config;
    this.stats = {
      score: 0,
      highScore: this.loadHighScore(),
      combo: 0,
      maxCombo: 0,
      timeRemaining: config.gameDuration
    };
  }

  private loadHighScore(): number {
    try {
      const saved = localStorage.getItem(this.HIGH_SCORE_KEY);
      return saved ? parseInt(saved, 10) : 0;
    } catch {
      return 0;
    }
  }

  private saveHighScore(): void {
    try {
      localStorage.setItem(this.HIGH_SCORE_KEY, this.stats.highScore.toString());
    } catch {
      console.warn('Could not save high score to localStorage');
    }
  }

  addScore(): number {
    const comboMultiplier = Math.floor(this.stats.combo / 5);
    const bonusScore = comboMultiplier * this.config.comboBonus;
    const totalScore = this.config.baseScore + bonusScore;

    this.stats.score += totalScore;
    this.stats.combo++;

    if (this.stats.combo > this.stats.maxCombo) {
      this.stats.maxCombo = this.stats.combo;
    }

    if (this.stats.score > this.stats.highScore) {
      this.stats.highScore = this.stats.score;
      this.saveHighScore();
    }

    return totalScore;
  }

  resetCombo(): void {
    this.stats.combo = 0;
  }

  hitBomb(): void {
    if (this.config.bombEndsGame) {
      return;
    }
    this.stats.score = Math.max(0, this.stats.score - this.config.bombPenalty);
    this.resetCombo();
  }

  updateTime(deltaTime: number): boolean {
    this.stats.timeRemaining -= deltaTime;
    
    if (this.stats.timeRemaining <= 0) {
      this.stats.timeRemaining = 0;
      return true;
    }
    
    return false;
  }

  getStats(): GameStats {
    return { ...this.stats };
  }

  getScore(): number {
    return this.stats.score;
  }

  getCombo(): number {
    return this.stats.combo;
  }

  getHighScore(): number {
    return this.stats.highScore;
  }

  getTimeRemaining(): number {
    return this.stats.timeRemaining;
  }

  reset(): void {
    this.stats = {
      score: 0,
      highScore: this.loadHighScore(),
      combo: 0,
      maxCombo: 0,
      timeRemaining: this.config.gameDuration
    };
  }

  updateConfig(config: GameConfig): void {
    this.config = config;
  }

  shouldShowComboBonus(): boolean {
    return this.stats.combo > 0 && this.stats.combo % 5 === 0;
  }

  getComboBonusAmount(): number {
    const comboMultiplier = Math.floor(this.stats.combo / 5);
    return comboMultiplier * this.config.comboBonus;
  }
}
