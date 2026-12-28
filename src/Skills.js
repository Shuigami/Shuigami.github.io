import IslandLink from "./IslandLink";
import { CRAFT_INTROS, DEVELOPMENT_TOOLKIT, SKILL_AREAS } from "./profileData";
import { islandById, labelOf } from "./projectData";

function Area({ area, onLand }) {
  return <div className="skill-area">
    <h4>{area.title}</h4>
    <p>{area.description}</p>
    <p className="soft">{area.technologies.join(", ")}</p>
    <ul className="skill-links" aria-label={`Where I used ${area.title}`}>
      {area.relatedProjects.map((id) => <li key={id}><IslandLink id={id} onLand={onLand}>{labelOf(islandById(id))}</IslandLink></li>)}
      {area.examples.map(({ label, href }) => <li key={href}><a href={href} target="_blank" rel="noopener noreferrer">{label}<span className="sr-only"> (opens in a new tab)</span></a></li>)}
    </ul>
  </div>;
}

export default function Skills({ onCraft, onLand }) {
  return <section id="skills" className="page-section skills" aria-labelledby="skills-title">
    <div className="container">
      <h2 id="skills-title">Three crafts, usually in the same project</h2>
      <div className="crafts">
        {CRAFT_INTROS.map(({ id, title, text, technologies }) => <article key={id} className={`craft-${id}`} aria-labelledby={`craft-${id}`}>
          <h3 id={`craft-${id}`}>{title}</h3>
          <p>{text}</p>
          <p className="soft">{technologies.join(", ")}</p>
          <button type="button" onClick={() => onCraft(id)}>See these islands</button>
          <details>
            <summary>What I did with it</summary>
            {SKILL_AREAS.filter(({ craft }) => craft === id).map((area) => <Area key={area.id} area={area} onLand={onLand} />)}
          </details>
        </article>)}
      </div>
      <p className="toolkit"><strong>Also in the toolkit:</strong> {DEVELOPMENT_TOOLKIT.join(", ")}</p>
    </div>
  </section>;
}
