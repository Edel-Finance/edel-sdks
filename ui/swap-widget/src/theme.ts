/**
 * Alpine Forest II theme tokens and CSS-isolated style sheet for @edel-finance/swap-widget.
 *
 * Visual tokens, radii, spacing, and typography are lifted directly from
 * edel-markets-frontend's Alpine Forest II Deposit Bridge modal so the embeddable
 * swap widget matches the production trading terminal 1:1.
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
    bg: "#020c0a",
    cardBg: "#0e1312",
    panel2: "#121716",
    surfaceBg: "rgba(172, 231, 204, 0.045)",
    surfaceHover: "rgba(172, 231, 204, 0.08)",
    surface4: "rgba(172, 231, 204, 0.115)",
    border: "rgba(172, 231, 204, 0.06)",
    borderStrong: "rgba(172, 231, 204, 0.12)",
    textStrong: "#ffffff",
    text: "#eff3f1",
    text2: "#9ba8a2",
    textMuted: "#818e88",
    accent: "#8bfbd5",
    accentRgb: "139, 251, 213",
    tintRgb: "172, 231, 204",
    accentHover: "#a4fde0",
    accentText: "#03130e",
    buttonPrimaryBg: "#8bfbd5",
    buttonPrimaryHover: "#a4fde0",
    buttonPrimaryText: "#03130e",
    buttonDisabledBg: "rgba(139, 251, 213, 0.095)",
    buttonDisabledText: "rgba(139, 251, 213, 0.62)",
    success: "#62e0b2",
    warning: "#f0be6d",
    danger: "#f2738e",
    dangerSoft: "rgba(242, 115, 142, 0.1)",
    dangerLine: "rgba(242, 115, 142, 0.24)",
    shadow: "0 32px 96px rgba(0, 0, 0, 0.55)",
    shadowPop: "0 24px 64px rgba(0, 0, 0, 0.5), 0 2px 8px rgba(0, 0, 0, 0.32)",
  },
  light: {
    bg: "#e7eeec",
    cardBg: "#ffffff",
    panel2: "#ffffff",
    surfaceBg: "rgba(10, 36, 28, 0.045)",
    surfaceHover: "rgba(10, 36, 28, 0.075)",
    surface4: "rgba(10, 36, 28, 0.11)",
    border: "rgba(10, 36, 28, 0.1)",
    borderStrong: "rgba(10, 36, 28, 0.16)",
    textStrong: "#04130e",
    text: "#0b1e17",
    text2: "#3f514a",
    textMuted: "#56685f",
    accent: "#006a52",
    accentRgb: "0, 150, 110",
    tintRgb: "10, 36, 28",
    accentHover: "#2bd3a4",
    accentText: "#032419",
    buttonPrimaryBg: "#3ae0b1",
    buttonPrimaryHover: "#2bd3a4",
    buttonPrimaryText: "#032419",
    buttonDisabledBg: "rgba(0, 150, 110, 0.1)",
    buttonDisabledText: "rgba(0, 106, 82, 0.55)",
    success: "#0a734f",
    warning: "#a2650a",
    danger: "#ae2844",
    dangerSoft: "rgba(174, 40, 68, 0.08)",
    dangerLine: "rgba(174, 40, 68, 0.24)",
    shadow: "0 30px 90px rgba(10, 36, 28, 0.14)",
    shadowPop: "0 24px 64px rgba(10, 36, 28, 0.15), 0 2px 8px rgba(10, 36, 28, 0.07)",
  },
};

export function getIsolatedWidgetCss(theme: SwapWidgetTheme): string {
  const t = ALPINE_FOREST_THEMES[theme];
  const ease = "cubic-bezier(0.2, 0.9, 0.3, 1)";
  const backdropBg = theme === "dark" ? "rgba(2, 12, 10, 0.72)" : "rgba(10, 36, 28, 0.28)";
  return `
.edel-sw-root {
  all: initial;
  --edel-sw-card-bg: ${t.cardBg};
  position: relative;
  display: grid;
  gap: 12px;
  box-sizing: border-box;
  font-family: -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", Roboto, sans-serif;
  color: ${t.text};
  background: ${t.cardBg};
  border: 1px solid ${t.border};
  border-radius: 18px;
  padding: 20px;
  width: min(452px, 100%);
  max-width: 452px;
  box-shadow: ${t.shadow};
  line-height: 1.4;
  -webkit-font-smoothing: antialiased;
  color-scheme: ${theme};
}
.edel-sw-root *, .edel-sw-root *::before, .edel-sw-root *::after {
  box-sizing: border-box;
  font-family: inherit;
}
.edel-sw-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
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
  font-size: 15px;
  font-weight: 600;
  letter-spacing: -0.01em;
  color: ${t.textStrong};
}
.edel-sw-badge {
  display: inline-flex;
  align-items: center;
  height: 22px;
  padding: 0 8px;
  border-radius: 999px;
  background: rgba(${t.tintRgb}, 0.06);
  color: ${t.text2};
  font-size: 11.5px;
  font-weight: 500;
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
  gap: 5px;
  height: 22px;
  padding: 0 6px 0 8px;
  border-radius: 999px;
  background: rgba(${t.accentRgb}, 0.12);
  box-shadow: inset 0 0 0 1px rgba(${t.accentRgb}, 0.28);
  color: ${t.accent};
  font-size: 11px;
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
  width: 15px;
  height: 15px;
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
  background: rgba(${t.tintRgb}, 0.12);
  color: ${t.textStrong};
}

/* 4-Step Progress Rail (verbatim from bridge-rail) */
.edel-sw-rail {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  margin: 0;
  padding: 0;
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
  box-shadow: inset 0 0 0 1.5px rgba(${t.tintRgb}, 0.16);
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

/* Send / Receive Pair (verbatim from bridge-pair & bridge-box) */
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
  padding: 14px 16px;
  border-radius: 16px;
  background: ${t.surfaceBg};
  transition: box-shadow 140ms ${ease};
}
.edel-sw-box[data-pay]:focus-within {
  box-shadow: inset 0 0 0 1px rgba(${t.accentRgb}, 0.45);
}
.edel-sw-box[data-invalid] {
  box-shadow: inset 0 0 0 1px ${t.dangerLine};
}
.edel-sw-label {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-height: 22px;
  color: ${t.textMuted};
  font-size: 12.5px;
  font-weight: 400;
}
.edel-sw-label-left {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}
.edel-sw-recipient-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 20px;
  max-width: 170px;
  padding: 0 3px 0 7px;
  border-radius: 999px;
  background: rgba(${t.tintRgb}, 0.06);
  box-shadow: inset 0 0 0 1px ${t.borderStrong};
  color: ${t.text2};
  font-size: 11px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  transition: background-color 140ms ${ease}, box-shadow 140ms ${ease}, color 140ms ${ease};
}
.edel-sw-recipient-pill[data-custom="true"] {
  background: rgba(${t.accentRgb}, 0.12);
  box-shadow: inset 0 0 0 1px rgba(${t.accentRgb}, 0.34);
  color: ${theme === "dark" ? "#a2ffd9" : t.accent};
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
  box-shadow: inset 0 0 0 1px rgba(${t.accentRgb}, 0.28);
  color: ${t.success};
}
.edel-sw-recipient-status[data-status="missing"] {
  background: rgba(240, 190, 109, 0.12);
  box-shadow: inset 0 0 0 1px rgba(240, 190, 109, 0.32);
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
  color: ${theme === "dark" ? "#a2ffd9" : t.accent};
}
.edel-sw-recipient-editor {
  display: grid;
  gap: 6px;
  margin-top: 2px;
  padding: 8px 10px;
  border-radius: 12px;
  background: ${t.panel2};
  border: 1px solid ${t.borderStrong};
  transition: border-color 140ms ${ease}, box-shadow 140ms ${ease};
}
.edel-sw-recipient-editor:focus-within {
  border-color: ${theme === "dark" ? "rgba(162, 255, 217, 0.45)" : `rgba(${t.accentRgb}, 0.45)`};
  box-shadow: 0 0 0 1px ${theme === "dark" ? "rgba(162, 255, 217, 0.18)" : `rgba(${t.accentRgb}, 0.16)`};
}
.edel-sw-recipient-editor[data-invalid="true"] {
  border-color: ${t.dangerLine};
}
.edel-sw-recipient-input {
  width: 100%;
  min-width: 0;
  height: 28px;
  padding: 0 6px;
  border: 0;
  border-radius: 6px;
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
  font-size: 11px;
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
  height: 24px;
  padding: 0 10px;
  border: 0;
  border-radius: 999px;
  font: inherit;
  font-size: 11.5px;
  font-weight: 500;
  cursor: pointer;
  outline: 0;
  transition: background-color 140ms ${ease}, color 140ms ${ease};
}
.edel-sw-recipient-btn-reset {
  background: rgba(${t.tintRgb}, 0.07);
  color: ${t.text2};
}
.edel-sw-recipient-btn-reset:hover,
.edel-sw-recipient-btn-reset:focus-visible {
  background: rgba(${t.tintRgb}, 0.13);
  color: ${t.textStrong};
}
.edel-sw-recipient-btn-apply {
  background: ${theme === "dark" ? "#a2ffd9" : t.buttonPrimaryBg};
  color: ${t.buttonPrimaryText};
  font-weight: 600;
}
.edel-sw-recipient-btn-apply:hover,
.edel-sw-recipient-btn-apply:focus-visible {
  background: ${t.buttonPrimaryHover};
}
.edel-sw-label-meta {
  color: ${t.textMuted};
  font-size: 11.5px;
  font-variant-numeric: tabular-nums;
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
  height: 40px;
  padding: 0;
  border: 0;
  border-radius: 0;
  background: transparent;
  box-shadow: none;
  color: ${t.textStrong};
  font-size: 30px;
  font-variant-numeric: tabular-nums;
  font-weight: 400;
  letter-spacing: -0.02em;
  outline: 0;
}
.edel-sw-input[data-empty="true"] {
  color: ${t.textMuted};
}
.edel-sw-input::placeholder {
  color: ${t.textMuted};
}
.edel-sw-box-sub {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-height: 17px;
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
  opacity: 0.6;
}
.edel-sw-usd-value {
  color: ${t.text2};
  font-variant-numeric: tabular-nums;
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
  color: #ff6b7a;
  font-weight: 500;
}
.edel-sw-max-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 18px;
  padding: 0 6px;
  border: 0;
  border-radius: 999px;
  background: rgba(${t.accentRgb}, 0.12);
  color: ${t.accent};
  font: inherit;
  font-size: 10.5px;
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

