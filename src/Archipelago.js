import "./Archipelago.css";
import { useCallback, useEffect, useRef, useState } from "react";
import { DEMOS, DEMO_START, TOUR, TOUR_TICKS } from "./demos";
import IslandPanel from "./IslandPanel";
import { useReducedMotion } from "./motion";
import { CRAFTS, ISLANDS, islandById, islandsOf, labelOf } from "./projectData";

const START_TIME = 22; // Per cent of the way from noon to night.
const STILLS = ["still-0-sintel", "still-1-robot", "still-2-hand", "still-3"].map((name) => `world/${name}.jpg`);
const CANVAS = {
  tabindex: "0",
  role: "application",
  "aria-label": "A sea with fourteen small islands, one for each project. Arrow keys sail the boat, Shift and arrow keys turn the view, Enter lands on the nearest island, Escape goes back to the map.",
};

/** Moves the labels over their islands. Runs on every frame, so it writes to the DOM and not to the React state. */
function placeLabels(labels, landed, points, width, height, lift) {
  const wide = width > 860;
  for (const { id, size } of ISLANDS) {
    const label = labels[id];
    if (!label) continue;
    const [x, y] = points[id];
    const small = size === "small";
    const sunk = lift[id].to < 0 || lift[id].y < -0.5;
    const crowded = id !== landed && (landed ? small || !wide || x > width - 560 : small && !wide);
    const outside = x < 20 || x > width - 12 || y < (wide || landed ? 96 : 400) || y > height - 30;
    const hidden = sunk || crowded || outside;
    // A hidden button cannot keep the focus: the map takes it, where the keys still work.
    if (hidden && label === document.activeElement) label.closest(".archipelago").querySelector("canvas")?.focus({ preventScroll: true });
    label.style.visibility = hidden ? "hidden" : "visible";
    if (hidden) continue;
    const half = label.offsetWidth / 2;
    const left = Math.max(8, Math.min(width - 2 * half - 8, x - half));
    label.style.transform = `translate(${left.toFixed(1)}px, ${(y - label.offsetHeight).toFixed(1)}px)`;
  }
}

const SHOW_STATS = /[?&]fps\b/.test(window.location.search);

/** Speed of the 3D world, to measure a device: add ?fps to the address. */
function Stats({ world }) {
  const [stats, setStats] = useState(null);
  useEffect(() => {
    const timer = setInterval(() => setStats(world.stats()), 500);
    return () => clearInterval(timer);
  }, [world]);
  if (!stats) return null;
  const [ratio, shadows, points] = stats.levels;
  return <p className="map-stats">{stats.fps ? `${Math.round(stats.fps)} fps` : "Measuring"}, {stats.calls} calls, {stats.triangles} triangles, resolution ×{ratio}, shadows {shadows}, points {Math.round(points * 100)}%{stats.flight > 0 && `, flight ${stats.flight.toFixed(1)} ms`}</p>;
}

