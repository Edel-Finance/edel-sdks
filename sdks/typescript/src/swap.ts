/**
 * Typed Swap RFQ models shared by @edel-finance/sdk and @edel-finance/swap-widget.
 */

export type SwapOrderStatus =
  | "quoted"
  | "awaiting_lock"
  | "locked"
  | "filled"
  | "settled"
  | "expired"
  | "failed"
  | "refunded";

export interface SwapAsset {
  symbol: string;
  name: string;
  decimals: number;
  chain: string;
  iconUrl?: string;
}

export interface SwapPair {
  pairId: string;
  fromAsset: SwapAsset;
  toAsset: SwapAsset;
  minFromAmount: string;
  maxFromAmount: string;
  active: boolean;
}

export interface SwapQuoteRequest {
  fromAsset: string;
  toAsset: string;
  fromAmount: string;
  slippageBps?: number;
  integratorId?: string;
  integratorFeeBps?: number;
  recipientAddress?: string;
}

export interface SwapFeeBreakdown {
  edelRfqFeeAmount: string;
  edelRfqFeeBps: number;
  networkFeeAmount: string;
  networkFeeAsset: string;
  integratorFeeAmount: string;
  integratorFeeBps: number;
  totalFeeUsd?: string;
}

export interface SwapQuote {
  quoteId: string;
  fromAsset: string;
  toAsset: string;
  fromAmount: string;
  toAmount: string;
  rate: string;
  minReceived: string;
  priceImpactBps: number;
  fees: SwapFeeBreakdown;
  expiresAtEpochMs: number;
  ttlSeconds: number;
}

export interface CreateSwapOrderRequest {
  quoteId: string;
  recipientAddress: string;
  refundAddress?: string;
  integratorId?: string;
  clientOrderId?: string;
}

export interface SwapOrder {
  orderId: string;
  quoteId: string;
  status: SwapOrderStatus;
  fromAsset: string;
  toAsset: string;
  fromAmount: string;
  toAmount: string;
  minReceived: string;
  depositAddress?: string;
  txHash?: string;
  settlementTxHash?: string;
  fees: SwapFeeBreakdown;
  createdAtEpochMs: number;
  updatedAtEpochMs: number;
  expiresAtEpochMs: number;
}

export interface SwapOrderStatusEvent {
  orderId: string;
  status: SwapOrderStatus;
  txHash?: string;
  settlementTxHash?: string;
  updatedAtEpochMs: number;
}
