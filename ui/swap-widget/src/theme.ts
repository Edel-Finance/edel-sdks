/**
 * Alpine Forest II theme tokens and CSS-isolated style sheet for @edel-finance/swap-widget.
 *
 * Refined dark and light Alpine Forest palettes with generous rounded surfaces,
 * tabular numerals, zero vertical scrollbars on numeric outputs, slim scrollbars,
 * and mobile-safe pickers that stay inside the visible viewport.
 *
 * All rules are scoped to `.edel-sw-root` with an explicit reset so the widget
 * never inherits or leaks styles when embedded in SuperNova, Loop, or partner dApps.
 */

export type SwapWidgetTheme = "dark" | "light";

export interface AlpineThemeTokens {
  bg: string;
  cardBg: string;
  panel2: string;
  surfaceBg: string;
  surfaceHover: string;
  surface4: string;
  border: string;
  borderStrong: string;
  textStrong: string;
  text: string;
  text2: string;
  textMuted: string;
  accent: string;
  accentRgb: string;
  tintRgb: string;
  accentHover: string;
  accentText: string;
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

export const ALPINE_FOREST_THEMES: Record<SwapWidgetTheme, AlpineThemeTokens> = {
  dark: {
    bg: "#020303",
    cardBg: "#090b0a",
    panel2: "#0e1312",
    surfaceBg: "#060807",
    surfaceHover: "#121b18",
    surface4: "#17231f",
    border: "rgba(255, 255, 255, 0.08)",
    borderStrong: "rgba(255, 255, 255, 0.14)",
    textStrong: "#f5fbf8",
    text: "#eff5f2",
    text2: "#c5d2cc",
    textMuted: "#9aa8a2",
    accent: "#8bfbd5",
    accentRgb: "139, 251, 213",
    tintRgb: "172, 231, 204",
    accentHover: "#a4fde0",
    accentText: "#03130e",
    buttonPrimaryBg: "#8bfbd5",
    buttonPrimaryHover: "#a4fde0",
    buttonPrimaryText: "#03130e",
    buttonDisabledBg: "#0e1312",
    buttonDisabledText: "#7f8f88",
    success: "#62e0b2",
    warning: "#f0be6d",
    danger: "#f2738e",
    dangerSoft: "rgba(242, 115, 142, 0.1)",
    dangerLine: "rgba(242, 115, 142, 0.28)",
    shadow: "0 24px 72px rgba(0, 0, 0, 0.48)",
    shadowPop: "0 24px 64px rgba(0, 0, 0, 0.58), 0 2px 10px rgba(0, 0, 0, 0.36)",
  },
  light: {
    bg: "#fbfcfb",
    cardBg: "#ffffff",
    panel2: "#ffffff",
    surfaceBg: "#f7faf9",
    surfaceHover: "#edf3f0",
    surface4: "#e3ece8",
    border: "rgba(10, 36, 28, 0.1)",
    borderStrong: "rgba(10, 36, 28, 0.16)",
    textStrong: "#04130e",
    text: "#0b1e17",
    text2: "#3f514a",
    textMuted: "#56685f",
    accent: "#006a52",
    accentRgb: "0, 150, 110",
    tintRgb: "10, 36, 28",
    accentHover: "#005441",
    accentText: "#032419",
    buttonPrimaryBg: "#3ae0b1",
    buttonPrimaryHover: "#2bd3a4",
    buttonPrimaryText: "#032419",
    buttonDisabledBg: "#f0f4f2",
    buttonDisabledText: "#6f8178",
    success: "#0a734f",
    warning: "#a2650a",
    danger: "#ae2844",
    dangerSoft: "rgba(174, 40, 68, 0.08)",
    dangerLine: "rgba(174, 40, 68, 0.24)",
    shadow: "0 20px 60px rgba(10, 36, 28, 0.09)",
    shadowPop: "0 20px 56px rgba(10, 36, 28, 0.15), 0 2px 8px rgba(10, 36, 28, 0.07)",
  },
};

export function getIsolatedWidgetCss(theme: SwapWidgetTheme): string {
  const t = ALPINE_FOREST_THEMES[theme];
  const ease = "cubic-bezier(0.22, 1, 0.36, 1)";
  const backdropBg = theme === "dark" ? "rgba(2, 5, 4, 0.72)" : "rgba(10, 36, 28, 0.28)";
  const raisedBg = theme === "dark" ? t.panel2 : "#f0f4f2";
  const scrollThumb = theme === "dark" ? "rgba(154, 168, 162, 0.35)" : "rgba(86, 104, 95, 0.3)";

  return `
.edel-sw-root {
  all: initial;
  --edel-sw-card-bg: ${t.cardBg};
  position: relative;
  display: grid;
  gap: 12px;
  box-sizing: border-box;
  font-family: -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", Roboto, sans-serif;
  font-variant-numeric: tabular-nums lining-nums;
  color: ${t.text};
  background: ${t.cardBg};
  border: 1px solid ${t.borderStrong};
  border-radius: 26px;
  padding: 16px;
  width: min(464px, 100%);
  max-width: 464px;
  box-shadow: ${t.shadow};
  line-height: 1.42;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  color-scheme: ${theme};
}
.edel-sw-root *, .edel-sw-root *::before, .edel-sw-root *::after {
  box-sizing: border-box;
  font-family: inherit;
}
.edel-sw-root * {
  scrollbar-width: thin;
  scrollbar-color: ${scrollThumb} transparent;
}
.edel-sw-root *::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}
.edel-sw-root *::-webkit-scrollbar-track,
.edel-sw-root *::-webkit-scrollbar-corner {
  background: transparent;
}
.edel-sw-root *::-webkit-scrollbar-thumb {
  background: ${scrollThumb};
  border-radius: 999px;
}

/* Clean Top Bar */
.edel-sw-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 2px 4px;
  min-height: 34px;
}
.edel-sw-brand {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}
.edel-sw-brand-mark {
  color: ${t.accent};
  flex-shrink: 0;
  display: block;
}
.edel-sw-title {
  font-size: 16px;
  font-weight: 600;
  letter-spacing: -0.02em;
  color: ${t.textStrong};
  white-space: nowrap;
}
.edel-sw-header-right {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  flex-wrap: nowrap;
}
.edel-sw-badge {
  display: inline-flex;
  align-items: center;
  height: 28px;
  padding: 0 9px;
  border-radius: 999px;
  border: 1px solid ${t.border};
  background: transparent;
  color: ${t.textMuted};
  font-size: 11px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.edel-sw-slippage-trigger {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 30px;
  padding: 0 11px;
  border-radius: 999px;
  border: 1px solid ${t.borderStrong};
  background: transparent;
  color: ${t.text2};
  font: inherit;
  font-size: 12px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  cursor: pointer;
  outline: 0;
  transition: background-color 150ms ${ease}, border-color 150ms ${ease}, color 150ms ${ease};
}
.edel-sw-slippage-trigger:hover,
.edel-sw-slippage-trigger:focus-visible,
.edel-sw-slippage-trigger[aria-expanded="true"] {
  background: rgba(${t.accentRgb}, 0.1);
  border-color: rgba(${t.accentRgb}, 0.34);
  color: ${t.accent};
}
.edel-sw-wallet-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 28px;
  padding: 0 6px 0 9px;
  border-radius: 999px;
  background: rgba(${t.accentRgb}, 0.12);
  border: 1px solid rgba(${t.accentRgb}, 0.28);
  color: ${t.accent};
  font-size: 11.5px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  max-width: 148px;
}
.edel-sw-wallet-pill > span:nth-child(2) {
  overflow: hidden;
  text-overflow: ellipsis;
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
  width: 16px;
  height: 16px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: ${t.text2};
  font: inherit;
  font-size: 13px;
  line-height: 1;
  cursor: pointer;
  outline: 0;
  transition: background-color 140ms ${ease}, color 140ms ${ease};
}
.edel-sw-wallet-disconnect:hover,
.edel-sw-wallet-disconnect:focus-visible {
  background: rgba(${t.tintRgb}, 0.14);
  color: ${t.textStrong};
}

/* 4-Step Progress Rail (shown during active review, signing, and settlement) */
.edel-sw-rail {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  margin: 0;
  padding: 2px 0;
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
  right: calc(50% + 15px);
  left: calc(-50% + 15px);
  height: 2px;
  border-radius: 1px;
  background: rgba(${t.tintRgb}, 0.1);
  transition: background-color 300ms ${ease};
}
.edel-sw-rail-step[data-state="done"]::before,
.edel-sw-rail-step[data-state="current"]::before {
  background: rgba(${t.accentRgb}, 0.55);
}
.edel-sw-rail-inner {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  width: 100%;
  min-width: 0;
}
.edel-sw-rail-marker {
  display: grid;
  place-items: center;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  box-shadow: inset 0 0 0 1.5px rgba(${t.tintRgb}, 0.18);
  color: ${t.textMuted};
  font-size: 11px;
  font-variant-numeric: tabular-nums;
  font-weight: 600;
  transition: background-color 240ms ${ease}, box-shadow 240ms ${ease}, color 240ms ${ease};
}
.edel-sw-rail-step[data-state="current"] .edel-sw-rail-marker {
  background: rgba(${t.accentRgb}, 0.12);
  box-shadow: inset 0 0 0 1.5px ${t.accent};
  color: ${t.accent};
}
.edel-sw-rail-step[data-state="done"] .edel-sw-rail-marker {
  background: ${t.accent};
  box-shadow: none;
  color: ${t.buttonPrimaryText};
}
.edel-sw-rail-label {
  max-width: 100%;
  overflow: hidden;
  color: ${t.textMuted};
  font-size: 11.5px;
  line-height: 15px;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.edel-sw-rail-step[data-state="current"] .edel-sw-rail-label {
  color: ${t.textStrong};
  font-weight: 600;
}

/* Send / Receive Pair & Generous Wells */
.edel-sw-pair {
  position: relative;
  display: grid;
  gap: 6px;
}
.edel-sw-box-wrap {
  position: relative;
  min-width: 0;
}
.edel-sw-box {
  display: grid;
  gap: 8px;
  padding: 16px 18px;
  border-radius: 20px;
  background: ${t.surfaceBg};
  border: 1px solid ${t.border};
  transition: border-color 150ms ${ease};
}
.edel-sw-box[data-pay]:focus-within {
  border-color: ${t.accent};
}
.edel-sw-box[data-invalid="true"] {
  border-color: ${t.danger};
}
.edel-sw-label {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-height: 22px;
  color: ${t.textMuted};
  font-size: 13px;
  font-weight: 400;
}
.edel-sw-label-left {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}
.edel-sw-label-right {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}
.edel-sw-recipient-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 22px;
  max-width: 176px;
  padding: 0 4px 0 8px;
  border-radius: 999px;
  background: transparent;
  color: ${t.text2};
  font-size: 12px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  transition: background-color 140ms ${ease}, color 140ms ${ease};
}
.edel-sw-recipient-pill[data-custom="true"] {
  background: rgba(${t.accentRgb}, 0.12);
  border: 1px solid rgba(${t.accentRgb}, 0.34);
  color: ${t.accent};
}
.edel-sw-recipient-status {
  display: inline-flex;
  align-items: center;
  height: 20px;
  padding: 0 7px;
  border-radius: 999px;
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.01em;
  white-space: nowrap;
}
.edel-sw-recipient-status[data-status="active"] {
  background: rgba(${t.accentRgb}, 0.12);
  border: 1px solid rgba(${t.accentRgb}, 0.28);
  color: ${t.success};
}
.edel-sw-recipient-status[data-status="missing"] {
  background: rgba(240, 190, 109, 0.12);
  border: 1px solid rgba(240, 190, 109, 0.32);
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
  width: 18px;
  height: 18px;
  padding: 0;
  border: 0;
  border-radius: 999px;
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
  background: rgba(${t.accentRgb}, 0.18);
  color: ${t.accent};
}
.edel-sw-recipient-editor {
  display: grid;
  gap: 8px;
  margin-top: 2px;
  padding: 10px 12px;
  border-radius: 14px;
  background: ${t.panel2};
  border: 1px solid ${t.borderStrong};
  transition: border-color 140ms ${ease};
}
.edel-sw-recipient-editor:focus-within {
  border-color: ${t.accent};
}
.edel-sw-recipient-editor[data-invalid="true"] {
  border-color: ${t.danger};
}
.edel-sw-recipient-input {
  width: 100%;
  min-width: 0;
  height: 32px;
  padding: 0 8px;
  border: 1px solid ${t.border};
  border-radius: 8px;
  background: ${t.surfaceBg};
  color: ${t.textStrong};
  font: inherit;
  font-size: 12px;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  outline: 0;
}
.edel-sw-recipient-input::placeholder {
  color: ${t.textMuted};
  font-family: inherit;
}
.edel-sw-recipient-error {
  color: ${t.danger};
  font-size: 11.5px;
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
  height: 28px;
  padding: 0 12px;
  border: 0;
  border-radius: 999px;
  font: inherit;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  outline: 0;
  transition: background-color 140ms ${ease}, color 140ms ${ease};
}
.edel-sw-recipient-btn-reset {
  background: ${raisedBg};
  color: ${t.text2};
  border: 1px solid ${t.borderStrong};
}
.edel-sw-recipient-btn-reset:hover,
.edel-sw-recipient-btn-reset:focus-visible {
  background: ${t.surfaceHover};
  color: ${t.textStrong};
}
.edel-sw-recipient-btn-apply {
  background: ${t.buttonPrimaryBg};
  color: ${t.buttonPrimaryText};
  font-weight: 600;
}
.edel-sw-recipient-btn-apply:hover,
.edel-sw-recipient-btn-apply:focus-visible {
  background: ${t.buttonPrimaryHover};
}
.edel-sw-label-meta {
  color: ${t.textMuted};
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.edel-sw-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  min-width: 0;
}
.edel-sw-input {
  flex: 1 1 auto;
  min-width: 0;
  width: 100%;
  height: 44px;
  padding: 0;
  border: 0;
  border-radius: 0;
  background: transparent;
  box-shadow: none;
  color: ${t.textStrong};
  font-size: 34px;
  line-height: 1.15;
  font-variant-numeric: tabular-nums lining-nums;
  font-weight: 500;
  letter-spacing: -0.025em;
  outline: 0;
  overflow: hidden;
  overflow-y: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.edel-sw-input[data-long="true"] {
  font-size: 26px;
}
.edel-sw-input[data-empty="true"] {
  color: ${t.textMuted};
}
.edel-sw-input[data-invalid="true"] {
  color: ${t.danger};
}
.edel-sw-input::placeholder {
  color: ${t.textMuted};
}
.edel-sw-box-sub {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-height: 20px;
  color: ${t.textMuted};
  font-size: 12px;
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
  opacity: 0.5;
}
.edel-sw-usd-value {
  color: ${t.textMuted};
  font-variant-numeric: tabular-nums;
}
.edel-sw-token-name {
  color: ${t.textMuted};
  opacity: 0.78;
  overflow: hidden;
  text-overflow: ellipsis;
}
.edel-sw-balance-wrap {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  white-space: nowrap;
}
.edel-sw-balance {
  color: ${t.textMuted};
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  transition: color 140ms ${ease};
}
.edel-sw-balance[data-insufficient="true"] {
  color: ${theme === "dark" ? "#ff6b7a" : t.danger};
  font-weight: 500;
}
.edel-sw-max-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 20px;
  padding: 0 8px;
  border: 0;
  border-radius: 999px;
  background: rgba(${t.accentRgb}, 0.12);
  color: ${t.accent};
  font: inherit;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.01em;
  cursor: pointer;
  outline: 0;
  transition: background-color 140ms ${ease}, color 140ms ${ease};
}
.edel-sw-max-btn:hover,
.edel-sw-max-btn:focus-visible {
  background: rgba(${t.accentRgb}, 0.22);
}

/* Crisp Circular Flip Button Centered on the Seam */
.edel-sw-flip {
  position: absolute;
  top: 50%;
  left: 50%;
  z-index: 3;
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  padding: 0;
  border: 1px solid ${t.borderStrong};
  outline: 4px solid ${t.cardBg};
  border-radius: 50%;
  background: ${raisedBg};
  color: ${t.accent};
  cursor: pointer;
  transform: translate(-50%, -50%);
  transition: background-color 150ms ${ease}, border-color 150ms ${ease}, color 150ms ${ease};
}
.edel-sw-flip:hover {
  background: ${t.surfaceHover};
  border-color: rgba(${t.accentRgb}, 0.42);
}
.edel-sw-flip:focus-visible {
  box-shadow: 0 0 0 2px rgba(${t.accentRgb}, 0.55);
}
.edel-sw-flip-icon {
  display: block;
  transition: transform 220ms ${ease};
}

/* Rounded Pill Token Selector & Canton Mini-Badge */
.edel-sw-token-picker {
  flex: none;
}
.edel-sw-token-trigger {
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: 8px;
  height: 42px;
  padding: 0 12px 0 8px;
  border: 1px solid ${t.borderStrong};
  border-radius: 999px;
  background: ${raisedBg};
  color: ${t.textStrong};
  font: inherit;
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
  outline: 0;
  white-space: nowrap;
  transition: background-color 140ms ${ease}, border-color 140ms ${ease};
}
.edel-sw-token-trigger:hover {
  background: ${t.surfaceHover};
  border-color: rgba(${t.accentRgb}, 0.35);
}
.edel-sw-token-trigger:focus-visible,
.edel-sw-token-trigger[aria-expanded="true"] {
  background: ${t.surfaceHover};
  border-color: ${t.accent};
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
  background: ${t.cardBg};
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

/* Mobile-Safe Searchable Token Dropdown */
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
  z-index: 24;
  display: flex;
  flex-direction: column;
  gap: 6px;
  max-height: min(310px, 52dvh);
  max-width: 100%;
  overflow: hidden;
  padding: 8px;
  border-radius: 18px;
  background: ${t.panel2};
  border: 1px solid ${t.borderStrong};
  box-shadow: ${t.shadowPop};
  animation: edel-sw-select-in 160ms ${ease} both;
}
.edel-sw-token-menu[data-placement="up"] {
  top: auto;
  bottom: calc(100% + 6px);
}
.edel-sw-token-search {
  display: flex;
  flex: none;
  align-items: center;
  gap: 8px;
  height: 40px;
  padding: 0 12px;
  border-radius: 12px;
  background: ${t.surfaceBg};
  border: 1px solid ${t.border};
  color: ${t.textMuted};
}
.edel-sw-token-search:focus-within {
  border-color: ${t.accent};
}
.edel-sw-token-search input {
  flex: 1;
  min-width: 0;
  border: 0;
  background: transparent;
  color: ${t.textStrong};
  font: inherit;
  font-size: 13.5px;
  outline: 0;
}
.edel-sw-token-search input::placeholder {
  color: ${t.textMuted};
}
.edel-sw-token-list {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  gap: 2px;
  min-height: 0;
  max-height: min(236px, 38dvh);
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
  min-height: 50px;
  padding: 8px 10px;
  border: 0;
  border-radius: 12px;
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
  background: ${t.surfaceHover};
}
.edel-sw-token-option[aria-selected="true"] {
  background: rgba(${t.accentRgb}, 0.08);
}
.edel-sw-token-option-text {
  display: grid;
  min-width: 0;
  line-height: 17px;
}
.edel-sw-token-option-text strong {
  color: ${t.textStrong};
  font-size: 14px;
  font-weight: 500;
}
.edel-sw-token-option-text span {
  overflow: hidden;
  color: ${t.textMuted};
  font-size: 12px;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.edel-sw-token-option-aside {
  color: ${t.textMuted};
  font-size: 12px;
  font-variant-numeric: tabular-nums;
}
.edel-sw-token-check {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: ${t.accent};
}
.edel-sw-token-empty {
  padding: 16px 10px;
  color: ${t.textMuted};
  font-size: 12.5px;
  text-align: center;
}

/* Sleek Slippage Popover Panel */
.edel-sw-slippage {
  position: absolute;
  top: 56px;
  right: 16px;
  left: 16px;
  z-index: 26;
  display: grid;
  gap: 10px;
  padding: 14px 16px;
  border-radius: 18px;
  background: ${t.panel2};
  border: 1px solid ${t.borderStrong};
  box-shadow: ${t.shadowPop};
  animation: edel-sw-select-in 150ms ${ease} both;
}
.edel-sw-slippage-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 13px;
  color: ${t.text2};
}
.edel-sw-slippage-header-right {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.edel-sw-slippage-header strong {
  color: ${t.textStrong};
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
.edel-sw-slippage-close {
  display: inline-grid;
  place-items: center;
  width: 24px;
  height: 24px;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: ${t.textMuted};
  font: inherit;
  font-size: 16px;
  line-height: 1;
  cursor: pointer;
  outline: 0;
  transition: background-color 140ms ${ease}, color 140ms ${ease};
}
.edel-sw-slippage-close:hover,
.edel-sw-slippage-close:focus-visible {
  background: ${t.surfaceHover};
  color: ${t.textStrong};
}
.edel-sw-slippage-desc {
  margin: 0;
  font-size: 12px;
  color: ${t.textMuted};
  line-height: 1.4;
}
.edel-sw-slippage-pills {
  display: flex;
  align-items: center;
  gap: 6px;
  border: 0;
  margin: 0;
  padding: 0;
}
.edel-sw-pill {
  flex: 1;
  height: 34px;
  padding: 0 10px;
  border: 1px solid ${t.borderStrong};
  border-radius: 999px;
  background: ${t.surfaceBg};
  color: ${t.text2};
  font: inherit;
  font-size: 12.5px;
  font-variant-numeric: tabular-nums;
  font-weight: 500;
  cursor: pointer;
  outline: 0;
  text-align: center;
  transition: background-color 140ms ${ease}, border-color 140ms ${ease}, color 140ms ${ease};
}
.edel-sw-pill:hover {
  background: ${t.surfaceHover};
  color: ${t.textStrong};
}
.edel-sw-pill:focus-visible {
  border-color: ${t.accent};
}
.edel-sw-pill[data-active="true"] {
  background: rgba(${t.accentRgb}, 0.14);
  border-color: rgba(${t.accentRgb}, 0.36);
  color: ${t.accent};
}
.edel-sw-custom-wrap {
  display: flex;
  align-items: center;
  flex: 1.3;
  height: 34px;
  background: ${t.surfaceBg};
  border: 1px solid ${t.borderStrong};
  border-radius: 999px;
  padding: 0 12px;
  transition: border-color 140ms ${ease}, background-color 140ms ${ease};
}
.edel-sw-custom-wrap:focus-within,
.edel-sw-custom-wrap[data-active="true"] {
  background: rgba(${t.accentRgb}, 0.08);
  border-color: ${t.accent};
}
.edel-sw-custom-input {
  width: 100%;
  background: transparent;
  border: 0;
  outline: 0;
  color: ${t.textStrong};
  font-size: 12.5px;
  font-variant-numeric: tabular-nums;
  font-weight: 500;
  min-width: 0;
}
.edel-sw-custom-input::placeholder {
  color: ${t.textMuted};
}
.edel-sw-custom-suffix {
  font-size: 12px;
  color: ${t.textMuted};
  margin-left: 2px;
}

/* Clean Quote Summary & Accordion */
.edel-sw-quote,
.edel-sw-quote-empty {
  display: grid;
  gap: 0;
  padding: 2px 10px 4px;
  font-size: 13px;
}
.edel-sw-quote-toggle {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  width: 100%;
  min-height: 40px;
  padding: 6px 0 10px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: ${t.text};
  font: inherit;
  font-size: 13px;
  text-align: left;
  cursor: pointer;
  outline: 0;
  transition: color 140ms ${ease};
}
.edel-sw-quote-toggle:disabled {
  cursor: default;
}
.edel-sw-quote-toggle:hover:not(:disabled) .edel-sw-quote-details-label {
  text-decoration: underline;
  text-underline-offset: 4px;
}
.edel-sw-quote-toggle:focus-visible {
  box-shadow: 0 0 0 1.5px rgba(${t.accentRgb}, 0.55);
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
  margin-left: auto;
  color: ${t.textMuted};
  font-size: 12px;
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
  color: ${t.textMuted};
}
.edel-sw-quote-details-label {
  color: ${t.accent};
  font-weight: 500;
  font-size: 12.5px;
}
.edel-sw-quote-ttl {
  display: inline-flex;
  align-items: center;
  height: 20px;
  padding: 0 7px;
  border-radius: 999px;
  background: ${raisedBg};
  border: 1px solid ${t.border};
  color: ${t.text2};
  font-size: 11px;
  font-weight: 500;
}
.edel-sw-quote-ttl[data-expired="true"] {
  background: ${t.dangerSoft};
  border-color: ${t.dangerLine};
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
  height: 20px;
  padding: 0 7px;
  border-radius: 999px;
  background: rgba(${t.accentRgb}, 0.12);
  color: ${t.success};
  font-size: 11px;
  font-weight: 600;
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
  color: ${t.accent};
  transition: transform 180ms ${ease};
}
.edel-sw-quote-toggle[aria-expanded="true"] .edel-sw-quote-chevron {
  transform: rotate(180deg);
}
.edel-sw-ttl-bar {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  display: block;
  height: 2px;
  width: 100%;
  background: rgba(${t.tintRgb}, 0.09);
  border-radius: 999px;
  overflow: hidden;
  pointer-events: none;
}
.edel-sw-ttl-fill {
  display: block;
  height: 100%;
  background: ${t.accent};
  transition: width 0.25s linear;
}
.edel-sw-fees {
  display: grid;
  gap: 0;
  margin: 6px 0 10px;
  padding: 12px 14px;
  border-radius: 16px;
  border: 1px solid ${t.border};
  background: ${t.surfaceBg};
  font-size: 12.5px;
}
.edel-sw-fee-line {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  padding: 6px 0;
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
  color: ${t.text2};
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  text-align: right;
  white-space: nowrap;
}
.edel-sw-quote-totals {
  display: grid;
  gap: 8px;
  padding-top: 11px;
  border-top: 1px solid ${t.borderStrong};
}
.edel-sw-total-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  font-size: 13px;
  line-height: 19px;
  color: ${t.textMuted};
}
.edel-sw-total-row strong {
  color: ${t.text2};
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  text-align: right;
}
.edel-sw-total-row[data-emphasis="true"] strong {
  color: ${t.textStrong};
  font-weight: 600;
}
.edel-sw-fee-note {
  padding: 2px 0 6px;
  color: ${t.accent};
  font-size: 11.5px;
  line-height: 15px;
}
.edel-sw-quote-preapproval-note {
  margin: 6px 0 2px;
  padding: 8px 12px;
  border-radius: 12px;
  border: 1px solid rgba(${t.accentRgb}, 0.2);
  background: rgba(${t.accentRgb}, 0.06);
  color: ${t.accent};
  font-size: 12px;
  line-height: 16px;
}
.edel-sw-warning {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 11px 14px;
  border-radius: 16px;
  background: rgba(240, 190, 109, 0.1);
  border: 1px solid rgba(240, 190, 109, 0.3);
  color: ${t.warning};
  font-size: 12.5px;
  line-height: 18px;
}

/* Single-line Order Status Caption */
.edel-sw-status-caption {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 10px 14px;
  border-radius: 14px;
  background: ${t.surfaceBg};
  border: 1px solid ${t.border};
  color: ${t.text2};
  font-size: 12.5px;
  font-variant-numeric: tabular-nums;
  line-height: 17px;
}
.edel-sw-status-caption[data-tone="success"] {
  background: rgba(${t.accentRgb}, 0.09);
  border-color: rgba(${t.accentRgb}, 0.28);
  color: ${t.accent};
}
.edel-sw-status-caption[data-tone="danger"] {
  background: ${t.dangerSoft};
  border-color: ${t.dangerLine};
  color: ${t.danger};
}
.edel-sw-status-caption strong {
  color: inherit;
  font-weight: 600;
  white-space: nowrap;
}

/* Full-Width Pill Primary CTA Button */
.edel-sw-cta {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  width: 100%;
  min-height: 52px;
  padding: 0 20px;
  border-radius: 999px;
  border: 0;
  background: ${t.buttonPrimaryBg};
  color: ${t.buttonPrimaryText};
  font-size: 16px;
  font-weight: 600;
  letter-spacing: -0.01em;
  cursor: pointer;
  outline: 0;
  transition: background-color 150ms ${ease}, color 150ms ${ease}, transform 120ms ${ease};
}
.edel-sw-cta-icon {
  display: block;
  flex-shrink: 0;
}
.edel-sw-cta:hover:not(:disabled) {
  background: ${t.buttonPrimaryHover};
}
.edel-sw-cta:active:not(:disabled) {
  transform: scale(0.99);
}
.edel-sw-cta:focus-visible {
  box-shadow: 0 0 0 2.5px rgba(${t.accentRgb}, 0.45);
}
.edel-sw-cta:disabled {
  background: ${t.buttonDisabledBg};
  color: ${t.buttonDisabledText};
  cursor: not-allowed;
}
.edel-sw-ghost-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  min-height: 42px;
  padding: 0 16px;
  border-radius: 999px;
  border: 1px solid ${t.borderStrong};
  background: transparent;
  color: ${t.text2};
  font: inherit;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  outline: 0;
  transition: background-color 140ms ${ease}, color 140ms ${ease};
}
.edel-sw-ghost-btn:hover,
.edel-sw-ghost-btn:focus-visible {
  background: ${t.surfaceHover};
  color: ${t.textStrong};
}

/* Inline Connect Wallet Sheet */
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
  padding: 12px;
  border-radius: 26px;
  background: ${backdropBg};
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
}
.edel-sw-wallet-scrim {
  position: absolute;
  inset: 0;
  padding: 0;
  border: 0;
  border-radius: 26px;
  background: transparent;
  cursor: default;
}
.edel-sw-wallet-sheet {
  position: relative;
  z-index: 1;
  width: 100%;
  display: grid;
  gap: 10px;
  padding: 18px;
  border-radius: 22px;
  background: ${t.panel2};
  border: 1px solid ${t.borderStrong};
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
  font-size: 15px;
  font-weight: 600;
  letter-spacing: -0.01em;
  color: ${t.textStrong};
}
.edel-sw-wallet-sheet-close {
  display: inline-grid;
  place-items: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: ${t.surfaceBg};
  color: ${t.text2};
  font: inherit;
  font-size: 16px;
  line-height: 1;
  cursor: pointer;
  outline: 0;
  transition: background-color 140ms ${ease}, color 140ms ${ease};
}
.edel-sw-wallet-sheet-close:hover,
.edel-sw-wallet-sheet-close:focus-visible {
  background: ${t.surfaceHover};
  color: ${t.textStrong};
}
.edel-sw-wallet-sheet-desc {
  color: ${t.textMuted};
  font-size: 12.5px;
  line-height: 17px;
}
.edel-sw-wallet-list {
  display: grid;
  gap: 8px;
}
.edel-sw-wallet-option {
  display: grid;
  grid-template-columns: 36px minmax(0, 1fr) auto;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 12px 14px;
  border: 1px solid ${t.border};
  border-radius: 16px;
  background: ${t.surfaceBg};
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
  outline: 0;
  transition: background-color 140ms ${ease}, border-color 140ms ${ease};
}
.edel-sw-wallet-option:hover:not(:disabled),
.edel-sw-wallet-option:focus-visible:not(:disabled) {
  background: ${t.surfaceHover};
  border-color: rgba(${t.accentRgb}, 0.42);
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
  border-radius: 10px;
  overflow: hidden;
  background: rgba(${t.accentRgb}, 0.12);
  border: 1px solid rgba(${t.accentRgb}, 0.24);
  color: ${t.accent};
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
  font-weight: 600;
  line-height: 18px;
}
.edel-sw-wallet-option-text span {
  overflow: hidden;
  color: ${t.textMuted};
  font-size: 12px;
  line-height: 16px;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.edel-sw-wallet-option-aside {
  display: inline-flex;
  align-items: center;
  color: ${t.textMuted};
  font-size: 11.5px;
  font-weight: 500;
  white-space: nowrap;
}

/* Error Notice */
.edel-sw-error {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 11px 14px;
  border-radius: 16px;
  background: ${t.dangerSoft};
  border: 1px solid ${t.dangerLine};
  font-size: 12.5px;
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
  height: 28px;
  padding: 0 12px;
  border: 1px solid rgba(${t.accentRgb}, 0.32);
  border-radius: 999px;
  background: rgba(${t.accentRgb}, 0.14);
  color: ${t.accent};
  font: inherit;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  outline: 0;
  white-space: nowrap;
  transition: background-color 140ms ${ease}, color 140ms ${ease};
}
.edel-sw-error-action-full {
  width: 100%;
  height: 36px;
  border-radius: 999px;
}
.edel-sw-error-action:hover,
.edel-sw-error-action:focus-visible {
  background: rgba(${t.accentRgb}, 0.24);
}
.edel-sw-error-link {
  color: ${t.accent};
  font-weight: 600;
  text-decoration: underline;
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
@keyframes edel-sw-circle-draw {
  to {
    stroke-dashoffset: 0;
  }
}
@keyframes edel-sw-check-draw {
  to {
    stroke-dashoffset: 0;
  }
}
@keyframes edel-sw-success-glow {
  0% {
    opacity: 0;
    transform: scale(0.82);
  }
  60% {
    opacity: 0.85;
    transform: scale(1.05);
  }
  100% {
    opacity: 0.55;
    transform: scale(1);
  }
}

.edel-sw-progress-view,
.edel-sw-settled-view {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 14px;
  padding: 16px 4px 4px;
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
  border: 1.5px solid rgba(${t.tintRgb}, 0.08);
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
  background: rgba(${t.accentRgb}, 0.1);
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
  font-weight: 600;
  letter-spacing: -0.015em;
  color: ${t.textStrong};
}
.edel-sw-progress-sub {
  margin: 0;
  max-width: 320px;
  font-size: 13px;
  line-height: 1.45;
  color: ${t.text2};
}
.edel-sw-eta-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 26px;
  padding: 0 11px;
  border-radius: 999px;
  background: rgba(${t.accentRgb}, 0.1);
  border: 1px solid rgba(${t.accentRgb}, 0.24);
  color: ${t.accent};
  font-size: 12px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
.edel-sw-checklist {
  width: 100%;
  margin: 0;
  padding: 14px 16px;
  list-style: none;
  display: grid;
  gap: 10px;
  border-radius: 18px;
  background: ${t.surfaceBg};
  border: 1px solid ${t.border};
  text-align: left;
}
.edel-sw-check-item {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 13px;
  line-height: 1.35;
  color: ${t.textMuted};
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
  box-shadow: inset 0 0 0 1.5px rgba(${t.tintRgb}, 0.18);
  color: ${t.textMuted};
}
.edel-sw-check-item[data-step-state="done"] .edel-sw-check-indicator {
  background: ${t.accent};
  box-shadow: none;
  color: ${t.buttonPrimaryText};
}
.edel-sw-check-item[data-step-state="active"] .edel-sw-check-indicator {
  background: rgba(${t.accentRgb}, 0.14);
  box-shadow: inset 0 0 0 1.5px ${t.accent};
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

.edel-sw-success-badge {
  position: relative;
  width: 72px;
  height: 72px;
  display: grid;
  place-items: center;
  flex-shrink: 0;
}
.edel-sw-success-glow {
  position: absolute;
  inset: -8px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(${t.accentRgb}, 0.28) 0%, rgba(${t.accentRgb}, 0) 70%);
  animation: edel-sw-success-glow 600ms ${ease} forwards;
  pointer-events: none;
}
.edel-sw-success-svg {
  position: relative;
  z-index: 1;
  width: 64px;
  height: 64px;
  display: block;
}
.edel-sw-success-circle {
  fill: rgba(${t.accentRgb}, 0.12);
  stroke: ${t.accent};
  stroke-width: 2.5;
  stroke-linecap: round;
  stroke-dasharray: 176;
  stroke-dashoffset: 176;
  animation: edel-sw-circle-draw 480ms ${ease} forwards;
}
.edel-sw-success-check {
  fill: none;
  stroke: ${t.accent};
  stroke-width: 3.2;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-dasharray: 48;
  stroke-dashoffset: 48;
  animation: edel-sw-check-draw 340ms ${ease} 240ms forwards;
}
.edel-sw-receipt {
  width: 100%;
  display: grid;
  gap: 0;
  padding: 14px 16px;
  border-radius: 18px;
  background: ${t.surfaceBg};
  border: 1px solid ${t.border};
  font-size: 13px;
  text-align: left;
}
.edel-sw-receipt-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 7px 0;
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
  font-weight: 600;
}
.edel-sw-receipt-tx {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}
.edel-sw-receipt-mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 11.5px;
  color: ${t.text};
}
.edel-sw-copy-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  height: 24px;
  padding: 0 9px;
  border: 1px solid ${t.borderStrong};
  border-radius: 999px;
  background: ${raisedBg};
  color: ${t.text2};
  font: inherit;
  font-size: 11px;
  font-weight: 500;
  cursor: pointer;
  outline: 0;
  transition: background-color 140ms ${ease}, color 140ms ${ease};
}
.edel-sw-copy-btn:hover,
.edel-sw-copy-btn:focus-visible,
.edel-sw-copy-btn[data-copied="true"] {
  background: rgba(${t.accentRgb}, 0.16);
  border-color: rgba(${t.accentRgb}, 0.34);
  color: ${t.accent};
}

@media (max-width: 480px) {
  .edel-sw-root {
    padding: 12px;
    border-radius: 22px;
    gap: 10px;
  }
  .edel-sw-box {
    padding: 14px 14px;
    border-radius: 18px;
  }
  .edel-sw-input {
    font-size: 28px;
    height: 38px;
  }
  .edel-sw-input[data-long="true"] {
    font-size: 22px;
  }
  .edel-sw-token-trigger {
    height: 38px;
    font-size: 14px;
    padding: 0 10px 0 7px;
  }
  .edel-sw-token-menu {
    max-height: min(260px, 46dvh);
  }
  .edel-sw-token-list {
    max-height: min(192px, 34dvh);
  }
  .edel-sw-slippage {
    left: 12px;
    right: 12px;
    top: 52px;
  }
  .edel-sw-quote-toggle {
    flex-wrap: wrap;
    row-gap: 4px;
  }
  .edel-sw-cta {
    min-height: 48px;
    font-size: 15px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .edel-sw-progress-view,
  .edel-sw-settled-view,
  .edel-sw-orbital-glow,
  .edel-sw-orbital-ring,
  .edel-sw-orbital-ring-inner,
  .edel-sw-check-pulse,
  .edel-sw-success-glow,
  .edel-sw-live-dot,
  .edel-sw-token-menu,
  .edel-sw-slippage {
    animation: none;
  }
  .edel-sw-success-circle,
  .edel-sw-success-check {
    animation: none;
    stroke-dashoffset: 0;
  }
}
`.trim();
}
