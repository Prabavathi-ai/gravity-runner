export const CONFIG = {
  // Virtual logical resolution (scaled responsively to fit viewport)
  VIRTUAL_WIDTH: 960,
  VIRTUAL_HEIGHT: 540,

  // Physics constants
  GRAVITY: 1800, // px/s^2
  MAX_FALL_SPEED: 900,
  RUN_SPEED: 320,

  // Player defaults
  PLAYER_WIDTH: 36,
  PLAYER_HEIGHT: 48,

  // Game states
  STATES: {
    MENU: 'MENU',
    PLAYING: 'PLAYING',
    PAUSED: 'PAUSED',
    GAME_OVER: 'GAME_OVER',
  },

  // Futuristic Space & Neon Colors
  COLORS: {
    BACKGROUND_TOP: '#050816',
    BACKGROUND_BOTTOM: '#0b1026',
    PLAYER: '#00f3ff',
    PLAYER_GLOW: 'rgba(0, 243, 255, 0.75)',
    PLATFORM_BLUE: '#00f3ff',
    PLATFORM_PURPLE: '#b829ff',
    PLATFORM_FILL: '#111833',
    HAZARD: '#ff2a6d',
  },
};
