import { describe, expect, test } from "bun:test";
import type { SwapOrder, SwapQuote } from "@edel-finance/sdk";
import type { ReactElement } from "react";
import {
  ALPINE_FOREST_THEMES,
  buildSwapWidgetUrl,
  EDEL_SWAP_IFRAME_MESSAGE_SOURCE,
  EDEL_SWAP_WIDGET_EVENTS,
  type EdelSwapWidgetProps,
  isEdelSwapIframeMessage,
  listenEdelSwapIframeEvents,
  mountEdelSwapWidget,
  registerEdelSwapWidgetElement,
  type WidgetRootLike,
} from "../src/index.js";

const SAMPLE_QUOTE: SwapQuote = {
  quoteId: "q_adapter_1",
  fromAsset: "CC",
  toAsset: "USDCx",
  fromAmount: "100",
  toAmount: "41.80",
  rate: "0.418",
  minReceived: "41.38",
  minAmountOutAtoms: "41382000",
  maxSlippageBps: 100,
  priceImpactBps: 12,
  estimatedSeconds: 8,
  fees: {
    edelRfqFeeAmount: "0.10",
    edelRfqFeeBps: 25,
    networkFeeAmount: "0.02",
    networkFeeAsset: "CC",
    integratorFeeAmount: "0.04",
    integratorFeeBps: 10,
  },
  expiresAtEpochMs: Date.now() + 20_000,
  ttlSeconds: 20,
};

const SAMPLE_ORDER: SwapOrder = {
  orderId: "ord_adapter_1",
  swapId: "ord_adapter_1",
  quoteId: "q_adapter_1",
  status: "settled",
  fromAsset: "CC",
  toAsset: "USDCx",
  fromAmount: "100",
  toAmount: "41.80",
  minReceived: "41.38",
  minAmountOutAtoms: "41382000",
  maxSlippageBps: 100,
  priceImpactBps: 12,
  estimatedSeconds: 8,
  fees: SAMPLE_QUOTE.fees,
  createdAtEpochMs: Date.now() - 4_000,
  updatedAtEpochMs: Date.now(),
  expiresAtEpochMs: Date.now() + 16_000,
};

class FakeNode extends EventTarget {
  readonly tagName: string;
  readonly attributes = new Map<string, string>();
  readonly children: FakeNode[] = [];
  parentNode: FakeNode | null = null;
  textContent = "";
  shadowRoot: FakeShadowRoot | null = null;
  ownerDocument: FakeDocument;

  constructor(tagName: string, ownerDocument: FakeDocument) {
    super();
    this.tagName = tagName.toLowerCase();
    this.ownerDocument = ownerDocument;
  }

  setAttribute(name: string, value: string): void {
    this.attributes.set(name, value);
  }

  getAttribute(name: string): string | null {
    return this.attributes.get(name) ?? null;
  }

  appendChild(child: FakeNode): FakeNode {
    child.parentNode = this;
    this.children.push(child);
    return child;
  }

  removeChild(child: FakeNode): FakeNode {
    const idx = this.children.indexOf(child);
    if (idx !== -1) {
      this.children.splice(idx, 1);
      child.parentNode = null;
    }
    return child;
  }

  attachShadow(_init: { mode: "open" | "closed" }): FakeShadowRoot {
    this.shadowRoot = new FakeShadowRoot(this.ownerDocument);
    return this.shadowRoot;
  }
}

class FakeShadowRoot extends FakeNode {
  constructor(ownerDocument: FakeDocument) {
    super("#shadow-root", ownerDocument);
  }

  querySelector(selector: string): FakeNode | null {
    if (selector.includes('data-edel-swap-widget-styles="true"')) {
      return (
        this.children.find(
          (c) => c.tagName === "style" && c.getAttribute("data-edel-swap-widget-styles") === "true",
        ) ?? null
      );
    }
    return null;
  }
}

class FakeDocument {
  createElement(tag: string): FakeNode {
    return new FakeNode(tag, this);
  }
}

interface MockRootRecorder {
  renders: Array<ReactElement<EdelSwapWidgetProps>>;
  unmountCount: number;
  createRootImpl: (container: Element) => WidgetRootLike;
}

function createMockRootRecorder(): MockRootRecorder {
  const renders: Array<ReactElement<EdelSwapWidgetProps>> = [];
  let unmountCount = 0;

  return {
    renders,
    get unmountCount() {
      return unmountCount;
    },
    createRootImpl() {
      return {
        render(element) {
          renders.push(element as ReactElement<EdelSwapWidgetProps>);
        },
        unmount() {
          unmountCount += 1;
        },
      };
    },
  };
}

