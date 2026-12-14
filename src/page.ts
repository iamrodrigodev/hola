import { ageInPeru } from "./scripts/age.ts";
import { setupFilters } from "./scripts/filters.ts";
import { reveal, revealOnScroll } from "./scripts/motion.ts";
import { setupNavigation } from "./scripts/navigation.ts";

const fontStylesheet = document.querySelector<HTMLLinkElement>("#google-fonts");
if (fontStylesheet) {
  function applyFont(): void {
    if (!fontStylesheet) {
      return;
    }
    fontStylesheet.media = "all";
  }
  if (fontStylesheet.sheet) {
    applyFont();
  } else {
    fontStylesheet.addEventListener("load", applyFont, { once: true });
  }
}

const menu = document.querySelector("#menu");
const nav = document.querySelector("nav");
const skills = document.querySelector("#tecnologias");
if (menu instanceof HTMLButtonElement && nav instanceof HTMLElement) {
  setupNavigation(menu, nav);
}
if (skills instanceof HTMLElement) {
  setupFilters(skills);
}
requestAnimationFrame(() => {
  requestAnimationFrame(() => {
    reveal(document.querySelectorAll("[data-intro] > *"), "intro");
    reveal(document.querySelectorAll("[data-hero-art]"), "image");
    revealOnScroll(document.querySelectorAll("#tecnologias, #sobre-mi"));
  });
});

function renderAge(): void {
  const age = document.querySelector("#age");
  if (age) {
    age.textContent = ` y tengo ${ageInPeru(new Date())} años`;
  }
}
renderAge();
globalThis.addEventListener("pageshow", renderAge);
document.addEventListener("visibilitychange", renderAge);
