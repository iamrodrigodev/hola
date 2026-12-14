import { setupFilters } from "./scripts/filters.ts";
import { reveal } from "./scripts/motion.ts";
import { setupNavigation } from "./scripts/navigation.ts";

const menu = document.querySelector("#menu");
const nav = document.querySelector("nav");
const skills = document.querySelector("#tecnologias");
if (menu instanceof HTMLButtonElement && nav instanceof HTMLElement) {
  setupNavigation(menu, nav);
}
if (skills instanceof HTMLElement) {
  setupFilters(skills);
}
reveal(document.querySelectorAll(".intro > *"));

import { ageInPeru } from "./scripts/age.ts";

function renderAge(): void {
  const age = document.querySelector("#age");
  if (age) {
    age.textContent = " y tengo " + ageInPeru(new Date()) + " años";
  }
}
renderAge();
globalThis.addEventListener("pageshow", renderAge);
document.addEventListener("visibilitychange", renderAge);
