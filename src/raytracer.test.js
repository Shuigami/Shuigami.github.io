import { PROJECTS } from "./projectData";
import { SPHERES } from "./sceneData";
import { createTracer, createView, project, silhouette, sphereAt } from "./raytracer";

const view = createView(1440, 860);
const red = { x: 0, y: 1, z: 0, r: 1, color: [0.8, 0.1, 0.1], mirror: 0 };

test("finds the nearest sphere under a pixel", () => {
  const behind = { ...red, z: 4 };
  const center = project(view, 0, 1, 0);
  expect(sphereAt(view, [behind, red], center.x, center.y)).toBe(1);
  expect(sphereAt(view, [behind, red], 5, 5)).toBe(-1);
});

test("a sphere shows its own colour and is brighter on the side of the light", () => {
  const center = project(view, 0, 1, 0);
  const offset = center.scale * 0.6;
  const sum = (color) => color.reduce((total, channel) => total + channel, 0);
  const lit = (lightX) => {
    const trace = createTracer(view, [red], { x: lightX, y: 150 }, "light");
    return [trace(center.x - offset, center.y), trace(center.x + offset, center.y)];
  };
  const [left, right] = lit(200);
  expect(left[0]).toBeGreaterThan(left[1] * 2);
  expect(sum(left)).toBeGreaterThan(sum(right));
  const [left2, right2] = lit(1240);
  expect(sum(right2)).toBeGreaterThan(sum(left2));
});

test("a sphere casts a shadow on the floor", () => {
  const light = { x: 720, y: 100 };
  const under = project(view, 0, 0, -0.9);
  const lit = createTracer(view, [], light, "light")(under.x, under.y);
  const shaded = createTracer(view, [{ ...red, mirror: 0 }], light, "light")(under.x, under.y);
  expect(shaded[2]).toBeLessThan(lit[2]);
});

test("the floor is darkest where a sphere touches it", () => {
  const trace = createTracer(view, [red], { x: 60, y: 380 }, "light");
  const touching = project(view, 0, 0, -0.35), away = project(view, 0, 0, -2.5);
  expect(trace(touching.x, touching.y)[2]).toBeLessThan(trace(away.x, away.y)[2]);
});

test("the silhouette follows the edge of the sphere", () => {
  const side = { ...red, x: 5 };
  const points = silhouette(view, side).slice(1, -1).split("L").map((point) => point.split(" ").map(Number));
  const middle = project(view, 5, 1, 0);
  const at = (scale) => points.map(([x, y]) => sphereAt(view, [side], middle.x + (x - middle.x) * scale, middle.y + (y - middle.y) * scale));
  expect(at(1.03).every((index) => index === -1)).toBe(true);
  expect(at(0.97).every((index) => index === 0)).toBe(true);
});

test("spheres go from left to right in project order", () => {
  expect(Object.keys(SPHERES)).toEqual(PROJECTS.map(({ id }) => id));
  for (const layout of ["wide", "narrow"]) {
    const view = layout === "wide" ? createView(1440, 860) : createView(390, 860);
    const across = Object.values(SPHERES).map((sphere) => project(view, sphere[layout][0], 0, sphere[layout][1]).x);
    expect(across).toEqual([...across].sort((a, b) => a - b));
  }
});

test.each(["wide", "narrow"])("no spheres run into each other in the %s layout", (layout) => {
  const all = Object.values(SPHERES).map((sphere) => sphere[layout]);
  all.forEach(([x, z, r], i) => all.slice(i + 1).forEach(([x2, z2, r2]) => {
    expect(Math.hypot(x - x2, r - r2, z - z2)).toBeGreaterThan(r + r2);
  }));
});
