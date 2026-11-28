import { expect, it } from "vitest";
import { replayCafe } from "../../src/typing/CafeShift";

it("keeps valid ingredients when the customer sends a sandwich back", () => {
  expect(replayCafe(["cheese", "tomato", "serve"])).toMatchObject({ ingredients: ["cheese", "tomato"], feedback: "remove:tomato" });
  expect(replayCafe(["cheese", "tomato", "serve", "tomato", "serve"])).toMatchObject({ served: true, wrong: 1 });
});

it("accepts either half after packing and requires unpacking before joining", () => {
  const orderTwo = ["cheese", "serve", "next", "cheese", "split"];
  for (const half of ["pack-one", "pack-two"]) {
    expect(replayCafe([...orderTwo, half, "serve"])).toMatchObject({ served: true, wrong: 0 });
    expect(replayCafe([...orderTwo, half, "join"])).toBeNull();
    expect(replayCafe([...orderTwo, half, "unpack", "join"])).toMatchObject({ split: false, packed: null, ingredients: ["cheese"] });
  }
  expect(replayCafe(["pack-one"])).toBeNull();
  expect(replayCafe(["show", "serve", "serve"])).toBeNull();
  expect(replayCafe(["show", "serve"])).toMatchObject({ supported: true, served: true });
});

it("distinguishes requested ingredients from extras on an exact order", () => {
  expect(replayCafe(["cheese", "avocado", "serve"])).toMatchObject({ feedback: "remove:avocado", ingredients: ["cheese", "avocado"] });
});

it("rejects oversized histories while preserving a way to finish after many edits", () => {
  const edits = Array.from({ length: 256 }, () => "cheese");
  expect(replayCafe([...edits, "cheese"])).toBeNull();
  expect(replayCafe([...edits, "show", "serve", "next"])).toMatchObject({ index: 1 });
  expect(replayCafe(Array(3200).fill("cheese"))).toBeNull();
});

it("honors allowed extras, exclusions and toast in different orders", () => {
  const lunch = Array.from({ length: 4 }, () => ["show", "serve", "next"]).flat();
  expect(replayCafe([...lunch, "mushroom", "cheese", "serve"])).toMatchObject({ feedback: "toast" });
  expect(replayCafe([...lunch, "mushroom", "cheese", "toast", "serve"])).toMatchObject({ served: true, wrong: 0 });
  const liam = [...lunch, "show", "serve", "next", "avocado", "pepper", "cheese"];
  expect(replayCafe([...liam, "serve"])).toMatchObject({ served: true });
  expect(replayCafe([...liam, "olives", "serve"])).toMatchObject({ feedback: "remove:olives" });
});

it("rejects malformed events and edits to packed, served or completed dishes", () => {
  const packed = ["cheese", "serve", "next", "cheese", "split", "pack-two"];
  for (const events of [
    null, {}, "cheese", [null], [{ action: "cheese" }], ["__proto__"], ["next"], ["join"], ["unpack"],
    [...packed, "tomato"], [...packed, "toast"], [...packed, "split"], [...packed, "pack-one"],
    [...packed, "serve", "cheese"], [...packed, "serve", "show"],
    [...Array.from({ length: 12 }, () => ["show", "serve", "next"]).flat(), "next"],
  ]) expect(replayCafe(events)).toBeNull();
});

it("completes every authored dish with actual preparation and records support separately", async () => {
  const { cafeIngredients, cafeOrders } = await import("../../src/content/cafeShift");
  const events: string[] = [];
  expect(new Set(cafeOrders.map(order => order.request)).size).toBe(12);
  expect(new Set(cafeOrders.map(order => order.name)).size).toBe(12);
  expect(new Set(cafeOrders.flatMap(order => order.needs))).toEqual(new Set(cafeIngredients));
  for (const [index, order] of cafeOrders.entries()) {
    if (index === 1) events.push("help");
    events.push(...order.needs);
    if (order.toast) events.push("toast");
    if (order.split) events.push("split", index % 2 ? "pack-one" : "pack-two");
    events.push("serve");
    expect(replayCafe(events)).toMatchObject({ index, served: true, wrong: 0, supported: index === 1 });
    events.push("next");
  }
  expect(replayCafe(events)).toMatchObject({ index: 12 });
  expect(replayCafe(events)?.receipts.filter(dish => dish.supported)).toHaveLength(1);
});
