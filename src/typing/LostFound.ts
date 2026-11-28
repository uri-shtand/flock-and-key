import { lostCases } from "../content/lostFound";

type Answer = { slot: number; correct: boolean; assisted: boolean };
export type LostAction = `answer:${number}` | `word:${number}` | "next";

export function replayLostFound(events: unknown) {
  if (!Array.isArray(events) || events.length > lostCases.length * 3) return null;
  let index = 0;
  let translated = false;
  const answers: Answer[] = [];
  for (const event of events) {
    const item = lostCases[index];
    if (!item || typeof event !== "string") return null;
    const answered = answers.length > index;
    if (event === "next" && answered) {
      index++;
      translated = false;
    } else if (!answered && !translated && /^word:(0|[1-9][0-9]?)$/.test(event) &&
      Number(event.slice(5)) < item.sentences.flat().length) {
      translated = true;
    } else if (!answered && /^answer:[0-3]$/.test(event)) {
      const slot = Number(event.slice(7));
      answers.push({ slot, correct: slot === item.correct, assisted: translated });
    } else {
      return null;
    }
  }
  return { index, answers, translated };
}

export type LostClueKind = "noun" | "color" | "detail";

export function explainLostMismatch(item: typeof lostCases[number], slot: number) {
  const target = item.options[item.correct];
  const chosen = item.options[slot];
  if (!chosen || slot === item.correct) return null;
  const [, , , color, noun] = item.sentences[0];
  const clues: { kind: LostClueKind; english: string; hebrew: string }[] = [];
  if (chosen.shape !== target.shape) {
    clues.push({ kind: "noun", english: noun[0], hebrew: noun[1] });
    return { chosen: chosen.noun, clues };
  }
  const wrongColor = chosen.color !== target.color;
  const wrongDetail = chosen.detail !== target.detail;
  if (wrongColor) clues.push({ kind: "color", english: color[0], hebrew: color[1] });
  if (wrongDetail) clues.push({ kind: "detail", english: item.why[1], hebrew: item.why[2] });
  return {
    chosen: [chosen.noun, wrongColor && chosen.colorName, wrongDetail && chosen.feature].filter(Boolean).join(" "),
    clues,
  };
}
