import { getProfileById, SENSHI_ROSTER, STARTER_IDS, type SenshiProfile } from './characters';

export interface FishEntity {
  id: number;
  profile: SenshiProfile;
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  tilt: number;
  swimPhase: number;
  scaleFactor: number;
  wanderAngle: number;
  wanderTimer: number;
  mode: 'cruising' | 'seeking';
  noticeTimer: number;
  eatHappyTimer: number;
  spawnGlowTimer: number;
  sparkleCooldown: number;
}

export interface FoodItem {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  phase: number;
  radius: number;
  kind: 'star' | 'crescent' | 'flake';
  tint: string;
  settledAge: number;
}

export interface BubbleParticle {
  x: number;
  y: number;
  vy: number;
  radius: number;
  wobblePhase: number;
  wobbleAmp: number;
  alpha: number;
}

export interface SparkleParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
  kind: 'star' | 'ring' | 'crumb';
}

export interface EmoteParticle {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

export interface SurfaceRipple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
}

export interface AmbientMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  phase: number;
  color: string;
}

export interface TankWorld {
  width: number;
  height: number;
  time: number;
  fishes: FishEntity[];
  foods: FoodItem[];
  bubbles: BubbleParticle[];
  sparkles: SparkleParticle[];
  emotes: EmoteParticle[];
  ripples: SurfaceRipple[];
  motes: AmbientMote[];
  nextId: number;
  rosterCursor: number;
  airStoneTimer: number;
}

export function getWaterSurfaceY(height: number): number {
  return Math.max(46, Math.min(72, height * 0.085));
}

export function getSandTopY(height: number): number {
  return height - Math.max(58, Math.min(92, height * 0.115));
}

export function createTankWorld(width: number, height: number): TankWorld {
  const world: TankWorld = {
    width,
    height,
    time: 0,
    fishes: [],
    foods: [],
    bubbles: [],
    sparkles: [],
    emotes: [],
    ripples: [],
    motes: [],
    nextId: 1,
    rosterCursor: STARTER_IDS.length,
    airStoneTimer: 0,
  };

  seedAmbientMotes(world);
  seedInitialBubbles(world);

  const surfaceY = getWaterSurfaceY(height);
  const sandY = getSandTopY(height);
  const swimBand = Math.max(120, sandY - surfaceY - 80);

  STARTER_IDS.forEach((id, index) => {
    const profile = getProfileById(id);
    const x = width * (0.24 + index * 0.26);
    const y = surfaceY + 55 + ((index % 2 === 0 ? 0.32 : 0.65) * swimBand);
    const dir: 1 | -1 = index % 2 === 0 ? 1 : -1;
    world.fishes.push(createFishEntity(world, profile, x, y, dir, 1));
  });

  return world;
}

function createFishEntity(
  world: TankWorld,
  profile: SenshiProfile,
  x: number,
  y: number,
  facing: 1 | -1,
  scaleVariation: number,
): FishEntity {
  const initialSpeed = profile.baseSpeed * 0.7;
  return {
    id: world.nextId++,
    profile,
    x,
    y,
    vx: facing * initialSpeed,
    vy: (Math.random() - 0.5) * 14,
    facing,
    tilt: 0,
    swimPhase: Math.random() * Math.PI * 2,
    scaleFactor: profile.scale * scaleVariation,
    wanderAngle: facing === 1 ? 0 : Math.PI,
    wanderTimer: 1 + Math.random() * 2.5,
    mode: 'cruising',
    noticeTimer: 0,
    eatHappyTimer: 0,
    spawnGlowTimer: 1.2,
    sparkleCooldown: 0.2 + Math.random() * 0.5,
  };
}

function seedAmbientMotes(world: TankWorld): void {
  const colors = ['#fff3b0', '#ffb8e0', '#9eeeff', '#e5c6ff'];
  for (let i = 0; i < 28; i += 1) {
    world.motes.push({
      x: Math.random() * world.width,
      y: getWaterSurfaceY(world.height) + Math.random() * (getSandTopY(world.height) - getWaterSurfaceY(world.height)),
      vx: (Math.random() - 0.5) * 8,
      vy: -4 - Math.random() * 8,
      size: 2 + Math.random() * 3.5,
      phase: Math.random() * Math.PI * 2,
      color: colors[i % colors.length]!,
    });
  }
}

