import type { SwapOrder, SwapQuote } from "@edel-finance/sdk";
import {
  type MountEdelSwapWidgetOptions,
  type MountedEdelSwapWidget,
  mountEdelSwapWidget,
} from "../embed.js";
import type { EdelSwapWidgetProps } from "../widget.js";

export type EdelSwapWidgetVueProps = EdelSwapWidgetProps;

export interface EdelSwapWidgetVueEmits {
  quote: [quote: SwapQuote];
  swapComplete: [order: SwapOrder];
  orderSubmitted: [order: SwapOrder];
  error: [error: Error];
  slippageChange: [maxSlippageBps: number];
}

export type VueRenderFactory = (
  type: string,
  props?: Record<string, unknown> | null,
  children?: unknown,
) => unknown;

export interface VueWidgetInstanceContext {
  $el?: HTMLElement | null;
  $props?: Partial<EdelSwapWidgetProps>;
  $emit?: (event: string, ...args: unknown[]) => void;
  _edelWidget?: MountedEdelSwapWidget | null;
}

export interface VueSwapWidgetComponentDefinition {
  name: string;
  props: readonly (keyof EdelSwapWidgetProps)[];
  emits: readonly (keyof EdelSwapWidgetVueEmits)[];
  mounted(this: VueWidgetInstanceContext): void;
  updated(this: VueWidgetInstanceContext): void;
  beforeUnmount(this: VueWidgetInstanceContext): void;
  render?: () => unknown;
  template?: string;
}

const VUE_PROP_NAMES: readonly (keyof EdelSwapWidgetProps)[] = [
  "businessId",
  "integratorId",
  "partnerId",
  "theme",
  "network",
  "defaultFrom",
  "defaultTo",
  "defaultFromAsset",
  "defaultToAsset",
  "defaultMaxSlippageBps",
  "recipientAddress",
  "receiverPartyId",
  "integratorFeeBps",
  "ctaLabel",
  "client",
  "initialQuote",
  "initialOrder",
  "onQuote",
  "onSlippageChange",
  "onSwapComplete",
  "onOrderSubmitted",
  "onError",
  "style",
];

const VUE_EMIT_NAMES: readonly (keyof EdelSwapWidgetVueEmits)[] = [
  "quote",
  "swapComplete",
  "orderSubmitted",
  "error",
  "slippageChange",
];

function buildVueWidgetProps(ctx: VueWidgetInstanceContext): EdelSwapWidgetProps {
  const raw = ctx.$props ?? {};
  const emit = ctx.$emit;
  return {
    ...raw,
    onQuote: (quote) => {
      raw.onQuote?.(quote);
      emit?.("quote", quote);
    },
    onSwapComplete: (order) => {
      raw.onSwapComplete?.(order);
      emit?.("swapComplete", order);
    },
    onOrderSubmitted: (order) => {
      raw.onOrderSubmitted?.(order);
      emit?.("orderSubmitted", order);
    },
    onError: (error) => {
      raw.onError?.(error);
      emit?.("error", error);
    },
    onSlippageChange: (maxSlippageBps) => {
      raw.onSlippageChange?.(maxSlippageBps);
      emit?.("slippageChange", maxSlippageBps);
    },
  };
}

/**
 * Creates a typed Vue >= 3 component backed by `mountEdelSwapWidget` with Shadow DOM
 * CSS isolation and zero runtime dependency on `vue`.
 *
 * Pass Vue's `h` render helper for runtime-only builds (Vite default):
 * `const SwapWidget = createVueSwapWidget(h);`
 */
export function createVueSwapWidget(
  h?: VueRenderFactory,
  mountOptions: MountEdelSwapWidgetOptions = {},
): VueSwapWidgetComponentDefinition {
  const component: VueSwapWidgetComponentDefinition = {
    name: "EdelSwapWidget",
    props: VUE_PROP_NAMES,
    emits: VUE_EMIT_NAMES,
    mounted(this: VueWidgetInstanceContext) {
      if (!this.$el) return;
      this._edelWidget = mountEdelSwapWidget(this.$el, buildVueWidgetProps(this), {
        shadowDom: true,
        ...mountOptions,
      });
    },
    updated(this: VueWidgetInstanceContext) {
      this._edelWidget?.update(buildVueWidgetProps(this));
    },
    beforeUnmount(this: VueWidgetInstanceContext) {
      this._edelWidget?.unmount();
      this._edelWidget = null;
    },
  };

  if (h) {
    component.render = () => h("div", { class: "edel-swap-widget-vue-host" });
  } else {
    component.template = '<div class="edel-swap-widget-vue-host"></div>';
  }

  return component;
}

/**
 * Ready-to-register Vue >= 3 component definition.
 * For runtime-only Vite builds (without the Vue template compiler), prefer
 * `createVueSwapWidget(h)` or the `vEdelSwapWidget` directive.
 */
export const EdelSwapWidgetVue: VueSwapWidgetComponentDefinition = createVueSwapWidget();

export interface VueDirectiveBinding<T> {
  value?: T;
}

export interface VueSwapWidgetDirective {
  mounted(el: HTMLElement, binding: VueDirectiveBinding<EdelSwapWidgetProps>): void;
  updated(el: HTMLElement, binding: VueDirectiveBinding<EdelSwapWidgetProps>): void;
  unmounted(el: HTMLElement): void;
}

/**
 * Creates a Vue >= 3 custom directive (`v-edel-swap-widget="props"`) that works in
 * both runtime-only and full Vue builds with zero dependency on `vue`.
 */
export function createVueSwapWidgetDirective(
  mountOptions: MountEdelSwapWidgetOptions = {},
): VueSwapWidgetDirective {
  const instances = new WeakMap<HTMLElement, MountedEdelSwapWidget>();
  return {
    mounted(el, binding) {
      const mounted = mountEdelSwapWidget(el, binding.value ?? {}, {
        shadowDom: true,
        ...mountOptions,
      });
      instances.set(el, mounted);
    },
    updated(el, binding) {
      instances.get(el)?.update(binding.value ?? {});
    },
    unmounted(el) {
      instances.get(el)?.unmount();
      instances.delete(el);
    },
  };
}

export const vEdelSwapWidget: VueSwapWidgetDirective = createVueSwapWidgetDirective();

export {
  type MountEdelSwapWidgetOptions,
  type MountedEdelSwapWidget,
  mountEdelSwapWidget,
  registerEdelSwapWidgetElement,
} from "../embed.js";
export type { EdelSwapWidgetProps } from "../widget.js";
