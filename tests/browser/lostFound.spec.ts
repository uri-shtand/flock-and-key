import { expect, test, type Page } from "@playwright/test";
import { lostCases } from "../../src/content/lostFound";

const key = "flock-key-vocabulary-lost-found-v3";
const oldKey = "flock-key-vocabulary-lost-found-v1";

async function enter(page: Page) {
  await page.getByRole("button", { name: "משחקונים", exact: true }).click();
  await page.getByRole("button", { name: "מחלקת האבידות של פיצי" }).click();
}

for (const [width, height] of [[1024, 600], [1280, 720], [1440, 900]]) {
  test(`four visual choices, translations, resume and replay at ${width}×${height}`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", error => errors.push(error.message));
    page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
    await page.setViewportSize({ width, height });
    const screenshot = async (name: string) => {
      await expect(page.locator(".vocabulary-panel")).toBeVisible();
      await page.screenshot({ path: `output/playwright/vocabulary/lost-found/${process.env.LOST_FOUND_WALKTHROUGH ?? "v05-final"}/${width}-${name}.png` });
      const clipping = await page.evaluate(() => {
        const root = document.documentElement;
        const failures: string[] = [];
        if (root.scrollHeight > innerHeight || root.scrollWidth > innerWidth) {
          failures.push(`Document is ${root.scrollWidth}×${root.scrollHeight} at ${innerWidth}×${innerHeight}`);
        }
        for (const element of document.querySelectorAll(".vocabulary-panel button, .lost-clues, .lost-feedback, .lost-translation, .lost-summary, .lost-people li, .lost-person, .lost-choice svg, .vocabulary-dialog")) {
          const box = element.getBoundingClientRect();
          if (!box.width) continue;
          if (box.left < 0 || box.top < 0 || box.right > innerWidth || box.bottom > innerHeight) failures.push(`Viewport: ${element.textContent}`);
          for (let parent = element.parentElement; parent; parent = parent.parentElement) {
            const bounds = parent.getBoundingClientRect();
            const style = getComputedStyle(parent);
            if (/hidden|clip|auto|scroll/.test(style.overflowX) && (box.left < bounds.left || box.right > bounds.right)) failures.push(`Horizontal clipping: ${element.textContent}`);
            if (/hidden|clip|auto|scroll/.test(style.overflowY) && (box.top < bounds.top || box.bottom > bounds.bottom)) failures.push(`Vertical clipping: ${element.textContent}`);
          }
        }
        return failures;
      });
      expect(clipping, name).toEqual([]);
    };
    await page.goto("/");
    await enter(page);
    const cards = page.getByRole("group", { name: "חפצים על הדלפק" }).getByRole("button");
    const explanation = page.locator(".lost-feedback [role=status]");
    await expect(cards).toHaveCount(4);
    await expect(page.locator(".lost-clues p[lang=en][dir=ltr]")).toHaveCount(2);
    await screenshot("counter");
    const white = page.getByRole("button", { name: "white", exact: true });
    await white.focus();
    await page.keyboard.press("Enter");
    await expect(page.locator(".lost-translation")).toContainText("לבנים");
    await expect.poll(() => page.evaluate(k => localStorage.getItem(k), key)).toBe('["word:7"]');
    await expect(cards.nth(1)).toBeEnabled();
    await screenshot("translation");
    await page.keyboard.press("Escape");
    await expect(white).toBeFocused();
    await cards.nth(1).focus();
    await page.keyboard.press("Space");
    await expect(explanation).toContainText("לא הפעם");
    await expect(explanation).toContainText("white stripes");
    await expect(cards.nth(0)).toHaveAccessibleName(/החפץ המתאים/);
    await expect(cards.nth(1)).toHaveAccessibleName(/הבחירה שלך/);
    await expect(cards.nth(2)).toBeDisabled();
    await cards.nth(1).evaluate(button => (button as HTMLButtonElement).click());
    await expect.poll(() => page.evaluate(k => localStorage.getItem(k), key)).toBe('["word:7","answer:1"]');
    await screenshot("correction");
    const help = page.getByRole("button", { name: "עזרה", exact: true });
    await help.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("dialog", { name: "עזרה" })).toBeVisible();
    await screenshot("help");
    await page.keyboard.press("Escape");
    await expect(help).toBeFocused();
    await page.reload();
    await enter(page);
    await expect(page.getByRole("dialog", { name: "הפסקה" })).toBeVisible();
    await screenshot("resume");
    await page.getByRole("button", { name: "ממשיכים" }).click();
    await expect(page.getByRole("button", { name: "I", exact: true })).toBeFocused();
    await expect(explanation).toContainText("לא הפעם");
    await expect(explanation).toContainText("white stripes");
    await page.getByRole("button", { name: "לנוסע הבא" }).click();
    await expect(page.getByRole("button", { name: "I", exact: true })).toBeFocused();
    for (const [index, item] of lostCases.entries()) {
      if (index === 0) continue;
      await expect(cards).toHaveCount(4);
      await expect(cards.nth(item.correct)).toHaveAccessibleName(item.options[item.correct].label);
      await screenshot(item.shape);
      await cards.nth(item.correct).click();
      await expect(explanation).toContainText(item.outcome);
      await page.getByRole("button", { name: index === lostCases.length - 1 ? "לסיכום" : "לנוסע הבא" }).click();
    }
    await expect(page.locator(".lost-summary")).toContainText("5 מתוך 6");
    await expect(page.locator(".lost-summary")).toContainText("לפני הבחירה: 1");
    await screenshot("summary");
    await page.getByRole("button", { name: "סיבוב חדש" }).click();
    await expect(cards).toHaveCount(4);
    await expect.poll(() => page.evaluate(k => localStorage.getItem(k), key)).toBe("[]");
    await page.getByRole("button", { name: "למשחקונים" }).click();
    await expect(page.getByRole("heading", { name: "משחקונים בתחנה" })).toBeVisible();
    await expect(page.getByTestId("balance")).toContainText("0");
    expect(errors).toEqual([]);
  });
}

