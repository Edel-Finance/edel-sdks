---
"@edel-finance/sdk": minor
"@edel-finance/swap-widget": minor
---

Fix swap fee currency attribution and upgrade `@edel-finance/sdk` and `@edel-finance/swap-widget` as the single source of truth for Edel Swaps:

- `@edel-finance/sdk`: normalize `feeBreakdown` with `feeAsset` symbol and decimals, add `summarizeSwapFees` and `formatTotalSwapFees` (exact BigInt atom summation per currency without ever adding mixed currencies), add `extractSpotUsdPrices` and `estimateSwapUsdAmounts` (with `quote.rate` cross-derivation fallback), and add `EdelClient.getSpotTickers(urlOverride?)` with `credentials: "omit"`.
- `@edel-finance/swap-widget`: render Edel RFQ fee and integrator markup in `feeAsset`, hide internal multi-hop routes, display `Total fees` and `Minimum received` summary rows, upgrade to the refined dark and light Alpine UI with top-bar slippage popover, conditional progress rail, USDCx-based USD estimates (`≈ $...`), standalone shell parity props (`spotPricesUrl`, `onOrderRecorded`, `onViewReceipt`, `onPairReversed`, `onSigningPrompt`, `onRequestConnect`, `connectWalletLabel`), and upgrade `@edel-finance/supanova-connect` to `^0.10.0`.
