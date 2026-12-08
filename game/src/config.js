// Bantaran Derby — pitch geometry, kits, formations and match tuning.
export const W = 1280, H = 720;
export const PITCH = { x: 92, y: 118, w: 1096, h: 512 };
export const GOAL = { w: 34, h: 132 };
export const MATCH_SECONDS = 150; // a full 90' clock in two and a half minutes
export const TEAMS = [
  { name: "BANTARAN", short: "BAN", kit: "#ffb52e", trim: "#123c69", skin: ["#8a5a3b", "#c98a5a", "#6e452a", "#e0aa7e"] },
  { name: "MUARA", short: "MUA", kit: "#22c7b8", trim: "#5b1e63", skin: ["#c98a5a", "#8a5a3b", "#e0aa7e", "#6e452a"] },
];
// 7v7: keeper, two backs, three across the middle, one striker. x/y are
// fractions of the pitch for the left-hand team; the right team mirrors x.
export const FORMATION = [
  { role: "GK", x: 0.035, y: 0.50, pace: 0.82 },
  { role: "LB", x: 0.20, y: 0.20, pace: 0.96 },
  { role: "RB", x: 0.20, y: 0.80, pace: 0.96 },
  { role: "LM", x: 0.40, y: 0.16, pace: 1.04 },
  { role: "CM", x: 0.38, y: 0.50, pace: 1.00 },
  { role: "RM", x: 0.40, y: 0.84, pace: 1.04 },
  { role: "ST", x: 0.56, y: 0.50, pace: 1.10 },
];
export const DIFFICULTY = [
  { name: "Kampung", aiPace: 0.86, press: 0.55, shot: 0.75 },
  { name: "Derby", aiPace: 0.97, press: 0.85, shot: 0.95 },
  { name: "Final", aiPace: 1.06, press: 1.15, shot: 1.12 },
];
export const COMMENTARY = {
  kickoff: "Kick-off under the river lights — Bantaran in amber, Muara in teal!",
  pass: "Threaded through the lane — shaping the move, not chasing it.",
  through: "Through-ball! The line is beaten, the crowd rises…",
  press: "Two shirts hunt as one — that is a proper press!",
  shot: "Struck rising toward the far corner!",
  save: "The keeper flies across and palms it away!",
  goal: "GOAL! The riverbank erupts — flags, drums and lanterns!",
  corner: "Corner ball. Everyone up, near post crowded.",
  throwin: "Throw-in on the touchline, quickly taken.",
  fulltime: "Full time at the Bantaran — what a derby that was.",
};
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const lerp = (a, b, t) => a + (b - a) * t;