test("preserves Lost & Found progress when another tab acts on a stale case", async ({ page, context }) => {
  const stale = await context.newPage();
  // Hold notifications to exercise the write guard before the stale UI catches up.
  await stale.addInitScript(storageKey => {
    window.addEventListener("storage", event => {
      if (event.key === storageKey && document.documentElement.dataset.holdLostFound === "yes") {
        event.stopImmediatePropagation();
      }
    }, true);
  }, key);
  await page.goto("/");
  await stale.goto("/");
  await enter(page);
  await enter(stale);
  await stale.locator("html").evaluate(node => { node.dataset.holdLostFound = "yes"; });
  const choices = (tab: Page) => tab.locator(".lost-choice");
  const saved = () => page.evaluate(k => localStorage.getItem(k), key);
  const feedback = (tab: Page) => tab.locator(".lost-feedback");

  await page.getByRole("button", { name: "I", exact: true }).click();
  expect(await saved()).toBe('["word:0"]');
  await choices(stale).nth(2).click();
  expect(await saved()).toBe('["word:0"]');
  await choices(page).nth(1).click();
  await choices(stale).nth(2).click();
  expect(await saved()).toBe('["word:0","answer:1"]');
  await expect(feedback(stale)).toContainText("לא הפעם");

  await page.getByRole("button", { name: "לנוסע הבא" }).click();
  await stale.getByRole("button", { name: "לנוסע הבא" }).click();
  await expect(stale.getByRole("heading", { name: "יואב" })).toBeVisible();
  expect(await saved()).toBe('["word:0","answer:1","next"]');

  for (const tab of [page, stale]) {
    await tab.reload();
    await enter(tab);
    await tab.getByRole("button", { name: "ממשיכים" }).click();
    await expect(tab.getByRole("heading", { name: "יואב" })).toBeVisible();
    expect(await tab.evaluate(k => localStorage.getItem(k), key)).toBe('["word:0","answer:1","next"]');
  }
  await stale.locator("html").evaluate(node => { node.dataset.holdLostFound = "yes"; });
  await choices(page).nth(lostCases[1].correct).click();
  await page.getByRole("button", { name: "לנוסע הבא" }).click();
  const thirdCaseLog = await saved();
  await choices(stale).nth(0).click();
  expect(await saved()).toBe(thirdCaseLog);
  await expect(stale.getByRole("heading", { name: "נטע" })).toBeVisible();
  await stale.locator("html").evaluate(node => { delete node.dataset.holdLostFound; });
  for (const item of lostCases.slice(2)) {
    await choices(page).nth(item.correct).click();
    await page.getByRole("button", { name: /לנוסע הבא|לסיכום/ }).click();
  }
  for (const tab of [page, stale]) {
    await expect(tab.locator(".lost-summary")).toContainText("5 מתוך 6");
    await expect(tab.locator(".lost-summary")).toContainText("לפני הבחירה: 1");
  }
  await page.getByRole("button", { name: "סיבוב חדש" }).click();
  expect(await saved()).toBe("[]");
  await expect(stale.getByRole("heading", { name: "מיה" })).toBeVisible();
});

