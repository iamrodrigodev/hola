import { animate } from "motion/mini";

const staggerSeconds = 0.075;
const introOpacity = 0.88;
const imageOpacity = 0.8;
const imageScale = 1.035;
const sectionOpacity = 0.75;
const entrance = {
  intro: { opacity: [introOpacity, 1], translate: ["0 22px", "0 0"] },
  image: { opacity: [imageOpacity, 1], scale: [imageScale, 1] },
  section: { opacity: [sectionOpacity, 1], translate: ["0 18px", "0 0"] },
};
const duration = { intro: 0.65, image: 0.95, section: 0.45 };
const preference = globalThis.matchMedia("(prefers-reduced-motion: reduce)");
export function reveal(
  elements: Iterable<Element>,
  variant: keyof typeof entrance = "section",
): void {
  if (preference.matches) {
    return;
  }
  let delay = 0;
  for (const element of elements) {
    if (element instanceof HTMLElement && !element.hidden) {
      animate(element, entrance[variant], {
        duration: duration[variant],
        delay,
        ease: "easeOut",
      });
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
