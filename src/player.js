import { CONFIG } from './config.js';
import { applyGravity } from './physics.js';

export class Player {
  constructor(x = 120, y = CONFIG.VIRTUAL_HEIGHT / 2) {
    this.x = x;
    this.y = y;
    this.width = CONFIG.PLAYER_WIDTH;
    this.height = CONFIG.PLAYER_HEIGHT;

    this.vx = CONFIG.RUN_SPEED;
    this.vy = 0;

    // 1 = normal (down), -1 = inverted (up)
    this.gravityDirection = 1;
    this.isGrounded = false;
  }

  flipGravity() {
    this.gravityDirection *= -1;
    this.isGrounded = false;
  }

  update(dt) {
    applyGravity(this, dt);
    this.y += this.vy * dt;
    // TODO: Resolve platform collisions and horizontal scrolling
  }

  render(ctx) {
    ctx.save();
    ctx.shadowColor = CONFIG.COLORS.PLAYER_GLOW;
    ctx.shadowBlur = 18;
    ctx.fillStyle = CONFIG.COLORS.PLAYER;
    ctx.fillRect(this.x, this.y, this.width, this.height);

    // Inner core highlight
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#e0faff';
    ctx.fillRect(this.x + 6, this.y + 6, this.width - 12, this.height - 12);
    ctx.restore();
  }

  reset(x, y) {
    this.x = x;
    this.y = y;
    this.vy = 0;
    this.gravityDirection = 1;
    this.isGrounded = false;
  }
}
