/**
 * Typed Swap RFQ models shared by @edel-finance/sdk and @edel-finance/swap-widget.
 */

export const DEFAULT_MAX_SLIPPAGE_BPS = 100;
export const MIN_SLIPPAGE_BPS = 1;
export const MAX_SLIPPAGE_BPS = 5_000;
export const DEFAULT_QUOTE_TTL_SECONDS = 20;
export const DEFAULT_SWAP_ATOM_DECIMALS = 10;
export const DEFAULT_SWAP_DECIMALS = DEFAULT_SWAP_ATOM_DECIMALS;

export const SWAP_SETTLEMENT_MODES = ["allocation_v2_dvp", "transfer_instruction_adapter"] as const;
export type SwapSettlementMode = (typeof SWAP_SETTLEMENT_MODES)[number];

/** Validates an explicit swap settlement mode (`"allocation_v2_dvp"` or `"transfer_instruction_adapter"`). */
export function validateSwapSettlementMode(mode: unknown): SwapSettlementMode {
  if (mode === "allocation_v2_dvp" || mode === "transfer_instruction_adapter") {
    return mode;
  }
  throw new RangeError(
    `settlementMode must be "allocation_v2_dvp" or "transfer_instruction_adapter" (got ${String(mode)})`,
  );
}

/** Normalizes canonical backend and legacy alias settlement mode names into `SwapSettlementMode`. */
export function normalizeSwapSettlementMode(mode: unknown): SwapSettlementMode | undefined {
  if (mode === "allocation_v2_dvp" || mode === "atomic_v2_dvp") {
    return "allocation_v2_dvp";
  }
  if (mode === "transfer_instruction_adapter" || mode === "transfer_instruction") {
    return "transfer_instruction_adapter";
  }
  return undefined;
}

/** Resolves first-class `businessId` with fallback to legacy `integratorId`. */
export function resolveSwapBusinessId(input?: {
  readonly businessId?: string;
  readonly integratorId?: string;
}): string | undefined {
  if (typeof input?.businessId === "string" && input.businessId.trim().length > 0) {
    return input.businessId.trim();
  }
  if (typeof input?.integratorId === "string" && input.integratorId.trim().length > 0) {
    return input.integratorId.trim();
  }
  return undefined;
}

/**
 * Convert a human-readable decimal amount string (e.g. "100" or "0.25") into
 * base integer atom units (10^decimals, default 10^10) without floating-point loss.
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
 * Convert a base integer atom string (10^decimals, default 10^10) into a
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
  /** Minimum base quantity in atomic units (1e10 scale) from /v2/swaps/pairs. */
  minQuantityAtoms?: string;
  /** Base asset lot size increment in atomic units (1e10 scale) from /v2/swaps/pairs. */
  lotSizeAtoms?: string;
  /** Flat network fee in atomic units (1e10 scale, denominated in networkFeeAsset / quoteAsset). */
  networkFeeAtoms?: string;
  /** Asset symbol in which networkFeeAtoms is denominated (defaults to quoteAsset, e.g. USDCx). */
  networkFeeAsset?: string;
  active: boolean;
}

export type SwapRecipientPreapprovalStatus = "active" | "missing" | "unknown";

export interface SwapQuoteRequest {
  fromAsset: string;
  toAsset: string;
  /** Human-readable input amount (converted to 1e10 amountAtoms when amountAtoms is omitted). */
  fromAmount: string;
  /** Optional explicit input amount in base atomic units (1e10 scale). */
  amountAtoms?: string;
  /** Maximum allowed slippage in basis points (1..5000). Defaults to 100 (1.0%). */
  maxSlippageBps?: number;
  /** Deprecated alias for maxSlippageBps. */
  slippageBps?: number;
  /** Business / integrator identifier for fee attribution. */
  businessId?: string;
  /** @deprecated Backwards-compatible alias for `businessId`. */
  integratorId?: string;
  integratorFeeBps?: number;
  /** Optional Canton Party ID of the sender requesting the quote. */
  senderPartyId?: string;
  /** Optional Canton Party ID of the recipient for TransferPreapproval verification. */
  recipientPartyId?: string;
  recipientAddress?: string;
  /** Optional client/wallet settlement mode preference (`"allocation_v2_dvp"` or `"transfer_instruction_adapter"`). Never serialized into strict backend REST request bodies. */
  settlementMode?: SwapSettlementMode;
}

