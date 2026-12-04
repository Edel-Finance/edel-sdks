import type { EdelNetwork } from "@edel-finance/sdk";
import type { SwapWidgetTheme } from "./theme.js";

export interface SwapWidgetEmbedOptions {
  /** Target Edel network (MainNet or TestNet). Defaults to "mainnet". */
  network?: EdelNetwork;
  /** Partner or integrator identifier for fee attribution. */
  integratorId?: string;
  /** Backwards-compatible alias for integratorId. */
  partnerId?: string;
  /** Default input asset symbol (for example "CC"). */
  defaultFrom?: string;
  /** Default output asset symbol (for example "USDCx"). */
  defaultTo?: string;
  /** Color theme for the embedded widget. Defaults to "dark". */
  theme?: SwapWidgetTheme;
  /** Optional custom widget host origin (defaults to Edel hosted swap embed). */
  embedOrigin?: string;
}

export const SWAP_WIDGET_ORIGINS: Record<EdelNetwork, string> = {
  mainnet: "https://app.edel.finance/embed/swap",
  testnet: "https://testnet.edel.finance/embed/swap",
};

/**
 * Builds the canonical iframe URL for embedding the Edel Swap Widget in
 * partner dApps (SuperNova, Loop, institutional portals) or standalone pages.
 */
export function buildSwapWidgetUrl(options: SwapWidgetEmbedOptions = {}): string {
  const network: EdelNetwork = options.network ?? "mainnet";
  const base = options.embedOrigin ?? SWAP_WIDGET_ORIGINS[network];
  const url = new URL(base);
  url.searchParams.set("network", network);
  const integrator = options.integratorId ?? options.partnerId;
  if (integrator) url.searchParams.set("integratorId", integrator);
  if (options.defaultFrom) url.searchParams.set("from", options.defaultFrom);
  if (options.defaultTo) url.searchParams.set("to", options.defaultTo);
  if (options.theme) url.searchParams.set("theme", options.theme);
  return url.toString();
}

/**
 * Returns a ready-to-paste 3-line HTML iframe embed snippet for partner portals.
 */
export function buildSwapWidgetEmbedSnippet(
  options: SwapWidgetEmbedOptions & { height?: number | string } = {},
): string {
  const src = buildSwapWidgetUrl(options);
  const height = options.height ?? 560;
  return [
    `<iframe src="${src}" title="Edel Swap Widget"`,
    `  width="100%" height="${height}" allow="clipboard-write"`,
    `  style="border:0;border-radius:18px;overflow:hidden;max-width:440px;"></iframe>`,
  ].join("\n");
}

/**
 * Registers the `<edel-swap-widget>` Custom Element (Web Component) with Shadow DOM
 * CSS isolation so non-React partners (SuperNova, Loop, plain HTML) can embed the
 * widget without style collisions.
 */
export function registerEdelSwapWidgetElement(tagName = "edel-swap-widget"): void {
  if (typeof window === "undefined" || typeof customElements === "undefined") {
    return;
  }
  if (customElements.get(tagName)) {
    return;
  }

  class EdelSwapWidgetElement extends HTMLElement {
    private shadow: ShadowRoot;

    constructor() {
      super();
      this.shadow = this.attachShadow({ mode: "open" });
    }

    static get observedAttributes(): string[] {
      return ["network", "integrator-id", "partner-id", "from", "to", "theme", "height"];
    }

    connectedCallback(): void {
      this.render();
    }

    attributeChangedCallback(): void {
      this.render();
    }

    private render(): void {
      const networkAttr = this.getAttribute("network");
      const network: EdelNetwork = networkAttr === "testnet" ? "testnet" : "mainnet";
      const themeAttr = this.getAttribute("theme");
      const theme: SwapWidgetTheme = themeAttr === "light" ? "light" : "dark";
      const src = buildSwapWidgetUrl({
        network,
        integratorId:
          this.getAttribute("integrator-id") ?? this.getAttribute("partner-id") ?? undefined,
        defaultFrom: this.getAttribute("from") ?? "CC",
        defaultTo: this.getAttribute("to") ?? "USDCx",
        theme,
      });
      const height = this.getAttribute("height") ?? "560";
      this.shadow.innerHTML = `
        <style>:host{display:block;max-width:440px;width:100%;}iframe{display:block;border:0;border-radius:18px;overflow:hidden;width:100%;}</style>
        <iframe src="${src}" title="Edel Swap Widget" height="${height}" allow="clipboard-write" sandbox="allow-scripts allow-same-origin allow-popups allow-forms"></iframe>
      `.trim();
    }
  }

  customElements.define(tagName, EdelSwapWidgetElement);
}
