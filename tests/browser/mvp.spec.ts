import { test, expect, type Page } from "@playwright/test";
import { dailyDeck } from "../../src/domain/game";
import { questionById } from "../../src/content/questions";
import { tier } from "../../src/domain/scoring";

const day="2026-03-19";
const tile=(page:Page,z:number)=>page.locator(`[data-z="${z}"]`);
const button=(page:Page,name:string)=>page.getByRole("button",{name,exact:true});
async function open(page:Page) {
  await page.clock.setFixedTime(new Date(day+"T12:00:00Z"));
  await page.goto("");
  await expect(page.locator(".atlas:not([inert])")).toBeVisible();
}
async function perfect(page:Page,deck:number[]) {
  const used:number[]=[];
  for(const [index,id] of deck.entries()) {
    const q=questionById(id);
    const z=q.valid.filter(z=>!used.includes(z)).sort((a,b)=>tier(q,b)-tier(q,a))[0];
    used.push(z);
    await tile(page,z).click();
    await page.locator(".actions .primary").click();
    await expect(page.locator(".outcome")).toContainText("+20");
    await expect(page.locator(".points")).toHaveText(`${(index+1)*20} / 100`);
    await page.locator(".actions .primary").click();
  }
  await expect(page.locator(".earned")).toHaveText("100 / 100 puntos");
  return used;
}

test("daily result, private sharing, replay, history and collection",async({page})=>{
  await open(page);
  await page.locator(".daily-start").click();
  const deck=dailyDeck(day);
  await expect(page.locator("h1")).toHaveText(questionById(deck[0]).prompt.es);
  const used=await perfect(page,deck);
  await expect(page.locator(".level")).toContainText("60 / 100 XP");
  await button(page,"Compartir resultado").click();
  await expect(page.locator(".share-message")).toHaveText("118 · Reto diario · 2026-03-19 UTC\n100/100 puntos · 5/5 aciertos");
  await button(page,"Copiar resultado").click();
  await expect(page.locator("dialog [role=status]")).not.toBeEmpty();
  await page.keyboard.press("Escape");
  await button(page,"Repetir en práctica").click();
  await expect(page.locator(".game-mode")).toHaveText("Práctica");
  await perfect(page,deck);
  await expect(page.locator(".level")).toHaveCount(0);
  await button(page,"Inicio").click();
  await expect(page.locator(".daily-start")).toHaveText("Ver resultados");
  await expect(page.locator(".flame")).toHaveText("1");
  await page.reload();
  await button(page,"Mi progreso").click();
  await expect(page.locator(".level")).toContainText("60 / 100 XP");
  await expect(page.locator("details")).toHaveCount(1);
  await page.locator("details summary").click();
  await page.locator(".recap button").first().click();
  await expect(page.locator(".review-choice")).toContainText("+20");
  await page.keyboard.press("Escape");
  await button(page,"Colección").click();
  await expect(page.locator(".counter")).toContainText("5 / 118");
  await tile(page,used[0]).click();
  await expect(page.locator(".facts")).toContainText("Configuración electrónica");
  await expect(page.locator(".facts")).toContainText("Descubierto");
  await page.keyboard.press("Escape");
  await page.locator(".undiscovered").first().click();
  await expect(page.locator(".locked")).toBeVisible();
});

test("incomplete daily becomes practice while a new UTC day opens",async({page})=>{
  await open(page);
  await page.locator(".daily-start").click();
  await tile(page,15).click();
  await page.clock.setFixedTime(new Date("2026-03-20T00:00:01Z"));
  await expect(page.locator(".game-mode")).toHaveText("Práctica");
  await expect(tile(page,15)).toHaveAttribute("aria-pressed","true");
  await button(page,"Inicio").click();
  await expect(page.locator(".resume-practice")).toBeVisible();
  await page.locator(".daily-start").click();
  await expect(page.locator(".game-mode")).toHaveText("Reto diario");
  await expect(page.locator("h1")).toHaveText(questionById(dailyDeck("2026-03-20")[0]).prompt.es);
});

test("filter limits, three rounds, timed out search and resuming a free game",async({page})=>{
  await open(page);
  await button(page,"Configurar").click();
  await page.locator("select").selectOption("p1");
  await expect(page.locator(".setup-footer .primary")).toBeDisabled();
  await page.locator("select").selectOption("20");
  await button(page,"3").click();
  await button(page,"30 s").click();
  await button(page,"Masa atómica aprox.").click();
  await button(page,"Empezar partida").click();
  await expect(page.locator(".outside")).toHaveCount(98);
  await expect(tile(page,21)).toBeDisabled();
  await expect(page.locator(".example")).toContainText("33 pts");
  await tile(page,5).click();
  await button(page,"Ver lista").click();
  await expect(page.locator(".picker button")).toHaveCount(20);
  await page.clock.setFixedTime(new Date(day+"T12:00:31Z"));
  await expect(page.locator("dialog")).toHaveCount(0);
  await expect(page.locator(".outcome")).toContainText("Tiempo agotado");
  await button(page,"Siguiente ronda").click();
  await expect(tile(page,5)).toBeEnabled();
  await expect(page.locator(".example")).toContainText("34 pts");
  await button(page,"Inicio").click();
  await page.locator(".daily-start").click();
  await button(page,"Inicio").click();
  await page.locator(".free-buttons .dark").click();
  await expect(page.locator(".eyebrow")).toContainText("Ronda 2 de 3");
  for(const z of [5,6]){
    await tile(page,z).click();
    await page.locator(".actions .primary").click();
    await page.locator(".actions .primary").click();
  }
  await expect(page.locator(".recap button")).toHaveCount(3);
  await expect(page.locator(".recap button").first()).toContainText("Tiempo agotado");
});

test("ten rounds at expert level, custom set and persistent language",async({page})=>{
  await open(page);
  await button(page,"Configurar").click();
  await button(page,"10").click();
  await button(page,"Experta").click();
  await page.locator("select").selectOption("custom");
  await page.locator(".domain-grid button").last().click();
  await button(page,"Empezar partida").click();
  await expect(tile(page,118)).toBeDisabled();
  await button(page,"EN").click();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang","en");
  for(let i=1;i<=10;i++) {
    await expect(page.locator(".eyebrow")).toContainText(`Round ${i} of 10`);
    await tile(page,i).click();
    await page.locator(".actions .primary").click();
    await expect(page.locator(".outcome")).toBeVisible();
    await page.locator(".actions .primary").click();
  }
  await expect(page.locator(".recap button")).toHaveCount(10);
  await expect(page.locator(".earned")).toContainText("/ 100");
});

for(const [width,height] of [[320,568],[390,844],[768,1024],[1366,768]]) {
  test(`new pages fit ${width} × ${height} in both languages`,async({page})=>{
    await page.setViewportSize({width,height});
    await open(page);
    for(const lang of ["ES","EN"]) {
      await button(page,lang).click();
      await page.evaluate(()=>document.fonts.ready);
      const fits=async()=>expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
      await fits();
      await page.locator(".free-buttons .outline").click();
      await page.locator("select").selectOption("custom");
      await fits();
      await page.locator(".nav-link").first().click();
      await fits();
      await page.locator(".nav-link").last().click();
      await fits();
      await page.locator(".back").click();
    }
  });
}
