import { test, expect, type Page } from "@playwright/test";

const tile = (page: Page, z: number) => page.locator(`[data-z="${z}"]`);
const primary = (page: Page) => page.locator(".primary");
async function open(page: Page, quick=true) {
  await page.goto("");
  await expect(page.locator(".atlas:not([inert])")).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  if (quick && await page.locator(".quick").count()) await page.locator(".quick").click();
}
async function pick(page: Page, z: number) {
  await tile(page,z).click();
  await primary(page).click();
  await expect(page.locator(".outcome")).toBeVisible();
}
test("five rounds, switching language, reload, review and replay", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", e => errors.push(e.message));
  await open(page);
  await expect(page.locator(".tile")).toHaveCount(118);
  await expect(primary(page)).toBeDisabled();
  await tile(page,6).click();
  await tile(page,15).click();
  await page.getByText("EN",{exact:true}).click();
  await expect(page.locator("h1")).toContainText("DNA");
  await expect(page.locator(".selected-name")).toContainText("Phosphorus");
  await page.reload();
  await expect(page.locator(".selected-name")).toContainText("Phosphorus");
  await primary(page).dblclick();
  await expect(page.locator(".outcome")).toContainText("Legendary");
  await page.reload();
  await expect(page.locator(".points")).toContainText("20 / 100");
  await expect(page.locator(".valid")).toHaveCount(5);
  await page.locator(".list").click();
  await expect(page.locator(".choice-list > div")).toHaveCount(5);
  await expect(page.locator("dialog")).toContainText("molmass");
  await page.keyboard.press("Escape");
  await primary(page).click();
  await expect(tile(page,15)).toHaveAttribute("aria-disabled","true");
  await expect(page.locator(".group")).toHaveCount(0);
  await expect(page.locator(".tile.halogen")).toHaveCount(0);
  await page.getByText("ES",{exact:true}).click();
  await pick(page,53);
  await primary(page).click();
  await expect(page.locator(".atomic")).toHaveCount(0);
  await expect(tile(page,30)).not.toHaveAttribute("aria-label",/atómico/);
  await pick(page,30);
  await primary(page).click();
  await pick(page,8);
  await primary(page).click();
  await pick(page,2);
  await expect(page.locator(".outcome")).toContainText("+0");
  await expect(tile(page,8)).toHaveClass(/spent valid/);
  await primary(page).click();
  await expect(page.locator("h1")).toContainText("4 de 5");
  await expect(page.locator(".earned")).toContainText("44 / 100");
  await page.reload();
  await expect(page.locator(".recap button")).toHaveCount(5);
  await page.locator(".recap button").last().click();
  await expect(page.locator("dialog")).toContainText("Helio");
  await page.locator("dialog .icon").click();
  await primary(page).click();
  await expect(page.locator("h1")).not.toContainText("ADN");
  await expect(page.locator(".spent")).toHaveCount(0);
  await expect(page.locator(".points")).toHaveText("0 / 100");
  expect(errors).toEqual([]);
});

test("wrong guesses stay blocked, including valid alternatives later", async ({ page }) => {
  await open(page);
  await pick(page,17);
  await primary(page).click();
  await expect(tile(page,17)).toBeDisabled();
  await pick(page,9);
  await expect(tile(page,17)).toHaveClass(/spent valid/);
  await page.locator(".list").click();
  await expect(page.locator(".choice-list")).toContainText("Usado");
});

test("keyboard reaches both detached rows, cancel, help, search without accents", async ({ page }) => {
  await open(page);
  await tile(page,1).focus();
  for (const key of ["ArrowRight","ArrowDown","Home","ArrowDown","ArrowDown","ArrowRight","ArrowRight","ArrowDown","ArrowDown"])
    await page.keyboard.press(key);
  await expect(tile(page,57)).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(tile(page,89)).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(tile(page,89)).toHaveAttribute("aria-pressed","true");
  await page.keyboard.press("Escape");
  await expect(primary(page)).toBeDisabled();
  await page.locator(".help").click();
  await expect(page.locator("dialog")).toContainText("100 puntos");
  await page.keyboard.press("Escape");
  await page.locator(".list").click();
  await page.getByRole("searchbox").fill("fosforo");
  await page.locator(".picker button").click();
  await expect(tile(page,15)).toHaveAttribute("aria-pressed","true");
});

test("storage denial keeps the game playable", async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(window, "indexedDB", { get() { throw new Error("blocked"); } }));
  await open(page);
  await expect(page.locator(".warning")).toBeVisible();
  await pick(page,6);
  await primary(page).click();
  await expect(tile(page,6)).toBeDisabled();
});

test("a stale tab recovers the committed round instead of overwriting it", async ({ page, context }) => {
  await open(page);
  const stale = await context.newPage();
  await open(stale);
  await pick(page,15);
  await tile(stale,6).click();
  await expect(stale.locator(".warning")).toBeVisible();
  await expect(stale.locator(".points")).toContainText("20 / 100");
  await expect(stale.locator(".outcome")).toBeVisible();
});

for (const [width, height] of [[1366,768],[1440,900],[1920,1080],[768,1024],[390,844],[320,568],[844,390]]) {
  test(`viewport ${width} × ${height}`, async ({ page }) => {
    await page.setViewportSize({width,height});
    await open(page);
    const dimensions = () => page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.scrollHeight]);
    expect((await dimensions())[0]).toBe(width);
    if (width > 960) {
      expect((await dimensions())[1]).toBe(height);
      await expect(tile(page,103)).toBeInViewport({ratio:1});
      await expect(primary(page)).toBeInViewport({ratio:1});
    } else {
      await page.locator(".zoom button").first().click();
      expect(await page.locator(".viewport").evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
      await page.locator(".zoom button").last().click();
      await page.locator(".list").click();
      await page.getByRole("searchbox").fill("Og");
      await page.locator(".picker button").filter({hasText:"Oganesón"}).click();
      await expect(page.locator(".selected-name")).toContainText("Oganesón");
    }
    await pick(page,8);
    expect((await dimensions())[0]).toBe(width);
    if (width > 960) expect((await dimensions())[1]).toBe(height);
  });
}

test("hidden symbols remain hidden in cells, accessible labels and list search", async ({page}) => {
  await open(page,false);
  await page.evaluate(async () => {
    await new Promise<void>((resolve, reject) => {
      const request = indexedDB.open("118-atlas");
      request.onsuccess = () => {
        const tx = request.result.transaction("games", "readwrite");
        tx.objectStore("games").put({ revision: 1, game: {
          deck:[1, 4, 6, 2, 17], language:"es", selected:null, answers:[], round:0,
        } }, "session-v1");
        tx.oncomplete = () => resolve();
        tx.onabort = () => reject(tx.error);
      };
    });
  });
  await page.reload();
  await expect(page.locator("h1")).toContainText("una sola letra");
  await expect(tile(page,19).locator(".symbol")).toHaveText("19");
  await expect(tile(page,19)).not.toHaveAttribute("aria-label", /, K,/);
  await page.locator(".list").click();
  await page.getByRole("searchbox").fill("K");
  await expect(page.locator(".picker")).not.toContainText("Potasio");
  await page.getByRole("searchbox").fill("potasio");
  await page.locator(".picker button").click();
  await primary(page).click();
  await expect(tile(page,19).locator(".symbol")).toHaveText("K");
  await expect(page.locator(".outcome")).toContainText("Acierto");
});
