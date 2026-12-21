import {
  type EdelNetwork,
  normalizeSwapSettlementMode,
  type SwapOrder,
  type SwapQuote,
  type SwapSettlementMode,
  validateSwapSettlementMode,
} from "@edel-finance/sdk";
import { createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { EdelSwapWidget } from "./EdelSwapWidget.js";
import { getIsolatedWidgetCss, type SwapWidgetTheme } from "./theme.js";
import type { EdelSwapWidgetProps } from "./widget.js";

export interface SwapWidgetEmbedOptions {
  /** Target Edel network (MainNet or TestNet). Defaults to "mainnet". */
  network?: EdelNetwork;
  /** Business / partner identifier for fee attribution. */
  businessId?: string;
  /** @deprecated Backwards-compatible alias for `businessId`. */
  integratorId?: string;
  /** @deprecated Backwards-compatible alias for `businessId`. */
  partnerId?: string;
  /** Default input asset symbol (for example "CC"). */
  defaultFrom?: string;
  /** Default output asset symbol (for example "USDCx"). */
  defaultTo?: string;
  /** Color theme for the embedded widget. Defaults to "dark". */
  theme?: SwapWidgetTheme;
  /** Custom label for the primary swap CTA button. Defaults to "Swap". */
  ctaLabel?: string;
  /** Optional custom Canton Party ID to receive swap output. */
  receiverPartyId?: string;
  /** Optional settlement mode (`"allocation_v2_dvp"` or `"transfer_instruction_adapter"`). */
  settlementMode?: SwapSettlementMode;
  /** Optional Supanova Connect project ID for the built-in Supa Wallet adapter. */
  supanovaProjectId?: string;
  /** Optional custom Supanova Connect gateway URL for the built-in Supa Wallet adapter. */
  supanovaGatewayUrl?: string;
  /** Optional custom widget host origin (defaults to Edel hosted swap embed). */
  embedOrigin?: string;
}

export const SWAP_WIDGET_ORIGINS: Record<EdelNetwork, string> = {
  mainnet: "https://swaps.edel.finance/embed",
  testnet: "https://swaps.edel.finance/embed",
};

export const EDEL_SWAP_IFRAME_MESSAGE_SOURCE = "edel-swap-widget" as const;

export type EdelSwapIframeMessage =
  | { source: typeof EDEL_SWAP_IFRAME_MESSAGE_SOURCE; type: "ready" }
  | {
      source: typeof EDEL_SWAP_IFRAME_MESSAGE_SOURCE;
      type: "resize";
      payload: { height: number };
    }
  | { source: typeof EDEL_SWAP_IFRAME_MESSAGE_SOURCE; type: "quote"; payload: SwapQuote }
  | { source: typeof EDEL_SWAP_IFRAME_MESSAGE_SOURCE; type: "swap-complete"; payload: SwapOrder }
  | {
      source: typeof EDEL_SWAP_IFRAME_MESSAGE_SOURCE;
      type: "error";
      payload: { message: string };
    }
  | {
      source: typeof EDEL_SWAP_IFRAME_MESSAGE_SOURCE;
      type: "slippage-change";
      payload: { maxSlippageBps: number };
    };

export interface EdelSwapIframeEventHandlers {
  onReady?: () => void;
  onResize?: (detail: { height: number }) => void;
  onQuote?: (quote: SwapQuote) => void;
  onSwapComplete?: (order: SwapOrder) => void;
  onError?: (detail: { message: string }) => void;
  onSlippageChange?: (detail: { maxSlippageBps: number }) => void;
}

export interface ListenEdelSwapIframeOptions {
  /** Expected iframe origin (defaults to "https://swaps.edel.finance"). */
  expectedOrigin?: string;
  /** Optional iframe element to verify `event.source === iframe.contentWindow`. */
  iframe?: Pick<HTMLIFrameElement, "contentWindow"> | null;
  /** Optional window target (defaults to global `window`). */
  targetWindow?: Pick<Window, "addEventListener" | "removeEventListener">;
}

export const EDEL_SWAP_WIDGET_TAG = "edel-swap-widget" as const;

export const EDEL_SWAP_WIDGET_EVENTS = {
  quote: "edel-swap-quote",
  complete: "edel-swap-complete",
  error: "edel-swap-error",
  slippageChange: "edel-swap-slippage-change",
} as const;

export interface EdelSwapWidgetErrorDetail {
  message: string;
  error: Error;
}

export interface EdelSwapWidgetSlippageDetail {
  maxSlippageBps: number;
}

export interface EdelSwapWidgetEventMap {
  "edel-swap-quote": CustomEvent<SwapQuote>;
  "edel-swap-complete": CustomEvent<SwapOrder>;
  "edel-swap-error": CustomEvent<EdelSwapWidgetErrorDetail>;
  "edel-swap-slippage-change": CustomEvent<EdelSwapWidgetSlippageDetail>;
}

export interface MountedEdelSwapWidget {
  /** Update widget props without remounting the underlying React root. */
  update(nextProps: Partial<EdelSwapWidgetProps>): void;
  /** Unmount the widget and release DOM/React resources. */
  unmount(): void;
  /** Return the currently applied props snapshot. */
  getProps(): EdelSwapWidgetProps;
}

export interface WidgetRootLike {
  render(element: ReturnType<typeof createElement>): void;
  unmount(): void;
}

export interface MountEdelSwapWidgetOptions {
  /** Attach and render inside an open Shadow DOM root for full CSS isolation. Defaults to true. */
  shadowDom?: boolean;
  /** Dispatch standard CustomEvents on the target element for widget lifecycle events. */
  dispatchEvents?: boolean;
  /** Optional custom React root factory (primarily for headless unit tests). */
  createRootImpl?: (container: Element) => WidgetRootLike;
}

export interface EdelSwapWidgetElement extends HTMLElement {
  widgetProps: Partial<EdelSwapWidgetProps>;
  setProps(nextProps: Partial<EdelSwapWidgetProps>): void;
}

function escapeHtmlAttr(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function normalizeEmbedHeight(height: number | string | undefined): string {
  if (height === undefined) {
    return "560";
  }
  if (typeof height === "number") {
    if (!Number.isInteger(height) || height < 100 || height > 2400) {
      throw new RangeError(
        `Invalid embed height "${String(height)}". Expected an integer between 100 and 2400.`,
      );
    }
    return String(height);
  }
  if (typeof height === "string" && /^[1-9]\d*(?:px|%)?$/u.test(height)) {
    return height;
  }
  throw new RangeError(
    `Invalid embed height "${String(height)}". Expected an integer (100..2400) or CSS dimension matching /^\\d+(?:px|%)?$/.`,
  );
}

/**
 * Builds the canonical iframe URL for embedding the Edel Swap Widget in
 * partner dApps (SuperNova, Loop, institutional portals) or standalone pages.
 */
export function buildSwapWidgetUrl(options: SwapWidgetEmbedOptions = {}): string {
  const network: EdelNetwork = options.network ?? "mainnet";
  const base = options.embedOrigin ?? SWAP_WIDGET_ORIGINS[network];
  let url: URL;
  try {
    url = new URL(base);
  } catch {
    throw new RangeError(`Invalid embedOrigin URL: "${base}".`);
  }
  const isLocalHttp =
    url.protocol === "http:" && (url.hostname === "localhost" || url.hostname === "127.0.0.1");
  if (url.protocol !== "https:" && !isLocalHttp) {
    throw new RangeError(
      `Invalid embedOrigin protocol "${url.protocol}". Only https: (or http: for localhost/127.0.0.1) is allowed.`,
    );
  }
  if (url.username || url.password) {
    throw new RangeError("embedOrigin must not contain credentials or userinfo.");
  }
  url.searchParams.set("network", network);
  if (options.businessId) {
    url.searchParams.set("businessId", options.businessId);
  } else {
    const integrator = options.integratorId ?? options.partnerId;
    if (integrator) url.searchParams.set("integratorId", integrator);
  }
  if (options.defaultFrom) url.searchParams.set("from", options.defaultFrom);
  if (options.defaultTo) url.searchParams.set("to", options.defaultTo);
  if (options.theme) url.searchParams.set("theme", options.theme);
  if (options.ctaLabel) url.searchParams.set("ctaLabel", options.ctaLabel);
  if (options.receiverPartyId) url.searchParams.set("receiverPartyId", options.receiverPartyId);
  if (options.settlementMode !== undefined) {
    url.searchParams.set("settlementMode", validateSwapSettlementMode(options.settlementMode));
  }
  if (options.supanovaProjectId) {
    url.searchParams.set("supanovaProjectId", options.supanovaProjectId);
  }
  if (options.supanovaGatewayUrl) {
    url.searchParams.set("supanovaGatewayUrl", options.supanovaGatewayUrl);
  }
  return url.toString();
}

/**
 * Returns a ready-to-paste 3-line HTML iframe embed snippet for partner portals.
 */
export function buildSwapWidgetEmbedSnippet(
  options: SwapWidgetEmbedOptions & { height?: number | string } = {},
): string {
  const src = escapeHtmlAttr(buildSwapWidgetUrl(options));
  const height = escapeHtmlAttr(normalizeEmbedHeight(options.height));
  return [
    `<iframe src="${src}" title="Edel Swap Widget"`,
    `  width="100%" height="${height}" allow="clipboard-write"`,
    `  style="border:0;border-radius:18px;overflow:hidden;max-width:440px;"></iframe>`,
  ].join("\n");
}

const DEFAULT_IFRAME_ORIGIN = new URL(SWAP_WIDGET_ORIGINS.mainnet).origin;

/**
 * Type guard validating `postMessage` payloads emitted by the hosted
 * `https://swaps.edel.finance/embed` iframe.
 */
export function isEdelSwapIframeMessage(data: unknown): data is EdelSwapIframeMessage {
  if (typeof data !== "object" || data === null) {
    return false;
  }
  const record = data as Record<string, unknown>;
  if (record.source !== EDEL_SWAP_IFRAME_MESSAGE_SOURCE || typeof record.type !== "string") {
    return false;
  }
  switch (record.type) {
    case "ready":
      return true;
    case "resize": {
      const payload = record.payload as Record<string, unknown> | null | undefined;
      return typeof payload === "object" && payload !== null && typeof payload.height === "number";
    }
    case "quote":
    case "swap-complete":
      return typeof record.payload === "object" && record.payload !== null;
    case "error": {
      const payload = record.payload as Record<string, unknown> | null | undefined;
      return typeof payload === "object" && payload !== null && typeof payload.message === "string";
    }
    case "slippage-change": {
      const payload = record.payload as Record<string, unknown> | null | undefined;
      return (
        typeof payload === "object" &&
        payload !== null &&
        typeof payload.maxSlippageBps === "number"
      );
    }
    default:
      return false;
  }
}

/**
 * Subscribes to typed `postMessage` lifecycle events from the hosted
 * `https://swaps.edel.finance/embed` iframe for non-React host applications.
 * Enforces strict origin validation and returns an unsubscribe cleanup function.
 */
export function listenEdelSwapIframeEvents(
  handlers: EdelSwapIframeEventHandlers,
  options: ListenEdelSwapIframeOptions = {},
): () => void {
  const target = options.targetWindow ?? (typeof window !== "undefined" ? window : undefined);
  if (!target) {
    return () => {};
  }
  const expectedOrigin = options.expectedOrigin
    ? new URL(options.expectedOrigin).origin
    : DEFAULT_IFRAME_ORIGIN;

  const listener = (event: MessageEvent): void => {
    if (event.origin !== expectedOrigin) {
      return;
    }
    if (options.iframe && event.source !== options.iframe.contentWindow) {
      return;
    }
    if (!isEdelSwapIframeMessage(event.data)) {
      return;
    }
    switch (event.data.type) {
      case "ready":
        handlers.onReady?.();
        break;
      case "resize":
        handlers.onResize?.(event.data.payload);
        break;
      case "quote":
        handlers.onQuote?.(event.data.payload);
        break;
      case "swap-complete":
        handlers.onSwapComplete?.(event.data.payload);
        break;
      case "error":
        handlers.onError?.(event.data.payload);
        break;
      case "slippage-change":
        handlers.onSlippageChange?.(event.data.payload);
        break;
    }
  };

  target.addEventListener("message", listener as EventListener);
  return () => {
    target.removeEventListener("message", listener as EventListener);
  };
}

function buildShadowStyles(theme: SwapWidgetTheme): string {
  return `:host{display:block;max-width:440px;width:100%;}\n${getIsolatedWidgetCss(theme)}`;
}

function dispatchWidgetEvent<K extends keyof EdelSwapWidgetEventMap>(
  target: EventTarget,
  type: K,
  detail: EdelSwapWidgetEventMap[K]["detail"],
): void {
  if (typeof CustomEvent === "undefined" || typeof target.dispatchEvent !== "function") {
    return;
  }
  target.dispatchEvent(
    new CustomEvent(type, {
      detail,
      bubbles: true,
      composed: true,
    }),
  );
}

function decoratePropsWithEvents(
  target: EventTarget,
  props: EdelSwapWidgetProps,
  dispatchEvents: boolean,
): EdelSwapWidgetProps {
  if (!dispatchEvents) {
    return props;
  }
  return {
    ...props,
    onQuote: (quote) => {
      props.onQuote?.(quote);
      dispatchWidgetEvent(target, EDEL_SWAP_WIDGET_EVENTS.quote, quote);
    },
    onSwapComplete: (order) => {
      props.onSwapComplete?.(order);
      dispatchWidgetEvent(target, EDEL_SWAP_WIDGET_EVENTS.complete, order);
    },
    onError: (error) => {
      props.onError?.(error);
      dispatchWidgetEvent(target, EDEL_SWAP_WIDGET_EVENTS.error, {
        message: error.message,
        error,
      });
    },
    onSlippageChange: (maxSlippageBps) => {
      props.onSlippageChange?.(maxSlippageBps);
      dispatchWidgetEvent(target, EDEL_SWAP_WIDGET_EVENTS.slippageChange, {
        maxSlippageBps,
      });
    },
  };
}

/**
 * Imperatively mounts the interactive `<EdelSwapWidget />` into any DOM element,
 * with Shadow DOM CSS isolation enabled by default so host styles never collide
 * with the widget. For non-React frameworks where both Supa Wallet and Loop Wallet
 * are required, embed `https://swaps.edel.finance/embed` in an iframe instead.
 */
export function mountEdelSwapWidget(
  target: HTMLElement,
  props: EdelSwapWidgetProps = {},
  options: MountEdelSwapWidgetOptions = {},
): MountedEdelSwapWidget {
  const useShadowDom = options.shadowDom !== false;
  const dispatchEvents = options.dispatchEvents === true;
  const createRootFn: (container: Element) => WidgetRootLike =
    options.createRootImpl ?? ((container: Element): Root => createRoot(container));

  let currentProps: EdelSwapWidgetProps = { ...props };
  let unmounted = false;

  const ownerDoc = target.ownerDocument ?? (typeof document !== "undefined" ? document : undefined);
  if (!ownerDoc) {
    throw new Error("mountEdelSwapWidget requires a browser DOM environment.");
  }

  let styleEl: HTMLStyleElement | null = null;
  let hostRoot: ShadowRoot | HTMLElement = target;

  if (useShadowDom && (target.shadowRoot || typeof target.attachShadow === "function")) {
    const shadow = target.shadowRoot ?? target.attachShadow({ mode: "open" });
    hostRoot = shadow;
    const existingStyle =
      typeof shadow.querySelector === "function"
        ? shadow.querySelector<HTMLStyleElement>('style[data-edel-swap-widget-styles="true"]')
        : null;
    if (existingStyle) {
      styleEl = existingStyle;
    } else {
      styleEl = ownerDoc.createElement("style");
      styleEl.setAttribute("data-edel-swap-widget-styles", "true");
      shadow.appendChild(styleEl);
    }
    styleEl.textContent = buildShadowStyles(currentProps.theme ?? "dark");
  }

  const mountNode = ownerDoc.createElement("div");
  mountNode.setAttribute("data-edel-swap-widget-mount", "true");
  hostRoot.appendChild(mountNode);

  const root = createRootFn(mountNode);

  const renderCurrent = () => {
    if (unmounted) return;
    if (styleEl) {
      styleEl.textContent = buildShadowStyles(currentProps.theme ?? "dark");
    }
    const effectiveProps = decoratePropsWithEvents(target, currentProps, dispatchEvents);
    root.render(createElement(EdelSwapWidget, effectiveProps));
  };

  renderCurrent();

  return {
    update(nextProps: Partial<EdelSwapWidgetProps>) {
      if (unmounted) return;
      currentProps = { ...currentProps, ...nextProps };
      renderCurrent();
    },
    unmount() {
      if (unmounted) return;
      unmounted = true;
      root.unmount();
      if (mountNode.parentNode) {
        mountNode.parentNode.removeChild(mountNode);
      }
    },
    getProps() {
      return { ...currentProps };
    },
  };
}

function parseOptionalInt(raw: string | null): number | undefined {
  if (raw === null || raw.trim() === "") return undefined;
  const n = Number(raw);
  return Number.isFinite(n) ? Math.round(n) : undefined;
}

function readElementAttributeProps(el: HTMLElement): Partial<EdelSwapWidgetProps> {
  const networkAttr = el.getAttribute("network");
  const themeAttr = el.getAttribute("theme");
  const props: Partial<EdelSwapWidgetProps> = {
    network: networkAttr === "testnet" ? "testnet" : "mainnet",
    theme: themeAttr === "light" ? "light" : "dark",
  };
  const businessId = el.getAttribute("business-id");
  if (businessId) {
    props.businessId = businessId;
  } else {
    const integratorId = el.getAttribute("integrator-id") ?? el.getAttribute("partner-id");
    if (integratorId) props.integratorId = integratorId;
  }
  const defaultFrom = el.getAttribute("from");
  if (defaultFrom) props.defaultFrom = defaultFrom;
  const defaultTo = el.getAttribute("to");
  if (defaultTo) props.defaultTo = defaultTo;
  const maxSlippageBps = parseOptionalInt(el.getAttribute("max-slippage-bps"));
  if (maxSlippageBps !== undefined) props.defaultMaxSlippageBps = maxSlippageBps;
  const integratorFeeBps = parseOptionalInt(el.getAttribute("integrator-fee-bps"));
  if (integratorFeeBps !== undefined) props.integratorFeeBps = integratorFeeBps;
  const recipientAddress = el.getAttribute("recipient-address");
  if (recipientAddress) props.recipientAddress = recipientAddress;
  const receiverPartyId = el.getAttribute("receiver-party-id");
  if (receiverPartyId) props.receiverPartyId = receiverPartyId;
  const settlementMode = normalizeSwapSettlementMode(el.getAttribute("settlement-mode"));
  if (settlementMode) props.settlementMode = settlementMode;
  const ctaLabel = el.getAttribute("cta-label");
  if (ctaLabel) props.ctaLabel = ctaLabel;
  const supanovaProjectId = el.getAttribute("supanova-project-id");
  if (supanovaProjectId) props.supanovaProjectId = supanovaProjectId;
  const supanovaGatewayUrl = el.getAttribute("supanova-gateway-url");
  if (supanovaGatewayUrl) props.supanovaGatewayUrl = supanovaGatewayUrl;
  return props;
}

/**
 * Registers the `<edel-swap-widget>` Custom Element (Web Component) with Shadow DOM
 * CSS isolation. Mounts the full interactive React `<EdelSwapWidget />` inside an open
 * Shadow Root and dispatches standard `CustomEvent`s (`edel-swap-quote`,
 * `edel-swap-complete`, `edel-swap-error`, `edel-swap-slippage-change`).
 */
export function registerEdelSwapWidgetElement(
  tagName: string = EDEL_SWAP_WIDGET_TAG,
  options: Pick<MountEdelSwapWidgetOptions, "createRootImpl"> = {},
): void {
  if (typeof customElements === "undefined" || typeof HTMLElement === "undefined") {
    return;
  }
  if (customElements.get(tagName)) {
    return;
  }

  class EdelSwapWidgetCustomElement extends HTMLElement implements EdelSwapWidgetElement {
    private mounted: MountedEdelSwapWidget | null = null;
    private customProps: Partial<EdelSwapWidgetProps> = {};

    static get observedAttributes(): string[] {
      return [
        "network",
        "business-id",
        "integrator-id",
        "partner-id",
        "from",
        "to",
        "theme",
        "max-slippage-bps",
        "integrator-fee-bps",
        "recipient-address",
        "receiver-party-id",
        "settlement-mode",
        "cta-label",
        "supanova-project-id",
        "supanova-gateway-url",
      ];
    }

    get widgetProps(): Partial<EdelSwapWidgetProps> {
      return { ...this.customProps };
    }

    set widgetProps(nextProps: Partial<EdelSwapWidgetProps>) {
      this.customProps = { ...nextProps };
      this.syncMount();
    }

    setProps(nextProps: Partial<EdelSwapWidgetProps>): void {
      this.customProps = { ...this.customProps, ...nextProps };
      this.syncMount();
    }

    connectedCallback(): void {
      this.syncMount();
    }

    attributeChangedCallback(): void {
      if (this.mounted) {
        this.syncMount();
      }
    }

    disconnectedCallback(): void {
      this.mounted?.unmount();
      this.mounted = null;
    }

    private resolveMergedProps(): EdelSwapWidgetProps {
      return {
        ...readElementAttributeProps(this),
        ...this.customProps,
      };
    }

    private syncMount(): void {
      const merged = this.resolveMergedProps();
      if (!this.mounted) {
        this.mounted = mountEdelSwapWidget(this, merged, {
          shadowDom: true,
          dispatchEvents: true,
          createRootImpl: options.createRootImpl,
        });
      } else {
        this.mounted.update(merged);
      }
    }
  }

  customElements.define(tagName, EdelSwapWidgetCustomElement);
}
