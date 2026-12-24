import { CONFIG } from './config.js';

export const LEVELS = [
  {
    id: 1,
    name: 'Gravity Awakening',
    spawn: { x: 96, y: 396 },
    platforms: [
      // Safe outer containment
      { x: 0, y: 480, width: 960, height: 60, neon: 'blue' },   // Floor
      { x: 0, y: 0, width: 960, height: 60, neon: 'purple' },   // Ceiling
      { x: 0, y: 60, width: 48, height: 420, neon: 'purple' },  // Left wall
      { x: 912, y: 60, width: 48, height: 420, neon: 'blue' },  // Right wall

      // Simple beginner training platforms & gaps
      { x: 180, y: 380, width: 170, height: 22, neon: 'blue' },
      { x: 420, y: 300, width: 170, height: 22, neon: 'purple' },
      { x: 220, y: 175, width: 180, height: 22, neon: 'purple' },
      { x: 640, y: 210, width: 200, height: 22, neon: 'blue' },
    ],
    hazards: [],
    gravityZones: [
      { id: 'z-blue', x: 110, y: 210, width: 95, height: 95, type: 'attract' },
    ],
    crystals: [
      { id: 'c1', x: 265, y: 345, value: 100, hidden: false },
      { id: 'c2', x: 505, y: 265, value: 100, hidden: false },
      { id: 'c3', x: 310, y: 140, value: 100, hidden: false },
      { id: 'c4', x: 740, y: 175, value: 100, hidden: false },
      { id: 'h1', x: 92, y: 98, value: 250, hidden: true },
    ],
    hints: [
      { x: 165, y: 448, text: 'ARROWS / WASD : CHANGE GRAVITY' },
      { x: 505, y: 235, text: 'SPACE : FLIP TO CEILING' },
      { x: 740, y: 120, text: 'ENTER EXIT PORTAL' },
    ],
    checkpoints: [
      { id: 'cp-1a', x: 485, y: 270 },
    ],
    switches: [
      { id: 'sw-1', x: 320, y: 364, width: 18, height: 16, targetDoor: 'door-1', active: false },
    ],
    plates: [
      { id: 'pl-1', x: 510, y: 472, width: 52, height: 8, targetDoor: 'door-1', active: false },
    ],
    doors: [
      { id: 'door-1', x: 720, y: 60, width: 16, height: 150, open: false, openAmount: 0 },
    ],
    blocks: [
      { id: 'blk-1', x: 430, y: 430, width: 32, height: 32, vx: 0, vy: 0 },
    ],
    elevators: [
      { id: 'el-1', x: 605, y: 350, width: 90, height: 18, minY: 220, maxY: 420, speed: 95 },
    ],
    portal: { x: 840, y: 145, radius: 34 },
  },
  {
    id: 2,
    name: 'Neon Hazard Zone',
    spawn: { x: 96, y: 396 },
    platforms: [
      // Safe outer containment
      { x: 0, y: 480, width: 960, height: 60, neon: 'purple' },
      { x: 0, y: 0, width: 960, height: 60, neon: 'blue' },
      { x: 0, y: 60, width: 48, height: 420, neon: 'blue' },
      { x: 912, y: 60, width: 48, height: 420, neon: 'purple' },

      // Solid + disappearing platforms
      { x: 160, y: 390, width: 130, height: 20, neon: 'blue' },
      {
        x: 340,
        y: 320,
        width: 130,
        height: 20,
        neon: 'purple',
        disappear: { cycle: 4.0, onDuration: 2.6, phase: 0 },
      },
      { x: 515, y: 260, width: 110, height: 20, neon: 'blue' }, // Checkpoint platform
      {
        x: 660,
        y: 330,
        width: 130,
        height: 20,
        neon: 'purple',
        disappear: { cycle: 4.0, onDuration: 2.5, phase: 1.8 },
      },
      {
        x: 260,
        y: 165,
        width: 150,
        height: 20,
        neon: 'blue',
        moving: { axis: 'x', range: 70, speed: 1.8, pattern: 'sine', phase: 0 },
      },
      { x: 670, y: 155, width: 170, height: 20, neon: 'purple' },
    ],
    hazards: [
      { id: 'h2-spikes', type: 'spikes', x: 350, y: 462, width: 112, height: 18 },
      { id: 'h2-laser-1', type: 'laser', x: 310, y: 60, width: 8, height: 210, period: 3.2, activeDuration: 1.4, phase: 0 },
      { id: 'h2-laser-2', type: 'laser', x: 640, y: 260, width: 8, height: 220, period: 3.0, activeDuration: 1.2, phase: 1.4 },
      { id: 'h2-barrier', type: 'barrier', x: 560, y: 115, width: 18, height: 95, axis: 'y', range: 45, speed: 2.2, phase: 0 },
      { id: 'h2-blade', type: 'blade', x: 760, y: 410, radius: 24, rotSpeed: 5.0 },
    ],
    gravityZones: [
      { id: 'z2-red', x: 180, y: 225, width: 105, height: 95, type: 'reverse' },
      { id: 'z2-purple', x: 460, y: 110, width: 85, height: 85, type: 'rotate' },
    ],
    checkpoints: [
      { id: 'cp-1', x: 570, y: 230 },
    ],
    crystals: [
      { id: 'c2-1', x: 225, y: 355, value: 100, hidden: false },
      { id: 'c2-2', x: 405, y: 285, value: 100, hidden: false },
      { id: 'c2-3', x: 725, y: 295, value: 100, hidden: false },
      { id: 'c2-4', x: 335, y: 130, value: 100, hidden: false },
      { id: 'h2-1', x: 865, y: 430, value: 250, hidden: true },
    ],
    hints: [
      { x: 570, y: 205, text: 'CHECKPOINT' },
      { x: 755, y: 105, text: 'SECTOR 02 EXIT' },
    ],
    portal: { x: 840, y: 110, radius: 32 },
  },
  {
    id: 3,
    name: 'Rotating Dimension',
    roomTilt: true,
    spawn: { x: 96, y: 396 },
    platforms: [
      // Safe outer containment
      { x: 0, y: 480, width: 960, height: 60, neon: 'blue' },
      { x: 0, y: 0, width: 960, height: 60, neon: 'purple' },
      { x: 0, y: 60, width: 48, height: 420, neon: 'purple' },
      { x: 912, y: 60, width: 48, height: 420, neon: 'blue' },

      // Interconnected 4-way gravity puzzle platforms
      { x: 170, y: 365, width: 130, height: 22, neon: 'blue', magnetic: true },
      { x: 350, y: 230, width: 24, height: 150, neon: 'purple', magnetic: true }, // Vertical magnetic wall
      { x: 460, y: 145, width: 160, height: 22, neon: 'purple' },
      { x: 615, y: 260, width: 24, height: 150, neon: 'blue', magnetic: true },   // Vertical magnetic wall
      {
        x: 430,
        y: 350,
        width: 130,
        height: 20,
        neon: 'blue',
        disappear: { cycle: 4.2, onDuration: 2.7, phase: 0.5 },
      },
      { x: 730, y: 195, width: 140, height: 22, neon: 'purple' },
    ],
    hazards: [
      { id: 'h3-spikes-1', type: 'spikes', x: 240, y: 462, width: 96, height: 18 },
      { id: 'h3-electric', type: 'electric', x: 470, y: 245, width: 110, height: 18 },
      { id: 'h3-laser', type: 'laser', x: 700, y: 60, width: 8, height: 200, period: 3.0, activeDuration: 1.3, phase: 0.4 },
      { id: 'h3-blade-1', type: 'blade', x: 265, y: 140, radius: 24, rotSpeed: 5.2 },
      { id: 'h3-blade-2', type: 'blade', x: 785, y: 390, radius: 26, rotSpeed: -5.5 },
    ],
    gravityZones: [
      { id: 'z3-rotate-1', x: 90, y: 150, width: 110, height: 110, type: 'rotate' },
      { id: 'z3-reverse', x: 525, y: 290, width: 80, height: 80, type: 'reverse' },
      { id: 'z3-attract', x: 745, y: 255, width: 105, height: 95, type: 'attract' },
    ],
    checkpoints: [
      { id: 'cp-3', x: 540, y: 115 },
    ],
    crystals: [
      { id: 'c3-1', x: 235, y: 330, value: 100, hidden: false },
      { id: 'c3-2', x: 410, y: 295, value: 100, hidden: false },
      { id: 'c3-3', x: 540, y: 110, value: 100, hidden: false },
      { id: 'c3-4', x: 795, y: 160, value: 100, hidden: false },
      { id: 'h3-1', x: 88, y: 92, value: 250, hidden: true },
    ],
    hints: [
      { x: 235, y: 425, text: 'MAGNETIC PLATFORM' },
      { x: 540, y: 88, text: 'CHECKPOINT' },
      { x: 810, y: 98, text: 'SECTOR 03 EXIT' },
    ],
    portal: { x: 845, y: 140, radius: 34 },
  },
  {
    id: 4,
    name: 'Quantum Collapse',
    spawn: { x: 96, y: 396 },
    platforms: [
      // Safe outer containment
      { x: 0, y: 480, width: 960, height: 60, neon: 'purple' },
      { x: 0, y: 0, width: 960, height: 60, neon: 'blue' },
      { x: 0, y: 60, width: 48, height: 420, neon: 'blue' },
      { x: 912, y: 60, width: 48, height: 420, neon: 'purple' },

      // Collapsing & disappearing escape sequence
      { x: 165, y: 390, width: 120, height: 20, neon: 'blue', collapsing: true },
      { x: 325, y: 320, width: 120, height: 20, neon: 'purple', collapsing: true },
      { x: 480, y: 260, width: 105, height: 20, neon: 'blue' }, // Checkpoint 1
      {
        x: 620,
        y: 345,
        width: 120,
        height: 20,
        neon: 'purple',
        disappear: { cycle: 3.4, onDuration: 2.0, phase: 0 },
      },
      { x: 230, y: 165, width: 130, height: 20, neon: 'blue', collapsing: true },
      { x: 410, y: 135, width: 110, height: 20, neon: 'purple' }, // Checkpoint 2
      { x: 675, y: 175, width: 165, height: 20, neon: 'blue' },
    ],
    hazards: [
      { id: 'h4-spikes-1', type: 'spikes', x: 200, y: 462, width: 128, height: 18 },
      { id: 'h4-spikes-2', type: 'spikes', x: 540, y: 462, width: 128, height: 18 },
      // Moving laser wall barriers
      { id: 'h4-barrier-1', type: 'barrier', x: 295, y: 195, width: 16, height: 120, axis: 'y', range: 50, speed: 2.4, phase: 0 },
      { id: 'h4-barrier-2', type: 'barrier', x: 605, y: 100, width: 16, height: 115, axis: 'y', range: 45, speed: 2.6, phase: 1.5 },
      // Energy fields & laser
      { id: 'h4-electric', type: 'electric', x: 350, y: 215, width: 100, height: 18 },
      { id: 'h4-laser', type: 'laser', x: 755, y: 60, width: 8, height: 115, period: 2.6, activeDuration: 1.1, phase: 0 },
      { id: 'h4-blade', type: 'blade', x: 800, y: 380, radius: 26, rotSpeed: 6.0 },
    ],
    gravityZones: [
      { id: 'z4-reverse', x: 105, y: 215, width: 95, height: 95, type: 'reverse' },
      { id: 'z4-rotate', x: 690, y: 245, width: 95, height: 85, type: 'rotate' },
    ],
    checkpoints: [
      { id: 'cp-4a', x: 532, y: 230 },
      { id: 'cp-4b', x: 465, y: 105 },
    ],
    crystals: [
      { id: 'c4-1', x: 225, y: 355, value: 100, hidden: false },
      { id: 'c4-2', x: 385, y: 285, value: 100, hidden: false },
      { id: 'c4-3', x: 680, y: 310, value: 100, hidden: false },
      { id: 'c4-4', x: 295, y: 130, value: 100, hidden: false },
      { id: 'h4-1', x: 865, y: 425, value: 250, hidden: true },
    ],
    hints: [
      { x: 225, y: 428, text: 'COLLAPSING PLATFORM' },
      { x: 532, y: 205, text: 'CP-1' },
      { x: 465, y: 82, text: 'CP-2' },
      { x: 755, y: 105, text: 'ESCAPE PORTAL' },
    ],
    portal: { x: 840, y: 125, radius: 34 },
  },
  {
    id: 5,
    name: 'The Gravity Core',
    isFinal: true,
    core: { x: 480, y: 270, radius: 62 },
    spawn: { x: 96, y: 396 },
    platforms: [
      // Outer containment
      { x: 0, y: 480, width: 960, height: 60, neon: 'blue' },
      { x: 0, y: 0, width: 960, height: 60, neon: 'purple' },
      { x: 0, y: 60, width: 48, height: 420, neon: 'purple' },
      { x: 912, y: 60, width: 48, height: 420, neon: 'blue' },

      // Orbiting moving & collapsing platforms around the Gravity Core
      {
        x: 150,
        y: 350,
        width: 125,
        height: 20,
        neon: 'blue',
        moving: { axis: 'y', range: 85, speed: 1.9, pattern: 'sine', phase: 0 },
      },
      {
        x: 685,
        y: 350,
        width: 125,
        height: 20,
        neon: 'purple',
        moving: { axis: 'y', range: 85, speed: 1.9, pattern: 'sine', phase: Math.PI },
      },
      { x: 395, y: 118, width: 170, height: 20, neon: 'purple', collapsing: true },
      { x: 395, y: 405, width: 170, height: 20, neon: 'blue', collapsing: true },
      { x: 750, y: 140, width: 135, height: 20, neon: 'blue' },
    ],
    hazards: [
      { id: 'h5-laser-l', type: 'laser', x: 315, y: 60, width: 8, height: 145, period: 2.8, activeDuration: 1.2, phase: 0 },
      { id: 'h5-laser-r', type: 'laser', x: 638, y: 335, width: 8, height: 145, period: 2.8, activeDuration: 1.2, phase: 1.4 },
      { id: 'h5-blade-1', type: 'blade', x: 335, y: 380, radius: 22, rotSpeed: 5.4 },
      { id: 'h5-blade-2', type: 'blade', x: 625, y: 155, radius: 22, rotSpeed: -5.4 },
      { id: 'h5-spikes', type: 'spikes', x: 432, y: 462, width: 96, height: 18 },
    ],
    gravityZones: [
      { id: 'z5-attract', x: 405, y: 195, width: 150, height: 150, type: 'attract' },
      { id: 'z5-rotate', x: 100, y: 115, width: 100, height: 100, type: 'rotate' },
      { id: 'z5-reverse', x: 760, y: 345, width: 100, height: 100, type: 'reverse' },
    ],
    checkpoints: [
      { id: 'cp-5', x: 480, y: 92 },
    ],
    crystals: [
      { id: 'c5-1', x: 212, y: 200, value: 150, hidden: false },
      { id: 'c5-2', x: 480, y: 88, value: 150, hidden: false },
      { id: 'c5-3', x: 748, y: 300, value: 150, hidden: false },
      { id: 'h5-1', x: 88, y: 435, value: 300, hidden: true },
    ],
    hints: [
      { x: 480, y: 182, text: 'THE GRAVITY CORE' },
      { x: 820, y: 90, text: 'FINAL ESCAPE' },
    ],
    portal: { x: 845, y: 105, radius: 34 },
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
      p.solid = true;
      p.warning = false;
      p.collapseState = 'idle'; // 'idle' | 'shaking' | 'gone'
      p.collapseTimer = 0;
    }
    for (const cp of level.checkpoints || []) {
      cp.reached = false;
    }
    this.activeSpawn = { ...level.spawn };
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
    for (const sw of level.switches || []) {
      sw.active = false;
    }
    for (const pl of level.plates || []) {
      pl.active = false;
    }
    for (const d of level.doors || []) {
      d.open = false;
      d.openAmount = 0;
    }
    for (const b of level.blocks || []) {
      b.baseX = b.baseX ?? b.x;
      b.baseY = b.baseY ?? b.y;
      b.x = b.baseX;
      b.y = b.baseY;
      b.vx = 0;
      b.vy = 0;
    }
    for (const el of level.elevators || []) {
      el.baseY = el.baseY ?? el.y;
      el.y = el.baseY;
      el.dy = 0;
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
      if (p.collapsing) {
        if (p.collapseState === 'shaking') {
          p.collapseTimer -= dt;
          p.warning = true;
          if (p.collapseTimer <= 0) {
            p.collapseState = 'gone';
            p.collapseTimer = 3.2;
            p.solid = false;
            p.warning = false;
          }
        } else if (p.collapseState === 'gone') {
          p.collapseTimer -= dt;
          if (p.collapseTimer <= 0) {
            p.collapseState = 'idle';
            p.solid = true;
          }
        }
      } else if (p.disappear) {
        const { cycle, onDuration, phase = 0 } = p.disappear;
        const m = (this.time + phase) % cycle;
        p.solid = m < onDuration;
        p.warning = p.solid && m > onDuration - 0.7;
      } else {
        p.solid = true;
        p.warning = false;
      }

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

  checkPortalReached(player) {
    const portal = this.getCurrentLevel().portal;
    if (!portal) return false;
    const pcx = player.x + player.width / 2;
    const pcy = player.y + player.height / 2;
    return Math.hypot(pcx - portal.x, pcy - portal.y) <= portal.radius + 14;
  }

  checkCheckpoints(player) {
    const level = this.getCurrentLevel();
    const pcx = player.x + player.width / 2;
    const pcy = player.y + player.height / 2;
    for (const cp of level.checkpoints || []) {
      if (!cp.reached && Math.hypot(pcx - cp.x, pcy - cp.y) <= 36) {
        cp.reached = true;
        this.activeSpawn = { x: cp.x - player.width / 2, y: cp.y - player.height / 2 };
      }
    }

    // Trigger collapsing platform when player stands on it
    const active = player.activePlatform;
    if (active && active.collapsing && active.collapseState === 'idle') {
      active.collapseState = 'shaking';
      active.collapseTimer = 0.78;
    }
  }

  getActivePlatforms() {
    const level = this.getCurrentLevel();
    const list = level.platforms.filter((p) => p.solid !== false);
    for (const d of level.doors || []) {
      if (!d.open && d.openAmount < 0.85) {
        list.push(d);
      }
    }
    for (const el of level.elevators || []) {
      list.push(el);
    }
    for (const b of level.blocks || []) {
      list.push(b);
    }
    return list;
  }

  updateInteractives(player, dt) {
    const level = this.getCurrentLevel();
    const px = player.x;
    const py = player.y;
    const pw = player.width;
    const ph = player.height;
    const overlaps = (a, b) =>
      a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;

    // Interactive switches (toggle on touch)
    const activeDoorIds = new Set();
    for (const sw of level.switches || []) {
      if (!sw.active && overlaps({ x: px, y: py, width: pw, height: ph }, sw)) {
        sw.active = true;
      }
      if (sw.active && sw.targetDoor) activeDoorIds.add(sw.targetDoor);
    }

    // Gravity-affected movable blocks
    for (const b of level.blocks || []) {
      b.vx += player.gx * 650 * dt;
      b.vy += player.gy * 650 * dt;
      b.vx *= 0.9;
      b.vy *= 0.9;
      b.x = Math.max(48, Math.min(912 - b.width, b.x + b.vx * dt));
      b.y = Math.max(60, Math.min(480 - b.height, b.y + b.vy * dt));
    }

    // Pressure plates (player OR block activates)
    for (const pl of level.plates || []) {
      let pressed = overlaps({ x: px, y: py, width: pw, height: ph }, { x: pl.x, y: pl.y - 6, width: pl.width, height: pl.height + 6 });
      if (!pressed) {
        for (const b of level.blocks || []) {
          if (overlaps(b, { x: pl.x, y: pl.y - 6, width: pl.width, height: pl.height + 6 })) {
            pressed = true;
            break;
          }
        }
      }
      pl.active = pressed;
      if (pl.active && pl.targetDoor) activeDoorIds.add(pl.targetDoor);
    }

    // Energy doors smoothly open when linked switch or plate is active
    for (const d of level.doors || []) {
      d.open = activeDoorIds.has(d.id);
      const target = d.open ? 1 : 0;
      d.openAmount += (target - d.openAmount) * Math.min(1, 8 * dt);
    }

    // Gravity-powered elevators respond to up/down gravity
    for (const el of level.elevators || []) {
      const prevY = el.y;
      const dir = player.gy !== 0 ? player.gy : 0;
      if (dir < 0) el.y = Math.max(el.minY, el.y - el.speed * dt);
      else if (dir > 0) el.y = Math.min(el.maxY, el.y + el.speed * dt);
      el.dy = el.y - prevY;
      el.dx = 0;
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

      // Main platform body (handle disappearing & collapsing platform states)
      if ((p.disappear || p.collapsing) && !p.solid) {
        ctx.save();
        ctx.strokeStyle = p.collapsing ? '#f97316' : neonColor;
        ctx.globalAlpha = 0.22;
        ctx.setLineDash([5, 5]);
        ctx.strokeRect(p.x + 1, p.y + 1, p.width - 2, p.height - 2);
        ctx.restore();
        continue;
      }

      ctx.save();
      if (p.collapsing && p.collapseState === 'shaking') {
        ctx.translate((Math.random() - 0.5) * 4, (Math.random() - 0.5) * 2);
      }
      if (p.warning) {
        ctx.globalAlpha = 0.45 + 0.45 * Math.sin(this.time * 28);
      }
      ctx.fillStyle = CONFIG.COLORS.PLATFORM_FILL;
      ctx.shadowColor = neonColor;
      ctx.shadowBlur = p.moving ? 18 * pulse + 6 : 14;
      ctx.fillRect(p.x, p.y, p.width, p.height);

      // Glowing outer neon edge (magnetic platforms pulse emerald/cyan)
      const edgeColor = p.magnetic ? '#10b981' : neonColor;
      ctx.strokeStyle = edgeColor;
      ctx.shadowColor = edgeColor;
      ctx.lineWidth = p.magnetic ? 3 : 2;
      ctx.strokeRect(p.x + 1, p.y + 1, p.width - 2, p.height - 2);

      if (p.magnetic) {
        ctx.save();
        ctx.globalAlpha = 0.25 + 0.15 * Math.sin(this.time * 5);
        ctx.strokeStyle = '#10b981';
        ctx.setLineDash([4, 4]);
        ctx.lineWidth = 1.5;
        ctx.strokeRect(p.x - 5, p.y - 5, p.width + 10, p.height + 10);
        ctx.restore();
      }

      // Bright inner edge highlight for depth
      ctx.shadowBlur = 0;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
      ctx.fillRect(p.x + 4, p.y + 3, Math.max(0, p.width - 8), 2);
      ctx.restore();
    }

    // Interactive switches, plates, doors, blocks & gravity elevators
    for (const sw of level.switches || []) {
      ctx.save();
      const color = sw.active ? '#10b981' : '#f59e0b';
      ctx.fillStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = sw.active ? 16 : 8;
      ctx.fillRect(sw.x, sw.y, sw.width, sw.height);
      ctx.restore();
    }
    for (const pl of level.plates || []) {
      ctx.save();
      const color = pl.active ? '#00f3ff' : '#64748b';
      ctx.fillStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = pl.active ? 16 : 4;
      ctx.fillRect(pl.x, pl.active ? pl.y + 4 : pl.y, pl.width, pl.active ? pl.height - 4 : pl.height);
      ctx.restore();
    }
    for (const d of level.doors || []) {
      const h = d.height * (1 - d.openAmount);
      if (h <= 2) continue;
      ctx.save();
      ctx.fillStyle = 'rgba(244, 63, 94, 0.35)';
      ctx.strokeStyle = '#ff2a6d';
      ctx.shadowColor = '#ff2a6d';
      ctx.shadowBlur = 16;
      ctx.lineWidth = 2;
      ctx.fillRect(d.x, d.y, d.width, h);
      ctx.strokeRect(d.x, d.y, d.width, h);
      ctx.restore();
    }
    for (const b of level.blocks || []) {
      ctx.save();
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#facc15';
      ctx.shadowColor = '#facc15';
      ctx.shadowBlur = 10;
      ctx.lineWidth = 2;
      ctx.fillRect(b.x, b.y, b.width, b.height);
      ctx.strokeRect(b.x, b.y, b.width, b.height);
      ctx.restore();
    }
    for (const el of level.elevators || []) {
      ctx.save();
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#38bdf8';
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 14;
      ctx.lineWidth = 2;
      ctx.fillRect(el.x, el.y, el.width, el.height);
      ctx.strokeRect(el.x, el.y, el.width, el.height);
      ctx.restore();
    }

    // Checkpoints
    for (const cp of level.checkpoints || []) {
      ctx.save();
      const color = cp.reached ? '#00f3ff' : '#94a3b8';
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = cp.reached ? 16 : 6;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(cp.x, cp.y + 28);
      ctx.lineTo(cp.x, cp.y - 10);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cp.x, cp.y - 10);
      ctx.lineTo(cp.x + 18, cp.y - 2);
      ctx.lineTo(cp.x, cp.y + 6);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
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

    // Central Gravity Core (Level 5 boss centerpiece)
    if (level.core) {
      const { x, y, radius } = level.core;
      const collectedCount = (level.crystals || []).filter((c) => c.collected).length;
      const stage = Math.min(3, 1 + Math.floor(collectedCount / 1.5));
      const coreColor = stage === 3 ? '#ff2a6d' : stage === 2 ? '#b829ff' : '#00f3ff';
      const spinSpeed = 0.8 + stage * 0.9;

      ctx.save();
      ctx.translate(x, y);

      const coreGlow = ctx.createRadialGradient(0, 0, radius * 0.15, 0, 0, radius * 1.55);
      coreGlow.addColorStop(0, '#ffffff');
      coreGlow.addColorStop(0.3, coreColor);
      coreGlow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = coreGlow;
      ctx.beginPath();
      ctx.arc(0, 0, radius * 1.55, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = coreColor;
      ctx.shadowColor = coreColor;
      ctx.shadowBlur = 22;
      ctx.lineWidth = 3;
      ctx.rotate(this.time * spinSpeed);
      ctx.setLineDash([18, 12]);
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.stroke();

      ctx.rotate(-this.time * spinSpeed * 2.1);
      ctx.lineWidth = 2;
      ctx.setLineDash([10, 8]);
      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.68, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.rotate(this.time * spinSpeed * 1.1);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 11px Orbitron, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`STAGE ${stage}/3`, 0, 0);
      ctx.restore();
    }

    // Diegetic training instructions
    if (level.hints) {
      ctx.save();
      ctx.font = '600 12px Orbitron, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(224, 242, 254, 0.72)';
      ctx.shadowColor = '#00f3ff';
      ctx.shadowBlur = 8;
      for (const hint of level.hints) {
        ctx.fillText(hint.text, hint.x, hint.y);
      }
      ctx.restore();
    }

    // Animated exit portal
    if (level.portal) {
      const { x, y, radius } = level.portal;
      ctx.save();
      ctx.translate(x, y);

      const glow = ctx.createRadialGradient(0, 0, radius * 0.1, 0, 0, radius * 1.4);
      glow.addColorStop(0, '#ffffff');
      glow.addColorStop(0.35, '#00f3ff');
      glow.addColorStop(0.75, '#b829ff');
      glow.addColorStop(1, 'rgba(184, 41, 255, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, radius * 1.4, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#00f3ff';
      ctx.shadowColor = '#00f3ff';
      ctx.shadowBlur = 16;
      ctx.lineWidth = 3;
      ctx.rotate(this.time * 2.2);
      ctx.setLineDash([12, 8]);
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.stroke();

      ctx.rotate(-this.time * 4.4);
      ctx.strokeStyle = '#b829ff';
      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.65, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.rotate(this.time * 2.2);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 11px Orbitron, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('EXIT', 0, 0);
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
