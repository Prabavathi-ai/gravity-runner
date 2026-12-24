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
 * Applies horizontal acceleration, air/ground friction, and speed clamping.
 */
export function applyHorizontalMovement(entity, moveDir, dt, options = {}) {
  const maxSpeed = options.maxSpeed ?? CONFIG.RUN_SPEED;
  const accel = entity.isGrounded ? (options.groundAccel ?? 2200) : (options.airAccel ?? 1400);
  const friction = entity.isGrounded ? (options.groundFriction ?? 2000) : (options.airFriction ?? 450);

  if (moveDir !== 0) {
    entity.vx += moveDir * accel * dt;
    if (Math.abs(entity.vx) > maxSpeed) {
      entity.vx = Math.sign(entity.vx) * maxSpeed;
    }
  } else {
    // Apply friction toward zero without overshooting
    const drop = friction * dt;
    if (Math.abs(entity.vx) <= drop) {
      entity.vx = 0;
    } else {
      entity.vx -= Math.sign(entity.vx) * drop;
    }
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
 * Resolves horizontal collisions against platforms using previous X position.
 */
export function resolveHorizontalCollisions(entity, platforms, prevX) {
  let hitWall = false;

  for (const p of platforms) {
    if (!checkAABB(entity, p)) continue;

    // Only resolve as a wall if the entity has meaningful vertical overlap
    const overlapY = Math.min(entity.y + entity.height, p.y + p.height) - Math.max(entity.y, p.y);
    if (overlapY <= 2) continue;

    if (prevX + entity.width <= p.x + 2) {
      entity.x = p.x - entity.width;
      entity.vx = 0;
      hitWall = true;
    } else if (prevX >= p.x + p.width - 2) {
      entity.x = p.x + p.width;
      entity.vx = 0;
      hitWall = true;
    } else if (entity.vx > 0) {
      entity.x = p.x - entity.width;
      entity.vx = 0;
      hitWall = true;
    } else if (entity.vx < 0) {
      entity.x = p.x + p.width;
      entity.vx = 0;
      hitWall = true;
    }
  }

  return hitWall;
}

/**
 * Resolves vertical collisions (floor landing and ceiling walking) with swept
 * anti-tunneling checks based on prevY.
 */
export function resolveVerticalCollisions(entity, platforms, prevY) {
  let onFloor = false;
  let onCeiling = false;
  let surfacePlatform = null;

  for (const p of platforms) {
    const overlapsX = entity.x < p.x + p.width && entity.x + entity.width > p.x;
    if (!overlapsX) continue;

    // Swept downward collision (landing on top of platform)
    if (entity.vy >= 0 && prevY + entity.height <= p.y + 6 && entity.y + entity.height >= p.y) {
      entity.y = p.y - entity.height;
      entity.vy = 0;
      onFloor = true;
      surfacePlatform = p;
      continue;
    }

    // Swept upward collision (landing/walking on underside of platform)
    if (entity.vy <= 0 && prevY >= p.y + p.height - 6 && entity.y <= p.y + p.height) {
      entity.y = p.y + p.height;
      entity.vy = 0;
      onCeiling = true;
      surfacePlatform = p;
      continue;
    }

    // Fallback overlap separation for edge cases (e.g. gravity flip while grazing edge)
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
