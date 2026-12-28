import { execFileSync } from "child_process";

test("the flight follows the reference of Sareer, and a seed repeats it", () => {
  const { seconds, gap, held, lost, replays: [one, again, slower, other] } = JSON.parse(execFileSync("node", ["--no-warnings", "src/world/flight/check.mjs"], { encoding: "utf8" }));
  expect(seconds).toBe(12);
  expect(gap).toBeLessThan(1e-6); // The tolerance of Sareer itself, see its docs/physics.md.
  expect(lost).toBe(false);
  expect(held).toBeCloseTo(10);
  expect(again).toEqual(one);
  expect(slower).toEqual(one); // The length of the frames changes nothing.
  expect(other).not.toEqual(one);
}, 60_000);
