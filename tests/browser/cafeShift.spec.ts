import { expect, test, type Page } from "@playwright/test";

type CafeMediaWindow = Window & { playedCafeMedia?: Map<HTMLMediaElement, string> };

const title = "המשמרת בבית הקפה";
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
async function enter(page: Page) {
  await button(page, "משחקונים").click();
  await button(page, title).click();
}

test("reads an English ticket and corrects an exact order without losing work", async ({ page }) => {
  await page.goto("/");
  await enter(page);
  await expect(page.locator(".cafe-ticket")).toContainText("only cheese");
  await expect(page.getByRole("group", { name: "מצרכים" }).getByRole("button")).toHaveCount(10);
  await button(page, "גבינה · cheese").focus();
  await page.keyboard.press("Enter");
  const cheese = button(page, "גבינה · cheese");
  await expect(cheese).toHaveAccessibleName("גבינה · cheese");
  await expect(cheese).toHaveAttribute("aria-pressed", "true");
  await expect(cheese).toContainText("✓");
  await expect(page.locator(".cafe-feedback")).toContainText("לכל הכריך");
  await expect(prep(page)).toHaveText("לא קלוי · כריך שלם");
  await button(page, "אבוקדו · avocado").click();
  await button(page, "להגיש למיה").click();
  await expect(page.getByRole("status")).toContainText("בלי אבוקדו");
  await expect(button(page, "גבינה · cheese")).toHaveAttribute("aria-pressed", "true");
  await button(page, "אבוקדו · avocado").click();
  await button(page, "להגיש למיה").click();
  await expect(page.getByRole("status")).toContainText("לוקחת ביס");
});

const sizes = [[1024, 600], [1280, 720], [1440, 900]] as const;
const saveKey = "flock-key-vocabulary-cafe-shift-v2";
const oldKey = "flock-key-vocabulary-cafe-shift-v1";
const folder = `output/playwright/vocabulary/cafe-shift/${process.env.CAFE_WALKTHROUGH || "round2"}`;
const pane = ".cafe";
const prep = (page: Page) => page.getByRole("group", { name: "מצב ההכנה" });

async function capture(page: Page, label: string) {
  const violations = await page.evaluate(selector => {
    const root = document.documentElement;
    const dialog = document.querySelector("dialog[open]");
    const area = dialog ?? document.querySelector(selector);
    const problems: string[] = [];
    if (!area) return ["Missing Café Shift panel"];
    if (root.scrollHeight > innerHeight || root.scrollWidth > innerWidth) {
      problems.push(`Page ${root.scrollWidth}×${root.scrollHeight} exceeds ${innerWidth}×${innerHeight}`);
    }
    if (dialog) {
      const bounds = dialog.getBoundingClientRect();
      if (bounds.left < 0 || bounds.top < 0 || bounds.right > innerWidth || bounds.bottom > innerHeight) problems.push("Dialog outside viewport");
      if (dialog.scrollHeight > dialog.clientHeight || dialog.scrollWidth > dialog.clientWidth) problems.push("Dialog content overflows");
    }
    const checks = ".cafe-preparation, .cafe-portion-labels span, button, .cafe-ticket p, .cafe-sandwich, .cafe-feedback, .cafe-summary li, .cafe-glossary div, [role=alert]";
    for (const element of area.querySelectorAll(checks)) {
      const box = element.getBoundingClientRect();
      if (!box.width || element.closest("dialog:not([open])")) continue;
      const name = element.getAttribute("aria-label") || element.textContent?.trim() || element.className;
      if (box.left < -1 || box.top < -1 || box.right > innerWidth + 1 || box.bottom > innerHeight + 1) problems.push(`Offscreen: ${name}`);
      if (element instanceof HTMLButtonElement) {
        if (box.height < 42 || box.width < 42) problems.push(`Small target: ${name}`);
        if (!element.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2))) problems.push(`Covered: ${name}`);
      }
      for (let parent = element.parentElement; parent; parent = parent.parentElement) {
        const bounds = parent.getBoundingClientRect();
        const style = getComputedStyle(parent);
        const clips = /hidden|clip|auto|scroll/;
        if (clips.test(style.overflowX) && (box.left < bounds.left - 1 || box.right > bounds.right + 1)) problems.push(`Horizontally clipped: ${name}`);
        if (clips.test(style.overflowY) && (box.top < bounds.top - 1 || box.bottom > bounds.bottom + 1)) problems.push(`Vertically clipped: ${name}`);
        // A modal in the top layer escapes clipping by its DOM ancestors.
        if (parent.matches("dialog:modal")) break;
      }
    }
    return problems;
  }, pane);
  await page.screenshot({ path: `${folder}/${page.viewportSize()!.width}-${label}.png`, animations: "disabled" });
  expect(violations, `Layout at ${label}`).toEqual([]);
}

