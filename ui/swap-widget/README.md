# `@edel-finance/swap-widget`

Embeddable React Swap Widget and hosted iframe embed for **Edel Markets** (MainNet and TestNet), powered by `@edel-finance/sdk` with Alpine Forest II dark/light theming, RFQ slippage presets (`1.0%` / `2.0%` / `3.0%` + Custom), Supa Wallet (`@edel-finance/swap-widget/supa`), Loop Wallet (`@edel-finance/swap-widget/loop`), and live 5-step WebSocket settlement tracking.

## Install

```bash
pnpm add @edel-finance/swap-widget @edel-finance/sdk react react-dom
```

## Guided swap experience

The hosted swap page and `/embed` use the guided layout. Set `experience="guided"` to use the same form, review, signing and settlement screens in React or through `mountEdelSwapWidget`. Existing direct consumers keep the classic layout by default.

```tsx
import { EdelSwapWidget } from "@edel-finance/swap-widget";

<EdelSwapWidget
  experience="guided"
  network="mainnet"
  businessId="your-business-id"
  theme="dark"
  onOrderRecorded={(order) => saveToHistory(order)}
  onSwapComplete={(order) => refreshBalances(order)}
  onViewReceipt={(id) => navigateToReceipt(id)}
/>;
```

- Use a container up to 480px wide. The default backdrop protects contrast on transparent hosts. Set `frameless` when the surrounding page supplies the matching surface. The widget uses Alcyone if the host loads it and falls back to system fonts.
- The SDK loads spot tickers once and subscribes to live prices. For deployments requiring a same-origin proxy, pass a fixed `spotPricesUrl` such as `/api/spot-prices/mainnet`. Forward that route to the matching network's public `/v2/spot/tickers` without credentials. An expired RFQ requires a fresh quote before review.
- The built-in wallet picker silently verifies the last tab session when the adapter supports `restoreSession`. For a shared navigation bar, use `useSwapWallet` and `SwapWalletSheet`, then pass `walletAdapter`, `connectedPartyId`, and `onRequestConnect` together. Key the wallet owner by network. Import the optional Loop SDK adapter from the Loop subpath for Loop session restore. The Edel Test Wallet adapter is for testnet only.
- Persist `onOrderRecorded` updates by order ID. Pass a previously submitted `initialOrder` to resume tracking. After an uncertain signature or submit response the widget checks the original order and never sends a second transfer automatically. Only a newly observed settlement fires the completion callback and chime.
- Pass `active={false}` while the widget is hidden. Order tracking stays live. Sounds are enabled by default. Use `sounds={false}` to disable playback, or share a `useSwapSounds(active)` controller with the host. The four audio files ship with the package. For Vite development, exclude the widget from dependency prebundling so asset URLs resolve from the package.

## Cove and remote CIP-0103 wallets

Import the optional adapter from `@edel-finance/swap-widget/cip0103`. Add Cove only on mainnet and keep the adapter stable across renders. In a React component with a network prop, the following example adds Cove to the guided picker alongside the built-in wallets.

```tsx
import { useMemo } from "react";
import { EdelSwapWidget } from "@edel-finance/swap-widget";
import { createCoveWalletAdapter } from "@edel-finance/swap-widget/cip0103";

function Swap({ network }: { network: "mainnet" | "testnet" }) {
  const wallets = useMemo(
    () => (network === "mainnet" ? [createCoveWalletAdapter({ network })] : []),
    [network],
  );
  return (
    <EdelSwapWidget key={network} network={network} experience="guided" walletAdapters={wallets} />
  );
}
```

For a different remote wallet, pass a trusted name, HTTPS icon, RPC URL, exact popup origin, Canton network ID and instrument list to `createCip0103WalletAdapter`. Each instrument pairs a display symbol with its on-ledger admin and ID and an HTTPS token registry base URL. Never take these settings from a query string. Use distinct `storageScope` values for separate embeds. If managing sessions yourself, call `dispose` on unmount to release the event stream and `disconnect` to revoke the connection.

[Qasara's remote API](https://qasara.ai/cove/docs#dapp) uses a popup, a per-site token and server-sent events. The adapter checks the source window and exact origin and scopes the session to a tab, provider, network and integration. No Cove API key is required. The host must allow popups and permit HTTPS connections to `walletapi.cove.qasara.ai`, `api.utilities.digitalasset.com` and `scan.sv-1.global.canton.network.sync.global`. The icon is served by `cove.qasara.ai`.

The provider must support party-scoped ledger end and active contract reads with CIP-0056 Holding views, message signatures and remote transaction approvals. The widget requests a separate approval for missing incoming transfer permissions. A transfer uses fresh unlocked holdings and the order's validated escrow, amount, memo and deadline. Only an executed event with a matching command ID and update ID confirms funding. On an unknown outcome, check the original order before taking any further action.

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

## Interactive Storybook

```bash
pnpm --filter @edel-finance/swap-widget storybook
pnpm --filter @edel-finance/swap-widget build-storybook
```
