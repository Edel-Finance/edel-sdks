# `@edel-finance/sdk`

Official TypeScript SDK for Edel Markets Spot, Perps, and Canton Swaps (RFQ) on MainNet and TestNet.

## Install

```bash
pnpm add @edel-finance/sdk
```

## Quickstart

```ts
import { EdelClient, resolveSwapSettlementPartyId } from "@edel-finance/sdk";

const client = new EdelClient({
  network: "mainnet",
  apiKey: process.env.EDEL_API_KEY,
});

// Markets
const markets = await client.getMarkets();

// Swaps (RFQ): never pass Edel's settlement party ID; the backend returns it on the order
const quote = await client.getSwapQuote({
  fromAsset: "CC",
  toAsset: "USDCx",
  fromAmount: "100",
});
const order = await client.createSwapOrder({
  quoteId: quote.quoteId,
  senderPartyId: "canton::your-wallet-party",
});
const settlementPartyId = order.settlementPartyId ?? resolveSwapSettlementPartyId(order);

// Partner Swaps settings: allowedOrigins defaults automatically to ["*"]
await client.updateOrganizationSwapsSettings("org_123", {
  integratorFeeBps: 25,
  beneficiaryPartyId: "canton::partner-treasury",
});
```

## Documentation

Full guides and API references: https://docs.edel.finance
