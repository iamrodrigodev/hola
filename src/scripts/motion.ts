import { animate } from "motion/mini";

const startOpacity = 0.4;
const staggerSeconds = 0.06;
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
        { opacity: [startOpacity, 1], translate: ["0 14px", "0 0"] },
        { duration: 0.48, delay, ease: "easeOut" },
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
