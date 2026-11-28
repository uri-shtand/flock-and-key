import { Fragment, useEffect, useRef, useState, type CSSProperties } from "react";
import { lostCases } from "../../content/lostFound";
import { explainLostMismatch, replayLostFound, type LostAction } from "../../typing/LostFound";
import { CounterIcon, ObjectArt, TravelerArt } from "./LostFoundArt";
import { useVocabularyRun, VocabularyFrame } from "./VocabularyFrame";
import "./lostFound.css";

const effectsKey = "flock-key-lost-found-effects";
type Cue = "return" | "correct";

function useCounterAudio(music: boolean, toggleMusic: () => void, initiallyPaused: boolean) {
  const soundtrack = useRef<HTMLAudioElement>(null);
  const cuePlayers = useRef<Partial<Record<Cue, HTMLAudioElement>>>({});
  const overlay = useRef(initiallyPaused);
  const focused = useRef(document.hasFocus());
  const [effects, setEffects] = useState(() => {
    try { return localStorage.getItem(effectsKey) !== "off"; }
    catch { return true; }
  });

  function stopEffects() {
    for (const player of Object.values(cuePlayers.current)) player.pause();
  }

  function sync(enabled: boolean) {
    const active = focused.current && !document.hidden && !overlay.current;
    if (!active) stopEffects();
    const player = soundtrack.current;
    if (!player) return;
    if (active && enabled) {
      if (player.paused) void player.play().catch(() => {});
    } else {
      player.pause();
    }
  }

  useEffect(() => {
    const player = soundtrack.current!;
    player.volume = .08;
    cuePlayers.current = {
      return: new Audio("/audio/lost-found-return.wav"),
      correct: new Audio("/audio/lost-found-correct.wav"),
    };
    const cues = Object.values(cuePlayers.current);
    for (const cue of cues) {
      cue.volume = .3;
      cue.preload = "auto";
    }
    return () => {
      player.pause();
      for (const cue of cues) {
        cue.pause();
        cue.removeAttribute("src");
        cue.load();
      }
      cuePlayers.current = {};
    };
  }, []);

  useEffect(() => {
    const refresh = () => sync(music);
    const blur = () => { focused.current = false; refresh(); };
    const focus = () => { focused.current = true; refresh(); };
    refresh();
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("blur", blur);
    window.addEventListener("focus", focus);
    return () => {
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("blur", blur);
      window.removeEventListener("focus", focus);
    };
  }, [music]);

  return {
    soundtrack, effects, stopEffects,
    overlayChanged(open: boolean) { overlay.current = open; sync(music); },
    toggleMusic() { sync(!music); toggleMusic(); },
    toggleEffects() {
      if (effects) stopEffects();
      setEffects(!effects);
      try { localStorage.setItem(effectsKey, effects ? "off" : "on"); }
      catch { /* The current session still honors the control. */ }
    },
    play(cue: Cue) {
      sync(music);
      const player = cuePlayers.current[cue];
      if (!effects || !player || overlay.current || !focused.current || document.hidden) return;
      stopEffects();
      player.currentTime = 0;
      void player.play().catch(() => {});
    },
  };
}

