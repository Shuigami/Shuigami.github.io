import * as THREE from 'three';
import { Bag, PI } from './kit';
import { PLACES } from './places';
import { createBoat } from './boat';
import { createCamera, createLight } from './view';
import adp from './islands/adp';
import formascale from './islands/formascale';
import frameseek from './islands/frameseek';
import islet from './islands/islets';
import race from './islands/raceforesight';
import rasterizer from './islands/rasterizer';
import sareer from './islands/sareer';
import vulu from './islands/vulu';

const ISLANDS = { sareer, frameseek, rasterizer, raceforesight: race, vulu, formascale, adp };

/* Five gulls circling over the map. */
function createGulls(scene) {
  const gulls = [0, 1, 2, 3, 4].map((i) => {
    const o = new THREE.Group(),
      L = new Bag().box([0.32, 0, 0], [0.64, 0.03, 0.2], '#ffffff').mesh(),
      R = new Bag().box([-0.32, 0, 0], [0.64, 0.03, 0.2], '#ffffff').mesh();
    o.add(L, R);
    scene.add(o);
    return [o, L, R, i];
  });
  return (t, shown) =>
    gulls.forEach(([o, L, R, i]) => {
      o.visible = shown;
      const a = t * 0.16 + i * 0.2,
        w = Math.sin(t * 7 + i * 2) * 0.5;
      o.position.set(2 + Math.cos(a) * (15 + (i % 2)), 7 + i * 0.35, 3 + Math.sin(a) * (13 + (i % 3)));
      o.rotation.y = -a;
      L.rotation.z = w;
      R.rotation.z = -w;
    });
}

/* Frees what the scene holds on the GPU. `own` lists what an island keeps outside its meshes. */
function release(scene, extra) {
  const all = new Set(extra);
  scene.traverse((o) => {
    if (o.geometry) all.add(o.geometry);
    if (o.material) all.add(o.material);
    if (o.isLight) all.add(o); // Its shadow map.
    o.userData.own?.forEach((x) => all.add(x));
  });
  all.forEach((x) => x?.dispose?.());
  scene.clear();
}

/**
 * Builds the archipelago on a canvas. Returns null when WebGL is missing.
 * Options: time, start, stills, onPick, onLabels, onNear, onSail.
 */
