import type { CSSProperties } from "react";
import type { EdelNetwork } from "@edel-finance/sdk";

export type SwapWidgetTheme = "dark" | "light" | "system";

export interface EdelSwapWidgetProps {
  /** Target Edel network (MainNet or TestNet). Defaults to "mainnet". */
  network?: EdelNetwork;
  /** Optional partner referral or integrator identifier for fee attribution. */
  partnerId?: string;
  /** Default input asset symbol (for example "USDC"). */
  defaultFromAsset?: string;
  /** Default output asset symbol (for example "CC"). */
  defaultToAsset?: string;
  /** Color theme for the embedded widget. Defaults to "dark". */
  theme?: SwapWidgetTheme;
  /** Optional custom widget host origin (defaults to Edel hosted swap embed). */
  embedOrigin?: string;
  /** Optional width CSS value. Defaults to "100%". */
  width?: string | number;
  /** Optional height CSS value. Defaults to 540. */
  height?: string | number;
  /** Additional inline styles applied to the host frame. */
  style?: CSSProperties;
  /** Optional accessible title for the embedded frame. */
  title?: string;
}

export const SWAP_WIDGET_ORIGINS: Record<EdelNetwork, string> = {
  mainnet: "https://app.edel.finance/embed/swap",
  testnet: "https://testnet.edel.finance/embed/swap",
};

/**
 * Builds the canonical iframe URL for embedding the Edel Swap Widget in
 * partner dApps (SuperNova, Loop, institutional portals) or standalone pages.
 */
export function buildSwapWidgetUrl(options: Omit<EdelSwapWidgetProps, "width" | "height" | "style" | "title"> = {}): string {
  const network: EdelNetwork = options.network ?? "mainnet";
  const base = options.embedOrigin ?? SWAP_WIDGET_ORIGINS[network];
  const url = new URL(base);
  url.searchParams.set("network", network);
  if (options.partnerId) url.searchParams.set("partnerId", options.partnerId);
  if (options.defaultFromAsset) url.searchParams.set("from", options.defaultFromAsset);
  if (options.defaultToAsset) url.searchParams.set("to", options.defaultToAsset);
  if (options.theme) url.searchParams.set("theme", options.theme);
  return url.toString();
}

/**
 * React wrapper for the Edel Swap Widget.
 * Dogfooded on Edel's own /swap surface and distributable to partner dApps.
 */
export function EdelSwapWidget(props: EdelSwapWidgetProps) {
  const {
    width = "100%",
    height = 540,
    style,
    title = "Edel Swap Widget",
    ...urlProps
  } = props;

  const src = buildSwapWidgetUrl(urlProps);

  return (
    <iframe
      src={src}
      title={title}
      width={width}
      height={height}
      allow="clipboard-write"
      sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
      style={{
        border: 0,
        borderRadius: 16,
        overflow: "hidden",
        maxWidth: 480,
        ...style,
      }}
    />
  );
}

/**
 * Registers the `<edel-swap-widget>` Custom Element (Web Component) in browser
 * environments so non-React partners can embed the widget with plain HTML.
 */
export function registerEdelSwapWidgetElement(tagName = "edel-swap-widget"): void {
  if (typeof window === "undefined" || typeof customElements === "undefined") {
    return;
  }
  if (customElements.get(tagName)) {
    return;
  }

  class EdelSwapWidgetElement extends HTMLElement {
    static get observedAttributes(): string[] {
      return ["network", "partner-id", "from", "to", "theme", "height"];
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
      const src = buildSwapWidgetUrl({
        network,
        partnerId: this.getAttribute("partner-id") ?? undefined,
        defaultFromAsset: this.getAttribute("from") ?? undefined,
        defaultToAsset: this.getAttribute("to") ?? undefined,
        theme: (this.getAttribute("theme") as SwapWidgetTheme | null) ?? "dark",
      });
      const height = this.getAttribute("height") ?? "540";
      this.innerHTML = `<iframe src="${src}" title="Edel Swap Widget" width="100%" height="${height}" allow="clipboard-write" sandbox="allow-scripts allow-same-origin allow-popups allow-forms" style="border:0;border-radius:16px;overflow:hidden;max-width:480px;"></iframe>`;
    }
  }

  customElements.define(tagName, EdelSwapWidgetElement);
}
