import { CONFIG } from './config.js';
import {
  applyAxisDamping,
  applyGravity,
  resolveHorizontalCollisions,
  resolveVerticalCollisions,
} from './physics.js';

const GRAVITY_VECTORS = {
  down: { x: 0, y: 1, angle: 0, color: CONFIG.COLORS.PLATFORM_BLUE },
  up: { x: 0, y: -1, angle: Math.PI, color: CONFIG.COLORS.PLATFORM_PURPLE },
  left: { x: -1, y: 0, angle: Math.PI / 2, color: CONFIG.COLORS.PLATFORM_PURPLE },
  right: { x: 1, y: 0, angle: -Math.PI / 2, color: CONFIG.COLORS.PLATFORM_BLUE },
};

const OPPOSITE_DIR = {
  down: 'up',
  up: 'down',
  left: 'right',
  right: 'left',
};

const ROTATE_CW = {
  down: 'left',
  left: 'up',
  up: 'right',
  right: 'down',
};

function shortestAngleDiff(current, target) {
  let diff = (target - current + Math.PI) % (Math.PI * 2) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

export class Player {
  constructor(x = 120, y = CONFIG.VIRTUAL_HEIGHT / 2) {
    this.x = x;
    this.y = y;
    this.width = CONFIG.PLAYER_WIDTH;
    this.height = CONFIG.PLAYER_HEIGHT;

    this.vx = 0;
    this.vy = 0;

    // 4-directional gravity state
    this.gravityDir = 'down';
    this.gx = 0;
    this.gy = 1;
    this.targetAngle = 0;
    this.renderAngle = 0;
    this.flipCooldown = 0;
    this.facing = 1; // 1 = right, -1 = left
    this.isGrounded = false;
    this.wasGrounded = false;
    this.onFloor = false;
    this.onCeiling = false;
    this.hitLeft = false;
    this.hitRight = false;
    this.activePlatform = null;

    // Animation state
    this.animState = 'running'; // 'running' | 'jumping' | 'falling' | 'landing'
    this.runCycle = 0;
    this.landingTimer = 0;
    this.scaleX = 1;
    this.scaleY = 1;

    // Energy trail history
    this.trail = [];
    this.trailSpawnTimer = 0;
    this.maxTrailLength = 16;

    // Impact sparks, gravity flip shockwaves & zone notifications
    this.sparks = [];
    this.shockwaves = [];
    this.activeZoneIds = new Set();
    this.zoneNotices = [];

    // Gravity Dash state
    this.dashTimer = 0;
    this.dashCooldown = 0;
    this.dashMaxCooldown = 1.2;
    this.dashSpeed = 820;

    // Respawn animation timer
    this.respawnTimer = 0;
  }

  triggerDash() {
    if (this.dashCooldown > 0 || this.dashTimer > 0) return false;
    this.dashTimer = 0.16;
    this.dashCooldown = this.dashMaxCooldown;
    this.vx = this.gx * this.dashSpeed;
    this.vy = this.gy * this.dashSpeed;
    this.scaleX = 0.68;
    this.scaleY = 1.38;

    const cx = this.x + this.width / 2;
    const cy = this.y + this.height / 2;
    const color = '#facc15';
    this.shockwaves.push({ x: cx, y: cy, radius: 8, maxRadius: 56, life: 1, color });
    for (let i = 0; i < 10; i++) {
      const spread = (Math.random() - 0.5) * 0.9;
      const baseAngle = Math.atan2(-this.gy, -this.gx) + spread;
      const speed = 100 + Math.random() * 140;
      this.sparks.push({
        x: cx,
        y: cy,
        vx: Math.cos(baseAngle) * speed,
        vy: Math.sin(baseAngle) * speed,
        life: 1,
        color,
      });
    }
    return true;
  }

  setGravityDirection(dir) {
    if (!GRAVITY_VECTORS[dir] || dir === this.gravityDir || this.flipCooldown > 0) return false;

    const vec = GRAVITY_VECTORS[dir];
    this.gravityDir = dir;
    this.gx = vec.x;
    this.gy = vec.y;
    this.targetAngle = vec.angle;
    this.flipCooldown = 0.1;
    this.isGrounded = false;

    // Crisp impulse in new gravity direction
    this.vx = this.gx * 180;
    this.vy = this.gy * 180;
    this.scaleX = 0.72;
    this.scaleY = 1.3;
    this.animState = 'jumping';

    // Spawn shockwave ring and energy burst
    const cx = this.x + this.width / 2;
    const cy = this.y + this.height / 2;
    const color = vec.color;
    this.shockwaves.push({ x: cx, y: cy, radius: 10, maxRadius: 72, life: 1, color });
    for (let i = 0; i < 12; i++) {
      const angle = (Math.PI * 2 * i) / 12 + Math.random() * 0.25;
      const speed = 90 + Math.random() * 110;
      this.sparks.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        color,
      });
    }
    return true;
  }

  flipGravity() {
    return this.setGravityDirection(OPPOSITE_DIR[this.gravityDir]);
  }

  rotateGravityClockwise() {
    return this.setGravityDirection(ROTATE_CW[this.gravityDir]);
  }

  applyGravityZones(zones, dt) {
    const cx = this.x + this.width / 2;
    const cy = this.y + this.height / 2;
    const insideNow = new Set();

    for (const zone of zones) {
      const inside =
        cx >= zone.x &&
        cx <= zone.x + zone.width &&
        cy >= zone.y &&
        cy <= zone.y + zone.height;

      zone.active = inside;
      if (!inside) continue;

      insideNow.add(zone.id);
      const wasInside = this.activeZoneIds.has(zone.id);

      if (zone.type === 'attract') {
        const zcx = zone.x + zone.width / 2;
        const zcy = zone.y + zone.height / 2;
        const dx = zcx - cx;
        const dy = zcy - cy;
        const dist = Math.hypot(dx, dy) || 1;
        const pull = 1900;
        this.vx += (dx / dist) * pull * dt;
        this.vy += (dy / dist) * pull * dt;
        if (!wasInside) {
          this._spawnZoneNotice('ATTRACT ZONE', '#00f3ff', cx, this.y - 12);
        }
      } else if (zone.type === 'reverse' && !wasInside) {
        this.flipCooldown = 0;
        this.flipGravity();
        this._spawnZoneNotice('GRAVITY REVERSED', '#ff2a6d', cx, this.y - 12);
      } else if (zone.type === 'rotate' && !wasInside) {
        this.flipCooldown = 0;
        this.rotateGravityClockwise();
        this._spawnZoneNotice('GRAVITY ROTATED', '#b829ff', cx, this.y - 12);
      }
    }

    // Notify when leaving a zone
    for (const prevId of this.activeZoneIds) {
      if (!insideNow.has(prevId)) {
        this._spawnZoneNotice('ZONE EXITED', '#94a3b8', cx, this.y - 12);
      }
    }
    this.activeZoneIds = insideNow;
  }

  _spawnZoneNotice(text, color, x, y) {
    this.zoneNotices.push({ text, color, x, y, life: 1 });
  }

  update(dt, platforms = []) {
    this.wasGrounded = this.isGrounded;
    if (this.flipCooldown > 0) {
      this.flipCooldown = Math.max(0, this.flipCooldown - dt);
    }
    if (this.dashCooldown > 0) {
      this.dashCooldown = Math.max(0, this.dashCooldown - dt);
    }

    // Carry player naturally with the moving platform they are resting on
    if (this.activePlatform) {
      this.x += this.activePlatform.dx || 0;
      this.y += this.activePlatform.dy || 0;
    }

    // Smooth shortest-angle rotation toward active gravity orientation
    this.renderAngle += shortestAngleDiff(this.renderAngle, this.targetAngle) * Math.min(1, 16 * dt);

    // Apply Gravity Dash velocity or normal 4-directional gravity
    if (this.dashTimer > 0) {
      this.dashTimer = Math.max(0, this.dashTimer - dt);
      this.vx = this.gx * this.dashSpeed;
      this.vy = this.gy * this.dashSpeed;
    } else {
      applyGravity(this, dt);
      applyAxisDamping(this, dt);
    }

    // Move X and resolve wall collisions
    const prevX = this.x;
    this.x += this.vx * dt;
    this.x = Math.max(0, Math.min(CONFIG.VIRTUAL_WIDTH - this.width, this.x));
    const horiz = resolveHorizontalCollisions(this, platforms, prevX);
    this.hitLeft = horiz.hitLeft;
    this.hitRight = horiz.hitRight;

    // Move Y and resolve floor/ceiling collisions
    const prevY = this.y;
    this.y += this.vy * dt;
    const vert = resolveVerticalCollisions(this, platforms, prevY);
    this.onFloor = vert.onFloor;
    this.onCeiling = vert.onCeiling;

    // Screen vertical bounds safety
    if (this.y < 0) {
      this.y = 0;
      this.vy = 0;
      this.onCeiling = true;
    } else if (this.y + this.height > CONFIG.VIRTUAL_HEIGHT) {
      this.y = CONFIG.VIRTUAL_HEIGHT - this.height;
      this.vy = 0;
      this.onFloor = true;
    }

    // Grounded check & track active platform for moving-platform carry
    this.isGrounded =
      (this.gravityDir === 'down' && this.onFloor) ||
      (this.gravityDir === 'up' && this.onCeiling) ||
      (this.gravityDir === 'left' && this.hitLeft) ||
      (this.gravityDir === 'right' && this.hitRight);

    if (this.gravityDir === 'down' && this.onFloor) {
      this.activePlatform = vert.surfacePlatform;
    } else if (this.gravityDir === 'up' && this.onCeiling) {
      this.activePlatform = vert.surfacePlatform;
    } else if ((this.gravityDir === 'left' && this.hitLeft) || (this.gravityDir === 'right' && this.hitRight)) {
      this.activePlatform = horiz.wallPlatform;
    } else {
      this.activePlatform = null;
    }

    // Detect landing
    if (this.isGrounded && !this.wasGrounded) {
      this.landingTimer = 0.16;
      this.scaleX = 1.28;
      this.scaleY = 0.74;
      this._spawnLandingSparks();
    }

    // Update animation state
    if (this.landingTimer > 0) {
      this.landingTimer = Math.max(0, this.landingTimer - dt);
      this.animState = 'landing';
    } else if (this.isGrounded) {
      this.animState = 'running';
      const speedFactor = Math.max(0.45, Math.abs(this.vx) / CONFIG.RUN_SPEED);
      this.runCycle += dt * 13 * speedFactor;
    } else {
      const movingWithGravity = this.vy * this.gravityDirection > 40;
      this.animState = movingWithGravity ? 'falling' : 'jumping';
    }

    // Smoothly return squash & stretch back to (1, 1)
    this.scaleX += (1 - this.scaleX) * Math.min(1, 14 * dt);
    this.scaleY += (1 - this.scaleY) * Math.min(1, 14 * dt);

    if (this.respawnTimer > 0) {
      this.respawnTimer = Math.max(0, this.respawnTimer - dt);
    }

    // Update energy trail & effects
    this._updateTrail(dt);
    this._updateSparks(dt);
    this._updateShockwaves(dt);
    this._updateZoneNotices(dt);
  }

  _updateZoneNotices(dt) {
    for (let i = this.zoneNotices.length - 1; i >= 0; i--) {
      const n = this.zoneNotices[i];
      n.y -= 32 * dt;
      n.life -= dt * 1.1;
      if (n.life <= 0) {
        this.zoneNotices.splice(i, 1);
      }
    }
  }

  _updateShockwaves(dt) {
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.radius += (sw.maxRadius - sw.radius) * Math.min(1, 10 * dt);
      sw.life -= dt * 3.5;
      if (sw.life <= 0) {
        this.shockwaves.splice(i, 1);
      }
    }
  }

  _updateTrail(dt) {
    this.trailSpawnTimer += dt;
    if (this.trailSpawnTimer >= 0.018) {
      this.trailSpawnTimer = 0;
      this.trail.push({
        x: this.x + this.width / 2,
        y: this.y + this.height / 2,
        life: 1,
        color: this.gravityDirection === 1 ? CONFIG.COLORS.PLATFORM_BLUE : CONFIG.COLORS.PLATFORM_PURPLE,
      });
      if (this.trail.length > this.maxTrailLength) {
        this.trail.shift();
      }
    }

    for (let i = this.trail.length - 1; i >= 0; i--) {
      this.trail[i].life -= dt * 3.8;
      if (this.trail[i].life <= 0) {
        this.trail.splice(i, 1);
      }
    }
  }

  _spawnLandingSparks() {
    const baseY = this.gravityDirection === 1 ? this.y + this.height : this.y;
    const centerX = this.x + this.width / 2;
    const color = this.gravityDirection === 1 ? CONFIG.COLORS.PLATFORM_BLUE : CONFIG.COLORS.PLATFORM_PURPLE;
    for (let i = 0; i < 8; i++) {
      const angle = (Math.random() - 0.5) * Math.PI;
      const speed = 70 + Math.random() * 140;
      this.sparks.push({
        x: centerX,
        y: baseY,
        vx: Math.sin(angle) * speed,
        vy: -this.gravityDirection * (40 + Math.random() * 90),
        life: 1,
        color,
      });
    }
  }

  _updateSparks(dt) {
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.life -= dt * 3.2;
      if (s.life <= 0) {
        this.sparks.splice(i, 1);
      }
    }
  }

  _findShadowSurface(platforms) {
    const centerX = this.x + this.width / 2;
    let bestY = this.gravityDirection === 1 ? CONFIG.VIRTUAL_HEIGHT : 0;
    let minDist = Infinity;

    for (const p of platforms) {
      if (centerX >= p.x && centerX <= p.x + p.width) {
        if (this.gravityDirection === 1) {
          const dist = p.y - (this.y + this.height);
          if (dist >= -4 && dist < minDist) {
            minDist = dist;
            bestY = p.y;
          }
        } else {
          const dist = this.y - (p.y + p.height);
          if (dist >= -4 && dist < minDist) {
            minDist = dist;
            bestY = p.y + p.height;
          }
        }
      }
    }

    return { y: bestY, dist: Math.max(0, minDist === Infinity ? 180 : minDist) };
  }

  render(ctx, platforms = []) {
    this._renderShadow(ctx, platforms);
    this._renderTrail(ctx);
    this._renderShockwaves(ctx);
    this._renderSparks(ctx);
    this._renderCharacter(ctx);
    this._renderZoneNotices(ctx);
  }

  _renderZoneNotices(ctx) {
    // Diegetic Gravity Dash cooldown bar above character when recharging
    if (this.dashCooldown > 0) {
      const barW = 34;
      const barH = 4;
      const bx = this.x + this.width / 2 - barW / 2;
      const by = this.y - 12;
      const pct = 1 - this.dashCooldown / this.dashMaxCooldown;
      ctx.save();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
      ctx.fillRect(bx, by, barW, barH);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(bx, by, barW * pct, barH);
      ctx.restore();
    }

    if (this.zoneNotices.length === 0) return;
    ctx.save();
    ctx.font = 'bold 12px Orbitron, sans-serif';
    ctx.textAlign = 'center';
    for (const n of this.zoneNotices) {
      ctx.globalAlpha = Math.max(0, n.life);
      ctx.fillStyle = n.color;
      ctx.shadowColor = n.color;
      ctx.shadowBlur = 10;
      ctx.fillText(n.text, n.x, n.y);
    }
    ctx.restore();
  }

  _renderShockwaves(ctx) {
    ctx.save();
    for (const sw of this.shockwaves) {
      ctx.globalAlpha = sw.life * 0.7;
      ctx.strokeStyle = sw.color;
      ctx.shadowColor = sw.color;
      ctx.shadowBlur = 16;
      ctx.lineWidth = Math.max(1, sw.life * 4);
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  _renderShadow(ctx, platforms) {
    const surface = this._findShadowSurface(platforms);
    const factor = Math.max(0.2, 1 - surface.dist / 260);
    const rx = (this.width * 0.65) * factor;
    const ry = 5 * factor;

    ctx.save();
    ctx.globalAlpha = 0.45 * factor;
    ctx.fillStyle = this.gravityDirection === 1 ? '#00f3ff' : '#b829ff';
    ctx.shadowColor = ctx.fillStyle;
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.ellipse(this.x + this.width / 2, surface.y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  _renderTrail(ctx) {
    if (this.trail.length < 2) return;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let i = 1; i < this.trail.length; i++) {
      const prev = this.trail[i - 1];
      const curr = this.trail[i];
      ctx.globalAlpha = curr.life * 0.55;
      ctx.strokeStyle = curr.color;
      ctx.shadowColor = curr.color;
      ctx.shadowBlur = 14;
      ctx.lineWidth = Math.max(2, curr.life * 16);
      ctx.beginPath();
      ctx.moveTo(prev.x, prev.y);
      ctx.lineTo(curr.x, curr.y);
      ctx.stroke();
    }
    ctx.restore();
  }

  _renderSparks(ctx) {
    ctx.save();
    for (const s of this.sparks) {
      ctx.globalAlpha = s.life;
      ctx.fillStyle = s.color;
      ctx.shadowColor = s.color;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(s.x, s.y, 2.5 * s.life, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  _renderCharacter(ctx) {
    const cx = this.x + this.width / 2;
    const cy = this.y + this.height / 2;
    const accent = this.gravityDirection === 1 ? CONFIG.COLORS.PLATFORM_BLUE : CONFIG.COLORS.PLATFORM_PURPLE;
    const isMoving = Math.abs(this.vx) > 20;

    // Animation angles
    let legSwing = 0;
    let armSwing = 0;
    let torsoLean = this.facing * 0.12;
    let bobY = 0;

    if (this.animState === 'running') {
      const amp = isMoving ? 0.8 : 0.25;
      legSwing = Math.sin(this.runCycle) * amp;
      armSwing = -legSwing * 0.85;
      bobY = Math.abs(Math.cos(this.runCycle)) * -3;
    } else if (this.animState === 'jumping') {
      legSwing = 0.55;
      armSwing = -0.65;
      torsoLean = this.facing * 0.18;
    } else if (this.animState === 'falling') {
      legSwing = 0.35;
      armSwing = -0.9;
      torsoLean = this.facing * 0.06;
    } else if (this.animState === 'landing') {
      legSwing = 0.2;
      armSwing = 0.4;
      bobY = 3;
    }

    ctx.save();
    if (this.respawnTimer > 0) {
      ctx.globalAlpha = 0.45 + 0.55 * Math.sin(this.respawnTimer * 30);
    }
    ctx.translate(cx, cy + bobY);
    ctx.rotate(this.renderAngle);
    ctx.scale(this.facing * this.scaleX, this.scaleY);
    ctx.rotate(torsoLean);

    // Thruster pack glow
    ctx.save();
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-13, -7, 8, 15);
    ctx.fillStyle = accent;
    ctx.shadowColor = accent;
    ctx.shadowBlur = 14;
    const flameLen = this.animState === 'jumping' ? 14 : 6 + Math.random() * 4;
    ctx.beginPath();
    ctx.moveTo(-13, -3);
    ctx.lineTo(-13 - flameLen, 0.5);
    ctx.lineTo(-13, 4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Back leg
    this._drawLimb(ctx, -2, 8, -legSwing, 15, 5, '#1e293b', accent);
    // Back arm
    this._drawLimb(ctx, 0, -4, -armSwing, 12, 4, '#334155', accent);

    // Armored Torso
    ctx.save();
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    ctx.shadowColor = accent;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.roundRect(-8, -9, 16, 19, 5);
    ctx.fill();
    ctx.stroke();

    // Chest Energy Core
    ctx.fillStyle = '#e0faff';
    ctx.beginPath();
    ctx.arc(2, -1, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Front leg
    this._drawLimb(ctx, 2, 8, legSwing, 15, 5.5, '#0f172a', accent);
    // Front arm
    this._drawLimb(ctx, 2, -4, armSwing, 12, 4.5, '#1e293b', accent);

    // Helmet & Glowing Visor
    ctx.save();
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.8;
    ctx.shadowColor = accent;
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(1, -16, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Visor
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.roundRect(2, -19.5, 8.5, 5, 2.5);
    ctx.fill();
    ctx.restore();

    ctx.restore();
  }

  _drawLimb(ctx, x, y, angle, length, width, fillColor, strokeColor) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = fillColor;
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(-width / 2, 0, width, length, width / 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  reset(x, y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.gravityDirection = 1;
    this.renderGravityScale = 1;
    this.flipCooldown = 0;
    this.facing = 1;
    this.isGrounded = false;
    this.wasGrounded = false;
    this.animState = 'running';
    this.runCycle = 0;
    this.landingTimer = 0;
    this.scaleX = 1;
    this.scaleY = 1;
    this.trail = [];
    this.sparks = [];
    this.shockwaves = [
      {
        x: x + this.width / 2,
        y: y + this.height / 2,
        radius: 6,
        maxRadius: 64,
        life: 1,
        color: '#00f3ff',
      },
    ];
    this.respawnTimer = 0.6;
  }
}
