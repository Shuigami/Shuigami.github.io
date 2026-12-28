import { PLACES } from "./places";
import { blocked, sail } from "./sail";

const START = { x: -7.4, z: 5.4 };
const crossesLand = (from, path) => {
  let previous = from;
  return path.some((point) => {
    const steps = 60;
    const hit = Array.from({ length: steps + 1 }, (_, i) => blocked(previous.x + ((point.x - previous.x) * i) / steps, previous.z + ((point.z - previous.z) * i) / steps, 0.55)).some(Boolean);
    previous = point;
    return hit;
  });
};

test("the boat reaches any point of the open sea without crossing an island", () => {
  for (const goal of [{ x: 26, z: -18 }, { x: -26, z: 25 }, { x: 24, z: 24 }, { x: -20, z: -18 }, { x: 6.8, z: -2 }]) {
    expect(blocked(goal.x, goal.z)).toBe(false);
    const path = sail(START, goal);
    expect(path[path.length - 1]).toEqual(goal);
    expect(crossesLand(START, path)).toBe(false);
  }
});

test("a click on an island stops the boat at its shore", () => {
  for (const { x, z } of Object.values(PLACES)) {
    const path = sail(START, { x, z });
    const end = path[path.length - 1];
    expect(blocked(end.x, end.z)).toBe(false);
    expect(crossesLand(START, path)).toBe(false);
  }
});

test("a straight way across open water needs no detour", () => {
  const goal = { x: 0, z: 26 };
  for (const point of sail({ x: -26, z: 26 }, goal)) expect(point).toEqual(goal);
});
