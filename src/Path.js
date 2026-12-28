import { EARLIER_JOBS, JOBS, STUDIES } from "./journeyData";

function Stop({ year, title, length, summary, details }) {
  return <li>
    {year && <strong className="stop-year">{year}</strong>}
    <div>
      <h3>{title}{length && `, ${length}`}</h3>
      <p className="soft">{summary}</p>
      {details.length > 0 && <details><summary>More<span className="sr-only"> about {title}</span></summary><ul>{details.map((detail) => <li key={detail}>{detail}</li>)}</ul></details>}
    </div>
  </li>;
}

export default function Path() {
  const list = (stops) => <ol className="stops">{stops.map((stop) => <Stop key={stop.title} {...stop} />)}</ol>;
  return <section id="path" className="page-section path" aria-labelledby="path-title">
    <div className="container path-grid">
      <div>
        <h2 id="path-title">Three internships at Groupe ADP</h2>
        {list(JOBS)}
        <h3 className="path-before">And two first looks before that</h3>
        {list(EARLIER_JOBS)}
      </div>
      <div>
        <h2>Two degrees, one subject</h2>
        <div className="about">
          <img src="me.jpg" alt="Ewan Schwaller" loading="lazy" width="140" height="140" />
          <p>I'm completing my final-year internship to validate both degrees. My projects connect AI, images and software: medical-image analysis, 3D reconstruction, C++ rendering engines, video processing and race strategy.</p>
        </div>
        {list(STUDIES)}
      </div>
    </div>
  </section>;
}
