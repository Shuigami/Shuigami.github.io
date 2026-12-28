import { StrictMode, useState } from "react";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import Archipelago from "./Archipelago";
import { ISLANDS } from "./projectData";
import { mount } from "./world";

jest.mock("./world", () => ({ mount: jest.fn() }));

let world;
beforeEach(() => {
  world = { focus: jest.fn(), show: jest.fn(), time: jest.fn(), act: jest.fn(), destroy: jest.fn() };
  mount.mockReset().mockImplementation(() => world);
});

/** Stands for App, without the address. */
function Map() {
  const [landed, setLanded] = useState(null);
  const [craft, setCraft] = useState("all");
  return <Archipelago landed={landed} onLand={setLanded} onLeave={() => setLanded(null)} craft={craft} onCraft={setCraft} />;
}
const open = async (ui = <Map />) => {
  let view;
  await act(async () => { view = render(ui); });
  return view;
};
const button = (name) => screen.getByRole("button", { name });
const options = () => mount.mock.calls[0][1];

test("the filters raise the islands of one craft", async () => {
  await open();
  expect(world.show).toHaveBeenLastCalledWith(null);
  fireEvent.click(button("3D"));
  expect(button("3D")).toHaveAttribute("aria-pressed", "true");
  expect(world.show).toHaveBeenLastCalledWith(["sareer", "rasterizer", "formascale", "vitk", "raytracer", "landscapes"]);
  fireEvent.click(button("Everything"));
  expect(world.show).toHaveBeenLastCalledWith(null);
});

test("a label or the 3D scene lands on an island, then goes back to the map", async () => {
  await open();
  fireEvent.click(button("Vulu"));
  expect(world.focus).toHaveBeenLastCalledWith("vulu");
  fireEvent.click(button("Back to the map"));
  expect(world.focus).toHaveBeenLastCalledWith(null);
  act(() => options().onPick("sareer"));
  expect(button("Sareer")).toHaveAttribute("aria-pressed", "true");
  act(() => options().onPick(null));
  expect(screen.queryByRole("button", { name: "Back to the map" })).not.toBeInTheDocument();
});

test("the slider sets the time and the hint follows the boat", async () => {
  await open();
  fireEvent.change(screen.getByRole("slider", { name: "Time of day" }), { target: { value: "80" } });
  expect(world.time).toHaveBeenLastCalledWith(0.8);
  expect(screen.getByText(/^Click the sea/)).toBeInTheDocument();
  act(() => options().onSail());
  expect(screen.getByText("Pick any island, or keep sailing.")).toBeInTheDocument();
  act(() => options().onNear("adp"));
  expect(screen.getByText(/^You reached Groupe ADP/)).toBeInTheDocument();
});

test("labels move without a React render and hide with their island", async () => {
  await open();
  const points = Object.fromEntries(ISLANDS.map(({ id }) => [id, [500, 400]]));
  const lift = Object.fromEntries(ISLANDS.map(({ id }) => [id, { to: 0, y: 0 }]));
  lift.vulu = { to: -6, y: -6 };
  options().onLabels(points, 1440, 900, lift);
  expect(button("Sareer")).toHaveStyle({ transform: "translate(500.0px, 400.0px)", visibility: "visible" });
  expect(within(screen.getByRole("list", { name: "Islands" })).getByText("Vulu")).toHaveStyle({ visibility: "hidden" });
});

test("strict mode mounts one world, and unmounting destroys it", async () => {
  const { unmount } = await open(<StrictMode><Map /></StrictMode>);
  expect(mount).toHaveBeenCalledTimes(1);
  expect(world.destroy).not.toHaveBeenCalled();
  unmount();
  expect(world.destroy).toHaveBeenCalledTimes(1);
});

test("each demo drives its island", async () => {
  await open();
  const play = (island, control, ...call) => {
    fireEvent.click(button(island));
    fireEvent.click(button(control));
    expect(world.act).toHaveBeenLastCalledWith(...call);
    fireEvent.click(button("Back to the map"));
  };
  play("FrameSeek", "a dragon in the snow", "frameseek", "query", 0);
  play("Rasterizer", "Phong", "rasterizer", "mode", "phong");
  play("RaceForesight", "Behind the leader", "raceforesight", "ride", true);
  play("Vulu", "Add one to my library", "vulu", "add", undefined);
  play("Groupe ADP", "2024", "adp", "takeoff", "2024");
  for (const [island, label, value, text] of [["Sareer", "Raise the wind", "3", "3.0 m/s"], ["FormaScale", "Add photos", "12", "12 of 49"]]) {
    fireEvent.click(button(island));
    fireEvent.change(screen.getByRole("slider", { name: label }), { target: { value } });
    expect(screen.getByText(text)).toBeInTheDocument();
    fireEvent.click(button("Back to the map"));
  }
  fireEvent.click(button("RaceForesight")); // The world leaves the ride when the view changes.
  expect(button("From above")).toHaveAttribute("aria-pressed", "true");
});

