import { CONFIG } from './config.js';
import { InputHandler } from './input.js';
import { LevelManager } from './levels.js';
import { BackgroundParticles } from './particles.js';
import { Player } from './player.js';
import { Renderer } from './renderer.js';

class Game {
  constructor() {
    this.canvas = document.getElementById('game-canvas');
    this.hud = document.getElementById('hud');
    this.hudScore = document.getElementById('hud-score');
    this.menuOverlay = document.getElementById('menu-overlay');
    this.pauseOverlay = document.getElementById('pause-overlay');
    this.startBtn = document.getElementById('start-btn');

    this.score = 0;

    this.renderer = new Renderer(this.canvas);
    this.input = new InputHandler();
    this.levels = new LevelManager();
    this.particles = new BackgroundParticles(80);

    const currentLevel = this.levels.getCurrentLevel();
    this.player = new Player(currentLevel.spawn.x, currentLevel.spawn.y);

    this.state = CONFIG.STATES.MENU;
    this.lastTime = 0;

    this.startBtn.addEventListener('click', () => {
      if (this.state === CONFIG.STATES.MENU) {
        this.setState(CONFIG.STATES.PLAYING);
      }
    });

    this.loop = this.loop.bind(this);
  }

  start() {
    this.lastTime = performance.now();
    requestAnimationFrame(this.loop);
  }

  setState(newState) {
    this.state = newState;
    const isPlaying = newState === CONFIG.STATES.PLAYING;
    const isPaused = newState === CONFIG.STATES.PAUSED;

    this.hud.classList.toggle('hidden', !isPlaying && !isPaused);
    this.menuOverlay.classList.toggle('hidden', newState !== CONFIG.STATES.MENU);
    this.pauseOverlay.classList.toggle('hidden', !isPaused);
  }

  update(dt) {
    if (this.state !== CONFIG.STATES.PAUSED) {
      this.particles.update(dt);
    }

    if (this.state === CONFIG.STATES.MENU) {
      if (this.input.isFlipTriggered()) {
        this.setState(CONFIG.STATES.PLAYING);
      }
      return;
    }

    if (this.state === CONFIG.STATES.PLAYING) {
      if (this.input.isPauseTriggered()) {
        this.setState(CONFIG.STATES.PAUSED);
        return;
      }

      const dirInput = this.input.getGravityDirectionInput();
      if (dirInput) {
        this.player.setGravityDirection(dirInput);
      } else if (this.input.isFlipTriggered()) {
        this.player.flipGravity();
      }

      this.levels.update(dt);
      const currentLevel = this.levels.getCurrentLevel();
      this.player.applyGravityZones(currentLevel.gravityZones || [], dt);
      this.player.update(dt, currentLevel.platforms);

      const gained = this.levels.checkCrystalCollection(this.player);
      if (gained > 0) {
        this.score += gained;
        if (this.hudScore) {
          this.hudScore.textContent = String(this.score).padStart(4, '0');
        }
      }
    } else if (this.state === CONFIG.STATES.PAUSED) {
      if (this.input.isPauseTriggered()) {
        this.setState(CONFIG.STATES.PLAYING);
      }
    }
  }

  render() {
    this.renderer.clear();
    this.particles.render(this.renderer.ctx);
    this.levels.render(this.renderer.ctx);
    this.player.render(this.renderer.ctx, this.levels.getCurrentLevel().platforms);
  }

  loop(timestamp) {
    const dt = Math.min((timestamp - this.lastTime) / 1000, 0.05);
    this.lastTime = timestamp;

    this.update(dt);
    this.render();
    this.input.endFrame();

    requestAnimationFrame(this.loop);
  }
}

window.addEventListener('DOMContentLoaded', () => {
  const game = new Game();
  game.start();
});
