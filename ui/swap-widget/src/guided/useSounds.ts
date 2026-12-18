import { useCallback, useEffect, useRef, useState } from "react";

type Cue = "settled" | "sign" | "reverse" | "reverse-back";
const sources = {
  sign: new URL("../../sounds/sign.mp3", import.meta.url).href,
  settled: new URL("../../sounds/settled.mp3", import.meta.url).href,
  reverse: new URL("../../sounds/reverse.mp3", import.meta.url).href,
  "reverse-back": new URL("../../sounds/reverse-back.mp3", import.meta.url).href,
};
const storageKey = "edel.swap.sounds";
export function useSounds(active: boolean) {
  const [enabled, setEnabled] = useState(() => {
    try {
      return localStorage.getItem(storageKey) !== "off";
    } catch {
      return true;
    }
  });
  const muted = useRef(!enabled);
  const playing = useRef<HTMLAudioElement | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const stop = useCallback(() => {
    window.clearTimeout(timer.current);
    playing.current?.pause();
  }, []);
  useEffect(() => {
    if (active) return stop;
  }, [active, stop]);
  const toggle = () => {
    muted.current = enabled;
    setEnabled(!enabled);
    if (enabled) stop();
    try {
      localStorage.setItem(storageKey, enabled ? "off" : "on");
    } catch {
      /* Session-only preference. */
    }
  };
  const play = useCallback(
    (cue: Cue) => {
      if (!active || muted.current) return;
      const start = () => {
        if (muted.current) return;
        try {
          // Reuse the player started by the signing click for the later settlement.
          const src = sources[cue];
          if (playing.current) playing.current.src = src;
          else playing.current = new Audio(src);
          void playing.current.play().catch(() => {});
        } catch {
          /* Playback is optional. */
        }
      };
      if (cue === "settled") timer.current = window.setTimeout(start, 150);
      else start();
    },
    [active],
  );
  return { enabled, toggle, play };
}
export type Sounds = ReturnType<typeof useSounds>;
