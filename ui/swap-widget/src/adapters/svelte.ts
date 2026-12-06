import {
  type MountEdelSwapWidgetOptions,
  type MountedEdelSwapWidget,
  mountEdelSwapWidget,
} from "../embed.js";
import type { EdelSwapWidgetProps } from "../widget.js";

export interface SvelteActionReturn<TParams> {
  update?: (params: TParams) => void;
  destroy?: () => void;
}

export type SvelteSwapWidgetAction = (
  node: HTMLElement,
  props?: EdelSwapWidgetProps,
) => SvelteActionReturn<EdelSwapWidgetProps>;

/**
 * Factory for a typed Svelte action (`use:edelSwapWidget={props}`) with custom mount options.
 * Zero runtime dependency on `svelte`.
 */
export function createSvelteSwapWidgetAction(
  mountOptions: MountEdelSwapWidgetOptions = {},
): SvelteSwapWidgetAction {
  return function edelSwapWidgetAction(
    node: HTMLElement,
    props: EdelSwapWidgetProps = {},
  ): SvelteActionReturn<EdelSwapWidgetProps> {
    const mounted: MountedEdelSwapWidget = mountEdelSwapWidget(node, props, {
      shadowDom: true,
      ...mountOptions,
    });

    return {
      update(nextProps: EdelSwapWidgetProps) {
        mounted.update(nextProps);
      },
      destroy() {
        mounted.unmount();
      },
    };
  };
}

/**
 * Svelte >= 5 action for mounting the Edel Swap Widget inside a Shadow DOM host.
 *
 * Usage:
 * `<div use:edelSwapWidget={{ network: "mainnet", theme: "dark", businessId: "edel-internal" }}></div>`
 */
export const edelSwapWidget: SvelteSwapWidgetAction = createSvelteSwapWidgetAction();

/**
 * Svelte 5 `$effect`-friendly mount helper. Returns a cleanup callback directly
 * compatible with `$effect(() => mountSvelteSwapWidget(containerEl, props))`.
 */
export function mountSvelteSwapWidget(
  node: HTMLElement | null | undefined,
  props: EdelSwapWidgetProps = {},
  mountOptions: MountEdelSwapWidgetOptions = {},
): () => void {
  if (!node) {
    return () => {};
  }
  const mounted = mountEdelSwapWidget(node, props, {
    shadowDom: true,
    ...mountOptions,
  });
  return () => {
    mounted.unmount();
  };
}

export {
  type MountEdelSwapWidgetOptions,
  type MountedEdelSwapWidget,
  mountEdelSwapWidget,
  registerEdelSwapWidgetElement,
} from "../embed.js";
export type { EdelSwapWidgetProps } from "../widget.js";
