import { GameStats, Theme, ThemeColors } from './types';
import { THEMES } from './config';

export class UIManager {
  private theme: Theme;
  private themeColors: ThemeColors;

  private scorePanel: HTMLElement | null;
  private timerPanel: HTMLElement | null;
  private comboPanel: HTMLElement | null;
  private highScorePanel: HTMLElement | null;

  private startScreen: HTMLElement | null;
  private gameOverScreen: HTMLElement | null;
  private finalScore: HTMLElement | null;

  private startBtn: HTMLElement | null;
  private restartBtn: HTMLElement | null;

  private bombEndGameCheckbox: HTMLInputElement | null;
  private bombEndGameCheckbox2: HTMLInputElement | null;

  private comboPopupTimer: number | null = null;
  private comboPopupElement: HTMLElement | null = null;

  constructor() {
    this.theme = 'bright';
    this.themeColors = THEMES[this.theme];

    this.scorePanel = document.getElementById('scorePanel');
    this.timerPanel = document.getElementById('timerPanel');
    this.comboPanel = document.getElementById('comboPanel');
    this.highScorePanel = document.getElementById('highScorePanel');

    this.startScreen = document.getElementById('startScreen');
    this.gameOverScreen = document.getElementById('gameOverScreen');
    this.finalScore = document.getElementById('finalScore');

    this.startBtn = document.getElementById('startBtn');
    this.restartBtn = document.getElementById('restartBtn');

    this.bombEndGameCheckbox = document.getElementById('bombEndGame') as HTMLInputElement;
    this.bombEndGameCheckbox2 = document.getElementById('bombEndGame2') as HTMLInputElement;

    this.setupThemeButtons();
  }

  private setupThemeButtons(): void {
    const themeButtons = document.querySelectorAll('.theme-btn');
    
    themeButtons.forEach(button => {
      button.addEventListener('click', () => {
        const theme = button.getAttribute('data-theme') as Theme;
        this.setTheme(theme);
      });
    });
  }

  setTheme(theme: Theme): void {
    this.theme = theme;
    this.themeColors = THEMES[theme];

    const startScreen = document.getElementById('startScreen');
    const gameOverScreen = document.getElementById('gameOverScreen');

    if (startScreen) {
      startScreen.classList.remove('bright-theme', 'dark-theme');
      startScreen.classList.add(`${theme}-theme`);
    }

    if (gameOverScreen) {
      gameOverScreen.classList.remove('bright-theme', 'dark-theme');
      gameOverScreen.classList.add(`${theme}-theme`);
    }

    document.querySelectorAll('.theme-btn').forEach(btn => {
      btn.classList.remove('active');
      if (btn.getAttribute('data-theme') === theme) {
        btn.classList.add('active');
      }
    });
  }

  getTheme(): Theme {
    return this.theme;
  }

  updateStats(stats: GameStats): void {
    if (this.scorePanel) {
      this.scorePanel.textContent = `分数: ${stats.score}`;
    }

    if (this.timerPanel) {
      const timeDisplay = Math.ceil(stats.timeRemaining);
      this.timerPanel.textContent = `时间: ${timeDisplay}s`;
      
      if (timeDisplay <= 10) {
        this.timerPanel.style.color = '#e74c3c';
      } else {
        this.timerPanel.style.color = this.themeColors.uiText;
      }
    }

    if (this.comboPanel) {
      this.comboPanel.textContent = `连击: ${stats.combo}`;
      
      if (stats.combo >= 5) {
        this.comboPanel.style.color = '#f39c12';
        this.comboPanel.style.fontSize = '24px';
      } else {
        this.comboPanel.style.color = this.themeColors.uiText;
        this.comboPanel.style.fontSize = '20px';
      }
    }

    if (this.highScorePanel) {
      this.highScorePanel.textContent = `最高分: ${stats.highScore}`;
    }
  }

  showComboBonus(bonus: number, combo: number): void {
    if (this.comboPopupTimer) {
      clearTimeout(this.comboPopupTimer);
      if (this.comboPopupElement) {
        this.comboPopupElement.remove();
      }
    }

    const popup = document.createElement('div');
    popup.style.cssText = `
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      font-size: 48px;
      font-weight: bold;
      color: #f39c12;
      text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.5);
      animation: comboPopup 1s ease-out forwards;
      pointer-events: none;
      z-index: 1000;
    `;
    popup.textContent = `连击 x${combo}! +${bonus}`;

    const style = document.createElement('style');
    style.textContent = `
      @keyframes comboPopup {
        0% {
          opacity: 1;
          transform: translate(-50%, -50%) scale(0.5);
        }
        20% {
          transform: translate(-50%, -50%) scale(1.2);
        }
        100% {
          opacity: 0;
          transform: translate(-50%, -70%) scale(1);
        }
      }
    `;

    document.head.appendChild(style);
    document.getElementById('uiOverlay')?.appendChild(popup);

    this.comboPopupElement = popup;
    this.comboPopupTimer = window.setTimeout(() => {
      popup.remove();
      style.remove();
      this.comboPopupTimer = null;
      this.comboPopupElement = null;
    }, 1000);
  }

  showStartScreen(): void {
    if (this.startScreen) {
      this.startScreen.style.display = 'flex';
    }
    if (this.gameOverScreen) {
      this.gameOverScreen.style.display = 'none';
    }
  }

  showGameOverScreen(finalScore: number, highScore: number, maxCombo: number): void {
    if (this.startScreen) {
      this.startScreen.style.display = 'none';
    }
    if (this.gameOverScreen) {
      this.gameOverScreen.style.display = 'flex';
    }
    if (this.finalScore) {
      this.finalScore.innerHTML = `
        最终分数: ${finalScore}<br>
        最高连击: ${maxCombo}<br>
        最高分: ${highScore}
      `;
    }
  }

  hideAllScreens(): void {
    if (this.startScreen) {
      this.startScreen.style.display = 'none';
    }
    if (this.gameOverScreen) {
      this.gameOverScreen.style.display = 'none';
    }
  }

  getBombEndGame(): boolean {
    if (this.bombEndGameCheckbox) {
      return this.bombEndGameCheckbox.checked;
    }
    if (this.bombEndGameCheckbox2) {
      return this.bombEndGameCheckbox2.checked;
    }
    return true;
  }

  setStartCallback(callback: () => void): void {
    if (this.startBtn) {
      this.startBtn.addEventListener('click', callback);
    }
  }

  setRestartCallback(callback: () => void): void {
    if (this.restartBtn) {
      this.restartBtn.addEventListener('click', callback);
    }
  }

  drawBackground(ctx: CanvasRenderingContext2D, width: number, height: number): void {
    const gradient = ctx.createLinearGradient(0, 0, width, height);
    
    this.themeColors.background.forEach((color, index) => {
      const stop = index / (this.themeColors.background.length - 1);
      gradient.addColorStop(stop, color);
    });

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
  }
}
