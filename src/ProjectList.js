import { useState } from "react";
import IslandLink from "./IslandLink";
import { PROJECTS, codeOf, labelOf } from "./projectData";
import Work from "./Work";

function Row({ project, onLand }) {
  const [open, setOpen] = useState(false);
  const { id, size, title, pitch, proof, result, role, technologies, objective } = project;
  const code = codeOf(project);
  const link = project.demo || project.github;
  return <li className={`list-row is-${size}`}>
    <div className="list-line">
      <h3><IslandLink id={id} onLand={onLand} aria-label={`Land on ${labelOf(project)}`}>{labelOf(project)}</IslandLink></h3>
      <div><p>{pitch}</p><p className="soft list-proof">{/^[a-z]/.test(proof) && <strong>{result} </strong>}{proof}</p></div>
      <p className="soft">{technologies.slice(0, 5).join(", ")}</p>
      <div className="list-end">
        <strong className="list-result">{result || role}</strong>
        {objective
          ? <button type="button" aria-expanded={open} aria-controls={`case-${id}`} aria-label={`${title} case study`} onClick={() => setOpen(!open)}>Case study</button>
          : <a href={link} target="_blank" rel="noopener noreferrer">{project.cta}<span className="sr-only"> of {title} (opens in a new tab)</span></a>}
        {code && <a href={code} target="_blank" rel="noopener noreferrer">Read the code<span className="sr-only"> of {title} (opens in a new tab)</span></a>}
      </div>
    </div>
    {open && <Work project={project} id={`case-${id}`} />}
  </li>;
}

/** The map as a list, for visitors in a hurry or without WebGL. */
export default function ProjectList({ onLand }) {
  return <section id="list" className="page-section list" aria-labelledby="list-title">
    <div className="container">
      <h2 id="list-title">In a hurry? The same map, as a list</h2>
      <ul className="list-rows">{PROJECTS.map((project) => <Row key={project.id} project={project} onLand={onLand} />)}</ul>
    </div>
  </section>;
}
