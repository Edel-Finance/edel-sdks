/**
 * The turn of the flip key between "You send" and "You receive", as swaps.edel.finance turns it:
 * once on each click, never under the pointer alone, and not at all with reduced motion. The key
 * keeps its centring translate throughout, so it turns in place.
 */
export const FLIP_TURN_KEYFRAMES: Keyframe[] = [
  { transform: "translate(-50%, -50%) rotate(0deg) scale(1)" },
  { transform: "translate(-50%, -50%) rotate(110deg) scale(0.86)", offset: 0.45 },
  { transform: "translate(-50%, -50%) rotate(180deg) scale(1)" },
];

export const FLIP_TURN_TIMING: KeyframeAnimationOptions = {
  duration: 520,
  easing: "cubic-bezier(0.2, 0.9, 0.3, 1)",
};

/** Turns the key once. Returns the animation, or null where it does not run. */
export function turnFlipKey(key: Element | null | undefined): Animation | null {
  if (!key || typeof (key as HTMLElement).animate !== "function") {
    return null;
  }
  const view = key.ownerDocument?.defaultView;
  if (view?.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
    return null;
  }
  return (key as HTMLElement).animate(FLIP_TURN_KEYFRAMES, FLIP_TURN_TIMING);
}
