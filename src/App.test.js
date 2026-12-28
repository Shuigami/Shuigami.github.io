import { existsSync } from "fs";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import App from "./App";
import { DEVELOPMENT_TOOLKIT, SKILL_AREAS } from "./profileData";
import { EARLIER_JOBS, JOBS, STUDIES } from "./journeyData";
import { ISLANDS, PROJECTS, labelOf } from "./projectData";
import { PLACES } from "./world/places";
import { mount } from "./world";

jest.mock("./world", () => ({ mount: jest.fn() }));
jest.mock("./GitHubProjects", () => () => <div>GitHub project browser</div>);

let world;
beforeEach(() => {
  world = { focus: jest.fn(), show: jest.fn(), time: jest.fn(), act: jest.fn(), destroy: jest.fn() };
  mount.mockReset().mockImplementation(() => world);
  window.history.replaceState(null, "", "/");
});

const open = () => act(async () => { render(<App />); }); // Lets the map load.
const map = () => within(screen.getByRole("region", { name: "Map of projects" }));
const list = () => within(screen.getByRole("region", { name: /as a list$/ }));
const panel = (name) => screen.findByRole("article", { name });
const noPanel = () => waitFor(() => expect(map().queryByRole("article")).not.toBeInTheDocument());

test("the interface and the 3D world agree on the islands and their size", () => {
  expect(ISLANDS.map(({ id }) => id).sort()).toEqual(Object.keys(PLACES).sort());
  for (const { id, size } of ISLANDS) expect([id, size]).toEqual([id, PLACES[id].small ? "small" : "large"]);
});

test("introduces the author and links every section", async () => {
  await open();
  expect(screen.getByRole("heading", { level: 1, name: "Ewan Schwaller" })).toBeInTheDocument();
  const nav = within(screen.getByRole("navigation", { name: "Main navigation" }));
  for (const [label, id] of [["All projects", "list"], ["Skills", "skills"], ["Path", "path"], ["Contact", "contact"], ["Get my CV", "cv"]]) {
    expect(nav.getByRole("link", { name: label })).toHaveAttribute("href", `#${id}`);
    // eslint-disable-next-line testing-library/no-node-access -- the anchor target must exist
    expect(document.getElementById(id)).toBeInTheDocument();
  }
});

test.each(ISLANDS.map((island) => [island.title, island]))("landing on %s shows its card and its address", async (title, island) => {
  await open();
  fireEvent.click(map().getByRole("button", { name: labelOf(island) }));
  const card = within(await panel(title));
  expect(window.location.hash).toBe(`#/${island.id}`);
  for (const text of [island.pitch, island.proof, island.result].filter(Boolean)) expect(card.getByText(text)).toBeInTheDocument();
  const links = card.getAllByRole("link").map((link) => link.getAttribute("href"));
  expect(links).toEqual(island.id === "sareer" ? [island.demo, island.github] : [island.demo || island.github]);
});

test("Back leads to the map, from any island and from a direct link", async () => {
  window.history.replaceState(null, "", "/#/sareer");
  await open();
  await panel("Sareer");
  fireEvent.click(screen.getByRole("button", { name: "Next island" }));
  await panel("FrameSeek");
  act(() => window.history.back());
  await noPanel();
  expect(window.location.hash).toBe("");
  expect(world.focus).toHaveBeenLastCalledWith(null);
  act(() => window.history.forward());
  await panel("FrameSeek");
  fireEvent.click(screen.getByRole("button", { name: "Back to the map" }));
  await noPanel();
  expect(window.location.hash).toBe("");
});

test("an unknown address shows the map", async () => {
  window.history.replaceState(null, "", "/#/atlantis");
  await open();
  await noPanel();
});

