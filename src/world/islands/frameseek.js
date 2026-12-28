import * as THREE from 'three';
import { Bag } from '../kit';
import { PLACES } from '../places';

export default function frameseek({ ticks, tex, night }) {
  const g = new THREE.Group(),
    P = PLACES.frameseek,
    b = new Bag().slab(P.w, P.d, '#4f6b57', '#5b4a44');
  b.box([0.3, 0.02, 0.9], [7.6, 0.04, 5.6], '#5d5f68');
  b.box([0.3, 2.55, -3.1], [7.5, 3.5, 0.3], '#23242e');
  b.box([-2.6, 0.4, -3.25], [0.3, 0.9, 0.5], '#23242e');
  b.box([3.2, 0.4, -3.25], [0.3, 0.9, 0.5], '#23242e');
  const cars = ['#e4572e', '#f3c14b', '#f1ede4', '#3e7cb1', '#8e5572', '#76a867', '#e4572e', '#f1ede4'];
  let k = 0;
  for (const z of [0.1, 1.8])
    for (const x of [-2.4, -0.6, 1.2, 3]) {
      const c = cars[k++];
      if (k === 6) continue;
      b.box([x, 0.3, z], [0.72, 0.3, 1.2], c);
      b.box([x, 0.55, z + 0.08], [0.6, 0.26, 0.6], '#20242e');
      b.box([x, 0.69, z + 0.08], [0.62, 0.05, 0.55], c);
      [
        [-0.33, -0.38],
        [0.33, -0.38],
        [-0.33, 0.4],
        [0.33, 0.4],
      ].forEach((q) => b.box([x + q[0], 0.15, z + q[1]], [0.1, 0.24, 0.24], '#17181d'));
    }
  b.box([0.3, 0.7, 3.35], [1.5, 1.4, 1], '#d9d4c7');
  b.box([0.3, 1.45, 3.35], [1.7, 0.14, 1.2], '#e4572e');
  b.tree(-4.1, 3.4, 1);
  b.tree(-4.1, 1.7, 0.8);
  b.tree(4.3, 3.5, 0.9);
  g.add(b.mesh());
  const mat = new THREE.MeshBasicMaterial({ map: tex[0] || null, color: tex[0] ? '#ffffff' : '#f3c14b' });
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(7.1, 3.0), mat);
  scr.position.set(0.3, 2.55, -2.93);
  g.add(scr);
  const s = [-3.25, 1.05, -2.9, 3.85, 1.05, -2.9, 3.85, 4.05, -2.9, -3.25, 4.05, -2.9],
    a = [0.3, 1.05, 2.85],
    v = [];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    v.push(...a, ...s.slice(i * 3, i * 3 + 3), ...s.slice(j * 3, j * 3 + 3));
  }
  const bg = new THREE.BufferGeometry();
  bg.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  const beam = new THREE.Mesh(
    bg,
    new THREE.MeshBasicMaterial({
      color: '#fff3cf',
      transparent: true,
      opacity: 0.07,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  g.add(beam);
  night.push((n) => (beam.material.opacity = 0.035 + n * 0.07));
  let last = -1,
    hold = -1;
  g.userData.act = {
    query: (v) => {
      hold = v;
    },
  };
  ticks.push((t) => {
    const i = hold >= 0 && tex[hold] ? hold : Math.floor(t / 2.6) % Math.max(1, tex.length);
    if (i !== last && tex[i]) {
      last = i;
      mat.map = tex[i];
      mat.color.set('#ffffff');
      mat.needsUpdate = true;
    }
  });
  return g;
}
