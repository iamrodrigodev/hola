import { reveal } from "./motion.ts";

export function setupFilters(section: HTMLElement): void {
  const filters = section.querySelectorAll<HTMLButtonElement>("[data-filter]");
  const items = section.querySelectorAll<HTMLElement>("[data-group]");
  for (const button of filters) {
    button.addEventListener("click", () => {
      const selected = button.getAttribute("data-filter");
      for (const filter of filters) {
        filter.setAttribute("aria-pressed", String(filter === button));
      }
      for (const item of items) {
        item.hidden =
          Boolean(selected) && item.getAttribute("data-group") !== selected;
      }
      reveal(items);
    });
  }
  section.querySelector("#filters")?.removeAttribute("hidden");
}
