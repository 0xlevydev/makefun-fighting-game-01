// All canvas drawing: the HUD band, both fighters, hit sparks, projectiles
// and every screen. The HUD sits on a solid dark band so white text never
// washes out against the backdrop — the band is drawn first, text on top.
import { VIEW_W, VIEW_H, GROUND_Y, MAX_HP, METER_MAX, STAGES } from './config.js';
import { drawStage } from './stage.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawBar(ctx, x, y, w, h, frac, fill, back) {
  ctx.fillStyle = back;
  rr(ctx, x, y, w, h, 5);
  ctx.fill();
  if (frac > 0) {
    ctx.fillStyle = fill;
    rr(ctx, x + 2, y + 2, Math.max(6, (w - 4) * frac), h - 4, 4);
    ctx.fill();
  }
}

export function drawHud(ctx, g) {
  // Solid dark band: the whole top strip, nothing decorative behind it.
  ctx.fillStyle = 'rgba(8,6,20,0.88)';
  ctx.fillRect(0, 0, VIEW_W, 68);
  ctx.fillStyle = '#241a3d';
  ctx.fillRect(0, 68, VIEW_W, 3);

  const [p1, p2] = g.fighters;
  const barW = 360;
  const barY = 16;

  // P1: name left, bar drains toward the centre.
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('P1  ' + p1.spec.name, 24, 14);
  drawBar(ctx, 24, barY, barW, 16, p1.hp / MAX_HP, p1.hp > 30 ? '#ffb347' : '#ff4d4d', '#3a1420');
  // P1 meter.
  drawBar(ctx, 24, 38, barW, 8, p1.meter / METER_MAX, p1.spec.color, '#241a3d');
  ctx.fillStyle = '#ffd23f';
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.fillText('METER', 24, 58);

  // P2: mirrored.
  ctx.textAlign = 'right';
  ctx.fillText(p2.spec.name + '  P2', VIEW_W - 24, 14);
  const p2x = VIEW_W - 24 - barW;
  drawBar(ctx, p2x, barY, barW, 16, p2.hp / MAX_HP, p2.hp > 30 ? '#ffb347' : '#ff4d4d', '#3a1420');
  drawBar(ctx, p2x, 38, barW, 8, p2.meter / METER_MAX, p2.spec.color, '#241a3d');
  ctx.fillText('METER', VIEW_W - 24, 58);

  // Timer in the middle.
  ctx.fillStyle = '#1b1035';
  ctx.beginPath();
  ctx.arc(VIEW_W / 2, 34, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffd23f';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(Math.max(0, Math.ceil(g.timer))), VIEW_W / 2, 42);

  // Round pips under the timer.
  for (let i = 0; i < 2; i++) {
    ctx.fillStyle = i < p1.roundsWon ? p1.spec.color : '#4a3a66';
    ctx.beginPath();
    ctx.arc(VIEW_W / 2 - 34 - i * 16, 60, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = i < p2.roundsWon ? p2.spec.color : '#4a3a66';
    ctx.beginPath();
    ctx.arc(VIEW_W / 2 + 34 + i * 16, 60, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Round label.
  ctx.fillStyle = '#c9b8ff';
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.fillText('ROUND ' + g.round, VIEW_W / 2, 60);

  // Combo counter: big gold text under the HUD while a chain is alive.
  if (g.combo && g.combo.count >= 2) {
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(8,6,20,0.85)';
    ctx.strokeText('x' + g.combo.count + ' COMBO!', VIEW_W / 2, 104);
    ctx.fillStyle = '#ffd23f';
    ctx.fillText('x' + g.combo.count + ' COMBO!', VIEW_W / 2, 104);
  }
}

function drawShadow(ctx, f) {
  const h = Math.max(0.3, 1 - (GROUND_Y - f.y) / 320);
  ctx.fillStyle = `rgba(0,0,0,${0.35 * h})`;
  ctx.beginPath();
  ctx.ellipse(f.x, GROUND_Y + 10, f.width * 0.55 * h, 7 * h, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawEmber(ctx, f, t) {
  const s = f.side;
  const bob = f.state === 'idle' ? Math.sin(t * 0.08) * 2 : 0;
  const y = f.y + bob;
  const c = f.spec;
  ctx.save();
  ctx.translate(f.x, y);
  ctx.scale(s, 1);
  if (f.flashT > 0 && Math.floor(t / 3) % 2 === 0) ctx.globalAlpha = 0.45;

  // Tail.
  ctx.fillStyle = '#d96a1e';
  ctx.beginPath();
  ctx.ellipse(-26, -46, 20, 9, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff3e0';
  ctx.beginPath();
  ctx.ellipse(-40, -38, 9, 7, 0.5, 0, Math.PI * 2);
  ctx.fill();

  // Legs.
  const step = f.state === 'walk' ? Math.sin(f.walkPhase) * 7 : 0;
  ctx.fillStyle = '#8a3d10';
  ctx.fillRect(-14 + step, -26, 10, 26);
  ctx.fillRect(4 - step, -26, 10, 26);

  // Body: orange, upright boxer torso.
  ctx.fillStyle = c.color;
  rr(ctx, -20, -72, 40, 50, 12);
  ctx.fill();
  ctx.fillStyle = '#fff3e0';
  rr(ctx, -12, -68, 24, 30, 8);
  ctx.fill();

  // Head with fox ears.
  ctx.fillStyle = c.color;
  ctx.beginPath();
  ctx.arc(2, -84, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-12, -94);
  ctx.lineTo(-8, -112);
  ctx.lineTo(0, -96);
  ctx.closePath();
  ctx.moveTo(8, -96);
  ctx.lineTo(14, -112);
  ctx.lineTo(18, -94);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff3e0';
  ctx.beginPath();
  ctx.arc(6, -80, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#222';
  ctx.beginPath();
  ctx.arc(9, -87, 2.5, 0, Math.PI * 2);
  ctx.arc(17, -82, 2, 0, Math.PI * 2);
  ctx.fill();

  // Arms: pose depends on state.
  ctx.fillStyle = c.dark;
  if (f.state === 'punch') {
    ctx.fillRect(18, -64, 34, 10);
    ctx.fillStyle = c.trim;
    ctx.beginPath();
    ctx.arc(56, -59, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = c.dark;
    ctx.fillRect(-24, -60, 10, 22);
  } else if (f.state === 'kick') {
    ctx.fillStyle = '#8a3d10';
    ctx.fillRect(16, -30, 40, 10);
    ctx.fillStyle = c.dark;
    ctx.fillRect(-22, -62, 10, 20);
    ctx.fillRect(10, -62, 10, 20);
  } else if (f.state === 'block') {
    ctx.fillRect(14, -70, 10, 34);
    ctx.fillRect(4, -70, 10, 34);
    ctx.fillStyle = 'rgba(255,210,63,0.85)';
    rr(ctx, 12, -74, 12, 42, 5);
    ctx.fill();
  } else if (f.state === 'special') {
    ctx.fillStyle = c.trim;
    ctx.beginPath();
    ctx.arc(22, -58, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = c.dark;
    ctx.fillRect(-24, -60, 10, 22);
  } else {
    // Guard: both gloves up.
    ctx.fillRect(-24, -62, 10, 22);
    ctx.fillRect(12, -62, 10, 22);
    ctx.fillStyle = c.trim;
    ctx.beginPath();
    ctx.arc(-19, -64, 7, 0, Math.PI * 2);
    ctx.arc(17, -64, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawBoulder(ctx, f, t) {
  const s = f.side;
  const bob = f.state === 'idle' ? Math.sin(t * 0.06 + 2) * 1.5 : 0;
  const y = f.y + bob;
  const c = f.spec;
  ctx.save();
  ctx.translate(f.x, y);
  ctx.scale(s, 1);
  if (f.flashT > 0 && Math.floor(t / 3) % 2 === 0) ctx.globalAlpha = 0.45;

  // Legs: short, wide.
  const step = f.state === 'walk' ? Math.sin(f.walkPhase) * 5 : 0;
  ctx.fillStyle = '#33465a';
  ctx.fillRect(-20 + step, -28, 15, 28);
  ctx.fillRect(6 - step, -28, 15, 28);

  // Body: broad stone-grey torso with belly plate.
  ctx.fillStyle = c.color;
  rr(ctx, -30, -88, 60, 62, 16);
  ctx.fill();
  ctx.fillStyle = '#aebfce';
  rr(ctx, -20, -80, 40, 40, 10);
  ctx.fill();
  // Stone cracks.
  ctx.strokeStyle = '#5d7a94';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-18, -70);
  ctx.lineTo(-8, -58);
  ctx.lineTo(-16, -48);
  ctx.moveTo(14, -76);
  ctx.lineTo(8, -62);
  ctx.stroke();

  // Head: badger with white stripe.
  ctx.fillStyle = c.skin;
  ctx.beginPath();
  ctx.arc(2, -100, 19, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2f6fa';
  ctx.beginPath();
  ctx.moveTo(-4, -118);
  ctx.lineTo(4, -118);
  ctx.lineTo(2, -86);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#222';
  ctx.beginPath();
  ctx.arc(-6, -104, 3, 0, Math.PI * 2);
  ctx.arc(10, -104, 3, 0, Math.PI * 2);
  ctx.fill();
  // Small round ears.
  ctx.fillStyle = c.dark;
  ctx.beginPath();
  ctx.arc(-13, -114, 5, 0, Math.PI * 2);
  ctx.arc(15, -114, 5, 0, Math.PI * 2);
  ctx.fill();

  // Arms: big fists.
  ctx.fillStyle = c.dark;
  if (f.state === 'punch') {
    ctx.fillRect(26, -78, 36, 13);
    ctx.fillStyle = '#e8eef4';
    ctx.beginPath();
    ctx.arc(66, -71, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = c.dark;
    ctx.fillRect(-32, -74, 12, 26);
  } else if (f.state === 'kick') {
    ctx.fillStyle = '#33465a';
    ctx.fillRect(24, -32, 46, 12);
    ctx.fillStyle = c.dark;
    ctx.fillRect(-30, -76, 12, 24);
    ctx.fillRect(16, -76, 12, 24);
  } else if (f.state === 'block') {
    ctx.fillRect(22, -84, 12, 40);
    ctx.fillRect(8, -84, 12, 40);
    ctx.fillStyle = 'rgba(255,210,63,0.85)';
    rr(ctx, 20, -88, 14, 48, 5);
    ctx.fill();
  } else if (f.state === 'special') {
    // Both fists raised for the ground slam.
    ctx.fillRect(-30, -104, 13, 30);
    ctx.fillRect(16, -104, 13, 30);
    ctx.fillStyle = '#e8eef4';
    ctx.beginPath();
    ctx.arc(-23, -106, 10, 0, Math.PI * 2);
    ctx.arc(23, -106, 10, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillRect(-32, -76, 12, 26);
    ctx.fillRect(18, -76, 12, 26);
    ctx.fillStyle = '#e8eef4';
    ctx.beginPath();
    ctx.arc(-26, -78, 9, 0, Math.PI * 2);
    ctx.arc(24, -78, 9, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawFighter(ctx, f, t) {
  if (f.state === 'ko') {
    // Lying flat on the floor.
    ctx.save();
    ctx.translate(f.x, GROUND_Y + 8);
    ctx.rotate(f.side * 0.06);
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = f.spec.dark;
    rr(ctx, -f.width / 2, -16, f.width, 16, 8);
    ctx.fill();
    ctx.fillStyle = f.spec.color;
    ctx.beginPath();
    ctx.arc(f.side * (f.width / 2 - 6), -14, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }
  drawShadow(ctx, f);
  if (f.id === 'ember') drawEmber(ctx, f, t);
  else drawBoulder(ctx, f, t);
}

function drawSparks(ctx, sparks) {
  for (const sp of sparks) {
    const life = sp.t / sp.max;
    ctx.save();
    ctx.globalAlpha = 1 - life;
    ctx.translate(sp.x, sp.y);
    ctx.rotate(sp.angle + life * 2);
    ctx.fillStyle = sp.color;
    ctx.fillRect(-sp.size, -2, sp.size * 2, 4);
    ctx.fillRect(-2, -sp.size, 4, sp.size * 2);
    ctx.restore();
  }
}

function drawProjectiles(ctx, projectiles) {
  for (const p of projectiles) {
    if (p.kind === 'fireball') {
      const glow = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, 26);
      glow.addColorStop(0, 'rgba(255,220,120,0.9)');
      glow.addColorStop(0.5, 'rgba(255,122,47,0.7)');
      glow.addColorStop(1, 'rgba(255,122,47,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffd23f';
      ctx.beginPath();
      ctx.arc(p.x, p.y, 10, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Ground shockwave: a rising rock arc.
      ctx.fillStyle = '#c9a06a';
      ctx.beginPath();
      ctx.ellipse(p.x, GROUND_Y - 6, 16, 10, 0, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#7a4a2b';
      ctx.beginPath();
      ctx.ellipse(p.x, GROUND_Y - 2, 22, 6, 0, Math.PI, 0);
      ctx.fill();
    }
  }
}

function banner(ctx, text, sub, color) {
  ctx.save();
  ctx.fillStyle = 'rgba(8,6,20,0.72)';
  ctx.fillRect(0, 190, VIEW_W, 120);
  ctx.fillStyle = color;
  ctx.font = 'bold 64px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(text, VIEW_W / 2, 258);
  if (sub) {
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillText(sub, VIEW_W / 2, 292);
  }
  ctx.restore();
}

function drawTitle(ctx, g, t) {
  // Both fighters posed on the stage, title above.
  ctx.fillStyle = 'rgba(8,6,20,0.45)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd23f';
  ctx.font = 'bold 76px system-ui, sans-serif';
  ctx.fillText('EMBER CLASH', VIEW_W / 2, 150);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText('Three arenas. Two fighters. One winner.', VIEW_W / 2, 186);
  ctx.fillStyle = '#ff7a2f';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText('EMBER  —  the Fox-Boxer', 240, 400);
  ctx.fillStyle = '#7fa8c9';
  ctx.fillText('BOULDER  —  the Stone Badger', 720, 400);
  ctx.fillStyle = '#ffffff';
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillText('P1:  A/D move · W jump · S block · F punch · G kick · H special (fireball)', VIEW_W / 2, 440);
  ctx.fillText('P2:  Arrows move · , punch · . kick · / special (ground slam)', VIEW_W / 2, 464);
  ctx.fillStyle = '#ffd23f';
  ctx.font = 'bold 20px system-ui, sans-serif';
  const blink = Math.floor(t / 30) % 2 === 0;
  if (blink) ctx.fillText('Press ENTER to fight  ·  C: P2 is ' + (g.input.cpuP2 ? 'CPU' : 'HUMAN'), VIEW_W / 2, 500);
  ctx.fillStyle = '#c9b8ff';
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillText('Best of 3 rounds · 60s a round · full meter = special · chain hits for combos (+1 dmg)', VIEW_W / 2, 524);
}

function drawMatchEnd(ctx, g) {
  const winner = g.fighters[0].roundsWon > g.fighters[1].roundsWon ? g.fighters[0] : g.fighters[1];
  ctx.fillStyle = 'rgba(8,6,20,0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = winner.spec.color;
  ctx.font = 'bold 64px system-ui, sans-serif';
  ctx.fillText(winner.spec.name + ' WINS!', VIEW_W / 2, 240);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText(
    `${g.fighters[0].roundsWon} — ${g.fighters[1].roundsWon}  ·  ${g.fighters[0].spec.name} vs ${g.fighters[1].spec.name}`,
    VIEW_W / 2,
    282,
  );
  ctx.fillStyle = '#ffd23f';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText('Press R for a rematch', VIEW_W / 2, 330);
}

export function render(ctx, g, t) {
  drawStage(ctx, t, g.stage || 0);
  for (const f of g.fighters) drawFighter(ctx, f, t);
  drawProjectiles(ctx, g.projectiles);
  drawSparks(ctx, g.sparks);
  drawHud(ctx, g);

  // Stage name tag, bottom-left on the floor.
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('STAGE: ' + STAGES[g.stage || 0].name, 12, VIEW_H - 10);

  if (g.mode === 'title') drawTitle(ctx, g, t);
  else if (g.mode === 'intro') banner(ctx, 'ROUND ' + g.round, 'FIGHT! — ' + STAGES[g.stage || 0].name, '#ffd23f');
  else if (g.mode === 'roundEnd') banner(ctx, g.roundBanner, g.roundSub, '#ffd23f');
  else if (g.mode === 'ko') banner(ctx, 'K.O.!', g.koSub, '#ff4d4d');
  else if (g.mode === 'matchEnd') drawMatchEnd(ctx, g);
  else if (g.mode === 'paused') banner(ctx, 'PAUSED', 'Press P to resume', '#ffffff');
}
