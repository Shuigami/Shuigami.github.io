import { JOBS } from "./journeyData";

/** What each island demo shows at first. */
export const DEMO_START = { wind: 0, query: -1, mode: "scan", ride: false, items: 0, photos: 49, year: "2026" };

const FOUND = ["Found in Sintel, at 00:59.", "Found in Tears of Steel, at 00:37.", "Found in Tears of Steel, at 05:41."];
const SHADING = {
  scan: ["Scan", "From lines to light, one pass after another."],
  wire: ["Wireframe", "Only the edges of every triangle."],
  toon: ["Toon", "Light cut into three flat tones."],
  phong: ["Phong", "Smooth light with highlights."],
};
const windNote = (wind) => {
  if (wind <= 1) return "Within what it trained for.";
  const lost = wind <= 1.5 ? "at up to 1.5 m/s it lost 0 craft out of 24" : wind <= 2 ? "at 2 m/s it lost 3 craft out of 24" : "at 3 m/s it lost 15 craft out of 24";
  return `Stronger than anything it met in training. When such a wind rises at once, then reverses, ${lost}.`;
};
/** What the real flight is doing. Without one, for instance with reduced motion, there is nothing to say. */
const flightStatus = ({ flight }) => {
  if (!flight) return null;
  if (flight.status === "loading") return "Loading the real flight. This is an animation.";
  if (flight.status === "failed") return "The real flight could not load. This is an animation.";
  if (flight.status === "lost") return "Lost. The next one is about to take off.";
  return flight.held ? `The real AI is flying. In place for ${flight.held} s.` : "The real AI is flying. Finding its balance.";
};

/**
 * The demo of each island. `key` is the value it changes and `action` what the 3D world calls it.
 * A demo has either a `range` or `choices`; `value`, `note` and `next` read the current values.
 */
export const DEMOS = {
  sareer: { key: "wind", action: "wind", label: "Raise the wind", range: { min: 0, max: 3, step: 0.1 }, value: ({ wind }) => `${wind.toFixed(1)} m/s`, status: flightStatus, note: ({ wind }) => windNote(wind) },
  frameseek: {
    key: "query", action: "query", label: "Ask for a scene",
    choices: [[1, "a giant robot in a city street"], [0, "a dragon in the snow"], [2, "he is scared of the robotic hand"]],
    note: ({ query }) => FOUND[query] || "The answer plays on the big screen.",
  },
  rasterizer: { key: "mode", action: "mode", label: "Shade the temple", choices: Object.entries(SHADING).map(([id, [name]]) => [id, name]), note: ({ mode }) => SHADING[mode][1] },
  raceforesight: { key: "ride", action: "ride", label: "Watch the race", choices: [[false, "From above"], [true, "Behind the leader"]], note: () => "The real model ranks all twenty cars before the start." },
  vulu: {
    key: "items", action: "add", label: "Finished something?", button: "Add one to my library", next: ({ items }) => items + 1,
    value: ({ items }) => (items ? `${items} tracked` : ""),
    note: ({ items }) => (items ? "Films, series, anime, manga, books: one counter for all." : "It lands on the right pile by itself."),
  },
  formascale: { key: "photos", action: "photos", label: "Add photos", range: { min: 2, max: 49, step: 1 }, value: ({ photos }) => `${photos} of 49`, note: () => "Each yellow frame is a photo. More angles, more points." },
  adp: {
    key: "year", action: "takeoff", label: "Clear a flight for take-off", choices: [...JOBS].reverse().map(({ year }) => [year, year]),
    note: ({ year }) => {
      const { title, length, summary } = JOBS.find((job) => job.year === year);
      return `${title}, ${length}. ${summary}`;
    },
  },
};

const at = (steps) => (tick) => steps[tick];

/** The guided tour: 80 ticks of 100 ms per stop. `play` gives the demo value to set at a tick, if any. */
export const TOUR_TICKS = 80;
export const TOUR = [
  { id: "adp", play: at({ 5: "2026" }) },
  { id: "frameseek", play: at({ 28: 1, 52: 0 }) },
  { id: "raceforesight", play: at({ 28: true }) },
  { id: "vulu", play: (tick) => (tick > 15 && tick % 6 === 0 ? "add" : undefined) },
  { id: "rasterizer", play: at({ 28: "wire", 52: "toon" }) },
  { id: "formascale", play: (tick) => {
    if (tick === 1) return 2;
    if (tick === TOUR_TICKS - 1) return 49;
    return tick > 12 && tick < 60 && tick % 2 === 0 ? Math.min(49, tick - 10) : undefined;
  } },
  { id: "sareer", play: at({ 28: 1, [TOUR_TICKS - 2]: 0 }) },
];
