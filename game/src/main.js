// Boot and the one loop: the match kicks off at once, no menu in the way.
import { W, H } from "./config.js";
import { newMatch, stepMatch } from "./world.js";
import { drawGame } from "./render.js";
import { makeInput } from "./input.js";
import { stageShot } from "./shots.js";
import { unlockAudio, toggleMute, whistleSound } from "./audio.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
function fit() {
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.width = W; canvas.height = H;
  canvas.style.width = `${W * scale}px`; canvas.style.height = `${H * scale}px`;
  canvas.style.left = `${(window.innerWidth - W * scale) / 2}px`;
  canvas.style.top = `${(window.innerHeight - H * scale) / 2}px`;
  canvas.style.position = "fixed";
}
window.addEventListener("resize", fit); fit();

const params = new URLSearchParams(location.search);
let state = newMatch(1);
const shot = params.get("shot");
if (shot) stageShot(state, shot);
const input = makeInput(canvas);
window.addEventListener("pointerdown", unlockAudio);
window.addEventListener("keydown", unlockAudio);

let last = performance.now(), announced = "";
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  input.poll();
  if (input.pressed.has("r")) { state = newMatch(state.difficulty); whistleSound(false); }
  if (input.pressed.has("p")) state.paused = !state.paused;
  if (input.pressed.has("m")) toggleMute();
  for (const [key, level] of [["1", 0], ["2", 1], ["3", 2]])
    if (input.pressed.has(key)) state = newMatch(level);
  if (!state.paused && !shot) stepMatch(state, dt, input);
  input.endFrame();
  drawGame(ctx, state, now / 1000);
  const line = `${state.score[0]}-${state.score[1]} ${state.commentary}`;
  if (line !== announced) { announced = line; document.getElementById("status").textContent = line; }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
