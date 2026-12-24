import { CONFIG } from './config.js';

export class BackgroundParticles {
  constructor(count = 75) {
    this.particles = [];
    for (let i = 0; i < count; i++) {
      this.particles.push(this._createParticle(true));
    }
  }

  _createParticle(randomX = false) {
    const isNeon = Math.random() < 0.25;
    const colors = ['#ffffff', '#94a3b8', CONFIG.COLORS.PLATFORM_BLUE, CONFIG.COLORS.PLATFORM_PURPLE];
    return {
      x: randomX ? Math.random() * CONFIG.VIRTUAL_WIDTH : CONFIG.VIRTUAL_WIDTH + 10,
      y: Math.random() * CONFIG.VIRTUAL_HEIGHT,
      radius: isNeon ? 1.5 + Math.random() * 2 : 0.8 + Math.random() * 1.4,
      speed: isNeon ? 45 + Math.random() * 75 : 15 + Math.random() * 35,
      alpha: isNeon ? 0.55 + Math.random() * 0.45 : 0.25 + Math.random() * 0.5,
      color: isNeon ? colors[2 + Math.floor(Math.random() * 2)] : colors[Math.floor(Math.random() * 2)],
      glow: isNeon,
    };
  }

  update(dt) {
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      p.x -= p.speed * dt;
      if (p.x < -10) {
        this.particles[i] = this._createParticle(false);
      }
    }
  }

  render(ctx) {
    ctx.save();
    for (const p of this.particles) {
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      if (p.glow) {
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 10;
      } else {
        ctx.shadowBlur = 0;
      }
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
