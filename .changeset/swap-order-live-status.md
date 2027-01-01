---
"@edel-finance/sdk": patch
"@edel-finance/swap-widget": patch
---

Follow a swap over the WebSocket with the names of the contract: `subscribeSwapOrder` sends the swap id as `marketId` and reads `swapId` in each frame. Before, no status change of a swap reached the widget.
