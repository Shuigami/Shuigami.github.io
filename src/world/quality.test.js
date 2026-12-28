import { createQuality } from "./quality";

/** Runs a device whose speed depends on the settings. Returns the settings it ends with. */
function run(speed, seconds = 60) {
  const now = { ratio: 2, shadows: 2048, points: 1 };
  const knob = (name, values) => ({ values, set: (value) => { now[name] = value; } });
  const quality = createQuality([knob("ratio", [2, 1.25, 1]), knob("shadows", [2048, 1024]), knob("points", [1, 0.5])]);
  for (let time = 0; time < seconds; time += 1 / speed(now)) quality.frame(1 / speed(now));
  expect(quality.levels()).toEqual([now.ratio, now.shadows, now.points]);
  return now;
}

test("a fast device keeps the best settings", () => {
  expect(run(() => 60)).toEqual({ ratio: 2, shadows: 2048, points: 1 });
});

test("a device short of pixels only loses the resolution it needs to", () => {
  expect(run(({ ratio }) => 80 / ratio)).toEqual({ ratio: 1.25, shadows: 2048, points: 1 });
});

test("steps that do not help are undone, and the next setting is tried", () => {
  expect(run(({ shadows }) => (shadows === 2048 ? 25 : 60))).toEqual({ ratio: 2, shadows: 1024, points: 1 });
  expect(run(() => 30)).toEqual({ ratio: 2, shadows: 2048, points: 1 });
});

test("a pause is not a slow frame", () => {
  const set = jest.fn();
  const quality = createQuality([{ values: [2, 1], set }]);
  for (let i = 0; i < 1200; i++) {
    if (i % 60 === 0) quality.pause();
    quality.frame(1 / 60);
  }
  expect(set).not.toHaveBeenCalled();
});
