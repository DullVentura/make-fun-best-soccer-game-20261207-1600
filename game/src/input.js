// Keyboard + mouse: WASD/arrows move, Shift sprints, J passes, K threads a
// through-ball, holding L charges a rising shot aimed with the mouse,
// Space presses and tackles.
export function makeInput(canvas) {
  const keys = new Set();
  const input = { dx: 0, dy: 0, sprint: false, pass: false, through: false, shootHeld: false, tackle: false, switchPlayer: false, mouse: null, pressed: new Set() };
  const down = (e) => {
    const k = e.key.toLowerCase();
    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(k)) e.preventDefault();
    if (!keys.has(k)) input.pressed.add(k);
    keys.add(k);
  };
  const up = (e) => keys.delete(e.key.toLowerCase());
  window.addEventListener("keydown", down);
  window.addEventListener("keyup", up);
  const setMouse = (e) => {
    const r = canvas.getBoundingClientRect();
    input.mouse = { x: ((e.clientX - r.left) / r.width) * 1280, y: ((e.clientY - r.top) / r.height) * 720 };
  };
  canvas.addEventListener("pointermove", setMouse);
  canvas.addEventListener("pointerdown", (e) => { setMouse(e); input.shootHeld = true; input.pressed.add("pointer"); });
  window.addEventListener("pointerup", () => { if (!keys.has("l") && !keys.has("c")) input.shootHeld = false; });
  input.poll = () => {
    input.dx = (keys.has("d") || keys.has("arrowright") ? 1 : 0) - (keys.has("a") || keys.has("arrowleft") ? 1 : 0);
    input.dy = (keys.has("s") || keys.has("arrowdown") ? 1 : 0) - (keys.has("w") || keys.has("arrowup") ? 1 : 0);
    input.sprint = keys.has("shift");
    input.pass = input.pressed.has("j") || input.pressed.has("z");
    input.through = input.pressed.has("k") || input.pressed.has("x");
    input.tackle = input.pressed.has(" ") || input.pressed.has("j") || input.pressed.has("z");
    input.switchPlayer = input.pressed.has("q") || input.pressed.has("tab");
    if (keys.has("l") || keys.has("c")) input.shootHeld = true;
    else if (!input.pressed.has("pointer")) input.shootHeld = input.shootHeld && false;
    return input;
  };
  input.endFrame = () => input.pressed.clear();
  return input;
}
