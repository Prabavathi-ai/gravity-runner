import { CONFIG } from './config.js';

export const LEVELS = [
  {
    id: 1,
    name: 'Orbital Deck',
    spawn: { x: 120, y: 380 },
    platforms: [
      { x: 0, y: 480, width: 960, height: 60, neon: 'blue' },   // Floor
      { x: 0, y: 0, width: 960, height: 60, neon: 'purple' },   // Ceiling
      { x: 0, y: 60, width: 48, height: 420, neon: 'purple' },  // Left wall
      { x: 912, y: 60, width: 48, height: 420, neon: 'blue' },  // Right wall

      // Horizontal moving platform (smooth sine wave)
      {
        x: 240,
        y: 350,
        width: 170,
        height: 22,
        neon: 'purple',
        moving: { axis: 'x', range: 110, speed: 1.6, pattern: 'sine', phase: 0 },
      },
      // Vertical moving platform (linear ping-pong)
      {
        x: 680,
        y: 250,
        width: 140,
        height: 22,
        neon: 'blue',
        moving: { axis: 'y', range: 105, speed: 1.35, pattern: 'linear', phase: 0.4 },
      },
      // Faster horizontal moving platform (sine wave)
      {
        x: 370,
        y: 165,
        width: 150,
        height: 20,
        neon: 'blue',
        moving: { axis: 'x', range: 120, speed: 2.3, pattern: 'sine', phase: Math.PI / 2 },
      },
    ],
    hazards: [],
    gravityZones: [
      { id: 'z-blue', x: 110, y: 120, width: 145, height: 145, type: 'attract' },
      { id: 'z-red', x: 420, y: 215, width: 120, height: 110, type: 'reverse' },
      { id: 'z-purple', x: 740, y: 85, width: 130, height: 110, type: 'rotate' },
    ],
  },
];

const ZONE_STYLES = {
  attract: { color: '#00f3ff', label: 'ATTRACT ZONE', symbol: '◎' },
  reverse: { color: '#ff2a6d', label: 'GRAVITY REVERSED', symbol: '⇅' },
  rotate: { color: '#b829ff', label: 'GRAVITY ROTATED', symbol: '↻' },
};

function pingPong(t) {
  const m = t % 2;
  return m <= 1 ? m * 2 - 1 : 3 - m * 2;
}

export class LevelManager {
  constructor() {
    this.currentIndex = 0;
    this.time = 0;
    this._initPlatforms();
  }

  _initPlatforms() {
    const level = this.getCurrentLevel();
    for (const p of level.platforms) {
      p.baseX = p.x;
      p.baseY = p.y;
      p.dx = 0;
      p.dy = 0;
    }
  }

  getCurrentLevel() {
    return LEVELS[this.currentIndex];
  }

  loadLevel(index) {
    if (index >= 0 && index < LEVELS.length) {
      this.currentIndex = index;
      this.time = 0;
      this._initPlatforms();
    }
    return this.getCurrentLevel();
  }

  update(dt) {
    this.time += dt;
    const level = this.getCurrentLevel();

    for (const p of level.platforms) {
      if (!p.moving) {
        p.dx = 0;
        p.dy = 0;
        continue;
      }

      const prevX = p.x;
      const prevY = p.y;
      const { axis, range, speed, pattern, phase = 0 } = p.moving;
      const wave =
        pattern === 'linear'
          ? pingPong(this.time * speed * 0.5 + phase)
          : Math.sin(this.time * speed + phase);

      if (axis === 'x') {
        p.x = p.baseX + wave * range;
      } else {
        p.y = p.baseY + wave * range;
      }

      p.dx = p.x - prevX;
      p.dy = p.y - prevY;
    }
  }

  render(ctx) {
    const level = this.getCurrentLevel();
    const pulse = 0.75 + 0.25 * Math.sin(this.time * 4);
    ctx.save();

    for (const p of level.platforms) {
      const neonColor =
        p.neon === 'purple'
          ? CONFIG.COLORS.PLATFORM_PURPLE
          : CONFIG.COLORS.PLATFORM_BLUE;

      // Subtle guide rail for moving platforms
      if (p.moving) {
        ctx.save();
        ctx.strokeStyle = neonColor;
        ctx.globalAlpha = 0.18;
        ctx.setLineDash([6, 6]);
        ctx.lineWidth = 2;
        ctx.beginPath();
        if (p.moving.axis === 'x') {
          const midY = p.baseY + p.height / 2;
          ctx.moveTo(p.baseX - p.moving.range + p.width / 2, midY);
          ctx.lineTo(p.baseX + p.moving.range + p.width / 2, midY);
        } else {
          const midX = p.baseX + p.width / 2;
          ctx.moveTo(midX, p.baseY - p.moving.range + p.height / 2);
          ctx.lineTo(midX, p.baseY + p.moving.range + p.height / 2);
        }
        ctx.stroke();
        ctx.restore();
      }

      // Main platform body
      ctx.fillStyle = CONFIG.COLORS.PLATFORM_FILL;
      ctx.shadowColor = neonColor;
      ctx.shadowBlur = p.moving ? 18 * pulse + 6 : 14;
      ctx.fillRect(p.x, p.y, p.width, p.height);

      // Glowing outer neon edge
      ctx.strokeStyle = neonColor;
      ctx.lineWidth = 2;
      ctx.strokeRect(p.x + 1, p.y + 1, p.width - 2, p.height - 2);

      // Bright inner edge highlight for depth
      ctx.shadowBlur = 0;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
      ctx.fillRect(p.x + 4, p.y + 3, Math.max(0, p.width - 8), 2);
    }

    ctx.fillStyle = CONFIG.COLORS.HAZARD;
    ctx.shadowColor = CONFIG.COLORS.HAZARD;
    ctx.shadowBlur = 12;
    for (const hazard of level.hazards) {
      ctx.fillRect(hazard.x, hazard.y, hazard.width, hazard.height);
    }

    // Special gravity zones
    for (const zone of level.gravityZones || []) {
      const style = ZONE_STYLES[zone.type] || ZONE_STYLES.attract;
      const isActive = Boolean(zone.active);
      const cx = zone.x + zone.width / 2;
      const cy = zone.y + zone.height / 2;

      ctx.save();
      // Translucent field fill
      ctx.fillStyle = style.color;
      ctx.globalAlpha = isActive ? 0.22 : 0.1 + 0.04 * Math.sin(this.time * 3);
      ctx.fillRect(zone.x, zone.y, zone.width, zone.height);

      // Glowing animated dashed border
      ctx.globalAlpha = isActive ? 0.95 : 0.55;
      ctx.strokeStyle = style.color;
      ctx.shadowColor = style.color;
      ctx.shadowBlur = isActive ? 22 : 10;
      ctx.lineWidth = isActive ? 3 : 2;
      ctx.setLineDash([8, 6]);
      ctx.lineDashOffset = -this.time * 28;
      ctx.strokeRect(zone.x, zone.y, zone.width, zone.height);
      ctx.setLineDash([]);

      // Center indicator symbol & subtle ripple ring
      const ringR = 16 + ((this.time * 28) % 24);
      ctx.globalAlpha = isActive ? 0.65 : 0.25;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
      ctx.stroke();

      ctx.globalAlpha = isActive ? 0.95 : 0.6;
      ctx.fillStyle = style.color;
      ctx.font = 'bold 26px Orbitron, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(style.symbol, cx, cy);
      ctx.restore();
    }

    ctx.restore();
  }
}
