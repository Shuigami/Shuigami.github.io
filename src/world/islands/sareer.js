import * as THREE from 'three';
import { Bag, PI, rng } from '../kit';
import { createPilot } from '../flight/pilot';
import { PLACES } from '../places';

const SCALE = 6; // Units of the map per metre: the real craft spans 1 m.
const HOVER = [0.2, 3.7, 0]; // The point it holds, high enough above the dunes for a craft in trouble.
const HEADING = -0.55; // The wind of the island blows along x: this is where it comes from for the craft.
const TAKEOVER = 1; // Seconds to pass from the animation to the real flight, or from a lost craft to the next.
const UP = new THREE.Vector3(0, 1, 0),
  SPAN = new THREE.Vector3(0, 0, 1);

/* From MuJoCo (x forward, y left, z up) to the island. `wings` go left then right, from the front one. */
function toIsland({ position: [x, y, z], quaternion: [w, i, j, k], wings }) {
  const heading = new THREE.Quaternion().setFromAxisAngle(UP, HEADING);
  return {
    position: new THREE.Vector3(x, z, -y).multiplyScalar(SCALE).applyQuaternion(heading).add(new THREE.Vector3(...HOVER)),
    turn: heading.multiply(new THREE.Quaternion(i, k, -j, w)),
    wings: Array.from({ length: 8 }, (_, n) =>
      new THREE.Quaternion()
        .setFromAxisAngle(UP, (n % 2 ? 1 : -1) * wings[2 * n])
        .multiply(new THREE.Quaternion().setFromAxisAngle(SPAN, wings[2 * n + 1])),
    ),
  };
}
const blend = (a, b, k) => ({
  position: a.position.clone().lerp(b.position, k),
  turn: a.turn.clone().slerp(b.turn, k),
  wings: a.wings.map((q, n) => q.clone().slerp(b.wings[n], k)),
});
const smooth = (k) => k * k * (3 - 2 * k);

