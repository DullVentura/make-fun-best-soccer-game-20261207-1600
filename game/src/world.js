// Match world: ball physics with a rising shot, pressing and passing AI,
// stamina, keepers who dive, throw-ins, corners, goals and a match that ends.
import { PITCH, GOAL, FORMATION, MATCH_SECONDS, DIFFICULTY, COMMENTARY, clamp, dist } from "./config.js";
import { kickSound, whistleSound, goalSound, postSound, setCrowd } from "./audio.js";

export const goalMouthY = () => PITCH.y + PITCH.h / 2;
export const attackDir = (team) => (team === 0 ? 1 : -1);
export const goalX = (team) => (team === 0 ? PITCH.x + PITCH.w : PITCH.x); // goal this team attacks

function makePlayers() {
  const players = [];
  for (let team = 0; team < 2; team++)
    FORMATION.forEach((f, i) => {
      const fx = team === 0 ? f.x : 1 - f.x;
      players.push({
        team, role: f.role, pace: f.pace, home: { x: PITCH.x + fx * PITCH.w, y: PITCH.y + f.y * PITCH.h },
        x: 0, y: 0, vx: 0, vy: 0, face: attackDir(team), stamina: 1, kickCd: 0, dive: 0, num: i + 1, runPhase: Math.random() * 6,
      });
    });
  return players;
}

export function newMatch(difficulty = 1) {
  const s = {
    phase: "play", difficulty, time: 0, score: [0, 0], players: makePlayers(),
    ball: { x: 640, y: goalMouthY(), vx: 0, vy: 0, z: 0, vz: 0, owner: null, lastTouch: 0, spin: 0 },
    controlled: null, charge: 0, charging: false, banner: "", bannerT: 0,
    commentary: COMMENTARY.kickoff, crowd: 0.25, confetti: [], shake: 0,
    stats: { shots: [0, 0], passes: [0, 0], possession: [0, 0], tackles: [0, 0], saves: [0, 0] },
    restartT: 0, scorer: -1, passTarget: null, message: "",
  };
  kickoff(s, 0);
  return s;
}

export function kickoff(s, team) {
  for (const p of s.players) { p.x = p.home.x; p.y = p.home.y; p.vx = p.vy = 0; p.dive = 0; }
  const st = s.players.find((p) => p.team === team && p.role === "ST");
  st.x = 640 - attackDir(team) * 26; st.y = goalMouthY();
  Object.assign(s.ball, { x: 640, y: goalMouthY(), vx: 0, vy: 0, z: 0, vz: 0, owner: st, lastTouch: team });
  s.phase = "play"; s.charge = 0; s.charging = false;
  pickControlled(s);
}

function pickControlled(s) {
  const b = s.ball;
  if (b.owner && b.owner.team === 0) { s.controlled = b.owner; return; }
  let best = null, bd = 1e9;
  for (const p of s.players) if (p.team === 0 && p.role !== "GK") { const d = dist(p, b); if (d < bd) { bd = d; best = p; } }
  s.controlled = best;
}

export function say(s, key) { s.commentary = COMMENTARY[key] || key; }
function banner(s, text, secs = 2.2) { s.banner = text; s.bannerT = secs; }

export function passBall(s, from, through = false, aim = null) {
  const mates = s.players.filter((p) => p.team === from.team && p !== from && p.role !== "GK");
  let target = null, bestScore = -1e9;
  for (const m of mates) {
    const forward = (m.x - from.x) * attackDir(from.team);
    const lane = Math.min(...s.players.filter((p) => p.team !== from.team).map((o) => dist(o, m)));
    let score = forward * 1.4 + lane * 1.1 - dist(from, m) * 0.35;
    if (aim) score -= Math.hypot(m.x - aim.x, m.y - aim.y) * 1.6;
    if (through) score += forward * 1.6;
    if (score > bestScore) { bestScore = score; target = m; }
  }
  if (!target) return;
  const lead = through ? 0.55 : 0.18;
  const tx = target.x + target.vx * lead + (through ? attackDir(from.team) * 90 : 0);
  const ty = clamp(target.y + target.vy * lead, PITCH.y + 24, PITCH.y + PITCH.h - 24);
  kickToward(s, from, tx, ty, through ? 560 : 430, 0);
  s.passTarget = target; s.stats.passes[from.team]++;
  say(s, through ? "through" : "pass");
}

