// A small CPU raytracer for the opening scene: glossy spheres, a reflective
// floor, a back wall and one movable point light with hard shadows.

const CAMERA_Y = 2.2;
const CAMERA_Z = -11;
const WALL_Z = 9;
const LIGHT_Z = -1.5;
const EPSILON = 0.002;
const MAX_BOUNCES = 2;
const FLOOR = -2;
const WALL = -3;
const NARROW = 760;

const FLOOR_LOOK = {
  light: { color: [0.6, 0.63, 0.7], ambient: 0.42 },
  dark: { color: [0.2, 0.25, 0.33], ambient: 0.38 },
};

export const isNarrow = (width) => width < NARROW;

/** Focal length and screen position of the horizon for a canvas size. */
export function createView(width, height) {
  return isNarrow(width)
    ? { width, height, focal: width * 2.1, centerX: width / 2, horizon: 440 }
    : { width, height, focal: width * 0.82, centerX: width / 2, horizon: height * 0.465 };
}

/** Scene point to screen pixels. */
export function project(view, x, y, z) {
  const depth = z - CAMERA_Z;
  return { x: view.centerX + (view.focal * x) / depth, y: view.horizon - (view.focal * (y - CAMERA_Y)) / depth, scale: view.focal / depth };
}

/** Screen position of the light handle to a scene point. */
function lightPosition(view, light) {
  const depth = LIGHT_Z - CAMERA_Z;
  return [((light.x - view.centerX) / view.focal) * depth, CAMERA_Y + ((view.horizon - light.y) / view.focal) * depth, LIGHT_Z];
}

/** Index of the nearest sphere drawn under a pixel, or -1. */
export function sphereAt(view, spheres, x, y) {
  const dx = (x - view.centerX) / view.focal, dy = (view.horizon - y) / view.focal;
  const n = 1 / Math.sqrt(dx * dx + dy * dy + 1);
  let nearest = -1, distance = Infinity;
  spheres.forEach((s, index) => {
    const oy = CAMERA_Y - s.y, oz = CAMERA_Z - s.z;
    const half = (-s.x * dx + oy * dy + oz) * n;
    const discriminant = half * half - (s.x * s.x + oy * oy + oz * oz - s.r * s.r);
    if (discriminant > 0 && -half - Math.sqrt(discriminant) < distance) {
      distance = -half - Math.sqrt(discriminant);
      nearest = index;
    }
  });
  return nearest;
}

/** SVG path of a sphere's shape as the camera sees it. */
export function silhouette(view, sphere) {
  const { r } = sphere;
  const y = sphere.y - CAMERA_Y, z = sphere.z - CAMERA_Z;
  const squared = sphere.x ** 2 + y ** 2 + z ** 2;
  // The visible edge is a circle facing the camera, slightly in front of the centre.
  const near = 1 - (r * r) / squared;
  const radius = r * Math.sqrt(near);
  const flat = Math.hypot(sphere.x, z), length = Math.sqrt(squared);
  const right = [z / flat, 0, -sphere.x / flat];
  const up = [(-sphere.x * y) / (flat * length), flat / length, (-z * y) / (flat * length)];
  const points = Array.from({ length: 64 }, (_, i) => {
    const c = Math.cos((i * Math.PI) / 32) * radius, s = Math.sin((i * Math.PI) / 32) * radius;
    const point = project(view, sphere.x * near + right[0] * c + up[0] * s, CAMERA_Y + y * near + up[1] * s, CAMERA_Z + z * near + right[2] * c + up[2] * s);
    return `${point.x.toFixed(1)} ${point.y.toFixed(1)}`;
  });
  return `M${points.join("L")}Z`;
}

