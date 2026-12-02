import './style.css';
import { AnimeTankRenderer } from './renderer';
import {
  addFish,
  addFood,
  createTankWorld,
  resizeTankWorld,
  spawnTapRipple,
  stepTankWorld,
} from './simulation';

const app = document.querySelector<HTMLElement>('#app');
if (app === null) throw new Error('Missing #app in index.html');

app.innerHTML = `
  <section class="tank-shell" aria-label="80s Anime Sailor Senshi Fishtank">
    <div class="tank-viewport">
      <canvas id="tank-canvas"></canvas>
      <div class="tank-glass-glare"></div>

      <div class="tank-title-tag">
        <span class="tank-title-moon" aria-hidden="true">☾</span>
        <span class="tank-title-text">Moonlight Tank</span>
        <span class="tank-count-pill" id="fish-count">3 fish</span>
      </div>

      <div class="hud-dock">
        <div class="toast-banner" id="toast-banner" role="status" aria-live="polite"></div>
        <div class="hud-bar">
          <button type="button" class="anime-btn anime-btn-fish" id="add-fish-btn">
            <span class="btn-icon" aria-hidden="true">✦</span>
            <span>Add fish</span>
          </button>
          <button type="button" class="anime-btn anime-btn-food" id="add-food-btn">
            <span class="btn-icon" aria-hidden="true">★</span>
            <span>Add food</span>
          </button>
        </div>
      </div>
    </div>
  </section>
`;

const canvas = document.querySelector<HTMLCanvasElement>('#tank-canvas');
const viewport = document.querySelector<HTMLElement>('.tank-viewport');
const addFishBtn = document.querySelector<HTMLButtonElement>('#add-fish-btn');
const addFoodBtn = document.querySelector<HTMLButtonElement>('#add-food-btn');
const fishCountEl = document.querySelector<HTMLElement>('#fish-count');
const toastBanner = document.querySelector<HTMLElement>('#toast-banner');

if (!canvas || !viewport || !addFishBtn || !addFoodBtn || !fishCountEl || !toastBanner) {
  throw new Error('Failed to initialize aquarium UI elements.');
}

const ctx = canvas.getContext('2d');
if (!ctx) throw new Error('2D canvas context unavailable.');

const rect = viewport.getBoundingClientRect();
const world = createTankWorld(Math.max(320, rect.width), Math.max(280, rect.height));
const renderer = new AnimeTankRenderer();

let dpr = Math.min(window.devicePixelRatio || 1, 2);
let toastTimer: number | undefined;

function syncCanvasSize(): void {
  const bounds = viewport!.getBoundingClientRect();
  const w = Math.max(320, Math.round(bounds.width));
  const h = Math.max(280, Math.round(bounds.height));
  dpr = Math.min(window.devicePixelRatio || 1, 2);

  canvas!.width = Math.round(w * dpr);
  canvas!.height = Math.round(h * dpr);
  resizeTankWorld(world, w, h);
}

function updateFishCount(): void {
  const count = world.fishes.length;
  fishCountEl!.textContent = `${count} fish`;
}

function showToast(message: string): void {
  toastBanner!.textContent = message;
  toastBanner!.classList.add('visible');
  if (toastTimer !== undefined) {
    window.clearTimeout(toastTimer);
  }
  toastTimer = window.setTimeout(() => {
    toastBanner!.classList.remove('visible');
  }, 2400);
}

syncCanvasSize();
updateFishCount();

const resizeObserver = new ResizeObserver(() => {
  syncCanvasSize();
});
resizeObserver.observe(viewport);

addFishBtn.addEventListener('click', () => {
  const fish = addFish(world);
  updateFishCount();
  showToast(`✦ ${fish.profile.name} (${fish.profile.title}) joined!`);
});

addFoodBtn.addEventListener('click', () => {
  addFood(world);
  showToast('★ Star flakes dropped — everyone is swimming over!');
});

canvas.addEventListener('click', (event) => {
  const bounds = canvas.getBoundingClientRect();
  const x = event.clientX - bounds.left;
  const y = event.clientY - bounds.top;
  spawnTapRipple(world, x, y);
});

let lastTime = performance.now();

function tick(now: number): void {
  const dt = (now - lastTime) / 1000;
  lastTime = now;

  stepTankWorld(world, dt);

  ctx!.save();
  ctx!.scale(dpr, dpr);
  renderer.render(ctx!, world);
  ctx!.restore();

  requestAnimationFrame(tick);
}

requestAnimationFrame(tick);