export interface SwapFeeBreakdown {
  /** Asset symbol in which feeBreakdown amounts (Edel RFQ fee, integrator markup, network fee) are denominated (e.g. "USDCx"). */
  feeAsset?: string;
  edelRfqFeeAmount: string;
  edelRfqFeeBps: number;
  networkFeeAmount: string;
  networkFeeAsset: string;
  /** Optional one-time Canton pre-approval traffic fee included inside `networkFeeAmount` (decimal string). */
  preapprovalNetworkFeeAmount?: string;
  /** Optional raw one-time Canton pre-approval traffic fee in atomic units. */
  preapprovalNetworkFeeAtoms?: string;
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
  /** Asset hop route for the swap (e.g. ["CC", "USDCx", "ANTe"] for a 2-hop cross-asset swap). */
  route?: string[];
  /** Live TransferPreapproval status for `recipientPartyId` on `toAsset` when checked. */
  recipientPreapprovalStatus?: SwapRecipientPreapprovalStatus;
  /** True when the recipient does not yet have direct TransferPreapproval for `toAsset`. */
  preapprovalRequired?: boolean;
  /** Optional CIP-56 instrument identifier for `toAsset` returned when pre-approval setup is needed. */
  toInstrumentId?: SwapInstrumentId;
  /** Business / partner identifier attributed to this quote. */
  businessId?: string | null;
  /** @deprecated Backwards-compatible alias for `businessId`. */
  integratorId?: string | null;
  /** Optional settlement mode resolved for this quote. */
  settlementMode?: SwapSettlementMode;
  fees: SwapFeeBreakdown;
  /** Epoch milliseconds when the backend generated this quote. */
  quotedAtEpochMs?: number;
  expiresAtEpochMs: number;
  /** Quote validity window in seconds (default 20s). */
  ttlSeconds: number;
}

export interface SwapV2Account {
  owner: string | null;
  provider: string | null;
  id: string;
}

export interface SwapInstrumentId {
  readonly admin: string;
  readonly id: string;
}

export interface SwapTransactionPayload {
  readonly commandId?: string;
  readonly commands: readonly Record<string, unknown>[];
  readonly disclosedContracts: readonly unknown[];
  readonly packageIdSelectionPreference?: readonly string[];
  readonly actAs?: readonly string[];
  readonly readAs?: readonly string[];
  readonly synchronizerId?: string;
}

export interface SwapV2AllocationInstruction {
  standardVersion: "v2";
  interfaceId: string;
  sender: SwapV2Account;
  receiver: SwapV2Account;
  asset: string;
  amountAtoms: string;
  lockExpiresAtEpochMs: number;
  memo: string;
  /** Canonical Canton CIP-56 instrument identifier for the input asset. */
  instrumentId?: SwapInstrumentId;
  /** Decimal precision of the input asset on Canton. */
  decimals?: number;
  /** Canonical decimal amount string formatted for Canton transfer signing. */
  amountDecimal?: string;
  /** Optional Canton synchronizer ID associated with the allocation. */
  synchronizerId?: string;
  /** Optional settlement mode (`"allocation_v2_dvp"` or `"transfer_instruction_adapter"`). */
  settlementMode?: SwapSettlementMode;
}

/** Alias for `SwapV2AllocationInstruction`. */
export type SwapAllocationInstructions = SwapV2AllocationInstruction;

export interface PrepareSwapPreapprovalRequest {
  /** Canton Party ID to pre-approve receiving `asset`. */
  partyId: string;
  /** Asset symbol to pre-approve (e.g. "USDCx", "CC"). */
  asset: string;
  /** Optional business / integrator identifier. */
  businessId?: string;
  /** @deprecated Backwards-compatible alias for `businessId`. */
  integratorId?: string;
}

export interface PrepareSwapPreapprovalResponse {
  /** Whether 1-click TransferPreapproval creation is supported for this asset and network. */
  supported: boolean;
  /** True when the party already has an active TransferPreapproval for the asset. */
  alreadyPreapproved?: boolean;
  /** Raw backend alias indicating the TransferPreapproval is already active. */
  alreadyActive?: boolean;
  /** Canton DAML transaction payload to submit via the user's wallet when supported. */
  transactionPayload?: SwapTransactionPayload | null;
  /** Human-readable fallback instructions when 1-click submission is not supported. */
  instructions?: string | null;
  /** Optional asset symbol echoed by the backend. */
  asset?: string;
  /** Optional party ID echoed by the backend. */
  partyId?: string;
}

export interface CreateSwapOrderRequest {
  quoteId: string;
  /** Canton Party ID of the sender creating the swap order. */
  senderPartyId?: string;
  /**
   * Backwards-compatible alias for `senderPartyId`.
   * Mapped to `senderPartyId` on the wire; never serialized as `recipientAddress`.
   */
  recipientAddress?: string;
  /** Optional Canton Party ID to receive swap output. Omitted when empty or identical to `senderPartyId`. */
  receiverPartyId?: string;
  /** Optional idempotency key sent in both the JSON body and the `Idempotency-Key` header. Auto-generated when omitted. */
  idempotencyKey?: string;
  /** Maximum allowed slippage in basis points (1..5000). Defaults to 100 (1.0%). */
  maxSlippageBps?: number;
  /** Optional minimum output amount in base atomic units (positive integer string). */
  minAmountOutAtoms?: string;
  /** Business / integrator identifier for fee attribution. */
  businessId?: string;
  /** @deprecated Backwards-compatible alias for `businessId`. */
  integratorId?: string;
  /** Optional settlement mode (`"allocation_v2_dvp"` or `"transfer_instruction_adapter"`). */
  settlementMode?: SwapSettlementMode;
  /** @deprecated Unused by the strict v2 swaps API; never serialized on the wire. */
  refundAddress?: string;
  /** @deprecated Unused by the strict v2 swaps API; never serialized on the wire. */
  clientOrderId?: string;
}

