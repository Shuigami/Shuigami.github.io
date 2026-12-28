import CopyEmail from "./CopyEmail";

const EMAIL = "ewanschwaller@gmail.com";
const LINKEDIN = "https://www.linkedin.com/in/ewan-schwaller-545b362b5/";
const GITHUB = "https://github.com/Shuigami";
const NEW_TAB = <span className="sr-only"> (opens in a new tab)</span>;
const CVS = [
  { id: "ai", role: "Artificial intelligence" },
  { id: "3d", role: "3D programming" },
  { id: "software", role: "Software development" },
  { id: "devops", role: "Cloud and DevOps" },
];
const LANGUAGES = [["en", "English"], ["fr", "French"]];

export default function Contact() {
  return <section id="contact" className="page-section contact" aria-labelledby="contact-title">
    <div className="container">
      <h2 id="contact-title">There is room for your island.</h2>
      <div className="contact-email">
        <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
        <CopyEmail email={EMAIL} />
      </div>
      <div id="cv" className="cv">
        <h3>Take the CV that fits your role</h3>
        <ul className="cv-list">
          {CVS.map(({ id, role }) => <li key={id}>
            <strong>{role}</strong>
            {LANGUAGES.map(([code, language]) => <a key={code} href={`cv/ewan-schwaller-${id}-${code}.pdf`} target="_blank" rel="noopener noreferrer" aria-label={`${role} CV in ${language} (PDF, opens in a new tab)`}>{language}</a>)}
          </li>)}
        </ul>
      </div>
      <footer>
        <p className="contact-links">
          <a href={GITHUB} target="_blank" rel="noopener noreferrer">GitHub{NEW_TAB}</a>
          <a href={LINKEDIN} target="_blank" rel="noopener noreferrer">LinkedIn{NEW_TAB}</a>
          <span className="soft">Based in Paris, open to France, Canada and beyond. French, English, Spanish, Korean.</span>
        </p>
        <p className="soft credits">Cinema stills: Tears of Steel and Sintel, © Blender Foundation, CC BY 3.0. Sareer is an unofficial fan project inspired by Dune.<br />© {new Date().getFullYear()} Ewan Schwaller</p>
      </footer>
    </div>
  </section>;
}
