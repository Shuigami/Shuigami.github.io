import { useState } from "react";
import { PROJECTS } from "./projectData";
import { cssColor } from "./sceneData";

const NEW_TAB = <span className="sr-only"> (opens in a new tab)</span>;

function Gallery({ project }) {
  const images = project.gallery.filter((item) => item.src);
  const [index, setIndex] = useState(0);
  if (!images.length) {
    return <div className="work-pending" style={{ "--ball": cssColor(project.id) }}>
      <span className="work-pending-ball" aria-hidden="true" />
      <p>Screenshots coming soon</p>
    </div>;
  }
  const image = images[index];
  return <div className="gallery">
    <figure>
      <img key={image.src} className={project.coverFit === "contain" ? "is-contained" : undefined} src={image.src} alt={image.title} width="1280" height="800" />
      <figcaption><strong>{image.title}.</strong> {image.caption}</figcaption>
    </figure>
    {images.length > 1 && <ul className="gallery-thumbs" aria-label={`${project.title} images`}>
      {images.map((item, i) => <li key={item.src}>
        <button type="button" aria-label={`Show ${item.title}`} aria-pressed={i === index} onClick={() => setIndex(i)}>
          <img src={item.src} alt="" loading="lazy" width="96" height="60" />
        </button>
      </li>)}
    </ul>}
  </div>;
}

const ARROWS = { Previous: "M15 5l-7 7 7 7", Next: "M9 5l7 7-7 7" };

/** Details of the selected sphere, with arrows to the spheres on its left and right. */
export default function Work({ project, onSelect }) {
  const index = PROJECTS.indexOf(project);
  // New details slide in from the side of the sphere they belong to.
  const [shown, setShown] = useState({ index, className: "" });
  if (shown.index !== index) {
    const ahead = (index - shown.index + PROJECTS.length) % PROJECTS.length;
    setShown({ index, className: ahead <= PROJECTS.length / 2 ? "from-right" : "from-left" });
  }
  const arrow = (name, step) => {
    const target = PROJECTS[(index + step + PROJECTS.length) % PROJECTS.length];
    return <button type="button" aria-label={`${name} project: ${target.title}`} onClick={() => onSelect(target.id)}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d={ARROWS[name]} /></svg>
    </button>;
  };
  return <section id="work" className="work" aria-labelledby="work-title">
    <div className={`container work-grid ${shown.className}`}>
      <nav className="work-nav" aria-label="Browse projects">
        {arrow("Previous", -1)}
        <span>{index + 1} / {PROJECTS.length}</span>
        {arrow("Next", 1)}
      </nav>
      <Gallery key={project.id} project={project} />
      <div className="work-text" key={`text-${project.id}`}>
        <h2 id="work-title">{project.title}</h2>
        <p className="work-summary">{project.summary}</p>
        <p className="soft">{project.context}</p>
        <p className="soft">{project.technologies.join(", ")}</p>
        {project.id === "raytracer" && <p>The scene at the top of this page is a small JavaScript raytracer built in the same spirit.</p>}
        <div className="button-row">
          <a className="button" href={project.github} target="_blank" rel="noopener noreferrer">View the code{NEW_TAB}</a>
          {project.demo && <a className="button is-outline" href={project.demo} target="_blank" rel="noopener noreferrer">Open the project page{NEW_TAB}</a>}
        </div>
      </div>
      <div className="case" key={`case-${project.id}`} role="group" aria-label={`${project.title} case study`}>
        <div><h3>Goal</h3><p>{project.objective}</p></div>
        <div><h3>Approach</h3><ul>{project.approach.map((step) => <li key={step}>{step}</li>)}</ul></div>
        <div><h3>Outcome</h3><p>{project.outcome}</p>{project.resultNote && <p className="soft">{project.resultNote}</p>}</div>
      </div>
    </div>
    <p className="sr-only" role="status">Showing {project.title}</p>
  </section>;
}