function seedInitialBubbles(world: TankWorld): void {
  const surfaceY = getWaterSurfaceY(world.height);
  const sandY = getSandTopY(world.height);
  for (let i = 0; i < 16; i += 1) {
    world.bubbles.push({
      x: world.width * (0.1 + Math.random() * 0.8),
      y: surfaceY + Math.random() * (sandY - surfaceY),
      vy: 30 + Math.random() * 32,
      radius: 2.5 + Math.random() * 5,
      wobblePhase: Math.random() * Math.PI * 2,
      wobbleAmp: 6 + Math.random() * 10,
      alpha: 0.4 + Math.random() * 0.35,
    });
  }
}

export function resizeTankWorld(world: TankWorld, width: number, height: number): void {
  world.width = Math.max(320, width);
  world.height = Math.max(280, height);
  const surfaceY = getWaterSurfaceY(world.height);
  const sandY = getSandTopY(world.height);

  for (const fish of world.fishes) {
    fish.x = clamp(fish.x, 48, world.width - 48);
    fish.y = clamp(fish.y, surfaceY + 36, sandY - 36);
  }
}

export function addFish(world: TankWorld): FishEntity {
  const rosterIndex = world.rosterCursor % SENSHI_ROSTER.length;
  const cycle = Math.floor(world.rosterCursor / SENSHI_ROSTER.length);
  world.rosterCursor += 1;

  const profile = SENSHI_ROSTER[rosterIndex]!;
  const surfaceY = getWaterSurfaceY(world.height);
  const sandY = getSandTopY(world.height);
  const marginX = Math.min(110, world.width * 0.16);
  const x = marginX + Math.random() * Math.max(40, world.width - marginX * 2);
  const y = surfaceY + 58 + Math.random() * Math.max(60, sandY - surfaceY - 120);
  const facing: 1 | -1 = Math.random() < 0.5 ? 1 : -1;
  const scaleVar = cycle === 0 ? 1 : 0.88 + Math.random() * 0.22;

  const fish = createFishEntity(world, profile, x, y, facing, scaleVar);
  if (world.foods.length > 0) {
    fish.mode = 'seeking';
    fish.noticeTimer = 0.65;
  }
  world.fishes.push(fish);

  spawnMagicBurst(world, x, y, profile.auraColor, profile.bow);
  world.emotes.push({
    x,
    y: y - 34 * fish.scaleFactor,
    vy: -26,
    text: '✦',
    color: profile.auraColor,
    life: 1.0,
    maxLife: 1.0,
  });

  return fish;
}

export function addFood(world: TankWorld, centerX?: number): number {
  const surfaceY = getWaterSurfaceY(world.height);
  const spreadWidth = Math.min(260, world.width * 0.42);
  const anchorX =
    centerX !== undefined
      ? clamp(centerX, 60, world.width - 60)
      : world.width * (0.34 + Math.random() * 0.32);

  const count = 6;
  const kinds: FoodItem['kind'][] = ['star', 'flake', 'crescent'];
  const tints = ['#ffe26a', '#ff9ec9', '#ffd185', '#ffefb3'];

  for (let i = 0; i < count; i += 1) {
    const offset = (i - (count - 1) / 2) * (spreadWidth / count) + (Math.random() - 0.5) * 26;
    const fx = clamp(anchorX + offset, 44, world.width - 44);
    const fy = surfaceY + 4 + Math.random() * 14;
    world.foods.push({
      id: world.nextId++,
      x: fx,
      y: fy,
      vx: (Math.random() - 0.5) * 16,
      vy: 24 + Math.random() * 16,
      phase: Math.random() * Math.PI * 2,
      radius: 6 + Math.random() * 2.5,
      kind: kinds[i % kinds.length]!,
      tint: tints[i % tints.length]!,
      settledAge: 0,
    });

    if (i % 2 === 0) {
      world.ripples.push({
        x: fx,
        y: surfaceY + 2,
        radius: 4,
        maxRadius: 26 + Math.random() * 12,
        life: 0.65,
        maxLife: 0.65,
      });
    }
  }

  // Alert ALL fish immediately so every fish turns and approaches the food
  for (const fish of world.fishes) {
    fish.mode = 'seeking';
    fish.noticeTimer = 0.85;
    if (Math.random() < 0.7) {
      world.emotes.push({
        x: fish.x + fish.facing * 12,
        y: fish.y - 26 * fish.scaleFactor,
        vy: -24,
        text: '!',
        color: '#ffe87c',
        life: 0.75,
        maxLife: 0.75,
      });
    }
  }

  return count;
}

