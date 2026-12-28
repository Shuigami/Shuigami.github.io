import { spawn } from './spawn';

/**
 * The real Sareer flight, as the island sees it. Nothing loads before `start`.
 * `report({ status, held })` tells the page: loading, flying, lost or failed, and the seconds held.
 */
export function createPilot(report) {
  let worker = null,
    failed = false,
    ready = false,
    busy = false,
    pending = 0,
    pose = null,
    said = '';
  const say = (status, held = 0) => {
    if (said === status + held) return;
    said = status + held;
    report?.({ status, held });
  };
  const fail = () => {
    failed = true;
    pose = null;
    worker?.terminate();
    worker = null;
    say('failed');
  };
  return {
    start() {
      if (worker || failed) return;
      say('loading');
      try {
        worker = spawn();
      } catch (e) {
        return fail();
      }
      worker.onerror = fail;
      worker.onmessage = ({ data }) => {
        if (data.error) return fail();
        if (data.ready) ready = true;
        else {
          busy = false;
          pose = data;
          say(pose.lost ? 'lost' : 'flying', Math.floor(pose.held));
        }
      };
    },
    /** Asks for the next `dt` seconds, and returns the latest pose, or null before the first one. */
    frame(dt, wind) {
      if (ready && worker) {
        pending = Math.min(0.1, pending + dt); // A slow device flies in slow motion rather than falling behind.
        if (!busy && pending > 0) {
          worker.postMessage({ dt: pending, wind });
          busy = true;
          pending = 0;
        }
      }
      return pose;
    },
    cost: () => pose?.cost,
    destroy() {
      worker?.terminate();
      worker = null;
      failed = true;
    },
  };
}
