import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, expect, it, vi } from "vitest";
import { CafeShift } from "../../src/app/vocabulary/CafeShift";
import { SandwichArt } from "../../src/app/vocabulary/CafeArt";
import { replayCafe } from "../../src/typing/CafeShift";

afterEach(() => vi.unstubAllGlobals());

it("shows preparation separately from the order and marks selected pantry items", () => {
  const events = ["cheese", "serve", "next", "cheese", "toast", "split", "pack-two"];
  vi.stubGlobal("document", { hasFocus: () => true, hidden: false });
  vi.stubGlobal("localStorage", { getItem: () => JSON.stringify(events) });
  const html = renderToStaticMarkup(createElement(CafeShift, { exit() {}, music: false, toggleMusic() {} }));
  expect(html).toContain('aria-label="מצב ההכנה">קלוי · חצי 2 ארוז');
  expect(html).toMatch(/aria-label="גבינה · cheese"[^>]*aria-pressed="true"[^>]*>.*?<span class="cafe-selected" aria-hidden="true">✓<\/span><\/button>/);
  expect(html.match(/class="cafe-tool-icon"/g)).toHaveLength(3);
});

it("renders continuous filling placements across the cut and restores them when unpacked", () => {
  const events = ["cheese", "serve", "next", "cheese", "tomato", "cucumber", "split"];
  const render = (...tail: string[]) => renderToStaticMarkup(createElement(SandwichArt, { state: replayCafe([...events, ...tail])!, motion: null }));
  const pieces = (html: string, ingredient: string) =>
    [...html.matchAll(new RegExp('data-filling="' + ingredient + '" transform="([^"]+)"', "g"))].map(match => match[1]);
  const split = render();
  for (const [ingredient, count] of [["cheese", 1], ["tomato", 4], ["cucumber", 5]] as const) {
    const firstHalf = pieces(split, ingredient).slice(0, count);
    expect(new Set(firstHalf).size).toBe(count);
    expect(pieces(split, ingredient)).toEqual([...firstHalf, ...firstHalf]);
    expect(pieces(render("pack-two"), ingredient)).toEqual(firstHalf);
    expect(pieces(render("pack-two", "unpack"), ingredient)).toEqual([...firstHalf, ...firstHalf]);
  }
});
