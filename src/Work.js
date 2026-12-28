import { useState } from "react";

const NEW_TAB = <span className="sr-only"> (opens in a new tab)</span>;

function Gallery({ project }) {
  const images = project.gallery.filter((item) => item.src);
  const [index, setIndex] = useState(0);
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

/** The case study of a project, unfolded from its row in the list. */
export default function Work({ project, id }) {
  return <div className="work" id={id} role="region" aria-label={`${project.title} case study`}>
    <Gallery project={project} />
    <div className="work-text">
      <p className="work-summary">{project.summary}</p>
      <p className="soft">{project.context}</p>
      <p className="soft">{project.technologies.join(", ")}</p>
      <div className="button-row">
        <a className="button" href={project.github} target="_blank" rel="noopener noreferrer">View the code{NEW_TAB}</a>
        {project.demo && <a className="button is-outline" href={project.demo} target="_blank" rel="noopener noreferrer">Open the project page{NEW_TAB}</a>}
      </div>
    </div>
    <div className="case">
      <div><h3>Goal</h3><p>{project.objective}</p></div>
      <div><h3>Approach</h3><ul>{project.approach.map((step) => <li key={step}>{step}</li>)}</ul></div>
      <div><h3>Outcome</h3><p>{project.outcome}</p>{project.resultNote && <p className="soft">{project.resultNote}</p>}</div>
    </div>
  </div>;
}
