import { CONFIG } from './config.js';

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.scale = 1;

    this.resize = this.resize.bind(this);
    window.addEventListener('resize', this.resize);
    this.resize();
  }

  resize() {
    const aspect = CONFIG.VIRTUAL_WIDTH / CONFIG.VIRTUAL_HEIGHT;
    const windowWidth = window.innerWidth;
    const windowHeight = window.innerHeight;

    let displayWidth = windowWidth;
    let displayHeight = displayWidth / aspect;

    if (displayHeight > windowHeight) {
      displayHeight = windowHeight;
      displayWidth = displayHeight * aspect;
    }

    const dpr = window.devicePixelRatio || 1;
    this.canvas.style.width = `${Math.floor(displayWidth)}px`;
    this.canvas.style.height = `${Math.floor(displayHeight)}px`;
    this.canvas.width = Math.floor(CONFIG.VIRTUAL_WIDTH * dpr);
    this.canvas.height = Math.floor(CONFIG.VIRTUAL_HEIGHT * dpr);

    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  clear() {
    const gradient = this.ctx.createLinearGradient(0, 0, 0, CONFIG.VIRTUAL_HEIGHT);
    gradient.addColorStop(0, CONFIG.COLORS.BACKGROUND_TOP);
    gradient.addColorStop(1, CONFIG.COLORS.BACKGROUND_BOTTOM);
    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(0, 0, CONFIG.VIRTUAL_WIDTH, CONFIG.VIRTUAL_HEIGHT);
  }

  destroy() {
    window.removeEventListener('resize', this.resize);
  }
}