export function shootBall(s, from, power = 0.7, aimY = null) {
  const gx = goalX(from.team);
  const ty = aimY ?? goalMouthY() + (Math.random() < 0.5 ? -1 : 1) * (GOAL.h / 2 - 16 - Math.random() * 22);
  kickToward(s, from, gx + attackDir(from.team) * 30, ty, 520 + power * 520, power * 300);
  s.stats.shots[from.team]++; s.crowd = Math.min(1, s.crowd + 0.45);
  say(s, "shot");
}

function kickToward(s, from, tx, ty, speed, vz) {
  const b = s.ball, dx = tx - b.x, dy = ty - b.y, d = Math.hypot(dx, dy) || 1;
  b.vx = (dx / d) * speed; b.vy = (dy / d) * speed; b.vz = vz; b.z = Math.max(b.z, 2);
  b.owner = null; b.lastTouch = from.team; from.kickCd = 0.45;
  kickSound(clamp(speed / 1000, 0.2, 1));
}

function movePlayer(s, p, tx, ty, speed, dt) {
  const dx = tx - p.x, dy = ty - p.y, d = Math.hypot(dx, dy);
  if (d < 4) { p.vx *= 0.8; p.vy *= 0.8; return; }
  const sp = speed * p.pace * (0.72 + 0.28 * p.stamina);
  p.vx = (dx / d) * sp; p.vy = (dy / d) * sp;
  p.x += p.vx * dt; p.y += p.vy * dt;
  if (Math.abs(p.vx) > 12) p.face = Math.sign(p.vx);
  p.runPhase += dt * sp * 0.055;
  p.stamina = clamp(p.stamina - dt * (sp > 235 ? 0.055 : 0.012), 0.25, 1);
}

function aiTeam(s, team, dt, input) {
  const diff = DIFFICULTY[s.difficulty], b = s.ball, dir = attackDir(team);
  const mine = s.players.filter((p) => p.team === team);
  const sorted = [...mine].filter((p) => p.role !== "GK").sort((a, c) => dist(a, b) - dist(c, b));
  const pressers = b.owner && b.owner.team !== team ? sorted.slice(0, team === 1 ? 2 : 1) : [];
  for (const p of mine) {
    p.kickCd = Math.max(0, p.kickCd - dt);
    p.stamina = clamp(p.stamina + dt * 0.02, 0.25, 1);
    if (p === s.controlled && team === 0) continue;
    if (p.role === "GK") {
      const gx = team === 0 ? PITCH.x + 34 : PITCH.x + PITCH.w - 34;
      const threat = Math.abs(b.x - gx) < 330;
      movePlayer(s, p, gx, clamp(goalMouthY() + (b.y - goalMouthY()) * (threat ? 0.62 : 0.3), goalMouthY() - 78, goalMouthY() + 78), 250, dt);
      if (b.owner === p && p.kickCd <= 0) { passBall(s, p); }
      continue;
    }
    if (b.owner === p) {
      if (team === 1) { // Muara builds up: dribble, pass under pressure, shoot in range
        const gx = goalX(1), nearest = Math.min(...s.players.filter((q) => q.team === 0).map((q) => dist(q, p)));
        if (Math.abs(gx - p.x) < 262 && Math.abs(p.y - goalMouthY()) < 210 && p.kickCd <= 0 && Math.random() < dt * 1.1 * diff.shot) shootBall(s, p, 0.55 + Math.random() * 0.4);
        else if (nearest < 86 && p.kickCd <= 0 && Math.random() < dt * 3) passBall(s, p, Math.random() < 0.3);
        else movePlayer(s, p, gx, goalMouthY() + Math.sin(s.time * 1.7 + p.num) * 130, 205 * diff.aiPace, dt);
      } else movePlayer(s, p, p.x + dir * 60, p.y, 150, dt);
      continue;
    }
    if (pressers.includes(p)) {
      const lead = team === 1 ? diff.press : 0.8;
      movePlayer(s, p, b.x + b.vx * 0.12 * lead, b.y + b.vy * 0.12 * lead, (team === 1 ? 238 * diff.aiPace : 225), dt);
      continue;
    }
    if (!b.owner && sorted[0] === p && dist(p, b) < 340) { movePlayer(s, p, b.x + b.vx * 0.25, b.y + b.vy * 0.25, 240, dt); continue; }
    // Shape: home shifted toward the ball, wider when attacking — lanes to pass into.
    const attacking = b.owner && b.owner.team === team;
    const shiftX = (b.x - 640) * (attacking ? 0.34 : 0.22);
    const widen = attacking ? 1.18 : 0.92;
    movePlayer(s, p, clamp(p.home.x + shiftX, PITCH.x + 26, PITCH.x + PITCH.w - 26),
      clamp(goalMouthY() + (p.home.y - goalMouthY()) * widen + (b.y - goalMouthY()) * 0.14, PITCH.y + 26, PITCH.y + PITCH.h - 26), 185, dt);
  }
}

