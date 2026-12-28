// Flies outside the browser, for flight.test.js: Jest cannot load MuJoCo.
import { readFileSync } from 'node:fs';
import loadMujoco from '@mujoco/mujoco';
import { createFlight } from './flight.js';
import { createPolicy } from './policy.js';

const read = (name) => readFileSync(new URL(name, import.meta.url));
const mujoco = await loadMujoco();
const policy = createPolicy(new Float32Array(new Uint8Array(read('policy.bin')).buffer));
const fly = () => createFlight(mujoco, read('ornithopter.xml').toString(), policy);

// The reference flight: 80 ticks of 0.25 ms per decision.
const { start, every, qpos } = JSON.parse(read('reference.json'));
const flight = fly();
flight.begin(start);
let gap = 0;
for (const expected of qpos) {
  for (let i = 0; i < every; i++) flight.step(80 * 0.00025);
  const { position, quaternion, wings } = flight.pose(),
    ours = [...position, ...quaternion, ...wings];
  expected.forEach((x, i) => { gap = Math.max(gap, Math.abs(x - ours[i])); });
}
const { held, lost } = flight.pose();

// The same seed, with frames of different lengths.
const replay = (dt, seed) => {
  const other = fly();
  other.reset(seed);
  other.setWind(1, 0.55);
  for (let i = 0; i < Math.round(3 / dt); i++) other.step(dt);
  return other.pose().position;
};
console.log(JSON.stringify({ seconds: (qpos.length * every) / 50, gap, held, lost, replays: [replay(1 / 64, 7), replay(1 / 64, 7), replay(1 / 32, 7), replay(1 / 64, 8)] }));
