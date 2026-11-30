// Three arenas, one per round: night-market dojo, rooftop at dusk, bamboo
// forest. Each has its own palette, skyline and floor, drawn from the same
// STAGES table in config.js so the stage never fights the sprites — dark
// skies up top, a calm floor below, and the HUD band stays clear.
import { STAGES, VIEW_W, VIEW_H, GROUND_Y } from './config.js';

const LANTERNS = [
  { x: 90, y: 96, r: 26 },
  { x: 250, y: 70, r: 20 },
  { x: 480, y: 88, r: 24 },
  { x: 700, y: 66, r: 20 },
  { x: 872, y: 96, r: 26 },
];

function drawSky(ctx, s) {
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  sky.addColorStop(0, s.skyTop);
  sky.addColorStop(0.55, s.skyMid);
  sky.addColorStop(1, s.skyBot);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, GROUND_Y + 2);
}

function drawFloor(ctx, s) {
  const floor = ctx.createLinearGradient(0, GROUND_Y, 0, VIEW_H);
  floor.addColorStop(0, s.floorTop);
  floor.addColorStop(1, s.floorBot);
  ctx.fillStyle = floor;
  ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fillRect(0, GROUND_Y, VIEW_W, 4);
  // Centre line marker on the floor.
  ctx.fillStyle = 'rgba(255,210,63,0.5)';
  ctx.fillRect(VIEW_W / 2 - 2, GROUND_Y + 8, 4, 26);
}

// Round 1 — night-market dojo: moon, stars, rooftops, a torii silhouette
// and a sagging string of warm glowing lanterns over a wooden floor.
function drawDojo(ctx, t, s) {
  drawSky(ctx, s);

  // Moon and stars.
  ctx.fillStyle = '#f7ead0';
  ctx.beginPath();
  ctx.arc(820, 78, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8d5ae';
  ctx.beginPath();
  ctx.arc(810, 70, 8, 0, Math.PI * 2);
  ctx.arc(830, 86, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  for (let i = 0; i < 26; i++) {
    const sx = (i * 137.5) % VIEW_W;
    const sy = (i * 71.3) % 150 + 8;
    ctx.fillRect(sx, sy, 2, 2);
  }

  // Distant rooftops and a torii gate silhouette.
  ctx.fillStyle = '#241335';
  ctx.fillRect(0, 330, 150, 122);
  ctx.fillRect(810, 320, 150, 132);
  ctx.beginPath();
  ctx.moveTo(0, 330);
  ctx.lineTo(75, 292);
  ctx.lineTo(150, 330);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(810, 320);
  ctx.lineTo(885, 284);
  ctx.lineTo(960, 320);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2e1a44';
  ctx.fillRect(430, 300, 100, 12);
  ctx.fillRect(442, 312, 10, 140);
  ctx.fillRect(508, 312, 10, 140);
  ctx.fillRect(436, 336, 88, 8);

  // Lantern strings: a sagging line with warm glowing lanterns.
  ctx.strokeStyle = '#120a20';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 60);
  ctx.quadraticCurveTo(480, 150, VIEW_W, 60);
  ctx.stroke();
  for (const L of LANTERNS) {
    const sway = Math.sin(t * 0.02 + L.x) * 3;
    const glow = ctx.createRadialGradient(L.x + sway, L.y, 4, L.x + sway, L.y, L.r + 22);
    glow.addColorStop(0, 'rgba(255,179,71,0.55)');
    glow.addColorStop(1, 'rgba(255,179,71,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(L.x + sway, L.y, L.r + 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = s.lantern;
    ctx.beginPath();
    ctx.ellipse(L.x + sway, L.y, L.r * 0.62, L.r, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c22e2e';
    ctx.fillRect(L.x + sway - L.r * 0.62, L.y - 4, L.r * 1.24, 8);
    ctx.fillStyle = '#7a1d1d';
    ctx.fillRect(L.x + sway - 6, L.y - L.r - 4, 12, 5);
  }

  drawFloor(ctx, s);
  // Wooden plank lines.
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let y = GROUND_Y + 18; y < VIEW_H; y += 22) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW_W, y);
    ctx.stroke();
  }
}