test.each(PROJECTS.map((project) => [project.title, project]))("the list tells about %s and unfolds its case study", async (title, project) => {
  await open();
  expect(list().getByRole("link", { name: `Land on ${labelOf(project)}` })).toHaveAttribute("href", `#/${project.id}`);
  expect(list().getByText(project.pitch)).toBeInTheDocument();
  const toggle = list().queryByRole("button", { name: `${title} case study` });
  if (!project.objective) {
    expect(toggle).not.toBeInTheDocument();
    expect(list().getByRole("link", { name: `${project.cta} of ${title} (opens in a new tab)` })).toHaveAttribute("href", project.demo || project.github);
    return;
  }
  fireEvent.click(toggle);
  const study = within(list().getByRole("region", { name: `${title} case study` }));
  for (const text of [project.summary, project.context, project.objective, project.outcome, project.resultNote, ...project.approach].filter(Boolean)) expect(study.getByText(text)).toBeInTheDocument();
  expect(study.getByRole("link", { name: /^View the code/ })).toHaveAttribute("href", project.github);
  const captures = project.gallery.filter(({ src }) => src);
  for (const { src, title: name } of captures.slice(1)) {
    fireEvent.click(study.getByRole("button", { name: `Show ${name}` }));
    expect(study.getByRole("img", { name })).toHaveAttribute("src", src);
  }
  fireEvent.click(toggle);
  expect(list().queryByRole("region")).not.toBeInTheDocument();
});

test("the list lands on an island, even one that the filter had sunk", async () => {
  await open();
  fireEvent.click(map().getByRole("button", { name: "AI" }));
  expect(world.show.mock.lastCall[0]).not.toContain("vulu");
  fireEvent.click(list().getByRole("link", { name: "Land on Vulu" }));
  await panel("Vulu");
  expect(world.show).toHaveBeenLastCalledWith(null);
});

test("skills raise their islands and keep every area", async () => {
  await open();
  const skills = within(screen.getByRole("region", { name: /^Three crafts/ }));
  for (const { title, description } of SKILL_AREAS) {
    expect(skills.getByText(title)).toBeInTheDocument();
    expect(skills.getByText(description)).toBeInTheDocument();
  }
  expect(skills.getByText(new RegExp(DEVELOPMENT_TOOLKIT.join(", ")))).toBeInTheDocument();
  fireEvent.click(within(skills.getByRole("article", { name: "3D and rendering" })).getByRole("button", { name: "See these islands" }));
  expect(map().getByRole("button", { name: "3D" })).toHaveAttribute("aria-pressed", "true");
  expect(skills.getByText(/^DCGAN/)).toHaveAttribute("href", "https://github.com/Shuigami/DCGAN");
});

test("the path keeps every stop, without claiming completed degrees", async () => {
  await open();
  const path = screen.getByRole("region", { name: "Three internships at Groupe ADP" });
  expect(path).toHaveTextContent("I'm completing my final-year internship to validate both degrees");
  for (const { summary, details } of [...JOBS, ...EARLIER_JOBS, ...STUDIES]) for (const text of [summary, ...details]) expect(within(path).getByText(text)).toBeInTheDocument();
});

test("the contact section offers email, profiles, CVs and credits", async () => {
  await open();
  const contact = within(screen.getByRole("region", { name: "There is room for your island." }));
  expect(contact.getByRole("link", { name: "ewanschwaller@gmail.com" })).toHaveAttribute("href", "mailto:ewanschwaller@gmail.com");
  expect(contact.getByRole("button", { name: "Copy email" })).toBeInTheDocument();
  const cvs = contact.getAllByRole("link", { name: /CV in (English|French)/ }).map((link) => link.getAttribute("href"));
  expect(cvs).toHaveLength(8);
  expect(cvs.filter((href) => !existsSync(`public/${href}`))).toEqual([]);
  expect(contact.getByText(/CC BY 3\.0.*unofficial fan project/)).toBeInTheDocument();
});

test("without WebGL everything is still readable", async () => {
  mount.mockImplementation(() => null);
  await open();
  expect(screen.getByRole("img", { name: /^Fourteen small islands/ })).not.toHaveClass("is-replaced");
  expect(map().queryByRole("button")).not.toBeInTheDocument();
  fireEvent.click(list().getByRole("link", { name: "Land on Sareer" }));
  const card = within(await panel("Sareer"));
  expect(card.getByText("200/200")).toBeInTheDocument();
  expect(card.queryByRole("slider")).not.toBeInTheDocument(); // Nothing to act on.
});
