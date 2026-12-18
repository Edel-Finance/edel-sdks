# @edel-finance/swap-widget

## 0.2.0

### Minor Changes

- 68f87b3: Add exact Canton holdings and transfer preparation to the SDK. Offer a reusable remote CIP-0103 wallet adapter and a mainnet Cove preset through the widget's cip0103 entry point. Keep wallet approvals, verified history signatures and order recovery tied to the selected party.
- 68f87b3: Fix swap fee currency attribution and upgrade `@edel-finance/sdk` and `@edel-finance/swap-widget` as the single source of truth for Edel Swaps:
  - `@edel-finance/sdk`: normalize `feeBreakdown` with `feeAsset` symbol and decimals, add `summarizeSwapFees` and `formatTotalSwapFees` (exact BigInt atom summation per currency without ever adding mixed currencies), add `extractSpotUsdPrices` and `estimateSwapUsdAmounts` (with `quote.rate` cross-derivation fallback), and add `EdelClient.getSpotTickers(urlOverride?)` with `credentials: "omit"`.
  - `@edel-finance/swap-widget`: render Edel RFQ fee and integrator markup in `feeAsset`, hide internal multi-hop routes, display `Total fees` and `Minimum received` summary rows, upgrade to the refined dark and light Alpine UI with top-bar slippage popover, conditional progress rail, USDCx-based USD estimates (`≈ $...`), standalone shell parity props (`spotPricesUrl`, `onOrderRecorded`, `onViewReceipt`, `onPairReversed`, `onSigningPrompt`, `onRequestConnect`, `connectWalletLabel`), and upgrade `@edel-finance/supanova-connect` to `^0.10.0`.
- 68f87b3: Share quote validation, allocation checks and recovery decisions in the TypeScript SDK. Add a guided widget experience with inline quote details, USDCx estimates, verified wallet resume, separate review and signing, live order tracking, mobile sheets and optional settlement audio. Existing widget layouts remain available.

### Patch Changes

- cceb538: Add Changesets configuration, PR changeset check, and automated release workflow for npm packages.
- Updated dependencies [cceb538]
- Updated dependencies [68f87b3]
- Updated dependencies [68f87b3]
- Updated dependencies [68f87b3]
- Updated dependencies [724e97a]
  - @edel-finance/sdk@0.2.0