export function spawnTapRipple(world: TankWorld, x: number, y: number): void {
  const surfaceY = getWaterSurfaceY(world.height);
  const sandY = getSandTopY(world.height);
  const clampedY = clamp(y, surfaceY + 6, sandY - 8);
  world.ripples.push({
    x,
    y: clampedY,
    radius: 5,
    maxRadius: 34,
    life: 0.6,
    maxLife: 0.6,
  });
  for (let i = 0; i < 4; i += 1) {
    world.bubbles.push({
      x: x + (Math.random() - 0.5) * 16,
      y: clampedY + (Math.random() - 0.5) * 10,
      vy: 38 + Math.random() * 24,
      radius: 2.5 + Math.random() * 3.5,
      wobblePhase: Math.random() * Math.PI * 2,
      wobbleAmp: 6,
      alpha: 0.65,
    });
  }
}

function spawnMagicBurst(
  world: TankWorld,
  x: number,
  y: number,
  primaryColor: string,
  secondaryColor: string,
): void {
  world.sparkles.push({
    x,
    y,
    vx: 0,
    vy: 0,
    size: 16,
    life: 0.65,
    maxLife: 0.65,
    color: primaryColor,
    kind: 'ring',
  });

  for (let i = 0; i < 16; i += 1) {
    const angle = (i / 16) * Math.PI * 2 + Math.random() * 0.25;
    const speed = 42 + Math.random() * 64;
    world.sparkles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: 6 + Math.random() * 6,
      life: 0.8 + Math.random() * 0.4,
      maxLife: 1.2,
      color: i % 2 === 0 ? primaryColor : secondaryColor,
      kind: 'star',
    });
  }

  for (let i = 0; i < 6; i += 1) {
    world.bubbles.push({
      x: x + (Math.random() - 0.5) * 28,
      y: y + (Math.random() - 0.5) * 20,
      vy: 42 + Math.random() * 28,
      radius: 3 + Math.random() * 4.5,
      wobblePhase: Math.random() * Math.PI * 2,
      wobbleAmp: 8,
      alpha: 0.72,
    });
  }
}

export function stepTankWorld(world: TankWorld, rawDt: number): void {
  const dt = Math.min(rawDt, 0.05);
  world.time += dt;

  const surfaceY = getWaterSurfaceY(world.height);
  const sandY = getSandTopY(world.height);

  updateFoods(world, dt, surfaceY, sandY);
  updateFishes(world, dt, surfaceY, sandY);
  updateBubbles(world, dt, surfaceY, sandY);
  updateParticles(world, dt, surfaceY, sandY);
}

function updateFoods(world: TankWorld, dt: number, surfaceY: number, sandY: number): void {
  for (let i = world.foods.length - 1; i >= 0; i -= 1) {
    const food = world.foods[i]!;
    food.phase += dt * 3.1;

    if (food.y < sandY - 10) {
      food.x += (food.vx + Math.sin(food.phase) * 14) * dt;
      food.vx *= Math.pow(0.25, dt);
      food.y += food.vy * dt;
      food.x = clamp(food.x, 30, world.width - 30);
      food.y = Math.max(surfaceY + 4, food.y);
    } else {
      food.y = sandY - 10;
      food.settledAge += dt;
      if (food.settledAge > 12) {
        world.foods.splice(i, 1);
      }
    }
  }
}

