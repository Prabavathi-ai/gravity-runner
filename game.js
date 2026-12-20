'use strict';
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const W = canvas.width, H = canvas.height;
const TAU = Math.PI * 2;

// ================= CONSTANTS =================
const SPEED = 3.8, G = 0.5, DT = 1 / 60;
const TOP = 30, BOT = 420, SPIKE = 22;
const FLOOR = { x: 0, y: BOT, w: W, h: H - BOT };
const CEIL  = { x: 0, y: 0,   w: W, h: TOP };
const GOAL  = { x: 760, y: TOP, w: 30, h: BOT - TOP };

// level building helpers
const F  = (x, w = 44) => ({ x, y: BOT - SPIKE, w, h: SPIKE, dir: 'up' });    // floor spike
const C  = (x, w = 44) => ({ x, y: TOP,         w, h: SPIKE, dir: 'down' });  // ceiling spike
const PU = (py, x, w = 40) => ({ x, y: py - SPIKE, w, h: SPIKE, dir: 'up' }); // spike on top of platform at y=py
const M  = (x, sp, start = TOP, h = 90) => ({ x, y: start, w: 22, h, min: TOP, max: BOT - h, sp }); // moving blocker

// ================= LEVELS (edit these!) =================
// platforms: [x, y, w, h]   coins: [x, y]
const LEVELS = [
  { name: 'First Flip', hue: 190, par: 10,
    hint: 'Press SPACE while standing to flip gravity and dodge spikes.',
    platforms: [],
    hazards: [F(250), C(450), F(620)],
    movers: [],
    coins: [[130, 400], [350, 50], [560, 400]] },

  { name: 'Moving Walls', hue: 150, par: 10,
    hint: 'Orange blockers sweep up and down. Wait for the gap, then dash!',
    platforms: [],
    hazards: [F(190), C(520)],
    movers: [M(330, 2.2, TOP), M(680, 2.6, 250)],
    coins: [[110, 400], [440, 50], [610, 400]] },

  { name: 'Sky Bridge', hue: 270, par: 12,
    hint: 'Land on the floating platform, then flip over its spikes.',
    platforms: [[260, 210, 180, 16]],
    hazards: [F(130), PU(210, 340), C(470), F(620)],
    movers: [M(560, 2.4, TOP)],
    coins: [[220, 50], [300, 195], [700, 400]] },

  { name: 'Twin Gates', hue: 30, par: 14,
    hint: 'Faster blockers and two platforms. Stay sharp.',
    platforms: [[170, 200, 120, 16], [500, 230, 120, 16]],
    hazards: [F(100), C(300), F(440), PU(230, 540), C(710)],
    movers: [M(380, 3, TOP), M(620, 3.4, 250)],
    coins: [[60, 400], [240, 185], [590, 215]] },

  { name: 'Gravity Master', hue: 330, par: 17,
    hint: 'Final challenge. Everything at once!',
    platforms: [[140, 190, 100, 16], [330, 250, 100, 16], [540, 190, 100, 16]],
    hazards: [F(80), C(250), PU(250, 355), F(470), C(560), F(680)],
    movers: [M(180, 3.6, TOP), M(420, 4, 250), M(620, 4.2, 120)],
    coins: [[190, 175], [415, 235], [590, 175]] },
];

// ================= STATE =================
let state = 'menu';            // menu | play | paused | dead | levelwin | complete
let levelIndex = 0, time = 0, score = 0, deaths = 0;
let started = false, introT = 0, flipBuf = 0, shake = 0, bgT = 0, acc = 0, last = 0;
let p, solids, hazards, movers, coins, coinsGot = 0, lastResult = null, runStars = [];
let parts = [], trail = [];
const keys = {};
const $ = id => document.getElementById(id);

let save = { t: {}, s: {} };
try { save = JSON.parse(localStorage.getItem('gravity_runner_save')) || save; } catch (e) {}
const persist = () => { try { localStorage.setItem('gravity_runner_save', JSON.stringify(save)); } catch (e) {} };

const bgStars = Array.from({ length: 80 }, () => ({ x: Math.random() * W, y: Math.random() * H, z: Math.random() * 2 + 0.3 }));

// ================= HELPERS =================
const rect = a => ({ x: a[0], y: a[1], w: a[2], h: a[3] });
const hit = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

