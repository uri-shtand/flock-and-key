import { expect, it } from "vitest";
import { lostCases, supportedDetails } from "../../src/content/lostFound";
import { explainLostMismatch, replayLostFound } from "../../src/typing/LostFound";

it("locks a first wrong answer immediately and permits continuing", () => {
  expect(replayLostFound(["answer:1"])).toMatchObject({
    answers: [{ slot: 1, correct: false, assisted: false }],
  });
  expect(replayLostFound(["answer:1", "answer:0"])).toBeNull();
  expect(replayLostFound(["answer:1", "next"])).toMatchObject({ index: 1 });
});

it("separates translation from guessing and records assistance on the first answer", () => {
  expect(replayLostFound(["word:0"])).toMatchObject({ translated: true, answers: [] });
  expect(replayLostFound(["word:0", "answer:1", "next"])).toMatchObject({
    index: 1, translated: false, answers: [{ slot: 1, correct: false, assisted: true }],
  });
  for (const events of [["next"], ["left", "give"], ["word:999"], ["word:0", "word:0"], ["answer:4"], [null]]) {
    expect(replayLostFound(events)).toBeNull();
  }
});

it("authors two short, fully translated clues and four combinations per visitor", () => {
  expect(lostCases).toHaveLength(6);
  expect(new Set(lostCases.map(item => item.correct)).size).toBe(4);
  for (const [index, item] of lostCases.entries()) {
    expect(item.sentences).toHaveLength(2);
    for (const sentence of item.sentences) {
      expect(sentence.length).toBeLessThanOrEqual(7);
      expect(sentence.every(([en, he]) => /^[A-Za-z]+$/.test(en) && /[א-ת]/.test(he))).toBe(true);
    }
    const color = item.sentences[0][3][0];
    expect(item.sentences[1].map(([word]) => word).join(" ")).toContain(item.why[1]);
    expect(item.options).toHaveLength(4);
    expect(new Set(item.options.map(option => option.label)).size).toBe(4);
    const intendedDetail = item.options[item.correct].detail;
    expect(item.options.filter(option => option.color === color)).toHaveLength(index ? 3 : 2);
    expect(item.options.filter(option => option.detail === intendedDetail)).toHaveLength(index ? 3 : 2);
    for (const option of item.options) expect(supportedDetails[option.shape]).toContain(option.detail);
    expect(item.options.filter(option => option.shape === item.shape && option.color === color && option.detail === intendedDetail)).toHaveLength(1);
    expect(item.options.findIndex(option => option.shape === item.shape && option.color === color && option.detail === intendedDetail)).toBe(item.correct);
  }
});

it("keeps every first answer at round completion and rejects actions beyond it", () => {
  const events = lostCases.flatMap(item => ["word:0", `answer:${item.correct}`, "next"]);
  expect(replayLostFound(events)).toMatchObject({
    index: lostCases.length,
    answers: lostCases.map(item => ({ slot: item.correct, correct: true, assisted: true })),
  });
  expect(replayLostFound([...events, "answer:0"])).toBeNull();
  expect(replayLostFound(["answer:0", "word:0"])).toBeNull();
});

it("requires the noun when color and detail agree after the first visitor", () => {
  for (const item of lostCases.slice(1)) {
    const target = item.options[item.correct];
    expect(item.options.filter(option => option.shape !== target.shape && option.color === target.color && option.detail === target.detail)).toHaveLength(1);
    expect(item.options.filter(option => option.shape === target.shape && option.color !== target.color && option.detail === target.detail)).toHaveLength(1);
    expect(item.options.filter(option => option.shape === target.shape && option.color === target.color && option.detail !== target.detail)).toHaveLength(1);
  }
});

it("identifies and explains the chosen noun, color or detail independently", () => {
  const bag = lostCases[1];
  const scarf = lostCases[0];
  const stripes = { kind: "detail", english: "white stripes", hebrew: "פסים לבנים" };
  expect(explainLostMismatch(bag, 0)).toEqual({ chosen: "מעיל", clues: [{ kind: "noun", english: "bag", hebrew: "תיק" }] });
  expect(explainLostMismatch(bag, 1)).toEqual({ chosen: "תיק סגול", clues: [{ kind: "color", english: "green", hebrew: "ירוק" }] });
  expect(explainLostMismatch(scarf, 1)).toEqual({ chosen: "צעיף עם נקודות לבנות", clues: [stripes] });
  expect(explainLostMismatch(scarf, 2)).toEqual({
    chosen: "צעיף כתום עם נקודות לבנות",
    clues: [{ kind: "color", english: "blue", hebrew: "כחול" }, stripes],
  });
  expect(explainLostMismatch(bag, bag.correct)).toBeNull();
});