export function mount(canvas, opts = {}) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  } catch (e) {
    return null;
  }
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.localClippingEnabled = true;

  const scene = new THREE.Scene(),
    reduce = window.matchMedia('(prefers-reduced-motion: reduce)'),
    clock = { t: opts.start ?? 6, last: 0 },
    ticks = [],
    night = [],
    tex = [],
    hit = [],
    G = {},
    lift = {};
  let dirty = true,
    raf = 0,
    dead = false,
    visible = true;

  const loader = new THREE.TextureLoader();
  const load = (urls) =>
    urls.forEach((u, i) => {
      loader.load(u, (t) => {
        if (dead) return t.dispose();
        t.colorSpace = THREE.SRGBColorSpace;
        tex[i]?.dispose();
        tex[i] = t;
        dirty = true;
      });
    });
  load(opts.stills || []);

  const light = createLight(scene, night);

  /* Each island with its shore, two ripples for when it surfaces, and a box to click on. */
  const ringG = new THREE.RingGeometry(0.93, 1, 4, 1);
  ringG.rotateZ(PI / 4);
  ringG.rotateX(-PI / 2);
  Object.keys(PLACES).forEach((id, ord) => {
    const P = PLACES[id],
      parts = { ticks, night, tex },
      g = ISLANDS[id] ? ISLANDS[id](parts) : islet(id, parts);
    g.position.set(P.x, 0, P.z);
    scene.add(g);
    G[id] = g;
    const s = new THREE.Mesh(
      new THREE.BoxGeometry(P.w + (P.small ? 0.9 : 1.5), 0.02, P.d + (P.small ? 0.9 : 1.5)),
      light.shore,
    );
    s.position.set(P.x, -1.0, P.z);
    s.receiveShadow = true;
    scene.add(s);
    const rip = [0, 1].map(() => {
      const m = new THREE.Mesh(
        ringG,
        new THREE.MeshBasicMaterial({ color: '#dff6f6', transparent: true, opacity: 0, depthWrite: false }),
      );
      m.position.set(P.x, -0.97, P.z);
      scene.add(m);
      return m;
    });
    const h = new THREE.Mesh(new THREE.BoxGeometry(P.w, P.top, P.d), new THREE.MeshBasicMaterial({ visible: false }));
    h.position.set(P.x, P.top / 2 - 0.5, P.z);
    h.userData.id = id;
    scene.add(h);
    hit.push(h);
    lift[id] = { y: -6.5, v: 0, to: 0, wait: 0.25 + (P.small ? 1.5 : 0) + ord * 0.13, s, rip, rt: 9 };
  });

  function lifts(dt) {
    for (const id in lift) {
      const L = lift[id],
        P = PLACES[id];
      if (reduce.matches || dt === 0) {
        L.y = L.to;
        L.v = 0;
      } else if (L.wait > 0) L.wait -= dt;
      else {
        const was = L.y;
        L.v += ((L.to - L.y) * 26 - L.v * 6.4) * dt;
        L.y += L.v * dt;
        if (was < -1.6 !== L.y < -1.6) L.rt = 0;
      }
      G[id].position.y = L.y;
      L.s.visible = L.y > -0.55;
      L.rt += dt;
      L.rip.forEach((m, i) => {
        const u = (L.rt - i * 0.28) / 1.6;
        m.visible = u > 0 && u < 1;
        if (m.visible) {
          const k = 0.707 * (1.02 + u * 0.42);
          m.scale.set(P.w * k, 1, P.d * k);
          m.material.opacity = (1 - u) * 0.65;
        }
      });
    }
  }

  const gulls = createGulls(scene),
    boat = createBoat({ scene, lift, reduce, onNear: opts.onNear }),
    view = createCamera(renderer, canvas, G.raceforesight.userData.lead);
  light.set(opts.time ?? 0.22);

  const redraw = () => {
    dirty = true;
  };
  function advance(dt) {
    ticks.forEach((f) => f(clock.t, dt));
    gulls(clock.t, !view.focus);
    lifts(dt);
    boat.step(clock.t, dt);
  }
  function draw(dt) {
    view.step(clock.t, dt, reduce.matches);
    G.nextround.visible = !view.ride; // It would stand between the camera and the track.
    advance(dt);
    renderer.render(scene, view.cam);
    if (opts.onLabels) view.labels(lift, opts.onLabels);
  }
  function loop(now) {
    if (dead) return;
    raf = requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - clock.last) / 1000 || 0);
    clock.last = now;
    if (!visible || !view.fit(redraw)) return;
    if (reduce.matches && !dirty) return;
    if (!reduce.matches) clock.t += dt;
    dirty = false;
    draw(dt);
  }
  const io = new IntersectionObserver((e) => {
    visible = e[0].isIntersecting;
    dirty = true;
  });
  io.observe(canvas);

  const ray = new THREE.Raycaster(),
    pick = (e) => {
      const b = canvas.getBoundingClientRect();
      ray.setFromCamera(
        new THREE.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2),
        view.cam,
      );
      const h = ray.intersectObjects(hit)[0];
      return h ? h.object.userData.id : null;
    };
  let d = null;
  const down = (e) => {
      d = { x: e.clientX, m: 0, a: view.turn };
    },
    move = (e) => {
      if (d) {
        const dx = e.clientX - d.x;
        d.m = Math.max(d.m, Math.abs(dx));
        view.turn = Math.max(-0.7, Math.min(0.7, d.a - dx * 0.004));
        dirty = true;
      } else if (e.target === canvas) canvas.style.cursor = pick(e) ? 'pointer' : 'grab';
    },
    up = (e) => {
      if (d && d.m < 5 && e.target === canvas) {
        const id = pick(e);
        if (id) opts.onPick?.(id);
        else if (!view.focus) {
          const h = ray.intersectObject(light.sea)[0];
          if (h) {
            const q = boat.go(Math.max(-26, Math.min(27, h.point.x)), Math.max(-19, Math.min(26, h.point.z)));
            if (q) boat.mark(q);
            opts.onSail?.();
          }
        } else opts.onPick?.(null);
      }
      d = null;
    },
    cancel = () => {
      d = null;
    },
    keydown = (e) => {
      if (e.key.startsWith('Arrow') && !view.focus) {
        boat.steer(e.key);
        e.preventDefault();
      } else if (e.key === 'Enter' && boat.near()) opts.onPick?.(boat.near());
      else if (e.key === 'Escape' && view.focus) opts.onPick?.(null);
    },
    keyup = (e) => boat.release(e.key),
    blur = () => boat.release();
  const listeners = [
    [canvas, 'keydown', keydown],
    [canvas, 'keyup', keyup],
    [canvas, 'blur', blur],
    [canvas, 'pointerdown', down],
    [window, 'pointermove', move],
    [window, 'pointerup', up],
    [window, 'pointercancel', cancel],
  ];
  listeners.forEach(([target, type, f]) => target.addEventListener(type, f));
  raf = requestAnimationFrame(loop);

  return {
    load,
    act(id, k, v) {
      if (id === 'raceforesight' && k === 'ride') view.ride = v;
      else G[id].userData.act?.[k]?.(v);
      dirty = true;
    },
    show(ids) {
      for (const id in lift) {
        const to = !ids || ids.includes(id) ? 0 : -PLACES[id].top - 1.6;
        if (lift[id].to !== to) {
          lift[id].to = to;
          lift[id].wait = Math.random() * 0.25;
        }
      }
      dirty = true;
    },
    focus(id) {
      view.focus = id;
      view.ride = false;
      view.turn = 0;
      dirty = true;
    },
    time(t) {
      light.set(t);
      dirty = true;
    },
    /* For tests and captures: advance by some seconds, then draw one frame. */
    step(sec) {
      for (let i = 0; i < sec * 30; i++) {
        clock.t += 1 / 30;
        advance(1 / 30);
      }
      view.fit(redraw);
      view.jump();
      draw(1e-6);
    },
    go(x, z) {
      boat.go(x, z);
    },
    destroy() {
      if (dead) return;
      dead = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      listeners.forEach(([target, type, f]) => target.removeEventListener(type, f));
      release(scene, tex);
      renderer.dispose();
      renderer.forceContextLoss(); // Browsers cap live contexts; do not wait for the garbage collector.
    },
  };
}
