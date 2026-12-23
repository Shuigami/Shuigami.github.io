import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { PROJECTS } from "./projectData";
import { SPHERES, cssColor } from "./sceneData";
import { createView, isNarrow, project, renderScene, silhouette, sphereAt } from "./raytracer";
import { DROP, HOP, dropHeight, hopHeight, reducedMotion } from "./motion";

const NUDGE = { ArrowLeft: [-30, 0], ArrowRight: [30, 0], ArrowUp: [0, -30], ArrowDown: [0, 30] };
const LIGHT_MARGIN = 36;
const SPHERES_BELOW = 200; // Once less than this of the scene shows, its spheres are off screen.
const DROP_GAP = 90; // Milliseconds between two spheres when they fall into place.
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const defaultLight = (width) => (isNarrow(width) ? { x: 0.8, y: 410 } : { x: 0.72, y: 190 });
const currentTheme = () => document.documentElement.dataset.theme || "dark";

export default function Scene({ selectedId, onSelect, children }) {
  const hero = useRef(null);
  const canvas = useRef(null);
  const dragging = useRef(false);
  const [size, setSize] = useState({ width: 1440, height: 860 });
  const [moved, setMoved] = useState(null); // Light position chosen by the visitor: x as a share of the width.
  const [coarseOnly, setCoarseOnly] = useState(false);
  const [hovered, setHovered] = useState(-1); // Sphere under the pointer or focused label.
  const [lifts, setLifts] = useState(() => (reducedMotion() ? null : PROJECTS.map(() => DROP.height))); // Heights above the floor while spheres move.
  const moves = useRef([]); // Per sphere: { start, height(time), duration }.
  const lastSelected = useRef(selectedId);
  const [theme, setTheme] = useState(currentTheme);

  useEffect(() => {
    const measure = () => {
      const { clientWidth: width, clientHeight: height } = hero.current;
      if (width && height) setSize((old) => (old.width === width && old.height === height ? old : { width, height }));
    };
    measure();
    if (typeof ResizeObserver === "undefined") return undefined;
    const observer = new ResizeObserver(measure);
    observer.observe(hero.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const update = () => setTheme(currentTheme());
    update();
    const observer = new MutationObserver(update);
    observer.observe(document.documentElement, { attributeFilter: ["data-theme"] });
    return () => observer.disconnect();
  }, []);

  // Spheres fall into place on load; a newly selected one hops.
  const frame = useRef(0);
  const play = useCallback(() => {
    cancelAnimationFrame(frame.current);
    const step = () => {
      const now = performance.now();
      const moving = moves.current.some((move) => move && now < move.start + move.duration);
      setLifts(moving ? PROJECTS.map((_, i) => (moves.current[i] ? moves.current[i].height(now - moves.current[i].start) : 0)) : null);
      if (moving) frame.current = requestAnimationFrame(step);
      else moves.current = [];
    };
    frame.current = requestAnimationFrame(step);
  }, []);
  useEffect(() => {
    if (reducedMotion()) return undefined;
    const start = performance.now() + 150;
    moves.current = PROJECTS.map((_, i) => ({ start: start + i * DROP_GAP, height: dropHeight, duration: DROP.duration }));
    play();
    return () => cancelAnimationFrame(frame.current);
  }, [play]);
  useEffect(() => {
    if (lastSelected.current === selectedId) return;
    lastSelected.current = selectedId;
    const index = PROJECTS.findIndex(({ id }) => id === selectedId);
    const busy = moves.current[index];
    const visible = hero.current.getBoundingClientRect().bottom > SPHERES_BELOW;
    if (busy || !visible || reducedMotion()) return;
    moves.current[index] = { start: performance.now(), height: hopHeight, duration: HOP.duration };
    play();
  }, [selectedId, play]);

  const view = useMemo(() => createView(size.width, size.height), [size]);
  const spheres = useMemo(() => PROJECTS.map(({ id }, index) => {
    const { color, mirror, wide, narrow } = SPHERES[id];
    const [x, z, r] = isNarrow(size.width) ? narrow : wide;
    return { x, y: r + (lifts ? lifts[index] : 0), z, r, color, mirror };
  }), [size.width, lifts]);

  const position = moved || defaultLight(size.width);
  const lightX = clamp(position.x * size.width, LIGHT_MARGIN, size.width - LIGHT_MARGIN);
  const lightY = clamp(position.y, 90, view.horizon - 10);

  useEffect(() => {
    let cancel = () => {};
    const request = requestAnimationFrame(() => {
      cancel = renderScene(canvas.current, { view, spheres, light: { x: lightX, y: lightY }, theme, coarseOnly: coarseOnly || Boolean(lifts) });
    });
    return () => { cancelAnimationFrame(request); cancel(); };
  }, [view, spheres, lightX, lightY, theme, coarseOnly, lifts]);

  const moveLight = (x, y) => setMoved({
    x: clamp(x, LIGHT_MARGIN, size.width - LIGHT_MARGIN) / size.width,
    y: clamp(y, 90, view.horizon - 10),
  });
  const pointIn = (event) => {
    const box = hero.current.getBoundingClientRect();
    return [event.clientX - box.left, event.clientY - box.top];
  };
  const grab = (event) => {
    dragging.current = true;
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };
  const drag = (event) => {
    if (!dragging.current) return;
    setCoarseOnly(true);
    moveLight(...pointIn(event));
  };
  const release = () => { dragging.current = false; setCoarseOnly(false); };
  const nudge = (event) => {
    const step = NUDGE[event.key];
    if (!step) return;
    event.preventDefault();
    moveLight(lightX + step[0], lightY + step[1]);
  };

  const open = (id) => {
    onSelect(id);
    document.getElementById("work")?.scrollIntoView?.({ behavior: reducedMotion() ? "auto" : "smooth" });
  };
  const pickSphere = (event) => {
    const index = sphereAt(view, spheres, ...pointIn(event));
    if (index >= 0) open(PROJECTS[index].id);
  };

  return <section id="home" className="scene" ref={hero} aria-labelledby="hero-title">
    <canvas ref={canvas} className="scene-canvas" aria-hidden="true" onClick={pickSphere}
      style={{ cursor: hovered >= 0 ? "pointer" : undefined }}
      onPointerMove={(event) => setHovered(sphereAt(view, spheres, ...pointIn(event)))} onPointerLeave={() => setHovered(-1)} />
    {hovered >= 0 && <svg className="scene-glow" viewBox={`0 0 ${size.width} ${size.height}`} aria-hidden="true">
      <mask id="glow-mask">
        <path d={silhouette(view, spheres[hovered])} fill="#fff" />
        {spheres.filter(({ z }) => z < spheres[hovered].z).map((nearer) => <path key={nearer.x} d={silhouette(view, nearer)} fill="#000" />)}
      </mask>
      <rect width="100%" height="100%" mask="url(#glow-mask)" />
    </svg>}
    <div className="scene-fade" aria-hidden="true" />
    {children}
    <button type="button" className="scene-light" style={{ left: lightX, top: lightY }}
      aria-label="Light. Drag it or use the arrow keys to relight the scene"
      onPointerDown={grab} onPointerMove={drag} onPointerUp={release} onPointerCancel={release} onKeyDown={nudge}>
      {!moved && <span className="scene-hint" aria-hidden="true">Drag the light</span>}
    </button>
    <ul className="scene-labels" aria-label="Projects in the scene">
      {PROJECTS.map(({ id, title }, index) => {
        const { x, z, r } = spheres[index];
        const foot = project(view, x, 0, z - r * 0.8);
        return <li key={id} style={{ left: foot.x, top: foot.y + 10, animationDelay: `${500 + index * DROP_GAP}ms` }}>
          <button type="button" className={index === hovered ? "is-hovered" : undefined} aria-pressed={id === selectedId} aria-label={title} onClick={() => open(id)}
            onPointerEnter={() => setHovered(index)} onPointerLeave={() => setHovered(-1)} onFocus={() => setHovered(index)} onBlur={() => setHovered(-1)}>
            <span className="ball" style={{ background: cssColor(id) }} aria-hidden="true" />{SPHERES[id].label}
          </button>
        </li>;
      })}
    </ul>
  </section>;
}