test("isolates v1 and malformed saves and can finish a round with denied storage", async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 600 });
  await page.goto("/");
  await page.evaluate(k => localStorage.setItem(k, '["left","give"]'), oldKey);
  await enter(page);
  await expect(page.getByText(/השמירה הקודמת נשארת/)).toBeVisible();
  await expect(page.getByRole("dialog")).toBeHidden();
  await page.evaluate(k => localStorage.setItem(k, '["answer:1","answer:2"]'), key);
  await page.reload();
  await enter(page);
  await expect(page.getByText(/השמירה לא התאימה/)).toBeVisible();
  await page.evaluate(k => {
    const setItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function (name, value) {
      if (name === k) throw new DOMException("denied", "SecurityError");
      setItem.call(this, name, value);
    };
  }, key);
  await page.locator(".lost-choice").first().click();
  await expect(page.locator(".lost-feedback")).toContainText("מצאת");
  await expect(page.getByText(/ההתקדמות עלולה להיעלם/)).toBeVisible();
  await page.getByRole("button", { name: "לנוסע הבא" }).click();
  await expect(page.getByRole("heading", { name: "יואב" })).toBeVisible();
  for (const item of lostCases.slice(1)) {
    await page.locator(".lost-choice").nth(item.correct).click();
    await page.getByRole("button", { name: /לנוסע הבא|לסיכום/ }).click();
  }
  await expect(page.locator(".lost-summary")).toBeVisible();
  await expect(page.getByText(/ההתקדמות עלולה להיעלם/)).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBe(600);
  await page.screenshot({ path: `${v05Screenshots()}/1024-summary-storage-denied.png` });
  expect(await page.evaluate(k => localStorage.getItem(k), oldKey)).toBe('["left","give"]');
});

