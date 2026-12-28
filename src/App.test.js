import { act, fireEvent, render, screen, within } from "@testing-library/react";
import App from "./App";
import { ISLANDS } from "./islandData";
import { PROJECTS } from "./projectData";
import { SKILL_AREAS } from "./profileData";

jest.mock("./world", () => ({ mount: () => ({ focus() {}, show() {}, time() {}, destroy() {} }) }));
jest.mock("./GitHubProjects", () => () => <div>GitHub project browser</div>);

const open = () => act(async () => { render(<App />); }); // Lets the map load.
const labels = () => within(screen.getByRole("list", { name: "Islands" }));
const island = (id) => labels().getByRole("button", { name: ISLANDS.find((one) => one.id === id).name });
const work = (title) => within(screen.getByRole("region", { name: title }));

test("introduces the author and links every section", async () => {
  await open();
  expect(screen.getByRole("heading", { level: 1, name: "Ewan Schwaller" })).toBeInTheDocument();
  const nav = within(screen.getByRole("navigation", { name: "Main navigation" }));
  for (const [label, id] of [["Work", "work"], ["Skills", "skills"], ["Path", "path"], ["Contact", "contact"]]) {
    expect(nav.getByRole("link", { name: label })).toHaveAttribute("href", `#${id}`);
    // eslint-disable-next-line testing-library/no-node-access -- the anchor target must exist
    expect(document.getElementById(id)).toBeInTheDocument();
  }
  expect(nav.getByRole("link", { name: /^CV/ })).toHaveAttribute("href", "cv.pdf");
  expect(nav.getByRole("switch", { name: "Light theme" })).toBeInTheDocument();
});

test.each(PROJECTS.map((project) => [project.title, project]))("landing on %s shows its full case study", async (title, project) => {
  await open();
  fireEvent.click(island(project.id));
  expect(island(project.id)).toHaveAttribute("aria-pressed", "true");
  const region = work(title);
  for (const text of [project.summary, project.context, project.objective, project.outcome, ...project.approach]) expect(region.getByText(text)).toBeInTheDocument();
  if (project.resultNote) expect(region.getByText(project.resultNote)).toBeInTheDocument();
  expect(region.getByRole("link", { name: /^View the code/ })).toHaveAttribute("href", project.github);
  const page = region.queryByRole("link", { name: /^Open the project page/ });
  expect(page?.getAttribute("href")).toBe(project.demo);
  const captures = project.gallery.filter(({ src }) => src);
  if (captures.length) expect(region.getByRole("img", { name: captures[0].title })).toHaveAttribute("src", captures[0].src);
  else expect(region.getByText("Screenshots coming soon")).toBeInTheDocument();
});

test("the gallery changes image and restarts at the cover for another project", async () => {
  await open();
  fireEvent.click(island("rasterizer"));
  fireEvent.click(work("Rasterizer").getByRole("button", { name: "Show Solar system" }));
  expect(work("Rasterizer").getByRole("img", { name: "Solar system" })).toHaveAttribute("src", "rasterizer/solar-system.jpg");
  fireEvent.click(island("raytracer"));
  expect(work("Raytracer").getByRole("img", { name: "Four reflective spheres" })).toBeInTheDocument();
});

test("the arrows browse the projects and loop", async () => {
  await open();
  const browse = within(screen.getByRole("navigation", { name: "Browse projects" }));
  const next = browse.getByRole("button", { name: /^Next project/ });
  fireEvent.click(next);
  expect(screen.getByRole("region", { name: PROJECTS[1].title })).toBeInTheDocument();
  expect(browse.getByText(`2 / ${PROJECTS.length}`)).toBeInTheDocument();
  expect(browse.getByRole("button", { name: /^Next project/ })).toBe(next); // Same button, so focus stays on it.
  fireEvent.click(browse.getByRole("button", { name: /^Previous project/ }));
  fireEvent.click(browse.getByRole("button", { name: /^Previous project/ }));
  expect(screen.getByRole("region", { name: PROJECTS[PROJECTS.length - 1].title })).toBeInTheDocument();
});

test("skills lead to the projects that used them", async () => {
  await open();
  const skills = within(screen.getByRole("region", { name: "What I work with" }));
  expect(skills.getAllByRole("article")).toHaveLength(SKILL_AREAS.length);
  fireEvent.click(within(skills.getByRole("article", { name: "Cloud & media pipelines" })).getByRole("button", { name: "VideoFlow" }));
  expect(screen.getByRole("region", { name: "VideoFlow" })).toBeInTheDocument();
  expect(skills.getByRole("link", { name: /^DCGAN/ })).toHaveAttribute("href", "https://github.com/Shuigami/DCGAN");
});

test("the path merges work and study without claiming completed degrees", async () => {
  await open();
  expect(screen.getByRole("region", { name: "Two degrees, one subject" })).toHaveTextContent("I'm completing my final-year internship to validate both");
  const stops = within(screen.getByRole("list", { name: "Experience and education" })).getAllByRole("heading", { level: 3 }).map((stop) => stop.textContent);
  expect(stops).toHaveLength(7);
  expect(stops[0]).toMatch(/^Master's/);
  expect(stops[6]).toBe("Information Systems Observer");
});

test("the contact section offers email, copy, profiles and the CV", async () => {
  await open();
  const contact = within(screen.getByRole("region", { name: "Working on something visual?" }));
  expect(contact.getByRole("link", { name: "ewan.schwaller@epita.fr" })).toHaveAttribute("href", "mailto:ewan.schwaller@epita.fr");
  expect(contact.getByRole("button", { name: "Copy email" })).toBeInTheDocument();
  expect(contact.getByRole("link", { name: /LinkedIn/ })).toHaveAttribute("href", "https://www.linkedin.com/in/ewan-schwaller-545b362b5/");
  expect(contact.getByRole("link", { name: /GitHub/ })).toHaveAttribute("href", "https://github.com/Shuigami");
  expect(contact.getByRole("link", { name: /CV \(PDF\)/ })).toHaveAttribute("href", "cv.pdf");
});