function updateFishes(world: TankWorld, dt: number, surfaceY: number, sandY: number): void {
  const hasFood = world.foods.length > 0;
  const minY = surfaceY + 34;
  const maxY = sandY - 34;
  const minX = 46;
  const maxX = Math.max(minX + 10, world.width - 46);

  for (let i = 0; i < world.fishes.length; i += 1) {
    const fish = world.fishes[i]!;
    fish.noticeTimer = Math.max(0, fish.noticeTimer - dt);
    fish.eatHappyTimer = Math.max(0, fish.eatHappyTimer - dt);
    fish.spawnGlowTimer = Math.max(0, fish.spawnGlowTimer - dt);

    let desiredVx = 0;
    let desiredVy = 0;
    let speedMultiplier = 1;

    if (hasFood) {
      fish.mode = 'seeking';
      const target = findClosestFood(fish, world.foods);
      if (target) {
        const dx = target.x - fish.x;
        const dy = target.y - fish.y;
        const dist = Math.hypot(dx, dy);
        const eatRadius = 21 * fish.scaleFactor;

        if (dist <= eatRadius) {
          consumeFood(world, fish, target);
        } else {
          const rushSpeed = fish.profile.baseSpeed * 2.25;
          desiredVx = (dx / dist) * rushSpeed;
          desiredVy = (dy / dist) * rushSpeed;
          speedMultiplier = 1.95;
        }
      }
    } else {
      fish.mode = 'cruising';
      fish.wanderTimer -= dt;
      if (fish.wanderTimer <= 0) {
        fish.wanderTimer = 1.8 + Math.random() * 2.6;
        // Gently vary heading while tending horizontally
        const delta = (Math.random() - 0.5) * 0.9;
        fish.wanderAngle += delta;
        if (Math.random() < 0.14) {
          fish.wanderAngle = Math.PI - fish.wanderAngle;
        }
      }

      // Soft wall steering while cruising
      if (fish.x < minX + 60) {
        fish.wanderAngle = lerpAngle(fish.wanderAngle, 0, 0.14);
      } else if (fish.x > maxX - 60) {
        fish.wanderAngle = lerpAngle(fish.wanderAngle, Math.PI, 0.14);
      }
      if (fish.y < minY + 38) {
        fish.wanderAngle = lerpAngle(fish.wanderAngle, Math.PI * 0.35 * fish.facing, 0.12);
      } else if (fish.y > maxY - 38) {
        fish.wanderAngle = lerpAngle(fish.wanderAngle, -Math.PI * 0.35 * fish.facing, 0.12);
      }

      // Keep cruising mostly horizontal like a serene aquarium
      const vxBias = Math.cos(fish.wanderAngle);
      const vyBias = Math.sin(fish.wanderAngle) * 0.42;
      const len = Math.hypot(vxBias, vyBias) || 1;
      const cruiseSpeed = fish.profile.baseSpeed * (0.85 + 0.2 * Math.sin(world.time * 0.7 + fish.id));
      desiredVx = (vxBias / len) * cruiseSpeed;
      desiredVy = (vyBias / len) * cruiseSpeed + Math.sin(world.time * 1.9 + fish.id * 1.7) * 8;
    }

    // Gentle separation between fish so they remain individually readable
    for (let j = 0; j < world.fishes.length; j += 1) {
      if (i === j) continue;
      const other = world.fishes[j]!;
      const sx = fish.x - other.x;
      const sy = fish.y - other.y;
      const distSq = sx * sx + sy * sy;
      const minSep = hasFood ? 48 : 60;
      if (distSq > 0.1 && distSq < minSep * minSep) {
        const dist = Math.sqrt(distSq);
        const push = ((minSep - dist) / minSep) * (hasFood ? 68 : 74);
        desiredVx += (sx / dist) * push;
        desiredVy += (sy / dist) * push;
      }
    }

    const steerRate = fish.mode === 'seeking' ? 6.2 : 2.6;
    const blend = 1 - Math.exp(-steerRate * dt);
    fish.vx += (desiredVx - fish.vx) * blend;
    fish.vy += (desiredVy - fish.vy) * blend;

    fish.x += fish.vx * dt;
    fish.y += fish.vy * dt;

    // Hard boundary safety
    if (fish.x < minX) {
      fish.x = minX;
      fish.vx = Math.abs(fish.vx);
      fish.wanderAngle = 0;
    } else if (fish.x > maxX) {
      fish.x = maxX;
      fish.vx = -Math.abs(fish.vx);
      fish.wanderAngle = Math.PI;
    }
    if (fish.y < minY) {
      fish.y = minY;
      fish.vy = Math.max(0, fish.vy);
    } else if (fish.y > maxY) {
      fish.y = maxY;
      fish.vy = Math.min(0, fish.vy);
    }

    if (Math.abs(fish.vx) > 6) {
      fish.facing = fish.vx >= 0 ? 1 : -1;
    }

    const targetTilt = clamp((fish.vy / 120) * fish.facing * 0.36, -0.4, 0.4);
    fish.tilt += (targetTilt - fish.tilt) * Math.min(1, dt * 8);

    const actualSpeed = Math.hypot(fish.vx, fish.vy);
    fish.swimPhase += dt * (4.8 + (actualSpeed / 30) * speedMultiplier);

    // Occasional magical Senshi sparkle trail when swimming fast or excited
    fish.sparkleCooldown -= dt;
    if (fish.sparkleCooldown <= 0) {
      fish.sparkleCooldown = fish.mode === 'seeking' ? 0.22 + Math.random() * 0.25 : 0.75 + Math.random() * 0.9;
      world.sparkles.push({
        x: fish.x - fish.facing * 24 * fish.scaleFactor,
        y: fish.y + (Math.random() - 0.5) * 14,
        vx: -fish.facing * (8 + Math.random() * 10),
        vy: -8 - Math.random() * 10,
        size: fish.mode === 'seeking' ? 5.5 : 4,
        life: 0.75,
        maxLife: 0.75,
        color: fish.profile.auraColor,
        kind: 'star',
      });
    }
  }
}

