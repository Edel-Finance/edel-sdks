/**
 * Typed Swap RFQ models shared by @edel-finance/sdk and @edel-finance/swap-widget.
 */

export const DEFAULT_MAX_SLIPPAGE_BPS = 100;
export const MIN_SLIPPAGE_BPS = 1;
export const MAX_SLIPPAGE_BPS = 5_000;
export const DEFAULT_QUOTE_TTL_SECONDS = 20;
export const DEFAULT_SWAP_ATOM_DECIMALS = 8;

/**
 * Convert a human-readable decimal amount string (e.g. "100" or "0.25") into
 * base integer atom units (10^decimals, default 10^8) without floating-point loss.
 */
export function decimalToAtoms(amount: string, decimals = DEFAULT_SWAP_ATOM_DECIMALS): string {
  const trimmed = amount.trim();
  if (!/^\d+(?:\.\d+)?$/.test(trimmed)) {
    throw new RangeError(`Invalid decimal swap amount: ${amount}`);
  }
  const [whole = "0", frac = ""] = trimmed.split(".");
  const paddedFrac = frac.slice(0, decimals).padEnd(decimals, "0");
  const combined = `${whole}${paddedFrac}`.replace(/^0+(?=\d)/, "");
  return combined || "0";
}

/**
 * Convert a base integer atom string (10^decimals, default 10^8) into a
 * trimmed human-readable decimal string.
 */
export function atomsToDecimal(atoms: string, decimals = DEFAULT_SWAP_ATOM_DECIMALS): string {
  const trimmed = atoms.trim();
  if (!/^\d+$/.test(trimmed)) return trimmed;
  if (decimals <= 0) return trimmed;
  const padded = trimmed.padStart(decimals + 1, "0");
  const whole = padded.slice(0, -decimals);
  const frac = padded.slice(-decimals).replace(/0+$/, "");
  return frac.length > 0 ? `${whole}.${frac}` : whole;
}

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
  /** Minimum base quantity in atomic units (1e8 scale) from /v2/swaps/pairs. */
  minQuantityAtoms?: string;
  /** Flat network fee in atomic units (1e8 scale, denominated in networkFeeAsset / quoteAsset). */
  networkFeeAtoms?: string;
  /** Asset symbol in which networkFeeAtoms is denominated (defaults to quoteAsset, e.g. USDCx). */
  networkFeeAsset?: string;
  active: boolean;
}

export interface SwapQuoteRequest {
  fromAsset: string;
  toAsset: string;
  /** Human-readable input amount (converted to 1e8 amountAtoms when amountAtoms is omitted). */
  fromAmount: string;
  /** Optional explicit input amount in base atomic units (1e8 scale). */
  amountAtoms?: string;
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
  /** Epoch milliseconds when the backend generated this quote. */
  quotedAtEpochMs?: number;
  expiresAtEpochMs: number;
  /** Quote validity window in seconds (default 20s). */
  ttlSeconds: number;
}

export interface CreateSwapOrderRequest {
  quoteId: string;
  recipientAddress: string;
  /** Optional Canton Party ID to receive swap output. When omitted, defaults to the sender's party. */
  receiverPartyId?: string;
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
