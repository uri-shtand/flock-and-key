import { useLayoutEffect, useRef, useState } from "react";
import { cafeGlossary, cafeIngredients, cafeOrders, cafePantry, cafeWaves, type Ingredient } from "../../content/cafeShift";
import { cafeEditLimit, cafeMismatch, replayCafe, type CafeAction, type CafeState } from "../../typing/CafeShift";
import { useVocabularyRun, VocabularyFrame } from "./VocabularyFrame";
import { CafeIcon, CafePortrait, CafeToolIcon, PantryArt, SandwichArt } from "./CafeArt";
import { useCafeAudio } from "./useCafeAudio";
import "./cafeShift.css";

function feedbackText(feedback: CafeState["feedback"]) {
  if (feedback.startsWith("add:")) return `אפשר להוסיף ${cafePantry[feedback.slice(4) as Ingredient]}.`;
  if (feedback.startsWith("remove:")) return `הבקשה היא בלי ${cafePantry[feedback.slice(7) as Ingredient]}. אפשר להסיר אותו מהמנה.`;
  switch (feedback) {
    case "split": return "ההזמנה מבקשת שני חצאים. לחצו על חיתוך.";
    case "join": return "ההזמנה היא לכריך שלם. חברו את החצאים.";
    case "pack": return "ארזו חצי אחד והשאירו את השני בצלחת.";
    case "toast": return "ההזמנה מבקשת כריך קלוי. לחצו על קלייה.";
    default: return "";
  }
}

