const colors = {
  blue: ["#3876a7", "כחול", "כחולה"],
  orange: ["#ce6034", "כתום", "כתומה"],
  green: ["#348176", "ירוק", "ירוקה"],
  purple: ["#805798", "סגול", "סגולה"],
  red: ["#ba464c", "אדום", "אדומה"],
  yellow: ["#e8ad39", "צהוב", "צהובה"],
} as const;

export type Shape = keyof typeof shapes;
const shapes = {
  scarf: ["צעיף", 1],
  bag: ["תיק", 1],
  umbrella: ["מטרייה", 2],
  hat: ["כובע", 1],
  bottle: ["בקבוק", 1],
  boot: ["מגף", 1],
  jacket: ["מעיל", 1],
  cane: ["מקל הליכה", 1],
  mug: ["ספל", 1],
} as const;
const details = {
  stripes: "עם פסים לבנים", dots: "עם נקודות לבנות",
  round: "עם כיס עגול", square: "עם כיס מרובע",
  curved: "עם ידית מעוגלת", straight: "עם ידית ישרה",
  star: "עם כוכב", heart: "עם לב",
  handle: "עם ידית בצד", noHandle: "בלי ידית בצד",
  buckle: "עם אבזם", laces: "עם שרוכים",
} as const;

export type Detail = keyof typeof details;
export const supportedDetails = {
  scarf: ["stripes", "dots"], bag: ["round", "square", "star", "buckle"],
  umbrella: ["curved", "straight"], hat: ["star", "heart"], bottle: ["handle", "noHandle"],
  boot: ["buckle", "laces"], jacket: ["round"], cane: ["curved"], mug: ["handle"],
} satisfies Record<Shape, Detail[]>;

export type Color = keyof typeof colors;
export type ClueWord = readonly [english: string, hebrew: string];

function words(...tokens: ClueWord[]) {
  return tokens;
}

function visitor(
  person: string, shape: Shape, noun: ClueWord, palette: readonly [Color, Color],
  features: readonly [Detail, Detail], clue: ClueWord[], order: readonly [number, number, number, number],
  why: readonly [string, string, string], outcome: string, reply: ClueWord, contrast?: Shape,
) {
  const [, gender] = shapes[shape];
  return {
    person, shape, outcome, reply, why,
    sentences: [words(["I", "אני"], ["lost", "איבדתי"], ["my", "שלי"], [palette[0], colors[palette[0]][gender]], noun), clue],
    options: order.map(combination => {
      const optionShape = combination === 3 ? contrast ?? shape : shape;
      const color = palette[combination >= 2 && optionShape === shape ? 1 : 0];
      const detail = features[optionShape === shape ? combination % 2 : 0];
      const [optionName, optionGender] = shapes[optionShape];
      return {
        shape: optionShape, color, detail, fill: colors[color][0],
        noun: optionName, colorName: colors[color][optionGender], feature: details[detail],
        label: `${optionName} ${colors[color][optionGender]} ${details[detail]}`,
      };
    }),
    correct: order.indexOf(0),
  };
}

export const lostCases = [
  visitor("מיה", "scarf", ["scarf", "צעיף"], ["blue", "orange"], ["stripes", "dots"],
    words(["It", "הצעיף"], ["has", "יש לו"], ["white", "לבנים"], ["stripes", "פסים"]),
    [0, 1, 3, 2], ["צעיף כחול", "white stripes", "פסים לבנים"], "מיה כורכת את הצעיף. עכשיו נעים לקרוא ליד החלון.", ["My scarf! Thank you!", "הצעיף שלי! תודה!"]),
  visitor("יואב", "bag", ["bag", "תיק"], ["green", "purple"], ["round", "square"],
    words(["It", "התיק"], ["has", "יש לו"], ["a", "כאן מציין כיס אחד"], ["round", "עגול"], ["pocket", "כיס"]),
    [3, 2, 0, 1], ["תיק ירוק", "round pocket", "כיס עגול"], "יואב מחזיר את כרטיס הרכבת לכיס העגול.", ["My ticket fits right here. Thanks!", "הכרטיס שלי נכנס בדיוק כאן. תודה!"], "jacket"),
  visitor("נטע", "umbrella", ["umbrella", "מטרייה"], ["yellow", "blue"], ["curved", "straight"],
    words(["It", "המטרייה"], ["has", "יש לה"], ["a", "כאן מציין ידית אחת"], ["curved", "מעוגלת"], ["handle", "ידית"]),
    [1, 0, 2, 3], ["מטרייה צהובה", "curved handle", "ידית מעוגלת"], "נטע פותחת את המטרייה. יש מקום גם לפיצי.", ["Room for two! Thank you!", "יש מקום לשניים! תודה!"], "cane"),
  visitor("סמי", "hat", ["hat", "כובע"], ["purple", "green"], ["star", "heart"],
    words(["There", "יחד עם is: יש"], ["is", "יחד עם There: יש"], ["a", "כאן מציין כוכב אחד"], ["star", "כוכב"], ["on", "על"], ["it", "הכובע"]),
    [2, 3, 1, 0], ["כובע סגול", "star", "כוכב"], "סמי מטה את הכובע. הכוכב מוכן להופיע.", ["The star of the show! Thanks!", "הכוכב של ההופעה! תודה!"], "bag"),
  visitor("עלמה", "bottle", ["bottle", "בקבוק"], ["red", "blue"], ["handle", "noHandle"],
    words(["It", "הבקבוק"], ["has", "יש לו"], ["a", "כאן מציין ידית אחת"], ["side", "בצד"], ["handle", "ידית"]),
    [1, 2, 3, 0], ["בקבוק אדום", "side handle", "ידית בצד"], "עלמה אוחזת בידית ומביאה מים לכלב שלה.", ["Water for my dog. Thank you!", "מים לכלב שלי. תודה!"], "mug"),
  visitor("רוני", "boot", ["boot", "מגף"], ["orange", "purple"], ["buckle", "laces"],
    words(["It", "המגף"], ["has", "יש לו"], ["a", "כאן מציין אבזם אחד"], ["buckle", "אבזם"]),
    [3, 0, 2, 1], ["מגף כתום", "buckle", "אבזם"], "רוני סוגר את האבזם. עכשיו אפשר לקפוץ בשלוליות!", ["Puddles, here I come! Thanks!", "שלוליות, אני בדרך! תודה!"], "bag"),
];
