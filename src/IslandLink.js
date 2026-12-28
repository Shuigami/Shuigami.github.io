import { islandHref } from "./useIsland";

/** A real link to an island, so it can be copied or opened in a new tab. A plain click flies there. */
export default function IslandLink({ id, onLand, children, ...props }) {
  const go = (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    onLand(id);
  };
  return <a href={islandHref(id)} onClick={go} {...props}>{children}</a>;
}