export function LostFound({ exit, music, toggleMusic }: { exit: () => void; music: boolean; toggleMusic: () => void }) {
  const run = useVocabularyRun<LostAction, NonNullable<ReturnType<typeof replayLostFound>>>("lost-found", replayLostFound, {
    version: 3,
    syncTabs: true,
    previousVersionNotice: "מחלקת האבידות השתנתה. מתחילים סיבוב חדש, והשמירה הקודמת נשארת בדפדפן.",
  });
  const { state, send } = run;
  const audio = useCounterAudio(music, toggleMusic, run.resumed);
  const [overlay, setOverlay] = useState(run.resumed);
  const [inactive, setInactive] = useState(() => document.hidden || !document.hasFocus());
  const [delivery, setDelivery] = useState<{ index: number; style: CSSProperties } | null>(null);
  const portrait = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const cancelDelivery = () => setDelivery(null);
    let focused = document.hasFocus();
    const visibility = () => setInactive(document.hidden || !focused);
    const blur = () => { focused = false; visibility(); };
    const focus = () => { focused = true; visibility(); };
    document.addEventListener("visibilitychange", visibility);
    window.addEventListener("blur", blur);
    window.addEventListener("focus", focus);
    window.addEventListener("resize", cancelDelivery);
    motion.addEventListener("change", cancelDelivery);
    return () => {
      window.removeEventListener("resize", cancelDelivery);
      motion.removeEventListener("change", cancelDelivery);
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("blur", blur);
      window.removeEventListener("focus", focus);
    };
  }, []);
  const [translation, setTranslation] = useState<number | null>(null);
  const [translationCase, setTranslationCase] = useState(state.index);
  if (translationCase !== state.index) {
    setTranslationCase(state.index);
    setDelivery(null);
    setTranslation(null);
  }
  const lastWord = useRef<HTMLButtonElement>(null);
  const focusNextScreen = useRef(false);
  const focusOnResume = useRef(run.resumed);
  const screenStart = useRef<HTMLElement | null>(null);

  function focusOnContinue(node: HTMLElement | null) {
    screenStart.current = node;
    if (node && focusNextScreen.current) {
      focusNextScreen.current = false;
      node.focus();
    }
  }
  const item = lostCases[state.index];
  const answer = state.answers[state.index];
  const matchingOption = item?.options[item.correct];
  const mismatch = answer && explainLostMismatch(item, answer.slot);
  const handingOff = delivery?.index === state.index && answer?.correct;

  function deliver(source: SVGSVGElement | null) {
    if (!source || !portrait.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const from = source.getBoundingClientRect();
    const to = portrait.current.getBoundingClientRect();
    setDelivery({
      index: state.index,
      style: {
        left: from.left, top: from.top, width: from.width, height: from.height,
        "--return-x": `${to.right - 10 - from.left - from.width / 2}px`,
        "--return-scale": 36 / Math.min(from.width, from.height * 170 / 150),
        "--return-y": `${to.bottom - 13 - from.top - from.height / 2}px`,
      } as CSSProperties,
    });
  }
  const selectedWord = translation === null ? undefined : item?.sentences.flat()[translation];

  function closeTranslation() {
    setTranslation(null);
    lastWord.current?.focus();
  }

  return <VocabularyFrame className="lost-found" title="מחלקת האבידות של פיצי" exit={exit} warning={run.warning} resumed={run.resumed}
    onOverlayChange={open => {
      setOverlay(open);
      audio.overlayChanged(open);
      if (!open && focusOnResume.current) {
        focusOnResume.current = false;
        screenStart.current?.focus();
      }
    }}
    utilityIcons={{ help: <CounterIcon kind="help" />, pause: <CounterIcon kind="pause" />, exit: <CounterIcon kind="exit" /> }}
    controls={<>
      <button className="secondary" aria-label={music ? "מוזיקה פועלת" : "מוזיקה כבויה"} title={music ? "מוזיקה פועלת" : "מוזיקה כבויה"}
        aria-pressed={music} onClick={audio.toggleMusic}><CounterIcon kind="music" muted={!music} /></button>
      <button className="secondary" aria-label={audio.effects ? "צלילים פועלים" : "צלילים כבויים"} title={audio.effects ? "צלילים פועלים" : "צלילים כבויים"}
        aria-pressed={audio.effects} onClick={audio.toggleEffects}><CounterIcon kind="effects" muted={!audio.effects} /></button>
    </>}
    help={<p>קוראים את שני המשפטים ובוחרים חפץ אחד שמתאים לשניהם. לחיצה על מילה מציגה פירוש בעברית. אחרי הבחירה אפשר לקרוא את המשוב ולהמשיך.</p>}>
    <audio ref={audio.soundtrack} src="/audio/letters-on-the-way.wav" preload="auto" loop data-testid="lost-found-music" />
    {item ? <>
      <div className="lost-visitor" key={item.person} onKeyDown={event => {
        if (event.key === "Escape" && selectedWord) {
          event.stopPropagation();
          closeTranslation();
        }
      }}>
        <div className="lost-person">
          <div className="lost-portrait" ref={portrait}>
            <TravelerArt index={state.index} delighted={!!answer?.correct} />
            {answer?.correct && matchingOption && <span className="lost-received" data-in-flight={handingOff || undefined}>
              <ObjectArt {...matchingOption} />
            </span>}
          </div>
          <div><h2>{item.person}</h2><small>{state.index + 1} מתוך {lostCases.length}</small></div>
        </div>
        <div className="lost-clues">
          {item.sentences.map((sentence, line) => <p key={line} dir="ltr" lang="en">
            {sentence.map(([word], position) => {
              const index = position + (line ? item.sentences[0].length : 0);
              const emphasized = mismatch && mismatch.clues.some(clue =>
                (clue.kind === "noun" && line === 0 && position === 4) ||
                (clue.kind === "color" && line === 0 && position === 3) ||
                (clue.kind === "detail" && line === 1 && clue.english.split(" ").includes(word))
              );
              return <Fragment key={index}>{position > 0 && " "}
                <button ref={index === 0 ? focusOnContinue : undefined} type="button" className="lost-word" aria-pressed={translation === index} data-missed={emphasized || undefined} onClick={event => {
                  lastWord.current = event.currentTarget;
                  if (!state.translated && !answer && !send(`word:${index}`)) return;
                  setTranslation(translation === index ? null : index);
                }}>{word}</button>
              </Fragment>;
            })}.
          </p>)}
        </div>
        <div className="lost-translation">
          <div role="status" aria-atomic="true">
            {selectedWord ? <><bdi lang="en">{selectedWord[0]}</bdi> · <strong>{selectedWord[1]}</strong></> : "לחצו על מילה לפירוש בעברית"}
          </div>
          {selectedWord && <button className="secondary" aria-label="סגירת התרגום" onClick={closeTranslation}>×</button>}
        </div>
      </div>
      <div className="lost-shelf" role="group" aria-label="חפצים על הדלפק" key={state.index}>
        {item.options.map((option, slot) => {
          const match = answer && slot === item.correct;
          const incorrect = answer && !answer.correct && slot === answer.slot;
          return <button key={slot} className="lost-choice" aria-disabled={!!answer} tabIndex={answer ? -1 : 0}
            data-in-flight={match && handingOff || undefined}
            data-result={match ? "match" : incorrect ? "wrong" : undefined}
            aria-label={option.label + (match ? " · החפץ המתאים" : incorrect ? " · הבחירה שלך" : "")}
            onClick={event => {
              if (!send(`answer:${slot}`)) return;
              if (slot === item.correct) deliver(event.currentTarget.querySelector("svg"));
              audio.play(slot === item.correct ? "return" : "correct");
            }}>
            <ObjectArt {...option} highlight={match && mismatch ? mismatch.clues.map(clue => clue.kind) : undefined} />
            {(match || incorrect) && <span className="lost-tag" aria-hidden="true">{match ? "✓ החפץ המתאים" : "הבחירה שלך"}</span>}
          </button>;
        })}
      </div>
      <div className="lost-feedback">
        <div role="status" aria-atomic="true">
          {!answer ? "לחצו על החפץ שתרצו להחזיר." : mismatch ? <>
            <strong>לא הפעם.</strong> בחרת {mismatch.chosen}. הבקשה הייתה{" "}
            {mismatch.clues.map((clue, index) => <Fragment key={clue.kind}>
              {index > 0 && " וגם "}<bdi lang="en">{clue.english}</bdi> · {clue.hebrew}
            </Fragment>)}.
            <span className="lost-feedback-line">החפץ המתאים מסומן. ממשיכים ועוזרים להחזיר אותו.</span>
          </> : <>
            <strong>מצאת!</strong> {item.outcome}
            <span className="lost-feedback-line"><bdi lang="en">{item.reply[0]}</bdi> · {item.reply[1]}</span>
          </>}
        </div>
        {answer && <button onClick={() => {
          if (send("next")) {
            focusNextScreen.current = true;
            audio.stopEffects();
            setDelivery(null);
            setTranslation(null);
          }
        }}>
          {state.index + 1 === lostCases.length ? "לסיכום" : "לנוסע הבא"}
        </button>}
      </div>
      {handingOff && matchingOption && <div className="lost-delivery" aria-hidden="true" style={delivery.style}
        data-frozen={overlay || inactive} onAnimationEnd={() => setDelivery(null)}>
        <ObjectArt {...matchingOption} />
      </div>}
    </> : <div className="lost-summary">
      <h2 ref={focusOnContinue} tabIndex={-1}>אלה האנשים שעזרתם להם</h2>
      <ul className="lost-people">
        {lostCases.map((visitor, index) => {
          const option = visitor.options[visitor.correct];
          return <li key={visitor.person}>
            <div className="lost-summary-art"><TravelerArt index={index} delighted /><ObjectArt {...option} /></div>
            <strong>{visitor.person}</strong> · {option.noun}
            {!state.answers[index].correct && <small>הוחזר בעזרת הרמז</small>}
          </li>;
        })}
      </ul>
      <p>חפצים שנמצאו בבחירה הראשונה: {state.answers.filter(result => result.correct).length} מתוך {lostCases.length}</p>
      <p>אפשר להיעזר בתרגום כשקוראים. מקרים שבהם פתחתם תרגום לפני הבחירה: {state.answers.filter(result => result.assisted).length}</p>
      <button onClick={() => {
        if (run.restart()) focusNextScreen.current = true;
      }}>סיבוב חדש</button>
    </div>}
  </VocabularyFrame>;
}