describe("mountEdelSwapWidget and Shadow DOM <edel-swap-widget>", () => {
  test("mounts into Shadow DOM with scoped Alpine Forest II styles, updates theme, dispatches CustomEvents, and unmounts cleanly", () => {
    const doc = new FakeDocument();
    const host = doc.createElement("div");
    const recorder = createMockRootRecorder();

    const receivedEvents: Array<{
      type: string;
      detail: unknown;
      bubbles: boolean;
      composed: boolean;
    }> = [];
    for (const eventName of Object.values(EDEL_SWAP_WIDGET_EVENTS)) {
      host.addEventListener(eventName, (event) => {
        const ce = event as CustomEvent;
        receivedEvents.push({
          type: ce.type,
          detail: ce.detail,
          bubbles: ce.bubbles,
          composed: ce.composed,
        });
      });
    }

    const mounted = mountEdelSwapWidget(
      host as unknown as HTMLElement,
      {
        network: "mainnet",
        theme: "dark",
        integratorId: "supernova",
        defaultMaxSlippageBps: 100,
      },
      {
        shadowDom: true,
        dispatchEvents: true,
        createRootImpl: recorder.createRootImpl,
      },
    );

    expect(host.shadowRoot).not.toBeNull();
    const styleEl = host.shadowRoot?.children.find((c) => c.tagName === "style");
    expect(styleEl?.textContent).toContain(":host{display:block;max-width:440px;width:100%;}");
    expect(styleEl?.textContent).toContain(ALPINE_FOREST_THEMES.dark.cardBg);
    expect(recorder.renders).toHaveLength(1);
    expect(recorder.renders[0].props.integratorId).toBe("supernova");

    // Trigger all 4 callbacks and verify standard bubbling+composed CustomEvents
    const renderedProps = recorder.renders[0].props;
    renderedProps.onQuote?.(SAMPLE_QUOTE);
    renderedProps.onSlippageChange?.(200);
    renderedProps.onSwapComplete?.(SAMPLE_ORDER);
    renderedProps.onError?.(new Error("Quote expired"));

    expect(receivedEvents.map((e) => e.type)).toEqual([
      EDEL_SWAP_WIDGET_EVENTS.quote,
      EDEL_SWAP_WIDGET_EVENTS.slippageChange,
      EDEL_SWAP_WIDGET_EVENTS.complete,
      EDEL_SWAP_WIDGET_EVENTS.error,
    ]);
    for (const evt of receivedEvents) {
      expect(evt.bubbles).toBe(true);
      expect(evt.composed).toBe(true);
    }
    expect(receivedEvents[0].detail).toEqual(SAMPLE_QUOTE);
    expect(receivedEvents[1].detail).toEqual({ maxSlippageBps: 200 });
    expect(receivedEvents[2].detail).toEqual(SAMPLE_ORDER);
    expect((receivedEvents[3].detail as { message: string }).message).toBe("Quote expired");

    // Update theme to light and verify Shadow DOM stylesheet updates
    mounted.update({ theme: "light", defaultMaxSlippageBps: 300 });
    expect(styleEl?.textContent).toContain(ALPINE_FOREST_THEMES.light.cardBg);
    expect(mounted.getProps().defaultMaxSlippageBps).toBe(300);

    // Unmount and verify cleanup
    mounted.unmount();
    expect(recorder.unmountCount).toBe(1);
    const remainingMount = host.shadowRoot?.children.find(
      (c) => c.getAttribute("data-edel-swap-widget-mount") === "true",
    );
    expect(remainingMount).toBeUndefined();
  });

  test("registerEdelSwapWidgetElement parses attributes, merges programmatic props, and cleans up on disconnect", () => {
    const doc = new FakeDocument();
    const registry = new Map<string, CustomElementConstructor>();
    const recorder = createMockRootRecorder();

    const prevHTMLElement = globalThis.HTMLElement;
    const prevCustomElements = globalThis.customElements;

    class MockHTMLElement extends FakeNode {
      constructor() {
        super("edel-swap-widget", doc);
      }
    }

    (globalThis as unknown as { HTMLElement: unknown }).HTMLElement = MockHTMLElement;
    (globalThis as unknown as { customElements: unknown }).customElements = {
      get: (name: string) => registry.get(name),
      define: (name: string, ctor: CustomElementConstructor) => registry.set(name, ctor),
    };

    try {
      registerEdelSwapWidgetElement("edel-swap-widget-test", {
        createRootImpl: recorder.createRootImpl,
      });

      const ElementCtor = registry.get("edel-swap-widget-test");
      expect(ElementCtor).toBeDefined();

      const el = new (
        ElementCtor as unknown as new () => FakeNode & {
          connectedCallback(): void;
          attributeChangedCallback(): void;
          disconnectedCallback(): void;
          setProps(p: Partial<EdelSwapWidgetProps>): void;
        }
      )();

      el.setAttribute("network", "testnet");
      el.setAttribute("theme", "light");
      el.setAttribute("integrator-id", "loop");
      el.setAttribute("from", "ETH");
      el.setAttribute("to", "USDCx");
      el.setAttribute("max-slippage-bps", "200");
      el.setAttribute("integrator-fee-bps", "20");
      el.setAttribute("cta-label", "Convert Now");

      el.connectedCallback();
      expect(recorder.renders).toHaveLength(1);
      expect(recorder.renders[0].props.network).toBe("testnet");
      expect(recorder.renders[0].props.theme).toBe("light");
      expect(recorder.renders[0].props.integratorId).toBe("loop");
      expect(recorder.renders[0].props.defaultFrom).toBe("ETH");
      expect(recorder.renders[0].props.defaultTo).toBe("USDCx");
      expect(recorder.renders[0].props.defaultMaxSlippageBps).toBe(200);
      expect(recorder.renders[0].props.integratorFeeBps).toBe(20);
      expect(recorder.renders[0].props.ctaLabel).toBe("Convert Now");

      el.setProps({ defaultFrom: "BTC" });
      expect(recorder.renders).toHaveLength(2);
      expect(recorder.renders[1].props.defaultFrom).toBe("BTC");

      el.setAttribute("theme", "dark");
      el.attributeChangedCallback();
      expect(recorder.renders[2].props.theme).toBe("dark");

      el.disconnectedCallback();
      expect(recorder.unmountCount).toBe(1);
    } finally {
      (globalThis as unknown as { HTMLElement: unknown }).HTMLElement = prevHTMLElement;
      (globalThis as unknown as { customElements: unknown }).customElements = prevCustomElements;
    }
  });
  test("Web Component business-id attribute takes precedence over integrator-id", () => {
    const doc = new FakeDocument();
    const registry = new Map<string, CustomElementConstructor>();
    const prevCustomElements = globalThis.customElements;
    const prevHTMLElement = globalThis.HTMLElement;
    const prevDocument = globalThis.document;

    class BaseFakeElement extends FakeNode {
      constructor() {
        super("edel-swap-widget", doc);
      }
    }

    (globalThis as Record<string, unknown>).HTMLElement = BaseFakeElement;
    (globalThis as Record<string, unknown>).document = doc;
    (globalThis as Record<string, unknown>).customElements = {
      define(name: string, ctor: CustomElementConstructor) {
        registry.set(name, ctor);
      },
      get(name: string) {
        return registry.get(name);
      },
    };

    try {
      const recorder = createMockRootRecorder();
      const tag = "edel-swap-widget-biz-test";
      registerEdelSwapWidgetElement(tag, { createRootImpl: recorder.createRootImpl });
      const Ctor = registry.get(tag) as unknown as new () => BaseFakeElement & {
        connectedCallback(): void;
        disconnectedCallback(): void;
      };
      const el = new Ctor();
      el.setAttribute("network", "mainnet");
      el.setAttribute("business-id", "edel-internal");
      el.setAttribute("integrator-id", "legacy-partner");
      el.connectedCallback();

      expect(recorder.renders[0].props.businessId).toBe("edel-internal");
      expect(recorder.renders[0].props.integratorId).toBeUndefined();
      el.disconnectedCallback();
    } finally {
      (globalThis as Record<string, unknown>).customElements = prevCustomElements;
      (globalThis as Record<string, unknown>).HTMLElement = prevHTMLElement;
      (globalThis as Record<string, unknown>).document = prevDocument;
    }
  });
});