const recipes = [
  ["מיה", ["גבינה · cheese"]], ["יואב", ["גבינה · cheese"], false, true],
  ["נטע", ["עגבנייה · tomato", "חסה · lettuce"]], ["סמיר", ["ביצה · egg", "מלפפון · cucumber"]],
  ["אלה", ["פטרייה · mushroom", "גבינה · cheese"], true], ["ליאם", ["אבוקדו · avocado", "פלפל · pepper"]],
  ["רוני", ["בצל · onion", "זיתים · olives"], true], ["תמר", ["ביצה · egg", "חסה · lettuce", "אבוקדו · avocado"]],
  ["אמיר", ["גבינה · cheese", "פלפל · pepper", "מלפפון · cucumber"], false, true],
  ["גאיה", ["עגבנייה · tomato", "פטרייה · mushroom"], true],
  ["עדי", ["זיתים · olives", "חסה · lettuce", "בצל · onion"], false, true],
  ["נור", ["אבוקדו · avocado", "ביצה · egg", "פלפל · pepper"], true, true],
] as const;

for (const [width, height] of sizes) {
  test(`plays and captures all twelve orders at ${width}×${height}`, async ({ page }) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width, height });
    const errors: string[] = [];
    page.on("pageerror", error => errors.push(error.message));
    page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
    await page.addInitScript(key => localStorage.setItem(key, '["cheese","serve","next"]'), oldKey);
    await page.goto("/");
    await enter(page);
    await expect(page.getByRole("alert")).toContainText("השמירה הקודמת נשארה");
    const press = (name: string) => button(page, name).click();
    const status = page.locator(".cafe-feedback").getByRole("status");
    await capture(page, "opening-with-warning");
    for (const [index, [name, ingredients, toast, split]] of recipes.entries()) {
      await expect(page.locator(".cafe-chapter")).toHaveAttribute("data-wave", String(Math.floor(index / 4)));
      await expect(page.locator(".cafe-ticket h2")).toHaveText(name);
      for (const item of ingredients) await press(item);
      if (index === 0) {
        await press("עגבנייה · tomato");
        await press("להגיש למיה");
        await expect(status).toContainText("בלי עגבנייה");
        await capture(page, "correction");
        await press("עגבנייה · tomato");
      }
      if (index === 8) {
        // This ticket allows extras. Use the same loaded sandwich for all four captures.
        await press("עגבנייה · tomato");
        await capture(page, "loaded");
        await press("קלייה");
        await expect(prep(page)).toHaveText("קלוי · כריך שלם");
        await capture(page, "loaded-toasted");
      }
      if (toast) await press("קלייה");
      if (split) {
        await press("לחלק לשניים");
        await expect(prep(page)).toContainText("שני חצאים");
        const half = width === 1280 ? 1 : 2;
        if (index === 8) await capture(page, "loaded-split");
        if (index === 1) await capture(page, "split");
        await button(page, `לארוז חצי ${half}`).focus();
        await page.keyboard.press("Enter");
        await expect(button(page, "לפתוח אריזה")).toBeFocused();
        await expect(button(page, ingredients[0])).toBeDisabled();
        await expect(status).toContainText("פתחו את האריזה");
        await expect(prep(page)).toContainText(`חצי ${half} ארוז`);
        if (index === 8) await capture(page, "loaded-packed");
        if (index === 1) {
          await page.reload();
          await enter(page);
          await expect(page.getByRole("dialog", { name: "הפסקה" })).toBeVisible();
          await capture(page, "resume");
          await page.keyboard.press("Enter");
          await expect(page.locator(".cafe-ticket h2")).toBeFocused();
          await expect(button(page, "לפתוח אריזה")).toBeVisible();
          await press("לפתוח אריזה");
          await press("לחבר חצאים");
          await expect(button(page, ingredients[0])).toHaveAttribute("aria-pressed", "true");
          await press("לחלק לשניים");
          await press(`לארוז חצי ${half}`);
        }
      }
      if (index === 2) {
        await press("עזרה");
        await expect(page.getByRole("dialog")).toContainText("חצי לאריזה להמשך");
        await capture(page, "help");
        await page.keyboard.press("Escape");
        await expect(button(page, "עזרה")).toBeFocused();
        await press("הפסקה");
        await capture(page, "pause");
        await press("ממשיכים");
      }
      if ([4, 8].includes(index)) await capture(page, `wave-${Math.floor(index / 4) + 1}-prep`);
      await press(`להגיש ל${name}`);
      const next = index === 11 ? "לסיכום המשמרת" : "ההזמנה הבאה";
      await expect(button(page, next), `Order ${index + 1} must reach served state`).toBeVisible();
      await capture(page, `served-${String(index + 1).padStart(2, "0")}`);
      await press(next);
    }
    await expect(page.getByRole("heading", { name: "המשמרת הסתיימה" })).toBeFocused();
    await expect(page.locator(".cafe-summary li")).toHaveCount(12);
    await expect(page.locator(".cafe-summary")).toContainText("נעזרתם בעזרה ב־1");
    await capture(page, "summary");
    await press("למשחקונים");
    await expect(page.getByRole("heading", { name: "משחקונים בתחנה" })).toBeVisible();
    await expect(page.getByTestId("balance")).toContainText("0");
    expect(errors).toEqual([]);
  });
}