export interface SubmitSwapOrderRequest {
  /** Canton allocation contract IDs signed by the user's wallet (1..64 non-empty strings). */
  userAllocationContractIds: string[];
  /** Positive integer epoch timestamp (ms) when the user's allocation lock expires. */
  userAllocationExpiresAtEpochMs: number;
  /** Optional maximum slippage override in basis points (1..5000). */
  maxSlippageBps?: number;
  /** Optional minimum output amount in base atomic units (positive integer string). */
  minAmountOutAtoms?: string;
  /** Optional settlement mode (`"allocation_v2_dvp"` or `"transfer_instruction_adapter"`). */
  settlementMode?: SwapSettlementMode;
}

export interface SwapOrder {
  orderId: string;
  /** Canonical swap identifier returned by /v2/swaps/orders. */
  swapId?: string;
  quoteId: string;
  idempotencyKey?: string;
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
  senderPartyId?: string;
  receiverPartyId?: string;
  /** First-class business / partner identifier attributed to this swap order. */
  businessId?: string | null;
  /** @deprecated Backwards-compatible alias for `businessId`. */
  integratorId?: string | null;
  /** Optional settlement mode (`"allocation_v2_dvp"` or `"transfer_instruction_adapter"`). */
  settlementMode?: SwapSettlementMode;
  allocationInstructions?: SwapV2AllocationInstruction;
  depositAddress?: string;
  txHash?: string;
  settlementTxHash?: string;
  settlementTxId?: string | null;
  unwindTxId?: string | null;
  failureReason?: string | null;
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
  /** Business / integrator identifier for fee attribution. */
  businessId?: string;
  /** @deprecated Backwards-compatible alias for `businessId`. */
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
  businessId?: string;
  integratorId?: string;
  totalFeesUsd?: string;
  totalVolumeUsd?: string;
  swapCount?: number;
  assets?: SwapEarningsAssetEntry[];
  [key: string]: unknown;
}

export interface CreateSwapHistoryChallengeRequest {
  /** Canton Party ID requesting a swap history sign-in challenge. */
  partyId: string;
}

export interface CreateSwapHistoryChallengeResponse {
  /** Short-lived HMAC-signed challenge token. */
  challengeToken: string;
  /** Human-readable challenge message to sign with the party's Ed25519 key. */
  message: string;
  /** Epoch milliseconds when the challenge expires. */
  expiresAtEpochMs: number;
}

export interface VerifySwapHistoryChallengeRequest {
  /** Canton Party ID matching the Ed25519 public key fingerprint. */
  partyId: string;
  /** Ed25519 public key (hex or base64). */
  publicKey: string;
  /** Ed25519 signature over the challenge message. */
  signature: string;
  /** Challenge token returned by `createSwapHistoryChallenge`. */
  challengeToken: string;
}

export interface VerifySwapHistoryChallengeResponse {
  /** Verified swap history session token to pass in `X-Edel-Swap-History-Token`. */
  token: string;
  /** Verified Canton Party ID scoped to this token. */
  partyId: string;
  /** Epoch milliseconds when the session token expires. */
  expiresAtEpochMs: number;
}

export interface ListSwapOrdersQuery {
  /** Business / integrator identifier filter. */
  businessId?: string;
  /** @deprecated Backwards-compatible alias for `businessId`. */
  integratorId?: string;
  /** Optional Canton Party ID filter matching senderPartyId or receiverPartyId. */
  partyId?: string;
  /** Optional swap lifecycle status filter. */
  status?: SwapOrderStatus;
  /** Maximum number of swap orders to return (1 to 200, default 50). */
  limit?: number;
  /** Optional verified swap history session token sent in `X-Edel-Swap-History-Token`. */
  historyToken?: string;
}

export interface ListSwapOrdersOptions {
  /** Optional verified swap history session token sent in `X-Edel-Swap-History-Token`. */
  historyToken?: string;
}

export interface ListSwapOrdersResponse {
  orders: SwapOrder[];
  accruedIntegratorFeeAtoms: string;
}

const USD_STABLECOIN_SYMBOLS = new Set(["USDCX", "USDC", "USDT", "USD"]);

/**
 * Return true when `symbol` is a USD-pegged stablecoin (e.g. USDCx, USDC, USDT, USD).
 */
export function isUsdStablecoin(symbol: string): boolean {
  return USD_STABLECOIN_SYMBOLS.has(symbol.trim().toUpperCase());
}

const USD_AMOUNT_FORMATTER = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/**
 * Format a positive approximate USD value for display (e.g. `~$0.71`, `~$128.02`, `<$0.01`).
 * Returns `null` when the value is non-finite or non-positive.
 */
export function formatApproximateUsd(usdValue: number): string | null {
  if (!Number.isFinite(usdValue) || usdValue <= 0) return null;
  if (usdValue < 0.01) return "<$0.01";
  return `~$${USD_AMOUNT_FORMATTER.format(usdValue)}`;
}

export interface SwapFeeCurrencyTotal {
  readonly asset: string;
  readonly amount: string;
  readonly atoms: string;
  readonly decimals: number;
}

