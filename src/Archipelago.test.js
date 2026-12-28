import { StrictMode } from "react";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import Archipelago from "./Archipelago";
import { ISLANDS } from "./islandData";
import { PLACES } from "./world/places";
import { mount } from "./world";

jest.mock("./world", () => ({ mount: jest.fn() }));

let world;
beforeEach(() => {
  world = { focus: jest.fn(), show: jest.fn(), time: jest.fn(), destroy: jest.fn() };
  mount.mockReset().mockImplementation(() => world);
});

const open = async (ui = <Archipelago />) => {
  let view;
  await act(async () => { view = render(ui); });
  return view;
};
const button = (name) => screen.getByRole("button", { name });
const options = () => mount.mock.calls[0][1];

test("every island of the world has a label", () => {
  expect(ISLANDS.map(({ id }) => id).sort()).toEqual(Object.keys(PLACES).sort());
});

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
  const onLand = jest.fn();
  await open(<Archipelago onLand={onLand} />);
  fireEvent.click(button("Vulu"));
  expect(world.focus).toHaveBeenLastCalledWith("vulu");
  expect(onLand).toHaveBeenLastCalledWith("vulu");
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
  const { unmount } = await open(<StrictMode><Archipelago /></StrictMode>);
  expect(mount).toHaveBeenCalledTimes(1);
  expect(world.destroy).not.toHaveBeenCalled();
  unmount();
  expect(world.destroy).toHaveBeenCalledTimes(1);
});

test("without WebGL the poster stays and the map controls go", async () => {
  mount.mockImplementation(() => null);
  await open();
  expect(screen.getByRole("img", { name: /^Fourteen small islands/ })).not.toHaveClass("is-replaced");
  expect(screen.getByRole("heading", { level: 1, name: "Ewan Schwaller" })).toBeInTheDocument();
  expect(screen.queryByRole("slider")).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Vulu" })).not.toBeInTheDocument();
});
