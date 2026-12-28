import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Bag, rng } from '../kit';
import { PLACES } from '../places';

export default function formascale({ ticks }) {
  const g = new THREE.Group(),
    P = PLACES.formascale,
    r = rng(33);
  g.add(new Bag().slab(P.w, P.d, '#355068', '#3f4657').mesh());
  const src = new Bag();
  src.box([0, 0.95, 0], [2.7, 1.9, 2.1], '#f3dfb6');
  src.roof([0, 1.9, 0], 3.2, 2.6, 1.15, '#e4572e');
  src.box([0, 0.55, 1.07], [0.55, 1.1, 0.06], '#6b3f2c');
  for (const x of [-0.85, 0.85]) src.box([x, 1.15, 1.07], [0.5, 0.55, 0.06], '#7fc4cf');
  src.box([0.75, 2.8, -0.4], [0.36, 1.1, 0.4], '#b98067');
  src.ball([-2.3, 1.25, 0.8], 0.75, '#5bb07a', 2);
  src.cyl([-2.3, 0, 0.8], 0.12, 0.8, '#8a5a3c', 8);
  src.ball([2.35, 1.0, -0.6], 0.62, '#5bb07a', 2);
  const m = mergeGeometries(src.g),
    p = m.attributes.position,
    c = m.attributes.color,
    tris = p.count / 3,
    A = [],
    ar = [];
  let sum = 0;
  const v = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  for (let i = 0; i < tris; i++) {
    v.forEach((q, k) => q.fromBufferAttribute(p, i * 3 + k));
    sum += new THREE.Vector3().subVectors(v[1], v[0]).cross(new THREE.Vector3().subVectors(v[2], v[0])).length();
    ar.push(sum);
  }
  const N = 9000,
    pos = new Float32Array(N * 3),
    col = new Float32Array(N * 3),
    rand = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const s = r() * sum;
    let lo = 0,
      hi = tris - 1;
    while (lo < hi) {
      const q = (lo + hi) >> 1;
      ar[q] < s ? (lo = q + 1) : (hi = q);
    }
    let a = r(),
      b = r();
    if (a + b > 1) {
      a = 1 - a;
      b = 1 - b;
    }
    v.forEach((q, k) => q.fromBufferAttribute(p, lo * 3 + k));
    const j = 0.025;
    pos[i * 3] = v[0].x + (v[1].x - v[0].x) * a + (v[2].x - v[0].x) * b + (r() - 0.5) * j;
    pos[i * 3 + 1] = v[0].y + (v[1].y - v[0].y) * a + (v[2].y - v[0].y) * b + (r() - 0.5) * j;
    pos[i * 3 + 2] = v[0].z + (v[1].z - v[0].z) * a + (v[2].z - v[0].z) * b + (r() - 0.5) * j;
    const l = 0.8 + r() * 0.35;
    for (let k = 0; k < 3; k++) col[i * 3 + k] = c.array[lo * 9 + k] * l;
  }
  const pg = new THREE.BufferGeometry();
  pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  pg.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const cloud = new THREE.Points(pg, new THREE.PointsMaterial({ size: 0.17, vertexColors: true }));
  cloud.position.y = 0.05;
  g.add(cloud);
  const lines = [];
  const F = [
    [-0.17, -0.12, -0.34],
    [0.17, -0.12, -0.34],
    [0.17, 0.12, -0.34],
    [-0.17, 0.12, -0.34],
  ];
  const ring = new THREE.Group();
  for (let i = 0; i < 49; i++) {
    const a = i * 2.39996,
      rg = i % 3,
      o = new THREE.Object3D();
    o.position.set(
      Math.cos(a) * (3.7 - rg * 0.45),
      0.7 + rg * 1.15 + Math.sin(i * 1.9) * 0.2,
      Math.sin(a) * (3.3 - rg * 0.45),
    );
    o.lookAt(0, 1.3, 0);
    o.updateMatrix();
    const T = (q) => new THREE.Vector3(q[0], q[1], -q[2]).applyMatrix4(o.matrix);
    for (let k = 0; k < 4; k++)
      lines.push(new THREE.Vector3(0, 0, 0).applyMatrix4(o.matrix), T(F[k]), T(F[k]), T(F[(k + 1) % 4]));
  }
  const camL = new THREE.LineSegments(
    new THREE.BufferGeometry().setFromPoints(lines),
    new THREE.LineBasicMaterial({ color: '#ffd166' }),
  );
  ring.add(camL);
  g.add(ring);
  let want = 1,
    have = 1,
    detail = 1; // Share of the points drawn, lowered on slow devices.
  g.userData.detail = (v) => {
    detail = v;
  };
  g.userData.act = {
    photos: (v) => {
      want = v / 49;
    },
  };
  ticks.push((t) => {
    cloud.rotation.y = t * 0.22;
    have += (want - have) * 0.12;
    pg.setDrawRange(0, Math.round(N * detail * Math.pow(have, 1.3)));
    camL.geometry.setDrawRange(0, Math.round(have * 49) * 16);
  });
  return g;
}
