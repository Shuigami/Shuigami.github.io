import * as THREE from 'three';
import { Bag, PI, glow } from '../kit';
import { PLACES } from '../places';

function plane(col = '#f6f3ec', tail = '#e4572e') {
  const b = new Bag();
  b.add(new THREE.CylinderGeometry(0.2, 0.2, 1.9, 10), col, [0, 0, 0], [1, 1, 1], [0, 0, PI / 2]);
  b.add(new THREE.SphereGeometry(0.2, 10, 8), col, [0.95, 0, 0], [1.5, 1, 1]);
  b.add(new THREE.CylinderGeometry(0.2, 0.05, 0.6, 10), col, [-1.2, 0.04, 0], [1, 1, 1], [0, 0, -PI / 2]);
  [1, -1].forEach((s) => {
    b.add(new THREE.BoxGeometry(0.5, 0.05, 1.5), '#cfd3da', [-0.08, -0.05, s * 0.85], [1, 1, 1], [0, s * 0.42, 0]);
    b.box([0.12, -0.17, s * 0.7], [0.4, 0.16, 0.16], '#39414f');
    b.box([-1.2, 0.1, s * 0.3], [0.26, 0.04, 0.5], '#cfd3da');
  });
  b.add(new THREE.BoxGeometry(0.42, 0.6, 0.05), tail, [-1.25, 0.4, 0], [1, 1, 1], [0, 0, 0.35]);
  b.box([1.02, 0.08, 0], [0.12, 0.07, 0.24], '#20242e');
  return b.mesh();
}
export default function adp({ ticks, night }) {
  const g = new THREE.Group(),
    P = PLACES.adp,
    b = new Bag().slab(P.w, P.d, '#8fae7d', '#7c5a45');
  b.box([0, 0.02, 2.75], [11, 0.04, 1.9], '#454954');
  for (let i = 0; i < 11; i++) b.box([-5 + i, 0.045, 2.75], [0.5, 0.012, 0.09], '#ffffff');
  for (const s of [-1, 1])
    for (let i = 0; i < 4; i++) b.box([s * 5.1, 0.045, 2.15 + i * 0.4], [0.6, 0.012, 0.16], '#ffffff');
  b.box([-0.4, 0.02, 0.3], [8.6, 0.04, 2.7], '#a5a8b1');
  b.box([-3.2, 0.02, 1.7], [0.8, 0.04, 1.4], '#a5a8b1');
  b.box([-1.2, 0.75, -2.2], [7, 1.5, 1.8], '#e9edf0');
  b.box([-1.2, 0.8, -1.28], [6.7, 0.9, 0.05], '#2f6f86');
  for (let i = 0; i < 12; i++) b.box([-4.3 + i * 0.565, 0.8, -1.25], [0.05, 0.95, 0.05], '#f6f8fa');
  b.add(
    new THREE.CylinderGeometry(3, 3, 7.4, 26, 1, false, PI * 0.5 - 0.36, 0.72),
    '#f7f9fb',
    [-1.2, -1.35, -2.2],
    [1, 1, 1],
    [0, 0, PI / 2],
  );
  b.cyl([4, 0, -2.5], 0.42, 3, '#e9edf0', 10, 0.3);
  b.cyl([4, 3, -2.5], 0.55, 0.65, '#2f6f86', 10, 0.78);
  b.cyl([4, 3.65, -2.5], 0.84, 0.14, '#e9edf0', 10);
  b.cyl([4, 3.8, -2.5], 0.04, 0.7, '#e4572e', 5);
  b.box([-2.6, 0.75, -0.7], [0.3, 0.3, 1.1], '#cfd3da');
  b.box([0.4, 0.75, -0.7], [0.3, 0.3, 1.1], '#cfd3da');
  b.tree(5.1, -0.6, 0.8);
  b.tree(5.0, 0.5, 0.6);
  b.tree(-5.2, -3.4, 0.8);
  g.add(b.mesh());
  const p1 = plane(),
    p2 = plane('#f6f3ec', '#24557a');
  p1.position.set(-2.6, 0.5, 0.45);
  p1.rotation.y = PI / 2;
  p2.position.set(0.4, 0.5, 0.45);
  p2.rotation.y = PI / 2;
  g.add(p1, p2);
  const p3 = plane('#ffffff', '#f0b23c');
  g.add(p3);
  let t0 = -3,
    now = 0;
  g.userData.act = {
    takeoff: () => {
      t0 = now;
    },
  };
  ticks.push((t) => {
    now = t;
    const u = ((((t - t0) * 0.07) % 1) + 1) % 1;
    if (u < 0.3) {
      const k = u / 0.3,
        e = k * k;
      p3.position.set(-5 + e * 8, 0.42 + Math.max(0, k - 0.75) * 2.2, 2.75);
      p3.rotation.set(0, 0, Math.max(0, k - 0.72) * 1.1);
    } else {
      const k = (u - 0.3) / 0.7;
      p3.position.set(3 + k * 34, 0.97 + k * 17, 2.75);
      p3.rotation.set(0, 0, 0.3);
    }
    p3.visible = u < 0.82;
  });
  const L = new Bag();
  for (let i = 0; i < 14; i++)
    for (const s of [-1, 1]) L.box([-5.3 + i * 0.82, 0.09, 2.75 + s * 1.05], [0.08, 0.08, 0.08], '#fff');
  const lm = L.mesh();
  lm.material = glow('#ffe7a0');
  lm.castShadow = false;
  g.add(lm);
  night.push((n) => lm.material.color.set('#c9cdb8').lerp(new THREE.Color('#ffe7a0'), n));
  return g;
}
