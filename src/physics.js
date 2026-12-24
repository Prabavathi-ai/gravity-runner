import { CONFIG } from './config.js';

/**
 * Applies gravity to an entity's vertical velocity.
 * @param {object} entity - Must have vy and gravityDirection (1 or -1).
 * @param {number} dt - Delta time in seconds.
 */
export function applyGravity(entity, dt) {
  entity.vy += CONFIG.GRAVITY * entity.gravityDirection * dt;

  if (entity.gravityDirection > 0 && entity.vy > CONFIG.MAX_FALL_SPEED) {
    entity.vy = CONFIG.MAX_FALL_SPEED;
  } else if (entity.gravityDirection < 0 && entity.vy < -CONFIG.MAX_FALL_SPEED) {
    entity.vy = -CONFIG.MAX_FALL_SPEED;
  }
}

/**
 * Axis-Aligned Bounding Box (AABB) intersection check.
 */
export function checkAABB(a, b) {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}
