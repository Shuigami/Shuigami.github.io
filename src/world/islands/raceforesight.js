import * as THREE from 'three';
import { Bag, rng } from '../kit';
import { PLACES } from '../places';

export default function race({ ticks }) {
  const g = new THREE.Group(),
    P = PLACES.raceforesight,
    b = new Bag().slab(P.w, P.d, '#6fa35f', '#7c5a45');
  const lead = { x: 0, z: 0, tx: 1, tz: 0 }; // Leading car, followed by the camera during a ride.
  g.userData.lead = lead;
  const pts = [
    [-5, 2.9],
    [-1, 3.3],
    [3.2, 3.2],
    [5.3, 2.2],
    [4.6, 0.6],
    [2.3, 0.5],
    [1.4, -0.7],
    [3.1, -1.6],
    [5.1, -2.3],
    [4.2, -3.6],
    [1.2, -3.3],
    [-0.9, -1.9],
    [-2.6, -3.1],
    [-4.7, -3.3],
    [-5.4, -1.8],
    [-3.5, -0.6],
    [-3.4, 0.7],
    [-5.5, 1.4],
  ].map((p) => new THREE.Vector3(p[0], 0, p[1]));
  const c = new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.5);
  const ribbon = (w, y, col) => {
    const n = 260,
      v = [];
    const L = [],
      R = [];
    for (let i = 0; i < n; i++) {
      const p = c.getPointAt(i / n),
        q = c.getTangentAt(i / n);
      L.push([p.x - q.z * w, y, p.z + q.x * w]);
      R.push([p.x + q.z * w, y, p.z - q.x * w]);
    }
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      v.push(...L[i], ...R[j], ...R[i], ...L[i], ...L[j], ...R[j]);
    }
    const e = new THREE.BufferGeometry();
    e.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
    e.computeVertexNormals();
    const m = new THREE.Mesh(e, new THREE.MeshLambertMaterial({ color: col, side: THREE.DoubleSide }));
    m.receiveShadow = true;
    return m;
  };
  g.add(ribbon(0.62, 0.025, '#f4efe6'), ribbon(0.5, 0.045, '#3a3d47'));
  for (let i = 0; i < 260; i += 4) {
    const p = c.getPointAt(i / 260),
      q = c.getTangentAt(i / 260),
      q2 = c.getTangentAt(((i + 6) % 260) / 260);
    if (q.angleTo(q2) > 0.16)
      [-1, 1].forEach((s) =>
        b.box([p.x - q.z * 0.57 * s, 0.05, p.z + q.x * 0.57 * s], [0.34, 0.07, 0.15], '#d8322c', Math.atan2(-q.z, q.x)),
      );
  }
  b.box([0, 0.5, 4.12], [5, 1, 0.55], '#f1ede4');
  b.box([0, 1.05, 4.12], [5.2, 0.12, 0.75], '#d8322c');
  for (let i = 0; i < 9; i++) b.box([-2.2 + i * 0.55, 0.4, 3.83], [0.36, 0.55, 0.04], '#23242e');
  const r = rng(9);
  for (let k = 0; k < 4; k++) {
    b.box([-1.2, 0.16 + k * 0.26, 1.7 - k * 0.36], [3.4, 0.3 + k * 0.1, 0.36], '#b9bdc7');
    for (let i = 0; i < 15; i++)
      if (r() > 0.18)
        b.box(
          [-2.75 + i * 0.22, 0.42 + k * 0.3, 1.7 - k * 0.36],
          [0.11, 0.2, 0.11],
          ['#e4572e', '#f3c14b', '#f1ede4', '#2f6fa8', '#23242e'][Math.floor(r() * 5)],
        );
  }
  b.box([1.2, 0.8, 2.62], [0.09, 1.6, 0.09], '#23242e');
  b.box([1.2, 0.8, 3.9], [0.09, 1.6, 0.09], '#23242e');
  for (let i = 0; i < 8; i++)
    for (let k = 0; k < 2; k++)
      b.box([1.2, 1.45 + k * 0.16, 2.7 + i * 0.16], [0.08, 0.16, 0.16], (i + k) % 2 ? '#ffffff' : '#17181d');
  b.tree(-0.6, -0.4, 0.8);
  b.tree(2.8, -0.5, 0.7);
  b.tree(-2.3, -1.7, 0.7);
  b.tree(5.8, -0.6, 0.9);
  b.tree(-1.6, -3.9, 0.7);
  b.tree(5.9, 3.9, 0.8);
  g.add(b.mesh());
  const cols = [
      '#e2231a',
      '#1f3fae',
      '#ff8a1f',
      '#17b7a5',
      '#f6f2ea',
      '#0f6b4f',
      '#f3c14b',
      '#d65aa0',
      '#6ec1e4',
      '#2a2c36',
    ],
    cars = [];
  for (let i = 0; i < 20; i++) {
    const m = new Bag()
      .box([0, 0.1, 0], [0.5, 0.1, 0.16], cols[i % 10])
      .box([-0.2, 0.19, 0], [0.06, 0.1, 0.28], cols[i % 10])
      .box([0.24, 0.08, 0], [0.07, 0.04, 0.3], '#17181d')
      .box([0.12, 0.08, 0], [0.12, 0.13, 0.34], '#17181d')
      .box([-0.16, 0.09, 0], [0.13, 0.15, 0.34], '#17181d')
      .box([-0.02, 0.18, 0], [0.14, 0.08, 0.1], '#17181d')
      .mesh();
    m.scale.setScalar(1.35);
    g.add(m);
    cars.push([m, i * 0.024 + (i % 3) * 0.004, 1 + Math.sin(i * 2.3) * 0.012, i % 2 ? 0.17 : -0.17]);
  }
  ticks.push((t) =>
    cars.forEach(([m, o, s, l]) => {
      const u = (((t * 0.055 * s - o) % 1) + 1) % 1,
        p = c.getPointAt(u),
        q = c.getTangentAt(u);
      m.position.set(p.x - q.z * l, 0.05, p.z + q.x * l);
      m.rotation.y = Math.atan2(-q.z, q.x);
      if (o === 0) {
        lead.x = P.x + p.x;
        lead.z = P.z + p.z;
        lead.tx = q.x;
        lead.tz = q.z;
      }
    }),
  );
  return g;
}
