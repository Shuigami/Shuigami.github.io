import { useEffect } from "react";

export function reducedMotion() {
  return typeof window === "undefined" || Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
}

export const DROP = { duration: 1000, height: 9 };
export const HOP = { duration: 620, height: 0.55 };

const arc = (progress) => 4 * progress * (1 - progress);

/** Height above the floor of a sphere dropped from the top: it bounces three times, then rests. */
export function dropHeight(time) {
  const p = Math.max(0, time / DROP.duration);
  if (p >= 1) return 0;
  if (p < 0.4) return DROP.height * (1 - (p / 0.4) ** 2);
  if (p < 0.72) return 0.9 * arc((p - 0.4) / 0.32);
  if (p < 0.9) return 0.28 * arc((p - 0.72) / 0.18);
  return 0.07 * arc((p - 0.9) / 0.1);
}

/** Height of the selected sphere: one hop and a small rebound. */
export function hopHeight(time) {
  const p = time / HOP.duration;
  if (p <= 0 || p >= 1) return 0;
  return p < 0.68 ? HOP.height * arc(p / 0.68) : 0.12 * arc((p - 0.68) / 0.32);
}

const REVEALED = ".skills h2, .skill-grid > article, .toolkit, .about, .stops > li, .more > .container, .contact .container";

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
