import * as THREE from 'three';
import { Bag, PI, rng } from '../kit';

const ISLETS = {
  videoflow(b, g, ticks) {
    b.slab(3.4, 3, '#c9b48b');
    b.box([0, 0.3, 0.2], [3, 0.16, 0.9], '#35343f');
    b.box([0, 0.85, 0.2], [0.7, 1.3, 1.3], '#e4572e');
    b.box([0, 0.75, 0.2], [0.72, 0.8, 0.9], '#17181d');
    b.tree(-1.2, -0.95, 0.55);
    b.box([1.1, 0.4, -0.95], [0.7, 0.8, 0.6], '#24557a');
    const f = [0, 1, 2, 3].map(() => {
      const m = new Bag()
        .box([0, 0.3, 0], [0.62, 0.5, 0.08], '#17181d')
        .box([0, 0.3, 0.045], [0.5, 0.34, 0.02], '#f0b23c')
        .mesh();
      g.add(m);
      return m;
    });
    ticks.push((t) =>
      f.forEach((m, i) => {
        const x = ((t * 0.45 + i * 0.75) % 3) - 1.5;
        m.position.set(x, 0.38, 0.2);
        m.scale.setScalar(x > 0 ? 0.72 : 1);
      }),
    );
  },
  vitk(b, g, ticks) {
    b.slab(3, 3, '#5a6a86', '#3f4657');
    b.box([0, 0.15, 0], [1.5, 0.3, 1.5], '#dfe5ee');
    const h = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.78, 2),
      new THREE.MeshLambertMaterial({ color: '#e8c9c0', transparent: true, opacity: 0.45, flatShading: true }),
    );
    h.scale.set(0.9, 1.1, 1);
    h.position.y = 1.3;
    const n = new Bag().ball([0.2, 1.45, 0.15], 0.24, '#e2231a', 1).mesh();
    const p = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      new THREE.MeshBasicMaterial({
        color: '#9fe0ff',
        transparent: true,
        opacity: 0.4,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    p.rotation.x = PI / 2;
    g.add(n, h, p);
    ticks.push((t) => {
      p.position.y = 1.3 + Math.sin(t * 0.9) * 0.75;
    });
  },
  raytracer(b, g, ticks) {
    b.slab(3, 2.7, '#d8d3e6', '#6b617f');
    b.box([0.6, 0.55, 0.2], [1, 1.1, 1], '#7b5cd6', 0.5);
    b.add(new THREE.ConeGeometry(0.45, 1.1, 4), '#f0b23c', [0.1, 0.55, -0.8]);
    b.box([-1.1, 1.5, 0.8], [0.4, 0.3, 0.3], '#35343f', 0.5);
    b.box([-1.1, 0.7, 0.8], [0.06, 1.4, 0.06], '#35343f');
    const q = [];
    for (let i = 0; i < 5; i++)
      for (let k = 0; k < 3; k++) {
        const e = new THREE.Vector3(0.05 + i * 0.16, 0.3 + k * 0.35, 0.75 - i * 0.09);
        q.push(new THREE.Vector3(-0.95, 1.5, 0.75), e, e, new THREE.Vector3(e.x + 0.7 + i * 0.1, e.y + 1.1, 1.3));
      }
    const l = new THREE.LineSegments(
      new THREE.BufferGeometry().setFromPoints(q),
      new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.85 }),
    );
    g.add(l);
    ticks.push((t) => l.geometry.setDrawRange(0, 4 * (1 + (Math.floor(t * 5) % 22))));
  },
  nextround(b) {
    b.slab(3.1, 3, '#33415f', '#2a2f45');
    b.box([-0.55, 0.2, 0], [1, 0.4, 1], '#e9edf0');
    b.cyl([-0.55, 0.4, 0], 0.3, 0.12, '#c98a1c', 12);
    b.cyl([-0.55, 0.5, 0], 0.08, 0.5, '#f0b23c', 8);
    b.cyl([-0.55, 0.95, 0], 0.2, 0.75, '#f0b23c', 12, 0.46);
    [-1, 1].forEach((s) => b.box([-0.55 + s * 0.5, 1.35, 0], [0.2, 0.4, 0.08], '#f0b23c'));
    const c = '#9fe0ff';
    [-1.1, -0.4, 0.4, 1.1].forEach((z) => b.box([0.45, 0.12, z], [0.5, 0.12, 0.36], c));
    b.box([0.85, 0.12, -0.75], [0.1, 0.1, 0.8], '#fff');
    b.box([0.85, 0.12, 0.75], [0.1, 0.1, 0.8], '#fff');
    b.box([1.15, 0.12, 0], [0.5, 0.16, 1.0], '#f0b23c');
  },
  soccer(b, g, ticks) {
    b.slab(4, 3, '#5fa253');
    for (let i = 0; i < 4; i++) b.box([-1.5 + i, 0.01, 0], [0.5, 0.02, 2.8], '#6db35f');
    b.box([0, 0.025, 0], [0.05, 0.02, 2.8], '#fff');
    [-1, 1].forEach((s) => {
      b.box([s * 1.8, 0.35, -0.45], [0.06, 0.7, 0.06], '#fff');
      b.box([s * 1.8, 0.35, 0.45], [0.06, 0.7, 0.06], '#fff');
      b.box([s * 1.8, 0.7, 0], [0.06, 0.06, 0.96], '#fff');
    });
    const r = rng(5),
      P = [];
    for (let i = 0; i < 9; i++) {
      const x = r() * 3 - 1.5,
        z = r() * 2.4 - 1.2,
        c = i % 2 ? '#1f3fae' : '#e2231a';
      b.box([x, 0.22, z], [0.14, 0.3, 0.14], c);
      b.ball([x, 0.44, z], 0.08, '#f1c9a5', 0);
      P.push([x, z]);
    }
    const ball = new Bag().ball([0, 0.1, 0], 0.1, '#fff', 1).mesh(),
      bx = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(0.5, 0.75, 0.5)),
        new THREE.LineBasicMaterial({ color: '#ffd166' }),
      );
    g.add(ball, bx);
    ticks.push((t) => {
      const u = t * 0.8,
        i = Math.floor(u) % 9,
        f = u % 1,
        a = P[i],
        c = P[(i + 1) % 9],
        e = f * f * (3 - 2 * f);
      ball.position.set(a[0] + (c[0] - a[0]) * e, Math.sin(f * PI) * 0.4, a[1] + (c[1] - a[1]) * e);
      const k = f > 0.75 ? c : a;
      bx.position.set(k[0], 0.36, k[1]);
    });
  },
  landscapes(b, g) {
    b.slab(3.4, 3.2, '#7aa865', '#7c5a45');
    const n = 15,
      pl = new THREE.PlaneGeometry(3.2, 3, n, n);
    pl.rotateX(-PI / 2);
    const q = pl.toNonIndexed(),
      a = q.attributes.position,
      c = new Float32Array(a.count * 3),
      F = (x, z) => {
        const e = Math.max(0, 1 - Math.pow(Math.max(Math.abs(x) / 1.6, Math.abs(z) / 1.5), 3));
        return (
          e *
          Math.max(0, 1.0 + Math.sin(x * 2.3 + 1) * 0.55 + Math.cos(z * 2.9 + x) * 0.5 + Math.sin(x * 5 + z * 4) * 0.22)
        );
      };
    for (let i = 0; i < a.count; i++) a.setY(i, F(a.getX(i), a.getZ(i)) + 0.02);
    for (let i = 0; i < a.count; i += 3) {
      const y = (a.getY(i) + a.getY(i + 1) + a.getY(i + 2)) / 3,
        k = new THREE.Color(y > 1.45 ? '#ffffff' : y > 0.85 ? '#8d8a92' : '#5b9a58');
      for (let j = 0; j < 3; j++) c.set([k.r, k.g, k.b], (i + j) * 3);
    }
    q.computeVertexNormals();
    q.setAttribute('color', new THREE.BufferAttribute(c, 3));
    const m = new THREE.Mesh(q, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
    m.castShadow = m.receiveShadow = true;
    g.add(m);
  },
  ocr(b, g, ticks) {
    b.slab(3, 3, '#f1ede4', '#8b7f70');
    const r = rng(21);
    for (let i = 0; i < 9; i++)
      for (let k = 0; k < 9; k++) {
        const o = ((i / 3) | 0) + ((k / 3) | 0);
        b.box([-1.2 + i * 0.3, 0.06, -1.2 + k * 0.3], [0.26, 0.1, 0.26], o % 2 ? '#d6cfc0' : '#fffdf6');
        if (r() > 0.62) b.box([-1.2 + i * 0.3, 0.2 + r() * 0.15, -1.2 + k * 0.3], [0.17, 0.3, 0.17], '#24557a');
      }
    const s = new Bag().box([0, 0, 0], [0.17, 0.5, 0.17], '#e4572e').mesh();
    g.add(s);
    ticks.push((t) => {
      const n = Math.floor(t * 1.6),
        a = (n * 7) % 9,
        b2 = (n * 5) % 9;
      s.position.set(-1.2 + a * 0.3, 0.35 + Math.max(0, 0.5 - ((t * 1.6) % 1)) * 1.5, -1.2 + b2 * 0.3);
    });
  },
};

export default function islet(id, { ticks }) {
  const g = new THREE.Group(),
    b = new Bag();
  ISLETS[id](b, g, ticks);
  g.add(b.mesh());
  return g;
}
