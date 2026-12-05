/**
 * Typed Swap RFQ models shared by @edel-finance/sdk and @edel-finance/swap-widget.
 */

export const DEFAULT_MAX_SLIPPAGE_BPS = 100;
export const MIN_SLIPPAGE_BPS = 1;
export const MAX_SLIPPAGE_BPS = 5_000;
export const DEFAULT_QUOTE_TTL_SECONDS = 20;

export function validateMaxSlippageBps(bps?: number): number {
  const effective = bps === undefined ? DEFAULT_MAX_SLIPPAGE_BPS : bps;
  if (
    !Number.isInteger(effective) ||
    effective < MIN_SLIPPAGE_BPS ||
    effective > MAX_SLIPPAGE_BPS
  ) {
    throw new RangeError(
      `maxSlippageBps must be an integer between ${MIN_SLIPPAGE_BPS} and ${MAX_SLIPPAGE_BPS} (got ${String(effective)})`,
    );
  }
  return effective;
}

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
  /** Maximum allowed slippage in basis points (1..5000). Defaults to 100 (1.0%). */
  maxSlippageBps?: number;
  /** Deprecated alias for maxSlippageBps. */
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
  /** Minimum output amount in base atomic units enforced on-chain / at fill time. */
  minAmountOutAtoms?: string;
  /** Applied maximum slippage tolerance in basis points (default 100 = 1.0%). */
  maxSlippageBps?: number;
  priceImpactBps: number;
  /** Estimated end-to-end settlement duration in seconds. */
  estimatedSeconds?: number;
  fees: SwapFeeBreakdown;
  expiresAtEpochMs: number;
  /** Quote validity window in seconds (default 20s). */
  ttlSeconds: number;
}

export interface CreateSwapOrderRequest {
  quoteId: string;
  recipientAddress: string;
  refundAddress?: string;
  /** Maximum allowed slippage in basis points (1..5000). Defaults to 100 (1.0%). */
  maxSlippageBps?: number;
  integratorId?: string;
  clientOrderId?: string;
}

export interface SubmitSwapOrderRequest {
  signedPayload?: string;
  txHash?: string;
  senderAddress?: string;
  metadata?: Record<string, unknown>;
}

export interface SwapOrder {
  orderId: string;
  /** Canonical swap identifier returned by /v2/swaps/orders. */
  swapId?: string;
  quoteId: string;
  status: SwapOrderStatus;
  fromAsset: string;
  toAsset: string;
  fromAmount: string;
  toAmount: string;
  minReceived: string;
  minAmountOutAtoms?: string;
  maxSlippageBps?: number;
  priceImpactBps?: number;
  estimatedSeconds?: number;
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

export interface SwapEarningsQuery {
  integratorId?: string;
  fromEpochMs?: number;
  toEpochMs?: number;
  asset?: string;
}

export interface SwapEarningsAssetEntry {
  asset: string;
  earnedAtoms: string;
  settledAtoms?: string;
  pendingAtoms?: string;
}

export interface SwapEarningsResponse {
  integratorId?: string;
  totalFeesUsd?: string;
  totalVolumeUsd?: string;
  swapCount?: number;
  assets?: SwapEarningsAssetEntry[];
  [key: string]: unknown;
}