function playerControl(s, dt, input) {
  const p = s.controlled, b = s.ball;
  if (!p) return;
  p.kickCd = Math.max(0, p.kickCd - dt);
  const sprint = input.sprint && p.stamina > 0.3;
  const speed = sprint ? 292 : 218;
  if (input.dx || input.dy) {
    const d = Math.hypot(input.dx, input.dy);
    movePlayer(s, p, p.x + (input.dx / d) * 120, p.y + (input.dy / d) * 120, speed, dt);
    if (sprint) p.stamina = clamp(p.stamina - dt * 0.16, 0.2, 1);
  } else { p.vx *= 0.75; p.vy *= 0.75; p.stamina = clamp(p.stamina + dt * 0.05, 0.2, 1); }
  if (b.owner === p) {
    if (input.pass && p.kickCd <= 0) passBall(s, p, false, input.mouse);
    else if (input.through && p.kickCd <= 0) passBall(s, p, true, input.mouse);
    if (input.shootHeld) { s.charging = true; s.charge = clamp(s.charge + dt * 1.5, 0, 1); }
    else if (s.charging) {
      const aimY = input.mouse ? clamp(input.mouse.y, goalMouthY() - GOAL.h / 2 + 8, goalMouthY() + GOAL.h / 2 - 8) : null;
      shootBall(s, p, 0.35 + s.charge * 0.65, aimY);
      s.charging = false; s.charge = 0;
    }
  } else {
    s.charging = false; s.charge = 0;
    if (input.tackle && b.owner && b.owner.team === 1 && dist(p, b.owner) < 46 && p.kickCd <= 0) {
      const victim = b.owner;
      if (p.stamina > 0.35 && Math.random() < 0.78) {
        b.owner = p; b.lastTouch = 0; s.stats.tackles[0]++; say(s, "press"); s.crowd = Math.min(1, s.crowd + 0.2);
      } else { p.kickCd = 0.8; p.stamina = clamp(p.stamina - 0.12, 0.2, 1); }
      victim.kickCd = Math.max(victim.kickCd, 0.25);
    }
  }
  if (input.switchPlayer) pickControlled(s);
}