/* Overlapping Center Flip Button (verbatim from bridge-pair__arrow) */
.edel-sw-flip {
  position: absolute;
  top: 50%;
  left: 50%;
  z-index: 3;
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  padding: 0;
  border: 4px solid ${t.cardBg};
  border-radius: 11px;
  background:
    linear-gradient(${t.surfaceHover}, ${t.surfaceHover}) padding-box,
    ${t.cardBg} padding-box;
  color: ${t.text};
  cursor: pointer;
  outline: 0;
  box-sizing: content-box;
  transform: translate(-50%, -50%);
  transition: background-color 140ms ${ease}, color 140ms ${ease}, box-shadow 140ms ${ease};
}
.edel-sw-flip:hover {
  background:
    linear-gradient(${t.surface4}, ${t.surface4}) padding-box,
    ${t.cardBg} padding-box;
  color: ${t.accent};
}
.edel-sw-flip:focus-visible {
  box-shadow: 0 0 0 1.5px rgba(${t.accentRgb}, 0.55);
}
.edel-sw-flip-icon {
  display: block;
  transition: transform 220ms ${ease};
}

/* Token Pill Trigger & Canton Mini-Badge (verbatim from bridge-token-button & bridge-on-chain) */
.edel-sw-token-picker {
  flex: none;
}
.edel-sw-token-trigger {
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: 8px;
  height: 38px;
  padding: 0 10px 0 7px;
  border: 0;
  border-radius: 999px;
  background: ${t.surfaceHover};
  color: ${t.textStrong};
  font: inherit;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  outline: 0;
  white-space: nowrap;
  transition: background-color 140ms ${ease}, box-shadow 140ms ${ease};
}
.edel-sw-token-trigger:hover {
  background: ${t.surface4};
}
.edel-sw-token-trigger:focus-visible,
.edel-sw-token-trigger[aria-expanded="true"] {
  background: ${t.surface4};
  box-shadow: inset 0 0 0 1.5px rgba(${t.accentRgb}, 0.55);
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

/* Searchable Token Dropdown (verbatim from bridge-select) */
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
  max-height: 340px;
  overflow: hidden;
  padding: 6px;
  border-radius: 14px;
  background: ${t.panel2};
  box-shadow: ${t.shadowPop}, inset 0 0 0 1px rgba(${t.tintRgb}, 0.08);
  animation: edel-sw-select-in 160ms ${ease} both;
}
.edel-sw-token-search {
  display: flex;
  flex: none;
  align-items: center;
  gap: 8px;
  height: 38px;
  padding: 0 10px;
  border-radius: 10px;
  background: ${t.surfaceBg};
  color: ${t.textMuted};
}
.edel-sw-token-search input {
  flex: 1;
  min-width: 0;
  border: 0;
  background: transparent;
  color: ${t.textStrong};
  font: inherit;
  font-size: 13px;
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
  max-height: 264px;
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
  border-radius: 10px;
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
  background: ${t.surfaceBg};
}
.edel-sw-token-option-text {
  display: grid;
  min-width: 0;
  line-height: 17px;
}
.edel-sw-token-option-text strong {
  color: ${t.textStrong};
  font-size: 13.5px;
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
  color: ${t.text2};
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

/* Max Slippage Presets (verbatim from bridge-preset) */
.edel-sw-slippage {
  display: grid;
  gap: 8px;
  padding: 10px 12px;
  border-radius: 14px;
  box-shadow: inset 0 0 0 1px rgba(${t.tintRgb}, 0.08);
}
.edel-sw-slippage-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12.5px;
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
  border: 0;
  margin: 0;
  padding: 0;
}
.edel-sw-pill {
  flex: 1;
  height: 28px;
  padding: 0 9px;
  border: 0;
  border-radius: 999px;
  background: rgba(${t.tintRgb}, 0.06);
  color: ${t.text2};
  font: inherit;
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  font-weight: 500;
  cursor: pointer;
  outline: 0;
  text-align: center;
  transition: background-color 140ms ${ease}, color 140ms ${ease};
}
.edel-sw-pill:hover {
  background: ${t.surface4};
  color: ${t.textStrong};
}
.edel-sw-pill:focus-visible {
  box-shadow: inset 0 0 0 1.5px rgba(${t.accentRgb}, 0.55);
}
.edel-sw-pill[data-active="true"] {
  background: rgba(${t.accentRgb}, 0.14);
  color: ${t.accent};
}
.edel-sw-custom-wrap {
  display: flex;
  align-items: center;
  flex: 1.25;
  height: 28px;
  background: rgba(${t.tintRgb}, 0.06);
  border-radius: 999px;
  padding: 0 10px;
  transition: box-shadow 140ms ${ease}, background-color 140ms ${ease};
}
.edel-sw-custom-wrap:focus-within,
.edel-sw-custom-wrap[data-active="true"] {
  background: rgba(${t.accentRgb}, 0.1);
  box-shadow: inset 0 0 0 1px rgba(${t.accentRgb}, 0.45);
}
.edel-sw-custom-input {
  width: 100%;
  background: transparent;
  border: 0;
  outline: 0;
  color: ${t.textStrong};
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  font-weight: 500;
  min-width: 0;
}
.edel-sw-custom-input::placeholder {
  color: ${t.textMuted};
}
.edel-sw-custom-suffix {
  font-size: 11.5px;
  color: ${t.textMuted};
  margin-left: 2px;
}

