---
"@edel-finance/swap-widget": minor
---

Dress the widget in Edel Markets' design, the same as the swap page on swaps.edel.finance: Markets' colours for dark and light (ground `#020c0a` with the box in `#081a15` and fields in mint at 6% and 11% with the focus; by day a white ground, the box in `#f6f8f7` and fields in ink at 4.5% and 8.5%), no outlines, Markets' corners (box 26px, fields 18px and 14px, keys 12px, tags 8px, the action 16px), the chosen slippage in ink, the one action in mint (`#8bfbd5` dark, `#3ae0b1` light) and Alcyone throughout. Adds `EDEL_MARKETS_THEMES`, `EDEL_MARKETS_SHAPE`, `EDEL_MARKETS_FONT_STACK` and the `EdelMarketsThemeTokens` type; `ALPINE_FOREST_THEMES` stays exported as a deprecated name for the same tokens. Behaviour and CSS isolation under `.edel-sw-root` are unchanged.
