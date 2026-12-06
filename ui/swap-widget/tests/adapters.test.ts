import { describe, expect, test } from "bun:test";
import type { SwapOrder, SwapQuote } from "@edel-finance/sdk";
import type { ReactElement } from "react";
import {
  bindEdelSwapWidgetEvents,
  EDEL_SWAP_WIDGET_TAG,
  EdelSwapWidgetAngularController,
} from "../src/adapters/angular.js";
import {
  createSolidSwapWidget,
  edelSwapWidget as solidSwapWidgetDirective,
} from "../src/adapters/solid.js";
import { createSvelteSwapWidgetAction, mountSvelteSwapWidget } from "../src/adapters/svelte.js";
import {
  createVueSwapWidget,
  createVueSwapWidgetDirective,
  EdelSwapWidgetVue,
  type VueWidgetInstanceContext,
} from "../src/adapters/vue.js";
import {
  ALPINE_FOREST_THEMES,
  EDEL_SWAP_WIDGET_EVENTS,
  type EdelSwapWidgetProps,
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
});

describe("Framework adapters (Vue 3, Svelte 5, Angular, SolidJS)", () => {
  test("Vue >= 3 adapter (EdelSwapWidgetVue, createVueSwapWidget, directive) mounts, emits, updates, and unmounts", () => {
    const doc = new FakeDocument();
    const host = doc.createElement("div");
    const recorder = createMockRootRecorder();

    expect(EdelSwapWidgetVue.name).toBe("EdelSwapWidget");
    expect(EdelSwapWidgetVue.props).toContain("ctaLabel");
    expect(EdelSwapWidgetVue.emits).toContain("swapComplete");

    const renderedVNodes: unknown[] = [];
    const comp = createVueSwapWidget(
      (type, props) => {
        const vnode = { type, props };
        renderedVNodes.push(vnode);
        return vnode;
      },
      { createRootImpl: recorder.createRootImpl },
    );

    expect(comp.render?.()).toEqual({
      type: "div",
      props: { class: "edel-swap-widget-vue-host" },
    });

    const emitted: Array<{ event: string; args: unknown[] }> = [];
    const ctx: VueWidgetInstanceContext = {
      $el: host as unknown as HTMLElement,
      $props: { network: "mainnet", theme: "dark", integratorId: "vue-partner" },
      $emit: (event, ...args) => emitted.push({ event, args }),
    };

    comp.mounted.call(ctx);
    expect(recorder.renders).toHaveLength(1);
    recorder.renders[0].props.onQuote?.(SAMPLE_QUOTE);
    recorder.renders[0].props.onSlippageChange?.(200);
    recorder.renders[0].props.onSwapComplete?.(SAMPLE_ORDER);
    expect(emitted.map((e) => e.event)).toEqual(["quote", "slippageChange", "swapComplete"]);

    ctx.$props = { network: "mainnet", theme: "light", integratorId: "vue-partner" };
    comp.updated.call(ctx);
    expect(recorder.renders[1].props.theme).toBe("light");

    comp.beforeUnmount.call(ctx);
    expect(recorder.unmountCount).toBe(1);

    // Vue directive
    const dirHost = doc.createElement("div");
    const dirRecorder = createMockRootRecorder();
    const directive = createVueSwapWidgetDirective({ createRootImpl: dirRecorder.createRootImpl });
    directive.mounted(dirHost as unknown as HTMLElement, { value: { theme: "dark" } });
    directive.updated(dirHost as unknown as HTMLElement, { value: { theme: "light" } });
    directive.unmounted(dirHost as unknown as HTMLElement);
    expect(dirRecorder.renders).toHaveLength(2);
    expect(dirRecorder.unmountCount).toBe(1);
  });

  test("Svelte >= 5 adapter (use:edelSwapWidget action and $effect mountSvelteSwapWidget) manages full lifecycle", () => {
    const doc = new FakeDocument();
    const host = doc.createElement("div");
    const recorder = createMockRootRecorder();

    const action = createSvelteSwapWidgetAction({ createRootImpl: recorder.createRootImpl });
    const handle = action(host as unknown as HTMLElement, {
      network: "mainnet",
      theme: "dark",
      integratorId: "svelte-partner",
    });

    expect(recorder.renders).toHaveLength(1);
    expect(recorder.renders[0].props.integratorId).toBe("svelte-partner");

    handle.update?.({ network: "testnet", theme: "light", integratorId: "svelte-partner" });
    expect(recorder.renders[1].props.network).toBe("testnet");
    expect(recorder.renders[1].props.theme).toBe("light");

    handle.destroy?.();
    expect(recorder.unmountCount).toBe(1);

    // Svelte 5 $effect helper
    const effectHost = doc.createElement("div");
    const effectRecorder = createMockRootRecorder();
    const cleanup = mountSvelteSwapWidget(
      effectHost as unknown as HTMLElement,
      { defaultMaxSlippageBps: 200 },
      { createRootImpl: effectRecorder.createRootImpl },
    );
    expect(effectRecorder.renders).toHaveLength(1);
    cleanup();
    expect(effectRecorder.unmountCount).toBe(1);

    // Handles null node safely
    expect(() => mountSvelteSwapWidget(null)()).not.toThrow();
  });

  test("Angular >= 17 adapter (EdelSwapWidgetAngularController and bindEdelSwapWidgetEvents)", () => {
    expect(EDEL_SWAP_WIDGET_TAG).toBe("edel-swap-widget");

    const doc = new FakeDocument();
    const host = doc.createElement("div");
    const recorder = createMockRootRecorder();

    const controller = new EdelSwapWidgetAngularController({
      createRootImpl: recorder.createRootImpl,
    });
    expect(controller.isMounted).toBe(false);

    controller.attach(host as unknown as HTMLElement, {
      network: "mainnet",
      integratorId: "angular-portal",
      defaultMaxSlippageBps: 100,
    });
    expect(controller.isMounted).toBe(true);
    expect(controller.getProps()?.integratorId).toBe("angular-portal");

    let capturedQuote: SwapQuote | null = null;
    let capturedSlippage = 0;
    let capturedOrder: SwapOrder | null = null;
    let capturedErr = "";

    const unsubscribe = bindEdelSwapWidgetEvents(host, {
      onQuote: (q) => {
        capturedQuote = q;
      },
      onSlippageChange: (d) => {
        capturedSlippage = d.maxSlippageBps;
      },
      onComplete: (o) => {
        capturedOrder = o;
      },
      onError: (e) => {
        capturedErr = e.message;
      },
    });

    recorder.renders[0].props.onQuote?.(SAMPLE_QUOTE);
    recorder.renders[0].props.onSlippageChange?.(300);
    recorder.renders[0].props.onSwapComplete?.(SAMPLE_ORDER);
    recorder.renders[0].props.onError?.(new Error("Slippage exceeded"));

    expect(capturedQuote).toEqual(SAMPLE_QUOTE);
    expect(capturedSlippage).toBe(300);
    expect(capturedOrder).toEqual(SAMPLE_ORDER);
    expect(capturedErr).toBe("Slippage exceeded");

    unsubscribe();
    controller.update({ theme: "light" });
    expect(recorder.renders[1].props.theme).toBe("light");

    controller.destroy();
    expect(controller.isMounted).toBe(false);
    expect(recorder.unmountCount).toBe(1);
  });

  test("SolidJS adapter (createSolidSwapWidget and edelSwapWidget directive)", () => {
    const doc = new FakeDocument();
    const host = doc.createElement("div");
    const recorder = createMockRootRecorder();

    const solid = createSolidSwapWidget(
      { network: "mainnet", theme: "dark", integratorId: "solid-dapp" },
      { createRootImpl: recorder.createRootImpl },
    );

    // Pre-ref update is retained and applied when ref() attaches
    solid.update({ defaultMaxSlippageBps: 200 });
    expect(solid.getInstance()).toBeNull();

    solid.ref(host as unknown as HTMLElement);
    expect(solid.getInstance()).not.toBeNull();
    expect(recorder.renders[0].props.defaultMaxSlippageBps).toBe(200);

    solid.update({ theme: "light" });
    expect(recorder.renders[1].props.theme).toBe("light");

    solid.cleanup();
    expect(solid.getInstance()).toBeNull();
    expect(recorder.unmountCount).toBe(1);

    // Solid directive
    const dirHost = doc.createElement("div");
    const dirRecorder = createMockRootRecorder();
    const mounted = solidSwapWidgetDirective(
      dirHost as unknown as HTMLElement,
      () => ({ network: "testnet", defaultFrom: "CC", defaultTo: "USDCx" }),
      { createRootImpl: dirRecorder.createRootImpl },
    );
    expect(dirRecorder.renders[0].props.network).toBe("testnet");
    mounted.unmount();
    expect(dirRecorder.unmountCount).toBe(1);
  });

  test("Web Component business-id attribute takes precedence over integrator-id and passes through adapters", () => {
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

      // Vue adapter prop pass-through
      const vueRecorder = createMockRootRecorder();
      const VueComponent = createVueSwapWidget(undefined, {
        createRootImpl: vueRecorder.createRootImpl,
      });
      expect(VueComponent.props).toContain("businessId");
      const vueHost = doc.createElement("div");
      const vueCtx = {
        $el: vueHost as unknown as HTMLElement,
        $props: { network: "mainnet" as const, businessId: "edel-internal" },
      };
      VueComponent.mounted.call(vueCtx);
      expect(vueRecorder.renders[0].props.businessId).toBe("edel-internal");
      VueComponent.beforeUnmount.call(vueCtx);
    } finally {
      (globalThis as Record<string, unknown>).customElements = prevCustomElements;
      (globalThis as Record<string, unknown>).HTMLElement = prevHTMLElement;
      (globalThis as Record<string, unknown>).document = prevDocument;
    }
  });
});
