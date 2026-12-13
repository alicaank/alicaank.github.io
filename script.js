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

function draw() {
  const w = canvas.width, h = canvas.height;
  const scale = h / 8.4;
  const c = cos(yaw), s = sin(yaw), p = cos(pitch), q = sin(pitch);
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#0646ee';
  for (const [x,y,z] of points) {
    const depth = c*z - s*x;
    const X = c*x + s*z, Y = p*y - q*depth;
    const light = .5 + (q*y + p*depth) / 8;
    ctx.globalAlpha = .13 + .75 * light;
    const size = scale * (.016 + light * .025);
    ctx.fillRect(w/2 + scale*(.94*X + .34*Y), h*.53 + scale*(.94*Y - .34*X), size, size);
  }
}

new ResizeObserver(() => {
  canvas.width = canvas.clientWidth * devicePixelRatio;
  canvas.height = canvas.clientHeight * devicePixelRatio;
  draw();
}).observe(canvas);

canvas.onpointerdown = e => canvas.setPointerCapture(e.pointerId);
canvas.onpointermove = e => {
  if (!canvas.hasPointerCapture(e.pointerId)) return;
  yaw += e.movementX / 130;
  pitch -= e.movementY / 130;
  draw();
};
canvas.onkeydown = e => {
  const delta = {ArrowLeft: [-1,0], ArrowRight: [1,0], ArrowUp: [0,1], ArrowDown: [0,-1]}[e.key];
  if (!delta) return;
  e.preventDefault();
  yaw += delta[0] / 8;
  pitch += delta[1] / 8;
  draw();
};
