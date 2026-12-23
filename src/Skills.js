import { DEVELOPMENT_TOOLKIT, SKILL_AREAS } from "./profileData";
import { SPHERES, cssColor } from "./sceneData";

export default function Skills({ onSelect }) {
  return <section id="skills" className="skills" aria-labelledby="skills-title">
    <div className="container">
      <h2 id="skills-title">What I work with</h2>
      <div className="skill-grid">
        {SKILL_AREAS.map((area) => <article key={area.id} aria-labelledby={`skill-${area.id}`}>
          <h3 id={`skill-${area.id}`}>{area.title}</h3>
          <p>{area.description}</p>
          <p className="soft">{area.technologies.join(", ")}</p>
          <ul className="skill-links" aria-label={`Where I used ${area.title}`}>
            {area.relatedProjects.map((id) => <li key={id}>
              {SPHERES[id]
                ? <button type="button" onClick={() => onSelect(id)}><span className="ball" style={{ background: cssColor(id) }} aria-hidden="true" />{SPHERES[id].label}</button>
                : <a href="#path">Groupe ADP</a>}
            </li>)}
            {area.examples.filter(({ label, href }) => href.startsWith("http") && !Object.values(SPHERES).some((sphere) => label.startsWith(sphere.label)))
              .map(({ label, href }) => <li key={href}><a href={href} target="_blank" rel="noopener noreferrer">{label}<span className="sr-only"> (opens in a new tab)</span></a></li>)}
          </ul>
        </article>)}
      </div>
      <p className="toolkit"><strong>Also in the toolkit:</strong> {DEVELOPMENT_TOOLKIT.join(", ")}</p>
    </div>
  </section>;
}
