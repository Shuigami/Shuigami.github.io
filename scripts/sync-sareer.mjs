// Brings the craft and its trained pilot from the Sareer repository: node scripts/sync-sareer.mjs ../Sareer
// Run it again whenever the model or the policy changes, then npm test.
import { copyFileSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { LAYERS } from '../src/world/flight/policy.js';

const models = join(process.argv[2] ?? '../Sareer', 'models');
const target = new URL('../src/world/flight/', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1');

/* The fields of a protobuf message, as [number, value]. */
function* fields(bytes) {
  let at = 0;
  const varint = () => {
    let value = 0, scale = 1, byte;
    do {
      byte = bytes[at++];
      value += (byte & 127) * scale;
      scale *= 128;
    } while (byte & 128);
    return value;
  };
  while (at < bytes.length) {
    const key = varint();
    const type = key & 7;
    if (type === 0) yield [key >> 3, varint()];
    else {
      const size = type === 2 ? varint() : type === 1 ? 8 : 4;
      yield [key >> 3, bytes.subarray(at, (at += size))];
    }
  }
}
const pick = (bytes, number) => [...fields(bytes)].filter(([n]) => n === number).map(([, value]) => value);

// ONNX: model.graph = 7, graph.initializer = 5, tensor.dims = 1, tensor.name = 8, tensor.raw_data = 9.
const [graph] = pick(readFileSync(join(models, 'hover_policy.onnx')), 7);
const tensors = Object.fromEntries(pick(graph, 5).map((tensor) => [new TextDecoder().decode(pick(tensor, 8)[0]), tensor]));
const weights = ['layers.0.0', 'layers.0.2', 'layers.1'].flatMap((name, i) => {
  const [inputs, outputs] = LAYERS[i];
  return [['weight', inputs * outputs], ['bias', outputs]].map(([part, size]) => {
    const [raw] = pick(tensors[`${name}.${part}`], 9);
    if (raw?.length !== size * 4) throw new Error(`${name}.${part}: the network has changed, see src/world/flight/policy.js`);
    return raw;
  });
});
writeFileSync(join(target, 'policy.bin'), Buffer.concat(weights));
copyFileSync(join(models, 'ornithopter.xml'), join(target, 'ornithopter.xml'));

// A flight computed in Python, to check ours against: one position out of ten decisions.
const { flight } = JSON.parse(readFileSync(join(models, 'reference_policy.json')));
writeFileSync(join(target, 'reference.json'), JSON.stringify({ start: flight.start, every: 10, qpos: flight.rows.filter((_, i) => i % 10 === 9).map((row) => row.qpos) }));
