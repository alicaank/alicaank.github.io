// Sample a tube around a trefoil, using a local frame along its centerline.
const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
const { cos, sin, PI, hypot } = Math;
const points = [];
let yaw = -.14, pitch = .16;
for (let i = 0; i < 370; i++) {
  const t = 2 * PI * i / 370;
  const x = sin(t) + 2 * sin(2*t);
  const y = cos(t) - 2 * cos(2*t);
  const z = -sin(3*t);
  const dx = cos(t) + 4 * cos(2*t);
  const dy = -sin(t) + 4 * sin(2*t);
  const dz = -3 * cos(3*t);
  const horizontal = hypot(dx, dy);
  const length = hypot(horizontal, dz);
  const u = dx / horizontal, v = dy / horizontal;
  for (let j = 0; j < 76; j++) {
    const angle = 2 * PI * j / 76 + t;
    const radius = .52 + (Math.random() - .5) ** 5 * 10;
    const a = radius * cos(angle), b = radius * sin(angle);
    points.push([x - v*a - u*b*dz/length, y + u*a - v*b*dz/length,
      z + b*horizontal/length]);
  }
}

let phase = 0;
function draw() {
  const angle = .347 + phase;
  const a = cos(angle), b = sin(angle);
  const orbit = yaw + .32 * sin(phase * 2);
  const w = canvas.width, h = canvas.height;
  const scale = h / 8.4;
  const c = cos(orbit), s = sin(orbit), p = cos(pitch), q = sin(pitch);
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#0646ee';
  for (const [x,y,z] of points) {
    const depth = c*z - s*x;
    const X = c*x + s*z, Y = p*y - q*depth;
    const light = .5 + (q*y + p*depth) / 8;
    ctx.globalAlpha = .13 + .75 * light;
    const size = scale * (.016 + light * .025);
    ctx.fillRect(w/2 + scale*(a*X + b*Y), h*.53 + scale*(a*Y - b*X), size, size);
  }
}

new ResizeObserver(() => {
  canvas.width = canvas.clientWidth * devicePixelRatio;
  canvas.height = canvas.clientHeight * devicePixelRatio;
  draw();
}).observe(canvas);

// One revolution every 90 seconds. Only draw while the illustration is visible.
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let paused = motion.matches, visible = false, drag = null;
let frame, lastTime;
function animate(now) {
  const elapsed = now - lastTime;
  if (elapsed >= 1000 / 30 - 1) {
    phase += Math.min(elapsed, 100) * 2 * PI / 90000;
    lastTime = now;
    draw();
  }
  frame = requestAnimationFrame(animate);
}
function syncMotion() {
  cancelAnimationFrame(frame);
  canvas.title = paused ? 'Drag to rotate · Click to resume' : 'Drag to rotate · Click to pause';
  if (paused || drag || !visible || document.hidden) return;
  lastTime = performance.now();
  frame = requestAnimationFrame(animate);
}
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  syncMotion();
}).observe(canvas);
document.addEventListener('visibilitychange', syncMotion);
motion.addEventListener('change', () => {
  paused = motion.matches;
  syncMotion();
});

canvas.onpointerdown = e => {
  if (drag || e.button !== 0) return;
  canvas.setPointerCapture(e.pointerId);
  drag = {id: e.pointerId, x: e.clientX, y: e.clientY, yaw, pitch, moved: false};
  syncMotion();
};
canvas.onpointermove = e => {
  if (drag?.id !== e.pointerId) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if (!drag.moved && hypot(dx, dy) < 4) return;
  drag.moved = true;
  yaw = drag.yaw + dx / 130;
  pitch = drag.pitch - dy / 130;
  draw();
};
canvas.onpointerup = e => {
  if (drag?.id === e.pointerId && !drag.moved) paused = !paused;
};
canvas.onlostpointercapture = e => {
  if (drag?.id !== e.pointerId) return;
  drag = null;
  syncMotion();
};
canvas.onkeydown = e => {
  if (e.key === ' ' || e.key === 'Enter') {
    e.preventDefault();
    if (!e.repeat) paused = !paused;
    syncMotion();
    return;
  }
  const delta = {ArrowLeft: [-1,0], ArrowRight: [1,0], ArrowUp: [0,1], ArrowDown: [0,-1]}[e.key];
  if (!delta) return;
  e.preventDefault();
  yaw += delta[0] / 8;
  pitch += delta[1] / 8;
  draw();
};
