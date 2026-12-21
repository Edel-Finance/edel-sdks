---
"@edel-finance/sdk": minor
"@edel-finance/swap-widget": minor
---

Add CIP-0112 AllocationV2 custody capabilities: delegated Ed25519 local trading signing (`createDelegatedTradingSigner`, `signDelegatedTradingRequest`) with external withdrawal blocking and automatic retry re-signing, optional `settlementMode` (`"allocation_v2_dvp"` or `"transfer_instruction_adapter"`) and first-class `businessId` support across Swaps SDK and Swap Widget, isolated browser Web Worker DFNS key portability helper with raw key material rejection, and standalone offline `Allocation_Withdraw` recovery helper with fail-closed prepared transaction verification and zero Edel API dependency.
