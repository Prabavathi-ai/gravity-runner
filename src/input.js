export class InputHandler {
  constructor() {
    this.keys = new Set();
    this.justPressed = new Set();
    this._pointerJustPressed = false;

    this._onKeyDown = this._onKeyDown.bind(this);
    this._onKeyUp = this._onKeyUp.bind(this);
    this._onPointerDown = this._onPointerDown.bind(this);

    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    window.addEventListener('pointerdown', this._onPointerDown);
  }

  _onKeyDown(event) {
    if (['Space', 'ArrowUp', 'ArrowDown'].includes(event.code)) {
      event.preventDefault();
    }
    if (!this.keys.has(event.code)) {
      this.justPressed.add(event.code);
    }
    this.keys.add(event.code);
  }

  _onKeyUp(event) {
    this.keys.delete(event.code);
  }

  _onPointerDown() {
    this._pointerJustPressed = true;
  }

  isFlipTriggered() {
    return this.justPressed.has('Space') || this._pointerJustPressed;
  }

  getGravityDirectionInput() {
    if (this.justPressed.has('ArrowDown') || this.justPressed.has('KeyS')) return 'down';
    if (this.justPressed.has('ArrowUp') || this.justPressed.has('KeyW')) return 'up';
    if (this.justPressed.has('ArrowLeft') || this.justPressed.has('KeyA')) return 'left';
    if (this.justPressed.has('ArrowRight') || this.justPressed.has('KeyD')) return 'right';
    return null;
  }

  isPauseTriggered() {
    return this.justPressed.has('Escape') || this.justPressed.has('KeyP');
  }

  isDashTriggered() {
    return (
      this.justPressed.has('ShiftLeft') ||
      this.justPressed.has('ShiftRight') ||
      this.justPressed.has('KeyE') ||
      this.justPressed.has('KeyX')
    );
  }

  isTimeSlowHeld() {
    return this.keys.has('KeyQ') || this.keys.has('KeyT') || this.keys.has('KeyF');
  }

  getMoveDirection() {
    let dir = 0;
    if (this.keys.has('ArrowLeft') || this.keys.has('KeyA')) dir -= 1;
    if (this.keys.has('ArrowRight') || this.keys.has('KeyD')) dir += 1;
    return dir;
  }

  endFrame() {
    this.justPressed.clear();
    this._pointerJustPressed = false;
  }

  destroy() {
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
    window.removeEventListener('pointerdown', this._onPointerDown);
  }
}
