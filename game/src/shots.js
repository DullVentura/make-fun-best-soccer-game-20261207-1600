// Screenshot scenes, staged by playing the real match forward: a charged
// rising shot on the cover, a two-man press, a goal celebration, full time.
import { PITCH, MATCH_SECONDS } from "./config.js";
import { goalMouthY, stepMatch, shootBall, say } from "./world.js";

const idle = { dx: 0, dy: 0, sprint: false, pass: false, through: false, shootHeld: false, tackle: false, switchPlayer: false, mouse: null };
function place(s, team, role, x, y) { const p = s.players.find((q) => q.team === team && q.role === role); p.x = x; p.y = y; return p; }
function play(s, secs) { for (let t = 0; t < secs; t += 1 / 60) stepMatch(s, 1 / 60, idle); }

export function stageShot(s, name) {
  if (name === "cover") {
    s.score = [2, 1]; s.time = MATCH_SECONDS * (67 / 90);
    const st = place(s, 0, "ST", 952, 392), lm = place(s, 0, "LM", 812, 238), rm = place(s, 0, "RM", 836, 548);
    place(s, 0, "CM", 742, 392); place(s, 1, "LB", 1010, 300); place(s, 1, "RB", 1024, 486);
    place(s, 1, "CM", 900, 452); place(s, 1, "GK", PITCH.x + PITCH.w - 40, 330);
    s.ball.owner = st; s.ball.x = st.x + 20; s.ball.y = st.y + 13; s.controlled = st;
    s.crowd = 0.8;
    say(s, "through");
    for (const q of s.players) if (q.team === 1) q.kickCd = 2;
    play(s, 0.12); s.ball.owner = st; s.ball.x = st.x + 20; s.ball.y = st.y + 13; s.controlled = st; s.charging = true; s.charge = 0.78; say(s, "through"); // keep lanes + power bar in frame
    void lm; void rm;
  } else if (name === "press") {
    s.score = [1, 1]; s.time = MATCH_SECONDS * (34 / 90);
    const carrier = place(s, 1, "CM", 700, 360);
    place(s, 0, "CM", 648, 330); place(s, 0, "ST", 716, 292); place(s, 0, "LM", 560, 220); place(s, 0, "RM", 580, 520);
    place(s, 1, "LM", 820, 210); place(s, 1, "RM", 830, 530); place(s, 1, "ST", 920, 380);
    s.ball.owner = carrier; s.ball.x = carrier.x - 20; s.ball.y = carrier.y + 13;
    s.controlled = s.players.find((p) => p.team === 0 && p.role === "CM");
    say(s, "press"); s.crowd = 0.55; carrier.kickCd = 3;
    play(s, 0.5); s.ball.owner = carrier; s.ball.x = carrier.x - 20; s.ball.y = carrier.y + 13; say(s, "press");
  } else if (name === "goal") {
    s.score = [2, 1]; s.time = MATCH_SECONDS * (78 / 90);
    const st = place(s, 0, "ST", 1052, 350);
    place(s, 0, "LM", 980, 260); place(s, 0, "RM", 990, 470); place(s, 1, "GK", PITCH.x + PITCH.w - 52, 452);
    s.ball.owner = st; s.ball.x = st.x + 20; s.ball.y = st.y + 13; s.controlled = st;
    shootBall(s, st, 0.92, goalMouthY() - 42);
    play(s, 0.55); // ball crossing the line, banner up, confetti falling
    if (s.phase !== "goal") { s.phase = "goal"; s.banner = "GOAL — BANTARAN!"; s.bannerT = 3; s.crowd = 1; }
    play(s, 0.4);
  } else if (name === "end") {
    s.score = [3, 2]; s.time = MATCH_SECONDS - 0.01;
    s.stats = { shots: [11, 8], passes: [64, 51], possession: [82, 68], tackles: [9, 7], saves: [4, 6] };
    play(s, 0.2);
  }
  return s;
}
