// Puts MuJoCo next to the page, before each start and build. The webpack of Create React App cannot bundle it:
// its loader mentions a module of Node. The browser loads it as it is, see src/world/flight/worker.js.
import { copyFileSync, mkdirSync } from 'node:fs';

const from = new URL('../node_modules/@mujoco/mujoco/', import.meta.url);
const to = new URL('../public/mujoco/', import.meta.url);
mkdirSync(to, { recursive: true });
for (const name of ['mujoco.js', 'mujoco.wasm']) copyFileSync(new URL(name, from), new URL(name, to));