export interface SwapFeeSummary {
  readonly feeAsset: string;
  readonly networkFeeAsset: string;
  readonly totals: readonly SwapFeeCurrencyTotal[];
  readonly hasMultipleAssets: boolean;
  readonly formatted: string;
}

function countDecimalPlaces(raw: string | undefined): number {
  if (typeof raw !== "string") return 0;
  const trimmed = raw.trim();
  if (!/^(?:\d+\.?\d*|\.\d+)$/.test(trimmed)) return 0;
  const dot = trimmed.indexOf(".");
  return dot === -1 ? 0 : trimmed.length - dot - 1;
}

/**
 * Group and sum swap fee components by currency using exact BigInt atom arithmetic.
 *
 * Uses `fees.feeAsset ?? fees.networkFeeAsset ?? fallbackAsset` for `edelRfqFeeAmount`
 * and `integratorFeeAmount`, and `fees.networkFeeAsset || feeAsset` for
 * `networkFeeAmount` (and optional `preapprovalNetworkFeeAmount`, which is included
 * inside `networkFeeAmount` when both are populated).
 *
 * Amounts denominated in different currencies are never added together.
 */
export function summarizeSwapFees(fees: SwapFeeBreakdown, fallbackAsset = ""): SwapFeeSummary {
  const feeAsset =
    fees.feeAsset?.trim() || fees.networkFeeAsset?.trim() || fallbackAsset.trim() || "";
  const rawNetworkFeeAsset = fees.networkFeeAsset?.trim() || feeAsset;
  const networkFeeAsset =
    feeAsset && rawNetworkFeeAsset.toUpperCase() === feeAsset.toUpperCase()
      ? feeAsset
      : rawNetworkFeeAsset;

  const networkDecimals = Math.max(
    DEFAULT_SWAP_ATOM_DECIMALS,
    countDecimalPlaces(fees.networkFeeAmount),
    countDecimalPlaces(fees.preapprovalNetworkFeeAmount),
  );
  const feeDecimals = Math.max(
    DEFAULT_SWAP_ATOM_DECIMALS,
    countDecimalPlaces(fees.edelRfqFeeAmount),
    countDecimalPlaces(fees.integratorFeeAmount),
  );

  const networkAtoms =
    parseDecimalToBigIntAtoms(fees.networkFeeAmount || "0", networkDecimals) ?? 0n;
  const preapprovalAtoms = fees.preapprovalNetworkFeeAmount
    ? (parseDecimalToBigIntAtoms(fees.preapprovalNetworkFeeAmount, networkDecimals) ?? 0n)
    : 0n;
  // preapprovalNetworkFeeAmount is included inside networkFeeAmount on backend payloads;
  // take the max so we never double-count while still honoring preapproval-only inputs.
  const effectiveNetworkAtoms = networkAtoms >= preapprovalAtoms ? networkAtoms : preapprovalAtoms;

  const rfqAtoms = parseDecimalToBigIntAtoms(fees.edelRfqFeeAmount || "0", feeDecimals) ?? 0n;
  const integratorAtoms =
    parseDecimalToBigIntAtoms(fees.integratorFeeAmount || "0", feeDecimals) ?? 0n;

  interface FeeBucket {
    asset: string;
    atoms: bigint;
    decimals: number;
  }

  const buckets = new Map<string, FeeBucket>();
  const addComponent = (assetRaw: string, atoms: bigint, decimals: number) => {
    const asset = assetRaw.trim();
    if (!asset || atoms <= 0n) return;
    const key = asset.toUpperCase();
    const existing = buckets.get(key);
    if (!existing) {
      buckets.set(key, { asset, atoms, decimals });
      return;
    }
    if (existing.decimals === decimals) {
      existing.atoms += atoms;
    } else if (decimals > existing.decimals) {
      existing.atoms = existing.atoms * 10n ** BigInt(decimals - existing.decimals) + atoms;
      existing.decimals = decimals;
    } else {
      existing.atoms += atoms * 10n ** BigInt(existing.decimals - decimals);
    }
  };

  addComponent(networkFeeAsset, effectiveNetworkAtoms, networkDecimals);
  addComponent(feeAsset, rfqAtoms, feeDecimals);
  addComponent(feeAsset, integratorAtoms, feeDecimals);

  const totals: SwapFeeCurrencyTotal[] = [];
  for (const bucket of buckets.values()) {
    totals.push({
      asset: bucket.asset,
      amount: atomsToDecimal(bucket.atoms.toString(), bucket.decimals),
      atoms: bucket.atoms.toString(),
      decimals: bucket.decimals,
    });
  }

  if (totals.length === 0) {
    const zeroAsset = feeAsset || networkFeeAsset;
    if (zeroAsset) {
      totals.push({
        asset: zeroAsset,
        amount: "0",
        atoms: "0",
        decimals: DEFAULT_SWAP_ATOM_DECIMALS,
      });
    }
  }

  const formatted =
    totals.length > 0 ? totals.map((entry) => `${entry.amount} ${entry.asset}`).join(" + ") : "0";

  return {
    feeAsset,
    networkFeeAsset,
    totals,
    hasMultipleAssets: totals.length > 1,
    formatted,
  };
}

