// biome-ignore lint/correctness/noNodejsModules: Playwright reads the built Azure config in Node.
import { readFileSync } from "node:fs";
import { AxeBuilder } from "@axe-core/playwright";
import { expect, test as it } from "@playwright/test";
import { profile } from "../src/profile.ts";

const { globalHeaders }: { globalHeaders: Record<string, string> } = JSON.parse(
  readFileSync("dist/staticwebapp.config.json", "utf8"),
);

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
  await page.route("**/*", async (route) => {
    const response = await route.fetch();
    await route.fulfill({
      response,
      headers: { ...response.headers(), ...globalHeaders },
    });
  });
  await page.clock.setFixedTime(new Date("2027-04-16T04:59:59Z"));
  await page.goto("/");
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
  await expect(page.locator(".art")).toHaveJSProperty("complete", true);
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
  for (const [name, count] of Object.entries({
    Frameworks: 4,
    Lenguajes: 3,
    DevOps: 3,
    Todas: 10,
  })) {
    const button = page.getByRole("button", { name });
    await button.click();
    await expect(button).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("li:visible")).toHaveCount(count);
  }
  await page.evaluate(async () => {
    await Promise.all(
      document.getAnimations().map((animation) => animation.finished),
    );
  });
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(
    violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)]),
  ).toEqual([]);
  expect(errors).toEqual([]);
});
