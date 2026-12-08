// Rendering: a riverbank night pitch — striped grass, marked areas, lantern
// crowd, readable kits, scoreboard and clock, stamina and commentary.
import { W, H, PITCH, GOAL, TEAMS, clamp } from "./config.js";
import { clockText, goalMouthY } from "./world.js";

const crowdDots = [];
for (let i = 0; i < 900; i++) crowdDots.push({ x: Math.random() * W, y: Math.random(), c: ["#f4d58a", "#e8eef7", "#ffb52e", "#22c7b8", "#ff8fa3", "#9db8e8"][i % 6], p: Math.random() * 6.28 });

function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function text(ctx, str, x, y, size, color, align = "center", weight = 800) {
  ctx.font = `${weight} ${size}px system-ui, sans-serif`; ctx.textAlign = align; ctx.textBaseline = "middle";
  ctx.fillStyle = color; ctx.fillText(str, x, y);
}

function drawBackdrop(ctx, s, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, "#081a30"); sky.addColorStop(0.55, "#0d2c3f"); sky.addColorStop(1, "#123524");
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  // River glints behind the far stand and lantern strings over the crowd.
  ctx.fillStyle = "#0a3550"; ctx.fillRect(0, 84, W, 26);
  ctx.fillStyle = "rgba(140,220,255,.35)";
  for (let i = 0; i < 46; i++) ctx.fillRect((i * 173 + Math.sin(t + i) * 8) % W, 90 + (i % 4) * 5, 26, 2);
  for (const side of [0, 1]) {
    const y0 = side === 0 ? 52 : 660;
    for (let i = 0; i < 26; i++) {
      const x = 30 + i * 49, y = y0 + Math.sin(i * 0.9) * 7;
      ctx.strokeStyle = "rgba(255,220,150,.35)"; ctx.beginPath(); ctx.moveTo(x - 24, y - 6); ctx.quadraticCurveTo(x, y + 8, x + 24, y - 6); ctx.stroke();
      const glow = ctx.createRadialGradient(x, y + 6, 1, x, y + 6, 17);
      glow.addColorStop(0, "rgba(255,190,80,.85)"); glow.addColorStop(1, "rgba(255,190,80,0)");
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, y + 6, 17, 0, 7); ctx.fill();
      ctx.fillStyle = i % 2 ? "#ffb52e" : "#ff7a59"; rr(ctx, x - 4, y, 8, 12, 3); ctx.fill();
    }
  }
  // Crowd banks top and bottom; they bounce harder as the noise rises.
  for (const d of crowdDots) {
    const top = d.y < 0.5;
    const y = top ? 58 + d.y * 96 : 640 + (d.y - 0.5) * 120;
    const bounce = Math.abs(Math.sin(t * (2 + s.crowd * 7) + d.p)) * (1 + s.crowd * 6);
    ctx.fillStyle = d.c; ctx.beginPath(); ctx.arc(d.x, y - bounce, 2.6, 0, 7); ctx.fill();
  }
  for (const fx of [70, 1210]) { // floodlight pylons
    ctx.strokeStyle = "#dfe9f5"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(fx, 150); ctx.lineTo(fx, 34); ctx.stroke();
    const g = ctx.createRadialGradient(fx, 30, 2, fx, 30, 90);
    g.addColorStop(0, "rgba(255,250,220,.9)"); g.addColorStop(1, "rgba(255,250,220,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(fx, 30, 90, 0, 7); ctx.fill();
    ctx.fillStyle = "#fffbe8"; rr(ctx, fx - 22, 16, 44, 22, 4); ctx.fill();
  }
}

