// The wing beat, from web/src/gait.ts in the Sareer repository. Same formulas as in training.
const FLIP_SHARPNESS = 2;
const MAX_AMPLITUDE = (35 * Math.PI) / 180; // Beyond this, the wings hit their stops.
// Centre of the stroke of wings 1 (front, outer) and 2 (front, inner), in rad.
const STROKE_CENTERS = [(50 * Math.PI) / 180, (33 * Math.PI) / 180];

/** The 16 targets in rad: stroke then pitch, for wings 1 left, 1 right, 2 left... The rear mirrors the front. */
export function pilotedTargets(phase, amplitude, angle, roll, pitch, yaw) {
  const flip = Math.tanh(FLIP_SHARPNESS * Math.cos(phase)) / Math.tanh(FLIP_SHARPNESS);
  const wingPitch = Math.PI / 2 - (Math.PI / 2 - angle) * flip;
  return Array.from({ length: 8 }, (_, wing) => {
    const front = wing < 4 ? 1 : -1,
      side = wing % 2 ? -1 : 1; // +1 on the left
    const center = STROKE_CENTERS[[0, 1, 6, 7].includes(wing) ? 0 : 1];
    const wingAmplitude = Math.min(amplitude * (1 + side * roll - front * pitch), MAX_AMPLITUDE);
    const swing = Math.sin(phase) + ((front * side * yaw) / 2) * Math.sin(2 * phase);
    return [front * (center + wingAmplitude * swing), front > 0 ? wingPitch : Math.PI - wingPitch];
  }).flat();
}
