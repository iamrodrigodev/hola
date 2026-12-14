import { animate } from "motion/mini";

const easeX1 = 0.22;
const easeY2 = 0.36;
const ease = [easeX1, 1, easeY2, 1] as const;
const staggerSeconds = 0.09;
const maxDelaySeconds = 0.6;
const textDelaySeconds = 0.25;
const riseDistance = 44;
const riseSeconds = 0.9;
const imageZoom = 1.2;
const imageSeconds = 2.4;
const headerSeconds = 0.8;
const visibleFraction = 0.2;
const preference = globalThis.matchMedia("(prefers-reduced-motion: reduce)");

type Keyframes = Record<string, (number | string)[]>;
const kinds: Record<string, [Keyframes, number]> = {
  image: [{ opacity: [0, 1], scale: [imageZoom, 1] }, imageSeconds],
  line: [{ opacity: [0, 1], scale: ["0 1", "1 1"] }, 1],
  header: [{ opacity: [0, 1], translate: ["0 -100%", "0 0"] }, headerSeconds],
};

function rise(): [Keyframes, number] {
  return [
    {
      opacity: [0, 1],
      translate: [`0 ${riseDistance}px`, "0 0"],
      filter: ["blur(10px)", "blur(0px)"],
    },
    riseSeconds,
  ];
}

function enter(element: HTMLElement, delay: number): void {
  // Releases the CSS hiding rule; the animation keeps the element at opacity 0 until it starts.
  element.setAttribute("data-ready", "");
  const kind = element.getAttribute("data-enter") ?? "";
  const [keyframes, duration] = kinds[kind] ?? rise();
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