/**
 * Format total swap fees cleanly without ever summing different currencies
 * (for example `0.025 USDCx` or `0.05 CC + 0.02 USDCx`).
 */
export function formatTotalSwapFees(fees: SwapFeeBreakdown, fallbackAsset = ""): string {
  return summarizeSwapFees(fees, fallbackAsset).formatted;
}

export interface SpotTickerLike {
  symbol?: string;
  last?: number | string | null;
  bid?: number | string | null;
  ask?: number | string | null;
  mid?: number | string | null;
  [key: string]: unknown;
}

export interface ExtractSpotUsdPricesOptions {
  testnet?: boolean;
}

function parsePositiveFiniteNumber(value: unknown): number | null {
  if (typeof value === "number") {
    return Number.isFinite(value) && value > 0 ? value : null;
  }
  if (typeof value === "string" && value.trim().length > 0) {
    const parsed = Number(value);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  }
  return null;
}

const FORBIDDEN_PRICE_KEYS = new Set(["__PROTO__", "CONSTRUCTOR", "PROTOTYPE"]);

export function isUsdQuoteSymbol(symbol: string, testnet = false): boolean {
  const upper = symbol.trim().toUpperCase();
  return isUsdStablecoin(upper) || (testnet && upper === "USD.E");
}

/**
 * Extract an uppercase base-asset -> USD price map from `/v2/spot/tickers` responses.
 * Prefers `USDCx` quotes (and allows TestNet `USD.e` when `options.testnet` is true).
 */
export function extractSpotUsdPrices(
  tickers:
    | readonly SpotTickerLike[]
    | Readonly<Record<string, SpotTickerLike>>
    | { readonly tickers?: readonly SpotTickerLike[] | Readonly<Record<string, SpotTickerLike>> }
    | null
    | undefined,
  options?: ExtractSpotUsdPricesOptions,
): Record<string, number> {
  if (!tickers || typeof tickers !== "object") return {};
  const source =
    "tickers" in tickers &&
    tickers.tickers &&
    typeof tickers.tickers === "object" &&
    !Array.isArray(tickers)
      ? tickers.tickers
      : tickers;
  const list = Array.isArray(source) ? source : Object.values(source);
  const testnet = Boolean(options?.testnet);
  const prices: Record<string, number> = {};
  const fromUsdcx = new Set<string>();

  for (const item of list) {
    if (!item || typeof item !== "object") continue;
    const ticker = item as SpotTickerLike;
    if (typeof ticker.symbol !== "string") continue;
    const rawSymbol = ticker.symbol.trim().toUpperCase();
    // Ignore perpetual contract symbols (for example BTC/USDCx:USDCx)
    if (!rawSymbol || rawSymbol.includes(":")) continue;

    const parts = rawSymbol.includes("/") ? rawSymbol.split("/") : rawSymbol.split("-");
    if (parts.length !== 2) continue;
    const base = parts[0]?.trim() ?? "";
    const counter = parts[1]?.trim() ?? "";
    if (
      !base ||
      FORBIDDEN_PRICE_KEYS.has(base) ||
      !counter ||
      !isUsdQuoteSymbol(counter, testnet)
    ) {
      continue;
    }

    const bid = parsePositiveFiniteNumber(ticker.bid);
    const ask = parsePositiveFiniteNumber(ticker.ask);
    const midFromBook = bid !== null && ask !== null && ask >= bid ? (bid + ask) / 2 : null;
    const price =
      midFromBook ??
      parsePositiveFiniteNumber(ticker.mid) ??
      parsePositiveFiniteNumber(ticker.last) ??
      bid ??
      ask;
    if (price === null) continue;

    const isUsdcx = counter === "USDCX";
    if (isUsdcx || !fromUsdcx.has(base)) {
      prices[base] = price;
      if (isUsdcx) fromUsdcx.add(base);
    }
  }

  return prices;
}

export interface EstimateSwapUsdRequest {
  readonly fromAsset: string;
  readonly toAsset: string;
  readonly fromAmount: string;
}

export interface EstimateSwapUsdOptions {
  testnet?: boolean;
}

export interface SwapUsdEstimates {
  readonly sendUsd: string | null;
  readonly receiveUsd: string | null;
}

function lookupSpotPrice(
  prices: Readonly<Record<string, number>>,
  asset: string,
  testnet: boolean,
): number | null {
  const upper = asset.trim().toUpperCase();
  if (!upper) return null;
  if (isUsdQuoteSymbol(upper, testnet)) return 1;
  const direct = parsePositiveFiniteNumber(prices[upper]);
  if (direct !== null) return direct;
  for (const [key, value] of Object.entries(prices)) {
    if (key.trim().toUpperCase() === upper) {
      return parsePositiveFiniteNumber(value);
    }
  }
  return null;
}

function formatApproxEqualsUsd(usdValue: number): string | null {
  const formatted = formatApproximateUsd(usdValue);
  if (!formatted) return null;
  return formatted.startsWith("~") ? `≈ ${formatted.slice(1)}` : formatted;
}

