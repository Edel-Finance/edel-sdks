/**
 * Edel Markets theme tokens and CSS-isolated style sheet for @edel-finance/swap-widget.
 *
 * The widget wears Edel Markets' design (Light, "the Favorite" on markets.edel.finance), the same
 * dress swaps.edel.finance gives its standalone swap page: no box around the swap (never a box in a
 * box), the send and receive amounts as the boxes on the ground, everything else standing on the
 * ground, told apart by tone instead of outlines, rectangles with soft corners instead of pills,
 * ink for what is chosen, Edel's mint for the one action, Lucide's icons and Alcyone throughout.
 * Colour values mirror the tokens at the top of edel-swaps' `src/styles.css`; shapes mirror its
 * section "The swap".
 *
 * All rules are scoped to `.edel-sw-root` with an explicit reset so the widget never inherits or
 * leaks styles when embedded in SuperNova, Loop, or partner dApps.
 */

export type SwapWidgetTheme = "dark" | "light";

/**
 * Token names of the first widget theme, kept so integrations that read them keep compiling.
 * Every value now comes from Edel Markets; see {@link EdelMarketsThemeTokens}.
 */
export interface AlpineThemeTokens {
  /** The ground the widget stands on: the host's page. The widget does not paint it. */
  bg: string;
  /** The tone of the boxes on the ground: the send and receive amounts, the receipt. */
  cardBg: string;
  /** Menus and sheets raised above the box. */
  panel2: string;
  /** A field or a key: a quiet tone of its ground. */
  surfaceBg: string;
  /** A field with the focus, a key under the pointer. */
  surfaceHover: string;
  surface4: string;
  /** Lines exist only between rows of data, and stay close to invisible. */
  border: string;
  borderStrong: string;
  /** Ink: the strongest text, and the fill of a chosen key. */
  textStrong: string;
  text: string;
  text2: string;
  textMuted: string;
  accent: string;
  accentRgb: string;
  tintRgb: string;
  accentHover: string;
  accentText: string;
  /** The one action: Edel's mint with dark ink. */
  buttonPrimaryBg: string;
  buttonPrimaryHover: string;
  buttonPrimaryText: string;
  buttonDisabledBg: string;
  buttonDisabledText: string;
  success: string;
  warning: string;
  danger: string;
  dangerSoft: string;
  dangerLine: string;
  shadow: string;
  shadowPop: string;
}

/** Edel Markets tokens: the first theme's names plus the tones Markets adds. */
export interface EdelMarketsThemeTokens extends AlpineThemeTokens {
  /** A box under the pointer: one step of tone up from `cardBg`. */
  boxHover: string;
  /** A box holding the focus: a second step up. */
  boxFocus: string;
  /** The ground's own tone, worn by chips that sit on a field (the asset, the flip). */
  surfaceRaised: string;
  surfaceRaisedHover: string;
  /** Same as `surfaceBg`: fields and keys. */
  fill: string;
  /** Same as `surfaceHover`: a field with the focus, a key under the pointer. */
  fillStrong: string;
  /** A tag: a quiet filled rectangle. */
  tag: string;
  /** What dims the widget behind its sheet. */
  scrim: string;
  textQuieter: string;
  accentSoft: string;
  successRgb: string;
  successSoft: string;
  warningSoft: string;
  /** The colour of the Edel mark. */
  logo: string;
}

/** Markets' corners, in pixels. Nothing is a pill. */
export const EDEL_MARKETS_SHAPE = {
  /** A box on the ground: the send and receive amounts, the receipt, a sheet. */
  card: 26,
  /** A menu raised above the boxes. */
  inner: 18,
  /** A single-line field, a notice, a row in a list. */
  field: 14,
  /** The turn between the two boxes. */
  turn: 14,
  /** The one action. */
  action: 16,
  /** A key. */
  key: 12,
  /** A tag, and a small key inside a field. */
  tag: 8,
  /** The smallest chip. */
  chip: 6,
} as const;

/** Alcyone first; Arial and Helvetica where the host has not loaded it. */
export const EDEL_MARKETS_FONT_STACK = "Alcyone, Arial, Helvetica, sans-serif";

