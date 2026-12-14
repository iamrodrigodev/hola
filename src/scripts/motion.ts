import { animate } from "motion/mini";

const staggerSeconds = 0.075;
const sectionOpacity = 0.75;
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
        { opacity: [sectionOpacity, 1], translate: ["0 18px", "0 0"] },
        { duration: 0.45, delay, ease: "easeOut" },
      );
      delay += staggerSeconds;
    }
  }
}

export function revealOnScroll(elements: Iterable<Element>): void {
  if (preference.matches) {
    return;
  }
  const visibleFraction = 0.25;
  const observer = new IntersectionObserver(
    (entries) => {
      const visible: Element[] = [];
      for (const entry of entries) {
        if (entry.intersectionRatio >= visibleFraction) {
          observer.unobserve(entry.target);
          visible.push(entry.target);
        }
      }
      reveal(visible);
    },
    { threshold: visibleFraction },
  );
  for (const element of elements) {
    observer.observe(element);
  }
}
