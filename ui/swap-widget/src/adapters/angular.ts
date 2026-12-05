import type { SwapOrder, SwapQuote } from "@edel-finance/sdk";
import {
  EDEL_SWAP_WIDGET_EVENTS,
  EDEL_SWAP_WIDGET_TAG,
  type EdelSwapWidgetErrorDetail,
  type EdelSwapWidgetSlippageDetail,
  type MountEdelSwapWidgetOptions,
  type MountedEdelSwapWidget,
  mountEdelSwapWidget,
  registerEdelSwapWidgetElement,
} from "../embed.js";
import type { EdelSwapWidgetProps } from "../widget.js";

export interface EdelSwapWidgetAngularEventHandlers {
  onQuote?: (quote: SwapQuote) => void;
  onComplete?: (order: SwapOrder) => void;
  onError?: (detail: EdelSwapWidgetErrorDetail) => void;
  onSlippageChange?: (detail: EdelSwapWidgetSlippageDetail) => void;
}

/**
 * Typed controller for Angular >= 17 components (compatible with `AfterViewInit`,
 * `OnChanges`, `OnDestroy`, or signal-based `viewChild` + `effect()`).
 * Zero runtime dependency on `@angular/core`.
 */
export class EdelSwapWidgetAngularController {
  private mounted: MountedEdelSwapWidget | null = null;
  private readonly defaultOptions: MountEdelSwapWidgetOptions;

  constructor(options: MountEdelSwapWidgetOptions = {}) {
    this.defaultOptions = options;
  }

  get isMounted(): boolean {
    return this.mounted !== null;
  }

  attach(
    nativeElement: HTMLElement,
    props: EdelSwapWidgetProps = {},
    options: MountEdelSwapWidgetOptions = {},
  ): void {
    if (this.mounted) {
      this.mounted.update(props);
      return;
    }
    this.mounted = mountEdelSwapWidget(nativeElement, props, {
      shadowDom: true,
      dispatchEvents: true,
      ...this.defaultOptions,
      ...options,
    });
  }

  update(nextProps: Partial<EdelSwapWidgetProps>): void {
    this.mounted?.update(nextProps);
  }

  getProps(): EdelSwapWidgetProps | null {
    return this.mounted ? this.mounted.getProps() : null;
  }

  destroy(): void {
    this.mounted?.unmount();
    this.mounted = null;
  }
}

/**
 * Binds strongly-typed CustomEvent listeners (`edel-swap-quote`, `edel-swap-complete`,
 * `edel-swap-error`, `edel-swap-slippage-change`) on an `<edel-swap-widget>` element
 * and returns a single unsubscribe callback for `ngOnDestroy` / `DestroyRef.onDestroy`.
 */
export function bindEdelSwapWidgetEvents(
  element: EventTarget,
  handlers: EdelSwapWidgetAngularEventHandlers,
): () => void {
  const cleanups: Array<() => void> = [];

  if (handlers.onQuote) {
    const onQuote = handlers.onQuote;
    const listener: EventListener = (event) => {
      onQuote((event as CustomEvent<SwapQuote>).detail);
    };
    element.addEventListener(EDEL_SWAP_WIDGET_EVENTS.quote, listener);
    cleanups.push(() => element.removeEventListener(EDEL_SWAP_WIDGET_EVENTS.quote, listener));
  }

  if (handlers.onComplete) {
    const onComplete = handlers.onComplete;
    const listener: EventListener = (event) => {
      onComplete((event as CustomEvent<SwapOrder>).detail);
    };
    element.addEventListener(EDEL_SWAP_WIDGET_EVENTS.complete, listener);
    cleanups.push(() => element.removeEventListener(EDEL_SWAP_WIDGET_EVENTS.complete, listener));
  }

  if (handlers.onError) {
    const onError = handlers.onError;
    const listener: EventListener = (event) => {
      onError((event as CustomEvent<EdelSwapWidgetErrorDetail>).detail);
    };
    element.addEventListener(EDEL_SWAP_WIDGET_EVENTS.error, listener);
    cleanups.push(() => element.removeEventListener(EDEL_SWAP_WIDGET_EVENTS.error, listener));
  }

  if (handlers.onSlippageChange) {
    const onSlippageChange = handlers.onSlippageChange;
    const listener: EventListener = (event) => {
      onSlippageChange((event as CustomEvent<EdelSwapWidgetSlippageDetail>).detail);
    };
    element.addEventListener(EDEL_SWAP_WIDGET_EVENTS.slippageChange, listener);
    cleanups.push(() =>
      element.removeEventListener(EDEL_SWAP_WIDGET_EVENTS.slippageChange, listener),
    );
  }

  return () => {
    for (const cleanup of cleanups) {
      cleanup();
    }
  };
}

export type { EdelSwapWidgetProps } from "../widget.js";
export {
  EDEL_SWAP_WIDGET_EVENTS,
  EDEL_SWAP_WIDGET_TAG,
  type EdelSwapWidgetErrorDetail,
  type EdelSwapWidgetSlippageDetail,
  type MountEdelSwapWidgetOptions,
  type MountedEdelSwapWidget,
  mountEdelSwapWidget,
  registerEdelSwapWidgetElement,
};
