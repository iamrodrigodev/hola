import { animate } from "motion/mini";

const easeX1 = 0.22;
const easeY2 = 0.36;
const ease = [easeX1, 1, easeY2, 1] as const;
const staggerSeconds = 0.08;
const maxDelaySeconds = 0.5;
const textDelaySeconds = 0.35;
const riseDistance = 28;
const riseSeconds = 0.7;
const imageZoom = 1.3;
const imageSeconds = 1.7;
const imageDriftScale = 1.08;
const imageDriftSeconds = 26;
const headerSeconds = 0.7;
const visibleFraction = 0.2;
const preference = globalThis.matchMedia("(prefers-reduced-motion: reduce)");

type Keyframes = Record<string, (number | string)[]>;
const kinds: Record<string, [Keyframes, number]> = {
  // The sky is revealed by a wipe from the left while it settles from a zoom.
  image: [
    {
      clipPath: ["inset(0 100% 0 0)", "inset(0 0% 0 0)"],
      opacity: [0, 1],
      scale: [imageZoom, 1],
    },
    imageSeconds,
  ],
  line: [{ opacity: [0, 1], scale: ["0 1", "1 1"] }, 1],
  header: [{ opacity: [0, 1], translate: ["0 -100%", "0 0"] }, headerSeconds],
};

function rise(): [Keyframes, number] {
  return [
    { opacity: [0, 1], translate: [`0 ${riseDistance}px`, "0 0"] },
    riseSeconds,
  ];
}

// After the entrance the sky keeps breathing with a very slow zoom.
function drift(element: HTMLElement): void {
  animate(
    element,
    { scale: [1, imageDriftScale] },
    {
      duration: imageDriftSeconds,
      ease: "easeInOut",
      repeat: Number.POSITIVE_INFINITY,
      repeatType: "reverse",
    },
  );
}

function enter(element: HTMLElement, delay: number): void {
  // Releases the CSS hiding rule; the animation keeps the element at opacity 0 until it starts.
  element.setAttribute("data-ready", "");
  const kind = element.getAttribute("data-enter") ?? "";
  const [keyframes, duration] = kinds[kind] ?? rise();
  const entrance = animate(element, keyframes, { duration, delay, ease });
  if (kind === "image") {
    entrance.then(() => drift(element));
  }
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