export function CafeShift({ exit, music, toggleMusic }: { exit: () => void; music: boolean; toggleMusic: () => void }) {
  const run = useVocabularyRun<CafeAction, CafeState>("cafe-shift", replayCafe, {
    version: 2,
    syncTabs: true,
    previousVersionNotice: "בית הקפה התחדש. מתחילים משמרת חדשה. השמירה הקודמת נשארה בדפדפן.",
  });
  const { state, send } = run;
  const audio = useCafeAudio(music, toggleMusic, run.resumed);
  const [motion, setMotion] = useState<Ingredient | "serve" | null>(null);
  const order = cafeOrders[state.index];
  const wave = Math.floor(state.index / 4);
  const capped = state.edits >= cafeEditLimit;
  const locked = !!state.packed || capped;
  const [notice, setNotice] = useState("");
  const focusNext = useRef(false);
  const focusResume = useRef(run.resumed);
  const heading = useRef<HTMLHeadingElement>(null);

  useLayoutEffect(() => {
    if (focusNext.current) {
      focusNext.current = false;
      heading.current?.focus();
    }
  }, [state.index]);

  function act(action: CafeAction) {
    setNotice("");
    if (!send(action)) return false;
    const item = cafeIngredients.find(item => item === action);
    if (item) {
      const removing = state.ingredients.includes(item);
      setMotion(removing ? null : item);
      if (!removing && state.edits + 1 < cafeEditLimit) setNotice("המצרך נוסף לכל הכריך.");
      audio.interact(removing ? "remove" : "add");
    } else if (action === "serve") {
      const wrong = !!cafeMismatch(state);
      setMotion(wrong ? null : "serve");
      audio.interact(wrong ? "correct" : "serve");
    } else {
      setMotion(null);
      audio.interact(action === "next" ? undefined : "prep");
    }
    return true;
  }

  return <VocabularyFrame className="cafe" title="המשמרת בבית הקפה" exit={exit} warning={run.warning} resumed={run.resumed}
    utilityIcons={{ help: <CafeIcon kind="help" />, pause: <CafeIcon kind="pause" />, exit: <CafeIcon kind="exit" /> }}
    controls={<>
      <button className="secondary" aria-label="מוזיקה" title="מוזיקה" aria-pressed={music} onClick={audio.toggleMusic}>
        <CafeIcon kind="music" muted={!music} />
      </button>
      <button className="secondary" aria-label="צלילים" title="צלילים" aria-pressed={audio.effects} onClick={audio.toggleEffects}>
        <CafeIcon kind="effects" muted={!audio.effects} />
      </button>
    </>}
    onOverlayChange={open => {
      audio.overlayChanged(open);
      if (!open && focusResume.current) {
        focusResume.current = false;
        heading.current?.focus();
      }
    }}
    onHelp={() => { if (!state.supported && order && !state.served) send("help"); }}
    help={<>
      <p>קוראים את ההזמנה ובוחרים מצרכים. לחיצה נוספת מסירה מצרך. הלחם כבר על הקרש.</p>
      <dl className="cafe-glossary">{Object.entries(cafeGlossary).map(([word, value]) =>
        <div key={word}><dt dir="ltr" lang="en">{word}</dt><dd>{value}</dd></div>)}</dl>
      {order && !state.served && (!capped || cafeMismatch(state)) && <form method="dialog">
        <button type="submit" className="secondary" onClick={() => act("show")}>הדגימו את המנה</button>
      </form>}
    </>}>
    <audio ref={audio.soundtrack} src="/audio/cafe-shift-loop.wav" preload="auto" loop data-testid="cafe-music" />
    {order ? <>
      <div className="cafe-chapter" data-wave={wave}>
        <strong>{cafeWaves[wave]}</strong>
        <span>הזמנה {state.index + 1} מתוך {cafeOrders.length}</span>
        <ol aria-label="תור הלקוחות">{cafeOrders.slice(wave * 4, wave * 4 + 4).map((visitor, position) =>
          <li key={visitor.name} title={visitor.name} aria-label={visitor.name} data-done={state.index % 4 > position || undefined}
            aria-current={state.index % 4 === position ? "step" : undefined}><CafePortrait index={wave * 4 + position} served={state.index % 4 > position} /></li>)}</ol>
      </div>
      <div className="cafe-columns">
        <article className="cafe-ticket">
          <header><CafePortrait index={state.index} served={state.served} /><h2 ref={heading} tabIndex={-1}>{order.name}</h2></header>
          <p lang="en" dir="ltr">{order.request}</p>
        </article>
        <div className="cafe-board" aria-label="משטח הכנה" data-frozen={audio.frozen} onAnimationEnd={() => setMotion(null)}>
          <div className="cafe-preparation" role="group" aria-label="מצב ההכנה">
            {state.toasted ? "קלוי" : "לא קלוי"} · {state.packed ? `חצי ${state.packed} ארוז` : state.split ? "שני חצאים" : "כריך שלם"}
          </div>
          <div className="cafe-plate">
            <SandwichArt state={state} motion={motion} />
            {state.split && <div className="cafe-portion-labels" dir="ltr">
              {([1, 2] as const).map(half => <span key={half} dir="rtl">חצי {half}{state.packed ? state.packed === half ? " · ארוז" : " · בצלחת" : ""}</span>)}
            </div>}
          </div>
          <div className="cafe-tools" role="group" aria-label="הכנת הכריך">
            <div className="cafe-main-tools">
              <button className="secondary" aria-pressed={state.toasted} disabled={locked || state.served} onClick={() => act("toast")}>
                <CafeToolIcon kind="toast" />קלייה
              </button>
              <button className="secondary" aria-pressed={state.split} disabled={locked || state.served}
                onClick={() => act(state.split ? "join" : "split")}>
                <CafeToolIcon kind={state.split ? "join" : "split"} />{state.split ? "לחבר חצאים" : "לחלק לשניים"}
              </button>
            </div>
            <div className="cafe-wrap-tools" dir="ltr">
              {state.split && ([1, 2] as const).map(half => {
                const packed = state.packed === half;
                if (state.packed && !packed) return null;
                return <button key={half} className="secondary" dir="rtl" style={{ gridColumn: half }}
                  disabled={capped || state.served} onClick={() => act(packed ? "unpack" : half === 1 ? "pack-one" : "pack-two")}>
                  <CafeToolIcon kind={packed ? "unpack" : "pack"} />{packed ? "לפתוח אריזה" : `לארוז חצי ${half}`}
                </button>;
              })}
            </div>
          </div>
        </div>
        <div className="cafe-pantry" role="group" aria-label="מצרכים">
          {cafeIngredients.map(item => <button className="secondary" key={item} disabled={locked || state.served}
            aria-label={`${cafePantry[item]} · ${item}`} aria-pressed={state.ingredients.includes(item)} onClick={() => act(item)}>
            <PantryArt item={item} /><span>{cafePantry[item]}</span><span lang="en" dir="ltr">{item}</span>
            {state.ingredients.includes(item) && <span className="cafe-selected" aria-hidden="true">✓</span>}
          </button>)}
        </div>
      </div>
      <div className="cafe-feedback">
        <p role="status">{state.served ? order.outcome : capped
          ? notice || "אפשר לפתוח עזרה ולבחור בהדגמת המנה כדי להמשיך."
          : state.feedback ? feedbackText(state.feedback) + (state.packed ? " לשינוי המנה פתחו את האריזה." : "")
          : state.packed ? "חצי ארוז וחצי בצלחת. לשינוי המנה פתחו את האריזה."
          : notice || "קראו את ההזמנה, בחרו מצרכים והגישו."}</p>
        {state.served
          ? <button onClick={() => { if (act("next")) focusNext.current = true; }}>
            {state.index === cafeOrders.length - 1 ? "לסיכום המשמרת" : "ההזמנה הבאה"}
          </button>
          : <button onClick={() => {
            if (!act("serve") && capped) setNotice("פתחו עזרה ובחרו בהדגמת המנה.");
          }}>להגיש ל{order.name}</button>}
      </div>
    </> : <div className="cafe-summary">
      <h2 ref={heading} tabIndex={-1}>המשמרת הסתיימה</h2>
      <ul>{state.receipts.map((dish, index) => <li key={index}>
        <CafePortrait index={index} served /><strong>{cafeOrders[index].name}</strong>
        <span>{dish.ingredients.map(item => cafePantry[item]).join(" · ")}</span>
        {(dish.toasted || dish.packed || dish.supported) && <small>
          {[dish.toasted && "קלוי", dish.packed && "חצי ארוז", dish.supported && "עם עזרה"].filter(Boolean).join(" · ")}
        </small>}
      </li>)}</ul>
      <p>הוגשו {state.receipts.length} הזמנות. נעזרתם בעזרה ב־{state.receipts.filter(dish => dish.supported).length} מהן.</p>
      <button onClick={() => { if (run.restart()) focusNext.current = true; }}>משמרת חדשה</button>
    </div>}
  </VocabularyFrame>;
}
