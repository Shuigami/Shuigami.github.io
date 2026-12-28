import * as THREE from 'three';
import { PI } from './kit';
import { PLACES } from './places';

const mix = (a, b, c, t) => {
  const C = (h) => new THREE.Color(h);
  return t < 0.5 ? C(a).lerp(C(b), t * 2) : C(b).lerp(C(c), t * 2 - 1);
};

/* Sun, sky and sea, from noon (0) to night (1). `night` holds what lights up on the islands. */
export function createLight(scene, night) {
  const hemi = new THREE.HemisphereLight('#dff2f4', '#5a6a6a', 1.5),
    sun = new THREE.DirectionalLight('#fff', 3);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -34, right: 34, top: 34, bottom: -34, near: 1, far: 120 });
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.04;
  scene.add(hemi, sun, sun.target);
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.MeshLambertMaterial({ color: '#1a7384' }));
  sea.rotation.x = -PI / 2;
  sea.position.y = -1.02;
  sea.receiveShadow = true;
  scene.add(sea);
  const shore = new THREE.MeshLambertMaterial({ color: '#2f95a1', transparent: true, opacity: 0.55 });
  return {
    sea,
    shore,
    shadows(size) {
      sun.shadow.mapSize.set(size, size);
      sun.shadow.map?.dispose();
      sun.shadow.map = null;
    },
    set(tod) {
      sun.color = mix('#fffaf0', '#ffc27d', '#8fb0ff', tod);
      sun.intensity = tod < 0.5 ? 3.1 : 3.1 - (tod - 0.5) * 4.2;
      hemi.intensity = 1.55 - tod * 0.35;
      hemi.color = mix('#e6f7f8', '#ffd9c2', '#6f8fd6', tod);
      sea.material.color = mix('#1b7b8b', '#17657a', '#1a4a72', tod);
      shore.color = mix('#49b3b8', '#3d97a0', '#2a6a92', tod);
      const a = -0.9 + tod * 1.7;
      sun.position.set(Math.sin(a) * 40, 42 - tod * 24, Math.cos(a) * 26);
      const n = Math.max(0, (tod - 0.45) / 0.55);
      night.forEach((f) => f(n));
    },
  };
}

/* The camera: over the whole map, landed on an island, or riding behind `lead`, the leading race car. */
export function createCamera(renderer, canvas, lead) {
  const cam = new THREE.PerspectiveCamera(20, 1, 4, 400),
    v = new THREE.Vector3();
  let W = 0,
    H = 0,
    ratio = 1,
    cur = null;
  const wide = () => W > 860;
  const home = () => ({
    x: 1.9,
    z: 2.6,
    y: 0,
    az: 0,
    dist: wide() ? 109 * Math.max(1, 1.58 / (W / H)) : 128,
    el: 0.66,
    ox: wide() ? -0.15 : 0,
    oy: wide() ? 0 : -0.2,
  });
  const view = {
    cam,
    focus: null,
    ride: false,
    turn: 0, // Angle added by dragging the map.
    goal() {
      if (!view.focus) return home();
      if (view.ride)
        return {
          x: lead.x + lead.tx * 1.2,
          z: lead.z + lead.tz * 1.2,
          y: 0.4,
          az: Math.atan2(-lead.tx, -lead.tz) - PI / 4,
          dist: 11.5,
          el: 0.25,
          ox: wide() ? 0.17 : 0,
          oy: wide() ? 0 : 0.22,
        };
      const P = PLACES[view.focus];
      return {
        x: P.x,
        z: P.z,
        y: 1,
        az: 0,
        dist: P.zoom * (wide() ? 1.55 : 2.5) * (P.small && !wide() ? 0.8 : 1),
        el: P.small ? 0.74 : 0.5,
        ox: wide() ? 0.17 : 0,
        oy: wide() ? 0 : 0.2,
      };
    },
    /* Resolution, in canvas pixels per CSS pixel. */
    sharpness(r) {
      ratio = r;
      renderer.setPixelRatio(r);
    },
    /* Turns around the map or the island. */
    rotate(to) {
      view.turn = Math.max(-0.7, Math.min(0.7, to));
    },
    /* Arrive at once instead of flying there. */
    jump() {
      cur = null;
    },
    /* Follows the canvas size. Returns whether there is something to draw on. */
    fit() {
      const w = canvas.clientWidth,
        h = canvas.clientHeight;
      if (!w || !h) return false;
      if (w !== W || h !== H) {
        W = w;
        H = h;
        renderer.setPixelRatio(ratio);
        renderer.setSize(w, h, false);
        cam.aspect = w / h;
        view.jump();
      }
      return true;
    },
    step(t, dt, still) {
      const g = view.goal();
      if (!cur || still) cur = { ...g };
      else {
        const k = 1 - Math.exp(-dt * 3.2),
          kp = view.ride ? 1 - Math.exp(-dt * 9) : k;
        for (const i in g) {
          let d = g[i] - cur[i];
          if (i === 'az') {
            d = Math.atan2(Math.sin(d), Math.cos(d));
            cur[i] += d * k;
          } else cur[i] += d * (i === 'x' || i === 'z' ? kp : k);
        }
      }
      const sway = still ? 0 : Math.sin(t * 0.12) * 0.035,
        a = PI / 4 + view.turn + sway + cur.az,
        r = cur.dist;
      cam.position.set(
        cur.x + Math.sin(a) * Math.cos(cur.el) * r,
        cur.y + Math.sin(cur.el) * r,
        cur.z + Math.cos(a) * Math.cos(cur.el) * r,
      );
      cam.lookAt(cur.x, cur.y, cur.z);
      cam.setViewOffset(W, H, cur.ox * W, cur.oy * H, W, H);
      cam.updateProjectionMatrix();
    },
    /* Where the label of each island goes, in CSS pixels. */
    labels(lift, onLabels) {
      const o = {};
      for (const id in PLACES) {
        const P = PLACES[id];
        v.set(P.x, P.top + (P.small ? 0.15 : 0.5) + lift[id].y, P.z).project(cam);
        o[id] = [((v.x + 1) / 2) * W, ((1 - v.y) / 2) * H];
      }
      onLabels(o, W, H, lift);
    },
  };
  return view;
}
