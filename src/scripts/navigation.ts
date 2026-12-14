export function setupNavigation(
  menu: HTMLButtonElement,
  nav: HTMLElement,
): void {
  function toggleMenu(open: boolean): void {
    menu.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("open", open);
  }
  menu.addEventListener("click", () =>
    toggleMenu(!nav.classList.contains("open")),
  );
  document.addEventListener("click", ({ target }) => {
    if (target instanceof Node && !menu.contains(target)) {
      toggleMenu(false);
    }
  });
  document.addEventListener("keydown", ({ key }) => {
    if (key === "Escape" && nav.classList.contains("open")) {
      toggleMenu(false);
      menu.focus();
    }
  });
  const links = nav.querySelectorAll("a");
  const sections = Array.from(links, (link) => ({
    link,
    section: document.getElementById(link.hash.slice(1)),
  }));
  function updateSection(): void {
    const headerHeight = nav.closest("header")?.offsetHeight ?? 0;
    const bottom =
      globalThis.scrollY > 0 &&
      globalThis.innerHeight + globalThis.scrollY >=
        document.body.offsetHeight - 1;
    let active = links[0];
    for (const { link, section } of sections) {
      if (section && section.getBoundingClientRect().top <= headerHeight + 1) {
        active = link;
      }
    }
    if (bottom && active?.hash !== location.hash) {
      active = links[links.length - 1];
    }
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
