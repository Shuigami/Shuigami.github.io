/* eslint-disable no-restricted-globals */
// Runs the flight away from the page. It works only when asked for a frame, so it rests as soon as nobody looks.
import { createFlight } from './flight.js';
import { createPolicy } from './policy.js';

const REST = 1.5; // Seconds a fallen craft stays on the sand.

async function get(url) {
  const answer = await fetch(url);
  if (!answer.ok) throw new Error(`${url}: ${answer.status}`);
  return answer;
}

async function prepare() {
  // Put there by scripts/copy-mujoco.mjs. It finds its .wasm by itself.
  const url = new URL(`${process.env.PUBLIC_URL}/mujoco/mujoco.js`, self.location.origin).href;
  const [mujoco, xml, weights] = await Promise.all([
    import(/* webpackIgnore: true */ url).then((module) => module.default()),
    get(new URL('./ornithopter.xml', import.meta.url)).then((r) => r.text()),
    get(new URL('./policy.bin', import.meta.url)).then((r) => r.arrayBuffer()),
  ]);
  const flight = createFlight(mujoco, xml, createPolicy(new Float32Array(weights)));
  let rest = 0,
    number = 0; // Which flight this is.
  const begin = (wind) => {
    flight.reset();
    flight.setWind(...wind);
    rest = 0;
    number++;
  };
  self.onmessage = ({ data: { dt, wind } }) => {
    if (!number) begin(wind);
    flight.setWind(...wind);
    const before = performance.now();
    flight.step(dt);
    const cost = performance.now() - before;
    let pose = flight.pose();
    if (pose.down) {
      rest += dt;
      if (rest > REST || !pose.landed) {
        begin(wind);
        pose = flight.pose();
      }
    }
    self.postMessage({ ...pose, number, cost });
  };
  self.postMessage({ ready: true });
}
prepare().catch((error) => self.postMessage({ error: String(error) }));
