import { AudioEngine } from './audio.js';
import { CONFIG } from './config.js';
import { InputHandler } from './input.js';
import { LEVELS, LevelManager } from './levels.js';
import { BackgroundParticles } from './particles.js';
import { Player } from './player.js';
import { Renderer } from './renderer.js';

class Game {
  constructor() {
    this.canvas = document.getElementById('game-canvas');
    this.hud = document.getElementById('hud');
    this.hudLevel = document.getElementById('hud-level');
    this.hudScore = document.getElementById('hud-score');
    this.hudEnergy = document.getElementById('hud-energy');
    this.hudCrystals = document.getElementById('hud-crystals');
    this.hudTimer = document.getElementById('hud-timer');
    this.hudHealth = document.getElementById('hud-health');
    this.hudGravity = document.getElementById('hud-gravity');
    this.finalScore = document.getElementById('final-score');
    this.victoryScore = document.getElementById('victory-score');
    this.menuOverlay = document.getElementById('menu-overlay');
    this.pauseOverlay = document.getElementById('pause-overlay');
    this.gameoverOverlay = document.getElementById('gameover-overlay');
    this.victoryOverlay = document.getElementById('victory-overlay');
    this.startBtn = document.getElementById('start-btn');
    this.retryBtn = document.getElementById('retry-btn');
    this.playAgainBtn = document.getElementById('play-again-btn');
    this.levelSelectEl = document.getElementById('level-select');

    this.progress = this._loadProgress();
    this._renderLevelSelect();
    this.soundEnabled = true;
    this.shakeEnabled = true;
    this._setupMenuPanels();
    this._setupMobileControls();

    this.score = 0;
    this.shakeTimer = 0;

    // Time-Slow ability state
    this.timeEnergy = 100;
    this.timeSlowActive = false;
    this.audio = new AudioEngine();

    // HUD tracking state
    this.elapsedTime = 0;
    this.health = 3;

    // Smooth camera offset
    this.camX = 0;
    this.camY = 0;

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

    if (this.retryBtn) {
      this.retryBtn.addEventListener('click', () => this.restart());
    }
    if (this.playAgainBtn) {
      this.playAgainBtn.addEventListener('click', () => this.playAgain());
    }
    const gameOverRestartBtn = document.getElementById('gameover-restart-btn');
    if (gameOverRestartBtn) {
      gameOverRestartBtn.addEventListener('click', () => {
        const level = this.levels.loadLevel(this.levels.currentIndex);
        this.player.reset(level.spawn.x, level.spawn.y);
        this.setState(CONFIG.STATES.PLAYING);
      });
    }
    const resumeBtn = document.getElementById('resume-btn');
    if (resumeBtn) {
      resumeBtn.addEventListener('click', () => this.setState(CONFIG.STATES.PLAYING));
    }
    const restartLevelBtn = document.getElementById('restart-level-btn');
    if (restartLevelBtn) {
      restartLevelBtn.addEventListener('click', () => {
        const level = this.levels.loadLevel(this.levels.currentIndex);
        this.player.reset(level.spawn.x, level.spawn.y);
        this.setState(CONFIG.STATES.PLAYING);
      });
    }
    const fullscreenBtn = document.getElementById('fullscreen-btn');
    if (fullscreenBtn) {
      fullscreenBtn.addEventListener('click', () => {
        if (!document.fullscreenElement) {
          document.documentElement.requestFullscreen?.().catch(() => {});
        } else {
          document.exitFullscreen?.().catch(() => {});
        }
      });
    }
    const mainMenuBtn = document.getElementById('main-menu-btn');
    if (mainMenuBtn) {
      mainMenuBtn.addEventListener('click', () => this.setState(CONFIG.STATES.MENU));
    }

    this.loop = this.loop.bind(this);
  }

  playAgain() {
    this.score = 0;
    if (this.hudScore) this.hudScore.textContent = '0000';
    if (this.hudLevel) this.hudLevel.textContent = '01';
    const level = this.levels.loadLevel(0);
    this.player.reset(level.spawn.x, level.spawn.y);
    this.setState(CONFIG.STATES.PLAYING);
  }