export default function sareer({ ticks, onFlight }) {
  const g = new THREE.Group(),
    P = PLACES.sareer,
    r = rng(4);
  const b = new Bag();
  b.box([0, -0.8, 0], [P.w - 0.12, 0.8, P.d - 0.12], '#9c6238');
  b.box([0, -0.3, 0], [P.w, 0.3, P.d], '#d99a55');
  [
    [-3.6, 2.6, 0.9],
    [-2.7, 3.2, 0.5],
    [4, -3, 0.7],
  ].forEach(([x, z, s]) =>
    b.add(new THREE.DodecahedronGeometry(s, 0), '#a4623a', [x, 0.2, z], [1, 1.5, 0.9], [r(), r(), 0]),
  );
  g.add(b.mesh());
  const pl = new THREE.PlaneGeometry(P.w, P.d, 60, 50);
  pl.rotateX(-PI / 2);
  const a = pl.attributes.position;
  const H = (x, z) => {
    const u = x * 0.8 + z * 0.35 + Math.sin(z * 0.7) * 0.7,
      k = (((u / 2.6) % 1) + 1) % 1;
    const saw = k < 0.72 ? k / 0.72 : (1 - k) / 0.28;
    return Math.pow(saw, 1.4) * (0.75 + 0.35 * Math.sin(z * 0.55 + 1));
  };
  for (let i = 0; i < a.count; i++) {
    const x = a.getX(i),
      z = a.getZ(i),
      e = Math.min(1, Math.min(P.w / 2 - Math.abs(x), P.d / 2 - Math.abs(z)) / 1.3);
    a.setY(i, -0.13 + (H(x, z) + 0.1) * Math.max(0, e));
  }
  const ng = pl.toNonIndexed();
  ng.computeVertexNormals();
  const dunes = new THREE.Mesh(ng, new THREE.MeshLambertMaterial({ color: '#efb568', flatShading: true }));
  dunes.receiveShadow = true;
  dunes.castShadow = true;
  g.add(dunes);
  /* ornithopter: long hull, eight beating blades */
  const o = new THREE.Group(),
    h = new Bag();
  h.add(new THREE.SphereGeometry(0.5, 10, 7), '#39332f', [0, 0, 0], [2.1, 0.8, 0.85]);
  h.add(new THREE.SphereGeometry(0.42, 10, 7), '#7fc4cf', [0.68, 0.1, 0], [1.0, 0.72, 0.8]);
  h.add(new THREE.CylinderGeometry(0.07, 0.24, 2.3, 7), '#39332f', [-1.8, 0.07, 0], [1, 1, 1], [0, 0, PI / 2]);
  h.box([-2.85, 0.12, 0], [0.55, 0.05, 1.0], '#c8452f');
  h.box([-2.85, 0.3, 0], [0.45, 0.45, 0.05], '#c8452f');
  [
    [0.5, 0.35],
    [0.5, -0.35],
    [-0.5, 0.35],
    [-0.5, -0.35],
  ].forEach(([x, z]) => h.box([x, -0.55, z], [0.06, 0.5, 0.06], '#39332f'));
  o.add(h.mesh());
  const wings = [];
  [0.62, 0.22, -0.18, -0.58].forEach((x, i) =>
    [-1, 1].forEach((s) => {
      const p = new THREE.Group();
      p.position.set(x, 0.26, s * 0.22);
      const w = new Bag();
      w.box([0, 0, s * 1.35], [0.24, 0.025, 2.6], '#f4ead8');
      w.box([0.09, 0.015, s * 1.35], [0.05, 0.05, 2.7], '#39332f');
      const m = w.mesh();
      p.add(m);
      o.add(p);
      wings.push([p, s, i]);
    }),
  );
  o.scale.setScalar(1.12);
  o.rotation.y = HEADING;
  g.add(o);
  let wind = 0,
    dir = 0,
    W = 0;
  const SN = 70,
    sp = new Float32Array(SN * 6),
    sg = new THREE.BufferGeometry(),
    sr = Array.from({ length: SN }, () => [r(), r(), r()]);
  sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  const sand = new THREE.LineSegments(
    sg,
    new THREE.LineBasicMaterial({ color: '#fff1d6', transparent: true, opacity: 0 }),
  );
  sand.frustumCulled = false;
  g.add(sand);
  const pilot = createPilot(onFlight);
  let near = false, // Somebody landed here: only then does the real one fly.
    real = 0, // From the animation (0) to the real flight (1).
    fresh = 1, // From the end of the last flight (0) to the current one (1).
    number = 0,
    last = null,
    shown = null;
  g.userData.fly = (on) => {
    near = on;
    if (on) pilot.start();
  };
  g.userData.flightCost = () => (near ? pilot.cost() : 0);
  g.userData.dispose = pilot.destroy;
  /* The sand under a point, or the sea around the island. */
  const ground = (x, z) => (Math.abs(x) < P.w / 2 && Math.abs(z) < P.d / 2 ? Math.max(0, H(x, z)) : -1);
  function fly(dt) {
    const pose = near ? pilot.frame(dt, [wind, -HEADING]) : null;
    if (pose && pose.number !== number) {
      if (number && real === 1) {
        last = shown;
        fresh = 0;
      }
      number = pose.number;
    }
    if (pose) shown = toIsland(pose);
    if (!shown) return;
    real = Math.max(0, Math.min(1, real + (pose ? dt : -dt) / TAKEOVER));
    fresh = Math.min(1, fresh + dt / TAKEOVER);
    if (!real) return;
    let now = shown;
    if (fresh < 1) now = blend(last, shown, smooth(fresh));
    now.position.y = Math.max(now.position.y, ground(now.position.x, now.position.z) + 0.75);
    now = blend({ position: o.position, turn: o.quaternion, wings: wings.map(([p]) => p.quaternion) }, now, smooth(real));
    o.position.copy(now.position);
    o.quaternion.copy(now.turn);
    wings.forEach(([p], n) => p.quaternion.copy(now.wings[n]));
  }
  g.userData.act = {
    wind: (v) => {
      wind = v;
    },
  };
  ticks.push((t, dt) => {
    W += (wind - W) * 0.05;
    const q = W * W * 0.035;
    sand.material.opacity = Math.min(0.8, W * 0.5);
    sand.visible = W > 0.02;
    if (sand.visible) {
      for (let i = 0; i < SN; i++) {
        const x = ((sr[i][0] * 10 + t * (2 + W * 3.2) * (0.7 + sr[i][2] * 0.6)) % 10) - 5,
          y = 0.5 + sr[i][2] * 3.2 + Math.sin(t * 2 + i) * 0.1,
          z = (sr[i][1] - 0.5) * 8,
          l = 0.25 + W * 0.35;
        sp.set([x, y, z, x + l, y, z], i * 6);
      }
      sg.attributes.position.needsUpdate = true;
    }
    o.position.set(
      0.2 + Math.sin(t * 0.7) * 0.22 + W * 0.28 + Math.sin(t * 5.3) * q,
      HOVER[1] + Math.sin(t * 1.3) * 0.16 + Math.sin(t * 7.1) * q * 0.6,
      Math.cos(t * 0.55) * 0.25 + Math.cos(t * 4.4) * q,
    );
    o.rotation.set(Math.sin(t * 0.9) * 0.05, HEADING, 0.05 + Math.sin(t * 1.1) * 0.04 - W * 0.13 + Math.sin(t * 6.2) * q * 0.5);
    wings.forEach(([p, s, i]) => p.rotation.set(-s * (0.16 + Math.sin(t * 17 + i * 1.2) * 0.34), s * (0.42 - i * 0.3), 0));
    fly(dt);
  });
  return g;
}