function ballStep(s, dt) {
  const b = s.ball;
  if (b.owner) {
    const o = b.owner;
    b.x = o.x + o.face * 20; b.y = o.y + 13; b.z = 0; b.vx = o.vx; b.vy = o.vy;
    s.stats.possession[o.team] += dt;
    // A presser close enough can nick it — shaping a move beats holding on.
    for (const q of s.players) {
      if (q.team !== o.team && q.role !== "GK" && q !== s.controlled && dist(q, o) < 30 && q.kickCd <= 0 && o.kickCd <= 0) {
        if (Math.random() < dt * (q.team === 1 ? 2.4 * DIFFICULTY[s.difficulty].press : 1.6)) {
          b.owner = q; b.lastTouch = q.team; o.kickCd = 0.7; q.kickCd = 0.3;
          s.stats.tackles[q.team]++; say(s, "press");
        }
      }
    }
    return;
  }
  b.x += b.vx * dt; b.y += b.vy * dt;
  b.vz -= 620 * dt; b.z += b.vz * dt;
  if (b.z <= 0) { b.z = 0; b.vz = Math.abs(b.vz) > 90 ? -b.vz * 0.42 : 0; }
  const drag = Math.exp(-dt * (b.z > 4 ? 0.25 : 0.85));
  b.vx *= drag; b.vy *= drag; b.spin += Math.hypot(b.vx, b.vy) * dt * 0.04;
  const speed = Math.hypot(b.vx, b.vy);
  // Posts and crossbar height: a rising shot can sail over.
  for (const side of [0, 1]) {
    const gx = side === 0 ? PITCH.x : PITCH.x + PITCH.w;
    for (const py of [goalMouthY() - GOAL.h / 2, goalMouthY() + GOAL.h / 2])
      if (Math.hypot(b.x - gx, b.y - py) < 13 && speed > 160) { b.vx *= -0.55; b.vy += (b.y - py) * 4; postSound(); banner(s, "OFF THE POST!", 1.4); }
  }
  // Keeper dive / catch / parry.
  for (const gk of s.players.filter((p) => p.role === "GK")) {
    const ownGoalX = gk.team === 0 ? PITCH.x : PITCH.x + PITCH.w;
    if (Math.abs(b.x - ownGoalX) < 190 && speed > 240 && Math.sign(b.vx) === (gk.team === 0 ? -1 : 1)) gk.dive = clamp((b.y - gk.y) / 70, -1, 1);
    if (dist(gk, b) < 34 && b.z < 64 && gk.kickCd <= 0) {
      if (speed < 430) { b.owner = gk; b.vx = b.vy = 0; gk.kickCd = 0.9; s.stats.saves[gk.team]++; say(s, "save"); }
      else { b.vx *= -0.45; b.vy += (Math.random() - 0.5) * 320; b.vz = 160; gk.kickCd = 0.6; s.stats.saves[gk.team]++; say(s, "save"); s.crowd = Math.min(1, s.crowd + 0.3); }
      return;
    }
  }
  // First touch: control a slow ball, deflect a fast one.
  for (const p of s.players) {
    if (p.role === "GK" || p.kickCd > 0.18) continue;
    if (dist(p, b) < 27 && b.z < 42) {
      if (speed < 470 || p === s.passTarget) { b.owner = p; b.lastTouch = p.team; s.passTarget = null; pickControlled(s); }
      else { b.vx = p.vx + (Math.random() - 0.5) * 180; b.vy = p.vy + (Math.random() - 0.5) * 180; b.lastTouch = p.team; }
      return;
    }
  }
  // Goals.
  const inMouth = Math.abs(b.y - goalMouthY()) < GOAL.h / 2 && b.z < 58;
  if (inMouth && b.x > PITCH.x + PITCH.w + 16) return goalScored(s, 0);
  if (inMouth && b.x < PITCH.x - 16) return goalScored(s, 1);
  // Out of play: throw-in, corner or goal kick — the match never stalls.
  if (b.y < PITCH.y - 14 || b.y > PITCH.y + PITCH.h + 14) return restart(s, "throwin");
  if (b.x < PITCH.x - 18 || b.x > PITCH.x + PITCH.w + 18) {
    const defending = b.x < PITCH.x ? 0 : 1;
    return restart(s, b.lastTouch === defending ? "corner" : "goalkick");
  }
}

