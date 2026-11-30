// Night-market dojo backdrop. Dark, warm and quiet behind the fighters: the
// stage never fights the sprites — deep purples up top, warm wood below, and
// glowing lanterns that sit well away from the HUD band.
import { STAGE, VIEW_W, VIEW_H, GROUND_Y } from './config.js';

const LANTERNS = [
  { x: 90, y: 96, r: 26 },
  { x: 250, y: 70, r: 20 },
  { x: 480, y: 88, r: 24 },
  { x: 700, y: 66, r: 20 },
  { x: 872, y: 96, r: 26 },
];

export function drawStage(ctx, t, rng) {
  // Sky.
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  sky.addColorStop(0, STAGE.skyTop);
  sky.addColorStop(0.55, STAGE.skyMid);
  sky.addColorStop(1, STAGE.skyBot);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, GROUND_Y + 2);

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
    ctx.fillStyle = STAGE.lantern;
    ctx.beginPath();
    ctx.ellipse(L.x + sway, L.y, L.r * 0.62, L.r, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c22e2e';
    ctx.fillRect(L.x + sway - L.r * 0.62, L.y - 4, L.r * 1.24, 8);
    ctx.fillStyle = '#7a1d1d';
    ctx.fillRect(L.x + sway - 6, L.y - L.r - 4, 12, 5);
  }

  // Wooden dojo floor.
  const floor = ctx.createLinearGradient(0, GROUND_Y, 0, VIEW_H);
  floor.addColorStop(0, STAGE.floorTop);
  floor.addColorStop(1, STAGE.floorBot);
  ctx.fillStyle = floor;
  ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let y = GROUND_Y + 18; y < VIEW_H; y += 22) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW_W, y);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fillRect(0, GROUND_Y, VIEW_W, 4);

  // Centre line marker on the floor.
  ctx.fillStyle = 'rgba(255,210,63,0.5)';
  ctx.fillRect(VIEW_W / 2 - 2, GROUND_Y + 8, 4, 26);
}
