# `@edel-finance/swap-widget`

Embeddable Swap Widget for **Edel Markets** (MainNet and TestNet), powered by `@edel-finance/sdk` with Alpine Forest II dark/light theming, Shadow DOM CSS isolation, RFQ slippage presets (`1.0%` / `2.0%` / `3.0%` + Custom), and live 5-step WebSocket settlement tracking.

## Install

```bash
pnpm add @edel-finance/swap-widget @edel-finance/sdk react react-dom
```

All framework subpath adapters (`vue`, `svelte`, `angular`, `solid`) have **zero runtime dependency** on the target framework and isolate styles inside an open Shadow DOM root.

## React

```tsx
import { EdelSwapWidget } from "@edel-finance/swap-widget";

export function SwapPage() {
  return (
    <EdelSwapWidget
      network="mainnet"
      integratorId="your-integrator-id"
      defaultFrom="CC"
      defaultTo="USDCx"
      defaultMaxSlippageBps={100}
      theme="dark"
      onSwapComplete={(order) => console.log("Settled:", order.swapId)}
    />
  );
}
```

## Vue >= 3

```vue
<script setup lang="ts">
import { h } from "vue";
import { createVueSwapWidget } from "@edel-finance/swap-widget/vue";

const EdelSwapWidget = createVueSwapWidget(h);
</script>

<template>
  <EdelSwapWidget
    network="mainnet"
    integrator-id="your-integrator-id"
    default-from="CC"
    default-to="USDCx"
    theme="dark"
    @swap-complete="(order) => console.log('Settled:', order.swapId)"
  />
</template>
```

Or use the zero-boilerplate directive `vEdelSwapWidget`:

```vue
<div v-edel-swap-widget="{ network: 'mainnet', theme: 'dark', integratorId: 'loop' }" />
```

## Svelte >= 5

```svelte
<script lang="ts">
  import { edelSwapWidget } from "@edel-finance/swap-widget/svelte";

  let theme = $state<"dark" | "light">("dark");
</script>

<div
  use:edelSwapWidget={{
    network: "mainnet",
    integratorId: "your-integrator-id",
    defaultFrom: "CC",
    defaultTo: "USDCx",
    theme,
  }}
></div>
```

For Svelte 5 `$effect` rune mounting, use `mountSvelteSwapWidget(containerEl, props)`.

## Angular >= 17

```ts
import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild } from "@angular/core";
import { EdelSwapWidgetAngularController } from "@edel-finance/swap-widget/angular";

@Component({
  selector: "app-edel-swap",
  standalone: true,
  template: `<div #swapHost></div>`,
})
export class EdelSwapComponent implements AfterViewInit, OnDestroy {
  @ViewChild("swapHost", { static: true }) swapHost!: ElementRef<HTMLElement>;
  private readonly controller = new EdelSwapWidgetAngularController();

  ngAfterViewInit(): void {
    this.controller.attach(this.swapHost.nativeElement, {
      network: "mainnet",
      integratorId: "your-integrator-id",
      defaultFrom: "CC",
      defaultTo: "USDCx",
      theme: "dark",
    });
  }

  ngOnDestroy(): void {
    this.controller.destroy();
  }
}
```

For Angular `CUSTOM_ELEMENTS_SCHEMA` templates with `<edel-swap-widget>`, call `registerEdelSwapWidgetElement()` and bind typed listeners with `bindEdelSwapWidgetEvents(element, handlers)`.

## SolidJS

```tsx
import { onCleanup } from "solid-js";
import { createSolidSwapWidget } from "@edel-finance/swap-widget/solid";

export function SwapPanel() {
  const widget = createSolidSwapWidget({
    network: "mainnet",
    integratorId: "your-integrator-id",
    defaultFrom: "CC",
    defaultTo: "USDCx",
    theme: "dark",
  });

  onCleanup(() => widget.cleanup());
  return <div ref={widget.ref} />;
}
```

## Shadow DOM Web Component (`<edel-swap-widget>`)

```ts
import { registerEdelSwapWidgetElement } from "@edel-finance/swap-widget";

registerEdelSwapWidgetElement();
```

```html
<edel-swap-widget
  network="mainnet"
  integrator-id="your-integrator-id"
  from="CC"
  to="USDCx"
  max-slippage-bps="100"
  theme="dark"
></edel-swap-widget>
```

Dispatched bubbling, composed `CustomEvent`s:

- `edel-swap-quote`: `SwapQuote`
- `edel-swap-complete`: `SwapOrder`
- `edel-swap-error`: `{ message: string; error: Error }`
- `edel-swap-slippage-change`: `{ maxSlippageBps: number }`

## 3-Line Standalone iframe Embed

```html
<iframe src="https://app.edel.finance/embed/swap?network=mainnet&from=CC&to=USDCx&theme=dark" title="Edel Swap Widget"
  width="100%" height="560" allow="clipboard-write"
  style="border:0;border-radius:18px;overflow:hidden;max-width:440px;"></iframe>
```

## Interactive Storybook

```bash
pnpm --filter @edel-finance/swap-widget storybook
pnpm --filter @edel-finance/swap-widget build-storybook
```
