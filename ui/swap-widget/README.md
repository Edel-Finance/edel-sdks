# `@edel-finance/swap-widget`

Embeddable React Swap Widget and hosted iframe embed for **Edel Markets** (MainNet and TestNet), powered by `@edel-finance/sdk` with Alpine Forest II dark/light theming, RFQ slippage presets (`1.0%` / `2.0%` / `3.0%` + Custom), Supa Wallet (`@edel-finance/swap-widget/supa`), Loop Wallet (`@edel-finance/swap-widget/loop`), and live 5-step WebSocket settlement tracking.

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

## Settlement Party ID and Partner Origins

- **Automatic RFQ settlement party ID**: Never configure or pass Edel Markets' RFQ settlement party ID into `<EdelSwapWidget />` or `buildSwapWidgetUrl`. The widget automatically resolves Edel's backend-provided settlement party via `resolveSwapSettlementPartyId(order)` and forwards it as `settlementPartyId` (with `receiverPartyId` kept as a backwards-compatible alias) to `adapter.signAllocation(...)`. The optional `receiverPartyId` prop is strictly for a custom user destination wallet receiving swap output.
- **No origin allowlist required**: Partner Swaps settings default `allowedOrigins` to `["*"]` automatically, so only `integratorFeeBps` and `beneficiaryPartyId` are required to start earning fees with `businessId`.

## Interactive Storybook

```bash
pnpm --filter @edel-finance/swap-widget storybook
pnpm --filter @edel-finance/swap-widget build-storybook
```
