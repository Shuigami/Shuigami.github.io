import * as THREE from 'three';
import { Bag, PI } from '../kit';
import { PLACES } from '../places';

export default function rasterizer({ ticks }) {
  const g = new THREE.Group(),
    P = PLACES.rasterizer,
    base = new Bag().slab(P.w, P.d, '#bba67f', '#8b6f57');
  g.add(base.mesh());
  const b = new Bag();
  for (let i = 0; i < 3; i++) b.box([0, 0.12 + i * 0.22, 0], [6.4 - i * 0.4, 0.24, 4.6 - i * 0.4], '#ded0b0');
  for (const x of [-2.2, -0.75, 0.75, 2.2])
    for (const z of [-1.35, 1.35]) {
      b.cyl([x, 0.65, z], 0.33, 0.15, '#eadfc5', 14);
      b.cyl([x, 0.8, z], 0.23, 2.2, '#f3e9d2', 14);
      b.box([x, 3.05, z], [0.66, 0.2, 0.66], '#eadfc5');
    }
  b.box([0, 3.3, 0], [5.5, 0.3, 3.6], '#e8d9b8');
  b.roof([0, 3.45, 0], 5.8, 3.9, 0.95, '#c8452f');
  b.cyl([0, 0.7, 0], 0.55, 0.4, '#b19f80', 16);
  b.ball([0, 1.6, 0], 0.48, '#f0b23c', 2);
  const cut = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0),
    cut2 = new THREE.Plane(new THREE.Vector3(1, 0, 0), 0);
  const solid = b.mesh({ clippingPlanes: [cut], side: THREE.DoubleSide, clipShadows: true });
  g.add(solid);
  const wire = new THREE.LineSegments(
    new THREE.WireframeGeometry(solid.geometry),
    new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.75, clippingPlanes: [cut2] }),
  );
  g.add(wire);
  const pane = new THREE.Mesh(
    new THREE.PlaneGeometry(5.2, 5),
    new THREE.MeshBasicMaterial({
      color: '#ffffff',
      transparent: true,
      opacity: 0.16,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  pane.rotation.y = PI / 2;
  pane.position.y = 2.4;
  g.add(pane);
  let mode = 'scan',
    X = 0;
  const grad = new THREE.DataTexture(new Uint8Array([70, 150, 255]), 3, 1, THREE.RedFormat);
  grad.minFilter = grad.magFilter = THREE.NearestFilter;
  grad.needsUpdate = true;
  const base0 = solid.material,
    common = { vertexColors: true, clippingPlanes: [cut], side: THREE.DoubleSide },
    mats = {
      scan: base0,
      flat: base0,
      wire: base0,
      toon: new THREE.MeshToonMaterial({ ...common, gradientMap: grad }),
      phong: new THREE.MeshPhongMaterial({ ...common, shininess: 90, specular: '#ffffff' }),
    };
  g.userData.own = [grad, ...Object.values(mats)]; // Not all on the mesh, so destroy() cannot find them alone.
  g.userData.act = {
    mode: (v) => {
      mode = v;
      solid.material = mats[v];
    },
  };
  ticks.push((t) => {
    const goal = mode === 'scan' ? Math.sin(t * 0.45 + 0.35) * 3.1 : mode === 'wire' ? -3.6 : 3.6;
    X += (goal - X) * (mode === 'scan' ? 0.25 : 0.07);
    const x = X;
    pane.visible = Math.abs(x) < 3.4;
    pane.position.x = x;
    cut.constant = P.x + x;
    cut2.constant = -(P.x + x);
  });
  return g;
}
