export const cafePantry = {
  cheese: "גבינה", tomato: "עגבנייה", lettuce: "חסה", cucumber: "מלפפון", egg: "ביצה",
  mushroom: "פטרייה", onion: "בצל", olives: "זיתים", avocado: "אבוקדו", pepper: "פלפל",
} as const;

export type Ingredient = keyof typeof cafePantry;
export const cafeIngredients = Object.keys(cafePantry) as Ingredient[];

export type CafeOrder = {
  name: string;
  request: string;
  needs: readonly Ingredient[];
  excludes?: readonly Ingredient[];
  exact?: boolean;
  toast?: boolean;
  split?: boolean;
  outcome: string;
};

export const cafeWaves = ["פתיחת הבוקר", "הפסקת הצהריים", "הזמנות לדרך"];

export const cafeOrders: readonly CafeOrder[] = [
  { name: "מיה", request: "A sandwich with only cheese, please.", needs: ["cheese"], exact: true, outcome: "מיה מסמנת את העמוד בספר ולוקחת ביס." },
  { name: "יואב", request: "A cheese sandwich without tomato. Half for now and half for later, please.", needs: ["cheese"], excludes: ["tomato"], split: true, outcome: "יואב מכניס את החצי הארוז לתיק הטיול." },
  { name: "נטע", request: "A sandwich with tomato and lettuce, please.", needs: ["tomato", "lettuce"], outcome: "נטע מפנה ליד המפה מקום לצלחת." },
  { name: "סמיר", request: "An egg and cucumber sandwich without onion, please.", needs: ["egg", "cucumber"], excludes: ["onion"], outcome: "סמיר מוצא על המפית מקום לצייר ציפור." },
  { name: "אלה", request: "A toasted sandwich with only mushroom and cheese, please.", needs: ["mushroom", "cheese"], exact: true, toast: true, outcome: "אלה מחייכת כשהלחם משמיע קראנץ׳." },
  { name: "ליאם", request: "A sandwich with avocado and pepper, please. No olives.", needs: ["avocado", "pepper"], excludes: ["olives"], outcome: "ליאם חוזר לשולחן עם הצלחת ועם משחק הקלפים." },
  { name: "רוני", request: "A toasted sandwich with onion and olives, please. No pepper.", needs: ["onion", "olives"], excludes: ["pepper"], toast: true, outcome: "רוני מחכה רגע שהטוסט יתקרר ומרימה אותו בשתי ידיים." },
  { name: "תמר", request: "A sandwich with only egg, lettuce and avocado, please.", needs: ["egg", "lettuce", "avocado"], exact: true, outcome: "תמר מזיזה את העציץ כדי לפנות מקום לצלחת." },
  { name: "אמיר", request: "A sandwich with cheese, pepper and cucumber. Half for now and half for later, please.", needs: ["cheese", "pepper", "cucumber"], split: true, outcome: "אמיר שומר חצי להפסקה ברכבת." },
  { name: "גאיה", request: "A toasted sandwich with tomato and mushroom, please. No cheese.", needs: ["tomato", "mushroom"], excludes: ["cheese"], toast: true, outcome: "גאיה מניחה את מצלמתה לרגע ומתיישבת לאכול." },
  { name: "עדי", request: "A sandwich with only olives, lettuce and onion. Half for now and half for later, please.", needs: ["olives", "lettuce", "onion"], exact: true, split: true, outcome: "עדי מכניס את החצי הארוז לסל הפיקניק." },
  { name: "נור", request: "A toasted sandwich with avocado, egg and pepper. Half for now and half for later, please.", needs: ["avocado", "egg", "pepper"], toast: true, split: true, outcome: "נור מנופפת לשלום עם החצי הארוז ביד." },
];

export const cafeGlossary = {
  sandwich: "כריך", toasted: "קלוי", only: "רק", without: "בלי", no: "בלי",
  with: "עם", and: "וגם", please: "בבקשה",
  "half for now": "חצי לאכילה עכשיו", "half for later": "חצי לאריזה להמשך",
  ...cafePantry,
};
