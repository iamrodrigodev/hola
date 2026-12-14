export const profile = {
  brand: "iamrodrigo.dev",
  displayName: "Rodrigo Infanzón",
  github: "https://github.com/iamrodrigodev",
  name: "Rodrigo Infanzón Acosta",
  role: "Desarrollador Full Stack",
  linkedin: "https://www.linkedin.com/in/rodrigo-infanz%C3%B3n-acosta/",
} as const;

export const groups = [
  {
    category: "Frameworks",
    entries: [
      ["Spring", "spring"],
      ["Angular", "angular"],
      ["Next.js", "nextjs"],
    ],
  },
  {
    category: "Librerías",
    entries: [["React", "react"]],
  },
  {
    category: "Lenguajes",
    entries: [
      ["TypeScript", "typescript"],
      ["Java", "java"],
      ["Go", "go-wordmark"],
    ],
  },
  {
    category: "DevOps",
    entries: [
      ["Git", "git"],
      ["GitHub", "github"],
      ["Microsoft Azure", "azure"],
    ],
  },
] as const;
