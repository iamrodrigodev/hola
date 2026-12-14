import { animate } from "motion/mini";

const ease = [0.22, 1, 0.36, 1] as const;
const staggerSeconds = 0.09;
const maxDelaySeconds = 0.6;
const textDelaySeconds = 0.25;
const heroRise = 44; // scroll items use the same rise: one consistent feel
const visibleFraction = 0.2;
const preference = globalThis.matchMedia("(prefers-reduced-motion: reduce)");

const kinds: Record<string, [Keyframes, number]> = {
  image: [{ opacity: [0, 1], scale: [1.2, 1] }, 2.4],
  line: [{ opacity: [0, 1], scale: ["0 1", "1 1"] }, 1],
  header: [{ opacity: [0, 1], translate: ["0 -100%", "0 0"] }, 0.8],
};
type Keyframes = Record<string, (number | string)[]>;

function rise(distance: number): [Keyframes, number] {
  return [
    {
      opacity: [0, 1],
      translate: [`0 ${distance}px`, "0 0"],
      filter: ["blur(10px)", "blur(0px)"],
    },
    0.9,
  ];
}

function enter(element: HTMLElement, delay: number): void {
  // Releases the CSS hiding rule; the animation keeps the element at opacity 0 until it starts.
  element.setAttribute("data-ready", "");
  const kind = element.getAttribute("data-enter") ?? "";
  const [keyframes, duration] = kinds[kind] ?? rise(heroRise);
  animate(element, keyframes, { duration, delay, ease });
}

export function reveal(elements: Iterable<Element>, start = 0): void {
  if (preference.matches) {
    return;
  }
  const visible = [...elements].filter(
    (element) => element instanceof HTMLElement && !element.hidden,
  );
  for (const [index, element] of visible.entries()) {
    enter(
      element as HTMLElement,
      start + Math.min(index * staggerSeconds, maxDelaySeconds),
    );
  }
}

// Page load: the sky image and header go first, the text follows in document order.
export function enterPage(): void {
  reveal(document.querySelectorAll("[data-enter=image], [data-enter=header]"));
  reveal(
    document.querySelectorAll("[data-enter=hero], [data-enter=line]"),
    textDelaySeconds,
  );
}

export function revealOnScroll(elements: Iterable<Element>): void {
  if (preference.matches) {
    return;
  }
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
