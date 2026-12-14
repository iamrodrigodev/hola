export function setupNavigation(
  menu: HTMLButtonElement,
  nav: HTMLElement,
): void {
  function toggleMenu(open: boolean): void {
    menu.setAttribute("aria-expanded", String(open));
  }
  menu.addEventListener("click", () =>
    toggleMenu(menu.ariaExpanded !== "true"),
  );
  document.addEventListener("click", ({ target }) => {
    if (target instanceof Node && !menu.contains(target)) {
      toggleMenu(false);
    }
  });
  document.addEventListener("keydown", ({ key }) => {
    if (key === "Escape" && menu.ariaExpanded === "true") {
      toggleMenu(false);
      menu.focus();
    }
  });
  const links = nav.querySelectorAll("a");
  const sections = Array.from(links, (link) => ({
    link,
    section: document.querySelector(link.hash),
  }));
  function currentLink(): HTMLAnchorElement | undefined {
    const headerHeight = nav.closest("header")?.offsetHeight ?? 0;
    const bottom =
      globalThis.scrollY > 0 &&
      globalThis.innerHeight + globalThis.scrollY >=
        document.body.offsetHeight - 1;
    let [active] = links;
    for (const { link, section } of sections) {
      if (section && section.getBoundingClientRect().top <= headerHeight + 1) {
        active = link;
      }
    }
    if (bottom && active?.hash !== location.hash) {
      return Array.from(links).at(-1);
    }
    return active;
  }
  function updateSection(): void {
    const active = currentLink();
    for (const link of links) {
      if (link === active) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    }
  }
  updateSection();
  globalThis.addEventListener("scroll", updateSection, { passive: true });
  globalThis.addEventListener("resize", updateSection);
  globalThis.addEventListener("hashchange", updateSection);
}
