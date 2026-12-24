import { CONFIG } from './config.js';

export const LEVELS = [
  {
    id: 1,
    name: 'Orbital Deck',
    spawn: { x: 120, y: 380 },
    platforms: [
      { x: 0, y: 460, width: 960, height: 80 },
      { x: 0, y: 0, width: 960, height: 60 },
    ],
    hazards: [],
  },
];

export class LevelManager {
  constructor() {
    this.currentIndex = 0;
  }

  getCurrentLevel() {
    return LEVELS[this.currentIndex];
  }

  loadLevel(index) {
    if (index >= 0 && index < LEVELS.length) {
      this.currentIndex = index;
    }
    return this.getCurrentLevel();
  }

  render(ctx) {
    const level = this.getCurrentLevel();
    ctx.fillStyle = CONFIG.COLORS.PLATFORM;
    for (const platform of level.platforms) {
      ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
    }

    ctx.fillStyle = CONFIG.COLORS.HAZARD;
    for (const hazard of level.hazards) {
      ctx.fillRect(hazard.x, hazard.y, hazard.width, hazard.height);
    }
  }
}
