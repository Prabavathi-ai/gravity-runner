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

  // Colors
  COLORS: {
    BACKGROUND: '#121829',
    PLAYER: '#38bdf8',
    PLATFORM: '#334155',
    HAZARD: '#f43f5e',
  },
};