// ================= SOUND =================
let AC = null, muted = false;
function beep(f, d = 0.1, type = 'square', v = 0.04, slide = 0) {
  if (muted) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime;
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), t + d);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(AC.destination); o.start(); o.stop(t + d);
  } catch (e) {}
}
const sfx = {
  flip: () => beep(420, 0.14, 'square', 0.04, 350),
  land: () => beep(130, 0.07, 'sine', 0.06),
  coin: () => { beep(880, 0.08, 'triangle', 0.06); setTimeout(() => beep(1320, 0.12, 'triangle', 0.06), 70); },
  die:  () => beep(260, 0.45, 'sawtooth', 0.06, -220),
  win:  () => [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => beep(f, 0.18, 'triangle', 0.06), i * 110)),
};

// ================= PARTICLES =================
function burst(x, y, n, color, spd = 4, life = 40) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * TAU, s = Math.random() * spd + 0.5;
    parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: life * (0.5 + Math.random() * 0.7), max: life, color, size: 2 + Math.random() * 3 });
  }
}
function updateParts() {
  for (const q of parts) { q.x += q.vx; q.y += q.vy; q.vy += 0.08; q.vx *= 0.98; q.life--; }
  parts = parts.filter(q => q.life > 0);
}

// ================= GAME FLOW =================
function loadLevel(i) {
  levelIndex = i;
  const L = LEVELS[i];
  solids  = [FLOOR, CEIL, ...L.platforms.map(rect)];
  hazards = L.hazards;
  movers  = L.movers.map(m => ({ ...m, dir: 1 }));
  coins   = L.coins.map(c => ({ x: c[0], y: c[1], got: false }));
  p = { x: 40, y: BOT - 30, w: 28, h: 30, vy: 0, grav: 1, grounded: false, face: 1, sx: 1, sy: 1 };
  time = 0; started = false; introT = 0; flipBuf = 0; coinsGot = 0; parts = []; trail = [];
  state = 'play';
}
function newRun(i) { score = 0; deaths = 0; runStars = []; loadLevel(i); }
function nextLevel() {
  if (levelIndex < LEVELS.length - 1) loadLevel(levelIndex + 1);
  else { state = 'complete'; sfx.win(); }
}
function togglePause() {
  if (state === 'play') state = 'paused';
  else if (state === 'paused') state = 'play';
}
function doFlip() {
  p.grav *= -1; p.grounded = false; p.vy = p.grav * 1.5; p.sx = 0.7; p.sy = 1.4;
  burst(p.x + p.w / 2, p.grav > 0 ? p.y : p.y + p.h, 10, '#48cae4', 3, 25);
  sfx.flip();
}
function flip() {
  if (state !== 'play') return;
  started = true;
  if (p.grounded) doFlip(); else flipBuf = 8;
}
function die() {
  state = 'dead'; deaths++; shake = 14;
  burst(p.x + p.w / 2, p.y + p.h / 2, 40, '#48cae4', 6, 50);
  burst(p.x + p.w / 2, p.y + p.h / 2, 20, '#e63946', 5, 40);
  sfx.die();
}
function win() {
  const L = LEVELS[levelIndex];
  const stars = 1 + (coinsGot === 3 ? 1 : 0) + (time <= L.par ? 1 : 0);
  const pts = coinsGot * 150 + Math.max(100, Math.round(1000 - time * 30));
  score += pts;
  const newBest = !save.t[levelIndex] || time < save.t[levelIndex];
  if (newBest) save.t[levelIndex] = time;
  save.s[levelIndex] = Math.max(save.s[levelIndex] || 0, stars);
  runStars[levelIndex] = stars; persist();
  lastResult = { time, coins: coinsGot, stars, pts, newBest };
  state = 'levelwin'; sfx.win();
  for (let i = 0; i < 6; i++) burst(GOAL.x, 100 + i * 50, 18, `hsl(${Math.random() * 360},90%,60%)`, 5, 50);
}
function primary() {
  if (state === 'menu') newRun(0);
  else if (state === 'play') flip();
  else if (state === 'paused') togglePause();
  else if (state === 'dead') loadLevel(levelIndex);
  else if (state === 'levelwin') nextLevel();
  else if (state === 'complete') state = 'menu';
}

// ================= INPUT =================
addEventListener('keydown', e => {
  keys[e.code] = true;
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
  if (e.repeat) return;
  if (['Space', 'ArrowUp', 'KeyW'].includes(e.code)) primary();
  else if (e.code === 'Enter' && state !== 'play') primary();
  else if (e.code === 'KeyR' && (state === 'play' || state === 'dead')) loadLevel(levelIndex);
  else if (e.code === 'KeyP' || e.code === 'Escape') togglePause();
  else if (e.code === 'KeyM') toggleMute();
  else if (/^Digit[1-5]$/.test(e.code)) newRun(+e.code.slice(5) - 1);
});
addEventListener('keyup', e => keys[e.code] = false);