test("demonstration is free, translated and recorded as support", async ({ page }) => {
  await page.goto("/");
  await enter(page);
  await button(page, "עזרה").click();
  await expect(page.getByRole("dialog")).toContainText("אבוקדו");
  await expect(page.getByRole("dialog")).toContainText("only");
  await button(page, "הדגימו את המנה").click();
  await expect(button(page, "גבינה · cheese")).toHaveAttribute("aria-pressed", "true");
  await button(page, "להגיש למיה").click();
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)!), saveKey)).toEqual(["help", "show", "serve"]);
});

test("keeps v1 isolated and warns while opening a new shift", async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 600 });
  await page.addInitScript(key => localStorage.setItem(key, '["cheese","serve","next"]'), oldKey);
  await page.goto("/");
  await enter(page);
  await expect(page.getByRole("alert")).toContainText("השמירה הקודמת נשארה");
  await capture(page, "v1-notice");
  await expect(page.locator(".cafe-ticket h2")).toHaveText("מיה");
  await button(page, "גבינה · cheese").click();
  expect(await page.evaluate(key => localStorage.getItem(key), oldKey)).toBe('["cheese","serve","next"]');
});

test("rejects a corrupt v2 replay and saves subsequent legal actions", async ({ page }) => {
  await page.addInitScript(key => localStorage.setItem(key, '["pack-two","next"]'), saveKey);
  await page.goto("/");
  await enter(page);
  await expect(page.getByRole("alert")).toContainText("לא התאימה");
  await button(page, "גבינה · cheese").click();
  expect(await page.evaluate(key => localStorage.getItem(key), saveKey)).toBe('["cheese"]');
});

test("allows live play when browser storage denies café writes and reads", async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 600 });
  await page.addInitScript(key => {
    const { getItem, setItem } = Storage.prototype;
    Storage.prototype.getItem = function(name) {
      if (name === key) throw new DOMException("Test denied", "SecurityError");
      return getItem.call(this, name);
    };
    Storage.prototype.setItem = function(name, value) {
      if (name === key) throw new DOMException("Test denied", "SecurityError");
      return setItem.call(this, name, value);
    };
  }, saveKey);
  await page.goto("/");
  await enter(page);
  await expect(page.getByRole("alert")).toContainText("אינה זמינה");
  await button(page, "גבינה · cheese").click();
  await button(page, "להגיש למיה").click();
  await expect(button(page, "ההזמנה הבאה")).toBeVisible();
  await capture(page, "denied-storage");
});

test("adopts a newer save without appending a stale click", async ({ page }) => {
  await page.goto("/");
  await enter(page);
  await page.evaluate(key => {
    localStorage.setItem(key, '["cheese","serve","next"]');
    // Act before any storage event could be delivered to this rendered order.
    document.querySelector<HTMLButtonElement>('button[aria-label="אבוקדו · avocado"]')!.click();
  }, saveKey);
  await expect(page.locator(".cafe-ticket h2")).toHaveText("יואב");
  await expect(button(page, "אבוקדו · avocado")).toHaveAttribute("aria-pressed", "false");
  expect(await page.evaluate(key => localStorage.getItem(key), saveKey)).toBe('["cheese","serve","next"]');
});

