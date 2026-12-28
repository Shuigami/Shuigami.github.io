import { useCallback, useEffect, useState } from "react";
import { islandById } from "./projectData";

const PREFIX = "#/";
const fromHash = () => {
  const { hash } = window.location;
  return hash.startsWith(PREFIX) ? islandById(hash.slice(PREFIX.length))?.id || null : null;
};
export const islandHref = (id) => PREFIX + id;

const { history } = window;
const onIsland = () => Boolean(history.state?.island);
const mapUrl = () => window.location.pathname + window.location.search;

/** Puts the map right below the island in the history, so that Back always leads to the map. */
function enter(id) {
  history.replaceState(null, "", mapUrl());
  history.pushState({ island: true }, "", islandHref(id));
}

/** The island the visitor is on, or null for the map. It lives in the address: shuii.net/#/sareer. */
export function useIsland() {
  const [landed, setLanded] = useState(fromHash);

  useEffect(() => {
    const sync = () => {
      const id = fromHash();
      if (id && !onIsland()) enter(id); // Arrived by a link.
      setLanded(id);
    };
    sync();
    window.addEventListener("popstate", sync);
    window.addEventListener("hashchange", sync);
    return () => {
      window.removeEventListener("popstate", sync);
      window.removeEventListener("hashchange", sync);
    };
  }, []);

  const land = useCallback((id) => {
    if (fromHash() && onIsland()) history.replaceState({ island: true }, "", islandHref(id));
    else enter(id);
    setLanded(id);
  }, []);
  const leave = useCallback(() => {
    if (fromHash()) history.back();
  }, []);

  return { landed, land, leave };
}
