# `@edel-finance/swap-widget`

Embeddable React Swap Widget and hosted iframe embed for **Edel Markets** (MainNet and TestNet), powered by `@edel-finance/sdk` in Edel Markets' dark and light design, RFQ slippage presets (`1.0%` / `2.0%` / `3.0%` + Custom), Supa Wallet (`@edel-finance/swap-widget/supa`), Loop Wallet (`@edel-finance/swap-widget/loop`), and live 5-step WebSocket settlement tracking.

## Install

```bash
pnpm add @edel-finance/swap-widget @edel-finance/sdk react react-dom
```

## React (with Supa Wallet and Loop Wallet)

```tsx
import { useMemo } from "react";
import { EdelSwapWidget } from "@edel-finance/swap-widget";
import { createLoopSdkWalletAdapter } from "@edel-finance/swap-widget/loop";
import { createSupaSdkWalletAdapter } from "@edel-finance/swap-widget/supa";

export function SwapPage() {
  const walletAdapters = useMemo(
    () => [
      createSupaSdkWalletAdapter({
        /* Supa SDK auth & Canton state */
      }),
      createLoopSdkWalletAdapter({ appName: "Your App", network: "mainnet" }),
    ],
    [],
  );

  return (
    <EdelSwapWidget
      network="mainnet"
      businessId="your-business-id"
      defaultFrom="CC"
      defaultTo="USDCx"
      defaultMaxSlippageBps={100}
      theme="dark"
      walletAdapters={walletAdapters}
      onSwapComplete={(order) => console.log("Settled:", order.swapId)}
    />
  );
}
```

## Non-React Frameworks: Hosted iframe Embed

For non-React applications (Vue, Svelte, Angular, Solid, or plain HTML), embed the hosted widget at `https://swaps.edel.finance/embed` so both Supa Wallet and Loop Wallet work out of the box:

```html
<iframe src="https://swaps.edel.finance/embed?network=mainnet&businessId=your-business-id&from=CC&to=USDCx&theme=dark" title="Edel Swap Widget"
  width="100%" height="560" allow="clipboard-write"
  style="border:0;border-radius:18px;overflow:hidden;max-width:440px;"></iframe>
```

Use `buildSwapWidgetUrl`, `buildSwapWidgetEmbedSnippet`, and `listenEdelSwapIframeEvents` for typed URL construction and `postMessage` lifecycle events:

```ts
import { buildSwapWidgetUrl, listenEdelSwapIframeEvents } from "@edel-finance/swap-widget";

const iframeUrl = buildSwapWidgetUrl({
  network: "mainnet",
  businessId: "your-business-id",
  defaultFrom: "CC",
  defaultTo: "USDCx",
  theme: "dark",
});

const unsubscribe = listenEdelSwapIframeEvents({
  onReady: () => console.log("Widget ready"),
  onResize: ({ height }) => console.log("Height:", height),
  onQuote: (quote) => console.log("Quote:", quote.quoteId),
  onSwapComplete: (order) => console.log("Settled:", order.swapId),
  onError: ({ message }) => console.error("Error:", message),
  onSlippageChange: ({ maxSlippageBps }) => console.log("Slippage:", maxSlippageBps),
});
```

## Shadow DOM Web Component (`<edel-swap-widget>`)

```ts
import { registerEdelSwapWidgetElement } from "@edel-finance/swap-widget";

registerEdelSwapWidgetElement();
```

```html
<edel-swap-widget
  network="mainnet"
  business-id="your-business-id"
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

## Design

The widget wears Edel Markets' design, the same as the swap page on swaps.edel.finance: one ground, the widget's box and its fields told apart by tone instead of outlines, rectangles with soft corners instead of pills (box 26px, fields 18px and 14px, keys 12px, tags 8px), ink for the chosen slippage and Edel's mint for the one action (`#8bfbd5` at night, `#3ae0b1` by day).

- `EDEL_MARKETS_THEMES` holds the colours for `dark` and `light`, `EDEL_MARKETS_SHAPE` the corners and `EDEL_MARKETS_FONT_STACK` the face. `ALPINE_FOREST_THEMES` is kept as a deprecated name for the same tokens.
- Every rule stays scoped to `.edel-sw-root` with `all: initial`, so the widget neither inherits nor leaks styles.
- The face is Alcyone. The hosted embed on swaps.edel.finance loads it; a React or web-component host that does not load Alcyone shows Arial or Helvetica instead.
- The box carries no shadow and no outline: on a host page it stands out by its tone (`#081a15` on `#020c0a` at night, `#f6f8f7` on white by day).

## Interactive Storybook

```bash
pnpm --filter @edel-finance/swap-widget storybook
pnpm --filter @edel-finance/swap-widget build-storybook
```
