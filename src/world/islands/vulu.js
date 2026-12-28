import * as THREE from 'three';
import { Bag, PI, glow, rng } from '../kit';
import { PLACES } from '../places';

export default function vulu({ ticks, night }) {
  const g = new THREE.Group(),
    P = PLACES.vulu,
    b = new Bag().slab(P.w, P.d, '#7ba26a', '#7c5a45');
  b.box([0, 0.02, 1.5], [7.4, 0.04, 1.2], '#e6d3ad');
  b.box([1.6, 0.02, 0], [1.2, 0.04, 6.8], '#e6d3ad');
  const cols = ['#c8452f', '#f0b23c', '#24557a', '#f1ede4', '#8a4a6d', '#2f7a5c', '#e98a5b', '#35343f'];
  let x = -3.7;
  const r = rng(12),
    win = [];
  for (let i = 0; i < 8; i++) {
    const w = 0.46 + r() * 0.22,
      h = 2.1 + r() * 1.7,
      d = 1.9,
      tilt = 0;
    b.box([x + w / 2, h / 2 + 0.03, -1.7], [w, h, d], cols[i]);
    b.box([x + w / 2, h + 0.035, -1.75], [w * 0.72, 0.02, d * 0.9], '#fbf6ea');
    b.box([x + w / 2, h * 0.8, -0.74], [w + 0.015, 0.09, 0.03], '#fbf6ea');
    b.box([x + w / 2, h * 0.72, -0.74], [w + 0.015, 0.04, 0.03], '#fbf6ea');
    for (let k = 0; k < Math.floor(h / 0.5) - 1; k++) win.push([x + w / 2, 0.45 + k * 0.42, -0.735]);
    x += w + 0.05;
  }
  [
    ['#24557a', 0],
    ['#f0b23c', 0.12],
    ['#c8452f', -0.1],
    ['#f1ede4', 0.05],
  ].forEach(([c, a], i) => {
    b.box([-2.7, 0.17 + i * 0.3, 2.8], [1.9, 0.26, 1.25], c, a);
    b.box([-2.7, 0.17 + i * 0.3, 2.84], [1.82, 0.18, 1.25], '#fbf6ea', a);
  });
  b.box([3.2, 1.05, 2.5], [1.6, 1.3, 1], '#e4572e');
  b.box([3.2, 0.25, 2.5], [1.2, 0.4, 0.6], '#35343f');
  b.box([2.9, 2.0, 2.4], [0.04, 0.8, 0.04], '#35343f');
  b.box([3.4, 2.0, 2.4], [0.04, 0.8, 0.04], '#35343f');
  const reel = new THREE.CylinderGeometry(1.05, 1.05, 0.3, 28);
  b.add(reel, '#35343f', [3.1, 1.15, -1.9], [1, 1, 1], [PI / 2, 0, 0]);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * PI * 2;
    b.add(
      new THREE.CylinderGeometry(0.25, 0.25, 0.34, 14),
      '#c9ccd4',
      [3.1 + Math.cos(a) * 0.62, 1.15 + Math.sin(a) * 0.62, -1.9],
      [1, 1, 1],
      [PI / 2, 0, 0],
    );
  }
  b.tree(-0.4, 2.9, 0.85);
  b.tree(0.5, 3.3, 0.6);
  b.tree(3.8, 0.4, 0.7);
  g.add(b.mesh());
  const drops = [],
    DC = [
      [
        '#c8452f',
        (b) => b.box([0, 0.14, 0], [0.8, 0.28, 0.6], '#c8452f').box([0, 0.14, 0.02], [0.74, 0.2, 0.6], '#fbf6ea'),
      ],
      [
        '#24557a',
        (b) => b.box([0, 0.14, 0], [0.8, 0.28, 0.55], '#24557a').box([0, 0.15, 0.28], [0.5, 0.16, 0.02], '#9fd6df'),
      ],
      [
        '#e98a5b',
        (b) => b.box([0, 0.14, 0], [0.8, 0.28, 0.6], '#f0b23c').box([0, 0.15, 0.3], [0.4, 0.14, 0.03], '#35343f'),
      ],
      [
        '#8a4a6d',
        (b) => b.box([0, 0.14, 0], [0.66, 0.28, 0.6], '#8a4a6d').box([0.03, 0.14, 0.02], [0.64, 0.2, 0.6], '#fbf6ea'),
      ],
      ['#35343f', (b) => b.cyl([0, 0, 0], 0.36, 0.28, '#35343f', 18).cyl([0, 0.02, 0], 0.14, 0.275, '#c9ccd4', 12)],
    ],
    hts = [0, 0, 0, 0, 0];
  let k0 = 0;
  g.userData.act = {
    add: () => {
      const i = k0++ % 5;
      if (hts[i] >= 9) {
        drops.forEach((d) => {
          g.remove(d.m);
          d.m.geometry.dispose();
          d.m.material.dispose();
        });
        drops.length = 0;
        hts.fill(0);
      }
      const m = DC[i][1](new Bag()).mesh();
      m.position.set(-3.2 + i * 1.02, 8, 0.25);
      m.rotation.y = (r() - 0.5) * 0.3;
      g.add(m);
      drops.push({ m, y: 8, v: 0, to: 0.05 + hts[i]++ * 0.29 });
    },
  };
  ticks.push((t, dt) =>
    drops.forEach((d) => {
      if (d.y > d.to || Math.abs(d.v) > 0.4) {
        d.v -= 30 * dt;
        d.y += d.v * dt;
        if (d.y < d.to) {
          d.y = d.to;
          d.v = -d.v * 0.3;
        }
      } else d.y = d.to;
      d.m.position.y = d.y;
    }),
  );
  const wg = new Bag();
  win.forEach((w) => wg.box(w, [0.16, 0.2, 0.02], '#ffffff'));
  const wm = wg.mesh();
  wm.castShadow = false;
  wm.material = glow('#ffd98a');
  g.add(wm);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 0.95), glow('#9fd6df'));
  scr.position.set(3.2, 1.08, 3.01);
  g.add(scr);
  night.push((n) => {
    wm.material.color.set('#40424f').lerp(new THREE.Color('#ffd98a'), 0.25 + 0.75 * n);
  });
  return g;
}