test("plays audio after a gesture and suspends it on help, pause, blur, hide and exit", async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLMediaElement.prototype.play;
    const playing = new Map<HTMLMediaElement, string>();
    Object.defineProperty(window, "playedCafeMedia", { value: playing });
    HTMLMediaElement.prototype.play = function() {
      if (!playing.has(this)) playing.set(this, this.src);
      // Give the short real cue enough time for a second user gesture.
      if (this.src.includes("cafe-shift-add")) this.playbackRate = .25;
      return original.call(this);
    };
  });
  await page.goto("/");
  // Start the shared player so entry must actually suspend it.
  await button(page, "מוזיקה כבויה").click();
  await enter(page);
  const player = page.getByTestId("cafe-music");
  const current = () => player.evaluate((audio: HTMLAudioElement) => audio.currentTime);
  const paused = () => player.evaluate((audio: HTMLAudioElement) => audio.paused);
  const playing = async () => {
    const start = await current();
    await expect.poll(current).toBeGreaterThan(start);
  };
  const stopped = async () => {
    await expect.poll(paused).toBe(true);
    const time = await current();
    await page.evaluate(() => new Promise(resolve => setTimeout(resolve, 130)));
    expect(await current()).toBe(time);
  };
  await button(page, "גבינה · cheese").click();
  // Slow the event animation only in this test so the pause click lands mid-action.
  await page.evaluate(() => {
    const animation = document.querySelector(".cafe-settle")?.getAnimations()[0];
    if (!animation) throw new Error("No topping animation to freeze");
    animation.updatePlaybackRate(.05);
  });
  await playing();
  await button(page, "הפסקה").click();
  const progress = () => page.locator(".cafe-settle").evaluate(node => node.getAnimations()[0].currentTime);
  await expect.poll(() => page.locator(".cafe-settle").evaluate(node => node.getAnimations()[0].playState)).toBe("paused");
  await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
  const time = await progress();
  await stopped();
  expect(await progress()).toBe(time);
  await button(page, "ממשיכים").click();
  await expect.poll(async () => Number(await progress())).toBeGreaterThan(Number(time));
  const cueState = () => page.evaluate(() => {
    const { playedCafeMedia } = window as CafeMediaWindow;
    if (!playedCafeMedia) throw new Error("Media instrumentation unavailable");
    const cue = [...playedCafeMedia].find(([, src]) => src.includes("cafe-shift-add"))?.[0];
    return { paused: cue?.paused, time: cue?.currentTime ?? 0,
      sharedPlaying: [...playedCafeMedia].some(([audio, src]) => !src.includes("cafe-shift") && !audio.paused) };
  });
  await expect.poll(async () => (await cueState()).sharedPlaying).toBe(false);
  for (const overlay of ["עזרה", "הפסקה"]) {
    await button(page, overlay).click();
    await stopped();
    await button(page, "ממשיכים").click();
    await playing();
  }
  await page.evaluate(() => window.dispatchEvent(new Event("blur")));
  await stopped();
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  await playing();
  for (const hidden of [true, false]) {
    await page.evaluate(value => {
      Object.defineProperty(document, "hidden", { configurable: true, value });
      document.dispatchEvent(new Event("visibilitychange"));
    }, hidden);
    if (hidden) await stopped();
    else await playing();
  }
  const tomato = button(page, "עגבנייה · tomato");
  await tomato.click();
  await expect.poll(async () => (await cueState()).time).toBeGreaterThan(0);
  await expect.poll(async () => (await cueState()).paused).toBe(false);
  await button(page, "צלילים").click();
  expect(await page.evaluate(() => localStorage.getItem("flock-key-cafe-shift-effects"))).toBe("off");
  const mutedCue = await cueState();
  expect(mutedCue.paused).toBe(true);
  await playing();
  await tomato.click();
  await tomato.click();
  expect(await cueState()).toEqual(mutedCue);
  await button(page, "מוזיקה").click();
  await stopped();
  await expect(button(page, "צלילים")).toHaveAttribute("aria-pressed", "false");
  await button(page, "צלילים").click();
  await tomato.click();
  await tomato.click();
  await expect.poll(async () => (await cueState()).paused).toBe(false);
  await stopped();
  await expect(button(page, "צלילים")).toHaveAttribute("aria-pressed", "true");
  await button(page, "מוזיקה").click();
  await playing();
  await tomato.click();
  await tomato.click();
  await expect.poll(async () => (await cueState()).paused).toBe(false);
  await button(page, "למשחקונים").click();
  await expect.poll(() => page.evaluate(() => {
    const { playedCafeMedia } = window as CafeMediaWindow;
    if (!playedCafeMedia) throw new Error("Media instrumentation unavailable");
    const media = [...playedCafeMedia].filter(([, src]) => src.includes("cafe-shift"));
    const effects = media.filter(([, src]) => !src.includes("cafe-shift-loop"));
    return effects.length > 0 && media.every(([audio]) => audio.paused)
      && effects.every(([audio]) => !audio.hasAttribute("src"));
  })).toBe(true);
  await button(page, title).click();
  await button(page, "ממשיכים").click();
  await expect(button(page, "צלילים")).toHaveAttribute("aria-pressed", "true");
  await expect(button(page, "מוזיקה")).toHaveAttribute("aria-pressed", "true");
});

test("reduced motion and rejected audio leave serving functional", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    HTMLMediaElement.prototype.play = () => Promise.reject(new DOMException("Test rejection", "NotAllowedError"));
  });
  await page.goto("/");
  await enter(page);
  await button(page, "מוזיקה").click();
  await button(page, "גבינה · cheese").click();
  expect(await page.locator(".cafe-settle").evaluate(node => getComputedStyle(node).animationName)).toBe("none");
  await button(page, "להגיש למיה").click();
  await expect(button(page, "ההזמנה הבאה")).toBeVisible();
  expect(errors).toEqual([]);
});
