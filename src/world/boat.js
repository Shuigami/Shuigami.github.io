import * as THREE from 'three';
import { Bag, PI } from './kit';
import { PLACES } from './places';
import { blocked, sail } from './sail';

/* The boat, its wake and the buoy that marks where it is heading. */
export function createBoat({ scene, lift, reduce, onNear }) {
  const boat = new Bag()
    .box([0, 0.05, 0], [1.3, 0.35, 0.55], '#f6f3ec')
    .box([0, 0.24, 0], [1.34, 0.06, 0.6], '#e4572e')
    .box([-0.2, 0.45, 0], [0.5, 0.4, 0.36], '#f6f3ec')
    .box([-0.1, 0.75, 0], [0.12, 0.3, 0.12], '#23242e')
    .mesh();
  scene.add(boat);
  /* What it follows by itself until the visitor takes the helm. */
  const route = new THREE.CatmullRomCurve3(
    [
      [-6.6, -9],
      [6.6, -8],
      [7, 2.2],
      [8.8, 14.5],
      [6, 21],
      [-7.2, 20],
      [-6.8, 5],
      [-6.2, -1.5],
    ].map((p) => new THREE.Vector3(p[0], -0.95, p[1])),
    true,
    'catmullrom',
    0.5,
  );
  const B = { x: -7.4, z: 5.4, h: 0, sp: 0, path: [], keys: {}, used: false, near: null };
  const buoy = new THREE.Mesh(
    new THREE.TorusGeometry(0.5, 0.11, 8, 24),
    new THREE.MeshBasicMaterial({ color: '#ffd166' }),
  );
  buoy.rotation.x = PI / 2;
  buoy.position.y = -0.93;
  buoy.visible = false;
  scene.add(buoy);
  const WK = 46,
    wake = Array.from({ length: WK }, () => {
      const m = new THREE.Mesh(
        new THREE.CircleGeometry(0.3, 10),
        new THREE.MeshBasicMaterial({ color: '#e6fafa', transparent: true, opacity: 0, depthWrite: false }),
      );
      m.rotation.x = -PI / 2;
      m.position.y = -0.99;
      scene.add(m);
      return { m, a: 9 };
    });
  let wi = 0,
    wd = 0;
  boat.scale.setScalar(1.25);
  function step(t, dt) {
    const K = B.keys,
      tx = (K.ArrowRight ? 1 : 0) - (K.ArrowLeft ? 1 : 0),
      ty = (K.ArrowDown ? 1 : 0) - (K.ArrowUp ? 1 : 0);
    let gx = 0,
      gz = 0;
    if (tx || ty) {
      B.path = [];
      buoy.visible = false;
      const c = Math.SQRT1_2;
      gx = tx * c + ty * c;
      gz = -tx * c + ty * c;
      const l = Math.hypot(gx, gz);
      gx /= l;
      gz /= l;
    } else if (B.path.length) {
      const p = B.path[0],
        dx = p.x - B.x,
        dz = p.z - B.z,
        d = Math.hypot(dx, dz);
      if (d < 0.35) {
        B.path.shift();
        if (!B.path.length) buoy.visible = false;
      } else {
        gx = dx / d;
        gz = dz / d;
      }
    } else if (!B.used && !reduce.matches) {
      const u = (t * 0.012 + 0.1) % 1,
        p = route.getPointAt(u),
        dx = p.x - B.x,
        dz = p.z - B.z,
        d = Math.hypot(dx, dz);
      if (d > 0.2) {
        gx = dx / d;
        gz = dz / d;
      }
    }
    const go = gx || gz,
      max = B.used ? 6.2 : 1.5;
    B.sp += ((go ? max : 0) - B.sp) * Math.min(1, dt * 3);
    if (go) {
      let da = Math.atan2(-gz, gx) - B.h;
      da = Math.atan2(Math.sin(da), Math.cos(da));
      B.h += da * Math.min(1, dt * 7);
      B.dx = gx;
      B.dz = gz;
    }
    const nx = B.x + (B.dx || 0) * B.sp * dt,
      nz = B.z + (B.dz || 0) * B.sp * dt,
      hitB = (x, z) => blocked(x, z, 0.55);
    if (!hitB(nx, B.z) || hitB(B.x, B.z)) B.x = Math.max(-26, Math.min(27, nx));
    if (!hitB(B.x, nz) || hitB(B.x, B.z)) B.z = Math.max(-19, Math.min(26, nz));
    boat.position.set(B.x, -0.95 + Math.sin(t * 2.2) * 0.04, B.z);
    boat.rotation.set(0, B.h, Math.min(0.12, B.sp * 0.016) + Math.sin(t * 1.7) * 0.02);
    buoy.scale.setScalar(1 + Math.sin(t * 5) * 0.15);
    wd += B.sp * dt;
    if (wd > 0.34) {
      wd = 0;
      const w = wake[wi++ % WK];
      w.a = 0;
      w.m.position.x = B.x - Math.cos(B.h) * 0.8;
      w.m.position.z = B.z + Math.sin(B.h) * 0.8;
    }
    wake.forEach((w) => {
      w.a += dt;
      const u = w.a / 2.2;
      w.m.visible = u < 1;
      if (u < 1) {
        w.m.scale.setScalar(0.7 + u * 1.9);
        w.m.material.opacity = (1 - u) * 0.32;
      }
    });
    let n = null,
      bd = 1.9;
    if (B.used)
      for (const id in PLACES) {
        const P = PLACES[id],
          d = Math.hypot(Math.max(0, Math.abs(B.x - P.x) - P.w / 2), Math.max(0, Math.abs(B.z - P.z) - P.d / 2));
        if (d < bd && lift[id].to === 0) {
          bd = d;
          n = id;
        }
      }
    if (n !== B.near) {
      B.near = n;
      onNear?.(n);
    }
  }
  return {
    step,
    near: () => B.near,
    steered: () => Object.keys(B.keys).length > 0,
    /* Reaches the end of the course at once, for visitors who asked for less motion. */
    arrive(t) {
      const q = B.path[B.path.length - 1];
      if (!q) return;
      B.x = q.x;
      B.z = q.z;
      B.sp = 0;
      B.path = [];
      buoy.visible = false;
      step(t, 0);
    },
    /* Takes the helm: arrow keys, or a course to a point of the sea. Returns the end of the course. */
    steer(key) {
      B.used = true;
      B.keys[key] = 1;
    },
    release(key) {
      if (key) delete B.keys[key];
      else B.keys = {};
    },
    go(x, z) {
      B.used = true;
      B.path = sail(B, { x, z });
      return B.path[B.path.length - 1];
    },
    mark(q) {
      buoy.position.set(q.x, -0.93, q.z);
      buoy.visible = true;
    },
  };
}