/** Returns trace(x, y) => [r, g, b] in 0..1+ for a pixel position. */
export function createTracer(view, spheres, light, theme) {
  const [lightX, lightY, lightZ] = lightPosition(view, light);
  const floor = FLOOR_LOOK[theme] || FLOOR_LOOK.light;
  let hitIndex = -1;

  // Distance to the nearest sphere closer than max; its index goes to hitIndex.
  function hit(ox, oy, oz, dx, dy, dz, max) {
    let nearest = max;
    hitIndex = -1;
    for (let i = 0; i < spheres.length; i++) {
      const s = spheres[i];
      const a = ox - s.x, b = oy - s.y, c = oz - s.z;
      const half = a * dx + b * dy + c * dz;
      const discriminant = half * half - (a * a + b * b + c * c - s.r * s.r);
      if (discriminant <= 0) continue;
      const t = -half - Math.sqrt(discriminant);
      if (t > 0.001 && t < nearest) { nearest = t; hitIndex = i; }
    }
    return nearest;
  }

  // Ambient light left on the floor: it fades to nothing where a sphere touches it.
  function contact(x, z) {
    let open = 1;
    for (let i = 0; i < spheres.length; i++) {
      const s = spheres[i];
      const squared = (x - s.x) ** 2 + (z - s.z) ** 2 + s.y * s.y;
      open *= 1 - (s.r * s.r * s.y) / (squared * Math.sqrt(squared));
    }
    return open;
  }

  function trace(ox, oy, oz, dx, dy, dz, bounce) {
    let t = hit(ox, oy, oz, dx, dy, dz, Infinity);
    let id = hitIndex;
    if (dy < 0 && -oy / dy < t) { t = -oy / dy; id = FLOOR; }
    if (dz > 0 && (WALL_Z - oz) / dz < t) { t = (WALL_Z - oz) / dz; id = WALL; }
    if (t === Infinity) return [0.1, 0.16, 0.25];

    const x = ox + dx * t, y = oy + dy * t, z = oz + dz * t;
    let nx = 0, ny = 0, nz = 0, color, mirror = 0, ambient, diffuse = 1;
    if (id === FLOOR) { ny = 1; color = floor.color; mirror = 0.2; ambient = floor.ambient * contact(x, z); diffuse = 0.85; }
    else if (id === WALL) { nz = -1; color = [0.13, 0.22, 0.35]; ambient = 0.55; }
    else {
      const s = spheres[id];
      nx = (x - s.x) / s.r; ny = (y - s.y) / s.r; nz = (z - s.z) / s.r;
      color = s.color; mirror = s.mirror; ambient = 0.3 + 0.16 * ny;
    }

    let lx = lightX - x, ly = lightY - y, lz = lightZ - z;
    const distance = Math.sqrt(lx * lx + ly * ly + lz * lz);
    lx /= distance; ly /= distance; lz /= distance;
    const facing = nx * lx + ny * ly + nz * lz;
    const px = x + nx * EPSILON, py = y + ny * EPSILON, pz = z + nz * EPSILON;
    let lit = 0, specular = 0;
    if (facing > 0) {
      hit(px, py, pz, lx, ly, lz, distance);
      if (hitIndex < 0) {
        lit = (facing * 1.25) / (1 + distance * distance * 0.012);
        if (id >= 0) { // Phong highlight on spheres only.
          const k = 2 * facing;
          const highlight = -(dx * (k * nx - lx) + dy * (k * ny - ly) + dz * (k * nz - lz));
          if (highlight > 0) specular = Math.pow(highlight, 70) * 0.85;
        }
      }
    }

    const energy = (ambient + lit * diffuse) * (1 - mirror);
    let r = color[0] * energy, g = color[1] * energy, b = color[2] * energy;
    if (mirror > 0 && bounce < MAX_BOUNCES) {
      const k = 2 * (dx * nx + dy * ny + dz * nz);
      const reflected = trace(px, py, pz, dx - k * nx, dy - k * ny, dz - k * nz, bounce + 1);
      r += reflected[0] * mirror; g += reflected[1] * mirror; b += reflected[2] * mirror;
    }
    return [r + specular, g + specular, b + specular];
  }

  return (x, y) => {
    const dx = (x - view.centerX) / view.focal, dy = (view.horizon - y) / view.focal;
    const n = 1 / Math.sqrt(dx * dx + dy * dy + 1);
    return trace(0, CAMERA_Y, CAMERA_Z, dx * n, dy * n, n, 0);
  };
}

const toByte = (value) => (value >= 1 ? 255 : (value * 255) | 0);

let buffer; // Small canvas for coarse frames.
let coarseStep = 4; // Screen pixels per coarse sample, adapted to the speed of the device.

function drawCoarse(context, trace, width, height) {
  const start = performance.now();
  const step = coarseStep;
  buffer = buffer || document.createElement("canvas");
  buffer.width = Math.ceil(width / step);
  buffer.height = Math.ceil(height / step);
  const small = buffer.getContext("2d");
  const image = small.createImageData(buffer.width, buffer.height);
  for (let y = 0, i = 0; y < buffer.height; y++) {
    for (let x = 0; x < buffer.width; x++, i += 4) {
      const color = trace((x + 0.5) * step, (y + 0.5) * step);
      image.data[i] = toByte(color[0]); image.data[i + 1] = toByte(color[1]); image.data[i + 2] = toByte(color[2]); image.data[i + 3] = 255;
    }
  }
  small.putImageData(image, 0, 0);
  context.drawImage(buffer, 0, 0, buffer.width * step, buffer.height * step);
  const spent = performance.now() - start;
  if (spent > 28) coarseStep = Math.min(8, step + 1);
  else if (spent < 10) coarseStep = Math.max(3, step - 1);
}

/**
 * Draws a coarse frame at once, then refines it over animation frames.
 * With coarseOnly (while something moves) it stops after the first frame.
 * Returns a function that cancels the refinement.
 */
export function renderScene(canvas, { view, spheres, light, theme, coarseOnly = false }) {
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return () => {};
  const { width, height } = view;
  if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
  const trace = createTracer(view, spheres, light, theme);
  drawCoarse(context, trace, width, height);
  if (coarseOnly) return () => {};

  const image = context.getImageData(0, 0, width, height);
  const pixels = image.data;
  const drawRow = (top, block) => {
    for (let left = 0; left < width; left += block) {
      const [r, g, b] = trace(left + block / 2, top + block / 2).map(toByte);
      for (let y = top; y < Math.min(top + block, height); y++) {
        for (let x = left; x < Math.min(left + block, width); x++) {
          const i = (y * width + x) * 4;
          pixels[i] = r; pixels[i + 1] = g; pixels[i + 2] = b; pixels[i + 3] = 255;
        }
      }
    }
  };

  const passes = [3, 1];
  let y = 0;
  let frame = requestAnimationFrame(function refine() {
    const start = performance.now();
    while (passes.length && performance.now() - start < 12) {
      drawRow(y, passes[0]);
      y += passes[0];
      if (y >= height) { y = 0; passes.shift(); }
    }
    context.putImageData(image, 0, 0);
    if (passes.length) frame = requestAnimationFrame(refine);
  });
  return () => cancelAnimationFrame(frame);
}