// Round 2 — rooftop at dusk: a low orange sun, a city skyline with lit
// windows, a water tower and AC units on a concrete roof.
function drawRooftop(ctx, t, s) {
  drawSky(ctx, s);

  // Low sun with a warm halo.
  const halo = ctx.createRadialGradient(200, 300, 10, 200, 300, 130);
  halo.addColorStop(0, 'rgba(255,190,90,0.85)');
  halo.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(200, 300, 130, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd9a0';
  ctx.beginPath();
  ctx.arc(200, 300, 42, 0, Math.PI * 2);
  ctx.fill();

  // City skyline: two layers of towers, windows lit here and there.
  const towers = [
    { x: 0, w: 110, h: 190 },
    { x: 120, w: 80, h: 150 },
    { x: 210, w: 130, h: 210 },
    { x: 350, w: 90, h: 160 },
    { x: 560, w: 120, h: 200 },
    { x: 690, w: 90, h: 140 },
    { x: 790, w: 170, h: 220 },
  ];
  ctx.fillStyle = '#3a2350';
  for (const tw of towers) {
    ctx.fillRect(tw.x, GROUND_Y - tw.h, tw.w, tw.h);
  }
  ctx.fillStyle = 'rgba(255,210,120,0.75)';
  for (let i = 0; i < 40; i++) {
    const wx = (i * 173.3) % 940 + 10;
    const wy = 250 + ((i * 97.7) % 160);
    if (wy < GROUND_Y - 20) ctx.fillRect(wx, wy, 7, 9);
  }
  // Near layer, darker, in front of the windows.
  ctx.fillStyle = '#241535';
  ctx.fillRect(0, 380, 220, 72);
  ctx.fillRect(740, 372, 220, 80);

  // Water tower silhouette on the left roofline.
  ctx.fillStyle = '#1c1030';
  ctx.fillRect(96, 330, 8, 50);
  ctx.fillRect(150, 330, 8, 50);
  ctx.beginPath();
  ctx.ellipse(128, 318, 42, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(86, 318);
  ctx.lineTo(128, 288);
  ctx.lineTo(170, 318);
  ctx.closePath();
  ctx.fill();

  drawFloor(ctx, s);
  // Concrete roof: parapet edge, seams and two AC units.
  ctx.fillStyle = '#2c2836';
  ctx.fillRect(0, GROUND_Y, VIEW_W, 10);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let x = 120; x < VIEW_W; x += 160) {
    ctx.beginPath();
    ctx.moveTo(x, GROUND_Y + 12);
    ctx.lineTo(x, VIEW_H);
    ctx.stroke();
  }
  ctx.fillStyle = '#413a52';
  ctx.fillRect(60, GROUND_Y - 34, 70, 34);
  ctx.fillRect(830, GROUND_Y - 26, 60, 26);
  ctx.fillStyle = '#241f2e';
  ctx.fillRect(68, GROUND_Y - 28, 54, 6);
  ctx.fillRect(838, GROUND_Y - 20, 44, 5);
  // A puddle catching the sunset.
  ctx.fillStyle = 'rgba(255,170,90,0.25)';
  ctx.beginPath();
  ctx.ellipse(480, GROUND_Y + 52, 90, 10, 0, 0, Math.PI * 2);
  ctx.fill();
}

// Round 3 — bamboo forest: tall green stalks with joints, drifting leaves
// and mist bands over a mossy floor.
function drawBamboo(ctx, t, s) {
  drawSky(ctx, s);

  // Sunlight filtering through the canopy.
  const rays = ctx.createLinearGradient(0, 0, VIEW_W, GROUND_Y);
  rays.addColorStop(0, 'rgba(220,255,180,0.20)');
  rays.addColorStop(1, 'rgba(220,255,180,0)');
  ctx.fillStyle = rays;
  ctx.fillRect(0, 0, VIEW_W, GROUND_Y);

  // Back stalks, thinner and paler.
  ctx.strokeStyle = '#2f6b3a';
  ctx.lineWidth = 6;
  for (let i = 0; i < 7; i++) {
    const x = 40 + i * 140 + (i % 2) * 40;
    const lean = Math.sin(t * 0.008 + i) * 4;
    ctx.beginPath();
    ctx.moveTo(x, GROUND_Y);
    ctx.quadraticCurveTo(x + lean, 240, x + lean * 2, 40);
    ctx.stroke();
  }
  // Front stalks, thick with joint rings.
  for (let i = 0; i < 5; i++) {
    const x = 110 + i * 190;
    const lean = Math.sin(t * 0.01 + i * 2) * 6;
    ctx.strokeStyle = '#4a8a3f';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(x, GROUND_Y);
    ctx.quadraticCurveTo(x + lean, 260, x + lean * 2, 20);
    ctx.stroke();
    ctx.strokeStyle = '#2f6b3a';
    ctx.lineWidth = 3;
    for (let y = 120; y < GROUND_Y; y += 86) {
      ctx.beginPath();
      ctx.moveTo(x - 9, y);
      ctx.lineTo(x + 9, y);
      ctx.stroke();
    }
  }
  // Leaves.
  ctx.fillStyle = '#5da24a';
  for (let i = 0; i < 18; i++) {
    const lx = (i * 211.7) % VIEW_W;
    const ly = 30 + ((i * 89.3) % 130);
    const sway = Math.sin(t * 0.03 + i) * 5;
    ctx.beginPath();
    ctx.ellipse(lx + sway, ly, 16, 5, -0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Drifting mist bands.
  ctx.fillStyle = 'rgba(220,240,200,0.10)';
  ctx.fillRect(0, 300, VIEW_W, 26);
  ctx.fillRect(0, 380, VIEW_W, 18);
  // A fallen leaf or two on the floor.
  ctx.fillStyle = '#7ab85a';
  ctx.beginPath();
  ctx.ellipse(180, GROUND_Y + 60, 12, 4, -0.4, 0, Math.PI * 2);
  ctx.ellipse(760, GROUND_Y + 44, 12, 4, 0.4, 0, Math.PI * 2);
  ctx.fill();

  drawFloor(ctx, s);
  // Mossy stones.
  ctx.fillStyle = '#5d7a44';
  ctx.beginPath();
  ctx.ellipse(120, GROUND_Y + 40, 26, 10, 0, 0, Math.PI * 2);
  ctx.ellipse(840, GROUND_Y + 58, 32, 12, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function drawStage(ctx, t, stageIdx) {
  const idx = ((stageIdx || 0) % 3 + 3) % 3;
  const s = STAGES[idx];
  if (idx === 1) drawRooftop(ctx, t, s);
  else if (idx === 2) drawBamboo(ctx, t, s);
  else drawDojo(ctx, t, s);
}
