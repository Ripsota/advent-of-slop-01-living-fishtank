import { type SenshiProfile } from './characters';
import {
  getSandTopY,
  getWaterSurfaceY,
  type FishEntity,
  type FoodItem,
  type TankWorld,
} from './simulation';

const INK = '#190e29';

export class AnimeTankRenderer {
  private grainPattern: CanvasPattern | null = null;

  render(ctx: CanvasRenderingContext2D, world: TankWorld): void {
    const { width, height, time } = world;
    const surfaceY = getWaterSurfaceY(height);
    const sandY = getSandTopY(height);

    ctx.save();
    this.drawSkyAndWaterBackdrop(ctx, width, height, surfaceY, sandY, time);
    this.drawGodRays(ctx, width, height, surfaceY, time);
    this.drawSunkenMoonRuins(ctx, width, sandY, time);
    this.drawBackPlants(ctx, width, sandY, time);
    this.drawSandBed(ctx, width, height, sandY, time);
    this.drawFrontPlantsAndDecor(ctx, width, sandY, time);
    this.drawAmbientMotes(ctx, world);
    this.drawFoods(ctx, world.foods, time);
    this.drawFishes(ctx, world.fishes, time);
    this.drawBubbles(ctx, world);
    this.drawRipples(ctx, world);
    this.drawSparkles(ctx, world);
    this.drawEmotes(ctx, world);
    this.drawWaterSurface(ctx, width, surfaceY, time);
    this.drawRetroAnimeOverlay(ctx, width, height);
    ctx.restore();
  }

  private drawSkyAndWaterBackdrop(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    surfaceY: number,
    sandY: number,
    time: number,
  ): void {
    // 80s anime twilight airbrush sky strip above water surface
    const skyGrad = ctx.createLinearGradient(0, 0, 0, surfaceY + 12);
    skyGrad.addColorStop(0, '#211542');
    skyGrad.addColorStop(0.55, '#59326b');
    skyGrad.addColorStop(1, '#c9789e');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, width, surfaceY + 12);

