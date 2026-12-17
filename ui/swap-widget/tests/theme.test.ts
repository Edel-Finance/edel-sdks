import { describe, expect, test } from "bun:test";
import {
  ALPINE_FOREST_THEMES,
  EDEL_MARKETS_FONT_STACK,
  EDEL_MARKETS_SHAPE,
  EDEL_MARKETS_THEMES,
  getIsolatedWidgetCss,
  type SwapWidgetTheme,
} from "../src/index.js";

const THEMES: SwapWidgetTheme[] = ["dark", "light"];

/** The declarations of the first rule whose selector list is exactly `selector`. */
function ruleBody(css: string, selector: string): string {
  // The sheet is trimmed, so its first rule has no line break before it.
  const sheet = `\n${css}`;
  const start = sheet.indexOf(`\n${selector} {\n`);
  if (start === -1) {
    throw new Error(`No rule for ${selector}`);
  }
  const open = sheet.indexOf("{", start + selector.length);
  return sheet.slice(open + 1, sheet.indexOf("\n}", open));
}

/** Every selector of every style rule, outside @keyframes. */
function styleSelectors(css: string): string[] {
  const withoutComments = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const withoutKeyframes = withoutComments.replace(
    /@keyframes[^{]+\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g,
    "",
  );
  const withoutMedia = withoutKeyframes.replace(/@media[^{]+\{/g, "");
  const selectors: string[] = [];
  for (const match of withoutMedia.matchAll(/(^|\})\s*([^{}@]+)\{/g)) {
    // Split on commas outside parentheses, so `:is(button, a)` stays one selector.
    for (const part of match[2].split(/,(?![^(]*\))/)) {
      const trimmed = part.trim();
      if (trimmed) {
        selectors.push(trimmed);
      }
    }
  }
  return selectors;
}

describe("Edel Markets theme", () => {
  test("night: Edel's ground, the box one step up, fields in mint at 6% and 11% with the focus", () => {
    const t = EDEL_MARKETS_THEMES.dark;
    expect(t.bg).toBe("#020c0a");
    expect(t.cardBg).toBe("#081a15");
    expect(t.boxHover).toBe("#0a1e18");
    expect(t.boxFocus).toBe("#0c231c");
    expect(t.fill).toBe("rgba(139, 251, 213, 0.06)");
    expect(t.fillStrong).toBe("rgba(139, 251, 213, 0.11)");
    expect(t.surfaceBg).toBe(t.fill);
    expect(t.surfaceHover).toBe(t.fillStrong);
    expect(t.surfaceRaised).toBe(t.bg);
    expect(t.textStrong).toBe("#ffffff");
    expect(t.buttonPrimaryBg).toBe("#8bfbd5");
    expect(t.buttonPrimaryText).toBe("#03130e");
    expect(t.shadow).toBe("none");
  });

  test("day: a white ground, the box in a light tone, fields in ink at 4.5% and 8.5% with the focus", () => {
    const t = EDEL_MARKETS_THEMES.light;
    expect(t.bg).toBe("#ffffff");
    expect(t.cardBg).toBe("#f6f8f7");
    expect(t.boxHover).toBe("#f2f5f4");
    expect(t.boxFocus).toBe("#edf1ef");
    expect(t.fill).toBe("rgba(12, 13, 14, 0.045)");
    expect(t.fillStrong).toBe("rgba(12, 13, 14, 0.085)");
    expect(t.surfaceBg).toBe(t.fill);
    expect(t.surfaceHover).toBe(t.fillStrong);
    expect(t.surfaceRaised).toBe(t.bg);
    expect(t.textStrong).toBe("#0c0d0e");
    expect(t.accent).toBe("#006a52");
    expect(t.buttonPrimaryBg).toBe("#3ae0b1");
    expect(t.buttonPrimaryText).toBe("#0b0c0d");
    expect(t.shadow).toBe("none");
  });

  test("the Alpine Forest name stays exported and points to the Markets tokens", () => {
    expect(ALPINE_FOREST_THEMES).toBe(EDEL_MARKETS_THEMES);
  });

  test("shapes follow Markets: boxes 26, menus 18, fields 14, the turn 14, action 16, keys 12, tags 8", () => {
    expect(EDEL_MARKETS_SHAPE).toEqual({
      card: 26,
      inner: 18,
      field: 14,
      turn: 14,
      action: 16,
      key: 12,
      tag: 8,
      chip: 6,
    });
    expect(EDEL_MARKETS_FONT_STACK).toBe("Alcyone, Arial, Helvetica, sans-serif");
  });

  for (const theme of THEMES) {
    describe(`${theme} style sheet`, () => {
      const t = EDEL_MARKETS_THEMES[theme];
      const css = getIsolatedWidgetCss(theme);

      test("stays isolated: a reset on the root and every rule scoped to an edel-sw class", () => {
        const root = ruleBody(css, ".edel-sw-root");
        expect(root).toContain("all: initial;");
        expect(root).toContain(`color-scheme: ${theme};`);
        const selectors = styleSelectors(css);
        expect(selectors.length).toBeGreaterThan(100);
        for (const selector of selectors) {
          expect(selector.startsWith(".edel-sw-")).toBe(true);
        }
      });

      test("no box around the swap: the root paints nothing and sets the ground for the ring", () => {
        const root = ruleBody(css, ".edel-sw-root");
        expect(root).toContain("background: transparent;");
        expect(root).toContain("padding: 0;");
        expect(root).toContain("border: 0;");
        expect(root).toContain("border-radius: 0;");
        expect(root).toContain("box-shadow: none;");
        expect(root).toContain(`--edel-sw-ground: ${t.bg};`);
        expect(root).toContain(`font-family: ${EDEL_MARKETS_FONT_STACK};`);
      });

      test("the turn: a 44px key of the boxes' tone, 14px corners, cut out by a ring of ground, a tone up under the pointer", () => {
        const flip = ruleBody(css, ".edel-sw-flip");
        expect(flip).toContain("width: 44px;");
        expect(flip).toContain("border-radius: 14px;");
        expect(flip).toContain(`background: ${t.cardBg};`);
        expect(flip).toContain("outline: 5px solid var(--edel-sw-ground);");
        expect(ruleBody(css, ".edel-sw-flip:hover")).toContain(`background: ${t.boxFocus};`);
      });

      test("nothing is drawn with an outline ring or a pill radius", () => {
        expect(css).not.toMatch(/inset 0 0 0 1px/);
        expect(css).not.toMatch(/border: 1px solid/);
        expect(css).not.toContain("999px");
        expect(css).not.toContain("monospace");
      });

      test("the send and receive boxes: the panel tone, 26px corners, a step up with the pointer and the focus", () => {
        const box = ruleBody(css, ".edel-sw-box");
        expect(box).toContain("border-radius: 26px;");
        expect(box).toContain(`background: ${t.cardBg};`);
        expect(box).toContain("padding: 20px 22px 18px;");
        expect(ruleBody(css, ".edel-sw-box:hover")).toContain(`background: ${t.boxHover};`);
        expect(
          ruleBody(css, ".edel-sw-box:focus-within,\n.edel-sw-box:focus-within:hover"),
        ).toContain(`background: ${t.boxFocus};`);
        expect(ruleBody(css, ".edel-sw-recipient-editor")).toContain("border-radius: 14px;");
        expect(ruleBody(css, ".edel-sw-error")).toContain("border-radius: 14px;");
      });

      test("keys are 12px rectangles on a tone, the chosen slippage in ink", () => {
        const pill = ruleBody(css, ".edel-sw-pill");
        expect(pill).toContain("border-radius: 12px;");
        expect(pill).toContain(`background: ${t.fill};`);
        const chosen = ruleBody(
          css,
          '.edel-sw-pill[data-active="true"],\n.edel-sw-pill[data-active="true"]:hover',
        );
        expect(chosen).toContain(`background: ${t.textStrong};`);
        expect(chosen).toContain(`color: ${t.bg};`);
        const token = ruleBody(css, ".edel-sw-token-trigger");
        expect(token).toContain("border-radius: 12px;");
        expect(token).toContain(`background: ${t.surfaceRaised};`);
      });

      test("tags are 8px filled rectangles", () => {
        for (const selector of [
          ".edel-sw-badge",
          ".edel-sw-wallet-pill",
          ".edel-sw-recipient-pill",
          ".edel-sw-quote-ttl",
          ".edel-sw-quote-live",
        ]) {
          expect(ruleBody(css, selector)).toContain("border-radius: 8px;");
        }
        expect(ruleBody(css, ".edel-sw-badge")).toContain(`background: ${t.tag};`);
      });

      test("the one action is mint with dark ink, 56px tall with 16px corners", () => {
        const cta = ruleBody(css, ".edel-sw-cta");
        expect(cta).toContain(`background: ${t.buttonPrimaryBg};`);
        expect(cta).toContain(`color: ${t.buttonPrimaryText};`);
        expect(cta).toContain("min-height: 56px;");
        expect(cta).toContain("border-radius: 16px;");
        expect(ruleBody(css, ".edel-sw-cta:disabled")).toContain(
          `background: ${t.buttonDisabledBg};`,
        );
      });

      test("keyboard focus shows as an ink outline", () => {
        expect(ruleBody(css, ".edel-sw-root :is(button, a):focus-visible")).toContain(
          `outline: 2px solid ${t.textStrong};`,
        );
      });
    });
  }
});