/** The opening map: a playable 3D archipelago where each island is a project. */
export default function Archipelago({ landed, onLand, onLeave, craft, onCraft, children }) {
  const holder = useRef(null);
  const labels = useRef({});
  const bar = useRef(null);
  const [world, setWorld] = useState(null);
  const [failed, setFailed] = useState(false); // No WebGL, or the 3D code did not load: the poster stays.
  const [time, setTime] = useState(START_TIME);
  const [near, setNear] = useState(null);
  const [sailed, setSailed] = useState(false);
  const [demo, setDemo] = useState(DEMO_START);
  const [flight, setFlight] = useState(null); // The real Sareer flight: { status, held }.
  const [stop, setStop] = useState(-1); // Stop of the guided tour, -1 when the visitor steers.
  const touring = stop >= 0;
  const still = useReducedMotion();
  const steer = useRef(null);
  const left = useRef(null); // The island the visitor comes from.

  const endTour = () => setStop(-1);
  const pick = (id) => {
    endTour();
    if (id) onLand(id);
    else onLeave();
  };
  // For the drawing loop and the tour, which outlive a render.
  const latest = useRef({});
  useEffect(() => { latest.current = { landed, pick, onLand, onLeave }; });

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
        onPick: (id) => latest.current.pick(id),
        onNear: setNear,
        onSail: () => setSailed(true),
        onFlight: setFlight,
        onLabels: (...frame) => placeLabels(labels.current, latest.current.landed, ...frame),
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
      setFlight(null);
    };
  }, []);

  useEffect(() => {
    world?.focus(landed);
    setDemo((values) => ({ ...values, ride: false })); // A new view starts from above.
    if (!landed) endTour();
  }, [world, landed]);
  // Focus follows the visitor: into the card, then back to the island on the map. The tour keeps it on its own button.
  useEffect(() => {
    if (touring) steer.current?.focus({ preventScroll: true });
    else if (landed) {
      const panel = document.getElementById("panel");
      if (!panel.contains(document.activeElement)) panel.focus({ preventScroll: true });
    } else if (left.current && (!document.activeElement || document.activeElement === document.body)) {
      const label = labels.current[left.current];
      if (label) label.style.visibility = "visible"; // Until the next frame decides.
      label?.focus({ preventScroll: true });
    }
    left.current = landed;
  }, [landed, touring]);
  const escape = (event) => {
    // The canvas has its own Escape.
    if (event.key === "Escape" && landed && event.target.tagName !== "CANVAS") pick(null);
  };

  // An island opened by its address stays up, even if the filter would sink it.
  const shown = landed && !islandsOf(craft).some(({ id }) => id === landed) ? "all" : craft;
  useEffect(() => { world?.show(shown === "all" ? null : islandsOf(shown).map(({ id }) => id)); }, [world, shown]);
  useEffect(() => { world?.time(time / 100); }, [world, time]);

  const play = useCallback((id, value) => {
    const { key, action, next } = DEMOS[id];
    setDemo((values) => ({ ...values, [key]: next ? next(values) : value }));
    world?.act(id, action, value);
  }, [world]);

  const startTour = () => {
    onCraft("all");
    onLand(TOUR[0].id);
    setStop(0);
  };
  useEffect(() => {
    if (!touring) return undefined;
    let tick = 0;
    const timer = setInterval(() => {
      tick += 1;
      if (tick > TOUR_TICKS) {
        if (stop + 1 < TOUR.length) {
          latest.current.onLand(TOUR[stop + 1].id);
          setStop(stop + 1);
        } else latest.current.onLeave();
        clearInterval(timer);
        return;
      }
      if (bar.current) bar.current.style.width = `${(tick / TOUR_TICKS) * 100}%`;
      const value = TOUR[stop].play(tick);
      if (value !== undefined) play(TOUR[stop].id, value);
    }, 100);
    return () => clearInterval(timer);
  }, [touring, stop, play]);

  const nextIsland = () => {
    const order = islandsOf(shown);
    pick(order[(order.findIndex(({ id }) => id === landed) + 1) % order.length].id);
  };

  let hint = "Click the sea to sail the boat there. Pick an island to land.";
  if (near) hint = `You reached ${labelOf(islandById(near))}. Click it to land, or press Enter.`;
  else if (sailed) hint = "Pick any island, or keep sailing.";

  return <section id="home" className={`archipelago${landed ? " is-landed" : ""}`} aria-label="Map of projects" onKeyDown={escape}>
    <img className={`map-poster${world ? " is-replaced" : ""}`} src="world/poster.jpg" alt="Fourteen small islands on a calm sea, one for each project" />
    <div className="map-canvas" ref={holder} />
    {children}
    <div className="map-lead" hidden={Boolean(landed)}>
      <h1><span>Ewan</span>{" "}<span>Schwaller</span></h1>
      <p>{CRAFTS.find(({ id }) => id === craft).pitch}</p>
      {!failed && <div className="map-crafts" role="group" aria-label="Show the islands for one skill">
        {CRAFTS.map(({ id, name }) => <button type="button" key={id} aria-pressed={id === craft} onClick={() => onCraft(id)}>{name}</button>)}
      </div>}
    </div>
    {!failed && <>
      {!landed && <p className="map-hint" aria-live="polite">{hint}</p>}
      <ul className="map-labels" aria-label="Islands">
        {ISLANDS.map((island) => <li key={island.id}>
          <button type="button" ref={(label) => { labels.current[island.id] = label; }} aria-pressed={island.id === landed}
            className={[island.size === "small" && "is-small", island.id === near && "is-near"].filter(Boolean).join(" ") || undefined}
            onClick={() => pick(island.id)}>{labelOf(island)}</button>
        </li>)}
      </ul>
      <label className="map-time">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.5" /><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6L19 19M19 5l-1.4 1.4M6.4 17.6L5 19" /></svg>
        <input type="range" min="0" max="100" value={time} onChange={(event) => setTime(Number(event.target.value))} aria-label="Time of day" />
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" /></svg>
      </label>
      {!landed && !still && <button type="button" className="map-tour map-start" onClick={startTour}>
        <svg viewBox="0 0 16 18" fill="currentColor" aria-hidden="true"><path d="M1 1l14 8L1 17z" /></svg>Show me around, one minute
      </button>}
      {touring && <div className="map-tour map-stop">
        <span role="status">Stop {stop + 1} of {TOUR.length}<span className="sr-only">: {islandById(TOUR[stop].id).title}</span></span>
        <span className="map-progress" aria-hidden="true"><span key={stop} ref={bar} /></span>
        <button type="button" ref={steer} onClick={endTour}>Let me steer</button>
      </div>}
    </>}
    {SHOW_STATS && world && <Stats world={world} />}
    {landed && <IslandPanel island={islandById(landed)} values={{ ...demo, flight }} onClose={() => pick(null)} onNext={nextIsland}
      onPlay={world && ((value) => { endTour(); play(landed, value); })} />}
  </section>;
}
