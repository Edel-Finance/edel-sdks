/**
 * Alpine Forest II theme tokens and CSS-isolated style sheet for @edel-finance/swap-widget.
 *
 * All rules are scoped to `.edel-sw-root` with an explicit reset so the widget
 * never inherits or leaks styles when embedded in SuperNova, Loop, or partner dApps.
 */

export type SwapWidgetTheme = "dark" | "light";

export interface AlpineThemeTokens {
  bg: string;
  cardBg: string;
  surfaceBg: string;
  surfaceHover: string;
  border: string;
  borderStrong: string;
  text: string;
  textMuted: string;
  accent: string;
  accentHover: string;
  accentText: string;
  success: string;
  warning: string;
  danger: string;
  shadow: string;
}

export const ALPINE_FOREST_THEMES: Record<SwapWidgetTheme, AlpineThemeTokens> = {
  dark: {
    bg: "#07110d",
    cardBg: "#0c1b15",
    surfaceBg: "#12261e",
    surfaceHover: "#183328",
    border: "#1d3a2e",
    borderStrong: "#2a5241",
    text: "#eef5f1",
    textMuted: "#8aa89b",
    accent: "#22c58b",
    accentHover: "#34d399",
    accentText: "#04120c",
    success: "#34d399",
    warning: "#fbbf24",
    danger: "#f87171",
    shadow: "0 20px 48px rgba(0, 0, 0, 0.45)",
  },
  light: {
    bg: "#f4f8f6",
    cardBg: "#ffffff",
    surfaceBg: "#ebf2ee",
    surfaceHover: "#dfeae4",
    border: "#d3e2db",
    borderStrong: "#a9c5b8",
    text: "#0b1f17",
    textMuted: "#4c6b5e",
    accent: "#0f8a5f",
    accentHover: "#0c734f",
    accentText: "#ffffff",
    success: "#0f8a5f",
    warning: "#b45309",
    danger: "#dc2626",
    shadow: "0 16px 36px rgba(11, 31, 23, 0.08)",
  },
};