/**
 * Estimate formatted USD values (`≈ $7.03`) for both send and receive swap amounts,
 * falling back to `quote.rate` cross-derivation whenever one side lacks a direct USD ticker.
 */
export function estimateSwapUsdAmounts(
  prices: Readonly<Record<string, number>>,
  request: EstimateSwapUsdRequest,
  quote?: Pick<SwapQuote, "fromAsset" | "toAsset" | "toAmount" | "rate"> | null,
  options?: EstimateSwapUsdOptions,
): SwapUsdEstimates {
  const testnet = Boolean(options?.testnet);
  const fromUpper = request.fromAsset.trim().toUpperCase();
  const toUpper = request.toAsset.trim().toUpperCase();

  let fromPrice = lookupSpotPrice(prices, request.fromAsset, testnet);
  let toPrice = lookupSpotPrice(prices, request.toAsset, testnet);

  const quoteMatchesPair =
    quote != null &&
    quote.fromAsset.trim().toUpperCase() === fromUpper &&
    quote.toAsset.trim().toUpperCase() === toUpper;

  // quote.rate is denominated in receive tokens per 1 send token (toAsset / fromAsset).
  const rate = quoteMatchesPair ? parsePositiveFiniteNumber(quote.rate) : null;
  if (rate !== null) {
    if (fromPrice === null && toPrice !== null) {
      fromPrice = toPrice * rate;
    } else if (toPrice === null && fromPrice !== null) {
      toPrice = fromPrice / rate;
    }
  }

  const trimmedFrom = request.fromAmount.trim();
  const parsedFrom = Number(trimmedFrom);
  if (!trimmedFrom || !Number.isFinite(parsedFrom) || parsedFrom <= 0) {
    return {
      sendUsd: "≈ $0.00",
      receiveUsd: "≈ $0.00",
    };
  }

  const sendUsd = fromPrice !== null ? formatApproxEqualsUsd(parsedFrom * fromPrice) : null;
  const parsedTo = quoteMatchesPair ? parsePositiveFiniteNumber(quote.toAmount) : null;
  const receiveUsd =
    parsedTo !== null && toPrice !== null ? formatApproxEqualsUsd(parsedTo * toPrice) : null;

  return { sendUsd, receiveUsd };
}

function parseDecimalToBigIntAtoms(raw: string, decimals: number): bigint | null {
  const trimmed = raw.trim();
  if (!/^(?:\d+\.?\d*|\.\d+)$/.test(trimmed)) return null;
  const safeDecimals =
    Number.isInteger(decimals) && decimals >= 0 ? decimals : DEFAULT_SWAP_ATOM_DECIMALS;
  const [intRaw = "0", fracRaw = ""] = trimmed.split(".");
  const intPart = intRaw.length > 0 ? intRaw : "0";
  const fracPart = fracRaw.slice(0, safeDecimals).padEnd(safeDecimals, "0");
  try {
    return BigInt(intPart) * 10n ** BigInt(safeDecimals) + (fracPart ? BigInt(fracPart) : 0n);
  } catch {
    return null;
  }
}

export interface MatchedSwapPair {
  pair: SwapPair;
  /** True when `fromAsset` is the pair's base (`fromAsset`) and `toAsset` is the quote (`toAsset`). */
  isDirect: boolean;
}

/**
 * Find the active `SwapPair` matching `(fromAsset, toAsset)` in either direction.
 */
export function findMatchingSwapPair(
  pairs: readonly SwapPair[],
  fromAsset: string,
  toAsset: string,
): MatchedSwapPair | null {
  const fromUpper = fromAsset.trim().toUpperCase();
  const toUpper = toAsset.trim().toUpperCase();
  if (!fromUpper || !toUpper || fromUpper === toUpper) return null;

  for (const pair of pairs) {
    if (!pair.active) continue;
    const pairFrom = pair.fromAsset.symbol.trim().toUpperCase();
    const pairTo = pair.toAsset.symbol.trim().toUpperCase();
    if (pairFrom === fromUpper && pairTo === toUpper) {
      return { pair, isDirect: true };
    }
    if (pairFrom === toUpper && pairTo === fromUpper) {
      return { pair, isDirect: false };
    }
  }
  return null;
}

/**
 * Floor a human-readable decimal amount down to the nearest valid multiple of
 * `lotSizeAtoms` (in 10^decimals atomic units) using exact integer arithmetic.
 * Returns the trimmed input unchanged when `lotSizeAtoms` is absent, zero, or invalid.
 */
export function floorAmountToLotSize(
  amount: string,
  lotSizeAtoms?: string,
  decimals = DEFAULT_SWAP_ATOM_DECIMALS,
): string {
  const trimmed = amount.trim();
  if (!trimmed || !lotSizeAtoms || !/^\d+$/.test(lotSizeAtoms)) {
    return trimmed;
  }
  const lotAtoms = BigInt(lotSizeAtoms);
  if (lotAtoms <= 0n) {
    return trimmed;
  }
  const safeDecimals =
    Number.isInteger(decimals) && decimals >= 0 ? decimals : DEFAULT_SWAP_ATOM_DECIMALS;
  const amountAtoms = parseDecimalToBigIntAtoms(trimmed, safeDecimals);
  if (amountAtoms === null) {
    return trimmed;
  }
  const flooredAtoms = (amountAtoms / lotAtoms) * lotAtoms;
  return atomsToDecimal(flooredAtoms.toString(), safeDecimals);
}