test("uses the bundled track and cues, honors controls and stops when inactive", async ({ page }) => {
  await page.addInitScript(() => {
    const clips: HTMLAudioElement[] = [];
    Object.defineProperty(window, "testAudio", { value: clips });
    const NativeAudio = window.Audio;
    window.Audio = class extends NativeAudio {
      constructor(src?: string) { super(src); clips.push(this); }
    };
  });
  await page.goto("/");
  await enter(page);
  const music = await page.getByTestId("lost-found-music").evaluateHandle(element => element as HTMLAudioElement);
  const playing = () => music.evaluate(node => !node.paused && node.currentTime > .12);
  const paused = () => music.evaluate(node => node.paused);
  const cue = (file: string) => page.evaluate(name => {
    const clips = (window as unknown as { testAudio: HTMLAudioElement[] }).testAudio;
    return clips.find(clip => clip.currentSrc.endsWith(name))?.currentTime ?? 0;
  }, file);

  await expect.poll(paused).toBe(true);
  await page.getByRole("button", { name: "מוזיקה כבויה" }).click();
  await expect.poll(playing).toBe(true);
  expect(await music.evaluate(node => ({ source: new URL(node.currentSrc).pathname, loop: node.loop, volume: node.volume })))
    .toEqual({ source: "/audio/letters-on-the-way.wav", loop: true, volume: .08 });
  expect(await page.evaluate(() =>
    (window as unknown as { testAudio: HTMLAudioElement[] }).testAudio.every(clip => clip.paused))).toBe(true);
  await page.getByRole("button", { name: "הפסקה" }).click();
  await expect.poll(paused).toBe(true);
  const position = await music.evaluate(node => node.currentTime);
  await expect.poll(() => music.evaluate(node => node.currentTime)).toBe(position);
  await page.getByRole("button", { name: "ממשיכים" }).click();
  await expect.poll(() => music.evaluate((node, previousTime) => !node.paused && node.currentTime > previousTime + .03, position)).toBe(true);
  await page.evaluate(() => window.dispatchEvent(new Event("blur")));
  await expect.poll(paused).toBe(true);
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  await expect.poll(playing).toBe(true);
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", { configurable: true, value: true });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect.poll(paused).toBe(true);
  await page.evaluate(() => {
    Reflect.deleteProperty(document, "hidden");
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect.poll(playing).toBe(true);
  await page.getByRole("button", { name: "עזרה", exact: true }).click();
  await expect.poll(paused).toBe(true);
  await page.getByRole("button", { name: "ממשיכים" }).click();

  await page.locator(".lost-choice").nth(1).click();
  await expect.poll(() => cue("lost-found-correct.wav")).toBeGreaterThan(.05);
  await page.getByRole("button", { name: "הפסקה" }).click();
  expect(await page.evaluate(() =>
    (window as unknown as { testAudio: HTMLAudioElement[] }).testAudio.every(clip => clip.paused))).toBe(true);
  await page.getByRole("button", { name: "ממשיכים" }).click();
  await page.getByRole("button", { name: "לנוסע הבא" }).click();
  await page.locator(".lost-choice").nth(2).click();
  await expect.poll(() => cue("lost-found-return.wav")).toBeGreaterThan(.05);
  await page.getByRole("button", { name: "צלילים פועלים" }).click();
  await page.getByRole("button", { name: "לנוסע הבא" }).click();
  const cuePosition = await cue("lost-found-return.wav");
  await page.locator(".lost-choice").nth(1).click();
  expect(await cue("lost-found-return.wav")).toBe(cuePosition);
  await page.getByRole("button", { name: "מוזיקה פועלת" }).click();
  await expect.poll(paused).toBe(true);
  await page.getByRole("button", { name: "למשחקונים" }).click();
  await expect.poll(paused).toBe(true);
  await page.getByRole("button", { name: "מחלקת האבידות של פיצי" }).click();
  await page.getByRole("button", { name: "ממשיכים" }).click();
  await expect(page.getByRole("button", { name: "מוזיקה כבויה" })).toBeVisible();
  await expect(page.getByRole("button", { name: "צלילים כבויים" })).toBeVisible();
  const reentered = page.getByTestId("lost-found-music");
  await page.getByRole("button", { name: "מוזיקה כבויה" }).click();
  await expect.poll(() => reentered.evaluate(node => (node as HTMLAudioElement).currentTime)).toBeGreaterThan(.12);
  const activeMusic = await reentered.evaluateHandle(node => node as HTMLAudioElement);
  await page.getByRole("button", { name: "למשחקונים" }).click();
  await expect.poll(() => activeMusic.evaluate(node => node.paused)).toBe(true);
});

test("rejected media playback leaves the counter playable", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.addInitScript(() => {
    HTMLMediaElement.prototype.play = () => Promise.reject(new DOMException("Playback denied", "NotAllowedError"));
  });
  await page.route("**/audio/letters-on-the-way.wav", route => route.fulfill({ status: 404 }));
  await page.goto("/");
  await enter(page);
  await page.getByRole("button", { name: "מוזיקה כבויה" }).click();
  await page.locator(".lost-choice").first().click();
  await expect(page.locator(".lost-feedback")).toContainText("מצאת");
  await page.getByRole("button", { name: "לנוסע הבא" }).click();
  await expect(page.getByRole("heading", { name: "יואב" })).toBeVisible();
  expect(errors).toEqual([]);
});

test("one accepted answer delivers the item and makes continue available immediately", async ({ page }) => {
  await page.goto("/");
  await enter(page);
  await page.locator(".lost-choice").first().click();
  await expect(page.locator(".lost-feedback [lang=en]")).toContainText("My scarf!");
  await expect(page.locator(".lost-delivery")).toBeVisible();
  await expect(page.getByRole("button", { name: "לנוסע הבא" })).toBeEnabled();
});

test("keeps five quiet utilities and recognizes each person in the summary", async ({ page }) => {
  await page.goto("/");
  await enter(page);
  for (const name of ["מוזיקה כבויה", "צלילים פועלים", "עזרה", "הפסקה", "למשחקונים"]) {
    const button = page.getByRole("button", { name, exact: true });
    await expect(button).toHaveAttribute("title", name);
    await expect(button.locator("svg")).toBeVisible();
  }
  const cards = page.locator(".lost-choice");
  for (const [index, item] of lostCases.entries()) {
    await cards.nth(index ? item.correct : 1).click();
    await page.getByRole("button", { name: /לנוסע הבא|לסיכום/ }).click();
  }
  const people = page.locator(".lost-summary li");
  await expect(people).toHaveCount(6);
  for (const [index, item] of lostCases.entries()) {
    await expect(people.nth(index)).toContainText(item.person);
    await expect(people.nth(index)).toContainText(item.options[item.correct].noun);
  }
  await expect(people.first()).toContainText("בעזרת הרמז");
});

const v05Screenshots = () => `output/playwright/vocabulary/lost-found/${process.env.LOST_FOUND_WALKTHROUGH ?? "v05-final"}`;

test("a delivery freezes across overlays, blur and visibility, and early next removes it", async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 600 });
  await page.goto("/");
  await enter(page);
  const cards = page.locator(".lost-choice");
  const flight = page.locator(".lost-delivery");
  const transform = () => flight.evaluate(node => getComputedStyle(node).transform);
  const frozenTransform = () => flight.evaluate(async node => {
    await node.getAnimations()[0].ready;
    return getComputedStyle(node).transform;
  });
  await cards.first().click();
  await expect(page.locator(".lost-portrait > svg")).toHaveAttribute("data-delighted", "true");
  await expect.poll(() => flight.evaluate(node => Number(node.getAnimations()[0]?.currentTime))).toBeGreaterThan(80);
  await page.getByRole("button", { name: "הפסקה" }).evaluate(button => (button as HTMLElement).click());
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(flight).toHaveCSS("animation-play-state", "paused");
  const frozen = await frozenTransform();
  await page.screenshot({ path: `${v05Screenshots()}/1024-delivery-paused.png` });
  expect(await transform()).toBe(frozen);
  await page.getByRole("button", { name: "ממשיכים" }).evaluate(button => (button as HTMLElement).click());
  await expect.poll(transform).not.toBe(frozen);

  await page.evaluate(() => window.dispatchEvent(new Event("blur")));
  await expect(flight).toHaveCSS("animation-play-state", "paused");
  const blurred = await frozenTransform();
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", { configurable: true, value: true });
    document.dispatchEvent(new Event("visibilitychange"));
    window.dispatchEvent(new Event("focus"));
  });
  await expect(flight).toHaveCSS("animation-play-state", "paused");
  expect(await transform()).toBe(blurred);
  await page.evaluate(() => {
    Reflect.deleteProperty(document, "hidden");
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect(flight).toHaveCSS("animation-play-state", "running");
  await page.screenshot({ path: `${v05Screenshots()}/1024-delivery-midmotion.png` });
  await page.getByRole("button", { name: "עזרה" }).evaluate(button => (button as HTMLElement).click());
  await expect(flight).toHaveCSS("animation-play-state", "paused");
  await page.getByRole("button", { name: "ממשיכים" }).evaluate(button => (button as HTMLElement).click());
  await page.getByRole("button", { name: "לנוסע הבא" }).evaluate(button => (button as HTMLElement).click());
  await expect(flight).toHaveCount(0);
  await expect(page.locator(".lost-portrait > svg")).toHaveAttribute("data-delighted", "false");
  await cards.nth(lostCases[1].correct).click();
  await expect(flight).toBeVisible();
  await flight.evaluate(node => node.getAnimations()[0].finished);
  await expect(flight).toHaveCount(0);
  await expect(page.locator(".lost-received")).toBeVisible();
  await page.getByRole("button", { name: "לנוסע הבא" }).click();
  await cards.nth(lostCases[2].correct).click();
  await expect(flight).toBeVisible();
  await page.getByRole("button", { name: "למשחקונים" }).evaluate(button => (button as HTMLElement).click());
  await expect(flight).toHaveCount(0);
  await page.getByRole("button", { name: "מחלקת האבידות של פיצי" }).click();
  await page.getByRole("button", { name: "ממשיכים" }).click();
  await expect(flight).toHaveCount(0);
  await expect(page.locator(".lost-received")).toBeVisible();
});

