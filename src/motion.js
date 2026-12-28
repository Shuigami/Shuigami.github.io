import { useEffect, useSyncExternalStore } from "react";

export function reducedMotion() {
  return typeof window === "undefined" || Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
}

function watchMotion(changed) {
  const query = window.matchMedia?.("(prefers-reduced-motion: reduce)");
  query?.addEventListener?.("change", changed);
  return () => query?.removeEventListener?.("change", changed);
}
export const useReducedMotion = () => useSyncExternalStore(watchMotion, reducedMotion);

const REVEALED = ".page-section h2, .crafts > article, .stops > li, .github-projects, .cv-list > li";

/** Blocks below the fold rise into place the first time they are scrolled into view. */
export function useReveal() {
  useEffect(() => {
    if (reducedMotion() || typeof IntersectionObserver === "undefined") return undefined;
    const blocks = [...document.querySelectorAll(REVEALED)].filter((block) => block.getBoundingClientRect().top > window.innerHeight);
    const observer = new IntersectionObserver((entries) => {
      entries.filter((entry) => entry.isIntersecting).forEach(({ target }, order) => {
        target.style.transitionDelay = `${Math.min(order, 5) * 80}ms`;
        target.classList.add("is-shown");
        observer.unobserve(target);
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    blocks.forEach((block) => { block.classList.add("reveal"); observer.observe(block); });
    return () => {
      observer.disconnect();
      blocks.forEach((block) => block.classList.remove("reveal", "is-shown"));
    };
  }, []);
}
