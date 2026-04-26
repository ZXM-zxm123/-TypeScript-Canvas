import { GameEngine } from './gameEngine';

document.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('gameCanvas') as HTMLCanvasElement;
  
  if (!canvas) {
    console.error('Canvas element not found!');
    return;
  }

  const game = new GameEngine(canvas);

  console.log('切水果游戏已初始化!');
  console.log('游戏说明:');
  console.log('- 用鼠标滑动切割水果');
  console.log('- 切割水果得分，基础 10 分');
  console.log('- 连击每 5 次额外 +5 分');
  console.log('- 避免切割炸弹，碰到炸弹扣 20 分或直接结束游戏');
  console.log('- 游戏限时 60 秒');
  console.log('- 可以切换鲜艳/暗黑主题');
});

export { GameEngine };
