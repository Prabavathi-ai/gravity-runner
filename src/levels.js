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
    hazards: [
      // Spikes on floor
      { id: 'h-spikes', type: 'spikes', x: 350, y: 462, width: 96, height: 18 },
      // Pulsing laser beam
      { id: 'h-laser', type: 'laser', x: 590, y: 60, width: 8, height: 185, period: 3.0, activeDuration: 1.4, phase: 0 },
      // Electric trap between pylons
      { id: 'h-electric', type: 'electric', x: 185, y: 210, width: 100, height: 18 },
      // Moving barrier
      { id: 'h-barrier', type: 'barrier', x: 520, y: 310, width: 18, height: 90, axis: 'y', range: 55, speed: 2.0, phase: 0 },
      // Rotating energy blade
      { id: 'h-blade', type: 'blade', x: 825, y: 310, radius: 26, rotSpeed: 4.5 },
    ],
    gravityZones: [
      { id: 'z-blue', x: 110, y: 120, width: 145, height: 145, type: 'attract' },
      { id: 'z-red', x: 420, y: 215, width: 120, height: 110, type: 'reverse' },
      { id: 'z-purple', x: 740, y: 85, width: 130, height: 110, type: 'rotate' },
    ],
    crystals: [
      // Standard crystals
      { id: 'c1', x: 260, y: 420, value: 100, hidden: false },
      { id: 'c2', x: 320, y: 295, value: 100, hidden: false },
      { id: 'c3', x: 520, y: 420, value: 100, hidden: false },
      { id: 'c4', x: 750, y: 205, value: 100, hidden: false },
      { id: 'c5', x: 445, y: 120, value: 100, hidden: false },
      // Hidden secret crystals (reward 4-way gravity exploration)
      { id: 'h1', x: 88, y: 92, value: 250, hidden: true },
      { id: 'h2', x: 878, y: 442, value: 250, hidden: true },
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
    this.crystalEffects = [];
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
    for (const h of level.hazards || []) {
      h.baseX = h.x;
      h.baseY = h.y;
      h.angle = 0;
      h.active = true;
      h.warning = false;
    }
    for (const c of level.crystals || []) {
      c.collected = false;
    }
    this.crystalEffects = [];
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

    // Update animated hazards
    for (const h of level.hazards || []) {
      if (h.type === 'laser') {
        const cycle = (this.time + (h.phase || 0)) % h.period;
        h.active = cycle < h.activeDuration;
        h.warning = !h.active && cycle > h.period - 0.6;
      } else if (h.type === 'barrier') {
        const offset = Math.sin(this.time * h.speed + (h.phase || 0)) * h.range;
        if (h.axis === 'x') h.x = h.baseX + offset;
        else h.y = h.baseY + offset;
      } else if (h.type === 'blade') {
        h.angle = (h.angle || 0) + h.rotSpeed * dt;
      }
    }

    // Update crystal collection animations
    for (let i = this.crystalEffects.length - 1; i >= 0; i--) {
      const fx = this.crystalEffects[i];
      fx.life -= dt * 1.4;
      fx.radius += 90 * dt;
      fx.textY -= 36 * dt;
      for (const s of fx.sparks) {
        s.x += s.vx * dt;
        s.y += s.vy * dt;
      }
      if (fx.life <= 0) {
        this.crystalEffects.splice(i, 1);
      }
    }
  }

  checkCrystalCollection(player) {
    const level = this.getCurrentLevel();
    const pcx = player.x + player.width / 2;
    const pcy = player.y + player.height / 2;
    let gained = 0;

    for (const c of level.crystals || []) {
      if (c.collected) continue;
      const dist = Math.hypot(pcx - c.x, pcy - c.y);
      if (dist <= 30) {
        c.collected = true;
        gained += c.value;
        const color = c.hidden ? '#facc15' : '#00f3ff';
        const sparks = [];
        for (let i = 0; i < 10; i++) {
          const angle = (Math.PI * 2 * i) / 10 + Math.random() * 0.2;
          const speed = 70 + Math.random() * 100;
          sparks.push({ x: c.x, y: c.y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed });
        }
        this.crystalEffects.push({
          x: c.x,
          y: c.y,
          textY: c.y - 10,
          label: c.hidden ? `+${c.value} SECRET!` : `+${c.value}`,
          color,
          radius: 8,
          life: 1,
          sparks,
        });
      }
    }

    return gained;
  }

  checkHazardCollision(player) {
    const level = this.getCurrentLevel();
    // Slightly forgiving player hitbox (4px inset) for fair arcade feel
    const px = player.x + 4;
    const py = player.y + 4;
    const pw = player.width - 8;
    const ph = player.height - 8;
    const pcx = player.x + player.width / 2;
    const pcy = player.y + player.height / 2;

    for (const h of level.hazards || []) {
      if (h.type === 'laser' && !h.active) continue;

      if (h.type === 'blade') {
        const dist = Math.hypot(pcx - h.x, pcy - h.y);
        if (dist < h.radius + Math.min(pw, ph) * 0.42) return h;
      } else {
        if (px < h.x + h.width && px + pw > h.x && py < h.y + h.height && py + ph > h.y) {
          return h;
        }
      }
    }
    return null;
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

    // Animated hazards with unique visual identities
    for (const h of level.hazards || []) {
      ctx.save();
      if (h.type === 'spikes') {
        const count = Math.max(1, Math.floor(h.width / 16));
        const step = h.width / count;
        ctx.fillStyle = '#ff2a6d';
        ctx.shadowColor = '#ff2a6d';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        for (let i = 0; i < count; i++) {
          const sx = h.x + i * step;
          ctx.moveTo(sx, h.y + h.height);
          ctx.lineTo(sx + step / 2, h.y);
          ctx.lineTo(sx + step, h.y + h.height);
        }
        ctx.closePath();
        ctx.fill();
      } else if (h.type === 'laser') {
        // Emitter cap
        ctx.fillStyle = '#334155';
        ctx.fillRect(h.x - 6, h.y - 4, h.width + 12, 8);
        if (h.active) {
          ctx.fillStyle = '#ff2a6d';
          ctx.shadowColor = '#ff2a6d';
          ctx.shadowBlur = 20;
          ctx.fillRect(h.x, h.y, h.width, h.height);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(h.x + 2, h.y, Math.max(1, h.width - 4), h.height);
        } else if (h.warning) {
          ctx.strokeStyle = '#ff2a6d';
          ctx.globalAlpha = 0.4 + 0.4 * Math.sin(this.time * 30);
          ctx.setLineDash([6, 6]);
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(h.x + h.width / 2, h.y);
          ctx.lineTo(h.x + h.width / 2, h.y + h.height);
          ctx.stroke();
        }
      } else if (h.type === 'electric') {
        const midY = h.y + h.height / 2;
        ctx.fillStyle = '#334155';
        ctx.fillRect(h.x - 4, midY - 6, 8, 12);
        ctx.fillRect(h.x + h.width - 4, midY - 6, 8, 12);

        ctx.strokeStyle = '#38bdf8';
        ctx.shadowColor = '#00f3ff';
        ctx.shadowBlur = 14;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(h.x, midY);
        const segs = 6;
        for (let i = 1; i < segs; i++) {
          const lx = h.x + (h.width * i) / segs;
          const jitter = Math.sin(this.time * 40 + i * 7.3) * 7;
          ctx.lineTo(lx, midY + jitter);
        }
        ctx.lineTo(h.x + h.width, midY);
        ctx.stroke();
      } else if (h.type === 'barrier') {
        ctx.fillStyle = '#2d0a1a';
        ctx.strokeStyle = '#ff2a6d';
        ctx.shadowColor = '#ff2a6d';
        ctx.shadowBlur = 14;
        ctx.lineWidth = 2;
        ctx.fillRect(h.x, h.y, h.width, h.height);
        ctx.strokeRect(h.x, h.y, h.width, h.height);
      } else if (h.type === 'blade') {
        ctx.translate(h.x, h.y);
        ctx.rotate(h.angle || 0);
        ctx.fillStyle = '#ff2a6d';
        ctx.shadowColor = '#ff2a6d';
        ctx.shadowBlur = 16;
        const teeth = 8;
        ctx.beginPath();
        for (let i = 0; i < teeth * 2; i++) {
          const r = i % 2 === 0 ? h.radius : h.radius * 0.52;
          const a = (Math.PI * i) / teeth;
          const bx = Math.cos(a) * r;
          const by = Math.sin(a) * r;
          if (i === 0) ctx.moveTo(bx, by);
          else ctx.lineTo(bx, by);
        }
        ctx.closePath();
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(0, 0, h.radius * 0.28, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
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

    // Collectible energy crystals
    for (let i = 0; i < (level.crystals || []).length; i++) {
      const c = level.crystals[i];
      if (c.collected) continue;
      const bob = Math.sin(this.time * 3.8 + i * 1.1) * 6;
      const cy = c.y + bob;
      const color = c.hidden ? '#facc15' : '#00f3ff';
      const r = c.hidden ? 11 : 10;

      ctx.save();
      ctx.translate(c.x, cy);
      ctx.globalAlpha = c.hidden ? 0.55 + 0.35 * Math.sin(this.time * 6 + i) : 1;
      ctx.shadowColor = color;
      ctx.shadowBlur = c.hidden ? 20 : 14;
      ctx.fillStyle = color;

      // Diamond crystal shape
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.3);
      ctx.lineTo(r * 0.85, 0);
      ctx.lineTo(0, r * 1.3);
      ctx.lineTo(-r * 0.85, 0);
      ctx.closePath();
      ctx.fill();

      // Inner bright core
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.55);
      ctx.lineTo(r * 0.35, 0);
      ctx.lineTo(0, r * 0.55);
      ctx.lineTo(-r * 0.35, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Crystal collection burst & floating score popups
    for (const fx of this.crystalEffects) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, fx.life);
      ctx.strokeStyle = fx.color;
      ctx.shadowColor = fx.color;
      ctx.shadowBlur = 14;
      ctx.lineWidth = Math.max(1, fx.life * 3);
      ctx.beginPath();
      ctx.arc(fx.x, fx.y, fx.radius, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = fx.color;
      for (const s of fx.sparks) {
        ctx.beginPath();
        ctx.arc(s.x, s.y, Math.max(1, 2.6 * fx.life), 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.font = 'bold 13px Orbitron, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(fx.label, fx.x, fx.textY);
      ctx.restore();
    }

    ctx.restore();
  }
}
