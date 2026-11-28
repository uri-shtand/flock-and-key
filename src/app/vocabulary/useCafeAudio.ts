import { useEffect, useRef, useState } from "react";

const effectsKey = "flock-key-cafe-shift-effects";
const cues = ["add", "remove", "prep", "serve", "correct"] as const;
export type CafeCue = typeof cues[number];

export function useCafeAudio(music: boolean, toggleMusic: () => void, initiallyPaused: boolean) {
  const soundtrack = useRef<HTMLAudioElement>(null);
  const players = useRef<Partial<Record<CafeCue, HTMLAudioElement>>>({});
  const gesture = useRef(false);
  const overlay = useRef(initiallyPaused);
  const focused = useRef(document.hasFocus());
  const [frozen, setFrozen] = useState(initiallyPaused || document.hidden || !focused.current);
  const [effects, setEffects] = useState(() => {
    try { return localStorage.getItem(effectsKey) !== "off"; }
    catch { return true; }
  });

  function isActive() {
    return !overlay.current && focused.current && !document.hidden;
  }

  function stopEffects() {
    for (const player of Object.values(players.current)) player.pause();
  }

  function sync(enabled: boolean) {
    const active = isActive();
    setFrozen(!active);
    if (!active) stopEffects();
    const player = soundtrack.current;
    if (!player) return;
    if (active && enabled && gesture.current) {
      if (player.paused) void player.play().catch(() => {});
    } else player.pause();
  }

  useEffect(() => {
    const player = soundtrack.current!;
    player.volume = .08;
    const clips = cues.map(cue => {
      const clip = new Audio(`/audio/cafe-shift-${cue}.wav`);
      clip.preload = "auto";
      clip.volume = .28;
      players.current[cue] = clip;
      return clip;
    });
    return () => {
      player.pause();
      for (const clip of clips) {
        clip.pause();
        clip.removeAttribute("src");
        clip.load();
      }
      players.current = {};
    };
  }, []);

  useEffect(() => {
    const refresh = () => sync(music);
    const blur = () => { focused.current = false; refresh(); };
    const focus = () => { focused.current = true; refresh(); };
    refresh();
    window.addEventListener("blur", blur);
    window.addEventListener("focus", focus);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("focus", focus);
      window.removeEventListener("blur", blur);
    };
  }, [music]);

  return {
    soundtrack, effects, frozen,
    overlayChanged(open: boolean) { overlay.current = open; sync(music); },
    toggleMusic() {
      gesture.current = true;
      sync(!music);
      toggleMusic();
    },
    toggleEffects() {
      gesture.current = true;
      sync(music);
      if (effects) stopEffects();
      setEffects(!effects);
      try { localStorage.setItem(effectsKey, effects ? "off" : "on"); }
      catch { /* The preference still takes effect for this visit. */ }
    },
    interact(cue?: CafeCue) {
      gesture.current = true;
      sync(music);
      if (!effects || !isActive() || !cue) return;
      const player = players.current[cue];
      if (!player) return;
      stopEffects();
      player.currentTime = 0;
      void player.play().catch(() => {});
    },
  };
}
