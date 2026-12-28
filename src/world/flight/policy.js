// The trained pilot: 23 observations, two layers of 64 (tanh), 6 commands in [-1, 1].
// Three small products do not need ONNX Runtime, which is twice the size of MuJoCo.
// scripts/sync-sareer.mjs takes the weights out of hover_policy.onnx.
export const LAYERS = [
  [23, 64],
  [64, 64],
  [64, 6],
];

/** `weights`: for each layer, its matrix (one row per output) then its bias, as float32. */
export function createPolicy(weights) {
  let offset = 0;
  const layers = LAYERS.map(([inputs, outputs]) => {
    const matrix = weights.subarray(offset, offset + inputs * outputs);
    const bias = weights.subarray(offset + inputs * outputs, (offset += (inputs + 1) * outputs));
    return { inputs, outputs, matrix, bias };
  });
  if (offset !== weights.length) throw new Error('This is not the policy we expect');
  return (observation) =>
    layers.reduce((input, { inputs, outputs, matrix, bias }, layer) => {
      const output = new Float32Array(outputs);
      for (let i = 0; i < outputs; i++) {
        let sum = bias[i];
        for (let j = 0; j < inputs; j++) sum += matrix[i * inputs + j] * input[j];
        output[i] = layer < 2 ? Math.tanh(sum) : Math.max(-1, Math.min(1, sum));
      }
      return output;
    }, observation);
}