/**
 * Floor a wallet balance down to the nearest valid `lotSizeAtoms` multiple for
 * a base-input swap pair (e.g. `57.46 CC` -> `57` when `lotSizeAtoms = 10000000000`).
 */
export function floorMaxAmountForPair(
  pairs: readonly SwapPair[],
  fromAsset: string,
  toAsset: string,
  balanceAmount: string,
): string {
  const matched = findMatchingSwapPair(pairs, fromAsset, toAsset);
  if (!matched?.isDirect || !matched.pair.lotSizeAtoms) {
    return balanceAmount.trim();
  }
  return floorAmountToLotSize(
    balanceAmount,
    matched.pair.lotSizeAtoms,
    matched.pair.fromAsset.decimals,
  );
}

export interface ValidateSwapAmountOptions {
  /** Live price of 1 `fromAsset` denominated in the pair's `networkFeeAsset` (e.g. USDCx per 1 CC). */
  fromAssetPriceInFeeAsset?: number | null;
}

function resolvePairNetworkFee(pair: SwapPair): {
  feeAtoms: bigint;
  feeAsset: string;
  feeDecimals: number;
} | null {
  if (!pair.networkFeeAtoms || !/^\d+$/.test(pair.networkFeeAtoms)) return null;
  const feeAtoms = BigInt(pair.networkFeeAtoms);
  if (feeAtoms <= 0n) return null;

  const feeAsset =
    pair.networkFeeAsset?.trim() ||
    (isUsdStablecoin(pair.toAsset.symbol) ? pair.toAsset.symbol.trim() : "");
  if (!feeAsset) return null;

  const feeUpper = feeAsset.toUpperCase();
  const feeDecimals =
    feeUpper === pair.toAsset.symbol.trim().toUpperCase()
      ? pair.toAsset.decimals
      : feeUpper === pair.fromAsset.symbol.trim().toUpperCase()
        ? pair.fromAsset.decimals
        : DEFAULT_SWAP_ATOM_DECIMALS;

  return { feeAtoms, feeAsset, feeDecimals };
}

function formatFeeDisplay(feeAtoms: bigint, decimals: number): string {
  const dec = atomsToDecimal(feeAtoms.toString(), decimals);
  const num = Number(dec);
  if (!Number.isFinite(num) || num <= 0) return dec;
  if (num >= 0.01) return num.toFixed(2);
  return dec;
}

function formatMinUnitsDisplay(rawMinUnits: number, lotSizeDecimal: number | null): string {
  if (lotSizeDecimal !== null && lotSizeDecimal > 0) {
    const steps = Math.floor(rawMinUnits / lotSizeDecimal) + 1;
    const value = steps * lotSizeDecimal;
    return Number(value.toPrecision(6)).toString();
  }
  if (rawMinUnits >= 1) {
    return String(Math.floor(rawMinUnits) + 1);
  }
  const factor = 10 ** Math.max(2, Math.ceil(-Math.log10(rawMinUnits)) + 1);
  const value = Math.ceil(rawMinUnits * factor) / factor;
  return Number(value.toPrecision(4)).toString();
}

/**
 * Format a clear, human-friendly minimum network-fee error message for a swap pair,
 * optionally computing the minimum base units required when live price is known.
 */
export function formatMinimumNetworkFeeError(
  pair: SwapPair,
  fromAsset: string,
  fromAssetPriceInFeeAsset?: number | null,
): string | null {
  const fee = resolvePairNetworkFee(pair);
  if (!fee) return null;

  const formattedFee = formatFeeDisplay(fee.feeAtoms, fee.feeDecimals);
  const feeNum = Number(atomsToDecimal(fee.feeAtoms.toString(), fee.feeDecimals));
  if (
    typeof fromAssetPriceInFeeAsset === "number" &&
    Number.isFinite(fromAssetPriceInFeeAsset) &&
    fromAssetPriceInFeeAsset > 0 &&
    Number.isFinite(feeNum) &&
    feeNum > 0
  ) {
    const rawMinUnits = feeNum / fromAssetPriceInFeeAsset;
    const isDirect = fromAsset.trim().toUpperCase() === pair.fromAsset.symbol.trim().toUpperCase();
    let lotSizeDecimal: number | null = null;
    if (isDirect && pair.lotSizeAtoms && /^\d+$/.test(pair.lotSizeAtoms)) {
      const parsedLot = Number(atomsToDecimal(pair.lotSizeAtoms, pair.fromAsset.decimals));
      if (Number.isFinite(parsedLot) && parsedLot > 0) {
        lotSizeDecimal = parsedLot;
      }
    }
    const minUnitsStr = formatMinUnitsDisplay(rawMinUnits, lotSizeDecimal);
    return `Minimum swap amount must exceed the ~${formattedFee} ${fee.feeAsset} network fee (at least ~${minUnitsStr} ${fromAsset}).`;
  }

  return `Minimum swap amount must exceed the ~${formattedFee} ${fee.feeAsset} network fee.`;
}

