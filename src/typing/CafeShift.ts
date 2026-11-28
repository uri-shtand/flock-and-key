import { cafeIngredients, cafeOrders, type Ingredient } from "../content/cafeShift";

const serviceActions = ["toast", "split", "join", "pack-one", "pack-two", "unpack", "serve", "help", "show", "next"] as const;
export type CafeAction = Ingredient | typeof serviceActions[number];
type Feedback = "" | `add:${Ingredient}` | `remove:${Ingredient}` | "split" | "join" | "pack" | "toast";
type Dish = { ingredients: Ingredient[]; toasted: boolean; split: boolean; packed: 1 | 2 | null; supported: boolean; wrong: number };
export type CafeState = Dish & {
  index: number;
  served: boolean;
  feedback: Feedback;
  receipts: Dish[];
  edits: number;
};

function initial(index: number, receipts: Dish[] = []): CafeState {
  return { index, ingredients: [], toasted: false, split: false, packed: null, served: false, feedback: "", supported: false, wrong: 0, receipts, edits: 0 };
}

export function cafeMismatch(state: CafeState): Feedback {
  const order = cafeOrders[state.index];
  if (!order) return "";
  const missing = order.needs.find(item => !state.ingredients.includes(item));
  if (missing) return `add:${missing}`;
  const extra = state.ingredients.find(item => order.excludes?.includes(item) || (order.exact && !order.needs.includes(item)));
  if (extra) return `remove:${extra}`;
  if (order.toast && !state.toasted) return "toast";
  if (state.split !== Boolean(order.split)) return order.split ? "split" : "join";
  if (order.split && !state.packed) return "pack";
  return "";
}

function isIngredient(action: unknown): action is Ingredient {
  return cafeIngredients.some(item => item === action);
}

function reduce(state: CafeState, action: CafeAction): CafeState | null {
  const order = cafeOrders[state.index];
  if (!order) return null;
  if (state.served) {
    if (action !== "next") return null;
    const { ingredients, toasted, split, packed, supported, wrong } = state;
    return initial(state.index + 1, [...state.receipts, { ingredients, toasted, split, packed, supported, wrong }]);
  }
  const editing = { ...state, feedback: "", edits: Math.min(state.edits + 1, cafeEditLimit) } as const;
  if (state.edits >= cafeEditLimit && action !== "show" &&
    !(action === "serve" && !cafeMismatch(state))) return null;
  if (state.edits >= cafeEditLimit && action === "show" && !cafeMismatch(state)) return null;
  if (isIngredient(action)) {
    if (state.packed) return null;
    return { ...editing, ingredients: state.ingredients.includes(action)
      ? state.ingredients.filter(item => item !== action)
      : [...state.ingredients, action] };
  }
  switch (action) {
    case "toast": return state.packed ? null : { ...editing, toasted: !state.toasted };
    case "split": return state.split ? null : { ...editing, split: true };
    case "join": return state.split && !state.packed ? { ...editing, split: false } : null;
    case "pack-one":
    case "pack-two": return state.split && !state.packed ? { ...editing, packed: action === "pack-one" ? 1 : 2 } : null;
    case "unpack": return state.packed ? { ...editing, packed: null } : null;
    case "help": return state.supported ? null : { ...editing, feedback: state.feedback, supported: true };
    case "show": return { ...editing, ingredients: [...order.needs], toasted: !!order.toast, split: !!order.split, packed: order.split ? 1 : null, supported: true };
    case "serve": {
      const feedback = cafeMismatch(state);
      return feedback ? { ...editing, feedback, wrong: state.wrong + 1 } : { ...state, served: true, feedback: "" };
    }
    case "next": return null;
  }
}

export const cafeEditLimit = 256;

export function replayCafe(events: unknown) {
  if (!Array.isArray(events) || events.length > cafeOrders.length * (cafeEditLimit + 3)) return null;
  let state = initial(0);
  for (const event of events) {
    if (!isIngredient(event) && !serviceActions.includes(event)) return null;
    const next = reduce(state, event);
    if (!next) return null;
    state = next;
  }
  return state;
}
