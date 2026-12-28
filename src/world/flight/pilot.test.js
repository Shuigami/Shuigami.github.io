import { createPilot } from "./pilot";

// Webpack turns this into the address of the worker; Jest cannot read it.
jest.mock("./spawn", () => ({ spawn: () => global.testWorker }));

const setup = () => {
  global.testWorker = { postMessage: jest.fn(), terminate: jest.fn() };
  const report = jest.fn();
  const pilot = createPilot(report);
  return { pilot, report, worker: global.testWorker, say: (data) => global.testWorker.onmessage({ data }) };
};
const pose = { held: 0, lost: false, number: 1 };

test("nothing runs before the visitor lands, nor without a frame", () => {
  const { pilot, report, worker, say } = setup();
  expect(pilot.frame(0.016, [0, 0])).toBeNull();
  expect(report).not.toHaveBeenCalled();
  pilot.start();
  expect(report).toHaveBeenLastCalledWith({ status: "loading", held: 0 });
  pilot.frame(0.016, [0, 0]);
  expect(worker.postMessage).not.toHaveBeenCalled(); // Still loading.
  say({ ready: true });
  expect(worker.postMessage).not.toHaveBeenCalled();
});

test("one request at a time, without losing or piling up time", () => {
  const { pilot, worker, say } = setup();
  pilot.start();
  say({ ready: true });
  pilot.frame(0.016, [2, 0.5]);
  expect(worker.postMessage).toHaveBeenLastCalledWith({ dt: 0.016, wind: [2, 0.5] });
  pilot.frame(0.02, [2, 0.5]);
  pilot.frame(0.03, [2, 0.5]);
  expect(worker.postMessage).toHaveBeenCalledTimes(1);
  say(pose);
  expect(pilot.frame(0.01, [2, 0.5])).toBe(pose);
  expect(worker.postMessage.mock.lastCall[0].dt).toBeCloseTo(0.06);
  for (let i = 0; i < 100; i++) pilot.frame(0.05, [2, 0.5]);
  say(pose);
  pilot.frame(0.05, [2, 0.5]);
  expect(worker.postMessage.mock.lastCall[0].dt).toBe(0.1);
});

test("the page hears about each second held, a loss and a failure", () => {
  const { pilot, report, worker, say } = setup();
  pilot.start();
  say({ ready: true });
  for (const held of [3.1, 3.5, 4.2]) say({ ...pose, held });
  say({ ...pose, lost: true });
  expect(report.mock.calls.slice(1).map(([call]) => call)).toEqual([{ status: "flying", held: 3 }, { status: "flying", held: 4 }, { status: "lost", held: 0 }]);
  say({ error: "no wasm" });
  expect(report).toHaveBeenLastCalledWith({ status: "failed", held: 0 });
  expect(worker.terminate).toHaveBeenCalled();
  expect(pilot.frame(0.016, [0, 0])).toBeNull(); // The animation goes on.
});