test("reduced motion and reload show the settled handoff without replaying motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await enter(page);
  await page.locator(".lost-choice").first().click();
  await expect(page.locator(".lost-delivery")).toHaveCount(0);
  await expect(page.locator(".lost-received")).toBeVisible();
  await expect(page.locator(".lost-feedback")).toContainText("My scarf!");
  await page.reload();
  await enter(page);
  await page.getByRole("button", { name: "ממשיכים" }).click();
  await expect(page.locator(".lost-delivery")).toHaveCount(0);
  await expect(page.locator(".lost-received")).toBeVisible();
  await page.screenshot({ path: `${v05Screenshots()}/reduced-motion-settled.png` });
});

test("correction links only the actual mismatch to words and relevant artwork", async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 600 });
  await page.goto("/");
  await enter(page);
  const cards = page.locator(".lost-choice");
  const missed = page.locator(".lost-word[data-missed]");
  const message = page.locator(".lost-feedback");
  for (const [index, choice, kind, words, chosen] of [
    [0, 1, "detail", ["white", "stripes"], "צעיף עם נקודות"],
    [1, 0, "noun", ["bag"], "מעיל"],
    [2, 2, "color", ["yellow"], "מטרייה כחולה"],
  ] as const) {
    await cards.nth(choice).click();
    await expect(message).toContainText(`בחרת ${chosen}`);
    await expect(missed).toHaveText([...words]);
    const art = cards.nth(lostCases[index].correct).locator(`svg[data-highlight="${kind}"]`);
    await expect(art).toBeVisible();
    if (kind === "detail") await expect(art.locator(".lost-stripes")).toHaveCSS("stroke", "rgb(147, 61, 32)");
    await expect(page.locator(".lost-delivery")).toHaveCount(0);
    await page.screenshot({ path: `${v05Screenshots()}/1024-${kind}-correction.png` });
    await page.getByRole("button", { name: "לנוסע הבא" }).click();
  }
});

test("a v2 answer index remains untouched and does not answer v3", async ({ page }) => {
  const v2 = "flock-key-vocabulary-lost-found-v2";
  await page.goto("/");
  await page.evaluate(k => localStorage.setItem(k, '["answer:0","next","answer:0"]'), v2);
  await enter(page);
  await expect(page.getByText(/השמירה הקודמת נשארת/)).toBeVisible();
  await expect(page.locator(".lost-choice[data-result]")).toHaveCount(0);
  await page.locator(".lost-choice").nth(1).click();
  expect(await page.evaluate(k => localStorage.getItem(k), key)).toBe('["answer:1"]');
  expect(await page.evaluate(k => localStorage.getItem(k), v2)).toBe('["answer:0","next","answer:0"]');
});
