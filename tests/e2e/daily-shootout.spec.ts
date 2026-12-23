import { test, expect } from "@playwright/test";
for (const [width, height] of [
  [1280, 800],
  [390, 844],
]) {
  test("daily " + width, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    const search = page.getByRole("combobox");
    const cta = page.locator(".cta");
    await expect(search).toBeVisible({ timeout: 20000 });
    await expect(page.locator(".stage")).toHaveCSS(
      "background-color",
      "rgb(40, 184, 125)",
    );
    await expect(cta).toHaveCSS("border-radius", "0px");
    expect(await page.evaluate(() => document.body.scrollWidth)).toBe(width);
    await page.screenshot({ path: "test-results/game-" + width + ".png" });
    await page.getByRole("button", { name: "CAF", exact: true }).click();
    for (const [i, code] of ["LBR", "BRA", "ESP", "GUI", "SUI"].entries()) {
      await expect(page.locator(".score")).toContainText(
        "PEN 0" + (i + 1) + "/05",
      );
      if (i === 3) {
        await page.reload();
        await expect(page.locator(".locked_country")).toHaveCount(3);
      }
      if (i === 1 || i === 3)
        await expect(page.locator(i === 1 ? "#LBR" : "#ESP")).toBeDisabled();
      await search.fill(i ? code : "liberia");
      await search.press("Enter");
      await expect(page.locator("#" + code)).toHaveCSS(
        "background-color",
        "rgb(223, 130, 190)",
      );
      if (i === 3) {
        await page.getByRole("button", { name: "EN", exact: true }).click();
        await expect(cta).toContainText(code);
        await page.getByRole("button", { name: "ES", exact: true }).click();
      }
      await cta.click();
      if (i < 4) {
        await expect(cta).toContainText("Siguiente");
        if (i === 2)
          await expect(page.locator(".feedback")).toContainText("+0 PTS");
        await cta.click();
      }
    }
    await expect(page.locator(".report")).toBeVisible();
    await page.locator("summary").first().click();
    await expect(page.locator("details").first()).toContainText("3 joyas");
    await cta.click();
    await expect(cta).toContainText("Copiado");
    const text = await page.evaluate(() => navigator.clipboard.readText());
    expect(text).toMatch(/\/100.*%/);
    expect(text).not.toMatch(/LBR|BRA|ESP|GUI|SUI/);
    expect(text).toContain("🧤");
    await page.reload();
    await expect(page.locator(".report")).toBeVisible();
  });
}
