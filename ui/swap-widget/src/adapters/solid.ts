import type { EdelNetwork } from "@edel-finance/sdk";
import {
  type EdelSwapWidgetEventMap,
  type MountEdelSwapWidgetOptions,
  type MountedEdelSwapWidget,
  mountEdelSwapWidget,
} from "../embed.js";
import type { SwapWidgetTheme } from "../theme.js";
import type { EdelSwapWidgetProps } from "../widget.js";

export interface SolidSwapWidgetHandle {
  /** Pass directly to Solid's `ref={widget.ref}` attribute. */
  ref(el: HTMLElement): void;
  /** Push reactive prop updates from `createEffect(() => widget.update(props))`. */
  update(nextProps: Partial<EdelSwapWidgetProps>): void;
  /** Unmount the widget inside `onCleanup(() => widget.cleanup())`. */
  cleanup(): void;
  /** Access the underlying mounted widget instance, if attached. */
  getInstance(): MountedEdelSwapWidget | null;
}

/**
 * Creates a typed SolidJS widget handle backed by `mountEdelSwapWidget` with Shadow DOM
 * CSS isolation and zero runtime dependency on `solid-js`.
 */
export function createSolidSwapWidget(
  initialProps: EdelSwapWidgetProps = {},
  mountOptions: MountEdelSwapWidgetOptions = {},
): SolidSwapWidgetHandle {
  let instance: MountedEdelSwapWidget | null = null;
  let pendingProps: EdelSwapWidgetProps = { ...initialProps };

  return {
    ref(el: HTMLElement) {
      if (instance) {
        instance.unmount();
      }
      instance = mountEdelSwapWidget(el, pendingProps, {
        shadowDom: true,
        ...mountOptions,
      });
    },
    update(nextProps: Partial<EdelSwapWidgetProps>) {
      pendingProps = { ...pendingProps, ...nextProps };
      instance?.update(nextProps);
    },
    cleanup() {
      instance?.unmount();
      instance = null;
    },
    getInstance() {
      return instance;
    },
  };
}

/**
 * SolidJS `use:edelSwapWidget={props}` directive backed by `mountEdelSwapWidget`.
 */
export function edelSwapWidget(
  el: HTMLElement,
  accessor: () => EdelSwapWidgetProps,
  mountOptions: MountEdelSwapWidgetOptions = {},
): MountedEdelSwapWidget {
  return mountEdelSwapWidget(el, accessor(), {
    shadowDom: true,
    ...mountOptions,
  });
}

export interface EdelSwapWidgetSolidIntrinsicAttributes {
  network?: EdelNetwork;
  theme?: SwapWidgetTheme;
  "business-id"?: string;
  "integrator-id"?: string;
  "partner-id"?: string;
  from?: string;
  to?: string;
  "max-slippage-bps"?: number | string;
  "integrator-fee-bps"?: number | string;
  "recipient-address"?: string;
  "receiver-party-id"?: string;
  "cta-label"?: string;
  "on:edel-swap-quote"?: (event: EdelSwapWidgetEventMap["edel-swap-quote"]) => void;
  "on:edel-swap-complete"?: (event: EdelSwapWidgetEventMap["edel-swap-complete"]) => void;
  "on:edel-swap-error"?: (event: EdelSwapWidgetEventMap["edel-swap-error"]) => void;
  "on:edel-swap-slippage-change"?: (
    event: EdelSwapWidgetEventMap["edel-swap-slippage-change"],
  ) => void;
}

export interface SolidSwapWidgetJSXIntrinsicElements {
  "edel-swap-widget": EdelSwapWidgetSolidIntrinsicAttributes;
}

export interface SolidSwapWidgetDirectives {
  edelSwapWidget: EdelSwapWidgetProps;
}

declare global {
  namespace JSX {
    interface IntrinsicElements {
      "edel-swap-widget": EdelSwapWidgetSolidIntrinsicAttributes;
    }
    interface Directives {
      edelSwapWidget: EdelSwapWidgetProps;
    }
  }
}

export {
  EDEL_SWAP_WIDGET_EVENTS,
  EDEL_SWAP_WIDGET_TAG,
  type MountEdelSwapWidgetOptions,
  type MountedEdelSwapWidget,
  mountEdelSwapWidget,
  registerEdelSwapWidgetElement,
} from "../embed.js";
export type { EdelSwapWidgetProps } from "../widget.js";
