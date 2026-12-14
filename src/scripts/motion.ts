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

export function revealOnScroll(sections: Iterable<Element>): void {
  if (preference.matches) {
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        observer.unobserve(entry.target);
        reveal(entry.target.children);
      }
    }
  });
  for (const section of sections) {
    observer.observe(section);
  }
}
