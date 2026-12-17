import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import type { EdelClient } from "@edel-finance/sdk";
import { Window } from "happy-dom";
import { act } from "react";
import { createRoot } from "react-dom/client";
import { EdelSwapWidget, getIsolatedWidgetCss, SUPA_WALLET_LOGO_DATA_URI } from "../src/index.js";
import { FLIP_TURN_KEYFRAMES, FLIP_TURN_TIMING, turnFlipKey } from "../src/motion.js";

type AnimateCall = { keyframes: Keyframe[]; options: KeyframeAnimationOptions };

/** A key whose animate() records its calls, in a view that does or does not ask for less motion. */
function fakeKey(reduceMotion: boolean) {
  const calls: AnimateCall[] = [];
  const key = {
    animate: (keyframes: Keyframe[], options: KeyframeAnimationOptions) => {
      calls.push({ keyframes, options });
      return { id: "turn" } as unknown as Animation;
    },
    ownerDocument: {
      defaultView: {
        matchMedia: (query: string) => ({
          matches: reduceMotion && query === "(prefers-reduced-motion: reduce)",
        }),
      },
    },
  } as unknown as Element;
  return { key, calls };
}

describe("flip turn", () => {
  test("turns once: 0 to 110deg at scale 0.86, then 180deg at scale 1, 520ms, in place", () => {
    expect(FLIP_TURN_KEYFRAMES).toEqual([
      { transform: "translate(-50%, -50%) rotate(0deg) scale(1)" },
      { transform: "translate(-50%, -50%) rotate(110deg) scale(0.86)", offset: 0.45 },
      { transform: "translate(-50%, -50%) rotate(180deg) scale(1)" },
    ]);
    expect(FLIP_TURN_TIMING).toEqual({ duration: 520, easing: "cubic-bezier(0.2, 0.9, 0.3, 1)" });
    const { key, calls } = fakeKey(false);
    expect(turnFlipKey(key)).not.toBeNull();
    expect(calls).toEqual([{ keyframes: FLIP_TURN_KEYFRAMES, options: FLIP_TURN_TIMING }]);
  });

  test("does not turn with reduced motion, without a key, or where animate() is missing", () => {
    const { key, calls } = fakeKey(true);
    expect(turnFlipKey(key)).toBeNull();
    expect(calls).toHaveLength(0);
    expect(turnFlipKey(null)).toBeNull();
    expect(turnFlipKey(undefined)).toBeNull();
    expect(turnFlipKey({} as Element)).toBeNull();
  });

  test("the pointer never turns the key: hover only steps its tone up", () => {
    for (const theme of ["dark", "light"] as const) {
      const css = getIsolatedWidgetCss(theme);
      const hover = css.slice(
        css.indexOf("\n.edel-sw-flip:hover {"),
        css.indexOf("\n}", css.indexOf("\n.edel-sw-flip:hover {")),
      );
      expect(hover).toContain("background:");
      expect(hover).not.toContain("transform");
      expect(hover).not.toContain("rotate");
      expect(css).not.toMatch(/\.edel-sw-flip[^{]*\{[^}]*rotate\(/);
    }
  });

  test("clicking the flip in the widget turns the key and swaps the pair", async () => {
    const win = new Window({ url: "https://app.edel.finance/" });
    const prevGlobals = {
      window: globalThis.window,
      document: globalThis.document,
      HTMLElement: globalThis.HTMLElement,
      HTMLInputElement: globalThis.HTMLInputElement,
      Node: globalThis.Node,
      Event: globalThis.Event,
      IS_REACT_ACT_ENVIRONMENT: (globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT,
    };
    Object.assign(globalThis, {
      window: win,
      document: win.document,
      HTMLElement: win.HTMLElement,
      HTMLInputElement: win.HTMLInputElement,
      Node: win.Node,
      Event: win.Event,
      IS_REACT_ACT_ENVIRONMENT: true,
    });
    const turned: Element[] = [];
    const proto = win.HTMLElement.prototype as unknown as {
      animate?: (this: Element, ...args: unknown[]) => unknown;
    };
    const prevAnimate = proto.animate;
    proto.animate = function (this: Element) {
      turned.push(this);
      return {};
    };

    const container = win.document.createElement("div");
    win.document.body.appendChild(container);
    const root = createRoot(container as unknown as Element);
    const mockClient = {
      getSwapPairs: async () => [],
      getMarkets: async () => [],
      getSwapQuote: async () => {
        throw new Error("no quote in this test");
      },
    } as unknown as EdelClient;

    try {
      await act(async () => {
        root.render(<EdelSwapWidget client={mockClient} defaultFrom="CC" defaultTo="USDCx" />);
      });
      const flip = container.querySelector('[data-testid="flip-pair-btn"]') as HTMLElement | null;
      expect(flip).not.toBeNull();
      expect(turned).toHaveLength(0);
      await act(async () => {
        flip?.click();
      });
      expect(turned).toEqual([flip as unknown as Element]);
      expect(flip?.getAttribute("data-flip-count")).toBe("1");
      expect(flip?.querySelector("svg")?.getAttribute("style")).toBeNull();
    } finally {
      await act(async () => {
        root.unmount();
      });
      proto.animate = prevAnimate;
      Object.assign(globalThis, prevGlobals);
      await win.happyDOM.close();
    }
  });
});

describe("round-three details", () => {
  for (const theme of ["dark", "light"] as const) {
    const css = getIsolatedWidgetCss(theme);

    test(`${theme}: the boxes keep clear of the turn at the edge they share`, () => {
      expect(css).toContain('.edel-sw-box[data-pay="true"] {\n  padding-bottom: 32px;\n}');
      expect(css).toContain(
        ".edel-sw-flip + .edel-sw-box-wrap > .edel-sw-box {\n  padding-top: 30px;\n}",
      );
    });

    test(`${theme}: settled is a soft green circle with a halo and a 2.4 check, moving only where motion is welcome`, () => {
      const badge = css.slice(css.indexOf("\n.edel-sw-success-badge {"));
      expect(badge).toContain("border-radius: 50%;");
      expect(badge).toContain("width: 64px;");
      expect(badge).toMatch(
        /background: rgba\([\d, .]+\);\n {2}color: #[0-9a-f]{6};\n {2}box-shadow: 0 0 0 8px rgba\([\d, ]+, 0\.06\);/,
      );
      const check = css.slice(
        css.indexOf("\n.edel-sw-success-check {"),
        css.indexOf("\n}", css.indexOf("\n.edel-sw-success-check {")),
      );
      expect(check).toContain("stroke-width: 2.4;");
      expect(check).not.toContain("stroke-dasharray");
      const motion = css.slice(css.indexOf("@media (prefers-reduced-motion: no-preference) {"));
      expect(motion).toContain("stroke-dasharray: 26;");
      expect(motion).toContain("stroke-dashoffset: 26;");
      expect(motion).toContain(
        "animation: edel-sw-check-draw 560ms cubic-bezier(0.16, 1, 0.3, 1) 300ms backwards;",
      );
      expect(motion).toContain("transform: scale(0.6);");
      expect(motion).toContain("transform: scale(1.06);");
      expect(motion).toContain("animation: edel-sw-orb-in 720ms");
      expect(motion).toContain("box-shadow: 0 0 0 24px");
      expect(motion).toContain("animation: edel-sw-ring 1400ms ease-out 420ms;");
      expect(css).not.toContain("edel-sw-success-circle");
    });

    test(`${theme}: the token menu keeps one height while its list filters`, () => {
      const menu = css.slice(
        css.indexOf("\n.edel-sw-token-menu {"),
        css.indexOf("\n}", css.indexOf("\n.edel-sw-token-menu {")),
      );
      expect(menu).toContain("height: 340px;");
      expect(menu).not.toContain("max-height");
      const list = css.slice(
        css.indexOf("\n.edel-sw-token-list {"),
        css.indexOf("\n}", css.indexOf("\n.edel-sw-token-list {")),
      );
      expect(list).toContain("flex: 1 1 auto;");
      expect(list).toContain("min-height: 0;");
      expect(list).not.toContain("max-height");
    });
  }

  test("the settled badge draws Lucide's check without a circle of its own", () => {
    const source = readFileSync(new URL("../src/widget.tsx", import.meta.url), "utf8");
    const badge = source.slice(source.indexOf('className="edel-sw-success-badge"'));
    const svg = badge.slice(badge.indexOf("<svg"), badge.indexOf("</svg>"));
    expect(svg).toContain('className="edel-sw-success-svg"');
    expect(svg).toContain('viewBox="0 0 24 24"');
    expect(svg).toContain('<path className="edel-sw-success-check" d={LUCIDE_PATHS.check} />');
    expect(svg).not.toContain("<circle");
  });

  test("the Supanova mark is its white star on a black square with rx 112 on 500", () => {
    const svg = decodeURIComponent(
      SUPA_WALLET_LOGO_DATA_URI.replace("data:image/svg+xml;utf8,", ""),
    );
    expect(SUPA_WALLET_LOGO_DATA_URI.startsWith("data:image/svg+xml;utf8,%3Csvg")).toBe(true);
    expect(svg).toContain('viewBox="0 0 500 500"');
    expect(svg).toContain('<rect width="500" height="500" rx="112" fill="#000"/>');
    expect(svg).toContain('<path fill="#fff" d="M404.224 94.4163C');
    expect(svg.endsWith("</svg>")).toBe(true);
  });
});
