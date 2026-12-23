import { PATH_STOPS } from "./journeyData";

export default function Path() {
  return <section id="path" className="path" aria-labelledby="path-title">
    <div className="container path-grid">
      <div className="about">
        <img src="me.jpg" alt="Ewan Schwaller" loading="lazy" width="260" height="260" />
        <h2 id="path-title">Two degrees, one subject</h2>
        <p>I'm completing my final-year internship to validate both my EPITA engineering degree, in the IMAGE major, and my UQAC master's in computer science, focused on artificial intelligence.</p>
        <p>My projects connect AI, images and software: medical-image analysis, 3D reconstruction, C++ rendering engines, video processing and race strategy.</p>
        <p>I have also helped introduce programming to schoolgirls through Prologin's Girls Can Code! workshops.</p>
      </div>
      <ol className="stops" aria-label="Experience and education">
        {PATH_STOPS.map((stop) => <li key={stop.id} className={stop.kind === "Work" ? "is-work" : "is-study"}>
          <h3>{stop.title}</h3>
          <p className="soft">{stop.organization}<br />{stop.period}</p>
          <p>{stop.summary}</p>
          {stop.details.length > 0 && <details><summary>More about this {stop.kind === "Work" ? "role" : "degree"}</summary><ul>{stop.details.map((detail) => <li key={detail}>{detail}</li>)}</ul></details>}
        </li>)}
      </ol>
    </div>
  </section>;
}