export const EDEL_MARKETS_THEMES: Record<SwapWidgetTheme, EdelMarketsThemeTokens> = {
  /* Night: Edel's near-black ground, its dark green boxes one clear step up, and what lies on the
     ground a trace of mint lighter. */
  dark: {
    bg: "#020c0a",
    cardBg: "#081a15",
    boxHover: "#0a1e18",
    boxFocus: "#0c231c",
    panel2: "#0b2019",
    surfaceBg: "rgba(139, 251, 213, 0.06)",
    surfaceHover: "rgba(139, 251, 213, 0.11)",
    surface4: "rgba(139, 251, 213, 0.11)",
    surfaceRaised: "#020c0a",
    surfaceRaisedHover: "#202927",
    fill: "rgba(139, 251, 213, 0.06)",
    fillStrong: "rgba(139, 251, 213, 0.11)",
    tag: "rgba(172, 231, 204, 0.08)",
    scrim: "rgba(1, 7, 6, 0.74)",
    border: "rgba(172, 231, 204, 0.05)",
    borderStrong: "rgba(172, 231, 204, 0.08)",
    logo: "#ffffff",
    textStrong: "#ffffff",
    text: "#eff3f1",
    text2: "#c3ccc8",
    textMuted: "#9ba8a2",
    textQuieter: "#818e88",
    accent: "#8bfbd5",
    accentRgb: "139, 251, 213",
    tintRgb: "172, 231, 204",
    accentHover: "#a4fde0",
    accentText: "#04130e",
    accentSoft: "rgba(139, 251, 213, 0.12)",
    buttonPrimaryBg: "#8bfbd5",
    buttonPrimaryHover: "#a4fde0",
    buttonPrimaryText: "#03130e",
    buttonDisabledBg: "rgba(139, 251, 213, 0.06)",
    buttonDisabledText: "#9ba8a2",
    success: "#62e0b2",
    successRgb: "98, 224, 178",
    successSoft: "rgba(98, 224, 178, 0.12)",
    warning: "#f0be6d",
    warningSoft: "rgba(240, 190, 109, 0.12)",
    danger: "#f2738e",
    dangerSoft: "rgba(242, 115, 142, 0.12)",
    dangerLine: "rgba(242, 115, 142, 0.28)",
    shadow: "none",
    shadowPop: "0 32px 80px -24px rgba(0, 0, 0, 0.6)",
  },
  /* Day: a white ground, the boxes in one very light tone, neutral ink in three steps, and the
     mint deepened where it is a word, kept bright where it is the action. */
  light: {
    bg: "#ffffff",
    cardBg: "#f6f8f7",
    boxHover: "#f2f5f4",
    boxFocus: "#edf1ef",
    panel2: "#ffffff",
    surfaceBg: "rgba(12, 13, 14, 0.045)",
    surfaceHover: "rgba(12, 13, 14, 0.085)",
    surface4: "rgba(12, 13, 14, 0.085)",
    surfaceRaised: "#ffffff",
    surfaceRaisedHover: "#e2e2e2",
    fill: "rgba(12, 13, 14, 0.045)",
    fillStrong: "rgba(12, 13, 14, 0.085)",
    tag: "rgba(22, 23, 25, 0.075)",
    scrim: "rgba(20, 26, 24, 0.16)",
    border: "rgba(12, 13, 14, 0.06)",
    borderStrong: "rgba(12, 13, 14, 0.09)",
    logo: "#234038",
    textStrong: "#0c0d0e",
    text: "#17181a",
    text2: "#2f3235",
    textMuted: "#45484c",
    textQuieter: "#5d6064",
    accent: "#006a52",
    accentRgb: "0, 150, 110",
    tintRgb: "12, 13, 14",
    accentHover: "#005441",
    accentText: "#032419",
    accentSoft: "rgba(0, 150, 110, 0.1)",
    buttonPrimaryBg: "#3ae0b1",
    buttonPrimaryHover: "#2bd3a4",
    buttonPrimaryText: "#0b0c0d",
    buttonDisabledBg: "rgba(12, 13, 14, 0.045)",
    buttonDisabledText: "#45484c",
    success: "#0a734f",
    successRgb: "10, 115, 79",
    successSoft: "rgba(10, 115, 79, 0.08)",
    warning: "#a2650a",
    warningSoft: "rgba(162, 101, 10, 0.1)",
    danger: "#ae2844",
    dangerSoft: "rgba(174, 40, 68, 0.08)",
    dangerLine: "rgba(174, 40, 68, 0.28)",
    shadow: "none",
    shadowPop: "0 32px 80px -24px rgba(16, 24, 20, 0.24), 0 2px 8px rgba(16, 24, 20, 0.05)",
  },
};

/**
 * @deprecated The widget now wears Edel Markets' design. Use {@link EDEL_MARKETS_THEMES}; this
 * name points to the same tokens.
 */
export const ALPINE_FOREST_THEMES: Record<SwapWidgetTheme, AlpineThemeTokens> = EDEL_MARKETS_THEMES;

