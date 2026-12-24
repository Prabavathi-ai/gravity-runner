import { CONFIG } from './config.js';

/**
 * Applies 4-directional gravity to an entity's velocity.
 * @param {object} entity - Must have vx, vy, gx, gy.
 * @param {number} dt - Delta time in seconds.
 */
export function applyGravity(entity, dt) {
  const gx = entity.gx ?? 0;
  const gy = entity.gy ?? entity.gravityDirection ?? 1;

  entity.vx += CONFIG.GRAVITY * gx * dt;
  entity.vy += CONFIG.GRAVITY * gy * dt;

  // Clamp fall speed along each axis
  if (entity.vx > CONFIG.MAX_FALL_SPEED) entity.vx = CONFIG.MAX_FALL_SPEED;
  else if (entity.vx < -CONFIG.MAX_FALL_SPEED) entity.vx = -CONFIG.MAX_FALL_SPEED;

  if (entity.vy > CONFIG.MAX_FALL_SPEED) entity.vy = CONFIG.MAX_FALL_SPEED;
  else if (entity.vy < -CONFIG.MAX_FALL_SPEED) entity.vy = -CONFIG.MAX_FALL_SPEED;
}

/**
 * Applies gentle damping on the axis perpendicular to gravity.
 */
export function applyAxisDamping(entity, dt, damping = 1200) {
  if (entity.gx === 0) {
    const drop = damping * dt;
    entity.vx = Math.abs(entity.vx) <= drop ? 0 : entity.vx - Math.sign(entity.vx) * drop;
  } else {
    const drop = damping * dt;
    entity.vy = Math.abs(entity.vy) <= drop ? 0 : entity.vy - Math.sign(entity.vy) * drop;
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

/**
 * Resolves horizontal collisions (left and right walls) using prevX.
 */
export function resolveHorizontalCollisions(entity, platforms, prevX) {
  let hitLeft = false;
  let hitRight = false;
  let wallPlatform = null;

  for (const p of platforms) {
    const overlapsY = entity.y < p.y + p.height && entity.y + entity.height > p.y;
    if (!overlapsY) continue;

    // Swept right collision (landing on left side of wall)
    if (entity.vx >= 0 && prevX + entity.width <= p.x + 6 && entity.x + entity.width >= p.x) {
      entity.x = p.x - entity.width;
      entity.vx = 0;
      hitRight = true;
      wallPlatform = p;
      continue;
    }

    // Swept left collision (landing on right side of wall)
    if (entity.vx <= 0 && prevX >= p.x + p.width - 6 && entity.x <= p.x + p.width) {
      entity.x = p.x + p.width;
      entity.vx = 0;
      hitLeft = true;
      wallPlatform = p;
      continue;
    }

    if (checkAABB(entity, p)) {
      const distLeft = Math.abs(entity.x + entity.width - p.x);
      const distRight = Math.abs(entity.x - (p.x + p.width));
      if (distLeft < distRight) {
        entity.x = p.x - entity.width;
        if (entity.vx > 0) entity.vx = 0;
        hitRight = true;
        wallPlatform = p;
      } else {
        entity.x = p.x + p.width;
        if (entity.vx < 0) entity.vx = 0;
        hitLeft = true;
        wallPlatform = p;
      }
    }
  }

  return { hitLeft, hitRight, wallPlatform };
}

/**
 * Resolves vertical collisions (floor landing and ceiling walking) using prevY.
 */
export function resolveVerticalCollisions(entity, platforms, prevY) {
  let onFloor = false;
  let onCeiling = false;
  let surfacePlatform = null;

  for (const p of platforms) {
    const overlapsX = entity.x < p.x + p.width && entity.x + entity.width > p.x;
    if (!overlapsX) continue;

    if (entity.vy >= 0 && prevY + entity.height <= p.y + 6 && entity.y + entity.height >= p.y) {
      entity.y = p.y - entity.height;
      entity.vy = 0;
      onFloor = true;
      surfacePlatform = p;
      continue;
    }

    if (entity.vy <= 0 && prevY >= p.y + p.height - 6 && entity.y <= p.y + p.height) {
      entity.y = p.y + p.height;
      entity.vy = 0;
      onCeiling = true;
      surfacePlatform = p;
      continue;
    }

    if (checkAABB(entity, p)) {
      const distTop = Math.abs(entity.y + entity.height - p.y);
      const distBottom = Math.abs(entity.y - (p.y + p.height));
      if (distTop < distBottom) {
        entity.y = p.y - entity.height;
        if (entity.vy > 0) entity.vy = 0;
        onFloor = true;
        surfacePlatform = p;
      } else {
        entity.y = p.y + p.height;
        if (entity.vy < 0) entity.vy = 0;
        onCeiling = true;
        surfacePlatform = p;
      }
    }
  }

  return { onFloor, onCeiling, surfacePlatform };
}