function menuBox(i) { return { x: 45 + i * 145, y: 255, w: 130, h: 90 }; }
canvas.addEventListener('pointerdown', e => {
  const r = canvas.getBoundingClientRect();
  const mx = (e.clientX - r.left) * W / r.width, my = (e.clientY - r.top) * H / r.height;
  if (state === 'menu') {
    for (let i = 0; i < LEVELS.length; i++) {
      const b = menuBox(i);
      if (mx > b.x && mx < b.x + b.w && my > b.y && my < b.y + b.h) { newRun(i); return; }
    }
  }
  primary();
});
function toggleMute() { muted = !muted; $('mute').textContent = muted ? '🔇 Muted' : '🔊 Sound'; }
$('restart').onclick = () => { if (state === 'complete') state = 'menu'; else if (state !== 'menu') loadLevel(levelIndex); };
$('pause').onclick = togglePause;
$('mute').onclick = toggleMute;
document.querySelectorAll('[data-key]').forEach(b => {
  const k = b.dataset.key;
  b.addEventListener('pointerdown', e => { e.preventDefault(); if (k === 'Flip') primary(); else keys[k] = true; });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => b.addEventListener(ev, () => { if (k !== 'Flip') keys[k] = false; }));
});

// ================= UPDATE (fixed 60 FPS step) =================
function step() {
  bgT++;
  for (const s of bgStars) { s.x -= s.z * 0.35; if (s.x < 0) s.x += W; }
  updateParts();
  shake *= 0.86; if (shake < 0.3) shake = 0;
  if (state === 'complete' && bgT % 12 === 0) burst(Math.random() * W, Math.random() * H * 0.6, 24, `hsl(${Math.random() * 360},90%,60%)`, 4, 50);
  if (state !== 'play') return;

  introT += DT;
  if (started) time += DT;

  // moving blockers
  for (const m of movers) {
    m.y += m.sp * m.dir;
    if (m.y >= m.max) { m.y = m.max; m.dir = -1; }
    if (m.y <= m.min) { m.y = m.min; m.dir = 1; }
  }

  // horizontal
  const dx = ((keys.ArrowRight || keys.KeyD || keys.TouchR) ? 1 : 0) - ((keys.ArrowLeft || keys.KeyA || keys.TouchL) ? 1 : 0);
  if (dx) { started = true; p.face = dx; }
  p.x += dx * SPEED;
  if (dx) for (const s of solids) if (hit(p, s)) p.x = dx > 0 ? s.x - p.w : s.x + s.w;
  p.x = Math.max(0, Math.min(W - p.w, p.x));

  // buffered flip
  if (flipBuf > 0) { flipBuf--; if (p.grounded) { doFlip(); flipBuf = 0; } }

  // vertical
  p.vy += G * p.grav;
  p.vy = Math.max(-14, Math.min(14, p.vy));
  const vyBefore = p.vy, was = p.grounded;
  p.y += p.vy; p.grounded = false;
  for (const s of solids) {
    if (!hit(p, s)) continue;
    if (p.vy > 0) { p.y = s.y - p.h; p.grounded = p.grav > 0; }
    else          { p.y = s.y + s.h; p.grounded = p.grav < 0; }
    p.vy = 0;
  }
  if (p.grounded && !was && Math.abs(vyBefore) > 4) {
    p.sy = 0.65; p.sx = 1.3;
    burst(p.x + p.w / 2, p.grav > 0 ? p.y + p.h : p.y, 8, '#9aa4c7', 2.5, 20);
    sfx.land();
  }
  p.sx += (1 - p.sx) * 0.2; p.sy += (1 - p.sy) * 0.2;

  trail.push({ x: p.x, y: p.y, a: 0.5 });
  trail.forEach(t => t.a -= 0.06);
  trail = trail.filter(t => t.a > 0);

  // coins
  for (const c of coins) {
    if (!c.got && hit(p, { x: c.x - 9, y: c.y - 9, w: 18, h: 18 })) {
      c.got = true; coinsGot++; sfx.coin(); burst(c.x, c.y, 14, '#ffd166', 3.5, 30);
    }
  }

  // deadly things (slightly forgiving hitboxes)
  const pb = { x: p.x + 3, y: p.y + 3, w: p.w - 6, h: p.h - 6 };
  for (const h of hazards) {
    const hb = { x: h.x + 7, w: h.w - 14, y: h.dir === 'up' ? h.y + 8 : h.y, h: h.h - 8 };
    if (hit(pb, hb)) return die();
  }
  for (const m of movers) if (hit(pb, m)) return die();

  if (hit(p, GOAL)) win();
}