function restart(s, kind) {
  const b = s.ball;
  if (kind === "throwin") {
    const team = 1 - b.lastTouch;
    const taker = s.players.filter((p) => p.team === team && p.role !== "GK").sort((a, c) => dist(a, b) - dist(c, b))[0];
    b.x = clamp(b.x, PITCH.x + 30, PITCH.x + PITCH.w - 30);
    b.y = b.y < goalMouthY() ? PITCH.y + 16 : PITCH.y + PITCH.h - 16;
    taker.x = b.x; taker.y = b.y; b.owner = taker; b.vx = b.vy = b.z = 0; say(s, "throwin");
  } else if (kind === "corner") {
    const team = b.x < PITCH.x ? 1 : 0;
    const taker = s.players.find((p) => p.team === team && p.role === "RM");
    b.x = (team === 0 ? PITCH.x + PITCH.w - 18 : PITCH.x + 18);
    b.y = b.y < goalMouthY() ? PITCH.y + 18 : PITCH.y + PITCH.h - 18;
    taker.x = b.x; taker.y = b.y; b.owner = taker; b.vx = b.vy = b.z = 0; say(s, "corner"); banner(s, "CORNER", 1.2);
  } else {
    const team = b.x < PITCH.x ? 0 : 1;
    const gk = s.players.find((p) => p.team === team && p.role === "GK");
    b.x = gk.x; b.y = gk.y; b.owner = gk; b.vx = b.vy = b.z = 0; gk.kickCd = 0.7;
  }
  pickControlled(s);
}

function goalScored(s, team) {
  s.score[team]++; s.scorer = team; s.phase = "goal"; s.restartT = 3.2; s.crowd = 1; s.shake = 7;
  banner(s, team === 0 ? "GOAL — BANTARAN!" : "GOAL — MUARA!", 3);
  say(s, "goal"); goalSound(); whistleSound(false);
  for (let i = 0; i < 130; i++)
    s.confetti.push({ x: Math.random() * 1280, y: -20 - Math.random() * 220, vx: (Math.random() - 0.5) * 60, vy: 90 + Math.random() * 150, c: ["#ffb52e", "#22c7b8", "#fff3d6", "#ff5d73"][i % 4], r: Math.random() * 6 });
}

export function stepMatch(s, dt, input) {
  s.bannerT = Math.max(0, s.bannerT - dt);
  s.shake = Math.max(0, s.shake - dt * 14);
  s.crowd = Math.max(0.18, s.crowd - dt * 0.09);
  setCrowd(s.crowd);
  for (const c of s.confetti) { c.x += c.vx * dt; c.y += c.vy * dt; c.r += dt * 4; }
  s.confetti = s.confetti.filter((c) => c.y < 760);
  if (s.phase === "fulltime") return;
  if (s.phase === "goal") {
    s.restartT -= dt;
    for (const p of s.players) if (p.team === s.scorer) { p.y -= Math.abs(Math.sin(s.time * 7 + p.num)) * 46 * dt; p.runPhase += dt * 9; }
    s.time += dt;
    if (s.restartT <= 0) { if (s.time >= MATCH_SECONDS) return fullTime(s); kickoff(s, 1 - s.scorer); say(s, "kickoff"); }
    return;
  }
  s.time += dt;
  if (s.time >= MATCH_SECONDS) return fullTime(s);
  aiTeam(s, 1, dt, input);
  aiTeam(s, 0, dt, input);
  playerControl(s, dt, input);
  for (const p of s.players) {
    p.x = clamp(p.x, PITCH.x - 8, PITCH.x + PITCH.w + 8);
    p.y = clamp(p.y, PITCH.y + 8, PITCH.y + PITCH.h - 8);
    p.dive *= Math.exp(-dt * 3);
  }
  ballStep(s, dt);
  if (s.ball.owner && s.ball.owner.team === 0) s.controlled = s.ball.owner;
}

function fullTime(s) {
  s.phase = "fulltime"; s.time = MATCH_SECONDS;
  banner(s, "FULL TIME", 99); say(s, "fulltime"); whistleSound(true); s.crowd = 0.85;
}

export const clockText = (s) => {
  const mins = Math.min(90, Math.floor((s.time / MATCH_SECONDS) * 90));
  const secs = Math.floor((((s.time / MATCH_SECONDS) * 90) % 1) * 60);
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
};
