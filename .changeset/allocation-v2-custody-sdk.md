---
"@edel-finance/sdk": minor
"@edel-finance/swap-widget": minor
---

Add CIP-0112 AllocationV2 custody capabilities: delegated Ed25519 local trading signing (`createDelegatedTradingSigner`, `signDelegatedTradingRequest`) with external withdrawal blocking, optional `settlementMode` (`"atomic_v2_dvp"` or `"transfer_instruction"`) and first-class `businessId` support across Swaps SDK and Swap Widget, isolated browser Web Worker DFNS key portability helper, and standalone offline `Allocation_Withdraw` recovery helper with zero Edel API dependency.