/**
 * Client-side pre-validation against loaded `/v2/swaps/pairs` metadata to avoid
 * avoidable 400 Bad Request quote calls for sub-minimum, invalid lot-size, or sub-fee amounts.
 */
export function validateSwapAmountForPair(
  pairs: readonly SwapPair[],
  fromAsset: string,
  toAsset: string,
  fromAmount: string,
  options?: ValidateSwapAmountOptions,
): string | null {
  const matched = findMatchingSwapPair(pairs, fromAsset, toAsset);
  if (!matched) return null;

  const { pair: matchedPair, isDirect } = matched;
  const fromUpper = fromAsset.trim().toUpperCase();
  const fromDecimals = isDirect ? matchedPair.fromAsset.decimals : matchedPair.toAsset.decimals;
  const fromAmountAtoms = parseDecimalToBigIntAtoms(fromAmount, fromDecimals);
  if (fromAmountAtoms === null) return null;

  // Check flat network fee when sending the fee-denominated asset directly (e.g. USDCx)
  const fee = resolvePairNetworkFee(matchedPair);
  if (fee && fee.feeAsset.toUpperCase() === fromUpper) {
    if (fromAmountAtoms <= fee.feeAtoms) {
      const formattedFee = atomsToDecimal(fee.feeAtoms.toString(), fromDecimals);
      return `Amount must be greater than the ${formattedFee} ${fee.feeAsset} network fee.`;
    }
  }

  // Check minimum base swap quantity and lot size increment when sending the pair's base asset
  if (isDirect) {
    let minAtoms: bigint | null = null;
    if (matchedPair.minQuantityAtoms && /^\d+$/.test(matchedPair.minQuantityAtoms)) {
      minAtoms = BigInt(matchedPair.minQuantityAtoms);
    } else if (matchedPair.minFromAmount) {
      minAtoms = parseDecimalToBigIntAtoms(matchedPair.minFromAmount, fromDecimals);
    }
    if (minAtoms !== null && minAtoms > 0n && fromAmountAtoms < minAtoms) {
      return "Amount is below the minimum swap size for this pair.";
    }

    if (matchedPair.lotSizeAtoms && /^\d+$/.test(matchedPair.lotSizeAtoms)) {
      const lotSizeAtoms = BigInt(matchedPair.lotSizeAtoms);
      if (lotSizeAtoms > 0n && fromAmountAtoms % lotSizeAtoms !== 0n) {
        const formattedLotSize = atomsToDecimal(lotSizeAtoms.toString(), fromDecimals);
        return `Amount must be a multiple of ${formattedLotSize} ${matchedPair.fromAsset.symbol}.`;
      }
    }
  }

  // Check whether estimated value in the fee asset covers the flat network fee
  if (
    fee &&
    fee.feeAsset.toUpperCase() !== fromUpper &&
    typeof options?.fromAssetPriceInFeeAsset === "number" &&
    Number.isFinite(options.fromAssetPriceInFeeAsset) &&
    options.fromAssetPriceInFeeAsset > 0
  ) {
    const parsedFrom = Number(fromAmount);
    const feeNum = Number(atomsToDecimal(fee.feeAtoms.toString(), fee.feeDecimals));
    if (
      Number.isFinite(parsedFrom) &&
      parsedFrom > 0 &&
      Number.isFinite(feeNum) &&
      feeNum > 0 &&
      parsedFrom * options.fromAssetPriceInFeeAsset <= feeNum
    ) {
      return formatMinimumNetworkFeeError(matchedPair, fromAsset, options.fromAssetPriceInFeeAsset);
    }
  }

  return null;
}

const GENERIC_INVALID_AMOUNT_PATTERN =
  /does not satisfy pair lot size, minimum size, or fee requirements/i;

/**
 * Translate generic backend `swap_invalid_amount` errors into clear, actionable
 * human-friendly messages using pair metadata and live price when available.
 */
export function formatSwapQuoteError(
  error: unknown,
  pairs: readonly SwapPair[],
  fromAsset: string,
  toAsset: string,
  fromAmount: string,
  options?: ValidateSwapAmountOptions,
): string {
  const fallbackMessage = error instanceof Error ? error.message : String(error);
  const code =
    error && typeof error === "object" && "code" in error
      ? String((error as { code?: unknown }).code ?? "")
      : "";
  const isInvalidAmount =
    code === "swap_invalid_amount" || GENERIC_INVALID_AMOUNT_PATTERN.test(fallbackMessage);

  if (!isInvalidAmount) {
    return fallbackMessage;
  }

  const localValidation = validateSwapAmountForPair(pairs, fromAsset, toAsset, fromAmount, options);
  if (localValidation) {
    return localValidation;
  }

  const matched = findMatchingSwapPair(pairs, fromAsset, toAsset);
  if (matched) {
    const minFeeMsg = formatMinimumNetworkFeeError(
      matched.pair,
      fromAsset,
      options?.fromAssetPriceInFeeAsset,
    );
    if (minFeeMsg) {
      return minFeeMsg;
    }
  }

  return fallbackMessage;
}