// ================= DRAW =================
function txt(s, x, y, size, color = '#fff', weight = 700, font = 'Orbitron') {
  ctx.font = `${weight} ${size}px ${font}, sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = color; ctx.fillText(s, x, y);
}
const dim = a => { ctx.fillStyle = `rgba(5,7,15,${a})`; ctx.fillRect(0, 0, W, H); };
const starsStr = n => '★'.repeat(n) + '☆'.repeat(3 - n);
function rr(x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

function drawBg() {
  const hue = state === 'menu' ? 220 : LEVELS[levelIndex].hue;
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, `hsl(${hue},45%,7%)`); g.addColorStop(1, `hsl(${hue},45%,16%)`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = `hsla(${hue},60%,60%,.07)`; ctx.lineWidth = 1;
  const off = (bgT * 0.6) % 50;
  ctx.beginPath();
  for (let x = -off; x < W; x += 50) { ctx.moveTo(x, 0); ctx.lineTo(x, H); }
  for (let y = 0; y < H; y += 50) { ctx.moveTo(0, y); ctx.lineTo(W, y); }
  ctx.stroke();
  for (const s of bgStars) { ctx.fillStyle = `rgba(255,255,255,${0.2 + s.z * 0.25})`; ctx.fillRect(s.x, s.y, s.z, s.z); }
}

function drawSpike(h) {
  const n = Math.max(1, Math.round(h.w / 22)), tw = h.w / n;
  ctx.shadowColor = '#ff4d6d'; ctx.shadowBlur = 10; ctx.fillStyle = '#e63946';
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const x0 = h.x + i * tw;
    if (h.dir === 'up') { ctx.moveTo(x0, h.y + h.h); ctx.lineTo(x0 + tw / 2, h.y); ctx.lineTo(x0 + tw, h.y + h.h); }
    else                { ctx.moveTo(x0, h.y);       ctx.lineTo(x0 + tw / 2, h.y + h.h); ctx.lineTo(x0 + tw, h.y); }
    ctx.closePath();
  }
  ctx.fill(); ctx.shadowBlur = 0;
}

function drawWorld() {
  const L = LEVELS[levelIndex], hue = L.hue, accent = `hsl(${hue},85%,62%)`;

  // solids
  for (const s of solids) {
    const g = ctx.createLinearGradient(0, s.y, 0, s.y + s.h);
    g.addColorStop(0, `hsl(${hue},35%,28%)`); g.addColorStop(1, `hsl(${hue},35%,13%)`);
    ctx.fillStyle = g; ctx.fillRect(s.x, s.y, s.w, s.h);
    ctx.strokeStyle = accent; ctx.shadowColor = accent; ctx.shadowBlur = 12; ctx.lineWidth = 2;
    ctx.beginPath();
    if (s === FLOOR) { ctx.moveTo(0, s.y); ctx.lineTo(W, s.y); }
    else if (s === CEIL) { ctx.moveTo(0, s.y + s.h); ctx.lineTo(W, s.y + s.h); }
    else ctx.rect(s.x + 1, s.y + 1, s.w - 2, s.h - 2);
    ctx.stroke(); ctx.shadowBlur = 0;
  }

  // goal portal
  const gg = ctx.createLinearGradient(GOAL.x, 0, GOAL.x + GOAL.w, 0);
  gg.addColorStop(0, 'rgba(6,214,160,0)'); gg.addColorStop(0.5, 'rgba(6,214,160,.55)'); gg.addColorStop(1, 'rgba(6,214,160,.1)');
  ctx.fillStyle = gg; ctx.fillRect(GOAL.x, GOAL.y, GOAL.w, GOAL.h);
  ctx.save(); ctx.beginPath(); ctx.rect(GOAL.x, GOAL.y, GOAL.w, GOAL.h); ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,.18)';
  const off = (bgT * 1.5) % 40;
  for (let y = GOAL.y + GOAL.h - off; y > GOAL.y - 40; y -= 40) ctx.fillRect(GOAL.x, y, GOAL.w, 6);
  ctx.restore();
  ctx.strokeStyle = '#06d6a0'; ctx.shadowColor = '#06d6a0'; ctx.shadowBlur = 16; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(GOAL.x + GOAL.w / 2, GOAL.y); ctx.lineTo(GOAL.x + GOAL.w / 2, GOAL.y + GOAL.h); ctx.stroke();
  ctx.shadowBlur = 0;

  hazards.forEach(drawSpike);

  // movers
  for (const m of movers) {
    ctx.strokeStyle = 'rgba(255,159,28,.22)'; ctx.setLineDash([4, 7]); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(m.x + m.w / 2, TOP); ctx.lineTo(m.x + m.w / 2, BOT); ctx.stroke(); ctx.setLineDash([]);
    const g = ctx.createLinearGradient(m.x, 0, m.x + m.w, 0);
    g.addColorStop(0, '#ff9f1c'); g.addColorStop(1, '#e85d04');
    ctx.shadowColor = '#ff9f1c'; ctx.shadowBlur = 14; ctx.fillStyle = g;
    rr(m.x, m.y, m.w, m.h, 5); ctx.fill(); ctx.shadowBlur = 0;
    ctx.save(); rr(m.x, m.y, m.w, m.h, 5); ctx.clip();
    ctx.strokeStyle = 'rgba(0,0,0,.3)'; ctx.lineWidth = 4;
    for (let y = m.y - 20; y < m.y + m.h + 20; y += 16) { ctx.beginPath(); ctx.moveTo(m.x, y + 16); ctx.lineTo(m.x + m.w, y); ctx.stroke(); }
    ctx.restore();
  }

  // coins
  for (const c of coins) {
    if (c.got) continue;
    const bob = Math.sin(bgT * 0.08 + c.x) * 3, w = Math.abs(Math.cos(bgT * 0.06 + c.x)) * 8 + 2;
    ctx.shadowColor = '#ffd166'; ctx.shadowBlur = 14; ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.ellipse(c.x, c.y + bob, w, 9, 0, 0, TAU); ctx.fill();
    ctx.shadowBlur = 0; ctx.fillStyle = '#fff3b0';
    ctx.beginPath(); ctx.ellipse(c.x, c.y + bob, w * 0.5, 5, 0, 0, TAU); ctx.fill();
  }

  drawPlayer();
}

function drawPlayer() {
  if (state === 'dead') return;
  for (const t of trail) { ctx.fillStyle = `rgba(72,202,228,${t.a * 0.3})`; ctx.fillRect(t.x + 2, t.y + 2, p.w - 4, p.h - 4); }
  ctx.save();
  ctx.translate(p.x + p.w / 2, p.y + p.h / 2);
  ctx.scale(p.sx, p.sy * p.grav);
  ctx.shadowColor = '#48cae4'; ctx.shadowBlur = 18;
  const g = ctx.createLinearGradient(0, -p.h / 2, 0, p.h / 2);
  g.addColorStop(0, '#8be9ff'); g.addColorStop(1, '#2fa8c9');
  ctx.fillStyle = g; rr(-p.w / 2, -p.h / 2, p.w, p.h, 7); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(-5 + p.face * 2, -3, 4, 0, TAU); ctx.arc(6 + p.face * 2, -3, 4, 0, TAU); ctx.fill();
  ctx.fillStyle = '#0a0d18';
  ctx.beginPath(); ctx.arc(-5 + p.face * 3.5, -3, 2, 0, TAU); ctx.arc(6 + p.face * 3.5, -3, 2, 0, TAU); ctx.fill();
  ctx.restore();
}

function drawParts() {
  for (const q of parts) { ctx.globalAlpha = Math.max(0, q.life / q.max); ctx.fillStyle = q.color; ctx.fillRect(q.x, q.y, q.size, q.size); }
  ctx.globalAlpha = 1;
}

function drawOverlay() {
  const L = LEVELS[levelIndex];
  if (state === 'play' && introT < 3) {
    ctx.globalAlpha = Math.min(1, 3 - introT);
    txt('LEVEL ' + (levelIndex + 1), W / 2, 110, 16, '#9aa4c7');
    txt(L.name.toUpperCase(), W / 2, 145, 34, '#fff', 900);
    txt(L.hint, W / 2, 185, 17, '#c8d0f0', 500, 'Rajdhani');
    ctx.globalAlpha = 1;
  }
  if (state === 'menu') {
    dim(0.45);
    ctx.shadowColor = '#48cae4'; ctx.shadowBlur = 25;
    txt('GRAVITY', W / 2, 95, 58, '#fff', 900);
    txt('RUNNER', W / 2, 155, 58, '#48cae4', 900);
    ctx.shadowBlur = 0;
    txt('Flip gravity. Dodge hazards. Reach the portal.', W / 2, 205, 18, '#c8d0f0', 500, 'Rajdhani');
    LEVELS.forEach((lv, i) => {
      const b = menuBox(i);
      ctx.fillStyle = 'rgba(255,255,255,.07)'; rr(b.x, b.y, b.w, b.h, 10); ctx.fill();
      ctx.strokeStyle = `hsl(${lv.hue},80%,60%)`; ctx.lineWidth = 2; rr(b.x, b.y, b.w, b.h, 10); ctx.stroke();
      txt(String(i + 1), b.x + b.w / 2, b.y + 24, 24, `hsl(${lv.hue},85%,65%)`, 900);
      txt(lv.name, b.x + b.w / 2, b.y + 50, 11, '#fff', 700);
      txt(starsStr(save.s[i] || 0), b.x + b.w / 2, b.y + 68, 14, '#ffd166');
      txt(save.t[i] ? save.t[i].toFixed(1) + 's' : '--', b.x + b.w / 2, b.y + 83, 10, '#8a94bd', 500);
    });
    ctx.globalAlpha = 0.6 + 0.4 * Math.sin(bgT * 0.08);
    txt('PRESS ENTER OR CLICK TO START', W / 2, 395, 16, '#ffd166');
    ctx.globalAlpha = 1;
  } else if (state === 'paused') {
    dim(0.6); txt('PAUSED', W / 2, 200, 44, '#fff', 900);
    txt('Press P to resume', W / 2, 255, 16, '#ffd166');
  } else if (state === 'dead') {
    dim(0.4); txt('CRASHED!', W / 2, 190, 46, '#ff4d6d', 900);
    txt('Press R or SPACE to retry', W / 2, 250, 16, '#ffd166');
  } else if (state === 'levelwin') {
    const r = lastResult;
    dim(0.62);
    txt('LEVEL CLEAR!', W / 2, 105, 38, '#06d6a0', 900);
    txt(starsStr(r.stars), W / 2, 170, 52, '#ffd166');
    txt(`Time ${r.time.toFixed(1)}s${r.newBest ? '  ·  NEW BEST!' : ''}`, W / 2, 235, 18);
    txt(`Coins ${r.coins}/3   ·   +${r.pts} points`, W / 2, 270, 18);
    txt(`Finish under ${L.par}s for the 3rd star`, W / 2, 302, 16, '#9aa4c7', 500, 'Rajdhani');
    txt(levelIndex < LEVELS.length - 1 ? 'Press ENTER for next level' : 'Press ENTER to finish', W / 2, 365, 16, '#ffd166');
  } else if (state === 'complete') {
    dim(0.75);
    ctx.shadowColor = '#ffd166'; ctx.shadowBlur = 22;
    txt('YOU WIN!', W / 2, 110, 56, '#ffd166', 900); ctx.shadowBlur = 0;
    const total = runStars.reduce((a, b) => a + (b || 0), 0);
    txt(`Final score: ${score}`, W / 2, 195, 24);
    txt(`Stars: ${total}/${LEVELS.length * 3}   ·   Deaths: ${deaths}`, W / 2, 240, 18, '#c8d0f0');
    txt('Gravity Master unlocked in your heart.', W / 2, 285, 17, '#9aa4c7', 500, 'Rajdhani');
    txt('Press ENTER for menu', W / 2, 355, 16, '#ffd166');
  }
}

function setHud() {
  $('lvl').textContent = (levelIndex + 1) + '/' + LEVELS.length;
  $('time').textContent = time.toFixed(1) + 's';
  $('best').textContent = save.t[levelIndex] ? save.t[levelIndex].toFixed(1) + 's' : '--';
  $('coins').textContent = coinsGot + '/3';
  $('score').textContent = score;
  $('deaths').textContent = deaths;
}

function draw() {
  ctx.save();
  if (shake) ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
  drawBg();
  if (state !== 'menu') drawWorld();
  drawParts();
  ctx.restore();
  drawOverlay();
  setHud();
}

// ================= MAIN LOOP =================
function loop(t) {
  acc += Math.min(0.1, (t - last) / 1000); last = t;
  while (acc >= DT) { step(); acc -= DT; }
  draw();
  requestAnimationFrame(loop);
}
loadLevel(0); state = 'menu';
requestAnimationFrame(t => { last = t; loop(t); });