export function getIsolatedWidgetCss(theme: SwapWidgetTheme): string {
  const t = ALPINE_FOREST_THEMES[theme];
  return `
.edel-sw-root {
  all: initial;
  display: block;
  box-sizing: border-box;
  font-family: -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", Roboto, sans-serif;
  color: ${t.text};
  background: ${t.cardBg};
  border: 1px solid ${t.border};
  border-radius: 18px;
  padding: 20px;
  width: 100%;
  max-width: 440px;
  box-shadow: ${t.shadow};
  line-height: 1.4;
  -webkit-font-smoothing: antialiased;
}
.edel-sw-root *, .edel-sw-root *::before, .edel-sw-root *::after {
  box-sizing: border-box;
  font-family: inherit;
}
.edel-sw-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}
.edel-sw-brand {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.edel-sw-brand-mark {
  color: ${theme === "dark" ? "#52E0A8" : t.accent};
  flex-shrink: 0;
  display: block;
}
.edel-sw-title {
  font-size: 16px;
  font-weight: 700;
  letter-spacing: -0.01em;
  color: ${t.text};
}
.edel-sw-badge {
  font-size: 11px;
  font-weight: 600;
  padding: 3px 8px;
  border-radius: 999px;
  background: ${t.surfaceBg};
  border: 1px solid ${t.border};
  color: ${t.accent};
  text-transform: uppercase;
  letter-spacing: 0.04em;
}
.edel-sw-box {
  background: ${t.surfaceBg};
  border: 1px solid ${t.border};
  border-radius: 14px;
  padding: 14px;
}
.edel-sw-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}
.edel-sw-label {
  font-size: 12px;
  color: ${t.textMuted};
  margin-bottom: 8px;
}
.edel-sw-input {
  width: 100%;
  background: transparent;
  border: none;
  outline: none;
  font-size: 24px;
  font-weight: 600;
  color: ${t.text};
  min-width: 0;
}
.edel-sw-token-picker {
  position: relative;
  flex-shrink: 0;
}
.edel-sw-token-trigger {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: ${t.cardBg};
  color: ${t.text};
  border: 1px solid ${t.borderStrong};
  border-radius: 999px;
  padding: 6px 11px 6px 7px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  outline: none;
  transition: border-color 0.15s ease, background-color 0.15s ease, box-shadow 0.15s ease;
  white-space: nowrap;
}
.edel-sw-token-trigger:hover {
  background: ${t.surfaceHover};
  border-color: #52E0A8;
}
.edel-sw-token-trigger:focus-visible,
.edel-sw-token-trigger[aria-expanded="true"] {
  outline: none;
  border-color: #52E0A8;
  box-shadow: 0 0 0 2px rgba(82, 224, 168, 0.28);
}
.edel-sw-token-icon {
  display: block;
  flex-shrink: 0;
  border-radius: 999px;
}
.edel-sw-token-symbol {
  letter-spacing: -0.01em;
}
.edel-sw-token-chevron {
  color: ${t.textMuted};
  flex-shrink: 0;
  transition: transform 0.15s ease;
}
.edel-sw-token-trigger[aria-expanded="true"] .edel-sw-token-chevron {
  transform: rotate(180deg);
  color: #52E0A8;
}
.edel-sw-token-menu {
  position: absolute;
  top: calc(100% + 6px);
  right: 0;
  min-width: 158px;
  max-height: 236px;
  overflow-y: auto;
  padding: 5px;
  border-radius: 14px;
  background: ${t.cardBg};
  border: 1px solid ${t.borderStrong};
  box-shadow: 0 14px 32px rgba(0, 0, 0, 0.36);
  z-index: 20;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.edel-sw-token-option {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  width: 100%;
  padding: 7px 9px;
  border: none;
  border-radius: 9px;
  background: transparent;
  color: ${t.text};
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  text-align: left;
  outline: none;
  transition: background-color 0.12s ease;
}
.edel-sw-token-option:hover,
.edel-sw-token-option:focus-visible {
  background: ${t.surfaceHover};
  outline: none;
}
.edel-sw-token-option[aria-selected="true"] {
  background: ${t.surfaceBg};
  color: ${theme === "dark" ? "#52E0A8" : t.accent};
}
.edel-sw-token-option-main {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.edel-sw-token-check {
  font-size: 12px;
  color: ${theme === "dark" ? "#52E0A8" : t.accent};
}
.edel-sw-flip-wrap {
  display: flex;
  justify-content: center;
  margin: -8px 0;
  position: relative;
  z-index: 2;
}
.edel-sw-flip {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  border: 1px solid ${t.borderStrong};
  background: ${t.cardBg};
  color: ${t.accent};
  font-size: 16px;
  font-weight: 700;
  cursor: pointer;
  outline: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}
.edel-sw-flip:focus-visible {
  outline: none;
  border-color: #52E0A8;
  box-shadow: 0 0 0 2px rgba(82, 224, 168, 0.28);
}
.edel-sw-fees {
  margin-top: 14px;
  padding: 12px 14px;
  border-radius: 12px;
  background: ${t.bg};
  border: 1px solid ${t.border};
  font-size: 12px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.edel-sw-fee-line {
  display: flex;
  justify-content: space-between;
  color: ${t.textMuted};
}
.edel-sw-fee-line strong {
  color: ${t.text};
  font-weight: 600;
}
.edel-sw-ttl-bar {
  height: 4px;
  width: 100%;
  border-radius: 999px;
  background: ${t.surfaceBg};
  overflow: hidden;
  margin-top: 4px;
}
.edel-sw-ttl-fill {
  height: 100%;
  background: ${t.accent};
  transition: width 0.25s linear;
}
.edel-sw-cta {
  margin-top: 14px;
  width: 100%;
  padding: 13px 16px;
  border-radius: 12px;
  border: none;
  background: ${t.accent};
  color: ${t.accentText};
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  outline: none;
  transition: background-color 0.15s ease, box-shadow 0.15s ease;
}
.edel-sw-cta:focus-visible {
  outline: none;
  box-shadow: 0 0 0 2px rgba(82, 224, 168, 0.35);
}
.edel-sw-cta:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.edel-sw-tracker {
  margin-top: 14px;
  padding: 12px 14px;
  border-radius: 12px;
  background: ${t.surfaceBg};
  border: 1px solid ${t.border};
}
.edel-sw-steps {
  display: flex;
  justify-content: space-between;
  gap: 4px;
  margin-top: 8px;
}
.edel-sw-step {
  flex: 1;
  text-align: center;
  font-size: 10px;
  font-weight: 600;
  padding: 5px 4px;
  border-radius: 8px;
  border: 1px solid ${t.border};
  color: ${t.textMuted};
  background: ${t.cardBg};
}
.edel-sw-step[data-state="active"] {
  border-color: ${t.accent};
  color: ${t.accent};
}
.edel-sw-step[data-state="done"] {
  border-color: ${t.success};
  background: ${t.accent};
  color: ${t.accentText};
}
.edel-sw-slippage {
  margin-top: 12px;
  padding: 10px 12px;
  border-radius: 12px;
  background: ${t.surfaceBg};
  border: 1px solid ${t.border};
}
.edel-sw-slippage-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
  color: ${t.textMuted};
  margin-bottom: 8px;
}
.edel-sw-slippage-header strong {
  color: ${t.text};
  font-weight: 600;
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
  padding: 6px 8px;
  border-radius: 8px;
  border: 1px solid ${t.border};
  background: ${t.cardBg};
  color: ${t.textMuted};
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  outline: none;
  text-align: center;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}
.edel-sw-pill:focus-visible {
  outline: none;
  border-color: #52E0A8;
  box-shadow: 0 0 0 2px rgba(82, 224, 168, 0.28);
}
.edel-sw-pill[data-active="true"] {
  border-color: ${t.accent};
  background: ${t.accent};
  color: ${t.accentText};
}
.edel-sw-custom-wrap {
  display: flex;
  align-items: center;
  flex: 1.2;
  background: ${t.cardBg};
  border: 1px solid ${t.border};
  border-radius: 8px;
  padding: 0 8px;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}
.edel-sw-custom-wrap:focus-within {
  border-color: #52E0A8;
  box-shadow: 0 0 0 2px rgba(82, 224, 168, 0.28);
}
.edel-sw-custom-wrap[data-active="true"] {
  border-color: ${t.accent};
}
.edel-sw-custom-input {
  width: 100%;
  background: transparent;
  border: none;
  outline: none;
  color: ${t.text};
  font-size: 12px;
  font-weight: 600;
  padding: 6px 0;
  min-width: 0;
}
.edel-sw-custom-suffix {
  font-size: 11px;
  color: ${t.textMuted};
  margin-left: 2px;
}
.edel-sw-submit-btn {
  margin-top: 10px;
  width: 100%;
  padding: 10px 14px;
  border-radius: 10px;
  border: 1px solid ${t.accent};
  background: transparent;
  color: ${t.accent};
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
}
.edel-sw-submit-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.edel-sw-error {
  margin-top: 10px;
  font-size: 12px;
  color: ${t.danger};
}
`.trim();
}
