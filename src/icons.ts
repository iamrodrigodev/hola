import { icons } from "@iconify-json/devicon";

// Only use build-time Devicon assets, never user-provided markup.
export function getLogo(id: string): string {
  const logo = icons.icons[id];
  if (!logo) {
    throw new Error(`Falta el icono de ${id}`);
  }
  return logo.body;
}
