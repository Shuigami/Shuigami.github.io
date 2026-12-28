import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export const PI = Math.PI;
export function rng(seed) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* Collects coloured primitives and bakes them into one mesh. */
export class Bag {
  constructor() {
    this.g = [];
  }
  add(geo, color, p = [0, 0, 0], s = [1, 1, 1], r = [0, 0, 0]) {
    geo = geo.index ? geo.toNonIndexed() : geo;
    for (const k of Object.keys(geo.attributes)) if (k !== 'position' && k !== 'normal') geo.deleteAttribute(k);
    const m = new THREE.Matrix4().compose(
      new THREE.Vector3(...p),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)),
      new THREE.Vector3(...s),
    );
    geo.applyMatrix4(m);
    geo.computeVertexNormals();
    const c = new THREE.Color(color),
      n = geo.attributes.position.count,
      a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      a[i * 3] = c.r;
      a[i * 3 + 1] = c.g;
      a[i * 3 + 2] = c.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(a, 3));
    this.g.push(geo);
    return this;
  }
  box(p, s, c, ry = 0) {
    return this.add(new THREE.BoxGeometry(1, 1, 1), c, p, s, [0, ry, 0]);
  }
  cyl(p, r, h, c, seg = 20, r2 = r) {
    return this.add(new THREE.CylinderGeometry(r2, r, h, seg), c, [p[0], p[1] + h / 2, p[2]]);
  }
  ball(p, r, c, d = 1) {
    return this.add(new THREE.IcosahedronGeometry(r, d), c, p);
  }
  roof(p, w, d, h, c) {
    const a = [-w / 2, 0, -d / 2],
      b = [w / 2, 0, -d / 2],
      e = [-w / 2, 0, d / 2],
      f = [w / 2, 0, d / 2],
      g = [0, h, -d / 2],
      k = [0, h, d / 2];
    const t = [a, g, b, e, f, k, a, e, k, a, k, g, b, g, k, b, k, f, a, b, f, a, f, e].flat();
    const q = new THREE.BufferGeometry();
    q.setAttribute('position', new THREE.BufferAttribute(new Float32Array(t), 3));
    q.computeVertexNormals();
    return this.add(q, c, p);
  }
  tree(x, z, s = 1, y = 0, c1 = '#2f7a5c', c2 = '#4d9a68') {
    this.cyl([x, y, z], 0.08 * s, 0.6 * s, '#6e4831', 7);
    this.ball([x, y + 0.95 * s, z], 0.46 * s, c1);
    this.ball([x - 0.18 * s, y + 1.25 * s, z + 0.05], 0.32 * s, c2);
    return this;
  }
  slab(w, d, top, side = '#8a5a44') {
    this.box([0, -0.22, 0], [w, 0.44, d], top);
    this.box([0, -0.8, 0], [w - 0.12, 0.8, d - 0.12], side);
    return this;
  }
  mesh(extra = {}) {
    const m = new THREE.Mesh(
      mergeGeometries(this.g),
      new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, ...extra }),
    );
    m.castShadow = m.receiveShadow = true;
    return m;
  }
}
export const glow = (c, o = 1) => new THREE.MeshBasicMaterial({ color: c, transparent: o < 1, opacity: o });