describe("Iframe postMessage event helpers", () => {
  test("isEdelSwapIframeMessage validates typed payloads and rejects malformed data", () => {
    expect(isEdelSwapIframeMessage(null)).toBe(false);
    expect(isEdelSwapIframeMessage("ready")).toBe(false);
    expect(isEdelSwapIframeMessage({ source: "other", type: "ready" })).toBe(false);
    expect(
      isEdelSwapIframeMessage({ source: EDEL_SWAP_IFRAME_MESSAGE_SOURCE, type: "unknown" }),
    ).toBe(false);
    expect(
      isEdelSwapIframeMessage({
        source: EDEL_SWAP_IFRAME_MESSAGE_SOURCE,
        type: "resize",
        payload: { height: "560" },
      }),
    ).toBe(false);
    expect(
      isEdelSwapIframeMessage({
        source: EDEL_SWAP_IFRAME_MESSAGE_SOURCE,
        type: "error",
        payload: { message: 123 },
      }),
    ).toBe(false);
    expect(
      isEdelSwapIframeMessage({
        source: EDEL_SWAP_IFRAME_MESSAGE_SOURCE,
        type: "slippage-change",
        payload: { maxSlippageBps: "100" },
      }),
    ).toBe(false);

    expect(
      isEdelSwapIframeMessage({ source: EDEL_SWAP_IFRAME_MESSAGE_SOURCE, type: "ready" }),
    ).toBe(true);
    expect(
      isEdelSwapIframeMessage({
        source: EDEL_SWAP_IFRAME_MESSAGE_SOURCE,
        type: "resize",
        payload: { height: 612 },
      }),
    ).toBe(true);
    expect(
      isEdelSwapIframeMessage({
        source: EDEL_SWAP_IFRAME_MESSAGE_SOURCE,
        type: "quote",
        payload: SAMPLE_QUOTE,
      }),
    ).toBe(true);
    expect(
      isEdelSwapIframeMessage({
        source: EDEL_SWAP_IFRAME_MESSAGE_SOURCE,
        type: "swap-complete",
        payload: SAMPLE_ORDER,
      }),
    ).toBe(true);
    expect(
      isEdelSwapIframeMessage({
        source: EDEL_SWAP_IFRAME_MESSAGE_SOURCE,
        type: "error",
        payload: { message: "Quote expired" },
      }),
    ).toBe(true);
    expect(
      isEdelSwapIframeMessage({
        source: EDEL_SWAP_IFRAME_MESSAGE_SOURCE,
        type: "slippage-change",
        payload: { maxSlippageBps: 200 },
      }),
    ).toBe(true);
  });

  test("listenEdelSwapIframeEvents validates origin and iframe source, dispatches typed handlers, and unsubscribes", () => {
    const target = new EventTarget();
    const fakeIframeWindow = {} as Window;

    let readyCount = 0;
    let lastHeight = 0;
    let lastQuote: SwapQuote | null = null;
    let lastOrder: SwapOrder | null = null;
    let lastError = "";
    let lastSlippage = 0;

    const unsubscribe = listenEdelSwapIframeEvents(
      {
        onReady: () => {
          readyCount += 1;
        },
        onResize: ({ height }) => {
          lastHeight = height;
        },
        onQuote: (quote) => {
          lastQuote = quote;
        },
        onSwapComplete: (order) => {
          lastOrder = order;
        },
        onError: ({ message }) => {
          lastError = message;
        },
        onSlippageChange: ({ maxSlippageBps }) => {
          lastSlippage = maxSlippageBps;
        },
      },
      {
        iframe: { contentWindow: fakeIframeWindow },
        targetWindow: target as unknown as Pick<Window, "addEventListener" | "removeEventListener">,
      },
    );

    const dispatch = (origin: string, data: unknown, source: unknown = fakeIframeWindow) => {
      const evt = new Event("message") as MessageEvent;
      Object.defineProperty(evt, "origin", { value: origin });
      Object.defineProperty(evt, "data", { value: data });
      Object.defineProperty(evt, "source", { value: source });
      target.dispatchEvent(evt);
    };

    // Wrong origin is ignored
    dispatch("https://evil.example", { source: EDEL_SWAP_IFRAME_MESSAGE_SOURCE, type: "ready" });
    expect(readyCount).toBe(0);

    // Wrong iframe source is ignored
    dispatch(
      "https://swaps.edel.finance",
      { source: EDEL_SWAP_IFRAME_MESSAGE_SOURCE, type: "ready" },
      {} as Window,
    );
    expect(readyCount).toBe(0);

    // Valid events from https://swaps.edel.finance are dispatched
    dispatch("https://swaps.edel.finance", {
      source: EDEL_SWAP_IFRAME_MESSAGE_SOURCE,
      type: "ready",
    });
    dispatch("https://swaps.edel.finance", {
      source: EDEL_SWAP_IFRAME_MESSAGE_SOURCE,
      type: "resize",
      payload: { height: 640 },
    });
    dispatch("https://swaps.edel.finance", {
      source: EDEL_SWAP_IFRAME_MESSAGE_SOURCE,
      type: "quote",
      payload: SAMPLE_QUOTE,
    });
    dispatch("https://swaps.edel.finance", {
      source: EDEL_SWAP_IFRAME_MESSAGE_SOURCE,
      type: "swap-complete",
      payload: SAMPLE_ORDER,
    });
    dispatch("https://swaps.edel.finance", {
      source: EDEL_SWAP_IFRAME_MESSAGE_SOURCE,
      type: "error",
      payload: { message: "Slippage exceeded" },
    });
    dispatch("https://swaps.edel.finance", {
      source: EDEL_SWAP_IFRAME_MESSAGE_SOURCE,
      type: "slippage-change",
      payload: { maxSlippageBps: 300 },
    });

    expect(readyCount).toBe(1);
    expect(lastHeight).toBe(640);
    expect(lastQuote).toEqual(SAMPLE_QUOTE);
    expect(lastOrder).toEqual(SAMPLE_ORDER);
    expect(lastError).toBe("Slippage exceeded");
    expect(lastSlippage).toBe(300);

    // Unsubscribe stops further delivery
    unsubscribe();
    dispatch("https://swaps.edel.finance", {
      source: EDEL_SWAP_IFRAME_MESSAGE_SOURCE,
      type: "ready",
    });
    expect(readyCount).toBe(1);
  });

  test("buildSwapWidgetUrl forwards supanovaProjectId and supanovaGatewayUrl query params", () => {
    const url = new URL(
      buildSwapWidgetUrl({
        network: "testnet",
        supanovaProjectId: "custom_proj",
        supanovaGatewayUrl: "https://gateway.example.test",
      }),
    );
    expect(url.searchParams.get("network")).toBe("testnet");
    expect(url.searchParams.get("supanovaProjectId")).toBe("custom_proj");
    expect(url.searchParams.get("supanovaGatewayUrl")).toBe("https://gateway.example.test");
  });

  test("buildSwapWidgetUrl and Web Component support settlementMode with businessId and legacy integratorId", () => {
    const dvpUrl = new URL(
      buildSwapWidgetUrl({
        network: "mainnet",
        businessId: "partner_v2",
        settlementMode: "allocation_v2_dvp",
      }),
    );
    expect(dvpUrl.searchParams.get("businessId")).toBe("partner_v2");
    expect(dvpUrl.searchParams.get("settlementMode")).toBe("allocation_v2_dvp");

    const legacyUrl = new URL(
      buildSwapWidgetUrl({
        network: "testnet",
        integratorId: "legacy_partner",
        settlementMode: "transfer_instruction_adapter",
      }),
    );
    expect(legacyUrl.searchParams.get("integratorId")).toBe("legacy_partner");
    expect(legacyUrl.searchParams.get("settlementMode")).toBe("transfer_instruction_adapter");

    expect(() =>
      buildSwapWidgetUrl({
        settlementMode: "invalid" as "allocation_v2_dvp",
      }),
    ).toThrow(RangeError);

    const doc = new FakeDocument();
    const registry = new Map<string, CustomElementConstructor>();
    const recorder = createMockRootRecorder();
    const prevHTMLElement = globalThis.HTMLElement;
    const prevCustomElements = globalThis.customElements;
    class MockEl extends FakeNode {
      constructor() {
        super("edel-swap-widget-dvp", doc);
      }
    }
    (globalThis as unknown as { HTMLElement: unknown }).HTMLElement = MockEl;
    (globalThis as unknown as { customElements: unknown }).customElements = {
      get: (name: string) => registry.get(name),
      define: (name: string, ctor: CustomElementConstructor) => registry.set(name, ctor),
    };
    try {
      registerEdelSwapWidgetElement("edel-swap-widget-dvp", {
        createRootImpl: recorder.createRootImpl,
      });
      const Ctor = registry.get("edel-swap-widget-dvp") as unknown as new () => MockEl & {
        connectedCallback(): void;
      };
      const el = new Ctor();
      el.setAttribute("business-id", "biz_dvp");
      el.setAttribute("settlement-mode", "allocation_v2_dvp");
      el.connectedCallback();
      expect(recorder.renders.at(-1)?.props.businessId).toBe("biz_dvp");
      expect(recorder.renders.at(-1)?.props.settlementMode).toBe("allocation_v2_dvp");
    } finally {
      (globalThis as unknown as { HTMLElement: unknown }).HTMLElement = prevHTMLElement;
      (globalThis as unknown as { customElements: unknown }).customElements = prevCustomElements;
    }
  });
});
