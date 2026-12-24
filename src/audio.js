export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.volume = 0.5;
    this.muted = false;
    this.musicTimer = null;
    this.musicStep = 0;
  }

  _ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : this.volume;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return true;
  }

  setVolume(val) {
    this.volume = Math.max(0, Math.min(1, val));
    if (this.masterGain) {
      this.masterGain.gain.value = this.muted ? 0 : this.volume;
    }
  }

  setMuted(flag) {
    this.muted = Boolean(flag);
    if (this.masterGain) {
      this.masterGain.gain.value = this.muted ? 0 : this.volume;
    }
  }

  _tone(freqStart, freqEnd, duration, type = 'sine', vol = 0.15, delay = 0) {
    if (this.muted || !this._ensureContext()) return;
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, t);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t + duration);
    }
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + duration);
  }

  playFlip() {
    this._tone(260, 520, 0.12, 'triangle', 0.14);
  }

  playDash() {
    this._tone(580, 140, 0.18, 'sawtooth', 0.11);
  }

  playCrystal(isSecret = false) {
    if (isSecret) {
      this._tone(660, 660, 0.14, 'sine', 0.16, 0);
      this._tone(880, 880, 0.14, 'sine', 0.16, 0.08);
      this._tone(1320, 1320, 0.25, 'triangle', 0.18, 0.16);
    } else {
      this._tone(740, 1180, 0.14, 'sine', 0.14);
    }
  }

  playCheckpoint() {
    this._tone(440, 440, 0.12, 'triangle', 0.15, 0);
    this._tone(660, 660, 0.22, 'triangle', 0.16, 0.1);
  }

  playDamage() {
    this._tone(180, 45, 0.28, 'sawtooth', 0.2);
  }

  playVictory() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => this._tone(n, n, 0.28, 'triangle', 0.16, i * 0.1));
  }

  playTimeSlow(active) {
    this._tone(active ? 420 : 200, active ? 160 : 420, 0.18, 'sine', 0.1);
  }

  startMusic() {
    if (this.musicTimer || !this._ensureContext()) return;
    const bassLine = [110, 110, 130.81, 98, 110, 110, 146.83, 130.81];
    this.musicTimer = setInterval(() => {
      if (this.muted) return;
      const freq = bassLine[this.musicStep % bassLine.length];
      this._tone(freq, freq, 0.22, 'triangle', 0.04);
      this.musicStep += 1;
    }, 320);
  }

  stopMusic() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}