function findClosestFood(fish: FishEntity, foods: FoodItem[]): FoodItem | null {
  let best: FoodItem | null = null;
  let bestDist = Infinity;
  for (const food of foods) {
    const dist = Math.hypot(food.x - fish.x, food.y - fish.y);
    if (dist < bestDist) {
      bestDist = dist;
      best = food;
    }
  }
  return best;
}

function consumeFood(world: TankWorld, fish: FishEntity, target: FoodItem): void {
  const idx = world.foods.indexOf(target);
  if (idx !== -1) {
    world.foods.splice(idx, 1);
  }
  fish.eatHappyTimer = 1.15;

  const emotes = ['♡', '♪', '★'];
  world.emotes.push({
    x: fish.x + fish.facing * 10,
    y: fish.y - 24 * fish.scaleFactor,
    vy: -28,
    text: emotes[Math.floor(Math.random() * emotes.length)]!,
    color: '#ff96c8',
    life: 0.95,
    maxLife: 0.95,
  });

  for (let i = 0; i < 6; i += 1) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 20 + Math.random() * 32;
    world.sparkles.push({
      x: target.x,
      y: target.y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: 3.5 + Math.random() * 3,
      life: 0.5,
      maxLife: 0.5,
      color: target.tint,
      kind: 'crumb',
    });
  }
}

function updateBubbles(world: TankWorld, dt: number, surfaceY: number, sandY: number): void {
  // Steady stream from the sunken moon-shell air stone on the left
  world.airStoneTimer -= dt;
  if (world.airStoneTimer <= 0) {
    world.airStoneTimer = 0.24 + Math.random() * 0.24;
    const stoneX = world.width * 0.16;
    world.bubbles.push({
      x: stoneX + (Math.random() - 0.5) * 14,
      y: sandY - 16,
      vy: 40 + Math.random() * 28,
      radius: 2.2 + Math.random() * 4.5,
      wobblePhase: Math.random() * Math.PI * 2,
      wobbleAmp: 7 + Math.random() * 7,
      alpha: 0.52 + Math.random() * 0.3,
    });
  }

  for (let i = world.bubbles.length - 1; i >= 0; i -= 1) {
    const b = world.bubbles[i]!;
    b.wobblePhase += dt * 3.4;
    b.x += Math.sin(b.wobblePhase) * b.wobbleAmp * dt;
    b.y -= b.vy * dt;

    if (b.y <= surfaceY + 4) {
      if (Math.random() < 0.25) {
        world.ripples.push({
          x: b.x,
          y: surfaceY + 2,
          radius: 2,
          maxRadius: 12,
          life: 0.4,
          maxLife: 0.4,
        });
      }
      world.bubbles.splice(i, 1);
    }
  }
}

function updateParticles(world: TankWorld, dt: number, surfaceY: number, sandY: number): void {
  for (let i = world.sparkles.length - 1; i >= 0; i -= 1) {
    const s = world.sparkles[i]!;
    s.life -= dt;
    if (s.life <= 0) {
      world.sparkles.splice(i, 1);
      continue;
    }
    if (s.kind === 'ring') {
      s.size += dt * 115;
    } else {
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vx *= Math.pow(0.3, dt);
      s.vy *= Math.pow(0.3, dt);
    }
  }

  for (let i = world.emotes.length - 1; i >= 0; i -= 1) {
    const e = world.emotes[i]!;
    e.life -= dt;
    e.y += e.vy * dt;
    if (e.life <= 0) {
      world.emotes.splice(i, 1);
    }
  }

  for (let i = world.ripples.length - 1; i >= 0; i -= 1) {
    const r = world.ripples[i]!;
    r.life -= dt;
    const progress = 1 - r.life / r.maxLife;
    r.radius = 4 + (r.maxRadius - 4) * progress;
    if (r.life <= 0) {
      world.ripples.splice(i, 1);
    }
  }

  for (const mote of world.motes) {
    mote.phase += dt * 1.4;
    mote.x += (mote.vx + Math.sin(mote.phase) * 5) * dt;
    mote.y += mote.vy * dt;
    if (mote.y < surfaceY + 8) {
      mote.y = sandY - 12;
      mote.x = Math.random() * world.width;
    }
    if (mote.x < 10) mote.x = world.width - 10;
    if (mote.x > world.width - 10) mote.x = 10;
  }
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function lerpAngle(a: number, b: number, t: number): number {
  const diff = Math.atan2(Math.sin(b - a), Math.cos(b - a));
  return a + diff * t;
}
