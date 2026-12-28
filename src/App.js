import "./App.css";
import { useCallback, useState } from "react";
import Archipelago from "./Archipelago";
import Contact from "./Contact";
import GitHubProjects from "./GitHubProjects";
import Path from "./Path";
import ProjectList from "./ProjectList";
import Skills from "./Skills";
import { useReveal } from "./motion";
import { useIsland } from "./useIsland";

/** Shows the map at once: the camera flight is the transition. */
const showMap = () => document.getElementById("home")?.scrollIntoView?.({ behavior: "instant" });

export default function App() {
  const { landed, land, leave } = useIsland();
  const [craft, setCraft] = useState("all");

  useReveal();

  // Scrolls first, so that the history keeps the map in view for the Back button.
  const landFromPage = useCallback((id) => {
    showMap();
    land(id);
  }, [land]);
  const raise = useCallback((id) => {
    showMap();
    setCraft(id);
    leave();
  }, [leave]);

  return <div className="App">
    <a className="skip-link" href="#list">Skip to the project list</a>
    <main>
      <Archipelago landed={landed} onLand={land} onLeave={leave} craft={craft} onCraft={setCraft}>
        <header className="top-bar">
          <a className="top-home" href="#home">shuii.net</a>
          <nav aria-label="Main navigation">
            <a href="#list">All projects</a>
            <a href="#skills">Skills</a>
            <a href="#path">Path</a>
            <a href="#contact">Contact</a>
            <a className="top-cv" href="#cv">Get my CV</a>
          </nav>
        </header>
      </Archipelago>
      <ProjectList onLand={landFromPage} />
      <div className="page-section more"><div className="container"><GitHubProjects /></div></div>
      <Skills onCraft={raise} onLand={landFromPage} />
      <Path />
      <Contact />
    </main>
  </div>;
}
