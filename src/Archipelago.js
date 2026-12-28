import "./Archipelago.css";
import { useEffect, useRef, useState } from "react";
import { CRAFTS, ISLANDS } from "./islandData";
import { PLACES } from "./world/places";

const START_TIME = 22; // Per cent of the way from noon to night.
const STILLS = ["still-0-sintel", "still-1-robot", "still-2-hand", "still-3"].map((name) => `world/${name}.jpg`);
const CANVAS = {
  tabindex: "0",
  role: "application",
  "aria-label": "A sea with fourteen small islands, one for each project. Arrow keys sail the boat, Enter lands on the nearest island, Escape goes back to the map.",
};
const nameOf = (id) => ISLANDS.find((island) => island.id === id).name;

/** Moves the labels over their islands. Runs on every frame, so it writes to the DOM and not to the React state. */
function placeLabels(labels, landed, points, width, height, lift) {
  const wide = width > 860;
  for (const { id } of ISLANDS) {
    const label = labels[id];
    if (!label) continue;
    const [x, y] = points[id];
    const { small } = PLACES[id];
    const sunk = lift[id].to < 0 || lift[id].y < -0.5;
    const crowded = id !== landed && (landed ? small || !wide || x > width - 560 : small && !wide);
    const outside = x < 20 || x > width - 12 || y < (wide || landed ? 96 : 400) || y > height - 30;
    const hidden = sunk || crowded || outside;
    label.style.visibility = hidden ? "hidden" : "visible";
    if (hidden) continue;
    const half = label.offsetWidth / 2;
    const left = Math.max(8, Math.min(width - 2 * half - 8, x - half));
    label.style.transform = `translate(${left.toFixed(1)}px, ${(y - label.offsetHeight).toFixed(1)}px)`;
  }
}

/** The opening map: a playable 3D archipelago where each island is a project. */
export default function Archipelago({ onLand, children }) {
  const holder = useRef(null);
  const labels = useRef({});
  const landedNow = useRef(null); // `landed`, for the drawing loop.
  const [world, setWorld] = useState(null);
  const [failed, setFailed] = useState(false); // No WebGL, or the 3D code did not load: the poster stays.
  const [landed, setLanded] = useState(null);
  const [craft, setCraft] = useState("all");
  const [time, setTime] = useState(START_TIME);
  const [near, setNear] = useState(null);
  const [sailed, setSailed] = useState(false);

  // The 3D code comes after the text. Each run gets its own canvas: a destroyed WebGL context cannot be reused.
  useEffect(() => {
    let current = null;
    let cancelled = false;
    const canvas = document.createElement("canvas");
    Object.entries(CANVAS).forEach(([name, value]) => canvas.setAttribute(name, value));
    import("./world").then(({ mount }) => {
      if (cancelled) return;
      holder.current.append(canvas);
      current = mount(canvas, {
        time: START_TIME / 100,
        stills: STILLS,
        onPick: setLanded,
        onNear: setNear,
        onSail: () => setSailed(true),
        onLabels: (...frame) => placeLabels(labels.current, landedNow.current, ...frame),
      });
      if (current) setWorld(current);
      else throw new Error("WebGL is not available");
    }).catch(() => {
      canvas.remove();
      if (!cancelled) setFailed(true);
    });
    return () => {
      cancelled = true;
      current?.destroy();
      canvas.remove();
      setWorld(null);
    };
  }, []);

  useEffect(() => {
    landedNow.current = landed;
    world?.focus(landed);
    if (landed) onLand?.(landed);
  }, [world, landed, onLand]);
  useEffect(() => {
    world?.show(craft === "all" ? null : ISLANDS.filter(({ crafts }) => crafts.includes(craft)).map(({ id }) => id));
  }, [world, craft]);
  useEffect(() => { world?.time(time / 100); }, [world, time]);

  let hint = "Click the sea to sail the boat there. Pick an island to land.";
  if (near) hint = `You reached ${nameOf(near)}. Click it to land, or press Enter.`;
  else if (sailed) hint = "Pick any island, or keep sailing.";

  return <section id="home" className={`archipelago${landed ? " is-landed" : ""}`} aria-label="Map of projects">
    <img className={`map-poster${world ? " is-replaced" : ""}`} src="world/poster.jpg" alt="Fourteen small islands on a calm sea, one for each project" />
    <div className="map-canvas" ref={holder} />
    {children}
    {!landed && <div className="map-lead">
      <h1><span>Ewan</span>{" "}<span>Schwaller</span></h1>
      <p>{CRAFTS.find(({ id }) => id === craft).pitch}</p>
      {!failed && <div className="map-crafts" role="group" aria-label="Show the islands for one skill">
        {CRAFTS.map(({ id, name }) => <button type="button" key={id} aria-pressed={id === craft} onClick={() => setCraft(id)}>{name}</button>)}
      </div>}
    </div>}
    {!failed && <>
      {!landed && <p className="map-hint" aria-live="polite">{hint}</p>}
      <ul className="map-labels" aria-label="Islands">
        {ISLANDS.map(({ id, name }) => <li key={id}>
          <button type="button" ref={(label) => { labels.current[id] = label; }} aria-pressed={id === landed}
            className={[PLACES[id].small && "is-small", id === near && "is-near"].filter(Boolean).join(" ") || undefined}
            onClick={() => setLanded(id)}>{name}</button>
        </li>)}
      </ul>
      <label className="map-time">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.5" /><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6L19 19M19 5l-1.4 1.4M6.4 17.6L5 19" /></svg>
        <input type="range" min="0" max="100" value={time} onChange={(event) => setTime(Number(event.target.value))} aria-label="Time of day" />
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" /></svg>
      </label>
      {landed && <button type="button" className="map-back" onClick={() => setLanded(null)}>Back to the map</button>}
    </>}
  </section>;
}
