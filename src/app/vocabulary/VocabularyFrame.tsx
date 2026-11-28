import { useEffect, useRef, useState, type ReactNode } from "react";
import "./vocabulary.css";

const invalidSave = "השמירה לא התאימה למשחק. מתחילים מחדש.";
const unreadableSave = "השמירה המקומית אינה זמינה או לא נקראה.";
const unsavedRun = "השמירה המקומית אינה זמינה. אפשר לשחק, אך ההתקדמות עלולה להיעלם.";

export function useVocabularyRun<Action extends string, State>(
  id: string, replay: (events: unknown) => State | null,
  options: { version?: number; previousVersionNotice?: string; syncTabs?: boolean } = {},
) {
  const { version = 1, previousVersionNotice, syncTabs = false } = options;
  const key = `flock-key-vocabulary-${id}-v${version}`;
  function readEvents(raw: string | null): Action[] | null {
    const events: unknown = raw === null ? [] : JSON.parse(raw);
    return Array.isArray(events) && replay(events) ? events as Action[] : null;
  }
  const [run, setRun] = useState<{ events: Action[]; warning: string; raw: string | null | undefined }>(() => {
    let raw: string | null | undefined;
    try {
      raw = localStorage.getItem(key);
      if (previousVersionNotice && raw === null) {
        for (let older = version - 1; older >= 1; older--) {
          if (localStorage.getItem(`flock-key-vocabulary-${id}-v${older}`) !== null) {
            return { events: [], warning: previousVersionNotice, raw };
          }
        }
      }
      const events = readEvents(raw);
      if (events) return { events, warning: "", raw };
      return { events: [], warning: invalidSave, raw };
    } catch {
      return { events: [], warning: unreadableSave, raw };
    }
  });
  const latestEvents = useRef(run.events);
  const lastStored = useRef(run.raw);
  const state = replay(run.events)!;

  function syncFromStorage() {
    let raw: string | null;
    try {
      raw = localStorage.getItem(key);
    } catch {
      return false;
    }
    if (raw !== lastStored.current) {
      lastStored.current = raw;
      try {
        const events = readEvents(raw);
        if (events) {
          latestEvents.current = events;
          setRun({ events, warning: "", raw });
        }
      } catch {
        // Malformed JSON cannot replace the in-memory log.
      }
    }
    return true;
  }

  useEffect(() => {
    if (!syncTabs) return;
    function onStorage(event: StorageEvent) {
      if (event.key === key || event.key === null) syncFromStorage();
    }
    window.addEventListener("storage", onStorage);
    syncFromStorage();
    return () => window.removeEventListener("storage", onStorage);
  }, [key, replay, syncTabs]);

  function save(action?: Action) {
    // Recheck even when the storage event has not arrived. The handler belongs
    // to the rendered log, so never append its action to a newly adopted log.
    const canWrite = !syncTabs || syncFromStorage();
    if (syncTabs && latestEvents.current !== run.events) return false;
    const events = action === undefined ? [] : [...latestEvents.current, action];
    if (!replay(events)) return false;
    latestEvents.current = events;
    if (canWrite) {
      try {
        const raw = JSON.stringify(events);
        localStorage.setItem(key, raw);
        lastStored.current = raw;
        setRun({ events, warning: "", raw });
        return true;
      } catch {
        // The validated action still works for this session.
      }
    }
    setRun({ events, warning: unsavedRun, raw: lastStored.current });
    return true;
  }
  return { state, warning: run.warning, resumed: run.events.length > 0, send: (action: Action) => save(action), restart: () => save() };
}

export function VocabularyFrame({ title, exit, warning, resumed, help, onHelp, children, controls, utilityIcons, className = "", onOverlayChange }: {
  title: string; exit: () => void; warning: string; resumed: boolean; help: ReactNode; onHelp?: () => void; children: ReactNode;
  controls?: ReactNode; utilityIcons?: { help: ReactNode; pause: ReactNode; exit: ReactNode }; className?: string; onOverlayChange?: (open: boolean) => void;
}) {
  const [overlay, setOverlay] = useState<"pause" | "help" | null>(() => resumed ? "pause" : null);
  function changeOverlay(next: typeof overlay) {
    onOverlayChange?.(next !== null);
    setOverlay(next);
  }
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (overlay && !dialog.current?.open) dialog.current?.showModal();
  }, [overlay]);
  return <section className={`panel vocabulary-panel ${className}`} dir="rtl" aria-label={title} onKeyDown={event => {
    if (event.key === "Escape" && !overlay) changeOverlay("pause");
  }}>
    <header className="vocabulary-heading">
      <h1>{title}</h1>
      <div>
        {controls}
        <button className="secondary" aria-label={utilityIcons && "עזרה"} title={utilityIcons && "עזרה"} onClick={() => { onHelp?.(); changeOverlay("help"); }}>{utilityIcons?.help ?? "עזרה"}</button>
        <button className="secondary" aria-label={utilityIcons && "הפסקה"} title={utilityIcons && "הפסקה"} onClick={() => changeOverlay("pause")}>{utilityIcons?.pause ?? "הפסקה"}</button>
        <button className="secondary" aria-label={utilityIcons && "למשחקונים"} title={utilityIcons && "למשחקונים"} onClick={exit}>{utilityIcons?.exit ?? "למשחקונים"}</button>
      </div>
    </header>
    {warning && <p role="alert">{warning}</p>}
    {children}
    <dialog ref={dialog} className="vocabulary-dialog" aria-label={overlay === "help" ? "עזרה" : "הפסקה"}
      onClose={() => changeOverlay(null)}>
      {overlay === "help" ? help : <p>המשחק מחכה כאן.</p>}
      <form method="dialog"><button autoFocus>ממשיכים</button></form>
    </dialog>
  </section>;
}
