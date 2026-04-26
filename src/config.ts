import { GameConfig, FruitConfig, FruitType, ThemeColors, Theme } from './types';

export const DEFAULT_GAME_CONFIG: GameConfig = {
  bombEndsGame: true,
  theme: 'bright',
  gameDuration: 60,
  baseScore: 10,
  comboBonus: 5,
  bombPenalty: 20,
  gravity: 800,
  spawnInterval: 1500,
  minFruitsPerSpawn: 1,
  maxFruitsPerSpawn: 3,
  bombSpawnChance: 0.15
};

export const FRUIT_CONFIGS: Record<FruitType, FruitConfig> = {
  apple: {
    type: 'apple',
    radius: 35,
    color: '#e74c3c',
    gradientColors: ['#e74c3c', '#c0392b'],
    innerColor: '#f1c40f'
  },
  banana: {
    type: 'banana',
    radius: 30,
    color: '#f1c40f',
    gradientColors: ['#f1c40f', '#f39c12'],
    innerColor: '#fff8dc'
  },
  watermelon: {
    type: 'watermelon',
    radius: 50,
    color: '#27ae60',
    gradientColors: ['#27ae60', '#1e8449'],
    innerColor: '#e74c3c'
  },
  orange: {
    type: 'orange',
    radius: 32,
    color: '#e67e22',
    gradientColors: ['#e67e22', '#d35400'],
    innerColor: '#f39c12'
  },
  lemon: {
    type: 'lemon',
    radius: 28,
    color: '#f4d03f',
    gradientColors: ['#f4d03f', '#d4ac0d'],
    innerColor: '#fef9e7'
  },
  peach: {
    type: 'peach',
    radius: 33,
    color: '#fd79a8',
    gradientColors: ['#fd79a8', '#e84393'],
    innerColor: '#ffeaa7'
  }
};

export const BOMB_CONFIG = {
  radius: 35,
  color: '#2c3e50',
  gradientColors: ['#34495e', '#2c3e50'],
  fuseColor: '#e67e22'
};

export const THEMES: Record<Theme, ThemeColors> = {
  bright: {
    background: ['#667eea', '#764ba2'],
    trailColor: 'rgba(255, 255, 255, 0.9)',
    trailGlow: 'rgba(255, 255, 255, 0.5)',
    uiText: '#ffffff',
    buttonPrimary: ['#f093fb', '#f5576c'],
    buttonSecondary: '#333333'
  },
  dark: {
    background: ['#0f0c29', '#302b63', '#24243e'],
    trailColor: 'rgba(0, 255, 255, 0.9)',
    trailGlow: 'rgba(0, 255, 255, 0.5)',
    uiText: '#ffffff',
    buttonPrimary: ['#4facfe', '#00f2fe'],
    buttonSecondary: '#333333'
  }
};

export const FRUIT_TYPES: FruitType[] = ['apple', 'banana', 'watermelon', 'orange', 'lemon', 'peach'];

export const getRandomFruitType = (): FruitType => {
  return FRUIT_TYPES[Math.floor(Math.random() * FRUIT_TYPES.length)];
};