function drawPitch(ctx) {
  const { x, y, w, h } = PITCH;
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 26; ctx.shadowOffsetY = 10;
  rr(ctx, x - 26, y - 22, w + 52, h + 44, 18); ctx.fillStyle = "#14532d"; ctx.fill();
  ctx.restore();
  for (let i = 0; i < 14; i++) { ctx.fillStyle = i % 2 ? "#1d7a3f" : "#22914a"; ctx.fillRect(x + (w / 14) * i, y, w / 14 + 1, h); }
  const sheen = ctx.createLinearGradient(x, y, x, y + h);
  sheen.addColorStop(0, "rgba(255,255,220,.14)"); sheen.addColorStop(0.5, "rgba(255,255,220,0)"); sheen.addColorStop(1, "rgba(0,40,20,.22)");
  ctx.fillStyle = sheen; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = "rgba(255,255,255,.92)"; ctx.lineWidth = 3;
  ctx.strokeRect(x, y, w, h);
  ctx.beginPath(); ctx.moveTo(640, y); ctx.lineTo(640, y + h); ctx.stroke();
  ctx.beginPath(); ctx.arc(640, goalMouthY(), 74, 0, 7); ctx.stroke();
  ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(640, goalMouthY(), 4, 0, 7); ctx.fill();
  for (const side of [0, 1]) {
    const gx = side === 0 ? x : x + w, dir = side === 0 ? 1 : -1;
    ctx.strokeRect(Math.min(gx, gx + dir * 150), goalMouthY() - 138, 150, 276); // penalty box
    ctx.strokeRect(Math.min(gx, gx + dir * 58), goalMouthY() - 66, 58, 132); // six-yard box
    ctx.beginPath(); ctx.arc(gx + dir * 104, goalMouthY(), 4, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(gx + dir * 104, goalMouthY(), 62, dir > 0 ? -0.93 : Math.PI - 0.93, dir > 0 ? 0.93 : Math.PI + 0.93); ctx.stroke();
    // Goal frame + net
    const nx = side === 0 ? gx - GOAL.w : gx;
    ctx.fillStyle = "rgba(240,248,255,.20)"; ctx.fillRect(nx, goalMouthY() - GOAL.h / 2, GOAL.w, GOAL.h);
    ctx.strokeStyle = "rgba(255,255,255,.45)"; ctx.lineWidth = 1;
    for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.moveTo(nx + (GOAL.w / 5) * i, goalMouthY() - GOAL.h / 2); ctx.lineTo(nx + (GOAL.w / 5) * i, goalMouthY() + GOAL.h / 2); ctx.stroke(); }
    for (let i = 1; i < 9; i++) { ctx.beginPath(); ctx.moveTo(nx, goalMouthY() - GOAL.h / 2 + (GOAL.h / 9) * i); ctx.lineTo(nx + GOAL.w, goalMouthY() - GOAL.h / 2 + (GOAL.h / 9) * i); ctx.stroke(); }
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 5;
    ctx.strokeRect(nx, goalMouthY() - GOAL.h / 2, GOAL.w, GOAL.h);
  }
  ctx.lineWidth = 3; ctx.strokeStyle = "rgba(255,255,255,.92)";
  for (const [cx, cy, a] of [[x, y, 0], [x + w, y, Math.PI / 2], [x + w, y + h, Math.PI], [x, y + h, -Math.PI / 2]]) {
    ctx.beginPath(); ctx.arc(cx, cy, 18, a, a + Math.PI / 2); ctx.stroke();
  }
}

function drawPlayer(ctx, s, p, t) {
  const team = TEAMS[p.team], moving = Math.hypot(p.vx, p.vy) > 24;
  const bob = moving ? Math.abs(Math.sin(p.runPhase)) * 3 : Math.sin(t * 2 + p.num) * 0.8;
  const diveX = p.role === "GK" ? 0 : 0, diveY = p.role === "GK" ? p.dive * 34 : 0;
  ctx.fillStyle = "rgba(0,20,10,.35)"; ctx.beginPath(); ctx.ellipse(p.x, p.y + 17, 15, 5, 0, 0, 7); ctx.fill();
  if (p === s.controlled) {
    ctx.strokeStyle = "#fff3b0"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(p.x, p.y + 17, 21 + Math.sin(t * 6) * 2, 8, 0, 0, 7); ctx.stroke();
    ctx.fillStyle = "#fff3b0"; ctx.beginPath();
    ctx.moveTo(p.x - 7, p.y - 46); ctx.lineTo(p.x + 7, p.y - 46); ctx.lineTo(p.x, p.y - 35); ctx.fill();
  }
  ctx.save(); ctx.translate(p.x + diveX, p.y - bob + diveY);
  if (p.role === "GK" && Math.abs(p.dive) > 0.15) ctx.rotate(p.dive * 0.85);
  const legSwing = moving ? Math.sin(p.runPhase) * 9 : 3;
  ctx.strokeStyle = team.trim; ctx.lineWidth = 6; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-4, 6); ctx.lineTo(-4 - legSwing * 0.6, 17); ctx.moveTo(4, 6); ctx.lineTo(4 + legSwing * 0.6, 17); ctx.stroke();
  ctx.fillStyle = "#17202b"; // boots
  ctx.fillRect(-9 - legSwing * 0.6, 15, 9, 4); ctx.fillRect(1 + legSwing * 0.6, 15, 9, 4);
  ctx.fillStyle = team.trim; rr(ctx, -9, -2, 18, 11, 3); ctx.fill(); // shorts
  ctx.fillStyle = p.role === "GK" ? "#ff5d73" : team.kit; rr(ctx, -11, -22, 22, 22, 6); ctx.fill(); // shirt
  ctx.fillStyle = team.trim; ctx.fillRect(-11, -22, 22, 5);
  ctx.strokeStyle = team.skin[p.num % 4]; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-11, -17); ctx.lineTo(-17, -6 + legSwing * 0.4); ctx.moveTo(11, -17); ctx.lineTo(17, -6 - legSwing * 0.4); ctx.stroke();
  ctx.fillStyle = team.skin[p.num % 4]; ctx.beginPath(); ctx.arc(0, -29, 8, 0, 7); ctx.fill();
  ctx.fillStyle = "#241a12"; ctx.beginPath(); ctx.arc(0, -32, 8, Math.PI, 0); ctx.fill(); // hair
  text(ctx, String(p.num), 0, -11, 11, p.team === 0 ? "#123c69" : "#ffffff");
  ctx.restore();
  // Stamina tick under every player — pressing costs legs.
  ctx.fillStyle = "rgba(0,0,0,.45)"; rr(ctx, p.x - 13, p.y + 21, 26, 4, 2); ctx.fill();
  ctx.fillStyle = p.stamina > 0.55 ? "#7CFC9A" : p.stamina > 0.35 ? "#ffd166" : "#ff6b6b";
  rr(ctx, p.x - 13, p.y + 21, 26 * p.stamina, 4, 2); ctx.fill();
}

