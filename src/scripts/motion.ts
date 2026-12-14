import { animate } from "motion/mini";

const preference = globalThis.matchMedia("(prefers-reduced-motion: reduce)");
export function reveal(elements: Iterable<Element>): void {
  if (preference.matches) {
    return;
  }
  let delay = 0;
  for (const element of elements) {
    if (element instanceof HTMLElement && !element.hidden) {
      animate(
        element,
        { opacity: [0.6, 1], translate: ["0 7px", "0 0"] },
        { duration: 0.32, delay, ease: "easeOut" },
      );
      delay += 0.04;
    }
  }
}
