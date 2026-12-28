import { PLACES } from './places';

/* Pure path finding on the sea: no Three.js, so Jest can run it. */
const OPEN = { x0: -27, x1: 27, z0: -20, z1: 27 };
export function blocked(x, z, m = 1.05) {
  for (const id in PLACES) {
    const P = PLACES[id];
    if (Math.abs(x - P.x) < P.w / 2 + m && Math.abs(z - P.z) < P.d / 2 + m) return true;
  }
  return false;
}

/* Waypoints from one point to another, around the islands (A*, then straightened). */
export function sail(from, to) {
  const W = OPEN.x1 - OPEN.x0 + 1,
    H = OPEN.z1 - OPEN.z0 + 1,
    id = (x, z) => (z - OPEN.z0) * W + x - OPEN.x0,
    B = new Uint8Array(W * H);
  for (let z = 0; z < H; z++) for (let x = 0; x < W; x++) B[z * W + x] = blocked(x + OPEN.x0, z + OPEN.z0) ? 1 : 0;
  const snap = (p) => {
    let b = null,
      d = 1e9;
    for (let z = 0; z < H; z++)
      for (let x = 0; x < W; x++)
        if (!B[z * W + x]) {
          const e = (x + OPEN.x0 - p.x) ** 2 + (z + OPEN.z0 - p.z) ** 2;
          if (e < d) {
            d = e;
            b = [x, z];
          }
        }
    return b;
  };
  const a = snap(from),
    g = snap(to),
    S = a[1] * W + a[0],
    G = g[1] * W + g[0],
    D = new Float32Array(W * H).fill(1e9),
    P = new Int32Array(W * H).fill(-1),
    Q = [[0, S]];
  D[S] = 0;
  while (Q.length) {
    let m = 0;
    for (let i = 1; i < Q.length; i++) if (Q[i][0] < Q[m][0]) m = i;
    const c = Q.splice(m, 1)[0][1];
    if (c === G) break;
    const x = c % W,
      z = (c / W) | 0;
    for (let dz = -1; dz < 2; dz++)
      for (let dx = -1; dx < 2; dx++) {
        if (!dx && !dz) continue;
        const X = x + dx,
          Z = z + dz;
        if (X < 0 || Z < 0 || X >= W || Z >= H) continue;
        const n = Z * W + X;
        if (B[n] || (dx && dz && (B[z * W + X] || B[Z * W + x]))) continue;
        const e = D[c] + Math.hypot(dx, dz);
        if (e < D[n] - 1e-4) {
          D[n] = e;
          P[n] = c;
          Q.push([e + Math.hypot(X - g[0], Z - g[1]), n]);
        }
      }
  }
  if (P[G] < 0 && G !== S) return [];
  const path = [];
  for (let c = G; c >= 0; c = P[c]) path.unshift({ x: (c % W) + OPEN.x0, z: ((c / W) | 0) + OPEN.z0 });
  const free = (p, q) => {
      const n = Math.ceil(Math.hypot(p.x - q.x, p.z - q.z) * 3);
      for (let i = 0; i <= n; i++)
        if (blocked(p.x + ((q.x - p.x) * i) / n, p.z + ((q.z - p.z) * i) / n, 0.95)) return false;
      return true;
    },
    out = [path[0]];
  let i = 0;
  while (i < path.length - 1) {
    let j = path.length - 1;
    while (j > i + 1 && !free(path[i], path[j])) j--;
    out.push(path[j]);
    i = j;
  }
  if (!blocked(to.x, to.z)) out.push({ x: to.x, z: to.z });
  return out.slice(1);
}