/* Collapsible Quote Summary Bar & Details Panel */
.edel-sw-quote {
  display: grid;
  border-radius: 14px;
  box-shadow: inset 0 0 0 1px rgba(${t.tintRgb}, 0.08);
  overflow: hidden;
  font-size: 12.5px;
}
.edel-sw-quote-toggle {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  width: 100%;
  min-height: 40px;
  padding: 10px 12px 12px;
  border: 0;
  background: transparent;
  color: ${t.text};
  font: inherit;
  font-size: 12.5px;
  text-align: left;
  cursor: pointer;
  outline: 0;
  transition: background-color 140ms ${ease};
}
.edel-sw-quote-toggle:hover {
  background: ${t.surfaceBg};
}
.edel-sw-quote-toggle:focus-visible {
  background: ${t.surfaceBg};
  box-shadow: inset 0 0 0 1.5px rgba(${t.accentRgb}, 0.55);
}
.edel-sw-quote-rate {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: ${t.text};
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}
.edel-sw-quote-meta {
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: 8px;
  color: ${t.textMuted};
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.edel-sw-quote-gas {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: ${t.text2};
}
.edel-sw-gas-icon {
  display: block;
  flex-shrink: 0;
  color: ${t.textMuted};
}
.edel-sw-quote-ttl {
  display: inline-flex;
  align-items: center;
  height: 20px;
  padding: 0 6px;
  border-radius: 999px;
  background: rgba(${t.tintRgb}, 0.06);
  color: ${t.text2};
  font-size: 11px;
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
  color: ${t.textMuted};
  transition: transform 160ms ${ease};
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
  height: 2.5px;
  width: 100%;
  background: rgba(${t.tintRgb}, 0.1);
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
  padding: 10px 12px;
  border-top: 1px solid rgba(${t.tintRgb}, 0.06);
  background: ${t.surfaceBg};
  font-size: 12.5px;
}
.edel-sw-fee-line {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  padding: 6px 0;
  border-top: 1px solid rgba(${t.tintRgb}, 0.06);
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
  padding: 0 0 6px;
  color: ${t.accent};
  font-size: 11px;
  line-height: 15px;
}
.edel-sw-quote-preapproval-note {
  padding: 6px 12px 8px;
  border-top: 1px solid rgba(${t.tintRgb}, 0.06);
  background: rgba(${t.accentRgb}, 0.05);
  color: ${t.accent};
  font-size: 11.5px;
  line-height: 15px;
}
.edel-sw-warning {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  border-radius: 12px;
  background: rgba(240, 190, 109, 0.1);
  box-shadow: inset 0 0 0 1px rgba(240, 190, 109, 0.3);
  color: ${t.warning};
  font-size: 12px;
  line-height: 16px;
}

/* Single-line Order Status Caption */
.edel-sw-status-caption {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 12px;
  border-radius: 10px;
  background: ${t.surfaceBg};
  box-shadow: inset 0 0 0 1px rgba(${t.tintRgb}, 0.08);
  color: ${t.text2};
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  line-height: 16px;
}
.edel-sw-status-caption[data-tone="success"] {
  background: rgba(${t.accentRgb}, 0.09);
  box-shadow: inset 0 0 0 1px rgba(${t.accentRgb}, 0.28);
  color: ${t.accent};
}
.edel-sw-status-caption[data-tone="danger"] {
  background: ${t.dangerSoft};
  box-shadow: inset 0 0 0 1px ${t.dangerLine};
  color: ${t.danger};
}
.edel-sw-status-caption strong {
  color: inherit;
  font-weight: 600;
  white-space: nowrap;
}

/* Primary Mint CTA Button (verbatim from bridge-cta & alpine-forest-2) */
.edel-sw-cta {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  min-height: 46px;
  padding: 0 16px;
  border-radius: 12px;
  border: 0;
  background: ${t.buttonPrimaryBg};
  color: ${t.buttonPrimaryText};
  font-size: 14.5px;
  font-weight: 600;
  cursor: pointer;
  outline: 0;
  transition: background-color 140ms ${ease}, color 140ms ${ease}, box-shadow 140ms ${ease};
}
.edel-sw-cta-icon {
  display: block;
  flex-shrink: 0;
}
.edel-sw-cta:hover:not(:disabled) {
  background: ${t.buttonPrimaryHover};
}
.edel-sw-cta:focus-visible {
  box-shadow: 0 0 0 2px rgba(${t.accentRgb}, 0.45);
}
.edel-sw-cta:disabled {
  background: ${t.buttonDisabledBg};
  color: ${t.buttonDisabledText};
  cursor: not-allowed;
}

/* Inline Connect Wallet Sheet (Across / Squid Router style) */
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
  border-radius: 18px;
  background: ${backdropBg};
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
}
.edel-sw-wallet-scrim {
  position: absolute;
  inset: 0;
  padding: 0;
  border: 0;
  border-radius: 18px;
  background: transparent;
  cursor: default;
}
.edel-sw-wallet-sheet {
  position: relative;
  z-index: 1;
  width: 100%;
  display: grid;
  gap: 10px;
  padding: 16px;
  border-radius: 16px;
  background: ${t.panel2};
  box-shadow: ${t.shadowPop}, inset 0 0 0 1px ${t.borderStrong};
  animation: edel-sw-sheet-in 180ms ${ease} both;
}
.edel-sw-wallet-sheet-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}
.edel-sw-wallet-sheet-title {
  font-size: 14.5px;
  font-weight: 600;
  letter-spacing: -0.01em;
  color: ${t.textStrong};
}
.edel-sw-wallet-sheet-close {
  display: inline-grid;
  place-items: center;
  width: 26px;
  height: 26px;
  padding: 0;
  border: 0;
  border-radius: 8px;
  background: rgba(${t.tintRgb}, 0.06);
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
  background: ${t.surface4};
  color: ${t.textStrong};
}
.edel-sw-wallet-sheet-desc {
  color: ${t.textMuted};
  font-size: 12px;
  line-height: 16px;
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
  padding: 10px 12px;
  border: 0;
  border-radius: 12px;
  background: ${t.surfaceBg};
  box-shadow: inset 0 0 0 1px ${t.border};
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
  outline: 0;
  transition: background-color 140ms ${ease}, box-shadow 140ms ${ease};
}
.edel-sw-wallet-option:hover:not(:disabled),
.edel-sw-wallet-option:focus-visible:not(:disabled) {
  background: ${t.surfaceHover};
  box-shadow: inset 0 0 0 1px rgba(${t.accentRgb}, 0.42);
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
  box-shadow: inset 0 0 0 1px rgba(${t.accentRgb}, 0.24);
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
  font-size: 13.5px;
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

/* Error Notice (verbatim from bridge-notice[data-tone="error"]) */
.edel-sw-error {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 12px;
  background: ${t.dangerSoft};
  box-shadow: inset 0 0 0 1px ${t.dangerLine};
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
  height: 26px;
  padding: 0 10px;
  border: 0;
  border-radius: 999px;
  background: rgba(${t.accentRgb}, 0.14);
  box-shadow: inset 0 0 0 1px rgba(${t.accentRgb}, 0.32);
  color: ${t.accent};
  font: inherit;
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
  outline: 0;
  white-space: nowrap;
  transition: background-color 140ms ${ease}, color 140ms ${ease};
}
.edel-sw-error-action-full {
  width: 100%;
  height: 32px;
  border-radius: 10px;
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
  font-size: 17px;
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
  height: 24px;
  padding: 0 10px;
  border-radius: 999px;
  background: rgba(${t.accentRgb}, 0.1);
  box-shadow: inset 0 0 0 1px rgba(${t.accentRgb}, 0.24);
  color: ${t.accent};
  font-size: 11.5px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
.edel-sw-checklist {
  width: 100%;
  margin: 0;
  padding: 12px 14px;
  list-style: none;
  display: grid;
  gap: 10px;
  border-radius: 14px;
  background: ${t.surfaceBg};
  box-shadow: inset 0 0 0 1px ${t.border};
  text-align: left;
}
.edel-sw-check-item {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 12.5px;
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
  padding: 12px 14px;
  border-radius: 14px;
  background: ${t.surfaceBg};
  box-shadow: inset 0 0 0 1px ${t.border};
  font-size: 12.5px;
  text-align: left;
}
.edel-sw-receipt-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 7px 0;
  border-top: 1px solid rgba(${t.tintRgb}, 0.06);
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
  height: 22px;
  padding: 0 8px;
  border: 0;
  border-radius: 999px;
  background: rgba(${t.tintRgb}, 0.08);
  color: ${t.text2};
  font: inherit;
  font-size: 11px;
  font-weight: 500;
  cursor: pointer;
  outline: 0;
  transition: background-color 140ms ${ease}, color 140ms ${ease};
}
.edel-sw-copy-btn:hover,
.edel-sw-copy-btn:focus-visible {
  background: rgba(${t.accentRgb}, 0.16);
  color: ${t.accent};
}
.edel-sw-copy-btn[data-copied="true"] {
  background: rgba(${t.accentRgb}, 0.16);
  color: ${t.accent};
}

@media (prefers-reduced-motion: reduce) {
  .edel-sw-progress-view,
  .edel-sw-settled-view,
  .edel-sw-orbital-glow,
  .edel-sw-orbital-ring,
  .edel-sw-orbital-ring-inner,
  .edel-sw-check-pulse,
  .edel-sw-success-glow,
  .edel-sw-live-dot {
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
