# Edel SDKs Engineering Rules

This repository is the single source of truth for Edel client SDKs (`@edel-finance/sdk`, Python, Rust) and the embeddable Swap Widget (`@edel-finance/swap-widget`) powering `swaps.edel.finance`, `/embed`, and partner integrations.

## Single Source of Truth for Edel Swaps

- `@edel-finance/sdk` owns swap quote normalization, exact atom arithmetic, fee grouping (`summarizeSwapFees`, `formatTotalSwapFees`), spot ticker reads (`getSpotTickers`), and USD estimates (`extractSpotUsdPrices`, `estimateSwapUsdAmounts`).
- `@edel-finance/swap-widget` owns the swap UI used by `swaps.edel.finance`, `/embed`, and third-party dApps. Host applications MUST consume `@edel-finance/sdk` and `<EdelSwapWidget />` directly instead of forking custom swap forms, fee math, or quote hooks.
- Never leak internal multi-hop routing (`quote.route`, such as `A -> USDCx -> B`) anywhere in widget UI, quote details, or customer-facing screens. Multi-hop routing is a backend execution detail only.
- Never sum or mislabel swap fees across different currencies. `Edel RFQ fee` and `Integrator markup` MUST always use `feeAsset` (`resolveQuoteFeeAsset(quote)`), `Network fee` MUST use `networkFeeAsset || feeAsset`, and combined totals MUST go through `summarizeSwapFees` or `formatTotalSwapFees` so mixed-currency fees stay separate (for example `0.05 CC + 0.02 USDCx`).
- Never add frontend REST polling timers (`setInterval`, `setTimeout`, or `refetchInterval`) for live market or order data. Use REST only for one-shot bootstrap and explicit commands; stream live price and order transitions over WebSockets.

## Quality, Changesets, and Visual Proof

- Every PR MUST reference an existing GitHub issue (`Fixes #<number>`, `Closes #<number>`, `Resolves #<number>`, or `Refs #<number>`).
- Every new or modified line of logic MUST have unit tests, and bug fixes MUST include regression tests.
- Any PR modifying `@edel-finance/sdk` or `@edel-finance/swap-widget` MUST include a valid Changeset file in `.changeset/*.md`.
- Any PR modifying `ui/swap-widget` visuals, styles, or layout MUST include Before and After browser screenshots (desktop dark, desktop light, and mobile) verified visually before merge.
- Run local checks before pushing:
  - `pnpm lint`
  - `pnpm -r typecheck`
  - `pnpm --filter @edel-finance/sdk build && pnpm --filter @edel-finance/sdk test`
  - `pnpm --filter @edel-finance/swap-widget build && pnpm --filter @edel-finance/swap-widget test`
  - `pnpm --filter @edel-finance/swap-widget build-storybook`
  - `pnpm audit --audit-level=moderate` (when dependencies or lockfiles change)
- Never include double dashes in prose, AI tool attribution, or agent session URLs in code, comments, commits, or PR descriptions.