  _setupMobileControls() {
    this.mobileControls = document.getElementById('mobile-controls');
    document.querySelectorAll('.touch-btn[data-dir]').forEach((btn) => {
      btn.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        if (this.state === CONFIG.STATES.PLAYING) {
          if (this.player.setGravityDirection(btn.dataset.dir)) {
            this.audio.playFlip();
          }
        }
      });
    });
    const touchFlip = document.getElementById('touch-flip');
    if (touchFlip) {
      touchFlip.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        if (this.state === CONFIG.STATES.PLAYING && this.player.flipGravity()) {
          this.audio.playFlip();
        }
      });
    }
    const touchDash = document.getElementById('touch-dash');
    if (touchDash) {
      touchDash.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        if (this.state === CONFIG.STATES.PLAYING && this.player.triggerDash()) {
          this.audio.playDash();
        }
      });
    }
  }

  _setupMenuPanels() {
    const mainCard = document.getElementById('menu-main');
    const subPanels = document.querySelectorAll('.sub-panel');
    document.querySelectorAll('[data-panel]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (mainCard) mainCard.classList.add('hidden');
        subPanels.forEach((p) => p.classList.add('hidden'));
        const target = document.getElementById(btn.dataset.panel);
        if (target) target.classList.remove('hidden');
      });
    });
    document.querySelectorAll('.back-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        subPanels.forEach((p) => p.classList.add('hidden'));
        if (mainCard) mainCard.classList.remove('hidden');
      });
    });
    const soundToggle = document.getElementById('toggle-sound');
    if (soundToggle) {
      soundToggle.addEventListener('change', (e) => {
        this.soundEnabled = e.target.checked;
        this.audio.setMuted(!e.target.checked);
      });
    }
    const volumeSlider = document.getElementById('volume-slider');
    if (volumeSlider) {
      volumeSlider.addEventListener('input', (e) => {
        this.audio.setVolume(Number(e.target.value) / 100);
      });
    }
    const shakeToggle = document.getElementById('toggle-shake');
    if (shakeToggle) {
      shakeToggle.addEventListener('change', (e) => {
        this.shakeEnabled = e.target.checked;
      });
    }
  }

  _loadProgress() {
    try {
      const raw = localStorage.getItem('gravity_runner_progress');
      if (raw) return JSON.parse(raw);
    } catch {
      // Ignore storage errors
    }
    return { unlockedLevel: 1, bestScores: {}, collectedCrystals: {} };
  }

  _saveProgress() {
    try {
      localStorage.setItem('gravity_runner_progress', JSON.stringify(this.progress));
    } catch {
      // Ignore storage errors
    }
  }

  _renderLevelSelect() {
    if (!this.levelSelectEl) return;
    this.levelSelectEl.innerHTML = '';
    LEVELS.forEach((lvl, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'level-btn';
      btn.textContent = String(lvl.id).padStart(2, '0');
      const unlocked = lvl.id <= this.progress.unlockedLevel;
      btn.disabled = !unlocked;
      const best = this.progress.bestScores[lvl.id] ?? 0;
      btn.title = unlocked ? `${lvl.name} — Best: ${best}` : `${lvl.name} (Locked)`;
      btn.addEventListener('click', () => {
        if (!unlocked) return;
        this.score = 0;
        if (this.hudScore) this.hudScore.textContent = '0000';
        if (this.hudLevel) this.hudLevel.textContent = String(lvl.id).padStart(2, '0');
        const loaded = this.levels.loadLevel(idx);
        this.player.reset(loaded.spawn.x, loaded.spawn.y);
        this.setState(CONFIG.STATES.PLAYING);
      });
      this.levelSelectEl.appendChild(btn);
    });
  }

  _playTimeTone(active) {
    this.audio.playTimeSlow(active);
  }

  restart() {
    const spawn = this.levels.activeSpawn || this.levels.getCurrentLevel().spawn;
    this.player.reset(spawn.x, spawn.y);
    this.setState(CONFIG.STATES.PLAYING);
  }

  start() {
    this.lastTime = performance.now();
    requestAnimationFrame(this.loop);
  }

  setState(newState) {
    this.state = newState;
    const isPlaying = newState === CONFIG.STATES.PLAYING;
    const isPaused = newState === CONFIG.STATES.PAUSED;
    const isGameOver = newState === CONFIG.STATES.GAME_OVER;
    const isVictory = newState === 'VICTORY';

    this.hud.classList.toggle('hidden', !isPlaying && !isPaused);
    if (this.mobileControls) {
      this.mobileControls.classList.toggle('hidden', !isPlaying);
    }
    this.menuOverlay.classList.toggle('hidden', newState !== CONFIG.STATES.MENU);
    this.pauseOverlay.classList.toggle('hidden', !isPaused);
    if (this.gameoverOverlay) {
      this.gameoverOverlay.classList.toggle('hidden', !isGameOver);
    }
    if (this.victoryOverlay) {
      this.victoryOverlay.classList.toggle('hidden', !isVictory);
    }
    if (isGameOver && this.finalScore) {
      this.finalScore.textContent = String(this.score).padStart(4, '0');
    }
    if (isVictory) {
      if (this.victoryScore) {
        this.victoryScore.textContent = String(this.score).padStart(4, '0');
      }
      const vt = document.getElementById('victory-time');
      if (vt) {
        const mins = Math.floor(this.elapsedTime / 60);
        const secs = Math.floor(this.elapsedTime % 60);
        vt.textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
      }
      const vc = document.getElementById('victory-crystals');
      const vr = document.getElementById('victory-rating');
      const level = this.levels.getCurrentLevel();
      const totalCrystals = (level.crystals || []).length;
      const foundCrystals = (level.crystals || []).filter((c) => c.collected).length;
      if (vc) vc.textContent = `${foundCrystals}/${totalCrystals}`;
      if (vr) {
        const ratio = totalCrystals > 0 ? foundCrystals / totalCrystals : 1;
        vr.textContent = ratio >= 1 ? 'S' : ratio >= 0.75 ? 'A' : ratio >= 0.5 ? 'B' : 'C';
      }
    }
  }

  update(dt) {
    if (this.state !== CONFIG.STATES.PAUSED) {
      this.particles.update(dt);
    }

    if (this.state === CONFIG.STATES.MENU) {
      if (this.input.isFlipTriggered()) {
        this.audio.startMusic();
        this.setState(CONFIG.STATES.PLAYING);
      }
      return;
    }

    if (this.state === CONFIG.STATES.PLAYING) {
      this.audio.startMusic();
      if (this.input.isPauseTriggered()) {
        this.setState(CONFIG.STATES.PAUSED);
        return;
      }

      const dirInput = this.input.getGravityDirectionInput();
      if (dirInput) {
        if (this.player.setGravityDirection(dirInput)) this.audio.playFlip();
      } else if (this.input.isFlipTriggered()) {
        if (this.player.flipGravity()) this.audio.playFlip();
      }
      if (this.input.isDashTriggered()) {
        if (this.player.triggerDash()) this.audio.playDash();
      }

      // Time-Slow ability (slows world to 0.35x while player stays 1.0x responsive)
      const wantSlow = this.input.isTimeSlowHeld() && this.timeEnergy > 1;
      if (wantSlow !== this.timeSlowActive) {
        this.timeSlowActive = wantSlow;
        this._playTimeTone(wantSlow);
      }
      if (this.timeSlowActive) {
        this.timeEnergy = Math.max(0, this.timeEnergy - 32 * dt);
        if (this.timeEnergy === 0) {
          this.timeSlowActive = false;
          this._playTimeTone(false);
        }
      } else {
        this.timeEnergy = Math.min(100, this.timeEnergy + 18 * dt);
      }
      if (this.hudEnergy) {
        this.hudEnergy.style.width = `${this.timeEnergy}%`;
      }

      const worldDt = this.timeSlowActive ? dt * 0.35 : dt;
      this.levels.update(worldDt);
      this.levels.updateInteractives(this.player, worldDt);
      const currentLevel = this.levels.getCurrentLevel();
      const activePlatforms = this.levels.getActivePlatforms();
      this.player.applyGravityZones(currentLevel.gravityZones || [], dt);
      this.player.update(dt, activePlatforms);
      this.levels.checkCheckpoints(this.player);

      const gained = this.levels.checkCrystalCollection(this.player);
      if (gained > 0) {
        this.score += gained;
        this.audio.playCrystal(gained >= 250);
        if (this.hudScore) {
          this.hudScore.textContent = String(this.score).padStart(4, '0');
        }
      }

      // Live HUD updates (timer, crystals, health, gravity direction)
      this.elapsedTime += dt;
      if (this.hudTimer) {
        const mins = Math.floor(this.elapsedTime / 60);
        const secs = Math.floor(this.elapsedTime % 60);
        this.hudTimer.textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
      }
      if (this.hudCrystals) {
        const list = currentLevel.crystals || [];
        const found = list.filter((c) => c.collected).length;
        this.hudCrystals.textContent = `${found}/${list.length}`;
      }
      if (this.hudHealth) {
        this.hudHealth.textContent = '♥'.repeat(Math.max(0, this.health));
      }
      if (this.hudGravity) {
        const arrows = { down: '↓', up: '↑', left: '←', right: '→' };
        this.hudGravity.textContent = arrows[this.player.gravityDir] || '↓';
      }

      const hitHazard = this.levels.checkHazardCollision(this.player);
      if (hitHazard) {
        this.audio.playDamage();
        if (this.shakeEnabled) this.shakeTimer = 0.25;
        this.setState(CONFIG.STATES.GAME_OVER);
      } else if (this.levels.checkPortalReached(this.player)) {
        this.score += 500;
        this.audio.playVictory();
        if (this.hudScore) {
          this.hudScore.textContent = String(this.score).padStart(4, '0');
        }

        // Save best score, crystal count & unlock next level
        const levelId = currentLevel.id;
        const crystalCount = (currentLevel.crystals || []).filter((c) => c.collected).length;
        this.progress.bestScores[levelId] = Math.max(this.progress.bestScores[levelId] || 0, this.score);
        this.progress.collectedCrystals[levelId] = Math.max(this.progress.collectedCrystals[levelId] || 0, crystalCount);
        if (levelId < LEVELS.length) {
          this.progress.unlockedLevel = Math.max(this.progress.unlockedLevel, levelId + 1);
        }
        this._saveProgress();
        this._renderLevelSelect();

        if (currentLevel.isFinal) {
          this.setState('VICTORY');
        } else {
          const nextIndex = (this.levels.currentIndex + 1) % LEVELS.length;
          const level = this.levels.loadLevel(nextIndex);
          if (this.hudLevel) {
            this.hudLevel.textContent = String(level.id).padStart(2, '0');
          }
          this.player.reset(level.spawn.x, level.spawn.y);
        }
      }
    } else if (this.state === CONFIG.STATES.PAUSED) {
      if (this.input.isPauseTriggered()) {
        this.setState(CONFIG.STATES.PLAYING);
      }
    } else if (this.state === CONFIG.STATES.GAME_OVER) {
      if (this.shakeTimer > 0) {
        this.shakeTimer = Math.max(0, this.shakeTimer - dt);
      }
      if (this.input.isFlipTriggered()) {
        this.restart();
      }
    }
  }

  render() {
    const ctx = this.renderer.ctx;
    const currentLevel = this.levels.getCurrentLevel();

    // Subtle smooth camera tracking around player position
    const targetCamX = (this.player.x + this.player.width / 2 - CONFIG.VIRTUAL_WIDTH / 2) * 0.04;
    const targetCamY = (this.player.y + this.player.height / 2 - CONFIG.VIRTUAL_HEIGHT / 2) * 0.04;
    this.camX += (targetCamX - this.camX) * 0.1;
    this.camY += (targetCamY - this.camY) * 0.1;

    ctx.save();
    ctx.translate(-this.camX, -this.camY);
    if (currentLevel.roomTilt) {
      const tilt = Math.sin(this.levels.time * 0.7) * 0.025;
      ctx.translate(CONFIG.VIRTUAL_WIDTH / 2, CONFIG.VIRTUAL_HEIGHT / 2);
      ctx.rotate(tilt);
      ctx.translate(-CONFIG.VIRTUAL_WIDTH / 2, -CONFIG.VIRTUAL_HEIGHT / 2);
    }
    if (this.shakeTimer > 0) {
      const mag = this.shakeTimer * 28;
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }
    this.renderer.clear();
    this.particles.render(ctx);

    // Lightweight dynamic environmental lighting following the player
    const lightColor =
      this.player.gravityDir === 'up' || this.player.gravityDir === 'left'
        ? 'rgba(184, 41, 255, 0.14)'
        : 'rgba(0, 243, 255, 0.14)';
    const px = this.player.x + this.player.width / 2;
    const py = this.player.y + this.player.height / 2;
    const playerLight = ctx.createRadialGradient(px, py, 16, px, py, 210);
    playerLight.addColorStop(0, lightColor);
    playerLight.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = playerLight;
    ctx.fillRect(0, 0, CONFIG.VIRTUAL_WIDTH, CONFIG.VIRTUAL_HEIGHT);

    this.levels.render(ctx);
    this.player.render(ctx, currentLevel.platforms);

    // Subtle neon vignette when Time-Slow is active
    if (this.timeSlowActive) {
      ctx.save();
      const vignette = ctx.createRadialGradient(
        CONFIG.VIRTUAL_WIDTH / 2,
        CONFIG.VIRTUAL_HEIGHT / 2,
        140,
        CONFIG.VIRTUAL_WIDTH / 2,
        CONFIG.VIRTUAL_HEIGHT / 2,
        CONFIG.VIRTUAL_WIDTH * 0.62
      );
      vignette.addColorStop(0, 'rgba(0, 243, 255, 0)');
      vignette.addColorStop(1, 'rgba(0, 243, 255, 0.22)');
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, CONFIG.VIRTUAL_WIDTH, CONFIG.VIRTUAL_HEIGHT);
      ctx.restore();
    }
    ctx.restore();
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
