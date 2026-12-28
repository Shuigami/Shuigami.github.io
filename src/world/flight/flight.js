// Free flight steered by the policy, without any display. From web/src/flight.ts in the Sareer repository.
// SI units, MuJoCo axes: x forward, y left, z up. Do not change the time step: the policy was examined with it.
import { pilotedTargets } from './gait.js';

const RAD = Math.PI / 180;
const SUBSTEPS = 80; // Physics at 4,000 Hz, decisions at 50 Hz.
// Frequency (Hz), amplitude (rad), angle (rad), roll, pitch, yaw. The actions [-1, 1] cover these ranges.
const LOW = [9, 25 * RAD, 35 * RAD, -0.15, -0.15, -0.1];
const HIGH = [10.5, 35 * RAD, 55 * RAD, 0.15, 0.15, 0.1];
const LOST_DISTANCE = 1.5; // m
const LOST_TILT = 60 * RAD;
const FLOOR = -0.47; // m, height of the body when it touches the sand, which physics knows nothing about.
const FAR = 2; // m, a lost craft is not followed beyond.
const LIMITS = {
  RECOVERY: 2, MAX_DISTANCE: 0.25, MAX_SPEED: 0.5, MAX_TILT: 15 * RAD, MAX_HEADING: 30 * RAD,
  START_POSITION: 0.1, START_VELOCITY: 0.3, START_TILT: 10 * RAD, START_SPIN: 1, MAX_DOWNWASH: 2, MAX_SIDE_WIND: 1,
};

/* A generator of numbers in [0, 1) that a seed makes repeatable (mulberry32). */
function generator(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A start within the bounds of the exam: off centre, tilted, spinning, in some wind. */
export function randomStart(random) {
  const around = (max) => (2 * random() - 1) * max;
  const three = (max) => [around(max), around(max), around(max)];
  const direction = random() * 2 * Math.PI,
    tilt = random() * LIMITS.START_TILT,
    toward = random() * 2 * Math.PI,
    wind = random() * LIMITS.MAX_SIDE_WIND;
  return {
    qpos: [...three(LIMITS.START_POSITION),
      Math.cos(tilt / 2), Math.sin(tilt / 2) * Math.cos(direction), Math.sin(tilt / 2) * Math.sin(direction), 0],
    qvel: [...three(LIMITS.START_VELOCITY), ...three(LIMITS.START_SPIN)],
    wind: [wind * Math.cos(toward), wind * Math.sin(toward), -random() * LIMITS.MAX_DOWNWASH],
  };
}

/** `mujoco`: the loaded module, `xml`: the craft, `policy`: see policy.js. */
export function createFlight(mujoco, xml, policy) {
  const model = mujoco.MjModel.from_xml_string(xml);
  const tick = model.opt.timestep;
  let data, action, previous, phase, substep, pending, lastMiss, lost;

  /* The commands slide from the previous action to the new one. */
  const commands = (blend) =>
    LOW.map((low, i) => low + ((previous[i] + blend * (action[i] - previous[i]) + 1) / 2) * (HIGH[i] - low));

  function observe() {
    const { qpos, qvel, xmat } = data;
    const r = xmat.subarray(9, 18);
    const toBody = (v, scale) => [0, 1, 2].map((j) => (v[0] * r[j] + v[1] * r[3 + j] + v[2] * r[6 + j]) * scale);
    return Float32Array.from([
      ...toBody(qpos, -1 / LIMITS.MAX_DISTANCE), // Towards the target
      ...toBody(qvel, 1 / LIMITS.MAX_SPEED),
      qvel[3] / 5, qvel[4] / 5, qvel[5] / 5,
      r[6], r[7], r[8], // Which way is up
      r[0], r[1], r[2], // Heading
      Math.sin(phase), Math.cos(phase),
      ...action,
    ]);
  }

  function judge() {
    const { qpos, qvel, xmat, time } = data;
    const distance = Math.hypot(qpos[0], qpos[1], qpos[2]),
      tilt = Math.acos(Math.min(1, Math.max(-1, xmat[17]))),
      heading = Math.abs(Math.atan2(xmat[12], xmat[9]));
    // Written so that a NaN counts as a failure.
    lost ||= !(distance < LOST_DISTANCE && tilt < LOST_TILT);
    const steady = distance <= LIMITS.MAX_DISTANCE && Math.hypot(qvel[0], qvel[1], qvel[2]) <= LIMITS.MAX_SPEED
      && tilt <= LIMITS.MAX_TILT && heading <= LIMITS.MAX_HEADING;
    if (!steady || lost) lastMiss = time;
  }

  function advance() {
    if (substep === 0) {
      previous = action;
      action = policy(observe());
    }
    const [frequency, ...shape] = commands(substep / SUBSTEPS);
    data.ctrl.set(pilotedTargets(phase, ...shape));
    mujoco.mj_step(model, data);
    phase += 2 * Math.PI * frequency * tick;
    substep = (substep + 1) % SUBSTEPS;
    if (substep === 0) {
      phase %= 2 * Math.PI;
      mujoco.mj_kinematics(model, data); // xmat is one step late after mj_step.
      judge();
    }
  }

  const aloft = () => data.qpos[2] > FLOOR && Math.hypot(data.qpos[0], data.qpos[1], data.qpos[2]) < FAR;

  /** Starts from a given state: { qpos, qvel, wind }. */
  function begin(start) {
    data?.delete();
    data = new mujoco.MjData(model);
    action = new Float32Array(6);
    previous = new Float32Array(6);
    phase = substep = pending = lastMiss = 0;
    lost = false;
    const [, amplitude, angle] = commands(0);
    data.qpos.set([...start.qpos, ...pilotedTargets(0, amplitude, angle, 0, 0, 0)]);
    data.qvel.set(start.qvel);
    data.eq_active[0] = 0; // Nothing holds the body.
    model.opt.wind.set(start.wind);
    mujoco.mj_forward(model, data);
  }

  return {
    begin,
    /** The same seed gives the same flight. */
    reset(seed = Math.random() * 2 ** 32) {
      begin(randomStart(generator(seed)));
    },
    /** Speed in m/s, and where it blows to, in rad from the front towards the left. The downwash stays. */
    setWind(speed, direction) {
      model.opt.wind[0] = speed * Math.cos(direction);
      model.opt.wind[1] = speed * Math.sin(direction);
    },
    /** Advances by `dt` seconds. A craft on the sand, or gone too far, stops. */
    step(dt) {
      for (pending += dt; pending > tick - 1e-9; pending -= tick) if (aloft()) advance();
    },
    /** `held`: seconds since it last left its place; the first two, to recover from the start, do not count. */
    pose() {
      const down = !aloft();
      return {
        position: Array.from(data.qpos.subarray(0, 3)),
        quaternion: Array.from(data.qpos.subarray(3, 7)), // w first
        wings: Array.from(data.qpos.subarray(7, 23)),
        held: lost || down ? 0 : Math.max(0, data.time - Math.max(lastMiss, LIMITS.RECOVERY)),
        lost: lost || down,
        down,
        landed: data.qpos[2] <= FLOOR,
      };
    },
  };
}