describe("the guided tour", () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());
  const wait = (seconds) => act(() => { jest.advanceTimersByTime(seconds * 1000); });

  test("visits seven islands, plays their demos and returns to the map", async () => {
    await open();
    fireEvent.click(button(/^Show me around/));
    for (const [index, name] of ["Groupe ADP", "FrameSeek", "RaceForesight", "Vulu", "Rasterizer", "FormaScale", "Sareer"].entries()) {
      expect(screen.getByText(`Stop ${index + 1} of 7`)).toBeInTheDocument();
      expect(screen.getByRole("article", { name })).toBeInTheDocument();
      wait(8.1);
    }
    expect(new Set(world.act.mock.calls.map(([id]) => id)).size).toBe(7);
    expect(screen.queryByRole("article")).not.toBeInTheDocument();
    expect(button(/^Show me around/)).toBeInTheDocument();
  });

  test("stops as soon as the visitor steers", async () => {
    await open();
    fireEvent.click(button(/^Show me around/));
    wait(8.1);
    fireEvent.click(button("a dragon in the snow"));
    expect(screen.queryByText(/^Stop/)).not.toBeInTheDocument();
    wait(20);
    expect(screen.getByRole("article", { name: "FrameSeek" })).toBeInTheDocument();
  });
});

test("the focus goes into the card, then back to the island", async () => {
  await open();
  button("Vulu").focus();
  fireEvent.click(button("Vulu"));
  expect(screen.getByRole("article", { name: "Vulu" })).toHaveFocus();
  fireEvent.click(button("Next island"));
  expect(screen.getByRole("article", { name: "FormaScale" })).toHaveFocus();
  fireEvent.keyDown(button("Next island"), { key: "Escape" });
  expect(button("FormaScale")).toHaveFocus();
});

test("the tour keeps the focus on its button, then hands it to the card", async () => {
  await open();
  fireEvent.click(button(/^Show me around/));
  expect(button("Let me steer")).toHaveFocus();
  fireEvent.click(button("Let me steer"));
  expect(screen.getByRole("article", { name: "Groupe ADP" })).toHaveFocus();
});

test("a label that hides passes the focus to the map", async () => {
  await open();
  button("Sareer").focus();
  const points = Object.fromEntries(ISLANDS.map(({ id }) => [id, [-50, 400]]));
  options().onLabels(points, 1440, 900, Object.fromEntries(ISLANDS.map(({ id }) => [id, { to: 0, y: 0 }])));
  expect(screen.getByRole("application")).toHaveFocus();
});

test("there is no automatic tour for visitors who asked for less motion", async () => {
  window.matchMedia = () => ({ matches: true, addEventListener() {}, removeEventListener() {} });
  try {
    await open();
    expect(screen.queryByRole("button", { name: /^Show me around/ })).not.toBeInTheDocument();
    expect(button("Vulu")).toBeInTheDocument();
  } finally {
    delete window.matchMedia;
  }
});

test("the panel tells what the real Sareer flight is doing", async () => {
  await open();
  fireEvent.click(button("Sareer"));
  const report = (status, held = 0) => act(() => options().onFlight({ status, held }));
  report("loading");
  expect(screen.getByText(/^Loading the real flight/)).toBeInTheDocument();
  report("flying", 12);
  expect(screen.getByText("The real AI is flying. In place for 12 s.")).toBeInTheDocument();
  report("lost");
  expect(screen.getByText(/^Lost\./)).toBeInTheDocument();
  report("failed");
  expect(screen.getByText("The real flight could not load. This is an animation.")).toBeInTheDocument();
});

test("the wind note quotes the measures of Sareer", async () => {
  await open();
  fireEvent.click(button("Sareer"));
  for (const [value, text] of [["1", /^Within what it trained for/], ["1.5", /lost 0 craft out of 24/], ["2", /at 2 m\/s it lost 3 craft out of 24/], ["3", /at 3 m\/s it lost 15 craft out of 24/]]) {
    fireEvent.change(screen.getByRole("slider", { name: "Raise the wind" }), { target: { value } });
    expect(screen.getByText(text)).toBeInTheDocument();
  }
});
