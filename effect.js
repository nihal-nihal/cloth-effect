document.body.style.background = "#15182a";
// A spring lattice with a restoring force at every rest point.
const mesh = [];
for (let j = 0; j < 14; j++)
  for (let i = 0; i < 23; i++) {
    const x = 190 + 14 * (i - 11),
      y = 250 + 14 * (j - 6.5);
    const blend = (a, b, d) => exp(-((i - a) ** 2 + (j - b) ** 2) / d);
    const red = blend(2, 4, 92),
      blue = blend(10, 14, 50),
      mint = blend(23, 14, 80);
    mesh.push({
      x,
      y,
      a: x,
      b: y,
      vx: 0,
      vy: 0,
      color:
        "rgb(" +
        [
          248 - 210 * blue - 179 * mint,
          174 + 55 * mint - 98 * red,
          85 + 126 * blue + 95 * mint,
        ].join(",") +
        ")",
    });
  }
let origin;
run(
  380,
  500,
  (dt) => {
    for (let pass = 0; pass < 4; pass++) {
      const h = dt / 4;
      for (let n = 0; n < mesh.length; n++) {
        const p = mesh[n],
          u = p.x - p.a,
          v = p.y - p.b;
        let fx = -100 * u,
          fy = -100 * v;
        for (const m of [
          n - 23,
          n + 23,
          n % 23 ? n - 1 : -1,
          n % 23 < 22 ? n + 1 : -1,
        ]) {
          const q = mesh[m];
          if (!q) continue;
          fx += 290 * (q.x - q.a - u);
          fy += 290 * (q.y - q.b - v);
        }
        if (origin) {
          const dist = hypot(p.a - origin.x, p.b - origin.y);
          const pull = exp(-(dist * dist) / 9300);
          fx += 190 * pull * (0.68 * (pointer.x - origin.x) - u);
          fy += 190 * pull * (0.68 * (pointer.y - origin.y) - v);
        }
        p.vx += (fx - p.vx * 13) * h;
        p.vy += (fy - p.vy * 13) * h;
      }
      for (const p of mesh) {
        p.x += p.vx * h;
        p.y += p.vy * h;
      }
    }
    for (const p of mesh) {
      const s = 12.5 - 5.5 * clamp(hypot(p.x - p.a, p.y - p.b) / 68);
      box(p.x - s / 2, p.y - s / 2, s, s, 4, p.color);
    }
  },
  (type, x, y) => {
    if (type === "start") origin = { x, y };
    if (type === "end") origin = null;
  },
);
