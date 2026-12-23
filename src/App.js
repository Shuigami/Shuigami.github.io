import "./App.css";
import { useCallback, useState } from "react";
import { PROJECTS } from "./projectData";
import Scene from "./Scene";
import Work from "./Work";
import Skills from "./Skills";
import Path from "./Path";
import GitHubProjects from "./GitHubProjects";
import CopyEmail from "./CopyEmail";
import ThemeToggle from "./ThemeToggle";
import { reducedMotion, useReveal } from "./motion";

const EMAIL = "ewan.schwaller@epita.fr";
const LINKEDIN = "https://www.linkedin.com/in/ewan-schwaller-545b362b5/";
const GITHUB = "https://github.com/Shuigami";
const CV = "cv.pdf";
const NEW_TAB = <span className="sr-only"> (opens in a new tab)</span>;

export default function App() {
  const [selectedId, setSelectedId] = useState(PROJECTS[0].id);
  const selected = PROJECTS.find((project) => project.id === selectedId);

  useReveal();

  const showProject = useCallback((id) => {
    setSelectedId(id);
    document.getElementById("work")?.scrollIntoView?.({ behavior: reducedMotion() ? "auto" : "smooth" });
  }, []);

  return <div className="App">
    <a className="skip-link" href="#main">Skip to content</a>
    <main id="main">
      <Scene selectedId={selectedId} onSelect={setSelectedId}>
        <header className="container top-bar">
          <span className="place">Paris, France</span>
          <nav aria-label="Main navigation">
            <a href="#work">Work</a>
            <a href="#skills">Skills</a>
            <a href="#path">Path</a>
            <a href="#contact">Contact</a>
            <a href={CV} target="_blank" rel="noopener noreferrer">CV<span className="sr-only"> (PDF, opens in a new tab)</span></a>
            <ThemeToggle />
          </nav>
        </header>
        <div className="container intro">
          <h1 id="hero-title"><span>Ewan</span>{" "}<span>Schwaller</span></h1>
          <p>Final-year engineering intern in AI and computer vision. From images and models to working applications.</p>
          <p className="intro-pick">Each sphere is a project. Pick one to open it.</p>
        </div>
      </Scene>
      <Work project={selected} onSelect={setSelectedId} />
      <Skills onSelect={showProject} />
      <Path />
      <div className="more"><div className="container"><GitHubProjects /></div></div>
      <Contact />
    </main>
  </div>;
}

function Contact() {
  return <section id="contact" className="contact" aria-labelledby="contact-title">
    <div className="container">
      <h2 id="contact-title">Working on something visual?</h2>
      <div className="contact-email">
        <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
        <CopyEmail email={EMAIL} />
      </div>
      <footer>
        <a href={LINKEDIN} target="_blank" rel="noopener noreferrer">LinkedIn{NEW_TAB}</a>
        <a href={GITHUB} target="_blank" rel="noopener noreferrer">GitHub{NEW_TAB}</a>
        <a href={CV} target="_blank" rel="noopener noreferrer">CV (PDF){NEW_TAB}</a>
        <span>&copy; {new Date().getFullYear()} Ewan Schwaller</span>
      </footer>
    </div>
  </section>;
}