    // Subtle pastel crescent moon & stars above the waterline
    const moonX = width * 0.62;
    const moonY = surfaceY * 0.45;
    ctx.save();
    ctx.globalAlpha = 0.65;
    ctx.fillStyle = '#fff0b3';
    ctx.beginPath();
    ctx.arc(moonX, moonY, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#472860';
    ctx.beginPath();
    ctx.arc(moonX + 5, moonY - 3, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Deep nostalgic teal-to-indigo water gradient with warm cel horizon
    const waterGrad = ctx.createLinearGradient(0, surfaceY, 0, height);
    waterGrad.addColorStop(0, '#4ba8ba');
    waterGrad.addColorStop(0.14, '#297296');
    waterGrad.addColorStop(0.52, '#1a4270');
    waterGrad.addColorStop(0.86, '#13254a');
    waterGrad.addColorStop(1, '#0c1530');
    ctx.fillStyle = waterGrad;
    ctx.fillRect(0, surfaceY, width, height - surfaceY);

    // Soft 80s anime magenta-lavender subsurface glow near upper-center
    const bloom = ctx.createRadialGradient(
      width * 0.52,
      surfaceY + 25,
      10,
      width * 0.52,
      surfaceY + 80,
      width * 0.58,
    );
    bloom.addColorStop(0, 'rgba(255, 198, 224, 0.24)');
    bloom.addColorStop(0.45, 'rgba(138, 224, 245, 0.12)');
    bloom.addColorStop(1, 'rgba(18, 28, 62, 0)');
    ctx.fillStyle = bloom;
    ctx.fillRect(0, surfaceY, width, sandY - surfaceY);

    // Caustic light ribbons rippling gently near the upper water
    ctx.save();
    ctx.globalAlpha = 0.11;
    ctx.fillStyle = '#d4fbff';
    for (let i = 0; i < 6; i += 1) {
      const cx = ((i + 0.5) / 6) * width + Math.sin(time * 0.6 + i * 1.4) * 28;
      const cy = surfaceY + 34 + (i % 2) * 18;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 75 + (i % 3) * 18, 12, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawGodRays(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    surfaceY: number,
    time: number,
  ): void {
    const rays = [
      { x: 0.18, topW: 44, botW: 120, skew: 130, alpha: 0.11, tint: '255, 244, 196' },
      { x: 0.38, topW: 62, botW: 170, skew: 165, alpha: 0.13, tint: '198, 248, 255' },
      { x: 0.61, topW: 50, botW: 145, skew: 150, alpha: 0.11, tint: '255, 214, 236' },
      { x: 0.81, topW: 36, botW: 110, skew: 120, alpha: 0.09, tint: '190, 245, 255' },
    ];

    ctx.save();
    for (let i = 0; i < rays.length; i += 1) {
      const r = rays[i]!;
      const sway = Math.sin(time * 0.48 + i * 1.7) * 24;
      const topX = width * r.x + sway * 0.4;
      const botX = topX + r.skew + sway;
      const rayGrad = ctx.createLinearGradient(topX, surfaceY, botX, height * 0.88);
      rayGrad.addColorStop(0, `rgba(${r.tint}, ${r.alpha})`);
      rayGrad.addColorStop(0.65, `rgba(${r.tint}, ${r.alpha * 0.4})`);
      rayGrad.addColorStop(1, `rgba(${r.tint}, 0)`);

      ctx.fillStyle = rayGrad;
      ctx.beginPath();
      ctx.moveTo(topX - r.topW * 0.5, surfaceY);
      ctx.lineTo(topX + r.topW * 0.5, surfaceY);
      ctx.lineTo(botX + r.botW * 0.5, height * 0.92);
      ctx.lineTo(botX - r.botW * 0.5, height * 0.92);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  private drawSunkenMoonRuins(
    ctx: CanvasRenderingContext2D,
    width: number,
    sandY: number,
    time: number,
  ): void {
    // Distant Moon Kingdom silhouette arch & columns in atmospheric 80s anime haze
    const centerX = width * 0.72;
    const baseY = sandY + 12;

    ctx.save();
    ctx.fillStyle = 'rgba(22, 34, 72, 0.58)';
    ctx.strokeStyle = 'rgba(130, 185, 224, 0.24)';
    ctx.lineWidth = 2;

    // Distant arch
    ctx.beginPath();
    ctx.arc(centerX, baseY - 120, 74, Math.PI, 0, false);
    ctx.lineTo(centerX + 74, baseY);
    ctx.lineTo(centerX + 52, baseY);
    ctx.lineTo(centerX + 52, baseY - 118);
    ctx.arc(centerX, baseY - 118, 52, 0, Math.PI, true);
    ctx.lineTo(centerX - 52, baseY);
    ctx.lineTo(centerX - 74, baseY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Crescent finial atop the distant arch
    const crestY = baseY - 210;
    ctx.fillStyle = 'rgba(255, 225, 148, 0.32)';
    ctx.beginPath();
    ctx.arc(centerX, crestY, 16, 0.45, Math.PI * 1.55);
    ctx.arc(centerX + 7, crestY - 2, 13, Math.PI * 1.45, 0.55, true);
    ctx.closePath();
    ctx.fill();

    // Closer cel-shaded sunken column on left-midground
    const colX = width * 0.32;
    const colH = 128;
    const colTop = baseY - colH;
    ctx.fillStyle = '#334d7a';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(colX - 18, baseY);
    ctx.lineTo(colX - 15, colTop + 12);
    ctx.lineTo(colX - 22, colTop);
    ctx.lineTo(colX + 20, colTop + 6);
    ctx.lineTo(colX + 14, colTop + 18);
    ctx.lineTo(colX + 18, baseY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Cel highlight strip on column
    ctx.fillStyle = '#5377ad';
    ctx.fillRect(colX - 11, colTop + 16, 8, colH - 22);

    // Pedestal & glowing Silver Crystal framed cleanly under the arch
    const crysX = width * 0.72;
    const crysY = sandY - 40;
    ctx.fillStyle = '#3d588a';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(crysX - 24, sandY - 24, 48, 30, 4);
    ctx.fill();
    ctx.stroke();

    const pulse = 0.75 + 0.25 * Math.sin(time * 2.4);
    const crystalGlow = ctx.createRadialGradient(crysX, crysY, 2, crysX, crysY, 44 * pulse);
    crystalGlow.addColorStop(0, 'rgba(255, 225, 245, 0.65)');
    crystalGlow.addColorStop(0.5, 'rgba(255, 148, 210, 0.24)');
    crystalGlow.addColorStop(1, 'rgba(255, 148, 210, 0)');
    ctx.fillStyle = crystalGlow;
    ctx.beginPath();
    ctx.arc(crysX, crysY, 44 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Silver Crystal lotus diamond
    ctx.fillStyle = '#ffe6f7';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(crysX, crysY - 18);
    ctx.lineTo(crysX + 12, crysY - 2);
    ctx.lineTo(crysX + 7, crysY + 13);
    ctx.lineTo(crysX - 7, crysY + 13);
    ctx.lineTo(crysX - 12, crysY - 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ff9fd6';
    ctx.beginPath();
    ctx.moveTo(crysX, crysY - 16);
    ctx.lineTo(crysX + 10, crysY - 2);
    ctx.lineTo(crysX, crysY + 11);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  private drawBackPlants(
    ctx: CanvasRenderingContext2D,
    width: number,
    sandY: number,
    time: number,
  ): void {
    const stems = [
      { x: width * 0.08, h: 150, w: 16, color: '#1b5e6b', hi: '#2d8b96', phase: 0.4 },
      { x: width * 0.12, h: 190, w: 18, color: '#1f6a73', hi: '#349ba3', phase: 1.2 },
      { x: width * 0.33, h: 130, w: 14, color: '#1c5c6e', hi: '#2e8899', phase: 2.0 },
      { x: width * 0.87, h: 175, w: 17, color: '#1b5c69', hi: '#328d96', phase: 0.9 },
      { x: width * 0.92, h: 140, w: 15, color: '#226b75', hi: '#3aa3ab', phase: 2.5 },
    ];

    for (const s of stems) {
      this.drawKelpRibbon(ctx, s.x, sandY + 10, s.h, s.w, s.color, s.hi, time, s.phase);
    }
  }

  private drawSandBed(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    sandY: number,
    time: number,
  ): void {
    ctx.save();
    // Rolling anime sand dune
    ctx.beginPath();
    ctx.moveTo(0, sandY + 6);
    for (let x = 0; x <= width; x += 40) {
      const dune = Math.sin(x * 0.011) * 9 + Math.cos(x * 0.024) * 4;
      ctx.lineTo(x, sandY + dune);
    }
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();

    const sandGrad = ctx.createLinearGradient(0, sandY - 8, 0, height);
    sandGrad.addColorStop(0, '#c8b29b');
    sandGrad.addColorStop(0.28, '#9e847b');
    sandGrad.addColorStop(1, '#5e4959');
    ctx.fillStyle = sandGrad;
    ctx.fill();

    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, sandY + 6);
    for (let x = 0; x <= width; x += 40) {
      const dune = Math.sin(x * 0.011) * 9 + Math.cos(x * 0.024) * 4;
      ctx.lineTo(x, sandY + dune);
    }
    ctx.stroke();

    // Subtle shimmering caustic patches on sand
    ctx.globalAlpha = 0.18;
    ctx.fillStyle = '#b4f4ff';
    for (let i = 0; i < 5; i += 1) {
      const px = width * (0.15 + i * 0.18) + Math.sin(time * 0.9 + i) * 18;
      ctx.beginPath();
      ctx.ellipse(px, sandY + 18 + (i % 2) * 8, 42, 7, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Rounded cel-shaded pebbles
    const pebbles = [
      { x: width * 0.24, y: sandY + 20, rx: 16, ry: 9, c: '#7a6c8e', hi: '#a393b8' },
      { x: width * 0.27, y: sandY + 24, rx: 10, ry: 6, c: '#655978', hi: '#8d7fa3' },
      { x: width * 0.68, y: sandY + 16, rx: 14, ry: 8, c: '#8c6b7e', hi: '#b892a8' },
      { x: width * 0.44, y: sandY + 25, rx: 11, ry: 6, c: '#6c7c96', hi: '#93a6c4' },
    ];
    for (const p of pebbles) {
      ctx.fillStyle = p.c;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, p.rx, p.ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = p.hi;
      ctx.beginPath();
      ctx.ellipse(p.x - p.rx * 0.25, p.y - p.ry * 0.3, p.rx * 0.45, p.ry * 0.35, -0.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawFrontPlantsAndDecor(
    ctx: CanvasRenderingContext2D,
    width: number,
    sandY: number,
    time: number,
  ): void {
    // Sunken pink moon-shell air stone on left
    const stoneX = width * 0.16;
    const stoneY = sandY + 2;
    ctx.save();
    ctx.fillStyle = '#e882ac';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(stoneX, stoneY, 22, 13, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffb8d6';
    ctx.beginPath();
    ctx.ellipse(stoneX - 5, stoneY - 4, 11, 5, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Foreground vibrant anime kelp & coral
    this.drawKelpRibbon(ctx, width * 0.05, sandY + 16, 135, 16, '#1f7a68', '#46bd9c', time, 0);
    this.drawKelpRibbon(ctx, width * 0.94, sandY + 18, 155, 17, '#22786a', '#4bc7a4', time, 1.8);

    // Pink & coral anime sea fans
    this.drawCoralCluster(ctx, width * 0.84, sandY + 8, '#e35d8c', '#ff9ec2', time);
    this.drawCoralCluster(ctx, width * 0.21, sandY + 14, '#d96b96', '#ffaed0', time + 1.3);
  }

  private drawKelpRibbon(
    ctx: CanvasRenderingContext2D,
    baseX: number,
    baseY: number,
    height: number,
    halfWidth: number,
    fill: string,
    highlight: string,
    time: number,
    phase: number,
  ): void {
    const segs = 6;
    const leftPts: Array<{ x: number; y: number }> = [];
    const rightPts: Array<{ x: number; y: number }> = [];

    for (let i = 0; i <= segs; i += 1) {
      const t = i / segs;
      const sway = Math.sin(time * 1.45 + phase + t * 2.6) * (18 * t);
      const cx = baseX + sway;
      const cy = baseY - t * height;
      const w = halfWidth * (1 - t * 0.82) * (0.85 + 0.25 * Math.sin(t * Math.PI * 3));
      leftPts.push({ x: cx - w, y: cy });
      rightPts.push({ x: cx + w, y: cy });
    }

    ctx.save();
    ctx.fillStyle = fill;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(leftPts[0]!.x, leftPts[0]!.y);
    for (let i = 1; i <= segs; i += 1) {
      ctx.lineTo(leftPts[i]!.x, leftPts[i]!.y);
    }
    for (let i = segs; i >= 0; i -= 1) {
      ctx.lineTo(rightPts[i]!.x, rightPts[i]!.y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Cel highlight along left edge
    ctx.strokeStyle = highlight;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(leftPts[1]!.x + 3, leftPts[1]!.y);
    for (let i = 2; i < segs; i += 1) {
      ctx.lineTo(leftPts[i]!.x + 3, leftPts[i]!.y);
    }
    ctx.stroke();
    ctx.restore();
  }

  private drawCoralCluster(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    color: string,
    highlight: string,
    time: number,
  ): void {
    const branches = [
      { angle: -0.45, len: 38 },
      { angle: -0.05, len: 48 },
      { angle: 0.42, len: 35 },
    ];
    ctx.save();
    ctx.lineCap = 'round';
    for (let i = 0; i < branches.length; i += 1) {
      const b = branches[i]!;
      const sway = Math.sin(time * 1.4 + i) * 0.05;
      const tipX = x + Math.sin(b.angle + sway) * b.len;
      const tipY = y - Math.cos(b.angle + sway) * b.len;

      ctx.strokeStyle = INK;
      ctx.lineWidth = 11;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(tipX, tipY);
      ctx.stroke();

      ctx.strokeStyle = color;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(tipX, tipY);
      ctx.stroke();

      ctx.fillStyle = highlight;
      ctx.beginPath();
      ctx.arc(tipX - 1, tipY - 1, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawAmbientMotes(ctx: CanvasRenderingContext2D, world: TankWorld): void {
    ctx.save();
    for (const m of world.motes) {
      const twinkle = 0.35 + 0.45 * Math.sin(world.time * 2.5 + m.phase);
      ctx.globalAlpha = twinkle;
      ctx.fillStyle = m.color;
      this.drawFourPointStar(ctx, m.x, m.y, m.size);
    }
    ctx.restore();
  }

  private drawFoods(ctx: CanvasRenderingContext2D, foods: FoodItem[], time: number): void {
    ctx.save();
    for (const food of foods) {
      ctx.save();
      ctx.translate(food.x, food.y);
      ctx.rotate(Math.sin(food.phase + time) * 0.35);

      // Soft 80s anime food glow
      ctx.fillStyle = 'rgba(255, 232, 130, 0.34)';
      ctx.beginPath();
      ctx.arc(0, 0, food.radius * 1.9, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = food.tint;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;

      if (food.kind === 'star') {
        this.drawFivePointStar(ctx, 0, 0, food.radius, food.radius * 0.46);
        ctx.fill();
        ctx.stroke();
      } else if (food.kind === 'crescent') {
        ctx.beginPath();
        ctx.arc(0, 0, food.radius * 0.95, 0.35, Math.PI * 1.65);
        ctx.arc(food.radius * 0.38, -food.radius * 0.12, food.radius * 0.72, Math.PI * 1.55, 0.45, true);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.ellipse(0, 0, food.radius, food.radius * 0.68, 0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  private drawFishes(ctx: CanvasRenderingContext2D, fishes: FishEntity[], time: number): void {
    // Draw slightly smaller/farther fish first for clean overlap
    const sorted = [...fishes].sort((a, b) => a.y - b.y);
    for (const fish of sorted) {
      this.drawSenshiFish(ctx, fish, time);
    }
  }

  private drawSenshiFish(ctx: CanvasRenderingContext2D, fish: FishEntity, time: number): void {
    const p = fish.profile;
    const wag = Math.sin(fish.swimPhase) * (fish.mode === 'seeking' ? 0.34 : 0.22);
    const finWag = Math.cos(fish.swimPhase * 0.9) * 0.16;

    ctx.save();
    ctx.translate(fish.x, fish.y);
    ctx.scale(fish.facing * fish.scaleFactor, fish.scaleFactor);
    ctx.rotate(fish.tilt);

    // Subtle 80s anime aura glow when newly spawned or excited for food
    if (fish.spawnGlowTimer > 0 || fish.mode === 'seeking') {
      const auraAlpha =
        fish.spawnGlowTimer > 0
          ? 0.42 * (fish.spawnGlowTimer / 1.2)
          : 0.16 + 0.08 * Math.sin(time * 8 + fish.id);
      const grad = ctx.createRadialGradient(0, 0, 6, 0, 0, 46);
      grad.addColorStop(0, p.auraColor);
      grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.save();
      ctx.globalAlpha = auraAlpha;
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, 46, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 1. Flowing back hair/ribbon fins (drawn behind body)
    this.drawBackSenshiFins(ctx, p, wag);

    // 2. Tail fin
    ctx.save();
    ctx.translate(-22, 0);
    ctx.rotate(wag);
    this.drawTailFin(ctx, p);
    ctx.restore();

    // 3. Dorsal fin / top silhouette
    this.drawDorsalFin(ctx, p, finWag);

    // 4. Main cel-shaded anime fish body
    this.drawFishBody(ctx, p);

    // 5. Sailor collar & iconic chest bow
    this.drawSailorCollarAndBow(ctx, p);

    // 6. Character-specific headwear / hair accessories (odango, big red bow, cat ears, rose...)
    this.drawFrontAccessory(ctx, p, wag);

    // 7. Expressive 80s anime eye + cheek blush
    this.drawAnimeEye(ctx, fish, time);

    // 8. Side pectoral fin
    ctx.save();
    ctx.translate(1, 7);
    ctx.rotate(-0.2 + finWag);
    ctx.fillStyle = p.hairMain;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-13, 2, -16, 11);
    ctx.quadraticCurveTo(-4, 12, 3, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  private drawBackSenshiFins(ctx: CanvasRenderingContext2D, p: SenshiProfile, wag: number): void {
    ctx.save();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;

    if (p.accessory === 'odango-twins' || p.accessory === 'chibi-cones') {
      // Iconic twin-tail hair ribbons streaming behind
      ctx.fillStyle = p.hairMain;
      for (const offsetY of [-9, 4]) {
        ctx.save();
        ctx.translate(-6, offsetY);
        ctx.rotate(wag * 0.75 + (offsetY < 0 ? -0.18 : 0.14));
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(-16, -8, -32, -3, -42, 7);
        ctx.bezierCurveTo(-28, 9, -14, 7, 0, 5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Cel shadow ribbon stripe
        ctx.fillStyle = p.hairShadow;
        ctx.beginPath();
        ctx.moveTo(-8, 2);
        ctx.quadraticCurveTo(-24, 5, -38, 6);
        ctx.quadraticCurveTo(-24, 8, -7, 5);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = p.hairMain;
        ctx.restore();
      }
    } else if (
      p.accessory === 'long-flame' ||
      p.accessory === 'big-red-bow' ||
      p.accessory === 'wavy-mirror' ||
      p.accessory === 'garnet-veil'
    ) {
      // Long flowing anime hair-veil trailing gracefully
      ctx.save();
      ctx.translate(-4, -8);
      ctx.rotate(wag * 0.65);
      ctx.fillStyle = p.hairMain;
      ctx.beginPath();
      ctx.moveTo(2, -4);
      ctx.bezierCurveTo(-16, -15, -36, -6, -46, 5);
      ctx.bezierCurveTo(-34, 14, -18, 12, -4, 9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = p.hairShadow;
      ctx.beginPath();
      ctx.moveTo(-4, 2);
      ctx.quadraticCurveTo(-26, 7, -42, 5);
      ctx.quadraticCurveTo(-24, 12, -5, 8);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    } else if (p.accessory === 'tuxedo-rose') {
      // Flowing black tuxedo cape fin
      ctx.save();
      ctx.translate(-6, -6);
      ctx.rotate(wag * 0.55);
      ctx.fillStyle = '#1f1e30';
      ctx.beginPath();
      ctx.moveTo(4, -5);
      ctx.lineTo(-40, -9);
      ctx.quadraticCurveTo(-34, 6, -44, 14);
      ctx.lineTo(-4, 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  private drawTailFin(ctx: CanvasRenderingContext2D, p: SenshiProfile): void {
    ctx.save();
    ctx.fillStyle = p.hairMain;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.3;

    ctx.beginPath();
    ctx.moveTo(2, -3);
    ctx.bezierCurveTo(-10, -21, -24, -22, -26, -10);
    ctx.bezierCurveTo(-19, -3, -19, 3, -26, 11);
    ctx.bezierCurveTo(-22, 22, -9, 20, 2, 3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Cel shade lower half of tail
    ctx.fillStyle = p.hairShadow;
    ctx.beginPath();
    ctx.moveTo(0, 1);
    ctx.bezierCurveTo(-10, 4, -18, 8, -23, 12);
    ctx.bezierCurveTo(-19, 19, -8, 17, 1, 3);
    ctx.closePath();
    ctx.fill();

    // Fine anime fin rays
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-2, -1);
    ctx.lineTo(-17, -10);
    ctx.moveTo(-2, 1);
    ctx.lineTo(-17, 9);
    ctx.stroke();
    ctx.restore();
  }

  private drawDorsalFin(ctx: CanvasRenderingContext2D, p: SenshiProfile, finWag: number): void {
    ctx.save();
    ctx.translate(-2, -16);
    ctx.rotate(finWag * 0.45);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;

    if (p.accessory === 'cat-moon') {
      // Cute pointed cat-ear dorsal nubs for Luna
      ctx.fillStyle = p.hairMain;
      ctx.beginPath();
      ctx.moveTo(4, 3);
      ctx.lineTo(10, -11);
      ctx.lineTo(16, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#d65a96';
      ctx.beginPath();
      ctx.moveTo(7, 2);
      ctx.lineTo(10, -6);
      ctx.lineTo(13, 3);
      ctx.closePath();
      ctx.fill();
    } else if (p.accessory === 'tuxedo-rose') {
      // Dapper miniature top-hat crest
      ctx.fillStyle = '#1b1a2b';
      ctx.beginPath();
      ctx.roundRect(-3, -12, 15, 13, 2);
      ctx.fill();
      ctx.stroke();
      // Hat brim
      ctx.beginPath();
      ctx.roundRect(-8, -1, 25, 4, 2);
      ctx.fill();
      ctx.stroke();
      // Red ribbon band
      ctx.fillStyle = p.bow;
      ctx.fillRect(-2, -4, 13, 3);
    } else {
      ctx.fillStyle = p.collar;
      ctx.beginPath();
      ctx.moveTo(9, 3);
      ctx.bezierCurveTo(3, -12, -12, -14, -17, -3);
      ctx.quadraticCurveTo(-8, 4, 9, 3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawFishBody(ctx: CanvasRenderingContext2D, p: SenshiProfile): void {
    ctx.save();
    // Base body silhouette
    ctx.fillStyle = p.bodyMain;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(25, 1);
    ctx.bezierCurveTo(23, -14, 6, -20, -11, -14);
    ctx.bezierCurveTo(-20, -10, -24, -4, -24, 0);
    ctx.bezierCurveTo(-24, 5, -19, 11, -10, 14);
    ctx.bezierCurveTo(7, 19, 23, 13, 25, 1);
    ctx.closePath();
    ctx.fill();

    // Clip inside body for clean 2-tone cel shadow & belly highlight
    ctx.save();
    ctx.clip();

    // Lower cel shadow band
    ctx.fillStyle = p.bodyShadow;
    ctx.beginPath();
    ctx.ellipse(-2, 13, 28, 12, -0.05, 0, Math.PI * 2);
    ctx.fill();

    // Crisp upper cel highlight arc
    ctx.fillStyle = p.belly;
    ctx.globalAlpha = 0.72;
    ctx.beginPath();
    ctx.ellipse(3, -11, 17, 6, 0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Crisp outer ink line on top of clipped fills
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Tiny cute anime mouth
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(22, 4);
    ctx.quadraticCurveTo(19, 7, 16, 5);
    ctx.stroke();
    ctx.restore();
  }

  private drawSailorCollarAndBow(ctx: CanvasRenderingContext2D, p: SenshiProfile): void {
    ctx.save();
    // Sailor fuku collar stripe behind cheek
    ctx.fillStyle = p.collar;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(6, -15);
    ctx.quadraticCurveTo(-1, -4, 3, 13);
    ctx.lineTo(-5, 13);
    ctx.quadraticCurveTo(-9, -4, -2, -15);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Signature white double stripe on collar (except Tuxedo Mask lapel)
    if (p.id !== 'tuxedo' && p.id !== 'luna') {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(1, -13);
      ctx.quadraticCurveTo(-4, -3, -1, 11);
      ctx.stroke();
    }

    // Iconic sailor ribbon bow (or golden bell for Luna)
    if (p.id === 'luna') {
      ctx.fillStyle = p.bow;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(4, 11, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.translate(4, 9);
      ctx.fillStyle = p.bow;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;

      // Left and right bow wings
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-7, -4);
      ctx.lineTo(-7, 4);
      ctx.closePath();
      ctx.moveTo(0, 0);
      ctx.lineTo(7, -4);
      ctx.lineTo(7, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Bow knot & highlight
      ctx.fillStyle = p.bowHighlight;
      ctx.beginPath();
      ctx.arc(0, 0, 2.7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawFrontAccessory(
    ctx: CanvasRenderingContext2D,
    p: SenshiProfile,
    wag: number,
  ): void {
    ctx.save();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;

    // Hair bangs framing the forehead
    if (p.id !== 'luna' && p.id !== 'tuxedo') {
      ctx.fillStyle = p.hairMain;
      ctx.beginPath();
      ctx.moveTo(15, -13);
      ctx.quadraticCurveTo(8, -19, -2, -16);
      ctx.quadraticCurveTo(-4, -9, 2, -6);
      ctx.quadraticCurveTo(7, -11, 12, -10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Golden crescent moon mark on forehead (Usagi, Chibiusa, Luna)
    if (p.hasCrescent) {
      ctx.fillStyle = '#ffe36e';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(14.5, -8.5, 3.2, 0.5, Math.PI * 1.6);
      ctx.arc(16, -9.2, 2.4, Math.PI * 1.5, 0.55, true);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    switch (p.accessory) {
      case 'odango-twins':
      case 'chibi-cones': {
        // Iconic odango hair buns on top of head!
        ctx.fillStyle = p.hairMain;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2;
        if (p.accessory === 'chibi-cones') {
          ctx.beginPath();
          ctx.moveTo(0, -15);
          ctx.lineTo(-4, -27);
          ctx.lineTo(6, -16);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(2, -19, 6.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          // Red odango jewel ornament
          ctx.fillStyle = '#ff3d63';
          ctx.beginPath();
          ctx.arc(2, -19, 2.6, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
      case 'big-red-bow': {
        // Sailor Venus's signature oversized red hair-bow!
        ctx.save();
        ctx.translate(0, -18);
        ctx.rotate(-0.12 + wag * 0.12);
        ctx.fillStyle = '#e8294c';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-10, -6);
        ctx.lineTo(-9, 5);
        ctx.closePath();
        ctx.moveTo(0, 0);
        ctx.lineTo(10, -5);
        ctx.lineTo(9, 6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ff7b93';
        ctx.beginPath();
        ctx.arc(0, 0, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        break;
      }
      case 'ponytail-rose': {
        // Sailor Jupiter's wavy ponytail + green hairband & pink rosebud
        ctx.save();
        ctx.translate(-3, -15);
        ctx.rotate(wag * 0.45);
        ctx.fillStyle = p.hairMain;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(-12, -12, -26, -6, -32, 4);
        ctx.bezierCurveTo(-20, 7, -10, 4, 0, 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        // Pink rose hair ornament
        ctx.fillStyle = '#ff6aa8';
        ctx.beginPath();
        ctx.arc(-1, -15, 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        break;
      }
      case 'bob-visor': {
        // Mercury's sleek blue visor glint over eye
        ctx.save();
        ctx.fillStyle = 'rgba(110, 232, 255, 0.42)';
        ctx.strokeStyle = '#7bf0ff';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.roundRect(7, -9, 13, 8, 3);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        break;
      }
      case 'cat-moon': {
        // Subtle cat whiskers on Luna
        ctx.strokeStyle = '#a896d6';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(15, 2);
        ctx.lineTo(7, 1);
        ctx.moveTo(15, 5);
        ctx.lineTo(7, 6);
        ctx.stroke();
        break;
      }
      case 'tuxedo-rose': {
        // White domino eye mask + tiny red rose
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(8, -8, 12, 7, 3);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#e62246';
        ctx.beginPath();
        ctx.arc(8, 10, 3.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        break;
      }
      case 'garnet-veil': {
        // Pluto's garnet orb accent
        ctx.fillStyle = '#b8254f';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, -16, 3.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        break;
      }
      default:
        break;
    }

    ctx.restore();
  }

  private drawAnimeEye(ctx: CanvasRenderingContext2D, fish: FishEntity, time: number): void {
    const p = fish.profile;
    const eyeX = 13.5;
    const eyeY = -3.2;

    ctx.save();

    if (fish.eatHappyTimer > 0) {
      // Happy curved anime smile eye (^ ^) + pink cheek blush!
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(eyeX, eyeY + 2, 4.4, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();

      // Rosy anime cheek blush
      ctx.fillStyle = 'rgba(255, 118, 174, 0.58)';
      ctx.beginPath();
      ctx.ellipse(eyeX - 3, eyeY + 7.5, 4.5, 2.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    // Sclera (white of eye)
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.ellipse(eyeX, eyeY, 4.8, 5.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Rich 80s anime iris gradient
    const irisGrad = ctx.createLinearGradient(eyeX, eyeY - 4, eyeX, eyeY + 4);
    irisGrad.addColorStop(0, p.eyeIris);
    irisGrad.addColorStop(1, p.eyeHighlight);
    ctx.fillStyle = irisGrad;
    ctx.beginPath();
    ctx.ellipse(eyeX + 0.6, eyeY + 0.2, 3.4, 4.1, 0, 0, Math.PI * 2);
    ctx.fill();

    // Deep pupil
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.ellipse(eyeX + 0.8, eyeY + 0.3, 1.8, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Iconic 80s anime big & tiny white catchlights
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(eyeX - 0.6, eyeY - 1.8, 1.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(eyeX + 2.0, eyeY + 1.8, 0.85, 0, Math.PI * 2);
    ctx.fill();

    // Extra excited star glint in eye when chasing food!
    if (fish.mode === 'seeking') {
      ctx.fillStyle = '#fff5a8';
      const sparkleSize = 2.6 + Math.sin(time * 12) * 0.6;
      this.drawFourPointStar(ctx, eyeX + 1.6, eyeY - 1.4, sparkleSize);
    }

    // Thick upper anime eyelash
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(eyeX, eyeY, 5.2, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();

    // Tiny soft blush
    ctx.fillStyle = 'rgba(255, 130, 180, 0.32)';
    ctx.beginPath();
    ctx.ellipse(eyeX - 4, eyeY + 7, 3.5, 1.8, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  private drawBubbles(ctx: CanvasRenderingContext2D, world: TankWorld): void {
    ctx.save();
    for (const b of world.bubbles) {
      ctx.globalAlpha = b.alpha;
      ctx.fillStyle = 'rgba(182, 244, 255, 0.24)';
      ctx.strokeStyle = 'rgba(225, 252, 255, 0.88)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Crescent highlight on bubble
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(b.x - b.radius * 0.34, b.y - b.radius * 0.34, Math.max(1, b.radius * 0.26), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawRipples(ctx: CanvasRenderingContext2D, world: TankWorld): void {
    ctx.save();
    for (const r of world.ripples) {
      const alpha = r.life / r.maxLife;
      ctx.globalAlpha = alpha * 0.72;
      ctx.strokeStyle = '#d4f9ff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(r.x, r.y, r.radius, r.radius * 0.32, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawSparkles(ctx: CanvasRenderingContext2D, world: TankWorld): void {
    ctx.save();
    for (const s of world.sparkles) {
      const alpha = Math.max(0, s.life / s.maxLife);
      ctx.globalAlpha = alpha;
      if (s.kind === 'ring') {
        ctx.strokeStyle = s.color;
        ctx.lineWidth = 3 * alpha;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.stroke();
      } else if (s.kind === 'crumb') {
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * alpha, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = s.color;
        this.drawFourPointStar(ctx, s.x, s.y, s.size * (0.5 + 0.5 * alpha));
      }
    }
    ctx.restore();
  }

  private drawEmotes(ctx: CanvasRenderingContext2D, world: TankWorld): void {
    ctx.save();
    ctx.font = '800 17px "Trebuchet MS", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const e of world.emotes) {
      const alpha = Math.min(1, (e.life / e.maxLife) * 1.4);
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      ctx.strokeText(e.text, e.x, e.y);
      ctx.fillStyle = e.color;
      ctx.fillText(e.text, e.x, e.y);
    }
    ctx.restore();
  }

  private drawWaterSurface(
    ctx: CanvasRenderingContext2D,
    width: number,
    surfaceY: number,
    time: number,
  ): void {
    ctx.save();
    // Bright cel-shaded water meniscus ribbon
    ctx.strokeStyle = '#dffbff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let x = 0; x <= width; x += 18) {
      const wave =
        Math.sin(x * 0.022 + time * 2.1) * 3.2 + Math.cos(x * 0.045 - time * 1.6) * 1.6;
      const y = surfaceY + wave;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Soft pastel highlight line right below meniscus
    ctx.strokeStyle = 'rgba(255, 200, 232, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x <= width; x += 24) {
      const wave =
        Math.sin(x * 0.022 + time * 2.1) * 3.2 + Math.cos(x * 0.045 - time * 1.6) * 1.6;
      const y = surfaceY + 5 + wave;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
  }

  private drawRetroAnimeOverlay(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
  ): void {
    // 1. Subtle warm vignette for 80s cel-animation framing
    const vig = ctx.createRadialGradient(
      width * 0.5,
      height * 0.45,
      Math.min(width, height) * 0.34,
      width * 0.5,
      height * 0.5,
      Math.max(width, height) * 0.78,
    );
    vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vig.addColorStop(1, 'rgba(14, 7, 28, 0.32)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, width, height);

    // 2. Cached ultra-subtle 80s cel film grain / scanline texture
    if (!this.grainPattern) {
      this.grainPattern = this.createGrainPattern(ctx);
    }
    if (this.grainPattern) {
      ctx.save();
      ctx.globalAlpha = 0.06;
      ctx.fillStyle = this.grainPattern;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
    }
  }

  private createGrainPattern(ctx: CanvasRenderingContext2D): CanvasPattern | null {
    const tile = document.createElement('canvas');
    tile.width = 96;
    tile.height = 96;
    const tctx = tile.getContext('2d');
    if (!tctx) return null;

    const img = tctx.createImageData(tile.width, tile.height);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = Math.random() > 0.5 ? 255 : 16;
      img.data[i] = v;
      img.data[i + 1] = v;
      img.data[i + 2] = v;
      img.data[i + 3] = Math.floor(Math.random() * 65);
    }
    tctx.putImageData(img, 0, 0);

    // Delicate 80s CRT/cel horizontal lines
    tctx.fillStyle = 'rgba(18, 10, 34, 0.38)';
    for (let y = 0; y < tile.height; y += 3) {
      tctx.fillRect(0, y, tile.width, 1);
    }

    return ctx.createPattern(tile, 'repeat');
  }

  private drawFourPointStar(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    radius: number,
  ): void {
    const inner = radius * 0.28;
    ctx.beginPath();
    ctx.moveTo(x, y - radius);
    ctx.quadraticCurveTo(x + inner, y - inner, x + radius, y);
    ctx.quadraticCurveTo(x + inner, y + inner, x, y + radius);
    ctx.quadraticCurveTo(x - inner, y + inner, x - radius, y);
    ctx.quadraticCurveTo(x - inner, y - inner, x, y - radius);
    ctx.closePath();
    ctx.fill();
  }

  private drawFivePointStar(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    outerR: number,
    innerR: number,
  ): void {
    ctx.beginPath();
    for (let i = 0; i < 10; i += 1) {
      const r = i % 2 === 0 ? outerR : innerR;
      const angle = (i * Math.PI) / 5 - Math.PI / 2;
      const x = cx + Math.cos(angle) * r;
      const y = cy + Math.sin(angle) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
  }
}