function drawBall(ctx, s) {
  const b = s.ball;
  ctx.fillStyle = "rgba(0,20,10,.4)"; ctx.beginPath(); ctx.ellipse(b.x, b.y + 8, 10 - clamp(b.z / 14, 0, 5), 4, 0, 0, 7); ctx.fill();
  const r = 9 + clamp(b.z / 22, 0, 5), by = b.y - b.z * 0.55;
  const g = ctx.createRadialGradient(b.x - 3, by - 4, 2, b.x, by, r + 3);
  g.addColorStop(0, "#ffffff"); g.addColorStop(1, "#c9d4e2");
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(b.x, by, r, 0, 7); ctx.fill();
  ctx.fillStyle = "#17202b";
  for (let i = 0; i < 5; i++) {
    const a = b.spin + (i * Math.PI * 2) / 5;
    ctx.beginPath(); ctx.arc(b.x + Math.cos(a) * r * 0.58, by + Math.sin(a) * r * 0.58, r * 0.24, 0, 7); ctx.fill();
  }
  ctx.beginPath(); ctx.arc(b.x, by, r * 0.3, 0, 7); ctx.fill();
}

function drawPassLanes(ctx, s) {
  const owner = s.ball.owner;
  if (!owner || owner.team !== 0) return;
  ctx.save(); ctx.setLineDash([7, 8]); ctx.lineWidth = 2.5;
  for (const m of s.players.filter((p) => p.team === 0 && p !== owner && p.role !== "GK")) {
    const blocked = s.players.some((o) => o.team === 1 && Math.hypot(o.x - (owner.x + m.x) / 2, o.y - (owner.y + m.y) / 2) < 52);
    ctx.strokeStyle = blocked ? "rgba(255,120,120,.35)" : "rgba(255,243,176,.75)";
    ctx.beginPath(); ctx.moveTo(owner.x, owner.y); ctx.lineTo(m.x, m.y); ctx.stroke();
  }
  ctx.restore();
}

