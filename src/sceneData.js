// One sphere per project, keyed by PROJECTS id.
// wide / narrow: [x, z, radius] in scene units. color: linear 0..1. mirror: share of reflected light.
// In PROJECTS order from left to right, so the previous and next arrows follow the scene.
export const SPHERES = {
  vulu: { label: "Vulu", color: [0.93, 0.62, 0.16], mirror: 0.12, wide: [-6.74, 2.6, 0.95], narrow: [-2.65, 4, 0.7] },
  frameseek: { label: "Frameseek", color: [0.07, 0.42, 0.29], mirror: 0.12, wide: [-3.62, -1.6, 0.55], narrow: [-1.47, 1, 0.5] },
  nextround: { label: "NextRound", color: [0.42, 0.25, 0.68], mirror: 0.14, wide: [-3.74, 2.6, 1], narrow: [-0.61, -1, 0.4] },
  formascale: { label: "FormaScale", color: [0.82, 0.33, 0.1], mirror: 0.12, wide: [-1.55, -1.6, 0.55], narrow: [-0.88, 4, 0.72] },
  rasterizer: { label: "Rasterizer", color: [0.45, 0.66, 0.2], mirror: 0.12, wide: [-0.75, 2.6, 0.95], narrow: [0, 1, 0.5] },
  raceforesight: { label: "RaceForesight", color: [0.66, 0.12, 0.27], mirror: 0.14, wide: [0.52, -1.6, 0.57], narrow: [0.61, -1, 0.4] },
  videoflow: { label: "VideoFlow", color: [0.2, 0.32, 0.72], mirror: 0.12, wide: [2.25, 2.6, 0.95], narrow: [0.94, 4, 0.72] },
  vitk: { label: "VITK", color: [0.2, 0.62, 0.66], mirror: 0.1, wide: [2.59, -1.6, 0.55], narrow: [1.47, 1, 0.5] },
  raytracer: { label: "Raytracer", color: [0.5, 0.55, 0.62], mirror: 0.82, wide: [5.24, 2.6, 1.05], narrow: [1.78, -1, 0.4] },
  ocr: { label: "Sudoku OCR", color: [0.85, 0.86, 0.88], mirror: 0.08, wide: [4.66, -1.6, 0.52], narrow: [2.75, 4, 0.7] },
};

export const cssColor = (id) => `rgb(${SPHERES[id].color.map((channel) => Math.round(channel * 255)).join(", ")})`;
