import { DROP, HOP, dropHeight, hopHeight } from "./motion";

const samples = (duration) => Array.from({ length: 201 }, (_, i) => (i * duration) / 200);

test("a dropped sphere starts high, never sinks and ends on the floor", () => {
  expect(dropHeight(-50)).toBe(DROP.height);
  expect(samples(DROP.duration).every((time) => dropHeight(time) >= -1e-9)).toBe(true);
  expect(dropHeight(DROP.duration)).toBe(0);
});

test("a hop starts and ends on the floor", () => {
  expect(hopHeight(0)).toBe(0);
  expect(hopHeight(HOP.duration)).toBe(0);
  const heights = samples(HOP.duration).map(hopHeight);
  expect(Math.min(...heights)).toBeGreaterThanOrEqual(0);
  expect(Math.max(...heights)).toBeCloseTo(HOP.height, 2);
});
