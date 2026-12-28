/** The islands of the opening map, largest first. `crafts` drives the AI, 3D and Software filters. */
export const ISLANDS = [
  { id: "sareer", name: "Sareer", crafts: ["ai", "3d"] },
  { id: "frameseek", name: "FrameSeek", crafts: ["ai", "software"] },
  { id: "rasterizer", name: "Rasterizer", crafts: ["3d"] },
  { id: "raceforesight", name: "RaceForesight", crafts: ["ai", "software"] },
  { id: "vulu", name: "Vulu", crafts: ["software"] },
  { id: "formascale", name: "FormaScale", crafts: ["3d"] },
  { id: "adp", name: "Groupe ADP", crafts: ["ai", "software"] },
  { id: "videoflow", name: "VideoFlow", crafts: ["software"] },
  { id: "nextround", name: "NextRound", crafts: ["software"] },
  { id: "soccer", name: "Soccer spotting", crafts: ["ai", "software"] },
  { id: "vitk", name: "VITK", crafts: ["ai", "3d"] },
  { id: "raytracer", name: "RayTracer", crafts: ["3d"] },
  { id: "landscapes", name: "Landscapes", crafts: ["3d"] },
  { id: "ocr", name: "Sudoku OCR", crafts: ["ai"] },
];

export const CRAFTS = [
  { id: "all", name: "Everything", pitch: "I train models, write rendering engines and ship the apps around them. Every island is something I built." },
  { id: "ai", name: "AI", pitch: "Search, ranking, reinforcement learning, vision, RAG and agents: trained, measured and put to work." },
  { id: "3d", name: "3D", pitch: "Rasterizers, ray tracers, terrain, point clouds and medical volumes, from the maths to the screen." },
  { id: "software", name: "Software", pitch: "From the database to the interface to the server it runs on." },
];