export function getIsolatedWidgetCss(theme: SwapWidgetTheme): string {
  const t = EDEL_MARKETS_THEMES[theme];
  const r = EDEL_MARKETS_SHAPE;
  const ease = "cubic-bezier(0.2, 0.9, 0.3, 1)";
  return `
/* No box around the swap: the widget stands on the host's ground; its boxes are its parts. */
.edel-sw-root {
  all: initial;
  --edel-sw-card-bg: ${t.cardBg};
  --edel-sw-ground: ${t.bg};
  position: relative;
  display: grid;
  gap: 8px;
  box-sizing: border-box;
  font-family: ${EDEL_MARKETS_FONT_STACK};
  font-variant-numeric: tabular-nums lining-nums;
  color: ${t.text};
  background: transparent;
  border: 0;
  border-radius: 0;
  padding: 0;
  width: min(452px, 100%);
  max-width: 452px;
  box-shadow: ${t.shadow};
  line-height: 1.4;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  color-scheme: ${theme};
}
.edel-sw-root *, .edel-sw-root *::before, .edel-sw-root *::after {
  box-sizing: border-box;
  font-family: inherit;
}
.edel-sw-root :is(button, a):focus-visible {
  outline: 2px solid ${t.textStrong};
  outline-offset: 2px;
}

/* Header: the Edel mark in the logo's colour, the network on a tag */
.edel-sw-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 0 0 4px 4px;
}
.edel-sw-brand {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}
.edel-sw-brand-mark {
  color: ${t.logo};
  flex-shrink: 0;
  display: block;
}
.edel-sw-title {
  font-size: 16px;
  font-weight: 500;
  letter-spacing: -0.01em;
  color: ${t.textStrong};
}
.edel-sw-badge {
  display: inline-flex;
  align-items: center;
  height: 24px;
  padding: 1px 9px 0;
  border-radius: ${r.tag}px;
  background: ${t.tag};
  color: ${t.textMuted};
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.01em;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.edel-sw-header-right {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}
.edel-sw-wallet-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 24px;
  padding: 1px 4px 0 9px;
  border-radius: ${r.tag}px;
  background: ${t.tag};
  color: ${t.text};
  font-size: 12px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.edel-sw-wallet-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: ${t.success};
  flex-shrink: 0;
}
.edel-sw-wallet-disconnect {
  display: inline-grid;
  place-items: center;
  width: 18px;
  height: 18px;
  padding: 0;
  border: 0;
  border-radius: ${r.chip}px;
  background: transparent;
  color: ${t.textMuted};
  font: inherit;
  font-size: 14px;
  line-height: 1;
  cursor: pointer;
  outline: 0;
  transition: background-color 140ms ${ease}, color 140ms ${ease};
}
.edel-sw-wallet-disconnect:hover,
.edel-sw-wallet-disconnect:focus-visible {
  background: ${t.fillStrong};
  color: ${t.textStrong};
}

/* 4-Step Progress Rail: steps on a tone, the done ones in ink */
.edel-sw-rail {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  margin: 0;
  padding: 2px 0 8px;
  list-style: none;
}
.edel-sw-rail-step {
  position: relative;
  display: flex;
  justify-content: center;
  min-width: 0;
}
.edel-sw-rail-step:not(:first-child)::before {
  content: "";
  position: absolute;
  top: 10px;
  right: calc(50% + 17px);
  left: calc(-50% + 17px);
  height: 1.5px;
  border-radius: 1px;
  background: ${t.borderStrong};
  transition: background-color 300ms ${ease};
}
.edel-sw-rail-step[data-state="done"]::before,
.edel-sw-rail-step[data-state="current"]::before {
  background: ${t.textQuieter};
}
.edel-sw-rail-inner {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  width: 100%;
  min-width: 0;
}
.edel-sw-rail-marker {
  display: grid;
  place-items: center;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: ${t.fill};
  color: ${t.textQuieter};
  font-size: 11px;
  font-variant-numeric: tabular-nums;
  font-weight: 500;
  transition: background-color 240ms ${ease}, color 240ms ${ease};
}
.edel-sw-rail-step[data-state="current"] .edel-sw-rail-marker {
  background: ${t.fillStrong};
  color: ${t.textStrong};
}
.edel-sw-rail-step[data-state="done"] .edel-sw-rail-marker {
  background: ${t.textStrong};
  color: ${t.bg};
}
.edel-sw-rail-label {
  max-width: 100%;
  overflow: hidden;
  color: ${t.textQuieter};
  font-size: 12px;
  line-height: 15px;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.edel-sw-rail-step[data-state="current"] .edel-sw-rail-label {
  color: ${t.textStrong};
  font-weight: 500;
}

/* Send / Receive: the two boxes on the ground; a box answers the pointer and the focus with a
   step of tone, no ring */
.edel-sw-pair {
  position: relative;
  display: grid;
  gap: 5px;
}
.edel-sw-box-wrap {
  position: relative;
  min-width: 0;
}
.edel-sw-box {
  display: grid;
  gap: 8px;
  padding: 20px 22px 18px;
  border-radius: ${r.card}px;
  background: ${t.cardBg};
  transition: background-color 200ms ease, box-shadow 200ms ease;
}
.edel-sw-box:hover {
  background: ${t.boxHover};
}
.edel-sw-box:focus-within,
.edel-sw-box:focus-within:hover {
  background: ${t.boxFocus};
}
/* The turn reaches 27px into each box (half its height and its ring): what sits at the edge the
   boxes share keeps clear of it. */
.edel-sw-box[data-pay="true"] {
  padding-bottom: 32px;
}
.edel-sw-flip + .edel-sw-box-wrap > .edel-sw-box {
  padding-top: 30px;
}
.edel-sw-box[data-invalid] {
  box-shadow: inset 0 0 0 1.5px ${t.danger};
}
.edel-sw-label {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-height: 22px;
  color: ${t.textMuted};
  font-size: 13.5px;
  font-weight: 400;
}
.edel-sw-label-left {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}
.edel-sw-recipient-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 22px;
  max-width: 170px;
  padding: 1px 3px 0 8px;
  border-radius: ${r.tag}px;
  background: ${t.tag};
  color: ${t.textMuted};
  font-size: 12px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  transition: background-color 140ms ${ease}, color 140ms ${ease};
}
.edel-sw-recipient-pill[data-custom="true"] {
  background: ${t.accentSoft};
  color: ${t.accent};
}
.edel-sw-recipient-status {
  display: inline-flex;
  align-items: center;
  height: 22px;
  padding: 1px 8px 0;
  border-radius: ${r.tag}px;
  font-size: 11.5px;
  font-weight: 500;
  letter-spacing: 0.01em;
  white-space: nowrap;
}
.edel-sw-recipient-status[data-status="active"] {
  background: ${t.successSoft};
  color: ${t.success};
}
.edel-sw-recipient-status[data-status="missing"] {
  background: ${t.warningSoft};
  color: ${t.warning};
}
.edel-sw-recipient-text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.edel-sw-recipient-edit-btn {
  display: inline-grid;
  place-items: center;
  width: 16px;
  height: 16px;
  padding: 0;
  border: 0;
  border-radius: ${r.chip}px;
  background: transparent;
  color: inherit;
  cursor: pointer;
  outline: 0;
  flex-shrink: 0;
  transition: background-color 140ms ${ease}, color 140ms ${ease};
}
.edel-sw-recipient-edit-btn:hover,
.edel-sw-recipient-edit-btn:focus-visible,
.edel-sw-recipient-edit-btn[aria-expanded="true"] {
  background: ${t.fillStrong};
  color: ${t.textStrong};
}
.edel-sw-recipient-editor {
  display: grid;
  gap: 6px;
  margin-top: 2px;
  padding: 10px 12px;
  border: 0;
  border-radius: ${r.field}px;
  background: ${t.surfaceRaised};
  transition: box-shadow 140ms ${ease};
}
.edel-sw-recipient-editor[data-invalid="true"] {
  box-shadow: inset 0 0 0 1.5px ${t.danger};
}
.edel-sw-recipient-input {
  width: 100%;
  min-width: 0;
  height: 28px;
  padding: 0;
  border: 0;
  border-radius: 0;
  background: transparent;
  color: ${t.textStrong};
  font: inherit;
  font-size: 13px;
  outline: 0;
}
.edel-sw-recipient-input::placeholder {
  color: ${t.textQuieter};
}
.edel-sw-recipient-error {
  color: ${t.danger};
  font-size: 12px;
  line-height: 1.35;
}
.edel-sw-recipient-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 6px;
}
.edel-sw-recipient-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 30px;
  padding: 1px 12px 0;
  border: 0;
  border-radius: ${r.tag}px;
  font: inherit;
  font-size: 12.5px;
  font-weight: 500;
  cursor: pointer;
  outline: 0;
  transition: background-color 140ms ${ease}, color 140ms ${ease};
}
.edel-sw-recipient-btn-reset {
  background: ${t.fill};
  color: ${t.text};
}
.edel-sw-recipient-btn-reset:hover,
.edel-sw-recipient-btn-reset:focus-visible {
  background: ${t.fillStrong};
  color: ${t.textStrong};
}
.edel-sw-recipient-btn-apply {
  background: ${t.textStrong};
  color: ${t.bg};
}
.edel-sw-recipient-btn-apply:hover,
.edel-sw-recipient-btn-apply:focus-visible {
  background: ${t.text};
}
.edel-sw-label-meta {
  color: ${t.textQuieter};
  font-size: 12.5px;
  font-variant-numeric: tabular-nums;
}
.edel-sw-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  min-width: 0;
}
.edel-sw-input {
  flex: 1 1 auto;
  min-width: 0;
  height: 48px;
  padding: 0;
  border: 0;
  border-radius: 0;
  background: transparent;
  box-shadow: none;
  color: ${t.textStrong};
  font: inherit;
  font-size: 40px;
  font-variant-numeric: tabular-nums;
  font-weight: 500;
  letter-spacing: -0.025em;
  outline: 0;
}
.edel-sw-input[data-empty="true"] {
  color: ${t.textQuieter};
}
.edel-sw-input::placeholder {
  color: ${t.textQuieter};
  opacity: 1;
}
.edel-sw-box-sub {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-height: 17px;
  color: ${t.textQuieter};
  font-size: 12.5px;
  font-variant-numeric: tabular-nums;
}
.edel-sw-box-sub-left {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.edel-sw-box-sub-sep {
  opacity: 0.6;
}
.edel-sw-usd-value {
  color: ${t.textQuieter};
  font-variant-numeric: tabular-nums;
}
.edel-sw-balance-wrap {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  white-space: nowrap;
}
.edel-sw-balance {
  color: ${t.textMuted};
  font-size: 12.5px;
  font-variant-numeric: tabular-nums;
  transition: color 140ms ${ease};
}
.edel-sw-balance[data-insufficient="true"] {
  color: ${t.danger};
  font-weight: 500;
}
/* What is free to use: plain, underlined only under the pointer. */
.edel-sw-max-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 18px;
  padding: 0;
  border: 0;
  border-radius: ${r.chip}px;
  background: transparent;
  color: ${t.accent};
  font: inherit;
  font-size: 12.5px;
  font-weight: 500;
  cursor: pointer;
  outline: 0;
  text-underline-offset: 4px;
}
.edel-sw-max-btn:hover,
.edel-sw-max-btn:focus-visible {
  text-decoration: underline;
}

/* The turn between the two boxes: a small box of their tone, cut out of them by a ring of ground.
   The pointer only steps its tone up; it turns over once on each click (turnFlipKey). */
.edel-sw-flip {
  position: absolute;
  top: 50%;
  left: 50%;
  z-index: 3;
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  padding: 0;
  border: 0;
  border-radius: ${r.turn}px;
  background: ${t.cardBg};
  color: ${t.text};
  cursor: pointer;
  outline: 5px solid var(--edel-sw-ground);
  box-sizing: border-box;
  transform: translate(-50%, -50%);
  transition: background-color 160ms ease, color 160ms ease, box-shadow 160ms ease,
    transform 160ms ease;
}
.edel-sw-flip:hover {
  background: ${t.boxFocus};
  color: ${t.textStrong};
}
.edel-sw-flip:active {
  transform: translate(-50%, -50%) scale(0.94);
}
.edel-sw-root .edel-sw-flip:focus-visible {
  outline: 5px solid var(--edel-sw-ground);
  outline-offset: 0;
  box-shadow: 0 0 0 7px ${t.textStrong};
}
.edel-sw-flip-icon {
  display: block;
}

/* The asset: a chip on the field in the ground's own tone, as Markets' unit */
.edel-sw-token-picker {
  flex: none;
}
.edel-sw-token-trigger {
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: 8px;
  height: 40px;
  padding: 0 12px 0 6px;
  border: 0;
  border-radius: ${r.key}px;
  background: ${t.surfaceRaised};
  color: ${t.textStrong};
  font: inherit;
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
  outline: 0;
  white-space: nowrap;
  transition: background-color 160ms ease;
}
.edel-sw-token-trigger:hover,
.edel-sw-token-trigger[aria-expanded="true"] {
  background: ${t.surfaceRaisedHover};
}
.edel-sw-on-chain {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
}
.edel-sw-on-chain-badge {
  position: absolute;
  right: -2px;
  bottom: -2px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: ${t.surfaceRaised};
}
.edel-sw-token-option .edel-sw-on-chain-badge {
  background: ${t.panel2};
}
.edel-sw-token-icon {
  display: block;
  flex-shrink: 0;
  border-radius: 50%;
}
.edel-sw-token-symbol {
  letter-spacing: -0.01em;
}
.edel-sw-token-chevron {
  color: ${t.textMuted};
  flex-shrink: 0;
  transition: transform 160ms ${ease};
}
.edel-sw-token-trigger[aria-expanded="true"] .edel-sw-token-chevron {
  transform: rotate(180deg);
}

/* Searchable Token Menu: one calm sheet raised above the boxes, no outline. It keeps one height
   while the list filters, so its search never moves; the list scrolls inside it. */
@keyframes edel-sw-select-in {
  from {
    opacity: 0;
    transform: translateY(-6px) scale(0.98);
  }
}
.edel-sw-token-menu {
  position: absolute;
  top: calc(100% + 6px);
  right: 0;
  left: 0;
  z-index: 20;
  display: flex;
  flex-direction: column;
  gap: 4px;
  height: 340px;
  overflow: hidden;
  padding: 6px;
  border-radius: ${r.inner}px;
  background: ${t.panel2};
  box-shadow: ${t.shadowPop};
  animation: edel-sw-select-in 160ms ${ease} both;
}
.edel-sw-token-search {
  display: flex;
  flex: none;
  align-items: center;
  gap: 8px;
  height: 40px;
  padding: 0 12px;
  border-radius: ${r.key}px;
  background: ${t.fill};
  color: ${t.textMuted};
  transition: background-color 160ms ease;
}
.edel-sw-token-search:focus-within {
  background: ${t.fillStrong};
}
.edel-sw-token-search input {
  flex: 1;
  min-width: 0;
  border: 0;
  background: transparent;
  color: ${t.textStrong};
  font: inherit;
  font-size: 14px;
  outline: 0;
}
.edel-sw-token-search input::placeholder {
  color: ${t.textQuieter};
}
.edel-sw-token-list {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  gap: 2px;
  min-height: 0;
  overflow-x: hidden;
  overflow-y: auto;
  overscroll-behavior: contain;
}
.edel-sw-token-option {
  display: grid;
  flex: none;
  grid-template-columns: 28px minmax(0, 1fr) auto 16px;
  align-items: center;
  gap: 10px;
  width: 100%;
  min-height: 52px;
  padding: 8px 10px;
  border: 0;
  border-radius: ${r.key}px;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
  outline: 0;
  transition: background-color 120ms ${ease};
}
.edel-sw-token-option:hover,
.edel-sw-token-option:focus-visible {
  background: ${t.fill};
}
.edel-sw-root .edel-sw-token-option:focus-visible {
  outline-offset: -2px;
}
.edel-sw-token-option[aria-selected="true"] {
  background: ${t.fill};
}
.edel-sw-token-option-text {
  display: grid;
  min-width: 0;
  line-height: 18px;
}
.edel-sw-token-option-text strong {
  color: ${t.textStrong};
  font-size: 14px;
  font-weight: 500;
}
.edel-sw-token-option-text span {
  overflow: hidden;
  color: ${t.textMuted};
  font-size: 12.5px;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.edel-sw-token-option-aside {
  color: ${t.textMuted};
  font-size: 12.5px;
  font-variant-numeric: tabular-nums;
}
.edel-sw-token-check {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: ${t.textStrong};
}
.edel-sw-token-empty {
  padding: 16px 10px;
  color: ${t.textMuted};
  font-size: 13px;
  text-align: center;
}

/* Max Slippage: a row of keys, the chosen one in ink */
.edel-sw-slippage {
  display: grid;
  gap: 10px;
  padding: 10px 0 2px;
}
.edel-sw-slippage-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 22px;
  font-size: 13.5px;
  color: ${t.textMuted};
}
.edel-sw-slippage-header strong {
  color: ${t.text};
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}
.edel-sw-slippage-pills {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  border: 0;
  margin: 0;
  padding: 0;
}
.edel-sw-pill {
  flex: 1;
  min-width: 0;
  height: 40px;
  padding: 1px 8px 0;
  border: 0;
  border-radius: ${r.key}px;
  background: ${t.fill};
  color: ${t.textMuted};
  font: inherit;
  font-size: 14px;
  font-variant-numeric: tabular-nums;
  font-weight: 500;
  cursor: pointer;
  outline: 0;
  text-align: center;
  transition: background-color 160ms ease, color 160ms ease;
}
.edel-sw-pill:hover {
  background: ${t.fillStrong};
  color: ${t.textStrong};
}
.edel-sw-pill[data-active="true"],
.edel-sw-pill[data-active="true"]:hover {
  background: ${t.textStrong};
  color: ${t.bg};
}
/* The custom slippage: its word on one line, the value flush right before the sign. */
.edel-sw-custom-wrap {
  display: flex;
  align-items: center;
  flex: 1.25;
  min-width: 0;
  height: 40px;
  padding: 1px 12px 0;
  border-radius: ${r.key}px;
  background: ${t.fill};
  white-space: nowrap;
  transition: background-color 160ms ease;
}
.edel-sw-custom-wrap:hover,
.edel-sw-custom-wrap:focus-within,
.edel-sw-custom-wrap[data-active="true"] {
  background: ${t.fillStrong};
}
.edel-sw-custom-input {
  flex: 1;
  width: auto;
  min-width: 0;
  padding: 0;
  background: transparent;
  border: 0;
  outline: 0;
  color: ${t.textStrong};
  font: inherit;
  font-size: 14px;
  font-variant-numeric: tabular-nums;
  font-weight: 500;
  text-align: right;
}
.edel-sw-custom-input::placeholder {
  color: ${t.textMuted};
  opacity: 1;
}
.edel-sw-custom-suffix {
  font-size: 13.5px;
  color: ${t.textMuted};
  margin-left: 3px;
}

/* Quote Summary and Details: rows on the ground, aligned with the words in the boxes above, a
   near-invisible line between them */
.edel-sw-quote {
  display: grid;
  border-radius: ${r.inner}px;
  overflow: hidden;
  font-size: 13.5px;
}
.edel-sw-quote-toggle {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  width: 100%;
  min-height: 48px;
  padding: 12px 22px 14px;
  border: 0;
  border-radius: ${r.inner}px;
  background: transparent;
  color: ${t.text};
  font: inherit;
  font-size: 13.5px;
  text-align: left;
  cursor: pointer;
  outline: 0;
  transition: background-color 160ms ease;
}
.edel-sw-quote-toggle:hover .edel-sw-quote-chevron {
  color: ${t.textStrong};
}
.edel-sw-root .edel-sw-quote-toggle:focus-visible {
  outline-offset: -2px;
}
.edel-sw-quote-rate {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: ${t.textStrong};
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}
.edel-sw-quote-meta {
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: 8px;
  color: ${t.textMuted};
  font-size: 12.5px;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.edel-sw-quote-gas {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: ${t.textMuted};
}
.edel-sw-gas-icon {
  display: block;
  flex-shrink: 0;
  color: ${t.textQuieter};
}
.edel-sw-quote-ttl {
  display: inline-flex;
  align-items: center;
  height: 22px;
  padding: 1px 7px 0;
  border-radius: ${r.tag}px;
  background: ${t.tag};
  color: ${t.textMuted};
  font-size: 11.5px;
  font-weight: 500;
}
.edel-sw-quote-ttl[data-expired="true"] {
  background: ${t.dangerSoft};
  color: ${t.danger};
}
@keyframes edel-sw-live-pulse {
  0%, 100% {
    opacity: 1;
    transform: scale(1);
  }
  50% {
    opacity: 0.45;
    transform: scale(0.85);
  }
}
.edel-sw-quote-live {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 22px;
  padding: 1px 8px 0;
  border-radius: ${r.tag}px;
  background: ${t.successSoft};
  color: ${t.success};
  font-size: 11.5px;
  font-weight: 500;
  letter-spacing: 0.01em;
}
.edel-sw-live-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: ${t.success};
  flex-shrink: 0;
  animation: edel-sw-live-pulse 2s ease-in-out infinite;
}
.edel-sw-quote-chevron {
  display: block;
  flex-shrink: 0;
  color: ${t.textMuted};
  transition: transform 160ms ${ease};
}
.edel-sw-quote-toggle[aria-expanded="true"] .edel-sw-quote-chevron {
  transform: rotate(180deg);
}
/* The quote's life: the line under the rate, emptying as the quote ages. */
.edel-sw-ttl-bar {
  position: absolute;
  left: 22px;
  right: 22px;
  bottom: 0;
  display: block;
  height: 1.5px;
  border-radius: 1px;
  background: ${t.borderStrong};
  overflow: hidden;
  pointer-events: none;
}
.edel-sw-ttl-fill {
  display: block;
  height: 100%;
  background: ${t.textQuieter};
  transition: width 0.25s linear;
}
.edel-sw-fees {
  display: grid;
  gap: 0;
  padding: 10px 22px 12px;
  border-top: 0;
  background: transparent;
  font-size: 13.5px;
}
.edel-sw-fee-line {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  padding: 7px 0;
  border-top: 1px solid ${t.border};
  color: ${t.textMuted};
  line-height: 18px;
}
.edel-sw-fee-line:first-child {
  border-top: 0;
  padding-top: 0;
}
.edel-sw-fee-line:last-child {
  padding-bottom: 0;
}
.edel-sw-fee-line strong {
  color: ${t.text};
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  text-align: right;
  white-space: nowrap;
}
.edel-sw-fee-note {
  padding: 0 0 7px;
  color: ${t.accent};
  font-size: 12px;
  line-height: 16px;
}
.edel-sw-quote-preapproval-note {
  padding: 8px 22px 10px;
  border-top: 1px solid ${t.border};
  background: transparent;
  color: ${t.accent};
  font-size: 12px;
  line-height: 16px;
}
.edel-sw-warning {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 14px;
  border-radius: ${r.field}px;
  background: ${t.warningSoft};
  color: ${t.warning};
  font-size: 12.5px;
  line-height: 17px;
}

/* Single-line Order Status Caption */
.edel-sw-status-caption {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 10px 14px;
  border-radius: ${r.field}px;
  background: ${t.fill};
  color: ${t.text2};
  font-size: 12.5px;
  font-variant-numeric: tabular-nums;
  line-height: 17px;
}
.edel-sw-status-caption[data-tone="success"] {
  background: ${t.successSoft};
  color: ${t.success};
}
.edel-sw-status-caption[data-tone="danger"] {
  background: ${t.dangerSoft};
  color: ${t.danger};
}
.edel-sw-status-caption strong {
  color: inherit;
  font-weight: 500;
  white-space: nowrap;
}

/* The Action: Edel's mint with dark ink, the one filled thing on a view */
.edel-sw-cta {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  min-height: 56px;
  margin-top: 6px;
  padding: 1px 18px 0;
  border-radius: ${r.action}px;
  border: 0;
  background: ${t.buttonPrimaryBg};
  color: ${t.buttonPrimaryText};
  font: inherit;
  font-size: 16px;
  font-weight: 600;
  letter-spacing: -0.005em;
  cursor: pointer;
  outline: 0;
  transition: background-color 160ms ease, color 160ms ease, transform 120ms ease;
}
.edel-sw-cta-icon {
  display: block;
  flex-shrink: 0;
}
.edel-sw-cta:hover:not(:disabled) {
  background: ${t.buttonPrimaryHover};
}
.edel-sw-cta:active:not(:disabled) {
  transform: scale(0.985);
}
.edel-sw-cta:disabled {
  background: ${t.buttonDisabledBg};
  color: ${t.buttonDisabledText};
  cursor: not-allowed;
}

/* Inline Connect Wallet Sheet: one calm sheet over the dimmed box */
@keyframes edel-sw-sheet-in {
  from {
    opacity: 0;
    transform: translateY(10px) scale(0.98);
  }
}
.edel-sw-wallet-backdrop {
  position: absolute;
  inset: 0;
  z-index: 30;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  padding: 8px;
  border-radius: ${r.card}px;
  background: ${t.scrim};
  backdrop-filter: blur(2px);
  -webkit-backdrop-filter: blur(2px);
}
.edel-sw-wallet-scrim {
  position: absolute;
  inset: 0;
  padding: 0;
  border: 0;
  border-radius: ${r.card}px;
  background: transparent;
  cursor: default;
}
.edel-sw-wallet-sheet {
  position: relative;
  z-index: 1;
  width: 100%;
  display: grid;
  gap: 12px;
  padding: 22px;
  border-radius: ${r.card}px;
  background: ${t.panel2};
  box-shadow: ${t.shadowPop};
  animation: edel-sw-sheet-in 180ms ${ease} both;
}
.edel-sw-wallet-sheet-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}
.edel-sw-wallet-sheet-title {
  font-size: 17px;
  font-weight: 500;
  letter-spacing: -0.015em;
  color: ${t.textStrong};
}
.edel-sw-wallet-sheet-close {
  display: inline-grid;
  place-items: center;
  width: 36px;
  height: 36px;
  margin: -4px -4px -4px 0;
  padding: 0;
  border: 0;
  border-radius: ${r.key}px;
  background: ${t.fill};
  color: ${t.textStrong};
  font: inherit;
  font-size: 18px;
  line-height: 1;
  cursor: pointer;
  outline: 0;
  transition: background-color 140ms ${ease}, color 140ms ${ease};
}
.edel-sw-wallet-sheet-close:hover,
.edel-sw-wallet-sheet-close:focus-visible {
  background: ${t.fillStrong};
}
.edel-sw-wallet-sheet-desc {
  color: ${t.textMuted};
  font-size: 13px;
  line-height: 18px;
}
.edel-sw-wallet-list {
  display: grid;
  gap: 6px;
}
.edel-sw-wallet-option {
  display: grid;
  grid-template-columns: 36px minmax(0, 1fr) auto;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 12px 14px;
  border: 0;
  border-radius: ${r.field}px;
  background: ${t.fill};
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
  outline: 0;
  transition: background-color 160ms ease;
}
.edel-sw-wallet-option:hover:not(:disabled),
.edel-sw-wallet-option:focus-visible:not(:disabled) {
  background: ${t.fillStrong};
}
.edel-sw-wallet-option:disabled {
  opacity: 0.65;
  cursor: wait;
}
.edel-sw-wallet-option-icon {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: ${r.tag + 2}px;
  overflow: hidden;
  background: ${t.surfaceRaised};
  color: ${t.textStrong};
  flex-shrink: 0;
}
.edel-sw-wallet-option-img {
  width: 100%;
  height: 100%;
  display: block;
  object-fit: cover;
}
.edel-sw-wallet-option-text {
  display: grid;
  min-width: 0;
  gap: 1px;
}
.edel-sw-wallet-option-text strong {
  color: ${t.textStrong};
  font-size: 14px;
  font-weight: 500;
  line-height: 18px;
}
.edel-sw-wallet-option-text span {
  overflow: hidden;
  color: ${t.textMuted};
  font-size: 12.5px;
  line-height: 17px;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.edel-sw-wallet-option-aside {
  display: inline-flex;
  align-items: center;
  color: ${t.textMuted};
  font-size: 12px;
  font-weight: 500;
  white-space: nowrap;
}

/* Error Notice: a soft box of its tone, no outline */
.edel-sw-error {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 12px 14px;
  border-radius: ${r.field}px;
  background: ${t.dangerSoft};
  font-size: 13px;
  line-height: 18px;
  color: ${t.danger};
}
.edel-sw-error-stacked {
  flex-direction: column;
  align-items: stretch;
  gap: 8px;
}
.edel-sw-error-body {
  min-width: 0;
  flex: 1 1 auto;
}
.edel-sw-error-stacked .edel-sw-error-body {
  font-weight: 500;
}
.edel-sw-error-action {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 30px;
  padding: 1px 12px 0;
  border: 0;
  border-radius: ${r.tag}px;
  background: ${t.fillStrong};
  color: ${t.textStrong};
  font: inherit;
  font-size: 12.5px;
  font-weight: 500;
  cursor: pointer;
  outline: 0;
  white-space: nowrap;
  transition: background-color 140ms ${ease}, color 140ms ${ease};
}
.edel-sw-error-action-full {
  width: 100%;
  height: 40px;
  border-radius: ${r.key}px;
}
.edel-sw-error-action:hover,
.edel-sw-error-action:focus-visible {
  background: ${t.tag};
}
.edel-sw-error-link {
  color: ${t.textStrong};
  font-weight: 500;
  text-decoration: underline;
  text-underline-offset: 3px;
  margin-left: 4px;
}

/* Animated Swap in Progress & Settled Receipt Views */
@keyframes edel-sw-view-in {
  from {
    opacity: 0;
    transform: translateY(6px) scale(0.99);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}
@keyframes edel-sw-spin {
  to {
    transform: rotate(360deg);
  }
}
@keyframes edel-sw-spin-rev {
  to {
    transform: rotate(-360deg);
  }
}
@keyframes edel-sw-glow-pulse {
  0%, 100% {
    opacity: 0.45;
    transform: scale(0.96);
  }
  50% {
    opacity: 0.9;
    transform: scale(1.06);
  }
}
@keyframes edel-sw-step-pulse {
  0%, 100% {
    opacity: 1;
    transform: scale(1);
    box-shadow: 0 0 0 0 rgba(${t.accentRgb}, 0.5);
  }
  50% {
    opacity: 0.7;
    transform: scale(0.88);
    box-shadow: 0 0 0 5px rgba(${t.accentRgb}, 0);
  }
}

.edel-sw-progress-view,
.edel-sw-settled-view {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 14px;
  padding: 16px 0 0;
  animation: edel-sw-view-in 220ms ${ease} both;
}
.edel-sw-orbital {
  position: relative;
  width: 76px;
  height: 76px;
  display: grid;
  place-items: center;
  flex-shrink: 0;
}
.edel-sw-orbital-glow {
  position: absolute;
  inset: -6px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(${t.accentRgb}, 0.22) 0%, rgba(${t.accentRgb}, 0) 70%);
  animation: edel-sw-glow-pulse 2.2s ease-in-out infinite;
  pointer-events: none;
}
.edel-sw-orbital-ring {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  border: 2.5px solid rgba(${t.accentRgb}, 0.14);
  border-top-color: ${t.accent};
  border-right-color: rgba(${t.accentRgb}, 0.55);
  animation: edel-sw-spin 1.15s cubic-bezier(0.45, 0.15, 0.55, 0.85) infinite;
}
.edel-sw-orbital-ring-inner {
  position: absolute;
  width: 52px;
  height: 52px;
  border-radius: 50%;
  border: 1.5px solid ${t.borderStrong};
  border-bottom-color: rgba(${t.accentRgb}, 0.72);
  animation: edel-sw-spin-rev 1.8s linear infinite;
}
.edel-sw-orbital-core {
  position: relative;
  z-index: 1;
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: ${t.accentSoft};
  color: ${t.accent};
}
.edel-sw-progress-copy {
  display: grid;
  gap: 4px;
  justify-items: center;
}
.edel-sw-progress-title,
.edel-sw-settled-title {
  margin: 0;
  font-size: 18px;
  font-weight: 500;
  letter-spacing: -0.02em;
  color: ${t.textStrong};
}
.edel-sw-progress-sub {
  margin: 0;
  max-width: 320px;
  font-size: 13.5px;
  line-height: 1.45;
  color: ${t.textMuted};
}
.edel-sw-eta-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 24px;
  padding: 1px 9px 0;
  border-radius: ${r.tag}px;
  background: ${t.tag};
  color: ${t.text};
  font-size: 12px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}
.edel-sw-checklist {
  width: 100%;
  margin: 0;
  padding: 18px 22px;
  list-style: none;
  display: grid;
  gap: 10px;
  border-radius: ${r.card}px;
  background: ${t.cardBg};
  text-align: left;
}
.edel-sw-check-item {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 13px;
  line-height: 1.35;
  color: ${t.textQuieter};
}
.edel-sw-check-item[data-step-state="done"] {
  color: ${t.text};
}
.edel-sw-check-item[data-step-state="active"] {
  color: ${t.textStrong};
  font-weight: 500;
}
.edel-sw-check-indicator {
  display: grid;
  place-items: center;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  flex-shrink: 0;
  background: ${t.fill};
  color: ${t.textQuieter};
}
.edel-sw-check-item[data-step-state="done"] .edel-sw-check-indicator {
  background: ${t.textStrong};
  color: ${t.bg};
}
.edel-sw-check-item[data-step-state="active"] .edel-sw-check-indicator {
  background: ${t.fillStrong};
}
.edel-sw-check-pulse {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: ${t.accent};
  animation: edel-sw-step-pulse 1.4s ease-in-out infinite;
}
.edel-sw-check-label {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* Settled: a soft green circle with Lucide's check and a faint halo. The swell, the check drawing
   itself and the one ring going out run only where motion is welcome (see the end of the sheet). */
.edel-sw-success-badge {
  position: relative;
  width: 64px;
  height: 64px;
  margin: 8px 0 4px;
  display: grid;
  place-items: center;
  flex-shrink: 0;
  border-radius: 50%;
  background: ${t.successSoft};
  color: ${t.success};
  box-shadow: 0 0 0 8px rgba(${t.successRgb}, 0.06);
}
.edel-sw-success-glow {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
}
.edel-sw-success-svg {
  position: relative;
  width: 30px;
  height: 30px;
  display: block;
}
.edel-sw-success-check {
  fill: none;
  stroke: currentColor;
  stroke-width: 2.4;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.edel-sw-receipt {
  width: 100%;
  display: grid;
  gap: 0;
  padding: 18px 22px;
  border-radius: ${r.card}px;
  background: ${t.cardBg};
  font-size: 13px;
  text-align: left;
}
.edel-sw-receipt-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 8px 0;
  border-top: 1px solid ${t.border};
  color: ${t.textMuted};
}
.edel-sw-receipt-row:first-child {
  border-top: 0;
  padding-top: 0;
}
.edel-sw-receipt-row:last-child {
  padding-bottom: 0;
}
.edel-sw-receipt-value {
  color: ${t.textStrong};
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  text-align: right;
  white-space: nowrap;
}
.edel-sw-receipt-value[data-tone="accent"] {
  color: ${t.accent};
  font-weight: 500;
}
.edel-sw-receipt-tx {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}
.edel-sw-receipt-mono {
  font-family: inherit;
  font-size: 12px;
  color: ${t.text};
}
.edel-sw-copy-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  height: 22px;
  padding: 1px 8px 0;
  border: 0;
  border-radius: ${r.tag}px;
  background: ${t.tag};
  color: ${t.textMuted};
  font: inherit;
  font-size: 11.5px;
  font-weight: 500;
  cursor: pointer;
  outline: 0;
  transition: background-color 140ms ${ease}, color 140ms ${ease};
}
.edel-sw-copy-btn:hover,
.edel-sw-copy-btn:focus-visible {
  background: ${t.fillStrong};
  color: ${t.textStrong};
}
.edel-sw-copy-btn[data-copied="true"] {
  background: ${t.successSoft};
  color: ${t.success};
}

@media (prefers-reduced-motion: reduce) {
  .edel-sw-progress-view,
  .edel-sw-settled-view,
  .edel-sw-orbital-glow,
  .edel-sw-orbital-ring,
  .edel-sw-orbital-ring-inner,
  .edel-sw-check-pulse,
  .edel-sw-live-dot {
    animation: none;
  }
  .edel-sw-cta:active:not(:disabled) {
    transform: none;
  }
  .edel-sw-flip:active {
    transform: translate(-50%, -50%);
  }
}
@media (prefers-reduced-motion: no-preference) {
  @keyframes edel-sw-orb-in {
    from {
      opacity: 0;
      transform: scale(0.6);
    }
    60% {
      opacity: 1;
      transform: scale(1.06);
    }
    to {
      transform: none;
    }
  }
  @keyframes edel-sw-check-draw {
    from {
      stroke-dashoffset: 26;
    }
    to {
      stroke-dashoffset: 0;
    }
  }
  @keyframes edel-sw-ring {
    from {
      box-shadow: 0 0 0 0 rgba(${t.successRgb}, 0.38);
    }
    to {
      box-shadow: 0 0 0 24px rgba(${t.successRgb}, 0);
    }
  }
  .edel-sw-success-badge {
    animation: edel-sw-orb-in 720ms cubic-bezier(0.16, 1, 0.3, 1) backwards;
  }
  .edel-sw-success-check {
    stroke-dasharray: 26;
    animation: edel-sw-check-draw 560ms cubic-bezier(0.16, 1, 0.3, 1) 300ms backwards;
  }
  .edel-sw-success-glow {
    animation: edel-sw-ring 1400ms ease-out 420ms;
  }
}
`.trim();
}