function drawHud(ctx, s) {
  // Scoreboard + clock, top centre, readable at a glance.
  ctx.fillStyle = "rgba(6,18,32,.88)"; rr(ctx, 392, 14, 496, 62, 14); ctx.fill();
  ctx.strokeStyle = "rgba(255,181,46,.8)"; ctx.lineWidth = 2; rr(ctx, 392, 14, 496, 62, 14); ctx.stroke();
  ctx.fillStyle = TEAMS[0].kit; rr(ctx, 408, 30, 30, 30, 6); ctx.fill();
  ctx.fillStyle = TEAMS[1].kit; rr(ctx, 842, 30, 30, 30, 6); ctx.fill();
  text(ctx, "BANTARAN", 518, 36, 21, "#ffffff");
  text(ctx, "MUARA", 762, 36, 21, "#ffffff");
  text(ctx, `${s.score[0]} — ${s.score[1]}`, 640, 38, 34, "#ffe9a8");
  text(ctx, `⏱ ${clockText(s)}  ·  7v7  ·  ${["Kampung", "Derby", "Final"][s.difficulty]}`, 640, 64, 15, "#bfe3ff", "center", 700);
  ctx.fillStyle = "rgba(6,18,32,.82)"; rr(ctx, 520, 82, 240, 28, 14); ctx.fill();
  text(ctx, "🌙 BANTARAN DERBY", 640, 97, 16, "#ffe9a8");
  // Commentary ticker + controls, bottom.
  ctx.fillStyle = "rgba(6,18,32,.86)"; rr(ctx, 92, 664, 1096, 44, 12); ctx.fill();
  text(ctx, "🎙 " + s.commentary, 112, 686, 19, "#fff7dd", "left", 700);
  const poss = s.stats.possession[0] + s.stats.possession[1];
  if (poss > 2) text(ctx, `Possession ${Math.round((s.stats.possession[0] / poss) * 100)}% · Shots ${s.stats.shots[0]}–${s.stats.shots[1]}`, 1168, 686, 15, "#bfe3ff", "right", 700);
  text(ctx, "WASD move · Shift sprint · J pass · K through-ball · hold L + mouse aim = rising shot · Space press/tackle · 1/2/3 difficulty · P pause · R restart", 640, 648, 15, "rgba(255,255,255,.92)", "center", 700);
  if (s.charging) {
    ctx.fillStyle = "rgba(0,0,0,.55)"; rr(ctx, 540, 600, 200, 18, 9); ctx.fill();
    ctx.fillStyle = s.charge > 0.82 ? "#ff5d73" : "#ffb52e"; rr(ctx, 543, 603, 194 * s.charge, 12, 6); ctx.fill();
    text(ctx, "SHOT POWER", 640, 588, 14, "#ffffff");
  }
  if (s.bannerT > 0 && s.phase !== "fulltime") {
    ctx.save(); ctx.globalAlpha = clamp(s.bannerT, 0, 1);
    text(ctx, s.banner, 642, 196, 58, "rgba(0,0,0,.45)");
    text(ctx, s.banner, 640, 192, 58, "#ffe9a8");
    ctx.restore();
  }
}

function drawFullTime(ctx, s) {
  ctx.fillStyle = "rgba(4,14,26,.72)"; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "rgba(8,26,44,.96)"; rr(ctx, 340, 150, 600, 420, 22); ctx.fill();
  ctx.strokeStyle = "#ffb52e"; ctx.lineWidth = 3; rr(ctx, 340, 150, 600, 420, 22); ctx.stroke();
  text(ctx, "FULL TIME", 640, 205, 52, "#ffe9a8");
  text(ctx, `BANTARAN  ${s.score[0]} — ${s.score[1]}  MUARA`, 640, 268, 36, "#ffffff");
  const verdict = s.score[0] > s.score[1] ? "🏆 The riverbank cup stays in Bantaran!" : s.score[0] < s.score[1] ? "Muara take the derby — run it back with R." : "Honours even under the lanterns.";
  text(ctx, verdict, 640, 318, 21, "#bfe3ff", "center", 700);
  const poss = Math.max(1, s.stats.possession[0] + s.stats.possession[1]);
  const rows = [
    ["Possession", `${Math.round((s.stats.possession[0] / poss) * 100)}%`, `${Math.round((s.stats.possession[1] / poss) * 100)}%`],
    ["Shots", s.stats.shots[0], s.stats.shots[1]],
    ["Passes", s.stats.passes[0], s.stats.passes[1]],
    ["Tackles won", s.stats.tackles[0], s.stats.tackles[1]],
    ["Saves", s.stats.saves[0], s.stats.saves[1]],
  ];
  rows.forEach((r, i) => {
    const y = 360 + i * 34;
    text(ctx, String(r[1]), 500, y, 22, "#ffb52e"); text(ctx, r[0], 640, y, 19, "#dbeafe", "center", 700); text(ctx, String(r[2]), 780, y, 22, "#22c7b8");
  });
  text(ctx, "Press R for the rematch · 1/2/3 changes difficulty", 640, 548, 18, "#ffffff", "center", 700);
}

export function drawGame(ctx, s, t) {
  ctx.save();
  if (s.shake > 0) ctx.translate((Math.random() - 0.5) * s.shake, (Math.random() - 0.5) * s.shake);
  drawBackdrop(ctx, s, t);
  drawPitch(ctx);
  drawPassLanes(ctx, s);
  const sorted = [...s.players].sort((a, b) => a.y - b.y);
  for (const p of sorted) drawPlayer(ctx, s, p, t);
  drawBall(ctx, s);
  for (const c of s.confetti) {
    ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.r); ctx.fillStyle = c.c; ctx.fillRect(-4, -2, 8, 4); ctx.restore();
  }
  ctx.restore();
  drawHud(ctx, s);
  if (s.phase === "fulltime") drawFullTime(ctx, s);
  if (s.paused) { ctx.fillStyle = "rgba(4,14,26,.55)"; ctx.fillRect(0, 0, W, H); text(ctx, "PAUSED — P to resume", 640, 360, 44, "#ffffff"); }
}
