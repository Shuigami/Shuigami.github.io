import { useId } from "react";
import { DEMOS } from "./demos";
import { codeOf } from "./projectData";

const external = (href) => (href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {});

function Demo({ demo, values, onPlay }) {
  const note = useId();
  const current = values[demo.key];
  return <div className="demo" role="group" aria-label={demo.label} aria-describedby={note}>
    <p className="demo-title"><span>{demo.label}</span><span>{demo.value?.(values)}</span></p>
    {demo.range && <input type="range" {...demo.range} value={current} onChange={(event) => onPlay(Number(event.target.value))} aria-label={demo.label} aria-valuetext={demo.value(values)} />}
    {demo.choices && <div className="demo-choices">
      {demo.choices.map(([value, name]) => <button type="button" key={name} aria-pressed={value === current} onClick={() => onPlay(value)}>{name}</button>)}
    </div>}
    {demo.button && <div className="demo-choices"><button type="button" onClick={() => onPlay()}>{demo.button}</button></div>}
    {demo.status?.(values) && <p className="demo-status">{demo.status(values)}</p>}
    <p id={note} className="demo-note" aria-live="polite">{demo.note(values)}</p>
  </div>;
}

/** The card of the island the visitor landed on. The demo needs the 3D world, so it goes without it. */
export default function IslandPanel({ island, values, onPlay, onClose, onNext }) {
  const demo = onPlay && DEMOS[island.id];
  const code = codeOf(island);
  const href = island.demo || island.github;
  return <article className="panel" id="panel" tabIndex="-1" key={island.id} aria-labelledby="panel-title">
    <div className="panel-head">
      <h2 id="panel-title">{island.title}</h2>
      <button type="button" className="panel-close" onClick={onClose} aria-label="Back to the map">
        <svg viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M3 3l12 12M15 3L3 15" /></svg>
      </button>
    </div>
    <p className="panel-pitch">{island.pitch}</p>
    {island.result && <p className="panel-result">{island.result}</p>}
    <p className="panel-proof">{island.proof}</p>
    {demo && <Demo demo={demo} values={values} onPlay={onPlay} />}
    <p className="panel-stack">{island.technologies.slice(0, 6).join(", ")}</p>
    <div className="panel-links">
      <a href={href} {...external(href)}>{island.cta}{href.startsWith("http") && <span className="sr-only"> (opens in a new tab)</span>}</a>
      {code && <a className="is-outline" href={code} {...external(code)}>Read the code<span className="sr-only"> (opens in a new tab)</span></a>}
      <button type="button" onClick={onNext}>Next island</button>
    </div>
  </article>;
}
