import { CONFIG } from './config.js';

export const LEVELS = [
  {
    id: 1,
    name: 'Orbital Deck',
    spawn: { x: 120, y: 380 },
    platforms: [
      { x: 0, y: 460, width: 960, height: 80, neon: 'blue' },
      { x: 0, y: 0, width: 960, height: 60, neon: 'purple' },
      { x: 340, y: 320, width: 220, height: 22, neon: 'purple' },
      { x: 640, y: 200, width: 200, height: 22, neon: 'blue' },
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
    ctx.save();

    for (const platform of level.platforms) {
      const neonColor =
        platform.neon === 'purple'
          ? CONFIG.COLORS.PLATFORM_PURPLE
          : CONFIG.COLORS.PLATFORM_BLUE;

      ctx.fillStyle = CONFIG.COLORS.PLATFORM_FILL;
      ctx.shadowColor = neonColor;
      ctx.shadowBlur = 16;
      ctx.fillRect(platform.x, platform.y, platform.width, platform.height);

      ctx.strokeStyle = neonColor;
      ctx.lineWidth = 2;
      ctx.strokeRect(platform.x + 1, platform.y + 1, platform.width - 2, platform.height - 2);
    }

    ctx.fillStyle = CONFIG.COLORS.HAZARD;
    ctx.shadowColor = CONFIG.COLORS.HAZARD;
    ctx.shadowBlur = 12;
    for (const hazard of level.hazards) {
      ctx.fillRect(hazard.x, hazard.y, hazard.width, hazard.height);
    }

    ctx.restore();
  }
}
