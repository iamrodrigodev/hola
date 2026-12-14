import { AxeBuilder } from "@axe-core/playwright";
import { expect, test as it } from "@playwright/test";
import { profile } from "../src/profile.ts";

const home = "http://127.0.0.1:8080/";
it("Portada, filtros y accesibilidad con las cabeceras de Azure", async ({
  page,
}, info) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") {
      errors.push(message.text());
    }
  });
  await page.clock.setFixedTime(new Date("2027-04-16T04:59:59Z"));
  const response = await page.goto(home);
  expect(response?.headers()["content-security-policy"]).toContain(
    "default-src 'none'",
  );
  await expect(page.locator("#age")).toContainText("22 años");
  await page.clock.setFixedTime(new Date("2027-04-16T05:00:00Z"));
  await page.reload();
  await expect(page.locator("#age")).toContainText("23 años");
  await expect(page.getByText("Microsoft Azure")).toBeVisible();
  await expect(page.locator("header a").first()).toHaveAccessibleName(
    profile.brand,
  );
  await expect(page.getByRole("link", { name: "GitHub" })).toHaveAttribute(
    "href",
    profile.github,
  );
  await expect(page.locator("main img")).toHaveJSProperty("complete", true);
  expect(
    await page.evaluate(() => document.body.scrollWidth <= innerWidth),
  ).toBe(true);
  await expect(page.locator("script:not([src]), style, [onclick]")).toHaveCount(
    0,
  );
  if (info.project.name === "mobile") {
    await page.locator("#menu").click();

    await page.keyboard.press("Escape");
    await page.locator("nav").waitFor({ state: "hidden" });
    await page.locator("#menu").click();
  }
  await expect(page.locator("nav")).toBeVisible();
  await page.getByRole("link", { name: "Tecnologías", exact: true }).click();
  await page.evaluate(async () => {
    await Promise.allSettled(
      document.getAnimations().map((animation) => animation.finished),
    );
  });
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(
    violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)]),
  ).toEqual([]);
  expect(errors).toEqual([]);
});

const categories = [
  ["Frameworks", ["Spring", "Angular", "Next.js"]],
  ["Librerías", ["React"]],
  ["Lenguajes", ["TypeScript", "Java", "Go"]],
  ["DevOps", ["Git", "GitHub", "Microsoft Azure"]],
] as const;
const all = categories.flatMap(([, names]) => [...names]);
for (const [name, names] of [...categories, ["Todas", all] as const]) {
  it(`Filtra ${name}`, async ({ page }) => {
    await page.goto(home);
    const button = page.getByRole("button", { name });
    await button.click();
    await expect(button).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("li:visible")).toHaveText([...names]);
  });
}
