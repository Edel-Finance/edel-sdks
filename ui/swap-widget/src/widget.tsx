import {
  type CreateSwapOrderRequest,
  DEFAULT_MAX_SLIPPAGE_BPS,
  DEFAULT_QUOTE_TTL_SECONDS,
  EdelClient,
  type EdelNetwork,
  type EstimateSwapUsdOptions,
  type EstimateSwapUsdRequest,
  type ExtractSpotUsdPricesOptions,
  estimateSwapUsdAmounts,
  extractSpotUsdPrices,
  floorAmountToLotSize,
  floorMaxAmountForPair,
  formatApproximateUsd,
  formatMinimumNetworkFeeError,
  formatSwapQuoteError,
  formatTotalSwapFees,
  isUsdQuoteSymbol,
  isUsdStablecoin,
  MAX_SLIPPAGE_BPS,
  type MarketSummary,
  MIN_SLIPPAGE_BPS,
  resolveSpotTickersUrl,
  type SpotTickerLike,
  type SwapFeeCurrencyTotal,
  type SwapFeeSummary,
  type SwapOrder,
  type SwapOrderStatus,
  type SwapPair,
  type SwapQuote,
  type SwapUsdEstimates,
  summarizeSwapFees,
  type ValidateSwapAmountOptions,
  validateSwapAmountForPair,
} from "@edel-finance/sdk";

export {
  type EstimateSwapUsdOptions,
  type EstimateSwapUsdRequest,
  type ExtractSpotUsdPricesOptions,
  estimateSwapUsdAmounts,
  extractSpotUsdPrices,
  floorAmountToLotSize,
  floorMaxAmountForPair,
  formatApproximateUsd,
  formatMinimumNetworkFeeError,
  formatSwapQuoteError,
  formatTotalSwapFees,
  type SpotTickerLike,
  type SwapFeeCurrencyTotal,
  type SwapFeeSummary,
  type SwapUsdEstimates,
  summarizeSwapFees,
  type ValidateSwapAmountOptions,
  validateSwapAmountForPair,
};

import type { CSSProperties, RefObject } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  EdelBrandMark,
  getTokenDisplayName,
  isValidHttpsLogoUrl,
  TokenOnChainLogo,
} from "./logos.js";
import { getIsolatedWidgetCss, type SwapWidgetTheme } from "./theme.js";
import {
  createLoopWalletAdapter,
  createSupaWalletAdapter,
  formatPartyId,
  LOOP_WALLET_LOGO_DATA_URI,
  LoopWalletNotFoundError,
  resolvePreapprovalInstrument,
  SUPA_WALLET_LOGO_DATA_URI,
  SupaWalletNotFoundError,
  type SwapWidgetSignedAllocation,
  type SwapWidgetWalletAccount,
  type SwapWidgetWalletAdapter,
} from "./wallet.js";

export const SWAP_STATUS_STEPS: ReadonlyArray<{ status: SwapOrderStatus; label: string }> = [
  { status: "quoted", label: "Quoted" },
  { status: "awaiting_lock", label: "Awaiting Lock" },
  { status: "locked", label: "Locked" },
  { status: "filled", label: "Filled" },
  { status: "settled", label: "Settled" },
];

export const SWAP_RAIL_STEPS = ["Quote", "Review", "Sign", "Settled"] as const;

export const DEFAULT_SWAP_ASSETS = [
  "CC",
  "USDCx",
  "EDELx",
  "NVDAe",
  "SPYe",
  "QQQe",
  "SPCXe",
  "ANTe",
  "TTWOe",
] as const;

/** Alpine Forest II slippage presets: 1.0% (default), 2.0%, 3.0%. */
export const SLIPPAGE_PRESETS_BPS = [100, 200, 300] as const;
export const DEFAULT_WIDGET_SLIPPAGE_BPS = DEFAULT_MAX_SLIPPAGE_BPS;
export const DEFAULT_WIDGET_QUOTE_TTL_SECONDS = DEFAULT_QUOTE_TTL_SECONDS;
const FALLBACK_QUOTE_WINDOW_MS = 20_000;

function resolveQuoteHoldWindow(q: SwapQuote): { expiresAtEpochMs: number; windowMs: number } {
  if (Number.isFinite(q.expiresAtEpochMs) && q.expiresAtEpochMs > 0) {
    const windowMs =
      typeof q.quotedAtEpochMs === "number" &&
      Number.isFinite(q.quotedAtEpochMs) &&
      q.expiresAtEpochMs > q.quotedAtEpochMs
        ? Math.max(1_000, q.expiresAtEpochMs - q.quotedAtEpochMs)
        : FALLBACK_QUOTE_WINDOW_MS;
    return { expiresAtEpochMs: q.expiresAtEpochMs, windowMs };
  }
  return {
    expiresAtEpochMs: Date.now() + FALLBACK_QUOTE_WINDOW_MS,
    windowMs: FALLBACK_QUOTE_WINDOW_MS,
  };
}

/** Canonical Canton Network Party ID format: hint::1220 followed by 64 lowercase hex characters. */
export const CANTON_PARTY_ID_REGEX = /^[A-Za-z0-9._-]+::1220[0-9a-f]{64}$/;

/** Validate whether a string is a canonical Canton Party ID. */
export function isValidCantonPartyId(value: string): boolean {
  return CANTON_PARTY_ID_REGEX.test(value.trim());
}

/**
 * Resolve initial slippage in basis points.
 * Never defaults below 100 bps (1.0%) when omitted or invalid; explicit valid
 * values within 1..5000 bps are respected.
 */
export function resolveInitialSlippageBps(bps?: number): number {
  if (bps === undefined || !Number.isFinite(bps)) {
    return DEFAULT_WIDGET_SLIPPAGE_BPS;
  }
  const rounded = Math.round(bps);
  if (rounded < MIN_SLIPPAGE_BPS || rounded > MAX_SLIPPAGE_BPS) {
    return DEFAULT_WIDGET_SLIPPAGE_BPS;
  }
  return rounded;
}

/**
 * Normalize a user-typed decimal string so comma decimal separators (e.g. "0,0045" on
 * European keyboards) behave identically to dot decimals ("0.0045"). Preserves pasted
 * US thousands grouping (e.g. "1,234.56" -> "1234.56") and collapses extra dots.
 */
export function normalizeDecimalInput(raw: string): string {
  if (/^\d{1,3}(?:,\d{3})+\.\d*$/.test(raw.trim())) {
    return raw.trim().replace(/,/g, "");
  }
  const replaced = raw.replace(/,/g, ".");
  const firstDot = replaced.indexOf(".");
  if (firstDot === -1) return replaced;
  return `${replaced.slice(0, firstDot + 1)}${replaced.slice(firstDot + 1).replace(/\./g, "")}`;
}

/**
 * Parse a user-entered custom slippage percentage string (e.g. "1.5" or "1,5" -> 150 bps).
 * Returns null if the input is outside 0.01%..50.00% (1..5000 bps).
 */
export function parseCustomSlippagePercent(raw: string): number | null {
  const trimmed = normalizeDecimalInput(raw).trim();
  if (!trimmed) return null;
  const pct = Number(trimmed);
  if (!Number.isFinite(pct) || pct <= 0) return null;
  const bps = Math.round(pct * 100);
  if (bps < MIN_SLIPPAGE_BPS || bps > MAX_SLIPPAGE_BPS) return null;
  return bps;
}

export interface SwapRailProgress {
  index: 0 | 1 | 2 | 3;
  complete: boolean;
}

/**
 * Map current swap quote / order state to the 4-step top progress rail.
 */
export function getSwapRailProgress(
  quote: SwapQuote | null,
  order: SwapOrder | null,
): SwapRailProgress {
  if (order) {
    const status = order.status as string;
    if (status === "settled") return { index: 3, complete: true };
    if (status === "filled" || status === "settling") return { index: 3, complete: false };
    return { index: 2, complete: false };
  }
  if (quote) return { index: 1, complete: false };
  return { index: 0, complete: false };
}

function formatSettlementId(value: string): string {
  const trimmed = value.trim();
  if (trimmed.length <= 18) return trimmed;
  return `${trimmed.slice(0, 8)}...${trimmed.slice(-6)}`;
}

function isRecipientPreapprovalRequiredError(err: unknown): boolean {
  if (err && typeof err === "object" && "code" in err) {
    if (String((err as { code?: unknown }).code ?? "") === "recipient_preapproval_required") {
      return true;
    }
  }
  const message = err instanceof Error ? err.message : String(err);
  return /TransferPreapproval/i.test(message);
}

function isQuoteExpiredError(err: unknown): boolean {
  if (err && typeof err === "object" && "code" in err) {
    const code = String((err as { code?: unknown }).code ?? "").toLowerCase();
    if (code === "quote_expired" || code === "swap_quote_expired") {
      return true;
    }
  }
  const message = err instanceof Error ? err.message : String(err);
  return /quote\s+(?:has\s+)?expired/i.test(message);
}

const INSUFFICIENT_LIQUIDITY_ERROR_PATTERN = /insufficient live spot order\s*book liquidity/i;

export function normalizeWidgetErrorMessage(err: unknown, fallbackMessage?: string): string {
  const message = fallbackMessage ?? (err instanceof Error ? err.message : String(err));
  const code =
    err && typeof err === "object" && "code" in err
      ? String((err as { code?: unknown }).code ?? "")
      : "";
  if (
    code === "swap_insufficient_liquidity" ||
    INSUFFICIENT_LIQUIDITY_ERROR_PATTERN.test(message)
  ) {
    return "Insufficient liquidity";
  }
  return message;
}

export interface EdelSwapWidgetProps {
  /** Use the full guided form, review, wallet signing and live settlement screens. */
  experience?: "classic" | "guided";
  /** Omit the guided backdrop when the page already provides a matching surface. */
  frameless?: boolean;
  /** Optional disconnect control for host-managed accounts without their own navigation. */
  onRequestDisconnect?: () => void;
  /** Pause browsing while the guided widget is hidden, retaining any submitted order. */
  active?: boolean;
  /** Guided cues are on by default. Pass false to mute or share a useSwapSounds controller. */
  sounds?: false | import("./guided/useSounds.js").Sounds;
  /** Business / partner identifier for fee attribution (SuperNova, Loop, etc.). */
  businessId?: string;
  /** @deprecated Backwards-compatible alias for `businessId`. */
  integratorId?: string;
  /** @deprecated Backwards-compatible alias for `businessId`. */
  partnerId?: string;
  /** Color theme: Alpine Forest II dark or light. Defaults to "dark". */
  theme?: SwapWidgetTheme;
  /** Target Edel network (MainNet or TestNet). Defaults to "mainnet". */
  network?: EdelNetwork;
  /** Default input asset symbol. Defaults to "CC". */
  defaultFrom?: string;
  /** Default output asset symbol. Defaults to "USDCx". */
  defaultTo?: string;
  /** Backwards-compatible alias for defaultFrom. */
  defaultFromAsset?: string;
  /** Backwards-compatible alias for defaultTo. */
  defaultToAsset?: string;
  /** Initial max slippage in basis points (1..5000). Defaults to 100 (1.0%). */
  defaultMaxSlippageBps?: number;
  /** Optional recipient Canton party / address for settlement. */
  recipientAddress?: string;
  /** Optional custom Canton Party ID to receive swap output. Defaults to the connected wallet party ID. */
  receiverPartyId?: string;
  /** Optional integrator fee markup in basis points. */
  integratorFeeBps?: number;
  /** Custom label for the primary swap CTA button when connected. Defaults to "Confirm Swap". */
  ctaLabel?: string;
  /** Custom label for the disconnected Connect Wallet CTA button. Defaults to "Connect Wallet". */
  connectLabel?: string;
  /** Preferred custom label for the disconnected Connect Wallet CTA button (standalone shell parity). */
  connectWalletLabel?: string;
  /** Optional custom URL for spot USD ticker bootstrap (defaults to `${client.baseUrl}/v2/spot/tickers`). */
  spotPricesUrl?: string;
  /** Optional custom wallet adapter (defaults to built-in Supanova connector). */
  walletAdapter?: SwapWidgetWalletAdapter;
  /** Optional list of wallet adapters shown in the inline Connect Wallet sheet. */
  walletAdapters?: readonly SwapWidgetWalletAdapter[];
  /** When true and `walletAdapters` is non-empty, use only the host-provided adapters instead of merging with built-ins. */
  replaceBuiltInAdapters?: boolean;
  /** Optional Supanova Connect project ID for the built-in Supanova adapter. Defaults to `DEFAULT_SUPANOVA_PROJECT_ID`. */
  supanovaProjectId?: string;
  /** Optional custom Supanova Connect gateway URL for the built-in Supanova adapter. */
  supanovaGatewayUrl?: string;
  /** Optional already-connected Canton party ID supplied by the host application. */
  connectedPartyId?: string;
  /** Optional host-controlled counter; increment to refresh wallet balances in place without remounting the widget. */
  balanceRefreshTrigger?: number;
  /** When provided, clicking Connect Wallet delegates to the host app's wallet modal instead of opening the inline sheet. */
  onRequestConnect?: () => void;
  /** Callback fired when the built-in wallet connects. */
  onWalletConnect?: (account: SwapWidgetWalletAccount) => void;
  /** Callback fired when the wallet disconnects. */
  onWalletDisconnect?: () => void;
  /** Optional pre-configured EdelClient instance (useful for custom auth or testing). */
  client?: EdelClient;
  /** Optional initial quote (useful for SSR preview or testing). */
  initialQuote?: SwapQuote | null;
  /** Optional initial active order (useful for SSR preview or testing). */
  initialOrder?: SwapOrder | null;
  /** Optional initial baseAsset -> HTTPS logoUrl map (useful for SSR preview or testing). */
  initialLogoUrls?: Readonly<Record<string, string>>;
  /** Callback fired whenever a live quote is fetched. */
  onQuote?: (quote: SwapQuote) => void;
  /** Callback fired when the user updates max slippage (in basis points). */
  onSlippageChange?: (maxSlippageBps: number) => void;
  /** Callback fired when an active swap reaches the "settled" state. */
  onSwapComplete?: (order: SwapOrder) => void;
  /** Callback fired when an order is submitted via POST /v2/swaps/orders/:swapId/submit. */
  onOrderSubmitted?: (order: SwapOrder) => void;
  /** Callback fired whenever an order is created, submitted, recovered, or transitions status (for host history persistence). */
  onOrderRecorded?: (order: SwapOrder) => void;
  /** Callback fired when the user clicks "View receipt" on an active or settled swap order. */
  onViewReceipt?: (swapId: string) => void;
  /** Callback fired when the user reverses the send and receive assets. */
  onPairReversed?: (nextFrom: string, nextTo: string) => void;
  /** Callback fired right before prompting the connected wallet to sign a swap transfer. */
  onSigningPrompt?: () => void;
  /** Callback fired on quote or execution errors. */
  onError?: (error: Error) => void;
  /** Additional inline styles applied to the root container. */
  style?: CSSProperties;
}

export function getStepState(
  stepStatus: SwapOrderStatus,
  currentStatus: SwapOrderStatus,
): "done" | "active" | "pending" {
  const order = SWAP_STATUS_STEPS.map((s) => s.status);
  const stepIdx = order.indexOf(stepStatus);
  const curIdx = order.indexOf(currentStatus);
  if (curIdx === -1) return "pending";
  if (stepIdx < curIdx || currentStatus === "settled") return "done";
  if (stepIdx === curIdx) return "active";
  return "pending";
}

export function formatBps(bps: number): string {
  return `${(bps / 100).toFixed(2)}%`;
}

export function formatPresetPercent(bps: number): string {
  return `${(bps / 100).toFixed(1)}%`;
}

/**
 * Extract a baseAsset -> HTTPS logoUrl map from Edel Markets API summaries.
 * Ignores markets with logoUnavailable === true or non-HTTPS URLs.
 */
export function extractMarketLogoUrls(markets: readonly MarketSummary[]): Record<string, string> {
  const map: Record<string, string> = {};
  for (const market of markets) {
    const info =
      market && typeof market.info === "object" && market.info !== null
        ? (market.info as Record<string, unknown>)
        : null;
    if (!info || info.logoUnavailable === true) continue;
    if (!isValidHttpsLogoUrl(info.logoUrl)) continue;
    const logoUrl = info.logoUrl.trim();

    const baseAsset = typeof info.baseAsset === "string" ? info.baseAsset.trim() : "";
    const marketBase = typeof market.base === "string" ? market.base.trim() : "";

    if (baseAsset && !(baseAsset in map)) {
      map[baseAsset] = logoUrl;
    }
    if (marketBase && !(marketBase in map)) {
      map[marketBase] = logoUrl;
    }
  }
  return map;
}

const SWAP_HUB_ASSET = "USDCx";

/**
 * Check whether an active swap pair exists between assets `a` and `b` in either direction.
 */
export function hasActivePair(pairs: readonly SwapPair[], a: string, b: string): boolean {
  const aNorm = a.trim().toUpperCase();
  const bNorm = b.trim().toUpperCase();
  if (!aNorm || !bNorm || aNorm === bNorm) return false;
  return pairs.some((pair) => {
    if (!pair.active) return false;
    const from = pair.fromAsset.symbol.trim().toUpperCase();
    const to = pair.toAsset.symbol.trim().toUpperCase();
    return (from === aNorm && to === bNorm) || (from === bNorm && to === aNorm);
  });
}

/**
 * Resolve the active swap route between `fromAsset` and `toAsset`:
 * - Direct 1-hop `[fromAsset, toAsset]` when an active pair exists.
 * - Cross-asset 2-hop `[fromAsset, hubAsset, toAsset]` when both legs through `hubAsset`
 *   (default `USDCx`) are active and non-halted.
 * - `null` when no active 1-hop or 2-hop path exists.
 */
export function resolveSwapRoute(
  pairs: readonly SwapPair[],
  fromAsset: string,
  toAsset: string,
  hubAsset = SWAP_HUB_ASSET,
): string[] | null {
  const fromNorm = fromAsset.trim().toUpperCase();
  const toNorm = toAsset.trim().toUpperCase();
  const hubNorm = hubAsset.trim().toUpperCase();
  if (!fromNorm || !toNorm || fromNorm === toNorm) return null;

  if (hasActivePair(pairs, fromAsset, toAsset)) {
    return [fromAsset, toAsset];
  }

  if (
    hubNorm &&
    fromNorm !== hubNorm &&
    toNorm !== hubNorm &&
    hasActivePair(pairs, fromAsset, hubAsset) &&
    hasActivePair(pairs, hubAsset, toAsset)
  ) {
    let canonicalHub = hubAsset;
    for (const pair of pairs) {
      if (!pair.active) continue;
      if (pair.fromAsset.symbol.trim().toUpperCase() === hubNorm) {
        canonicalHub = pair.fromAsset.symbol;
        break;
      }
      if (pair.toAsset.symbol.trim().toUpperCase() === hubNorm) {
        canonicalHub = pair.toAsset.symbol;
        break;
      }
    }
    return [fromAsset, canonicalHub, toAsset];
  }

  return null;
}

/**
 * Check whether an active direct 1-hop pair or 2-hop cross-asset route through `USDCx`
 * exists between assets `a` and `b`.
 */
export function hasSwapRoute(
  pairs: readonly SwapPair[],
  a: string,
  b: string,
  hubAsset = SWAP_HUB_ASSET,
): boolean {
  return resolveSwapRoute(pairs, a, b, hubAsset) !== null;
}

/**
 * Find the first valid paired counterpart asset for `asset` among active pairs,
 * preferring symbols listed in `preferred` order.
 */
export function findValidCounterpartAsset(
  pairs: readonly SwapPair[],
  asset: string,
  preferred: readonly string[] = ["USDCx", "CC"],
): string | null {
  const assetNorm = asset.trim().toUpperCase();
  if (!assetNorm) return null;

  const counterparts: string[] = [];
  const seen = new Set<string>();
  for (const pair of pairs) {
    if (!pair.active) continue;
    const from = pair.fromAsset.symbol;
    const to = pair.toAsset.symbol;
    const fromNorm = from.trim().toUpperCase();
    const toNorm = to.trim().toUpperCase();
    let candidate: string | null = null;
    if (fromNorm === assetNorm && toNorm !== assetNorm) {
      candidate = to;
    } else if (toNorm === assetNorm && fromNorm !== assetNorm) {
      candidate = from;
    }
    if (candidate) {
      const candNorm = candidate.trim().toUpperCase();
      if (!seen.has(candNorm)) {
        seen.add(candNorm);
        counterparts.push(candidate);
      }
    }
  }

  if (counterparts.length === 0) return null;
  for (const pref of preferred) {
    const prefNorm = pref.trim().toUpperCase();
    const match = counterparts.find((c) => c.trim().toUpperCase() === prefNorm);
    if (match) return match;
  }
  return counterparts[0] ?? null;
}

/**
 * Extract a baseAsset (uppercase) -> USD price map from `/v2/markets` summaries
 * for markets quoted in a USD stablecoin (USDCx, USDC, USDT, USD).
 */
export function extractMarketUsdPrices(markets: readonly MarketSummary[]): Record<string, number> {
  const prices: Record<string, number> = {};
  const fromSpot = new Set<string>();

  for (const market of markets) {
    const info =
      market && typeof market.info === "object" && market.info !== null
        ? (market.info as Record<string, unknown>)
        : null;
    const baseRaw =
      (typeof market.base === "string" && market.base.trim()) ||
      (info && typeof info.baseAsset === "string" && info.baseAsset.trim()) ||
      "";
    const quoteRaw =
      (typeof market.quote === "string" && market.quote.trim()) ||
      (info && typeof info.quoteAsset === "string" && info.quoteAsset.trim()) ||
      "";
    if (!baseRaw || !quoteRaw || !isUsdStablecoin(quoteRaw)) continue;

    const baseUpper = baseRaw.toUpperCase();
    const bid =
      parsePositiveNumber(market.bid ?? market.bestBid ?? info?.bid ?? info?.bestBid) ?? null;
    const ask =
      parsePositiveNumber(market.ask ?? market.bestAsk ?? info?.ask ?? info?.bestAsk) ?? null;
    const midFromBook = bid !== null && ask !== null ? (bid + ask) / 2 : null;
    const price =
      parsePositiveNumber(
        market.mid ??
          market.midPrice ??
          market.last ??
          market.lastPrice ??
          market.markPrice ??
          market.price ??
          market.indexPrice ??
          info?.mid ??
          info?.midPrice ??
          info?.last ??
          info?.lastPrice ??
          info?.markPrice ??
          info?.price ??
          info?.indexPrice ??
          info?.referencePrice,
      ) ??
      midFromBook ??
      bid ??
      ask;

    if (price === null) continue;

    const marketId =
      typeof market.id === "string" && market.id.trim().length > 0
        ? market.id.trim()
        : market.symbol;
    const isSpot =
      market.spot === true || market.type === "spot" || marketId.toUpperCase().endsWith("-SPOT");

    if (isSpot || !fromSpot.has(baseUpper)) {
      prices[baseUpper] = price;
      if (isSpot) fromSpot.add(baseUpper);
    }
  }

  return prices;
}

/**
 * Filter token options by symbol or display name (case-insensitive).
 */
export function filterTokenOptions(
  options: readonly string[],
  query: string,
  assetNames?: Readonly<Record<string, string>>,
): string[] {
  const q = query.trim().toLowerCase();
  if (!q) return [...options];
  return options.filter((sym) => {
    const name = getTokenDisplayName(sym, assetNames?.[sym]).toLowerCase();
    return sym.toLowerCase().includes(q) || name.includes(q);
  });
}

function normalizeMarketKey(raw: string): string {
  return raw.trim().toUpperCase().replace(/[/_]/g, "-");
}

function parsePositiveNumber(value: unknown): number | null {
  if (typeof value === "number") {
    return Number.isFinite(value) && value > 0 ? value : null;
  }
  if (typeof value === "string" && value.trim().length > 0) {
    const n = Number(value);
    return Number.isFinite(n) && n > 0 ? n : null;
  }
  return null;
}

interface BookLevel {
  price: number;
  size: number;
}

function parseBookLevels(side: unknown): BookLevel[] {
  if (!Array.isArray(side) || side.length === 0) return [];
  const levels: BookLevel[] = [];
  for (const entry of side) {
    let price: number | null = null;
    let size: number | null = null;
    if (Array.isArray(entry) && entry.length >= 2) {
      price = parsePositiveNumber(entry[0]);
      size = parsePositiveNumber(entry[1]);
    } else if (entry && typeof entry === "object") {
      const rec = entry as Record<string, unknown>;
      price = parsePositiveNumber(rec.price ?? rec.px ?? rec.p);
      size = parsePositiveNumber(rec.size ?? rec.qty ?? rec.quantity ?? rec.amount ?? rec.s);
    }
    if (price !== null && size !== null) {
      levels.push({ price, size });
    }
  }
  return levels;
}

function extractBookTopPrice(side: unknown): number | null {
  if (!Array.isArray(side) || side.length === 0) return null;
  const first = side[0];
  if (Array.isArray(first) && first.length > 0) {
    return parsePositiveNumber(first[0]);
  }
  if (first && typeof first === "object") {
    const rec = first as Record<string, unknown>;
    return parsePositiveNumber(rec.price ?? rec.px ?? rec.p);
  }
  return null;
}

function walkOrderBook(
  levels: readonly BookLevel[],
  fromAmount: number,
  inverted: boolean,
):
  | { insufficientLiquidity: true }
  | { insufficientLiquidity: false; rate: number; priceImpactBps: number } {
  if (levels.length === 0 || !Number.isFinite(fromAmount) || fromAmount <= 0) {
    return { insufficientLiquidity: true };
  }
  const topPrice = levels[0].price;

  if (!inverted) {
    let remainingBase = fromAmount;
    let grossQuote = 0;
    for (const level of levels) {
      const take = Math.min(remainingBase, level.size);
      grossQuote += take * level.price;
      remainingBase -= take;
      if (remainingBase <= 1e-12) break;
    }
    if (remainingBase > 1e-12) {
      return { insufficientLiquidity: true };
    }
    const vwapPrice = grossQuote / fromAmount;
    const priceImpactBps = Math.max(0, Math.round(((topPrice - vwapPrice) / topPrice) * 10_000));
    return {
      insufficientLiquidity: false,
      rate: vwapPrice,
      priceImpactBps,
    };
  }

  let remainingQuote = fromAmount;
  let filledBase = 0;
  for (const level of levels) {
    const levelQuote = level.price * level.size;
    if (remainingQuote <= levelQuote) {
      filledBase += remainingQuote / level.price;
      remainingQuote = 0;
      break;
    }
    filledBase += level.size;
    remainingQuote -= levelQuote;
  }
  if (remainingQuote > 1e-12 || filledBase <= 0) {
    return { insufficientLiquidity: true };
  }
  const vwapRate = filledBase / fromAmount;
  const avgAskPrice = fromAmount / filledBase;
  const priceImpactBps = Math.max(0, Math.round(((avgAskPrice - topPrice) / topPrice) * 10_000));
  return {
    insufficientLiquidity: false,
    rate: vwapRate,
    priceImpactBps,
  };
}

function formatLiveDecimal(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return "0";
  if (value >= 1) {
    const rounded = Number(value.toFixed(4));
    return rounded.toString();
  }
  return Number(value.toPrecision(6)).toString();
}

function lookupWalletBalance(
  balances: Readonly<Record<string, string>> | null,
  asset: string,
): string | null {
  if (balances === null) return null;
  if (Object.hasOwn(balances, asset)) {
    return balances[asset] ?? "0";
  }
  const target = asset.trim().toUpperCase();
  for (const [key, value] of Object.entries(balances)) {
    if (key.trim().toUpperCase() === target) {
      return value ?? "0";
    }
  }
  return "0";
}

export function formatWalletBalance(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "0";
  const num = Number(trimmed);
  if (!Number.isFinite(num) || num <= 0) return "0";
  if (/^\d+(?:\.\d+)?$/.test(trimmed)) {
    const [wholeRaw, fracRaw = ""] = trimmed.split(".");
    const whole = wholeRaw.replace(/^0+(?=\d)/, "") || "0";
    // Always preserve full positive precision (up to 10 Canton decimals) so small
    // non-zero balances like 0.058, 0.0045, or 0.00000045 never display as "0".
    const frac = fracRaw.slice(0, 10).replace(/0+$/, "");
    if (frac) return `${whole}.${frac}`;
    if (whole !== "0") return whole;
    const fullFrac = fracRaw.replace(/0+$/, "");
    return fullFrac ? `0.${fullFrac}` : "0";
  }
  const fixed = num.toFixed(10).replace(/\.?0+$/, "");
  if (fixed && fixed !== "0") return fixed;
  return num.toFixed(18).replace(/\.?0+$/, "") || trimmed;
}

export interface ResolvedSpotMarket {
  marketId: string;
  inverted: boolean;
}

/**
 * Resolve the canonical Edel Spot market ID and quote direction for a swap pair.
 */
export function resolveSpotMarketForPair(
  fromAsset: string,
  toAsset: string,
  markets: readonly MarketSummary[] = [],
): ResolvedSpotMarket {
  const fromUpper = fromAsset.trim().toUpperCase();
  const toUpper = toAsset.trim().toUpperCase();

  let fallbackMatch: ResolvedSpotMarket | null = null;
  for (const market of markets) {
    const base = typeof market.base === "string" ? market.base.trim().toUpperCase() : "";
    const quote = typeof market.quote === "string" ? market.quote.trim().toUpperCase() : "";
    const marketId =
      typeof market.id === "string" && market.id.trim().length > 0
        ? market.id.trim()
        : market.symbol.replace(/\//g, "-");
    const isSpot =
      market.spot === true || market.type === "spot" || marketId.toUpperCase().endsWith("-SPOT");

    if (base === fromUpper && quote === toUpper) {
      if (isSpot) return { marketId, inverted: false };
      if (!fallbackMatch) fallbackMatch = { marketId, inverted: false };
    }
    if (base === toUpper && quote === fromUpper) {
      if (isSpot) return { marketId, inverted: true };
      if (!fallbackMatch) fallbackMatch = { marketId, inverted: true };
    }
  }
  if (fallbackMatch) return fallbackMatch;

  if (fromUpper === "USDCX") {
    return { marketId: `${toAsset}-${fromAsset}`, inverted: true };
  }
  return { marketId: `${fromAsset}-${toAsset}`, inverted: false };
}

const LIVE_PRICE_CHANNELS = new Set([
  "market.ticker",
  "market.book",
  "market.orderbook",
  "market.price",
  "markets.prices",
  "swap.quote",
]);

export interface LiveMarketTick {
  rate: number;
  priceImpactBps?: number;
  insufficientLiquidity?: boolean;
}

/**
 * Extract a live execution tick (`toAsset` per 1 `fromAsset`, plus depth-weighted
 * `priceImpactBps` when `fromAmount` is provided on `market.book` frames) from an
 * `edel-realtime` WebSocket frame (`market.book`, `market.ticker`, or `swap.quote`).
 */
export function extractLiveBookQuoteFromFrame(
  frame: unknown,
  fromAsset: string,
  toAsset: string,
  marketId: string,
  inverted: boolean,
  fromAmount?: number,
): LiveMarketTick | null {
  if (!frame || typeof frame !== "object") return null;
  const record = frame as Record<string, unknown>;
  const channel = typeof record.channel === "string" ? record.channel : undefined;
  if (channel && !LIVE_PRICE_CHANNELS.has(channel)) {
    return null;
  }

  const payload =
    record.payload && typeof record.payload === "object"
      ? (record.payload as Record<string, unknown>)
      : record.data && typeof record.data === "object"
        ? (record.data as Record<string, unknown>)
        : record;

  // Direct swap.quote channel frame
  if (channel === "swap.quote" || (payload.fromAsset && payload.toAsset && payload.rate)) {
    const frameFrom = typeof payload.fromAsset === "string" ? payload.fromAsset.toUpperCase() : "";
    const frameTo = typeof payload.toAsset === "string" ? payload.toAsset.toUpperCase() : "";
    if (
      (!frameFrom || frameFrom === fromAsset.toUpperCase()) &&
      (!frameTo || frameTo === toAsset.toUpperCase())
    ) {
      const directRate = parsePositiveNumber(payload.rate);
      if (directRate !== null) return { rate: directRate };
    }
  }

  // Verify market identity if present on frame or payload
  const expectedKey = normalizeMarketKey(marketId);
  const frameMarketRaw =
    (typeof record.market_id === "string" && record.market_id) ||
    (typeof record.marketId === "string" && record.marketId) ||
    (typeof payload.market_id === "string" && payload.market_id) ||
    (typeof payload.marketId === "string" && payload.marketId) ||
    (typeof payload.symbol === "string" && payload.symbol) ||
    "";
  if (frameMarketRaw && normalizeMarketKey(frameMarketRaw) !== expectedKey) {
    return null;
  }

  // Depth-weighted orderbook walk for market.book / market.orderbook frames
  const hasBookArrays = Array.isArray(payload.bids) || Array.isArray(payload.asks);
  if (hasBookArrays || channel === "market.book" || channel === "market.orderbook") {
    const sideRaw = inverted ? payload.asks : payload.bids;
    const levels = parseBookLevels(sideRaw);
    if (levels.length === 0) {
      // Ignore empty sides (e.g. partial/initial WS hydration before full book snapshot)
      return null;
    }
    if (fromAmount !== undefined && Number.isFinite(fromAmount) && fromAmount > 0) {
      const walked = walkOrderBook(levels, fromAmount, inverted);
      if (walked.insufficientLiquidity) {
        return { rate: 0, insufficientLiquidity: true };
      }
      return {
        rate: walked.rate,
        priceImpactBps: walked.priceImpactBps,
        insufficientLiquidity: false,
      };
    }
    const topPrice = levels[0]?.price ?? extractBookTopPrice(sideRaw);
    if (topPrice === null) return null;
    const rate = inverted ? 1 / topPrice : topPrice;
    return Number.isFinite(rate) && rate > 0 ? { rate, priceImpactBps: 0 } : null;
  }

  const bestBid =
    parsePositiveNumber(payload.bid ?? payload.bestBid ?? payload.best_bid) ??
    extractBookTopPrice(payload.bids);
  const bestAsk =
    parsePositiveNumber(payload.ask ?? payload.bestAsk ?? payload.best_ask) ??
    extractBookTopPrice(payload.asks);
  const mid =
    parsePositiveNumber(payload.mid ?? payload.midPrice ?? payload.mid_price) ??
    (bestBid !== null && bestAsk !== null ? (bestBid + bestAsk) / 2 : null);
  const last = parsePositiveNumber(
    payload.last ?? payload.lastPrice ?? payload.last_price ?? payload.price ?? payload.markPrice,
  );

  const spotPrice = inverted
    ? (bestAsk ?? mid ?? last ?? bestBid)
    : (bestBid ?? mid ?? last ?? bestAsk);
  if (spotPrice === null) return null;

  const rate = inverted ? 1 / spotPrice : spotPrice;
  return Number.isFinite(rate) && rate > 0 ? { rate } : null;
}

/**
 * Extract a live execution rate (`toAsset` per 1 `fromAsset`) from an
 * `edel-realtime` WebSocket frame (`market.book`, `market.ticker`, or `swap.quote`).
 */
export function extractLivePriceFromFrame(
  frame: unknown,
  fromAsset: string,
  toAsset: string,
  marketId: string,
  inverted: boolean,
  fromAmount?: number,
): number | null {
  const tick = extractLiveBookQuoteFromFrame(
    frame,
    fromAsset,
    toAsset,
    marketId,
    inverted,
    fromAmount,
  );
  if (!tick || tick.insufficientLiquidity || !Number.isFinite(tick.rate) || tick.rate <= 0) {
    return null;
  }
  return tick.rate;
}

/**
 * Extract a live mid / reference rate (`toAsset` per 1 `fromAsset`) from an
 * `edel-realtime` WebSocket frame for USD valuation display, independent of
 * orderbook depth or minimum swap size.
 */
export function extractLiveMidPriceFromFrame(
  frame: unknown,
  fromAsset: string,
  toAsset: string,
  marketId: string,
  inverted: boolean,
): number | null {
  if (!frame || typeof frame !== "object") return null;
  const record = frame as Record<string, unknown>;
  const channel = typeof record.channel === "string" ? record.channel : undefined;
  if (channel && !LIVE_PRICE_CHANNELS.has(channel)) {
    return null;
  }

  const payload =
    record.payload && typeof record.payload === "object"
      ? (record.payload as Record<string, unknown>)
      : record.data && typeof record.data === "object"
        ? (record.data as Record<string, unknown>)
        : record;

  const expectedKey = normalizeMarketKey(marketId);
  const frameMarketRaw =
    (typeof record.market_id === "string" && record.market_id) ||
    (typeof record.marketId === "string" && record.marketId) ||
    (typeof payload.market_id === "string" && payload.market_id) ||
    (typeof payload.marketId === "string" && payload.marketId) ||
    (typeof payload.symbol === "string" && payload.symbol) ||
    "";
  if (frameMarketRaw && normalizeMarketKey(frameMarketRaw) !== expectedKey) {
    return null;
  }

  if (Array.isArray(payload.bids) || Array.isArray(payload.asks)) {
    const bestBid = extractBookTopPrice(payload.bids);
    const bestAsk = extractBookTopPrice(payload.asks);
    const mid =
      bestBid !== null && bestAsk !== null
        ? (bestBid + bestAsk) / 2
        : inverted
          ? (bestAsk ?? bestBid)
          : (bestBid ?? bestAsk);
    if (mid !== null && Number.isFinite(mid) && mid > 0) {
      const rate = inverted ? 1 / mid : mid;
      return Number.isFinite(rate) && rate > 0 ? rate : null;
    }
  }

  return extractLivePriceFromFrame(frame, fromAsset, toAsset, marketId, inverted);
}

/**
 * Resolve the asset symbol in which a quote's fee amounts (Edel RFQ fee,
 * integrator markup, and network fee) are denominated. Prefers
 * `quote.fees.feeAsset`, then `quote.fees.networkFeeAsset`, falling back to
 * `quote.toAsset` only when both are absent.
 */
export function resolveQuoteFeeAsset(quote: SwapQuote): string {
  const feeAsset = quote.fees.feeAsset?.trim();
  if (feeAsset) return feeAsset;
  const networkFeeAsset = quote.fees.networkFeeAsset?.trim();
  if (networkFeeAsset) return networkFeeAsset;
  return quote.toAsset;
}

/**
 * Recalculate a browsing `SwapQuote` in place when a live WebSocket price tick arrives,
 * deducting RFQ fee, integrator fee, and network fee accurately while keeping displayed
 * fee amounts denominated in `feeAsset`.
 */
export function recalculateQuoteWithLiveRate(
  quote: SwapQuote,
  liveRate: number,
  maxSlippageBps: number,
  livePriceImpactBps?: number,
): SwapQuote {
  const fromNum = Number(quote.fromAmount);
  if (!Number.isFinite(liveRate) || liveRate <= 0 || !Number.isFinite(fromNum) || fromNum <= 0) {
    return quote;
  }

  const grossOut = fromNum * liveRate;
  const edelRfqFeeInToAsset =
    quote.fees.edelRfqFeeBps > 0 ? grossOut * (quote.fees.edelRfqFeeBps / 10_000) : 0;
  const integratorFeeInToAsset =
    quote.fees.integratorFeeBps > 0 ? grossOut * (quote.fees.integratorFeeBps / 10_000) : 0;

  const rawNetworkFee = Number(quote.fees.networkFeeAmount);
  const feeAssetUpper = resolveQuoteFeeAsset(quote).trim().toUpperCase();
  const networkFeeAssetUpper = (quote.fees.networkFeeAsset?.trim() || feeAssetUpper).toUpperCase();
  const toAssetUpper = quote.toAsset.trim().toUpperCase();
  const fromAssetUpper = quote.fromAsset.trim().toUpperCase();
  let networkFeeInToAsset = 0;
  if (Number.isFinite(rawNetworkFee) && rawNetworkFee > 0) {
    if (networkFeeAssetUpper === toAssetUpper) {
      networkFeeInToAsset = rawNetworkFee;
    } else if (networkFeeAssetUpper === fromAssetUpper) {
      networkFeeInToAsset = rawNetworkFee * liveRate;
    }
  }

  const netOut = Math.max(
    0,
    grossOut - edelRfqFeeInToAsset - integratorFeeInToAsset - networkFeeInToAsset,
  );
  const minReceivedNum = netOut * (1 - maxSlippageBps / 10_000);

  const prevMinReceived = Number(quote.minReceived);
  const scale =
    Number.isFinite(prevMinReceived) && prevMinReceived > 0
      ? minReceivedNum / prevMinReceived
      : null;

  let nextMinAmountOutAtoms = quote.minAmountOutAtoms;
  if (scale !== null && quote.minAmountOutAtoms && /^\d+$/.test(quote.minAmountOutAtoms)) {
    const scaledAtoms = Math.max(0, Math.floor(Number(quote.minAmountOutAtoms) * scale));
    if (Number.isFinite(scaledAtoms)) {
      nextMinAmountOutAtoms = String(scaledAtoms);
    }
  }

  // Keep Edel RFQ fee and integrator markup denominated in feeAsset:
  // scale against grossOut when feeAsset is toAsset, against fromNum when
  // feeAsset is fromAsset, and preserve server-quoted amounts for multi-hop
  // swaps whose feeAsset (e.g. USDCx) is neither leg endpoint.
  let edelRfqFeeAmount = quote.fees.edelRfqFeeAmount;
  let integratorFeeAmount = quote.fees.integratorFeeAmount;
  if (feeAssetUpper === toAssetUpper) {
    if (quote.fees.edelRfqFeeBps > 0) {
      edelRfqFeeAmount = formatLiveDecimal(edelRfqFeeInToAsset);
    }
    if (quote.fees.integratorFeeBps > 0) {
      integratorFeeAmount = formatLiveDecimal(integratorFeeInToAsset);
    }
  } else if (feeAssetUpper === fromAssetUpper) {
    if (quote.fees.edelRfqFeeBps > 0) {
      edelRfqFeeAmount = formatLiveDecimal(fromNum * (quote.fees.edelRfqFeeBps / 10_000));
    }
    if (quote.fees.integratorFeeBps > 0) {
      integratorFeeAmount = formatLiveDecimal(fromNum * (quote.fees.integratorFeeBps / 10_000));
    }
  }

  return {
    ...quote,
    rate: formatLiveDecimal(liveRate),
    toAmount: formatLiveDecimal(netOut),
    minReceived: formatLiveDecimal(minReceivedNum),
    minAmountOutAtoms: nextMinAmountOutAtoms,
    priceImpactBps: livePriceImpactBps !== undefined ? livePriceImpactBps : quote.priceImpactBps,
    fees: {
      ...quote.fees,
      edelRfqFeeAmount,
      integratorFeeAmount,
    },
  };
}

interface TokenPickerButtonProps {
  ariaLabel: string;
  value: string;
  open: boolean;
  logoUrls?: Readonly<Record<string, string>>;
  onToggle: () => void;
  testId: string;
}

function TokenPickerButton({
  ariaLabel,
  value,
  open,
  logoUrls,
  onToggle,
  testId,
}: TokenPickerButtonProps) {
  return (
    <div className="edel-sw-token-picker" data-testid={testId}>
      <button
        type="button"
        className="edel-sw-token-trigger"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        data-selected-asset={value}
        onClick={onToggle}
      >
        <TokenOnChainLogo
          symbol={value}
          size={24}
          className="edel-sw-token-icon"
          logoUrl={logoUrls?.[value]}
        />
        <span className="edel-sw-token-symbol">{value}</span>
        <svg
          width="14"
          height="14"
          viewBox="0 0 16 16"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="edel-sw-token-chevron"
          aria-hidden="true"
          focusable="false"
        >
          <path
            d="M4 6L8 10L12 6"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
    </div>
  );
}

interface TokenDropdownProps {
  ariaLabel: string;
  value: string;
  options: readonly string[];
  assetNames?: Readonly<Record<string, string>>;
  logoUrls?: Readonly<Record<string, string>>;
  onSelect: (next: string) => void;
  onClose: () => void;
  testId: string;
  placement?: "down" | "up";
}

function TokenDropdown({
  ariaLabel,
  value,
  options,
  assetNames,
  logoUrls,
  onSelect,
  onClose,
  testId,
  placement = "down",
}: TokenDropdownProps) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const filtered = useMemo(
    () => filterTokenOptions(options, query, assetNames),
    [options, query, assetNames],
  );

  return (
    <div
      className="edel-sw-token-menu"
      role="listbox"
      aria-label={ariaLabel}
      data-testid={testId}
      data-placement={placement}
    >
      <div className="edel-sw-token-search">
        <svg
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          focusable="false"
        >
          <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
          <path
            d="M20 20L16.65 16.65"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
        <input
          ref={inputRef}
          type="search"
          placeholder="Search token..."
          aria-label="Search token"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              e.stopPropagation();
              onClose();
            }
          }}
        />
      </div>

      <div className="edel-sw-token-list">
        {filtered.length === 0 ? (
          <div className="edel-sw-token-empty">No tokens matching &ldquo;{query.trim()}&rdquo;</div>
        ) : (
          filtered.map((sym) => {
            const selected = sym === value;
            const displayName = getTokenDisplayName(sym, assetNames?.[sym]);
            return (
              <button
                key={sym}
                type="button"
                role="option"
                aria-selected={selected}
                className="edel-sw-token-option"
                data-token-option={sym}
                onClick={() => {
                  onSelect(sym);
                  onClose();
                }}
              >
                <TokenOnChainLogo
                  symbol={sym}
                  size={28}
                  className="edel-sw-token-icon"
                  logoUrl={logoUrls?.[sym]}
                />
                <span className="edel-sw-token-option-text">
                  <strong>{sym}</strong>
                  <span>{displayName}</span>
                </span>
                <span className="edel-sw-token-option-aside">Canton</span>
                <span className="edel-sw-token-check" aria-hidden="true">
                  {selected ? (
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      aria-hidden="true"
                      focusable="false"
                    >
                      <path
                        d="M5 13L9.5 17.5L19 7.5"
                        stroke="currentColor"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  ) : null}
                </span>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}

export const WALLET_PERSISTENCE_KEY_PREFIX = "edel-swap:last-wallet:";

export interface PersistedWalletConnection {
  readonly adapterId: string;
  readonly adapterName: string;
  readonly partyId: string;
  readonly network: EdelNetwork;
}

export function getWalletPersistenceKey(network: EdelNetwork): string {
  return `${WALLET_PERSISTENCE_KEY_PREFIX}${network}`;
}

function getSafeLocalStorage(): Storage | null {
  try {
    if (typeof globalThis === "undefined") return null;
    const storage = (globalThis as { localStorage?: Storage }).localStorage;
    if (!storage || typeof storage.getItem !== "function") return null;
    return storage;
  } catch {
    return null;
  }
}

function readPersistedWalletConnection(network: EdelNetwork): PersistedWalletConnection | null {
  const storage = getSafeLocalStorage();
  if (!storage) return null;
  const key = getWalletPersistenceKey(network);
  try {
    const raw = storage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PersistedWalletConnection> | null;
    if (
      !parsed ||
      typeof parsed !== "object" ||
      typeof parsed.adapterId !== "string" ||
      !parsed.adapterId.trim() ||
      typeof parsed.partyId !== "string" ||
      !parsed.partyId.trim() ||
      parsed.network !== network
    ) {
      storage.removeItem(key);
      return null;
    }
    return {
      adapterId: parsed.adapterId.trim(),
      adapterName:
        typeof parsed.adapterName === "string" && parsed.adapterName.trim()
          ? parsed.adapterName.trim()
          : parsed.adapterId.trim(),
      partyId: parsed.partyId.trim(),
      network,
    };
  } catch {
    try {
      storage.removeItem(key);
    } catch {
      // Ignore storage removal errors in restricted environments
    }
    return null;
  }
}

function writePersistedWalletConnection(
  network: EdelNetwork,
  record: PersistedWalletConnection,
): void {
  const storage = getSafeLocalStorage();
  if (!storage) return;
  try {
    storage.setItem(getWalletPersistenceKey(network), JSON.stringify(record));
  } catch {
    // Ignore storage write errors (private browsing, quota exceeded, SSR)
  }
}

function clearPersistedWalletConnection(network: EdelNetwork): void {
  const storage = getSafeLocalStorage();
  if (!storage) return;
  try {
    storage.removeItem(getWalletPersistenceKey(network));
  } catch {
    // Ignore storage removal errors in restricted environments
  }
}

/**
 * Canonical deduplication family key for Canton wallet adapters so aliases such as
 * "Supa Wallet" and "Supanova" (or `SupaWalletAdapter` instances) never appear twice.
 */
export function getWalletAdapterFamilyKey(adapter: SwapWidgetWalletAdapter): string {
  const lower = adapter.name.trim().toLowerCase();
  if (
    lower === "supanova" ||
    lower === "supa wallet" ||
    lower === "supa" ||
    lower.includes("supanova") ||
    lower.includes("supa wallet") ||
    "supanovaOptions" in adapter ||
    ("wallet" in adapter &&
      typeof (adapter as { getIncomingTransfers?: unknown }).getIncomingTransfers === "function")
  ) {
    return "supanova";
  }
  if (lower === "loop" || lower === "loop wallet") {
    return "loop";
  }
  return lower;
}

/**
 * Resolve and deduplicate the wallet adapters shown in the Connect Wallet sheet.
 * Ensures built-in Supanova and host-provided Supanova / Supa Wallet adapters
 * collapse into a single entry rather than showing duplicate wallet rows.
 */
export function resolveAvailableWalletAdapters(params: {
  readonly defaultSupaAdapter: SwapWidgetWalletAdapter;
  readonly defaultLoopAdapter: SwapWidgetWalletAdapter;
  readonly walletAdapter?: SwapWidgetWalletAdapter;
  readonly walletAdapters?: readonly SwapWidgetWalletAdapter[];
  readonly replaceBuiltInAdapters?: boolean;
}): readonly SwapWidgetWalletAdapter[] {
  const {
    defaultSupaAdapter,
    defaultLoopAdapter,
    walletAdapter,
    walletAdapters,
    replaceBuiltInAdapters = false,
  } = params;

  const dedupeInsert = (
    list: SwapWidgetWalletAdapter[],
    candidate: SwapWidgetWalletAdapter,
  ): void => {
    const familyKey = getWalletAdapterFamilyKey(candidate);
    const idx = list.findIndex((a) => getWalletAdapterFamilyKey(a) === familyKey);
    if (idx >= 0) {
      list[idx] = candidate;
    } else {
      list.push(candidate);
    }
  };

  if (replaceBuiltInAdapters && walletAdapters && walletAdapters.length > 0) {
    const result: SwapWidgetWalletAdapter[] = [];
    for (const custom of walletAdapters) {
      dedupeInsert(result, custom);
    }
    return result;
  }

  const defaults: SwapWidgetWalletAdapter[] =
    walletAdapter && (!walletAdapters || walletAdapters.length === 0)
      ? getWalletAdapterFamilyKey(walletAdapter) === "loop"
        ? [defaultSupaAdapter, walletAdapter]
        : [walletAdapter, defaultLoopAdapter]
      : [defaultSupaAdapter, defaultLoopAdapter];

  if (!walletAdapters || walletAdapters.length === 0) {
    return defaults;
  }

  const merged: SwapWidgetWalletAdapter[] = [...defaults];
  for (const custom of walletAdapters) {
    dedupeInsert(merged, custom);
  }
  return merged;
}

function getWalletAdapterSubtitle(adapter: SwapWidgetWalletAdapter): string {
  const custom = adapter.subtitle?.trim();
  if (custom) return custom;
  const lower = adapter.name.toLowerCase();
  if (lower.includes("supa")) {
    return "Canton Wallet";
  }
  if (lower.includes("loop")) {
    return "Five North Canton Wallet";
  }
  return "Connect wallet";
}

function resolveWalletAdapterIconSrc(adapter: SwapWidgetWalletAdapter): string | null {
  const custom = adapter.icon?.trim();
  if (custom) {
    if (custom.startsWith("<svg")) {
      return `data:image/svg+xml;utf8,${encodeURIComponent(custom)}`;
    }
    if (
      custom.startsWith("data:image/") ||
      custom.startsWith("https://") ||
      custom.startsWith("http://") ||
      custom.startsWith("/")
    ) {
      return custom;
    }
  }
  const lower = adapter.name.toLowerCase();
  if (lower.includes("supa")) {
    return SUPA_WALLET_LOGO_DATA_URI;
  }
  if (lower.includes("loop")) {
    return LOOP_WALLET_LOGO_DATA_URI;
  }
  return null;
}

function WalletIcon({
  size = 16,
  className,
  testId,
}: {
  size?: number;
  className?: string;
  testId?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      data-testid={testId}
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M3.5 7.5C3.5 5.84315 4.84315 4.5 6.5 4.5H18C19.1046 4.5 20 5.39543 20 6.5V8.5H16.5C14.8431 8.5 13.5 9.84315 13.5 11.5V12.5C13.5 14.1569 14.8431 15.5 16.5 15.5H20V17.5C20 18.6046 19.1046 19.5 18 19.5H6.5C4.84315 19.5 3.5 18.1569 3.5 16.5V7.5Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M16.5 8.5H20.5V15.5H16.5C14.8431 15.5 13.5 14.1569 13.5 12.5V11.5C13.5 9.84315 14.8431 8.5 16.5 8.5Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <circle cx="16.75" cy="12" r="1.15" fill="currentColor" />
    </svg>
  );
}

function formatCompactSlippagePercent(bps: number): string {
  const pct = Number((bps / 100).toFixed(2));
  return `${pct}%`;
}

function SlidersIcon() {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M4 7H20M4 17H20" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
      <circle
        cx="9"
        cy="7"
        r="2.2"
        fill="var(--edel-sw-card-bg)"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <circle
        cx="15"
        cy="17"
        r="2.2"
        fill="var(--edel-sw-card-bg)"
        stroke="currentColor"
        strokeWidth="1.8"
      />
    </svg>
  );
}

interface SlippagePopoverProps {
  maxSlippageBps: number;
  customMode: boolean;
  customSlippageInput: string;
  onSelectPreset: (bps: number) => void;
  onCustomChange: (raw: string) => void;
  onFocusCustom: () => void;
  onClose: () => void;
  popoverRef: RefObject<HTMLDivElement | null>;
}

function SlippagePopover({
  maxSlippageBps,
  customMode,
  customSlippageInput,
  onSelectPreset,
  onCustomChange,
  onFocusCustom,
  onClose,
  popoverRef,
}: SlippagePopoverProps) {
  return (
    <div
      ref={popoverRef}
      className="edel-sw-slippage"
      role="dialog"
      aria-label="Slippage settings"
      data-testid="slippage-selector"
    >
      <div className="edel-sw-slippage-header">
        <span>Max slippage</span>
        <span className="edel-sw-slippage-header-right">
          <strong>{formatBps(maxSlippageBps)}</strong>
          <button
            type="button"
            className="edel-sw-slippage-close"
            aria-label="Close slippage settings"
            data-testid="slippage-close"
            onClick={onClose}
          >
            &times;
          </button>
        </span>
      </div>
      <p className="edel-sw-slippage-desc">
        Set how much the price can move before the swap is cancelled.
      </p>
      <fieldset className="edel-sw-slippage-pills" aria-label="Max slippage presets">
        {SLIPPAGE_PRESETS_BPS.map((bps) => {
          const isActive = !customMode && maxSlippageBps === bps;
          return (
            <button
              key={bps}
              type="button"
              className="edel-sw-pill"
              data-slippage-bps={bps}
              data-active={isActive ? "true" : "false"}
              aria-pressed={isActive}
              onClick={() => onSelectPreset(bps)}
            >
              {formatPresetPercent(bps)}
            </button>
          );
        })}
        <div className="edel-sw-custom-wrap" data-active={customMode ? "true" : "false"}>
          <input
            aria-label="Custom slippage percent"
            className="edel-sw-custom-input"
            inputMode="decimal"
            placeholder="Custom"
            value={customSlippageInput}
            onFocus={onFocusCustom}
            onChange={(e) => onCustomChange(e.target.value)}
          />
          <span className="edel-sw-custom-suffix">%</span>
        </div>
      </fieldset>
    </div>
  );
}

function isEventInsideElement(event: Event, element: HTMLElement | null): boolean {
  if (!element) return false;
  const path = typeof event.composedPath === "function" ? event.composedPath() : [];
  if (path.length > 0) return path.includes(element);
  return Boolean(event.target && element.contains(event.target as Node));
}

function ChevronDownIcon({ className }: { className?: string }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M4 6L8 10L12 6"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ViewReceiptButton({
  swapId,
  onViewReceipt,
}: {
  swapId?: string;
  onViewReceipt?: (swapId: string) => void;
}) {
  if (!onViewReceipt || !swapId) return null;
  return (
    <button
      type="button"
      className="edel-sw-ghost-btn"
      data-testid="swap-view-receipt-btn"
      onClick={() => onViewReceipt(swapId)}
    >
      View receipt
    </button>
  );
}

interface QuoteCountdownState {
  showFirmCountdown: boolean;
  firmQuoteExpired: boolean;
  remainingSec: number;
  orderTerminal: boolean;
  ttlPercent: number;
}

interface QuoteSummarySectionProps {
  quote: SwapQuote | null;
  loadingQuote: boolean;
  quoteError: string | null;
  detailsOpen: boolean;
  onToggleDetails: () => void;
  countdown: QuoteCountdownState;
  isSelfPreapprovalRequired: boolean;
  toAsset: string;
}

function QuoteSummarySection({
  quote,
  loadingQuote,
  quoteError,
  detailsOpen,
  onToggleDetails,
  countdown,
  isSelfPreapprovalRequired,
  toAsset,
}: QuoteSummarySectionProps) {
  const { showFirmCountdown, firmQuoteExpired, remainingSec, orderTerminal, ttlPercent } =
    countdown;
  if (!quote) {
    if (quoteError) return null;
    return (
      <div className="edel-sw-quote-empty" data-testid="quote-summary-empty">
        <div className="edel-sw-quote-toggle">
          <span className="edel-sw-quote-rate">
            {loadingQuote ? "Getting quote..." : "Exchange rate"}
          </span>
          <span className="edel-sw-quote-meta">
            <span className="edel-sw-quote-details-label">Quote details</span>
            <ChevronDownIcon className="edel-sw-quote-chevron" />
          </span>
        </div>
        <div className="edel-sw-quote-totals">
          <div className="edel-sw-total-row">
            <span>Total fees</span>
            <strong>&mdash;</strong>
          </div>
          <div className="edel-sw-total-row" data-emphasis="true">
            <span>Minimum received</span>
            <strong>&mdash;</strong>
          </div>
        </div>
      </div>
    );
  }

  const feeAsset = resolveQuoteFeeAsset(quote);
  const networkFeeAsset = quote.fees.networkFeeAsset || feeAsset;
  const totalFeesLabel = formatTotalSwapFees(quote.fees, quote.toAsset);

  return (
    <div
      className="edel-sw-quote"
      data-testid="quote-fee-breakdown"
      data-min-amount-out-atoms={quote.minAmountOutAtoms}
    >
      <button
        type="button"
        className="edel-sw-quote-toggle"
        aria-expanded={detailsOpen}
        data-testid="quote-details-toggle"
        onClick={onToggleDetails}
      >
        <span className="edel-sw-quote-rate">
          1 {quote.fromAsset} = {quote.rate} {quote.toAsset}
        </span>
        <span className="edel-sw-quote-meta">
          <span className="edel-sw-quote-gas" data-testid="quote-gas-fee">
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="edel-sw-gas-icon"
              data-testid="quote-gas-icon"
              aria-hidden="true"
              focusable="false"
            >
              <path
                d="M4 21V5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v16M2 21h15M7 7h5v4H7V7ZM15 11h1.5a1.5 1.5 0 0 1 1.5 1.5V16a1.5 1.5 0 0 0 3 0v-6.5l-2.5-2.5"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span>
              {quote.fees.networkFeeAmount} {networkFeeAsset}
            </span>
          </span>
          {showFirmCountdown ? (
            <span
              className="edel-sw-quote-ttl"
              data-testid="quote-ttl-countdown"
              data-expired={firmQuoteExpired ? "true" : undefined}
            >
              {firmQuoteExpired ? "Expired" : `${remainingSec}s`}
            </span>
          ) : (
            <span className="edel-sw-quote-live" data-testid="quote-live-badge">
              <span className="edel-sw-live-dot" aria-hidden="true" />
              <span>Live</span>
            </span>
          )}
          <span className="edel-sw-quote-details-label">Quote details</span>
          <ChevronDownIcon className="edel-sw-quote-chevron" />
        </span>
        {!orderTerminal && (
          <span className="edel-sw-ttl-bar" data-testid="quote-ttl-bar">
            <span className="edel-sw-ttl-fill" style={{ width: `${ttlPercent}%` }} />
          </span>
        )}
      </button>

      {!detailsOpen && isSelfPreapprovalRequired && (
        <div className="edel-sw-quote-preapproval-note" data-testid="quote-preapproval-fee-note">
          Includes one-time {toAsset} pre-approval
        </div>
      )}

      {detailsOpen && (
        <div className="edel-sw-fees" data-testid="quote-details-panel">
          <div className="edel-sw-fee-line">
            <span>Rate</span>
            <strong>
              1 {quote.fromAsset} = {quote.rate} {quote.toAsset}
            </strong>
          </div>
          <div className="edel-sw-fee-line" data-testid="quote-rfq-fee-row">
            <span>Edel RFQ fee ({formatBps(quote.fees.edelRfqFeeBps)})</span>
            <strong data-testid="quote-rfq-fee-value">
              {quote.fees.edelRfqFeeAmount} {feeAsset}
            </strong>
          </div>
          <div className="edel-sw-fee-line" data-testid="quote-network-fee-row">
            <span>Network fee</span>
            <strong data-testid="quote-network-fee-value">
              {quote.fees.networkFeeAmount} {networkFeeAsset}
            </strong>
          </div>
          {isSelfPreapprovalRequired && (
            <div className="edel-sw-fee-note" data-testid="quote-preapproval-fee-note">
              Includes one-time {toAsset} pre-approval
            </div>
          )}
          <div className="edel-sw-fee-line" data-testid="quote-integrator-fee-row">
            <span>Integrator markup ({formatBps(quote.fees.integratorFeeBps)})</span>
            <strong data-testid="quote-integrator-fee-value">
              {quote.fees.integratorFeeAmount} {feeAsset}
            </strong>
          </div>
          <div className="edel-sw-fee-line">
            <span>Price impact</span>
            <strong>{formatBps(quote.priceImpactBps)}</strong>
          </div>
          <div className="edel-sw-fee-line">
            <span>Min received</span>
            <strong>
              {quote.minReceived} {quote.toAsset}
            </strong>
          </div>
          {quote.minAmountOutAtoms !== undefined && (
            <div className="edel-sw-fee-line">
              <span>Min output (atoms)</span>
              <strong>{quote.minAmountOutAtoms}</strong>
            </div>
          )}
          {quote.estimatedSeconds !== undefined && (
            <div className="edel-sw-fee-line">
              <span>Estimated settlement</span>
              <strong>~{quote.estimatedSeconds}s</strong>
            </div>
          )}
          <div className="edel-sw-fee-line">
            <span>{showFirmCountdown ? "Quote expires in" : "Price feed"}</span>
            <strong>
              {showFirmCountdown ? (firmQuoteExpired ? "Expired" : `${remainingSec}s`) : "Live"}
            </strong>
          </div>
        </div>
      )}

      <div className="edel-sw-quote-totals" data-testid="quote-summary-totals">
        <div className="edel-sw-total-row">
          <span>Total fees</span>
          <strong data-testid="quote-total-fees">{totalFeesLabel}</strong>
        </div>
        <div className="edel-sw-total-row" data-emphasis="true">
          <span>Minimum received</span>
          <strong data-testid="quote-min-received">
            {quote.minReceived} {quote.toAsset}
          </strong>
        </div>
      </div>
    </div>
  );
}

export function ClassicWidget(props: EdelSwapWidgetProps) {
  const {
    businessId,
    integratorId,
    partnerId,
    theme = "dark",
    network = "mainnet",
    defaultFrom,
    defaultTo,
    defaultFromAsset,
    defaultToAsset,
    defaultMaxSlippageBps,
    recipientAddress = "",
    receiverPartyId,
    integratorFeeBps,
    ctaLabel,
    connectLabel,
    connectWalletLabel,
    spotPricesUrl,
    walletAdapter,
    walletAdapters,
    replaceBuiltInAdapters = false,
    supanovaProjectId,
    supanovaGatewayUrl,
    connectedPartyId,
    balanceRefreshTrigger = 0,
    onRequestConnect,
    onWalletConnect,
    onWalletDisconnect,
    client: providedClient,
    initialQuote = null,
    initialOrder = null,
    initialLogoUrls,
    onQuote,
    onSlippageChange,
    onSwapComplete,
    onOrderSubmitted,
    onOrderRecorded,
    onViewReceipt,
    onPairReversed,
    onSigningPrompt,
    onError,
    style,
  } = props;

  const effectiveBusinessId = businessId ?? integratorId ?? partnerId;
  const client = useMemo(
    () => providedClient ?? new EdelClient({ network }),
    [providedClient, network],
  );

  const initialSlippage = resolveInitialSlippageBps(defaultMaxSlippageBps);
  const isInitialPreset = (SLIPPAGE_PRESETS_BPS as readonly number[]).includes(initialSlippage);

  const [pairs, setPairs] = useState<SwapPair[]>([]);
  const [markets, setMarkets] = useState<MarketSummary[]>([]);
  const [logoUrls, setLogoUrls] = useState<Record<string, string>>(() => ({
    ...initialLogoUrls,
  }));
  const [fromAsset, setFromAsset] = useState<string>(defaultFrom ?? defaultFromAsset ?? "CC");
  const [toAsset, setToAsset] = useState<string>(defaultTo ?? defaultToAsset ?? "USDCx");
  const [fromAmount, setFromAmount] = useState<string>("100");
  const [debouncedFromAmount, setDebouncedFromAmount] = useState<string>("100");
  const [recipient] = useState<string>(recipientAddress);
  const [customReceiverPartyId, setCustomReceiverPartyId] = useState<string>(
    () => receiverPartyId?.trim() ?? "",
  );
  const [recipientEditorOpen, setRecipientEditorOpen] = useState<boolean>(false);
  const [recipientDraft, setRecipientDraft] = useState<string>("");
  const [recipientError, setRecipientError] = useState<string | null>(null);
  const [maxSlippageBps, setMaxSlippageBps] = useState<number>(initialSlippage);
  const [customMode, setCustomMode] = useState<boolean>(!isInitialPreset);
  const [customSlippageInput, setCustomSlippageInput] = useState<string>(
    isInitialPreset ? "" : (initialSlippage / 100).toFixed(2),
  );
  const [quote, setQuote] = useState<SwapQuote | null>(initialQuote);
  const [order, setOrder] = useState<SwapOrder | null>(initialOrder);
  const [loadingQuote, setLoadingQuote] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [submittingSigned, setSubmittingSigned] = useState<boolean>(false);
  const [quoteError, setQuoteError] = useState<string | null>(null);
  const [preapprovalRequiredAsset, setPreapprovalRequiredAsset] = useState<string | null>(null);
  const [enablingPreapproval, setEnablingPreapproval] = useState<boolean>(false);
  const [preapprovalReady, setPreapprovalReady] = useState<boolean>(false);
  const [completedPreapprovals, setCompletedPreapprovals] = useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const [walletError, setWalletError] = useState<{
    message: string;
    installUrl: string | null;
    installLabel: string;
  } | null>(null);
  const [remainingSec, setRemainingSec] = useState<number>(
    initialQuote?.ttlSeconds ?? DEFAULT_WIDGET_QUOTE_TTL_SECONDS,
  );
  const [openPicker, setOpenPicker] = useState<"from" | "to" | null>(null);
  const [slippageOpen, setSlippageOpen] = useState<boolean>(false);
  const [flipCount, setFlipCount] = useState<number>(0);
  const [detailsOpen, setDetailsOpen] = useState<boolean>(false);
  const [internalPartyId, setInternalPartyId] = useState<string | null>(null);
  const [connectingWallet, setConnectingWallet] = useState<boolean>(false);
  const [connectingAdapterName, setConnectingAdapterName] = useState<string | null>(null);
  const [walletSheetOpen, setWalletSheetOpen] = useState<boolean>(false);
  const [selectedAdapter, setSelectedAdapter] = useState<SwapWidgetWalletAdapter | null>(null);
  const [walletBalances, setWalletBalances] = useState<Record<string, string> | null>(null);
  const [balanceRefreshNonce, setBalanceRefreshNonce] = useState<number>(0);
  const [livePairMidRate, setLivePairMidRate] = useState<number | null>(null);
  const [spotTickerUsdPrices, setSpotTickerUsdPrices] = useState<Record<string, number>>({});
  const [cachedUsdPrices, setCachedUsdPrices] = useState<Record<string, number>>({});
  const [copiedTx, setCopiedTx] = useState<boolean>(false);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const walletSessionEpochRef = useRef<number>(0);
  const attemptedRestoreKeyRef = useRef<string | null>(null);
  const onWalletConnectRef = useRef(onWalletConnect);
  onWalletConnectRef.current = onWalletConnect;
  const onOrderRecordedRef = useRef(onOrderRecorded);
  onOrderRecordedRef.current = onOrderRecorded;
  const slippagePopoverRef = useRef<HTMLDivElement | null>(null);
  const slippageTriggerRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const defaultSupaAdapter = useMemo(
    () =>
      createSupaWalletAdapter({
        network,
        projectId: supanovaProjectId,
        gatewayUrl: supanovaGatewayUrl,
      }),
    [network, supanovaProjectId, supanovaGatewayUrl],
  );
  const defaultLoopAdapter = useMemo(() => createLoopWalletAdapter(), []);
  const availableAdapters = useMemo<readonly SwapWidgetWalletAdapter[]>(
    () =>
      resolveAvailableWalletAdapters({
        defaultSupaAdapter,
        defaultLoopAdapter,
        walletAdapter,
        walletAdapters,
        replaceBuiltInAdapters,
      }),
    [walletAdapters, walletAdapter, replaceBuiltInAdapters, defaultSupaAdapter, defaultLoopAdapter],
  );

  const effectiveAdapter = useMemo(() => {
    if (selectedAdapter && availableAdapters.includes(selectedAdapter)) {
      return selectedAdapter;
    }
    if (walletAdapter && availableAdapters.includes(walletAdapter)) {
      return walletAdapter;
    }
    return availableAdapters[0] ?? defaultSupaAdapter;
  }, [selectedAdapter, walletAdapter, availableAdapters, defaultSupaAdapter]);
  const walletName = effectiveAdapter.name || "Supanova";
  const activePartyId = connectedPartyId?.trim() || internalPartyId;
  const isWalletConnected = Boolean(activePartyId);
  const canDisconnectWallet = Boolean(
    activePartyId && (!connectedPartyId?.trim() || onWalletDisconnect),
  );
  const normalizedCustomReceiver = customReceiverPartyId.trim();
  const effectiveRecipientPartyId = normalizedCustomReceiver || activePartyId || "";
  const isCustomRecipient = Boolean(
    normalizedCustomReceiver && normalizedCustomReceiver !== (activePartyId?.trim() ?? ""),
  );
  const quoteSenderPartyId = activePartyId?.trim() || undefined;
  const quoteRecipientPartyId = effectiveRecipientPartyId.trim() || undefined;

  // Silently restore the last connected wallet session on mount without opening any popup
  useEffect(() => {
    if (connectedPartyId?.trim() || internalPartyId) {
      return;
    }
    const persisted = readPersistedWalletConnection(network);
    if (!persisted) {
      return;
    }
    const adapter =
      availableAdapters.find((a) => getWalletAdapterFamilyKey(a) === persisted.adapterId) ??
      availableAdapters.find((a) => a.name === persisted.adapterName);
    if (!adapter) {
      return;
    }
    const attemptKey = `${network}:${persisted.adapterId}:${adapter.name}`;
    if (attemptedRestoreKeyRef.current === attemptKey) {
      return;
    }
    attemptedRestoreKeyRef.current = attemptKey;

    if (typeof adapter.restoreSession !== "function") {
      clearPersistedWalletConnection(network);
      return;
    }

    let cancelled = false;
    const epoch = walletSessionEpochRef.current;

    Promise.resolve(adapter.restoreSession())
      .then((account) => {
        if (cancelled || walletSessionEpochRef.current !== epoch) {
          return;
        }
        const restoredPartyId =
          account && typeof account.partyId === "string" ? account.partyId.trim() : "";
        if (restoredPartyId) {
          const normalizedAccount: SwapWidgetWalletAccount = {
            ...account,
            partyId: restoredPartyId,
          };
          setSelectedAdapter(adapter);
          setInternalPartyId(restoredPartyId);
          writePersistedWalletConnection(network, {
            adapterId: getWalletAdapterFamilyKey(adapter),
            adapterName: adapter.name,
            partyId: restoredPartyId,
            network,
          });
          onWalletConnectRef.current?.(normalizedAccount);
        } else {
          clearPersistedWalletConnection(network);
        }
      })
      .catch(() => {
        if (cancelled || walletSessionEpochRef.current !== epoch) {
          return;
        }
        clearPersistedWalletConnection(network);
      });

    return () => {
      cancelled = true;
    };
  }, [network, connectedPartyId, internalPartyId, availableAdapters]);

  // Fetch wallet balances on connect, asset switch, host trigger, and after settlement; clear on disconnect
  useEffect(() => {
    void balanceRefreshNonce;
    void balanceRefreshTrigger;
    void fromAsset;
    if (!isWalletConnected || !activePartyId) {
      setWalletBalances(null);
      return;
    }
    if (typeof effectiveAdapter.getBalances !== "function") {
      setWalletBalances(null);
      return;
    }

    let cancelled = false;
    Promise.resolve(effectiveAdapter.getBalances())
      .then((balances) => {
        if (cancelled) return;
        setWalletBalances(balances && typeof balances === "object" ? balances : {});
      })
      .catch(() => {
        if (cancelled) return;
        setWalletBalances(null);
      });

    return () => {
      cancelled = true;
    };
  }, [
    isWalletConnected,
    activePartyId,
    effectiveAdapter,
    balanceRefreshNonce,
    balanceRefreshTrigger,
    fromAsset,
  ]);

  // Sync custom recipient when host updates the receiverPartyId prop
  useEffect(() => {
    if (receiverPartyId !== undefined) {
      setCustomReceiverPartyId(receiverPartyId.trim());
    }
  }, [receiverPartyId]);

  // Close inline Connect Wallet sheet on Escape
  useEffect(() => {
    if (!walletSheetOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !connectingWallet) {
        setWalletSheetOpen(false);
        setWalletError(null);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [walletSheetOpen, connectingWallet]);

  const completedRef = useRef<string | null>(null);
  const submittingSignedRef = useRef(false);
  const submittedSwapIdsRef = useRef<Set<string>>(new Set());
  const pairRef = useRef<HTMLDivElement | null>(null);

  // Close open token dropdown on outside click or Escape
  useEffect(() => {
    if (!openPicker) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (!isEventInsideElement(event, pairRef.current)) {
        setOpenPicker(null);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenPicker(null);
      }
    };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [openPicker]);

  // Close slippage popover on outside click or Escape
  useEffect(() => {
    if (!slippageOpen) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (
        !isEventInsideElement(event, slippagePopoverRef.current) &&
        !isEventInsideElement(event, slippageTriggerRef.current)
      ) {
        setSlippageOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSlippageOpen(false);
      }
    };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [slippageOpen]);

  const { assetSymbols, assetNames } = useMemo(() => {
    if (pairs.length === 0) {
      return {
        assetSymbols: [...DEFAULT_SWAP_ASSETS] as string[],
        assetNames: {} as Record<string, string>,
      };
    }
    const set = new Set<string>();
    const names: Record<string, string> = {};
    for (const pair of pairs) {
      if (pair.active) {
        set.add(pair.fromAsset.symbol);
        set.add(pair.toAsset.symbol);
        if (pair.fromAsset.name) names[pair.fromAsset.symbol] = pair.fromAsset.name;
        if (pair.toAsset.name) names[pair.toAsset.symbol] = pair.toAsset.name;
      }
    }
    return {
      assetSymbols: set.size > 0 ? Array.from(set) : ([...DEFAULT_SWAP_ASSETS] as string[]),
      assetNames: names,
    };
  }, [pairs]);

  // Hydrate tradable swap pairs and official token logos from @edel-finance/sdk
  useEffect(() => {
    let active = true;
    client
      .getSwapPairs()
      .then((res) => {
        if (active && Array.isArray(res)) {
          setPairs(res);
        }
      })
      .catch(() => {
        // Fallback to DEFAULT_SWAP_ASSETS if endpoint is unreachable during offline preview
      });

    if (typeof client.getMarkets === "function") {
      client
        .getMarkets()
        .catch(() => [])
        .then((fetchedMarkets) => {
          if (!active || !Array.isArray(fetchedMarkets)) return;
          setMarkets(fetchedMarkets);
          const next = extractMarketLogoUrls(fetchedMarkets);
          if (Object.keys(next).length > 0) {
            setLogoUrls((prev) => ({ ...prev, ...next }));
          }
        });
    }

    return () => {
      active = false;
    };
  }, [client]);

  // Clear cached USD prices when switching client or network so stale prices never bleed across networks
  useEffect(() => {
    void client;
    void network;
    setCachedUsdPrices({});
  }, [client, network]);

  // One-shot spot ticker bootstrap for USDCx-based USD estimates (live ticks come via WebSocket)
  useEffect(() => {
    setSpotTickerUsdPrices({});
    const trimmedUrl = spotPricesUrl?.trim();
    const hasClientMethod = typeof client.getSpotTickers === "function";
    if (!hasClientMethod && !trimmedUrl) {
      return;
    }

    let active = true;
    const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    const loadSpotTickers = async () => {
      try {
        let raw: unknown;
        if (hasClientMethod) {
          raw = await client.getSpotTickers(trimmedUrl, { signal: controller?.signal });
        } else if (trimmedUrl && typeof globalThis.fetch === "function") {
          const validatedUrl = resolveSpotTickersUrl(
            client.baseUrl || "https://mainnet.edel-api.xyz",
            trimmedUrl,
          );
          const response = await globalThis.fetch(validatedUrl, {
            method: "GET",
            headers: { Accept: "application/json" },
            credentials: "omit",
            signal: controller?.signal,
          });
          if (!response.ok) {
            if (active) setSpotTickerUsdPrices({});
            return;
          }
          raw = await response.json();
        }
        if (!active) return;
        const extracted = extractSpotUsdPrices(
          raw as Readonly<Record<string, SpotTickerLike>> | readonly SpotTickerLike[],
          { testnet: network === "testnet" },
        );
        setSpotTickerUsdPrices(extracted);
      } catch {
        // Gracefully clear stale spot prices and fall back to marketUsdPrices, cachedUsdPrices, and quote.rate
        if (active) setSpotTickerUsdPrices({});
      }
    };
    void loadSpotTickers();
    return () => {
      active = false;
      controller?.abort();
    };
  }, [client, network, spotPricesUrl]);

  // Debounce amount input (~300ms) so typing smoothly triggers a fresh RFQ quote
  useEffect(() => {
    if (fromAmount === debouncedFromAmount) return;
    const timer = setTimeout(() => {
      setDebouncedFromAmount(fromAmount);
    }, 300);
    return () => clearTimeout(timer);
  }, [fromAmount, debouncedFromAmount]);

  // Fetch live RFQ quote when pair, debounced amount, or maxSlippageBps changes
  useEffect(() => {
    const parsedAmount = Number(debouncedFromAmount);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0 || fromAsset === toAsset) {
      baseQuoteRef.current = null;
      quoteExpiresAtRef.current = 0;
      loadingQuoteRef.current = false;
      setLoadingQuote(false);
      setQuote(null);
      setQuoteError(null);
      return;
    }

    const validationError = validateSwapAmountForPair(
      pairsRef.current,
      fromAsset,
      toAsset,
      debouncedFromAmount,
      { fromAssetPriceInFeeAsset: fromAssetPriceInFeeAssetRef.current },
    );
    if (validationError) {
      baseQuoteRef.current = null;
      quoteExpiresAtRef.current = 0;
      loadingQuoteRef.current = false;
      setLoadingQuote(false);
      setQuote(null);
      setQuoteError(validationError);
      return;
    }

    let cancelled = false;
    loadingQuoteRef.current = true;
    setLoadingQuote(true);
    setQuoteError(null);

    client
      .getSwapQuote({
        fromAsset,
        toAsset,
        fromAmount: debouncedFromAmount,
        maxSlippageBps,
        businessId: effectiveBusinessId,
        integratorFeeBps,
        ...(quoteSenderPartyId ? { senderPartyId: quoteSenderPartyId } : {}),
        ...(quoteRecipientPartyId ? { recipientPartyId: quoteRecipientPartyId } : {}),
        recipientAddress: recipient || undefined,
      })
      .then((q) => {
        if (cancelled) return;
        baseQuoteRef.current = q;
        const hold = resolveQuoteHoldWindow(q);
        quoteExpiresAtRef.current = hold.expiresAtEpochMs;
        quoteWindowMsRef.current = hold.windowMs;
        loadingQuoteRef.current = false;
        setQuote(q);
        const quoteRateNum = parsePositiveNumber(q.rate);
        if (quoteRateNum !== null) {
          if (isUsdStablecoin(q.toAsset)) {
            const key = q.fromAsset.trim().toUpperCase();
            setCachedUsdPrices((prev) =>
              prev[key] === quoteRateNum ? prev : { ...prev, [key]: quoteRateNum },
            );
          } else if (isUsdStablecoin(q.fromAsset)) {
            const key = q.toAsset.trim().toUpperCase();
            const inv = 1 / quoteRateNum;
            setCachedUsdPrices((prev) => (prev[key] === inv ? prev : { ...prev, [key]: inv }));
          }
        }
        const fallbackTtl = q.ttlSeconds || DEFAULT_WIDGET_QUOTE_TTL_SECONDS;
        const secs = Math.max(0, Math.ceil((q.expiresAtEpochMs - Date.now()) / 1000));
        setRemainingSec(secs || fallbackTtl);
        onQuote?.(q);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const e = err instanceof Error ? err : new Error(String(err));
        baseQuoteRef.current = null;
        quoteExpiresAtRef.current = 0;
        loadingQuoteRef.current = false;
        setQuote(null);
        setQuoteError(
          normalizeWidgetErrorMessage(
            err,
            formatSwapQuoteError(err, pairsRef.current, fromAsset, toAsset, debouncedFromAmount, {
              fromAssetPriceInFeeAsset: fromAssetPriceInFeeAssetRef.current,
            }),
          ),
        );
        onError?.(e);
      })
      .finally(() => {
        if (!cancelled) {
          loadingQuoteRef.current = false;
          setLoadingQuote(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [
    client,
    fromAsset,
    toAsset,
    debouncedFromAmount,
    maxSlippageBps,
    effectiveBusinessId,
    integratorFeeBps,
    quoteSenderPartyId,
    quoteRecipientPartyId,
    recipient,
    onQuote,
    onError,
  ]);

  const activeOrderId = order?.swapId ?? order?.orderId;
  const activeOrderStatus = order?.status;
  const isFirmReviewOrder =
    order !== null && (order.status === "quoted" || order.status === "awaiting_lock");

  const activeSwapRoute = useMemo<string[] | null>(() => {
    if (pairs.length > 0) {
      return resolveSwapRoute(pairs, fromAsset, toAsset);
    }
    const f = fromAsset.trim().toUpperCase();
    const t = toAsset.trim().toUpperCase();
    if (!f || !t || f === t) return null;
    if (f !== "USDCX" && t !== "USDCX") {
      const hasDirectMarket = markets.some((m) => {
        const b = typeof m.base === "string" ? m.base.trim().toUpperCase() : "";
        const q = typeof m.quote === "string" ? m.quote.trim().toUpperCase() : "";
        return (b === f && q === t) || (b === t && q === f);
      });
      if (!hasDirectMarket) {
        return [fromAsset, SWAP_HUB_ASSET, toAsset];
      }
    }
    return [fromAsset, toAsset];
  }, [pairs, markets, fromAsset, toAsset]);

  const twoHopHubAsset =
    activeSwapRoute && activeSwapRoute.length === 3 ? (activeSwapRoute[1] ?? null) : null;

  const { marketId: spotMarketId, inverted: spotMarketInverted } = useMemo(
    () => resolveSpotMarketForPair(fromAsset, toAsset, markets),
    [fromAsset, toAsset, markets],
  );
  const twoHopLeg1Market = useMemo(
    () => (twoHopHubAsset ? resolveSpotMarketForPair(fromAsset, twoHopHubAsset, markets) : null),
    [twoHopHubAsset, fromAsset, markets],
  );
  const twoHopLeg2Market = useMemo(
    () => (twoHopHubAsset ? resolveSpotMarketForPair(twoHopHubAsset, toAsset, markets) : null),
    [twoHopHubAsset, toAsset, markets],
  );
  const marketUsdPrices = useMemo(() => extractMarketUsdPrices(markets), [markets]);
  const fromUpper = fromAsset.trim().toUpperCase();
  const toUpper = toAsset.trim().toUpperCase();
  const quoteMatchesPair =
    quote !== null &&
    quote.fromAsset.trim().toUpperCase() === fromUpper &&
    quote.toAsset.trim().toUpperCase() === toUpper;
  const activeQuoteRate = quoteMatchesPair ? parsePositiveNumber(quote.rate) : null;
  const quotePreapprovalStatus =
    quoteMatchesPair && !loadingQuote ? quote?.recipientPreapprovalStatus : undefined;
  const quotePreapprovalRequired = Boolean(
    quoteMatchesPair &&
      !loadingQuote &&
      (quote?.preapprovalRequired === true || quotePreapprovalStatus === "missing"),
  );
  const preapprovalCompletionKey = activePartyId ? `${activePartyId.trim()}:${toUpper}` : "";
  const isPreapprovalAlreadyCompleted = Boolean(
    preapprovalCompletionKey && completedPreapprovals.has(preapprovalCompletionKey),
  );
  const isSelfPreapprovalRequired = Boolean(
    isWalletConnected &&
      !isCustomRecipient &&
      quotePreapprovalRequired &&
      !isPreapprovalAlreadyCompleted,
  );
  const isExternalRecipientPreapprovalMissing = Boolean(
    isCustomRecipient && quotePreapprovalRequired,
  );
  const isExternalRecipientPreapproved = Boolean(
    isCustomRecipient && quotePreapprovalStatus === "active",
  );

  const isTestnet = network === "testnet";
  const combinedUsdPrices = useMemo<Record<string, number>>(() => {
    const merged: Record<string, number> = {
      ...cachedUsdPrices,
      ...marketUsdPrices,
      ...spotTickerUsdPrices,
    };
    if (livePairMidRate !== null && livePairMidRate > 0) {
      if (isUsdQuoteSymbol(toAsset, isTestnet)) {
        merged[fromUpper] = livePairMidRate;
      } else if (isUsdQuoteSymbol(fromAsset, isTestnet)) {
        merged[toUpper] = 1 / livePairMidRate;
      } else {
        const toUsd = merged[toUpper];
        if (typeof toUsd === "number" && Number.isFinite(toUsd) && toUsd > 0) {
          merged[fromUpper] = livePairMidRate * toUsd;
        }
      }
    }
    return merged;
  }, [
    cachedUsdPrices,
    marketUsdPrices,
    spotTickerUsdPrices,
    livePairMidRate,
    fromAsset,
    toAsset,
    fromUpper,
    toUpper,
    isTestnet,
  ]);

  const toAssetUsdPrice = useMemo<number | null>(() => {
    if (isUsdQuoteSymbol(toAsset, isTestnet)) return 1;
    if (isUsdQuoteSymbol(fromAsset, isTestnet)) {
      if (livePairMidRate !== null && livePairMidRate > 0) return 1 / livePairMidRate;
      if (activeQuoteRate !== null && activeQuoteRate > 0) return 1 / activeQuoteRate;
    }
    return combinedUsdPrices[toUpper] ?? null;
  }, [toAsset, fromAsset, toUpper, isTestnet, livePairMidRate, activeQuoteRate, combinedUsdPrices]);

  const fromAssetUsdPrice = useMemo<number | null>(() => {
    if (isUsdQuoteSymbol(fromAsset, isTestnet)) return 1;
    if (isUsdQuoteSymbol(toAsset, isTestnet)) {
      return livePairMidRate ?? combinedUsdPrices[fromUpper] ?? activeQuoteRate ?? null;
    }
    if (livePairMidRate !== null && toAssetUsdPrice !== null) {
      return livePairMidRate * toAssetUsdPrice;
    }
    return combinedUsdPrices[fromUpper] ?? null;
  }, [
    fromAsset,
    toAsset,
    fromUpper,
    isTestnet,
    livePairMidRate,
    activeQuoteRate,
    combinedUsdPrices,
    toAssetUsdPrice,
  ]);

  const fromAssetPriceInFeeAssetRef = useRef<number | null>(fromAssetUsdPrice);
  fromAssetPriceInFeeAssetRef.current = fromAssetUsdPrice;
  const pairsRef = useRef<SwapPair[]>(pairs);
  pairsRef.current = pairs;
  const loadingQuoteRef = useRef<boolean>(loadingQuote);
  loadingQuoteRef.current = loadingQuote;
  const maxSlippageBpsRef = useRef(maxSlippageBps);
  maxSlippageBpsRef.current = maxSlippageBps;
  const fromAmountRef = useRef(fromAmount);
  fromAmountRef.current = fromAmount;
  const baseQuoteRef = useRef<SwapQuote | null>(initialQuote);
  const quoteExpiresAtRef = useRef<number>(
    initialQuote && Number.isFinite(initialQuote.expiresAtEpochMs)
      ? initialQuote.expiresAtEpochMs
      : 0,
  );
  const quoteWindowMsRef = useRef<number>(
    initialQuote &&
      typeof initialQuote.quotedAtEpochMs === "number" &&
      Number.isFinite(initialQuote.quotedAtEpochMs) &&
      Number.isFinite(initialQuote.expiresAtEpochMs) &&
      initialQuote.expiresAtEpochMs > initialQuote.quotedAtEpochMs
      ? Math.max(1_000, initialQuote.expiresAtEpochMs - initialQuote.quotedAtEpochMs)
      : FALLBACK_QUOTE_WINDOW_MS,
  );
  const latestWsFrameRef = useRef<unknown>(null);

  // Clear pair-specific WS mid price when switching assets
  useEffect(() => {
    void fromAsset;
    void toAsset;
    setLivePairMidRate(null);
  }, [fromAsset, toAsset]);

  // Reset the quote hold window whenever pair, amount, slippage, or recipient changes
  useEffect(() => {
    void fromAsset;
    void toAsset;
    void fromAmount;
    void maxSlippageBps;
    void quoteRecipientPartyId;
    quoteExpiresAtRef.current = 0;
    latestWsFrameRef.current = null;
  }, [fromAsset, toAsset, fromAmount, maxSlippageBps, quoteRecipientPartyId]);

  // Subscribe to live WebSocket market ticks while browsing (zero REST polling)
  useEffect(() => {
    if (order !== null || fromAsset === toAsset || typeof client.realtime !== "function") {
      return;
    }

    const rt = client.realtime();
    const unsubs: Array<() => void> = [];
    const isTwoHop =
      twoHopHubAsset !== null && twoHopLeg1Market !== null && twoHopLeg2Market !== null;

    const applyLiveTick = (tick: LiveMarketTick, frame: unknown) => {
      latestWsFrameRef.current = frame;

      const now = Date.now();
      if (
        loadingQuoteRef.current ||
        quoteExpiresAtRef.current === 0 ||
        now < quoteExpiresAtRef.current
      ) {
        return;
      }

      const nextExpiresAt = now + quoteWindowMsRef.current;
      quoteExpiresAtRef.current = nextExpiresAt;

      if (tick.insufficientLiquidity) {
        setQuote(null);
        setQuoteError("Insufficient orderbook liquidity for this amount");
        return;
      }
      setQuoteError(null);
      setQuote((prev) => {
        const base = prev ?? baseQuoteRef.current;
        if (!base) return null;
        const next = recalculateQuoteWithLiveRate(
          base,
          tick.rate,
          maxSlippageBpsRef.current,
          tick.priceImpactBps,
        );
        return {
          ...next,
          quotedAtEpochMs: now,
          expiresAtEpochMs: nextExpiresAt,
        };
      });
    };

    if (isTwoHop) {
      const hub = twoHopHubAsset;
      const leg1 = twoHopLeg1Market;
      const leg2 = twoHopLeg2Market;

      if (typeof rt.subscribe === "function") {
        unsubs.push(rt.subscribe({ channel: "market.ticker", marketId: leg1.marketId }));
        unsubs.push(rt.subscribe({ channel: "market.book", marketId: leg1.marketId }));
        if (leg2.marketId !== leg1.marketId) {
          unsubs.push(rt.subscribe({ channel: "market.ticker", marketId: leg2.marketId }));
          unsubs.push(rt.subscribe({ channel: "market.book", marketId: leg2.marketId }));
        }
      }

      if (typeof rt.onMessage === "function") {
        let leg1Mid: number | null = null;
        let leg2Mid: number | null = null;
        let leg1Tick: LiveMarketTick | null = null;
        let leg2Tick: LiveMarketTick | null = null;

        unsubs.push(
          rt.onMessage((frame) => {
            const mid1 = extractLiveMidPriceFromFrame(
              frame,
              fromAsset,
              hub,
              leg1.marketId,
              leg1.inverted,
            );
            if (mid1 !== null) {
              leg1Mid = mid1;
              if (isUsdStablecoin(hub)) {
                const key = fromAsset.trim().toUpperCase();
                setCachedUsdPrices((prev) =>
                  prev[key] === mid1 ? prev : { ...prev, [key]: mid1 },
                );
              }
            }

            const mid2 = extractLiveMidPriceFromFrame(
              frame,
              hub,
              toAsset,
              leg2.marketId,
              leg2.inverted,
            );
            if (mid2 !== null) {
              leg2Mid = mid2;
              if (isUsdStablecoin(hub) && mid2 > 0) {
                const key = toAsset.trim().toUpperCase();
                const inv = 1 / mid2;
                setCachedUsdPrices((prev) => (prev[key] === inv ? prev : { ...prev, [key]: inv }));
              }
            }

            if (leg1Mid !== null && leg2Mid !== null) {
              const crossMid = leg1Mid * leg2Mid;
              if (Number.isFinite(crossMid) && crossMid > 0) {
                setLivePairMidRate((prev) => (prev === crossMid ? prev : crossMid));
              }
            }

            const parsedAmount = Number(fromAmountRef.current);
            const validFromAmount =
              Number.isFinite(parsedAmount) && parsedAmount > 0 ? parsedAmount : undefined;

            const nextLeg1Tick = extractLiveBookQuoteFromFrame(
              frame,
              fromAsset,
              hub,
              leg1.marketId,
              leg1.inverted,
              validFromAmount,
            );
            if (nextLeg1Tick) {
              leg1Tick = nextLeg1Tick;
            }

            const intermediateAmount =
              validFromAmount !== undefined &&
              leg1Tick &&
              !leg1Tick.insufficientLiquidity &&
              leg1Tick.rate > 0
                ? validFromAmount * leg1Tick.rate
                : undefined;

            const nextLeg2Tick = extractLiveBookQuoteFromFrame(
              frame,
              hub,
              toAsset,
              leg2.marketId,
              leg2.inverted,
              intermediateAmount,
            );
            if (nextLeg2Tick) {
              leg2Tick = nextLeg2Tick;
            }

            if ((!nextLeg1Tick && !nextLeg2Tick) || !leg1Tick || !leg2Tick) {
              return;
            }

            if (leg1Tick.insufficientLiquidity || leg2Tick.insufficientLiquidity) {
              applyLiveTick({ rate: 0, insufficientLiquidity: true }, frame);
              return;
            }

            const crossRate = leg1Tick.rate * leg2Tick.rate;
            if (!Number.isFinite(crossRate) || crossRate <= 0) {
              return;
            }
            const combinedImpact =
              leg1Tick.priceImpactBps !== undefined || leg2Tick.priceImpactBps !== undefined
                ? (leg1Tick.priceImpactBps ?? 0) + (leg2Tick.priceImpactBps ?? 0)
                : undefined;

            applyLiveTick(
              {
                rate: crossRate,
                priceImpactBps: combinedImpact,
                insufficientLiquidity: false,
              },
              frame,
            );
          }),
        );
      }
    } else {
      if (typeof rt.subscribe === "function") {
        unsubs.push(rt.subscribe({ channel: "market.ticker", marketId: spotMarketId }));
        unsubs.push(rt.subscribe({ channel: "market.book", marketId: spotMarketId }));
      }

      if (typeof rt.onMessage === "function") {
        unsubs.push(
          rt.onMessage((frame) => {
            const midRate = extractLiveMidPriceFromFrame(
              frame,
              fromAsset,
              toAsset,
              spotMarketId,
              spotMarketInverted,
            );
            if (midRate !== null) {
              setLivePairMidRate((prev) => (prev === midRate ? prev : midRate));
              if (isUsdStablecoin(toAsset)) {
                const key = fromAsset.trim().toUpperCase();
                setCachedUsdPrices((prev) =>
                  prev[key] === midRate ? prev : { ...prev, [key]: midRate },
                );
              } else if (isUsdStablecoin(fromAsset)) {
                const key = toAsset.trim().toUpperCase();
                const inv = 1 / midRate;
                setCachedUsdPrices((prev) => (prev[key] === inv ? prev : { ...prev, [key]: inv }));
              }
            }

            const parsedAmount = Number(fromAmountRef.current);
            const tick = extractLiveBookQuoteFromFrame(
              frame,
              fromAsset,
              toAsset,
              spotMarketId,
              spotMarketInverted,
              Number.isFinite(parsedAmount) && parsedAmount > 0 ? parsedAmount : undefined,
            );
            if (!tick) return;

            applyLiveTick(tick, frame);
          }),
        );
      }
    }

    if (typeof rt.connect === "function") {
      rt.connect();
    }

    return () => {
      for (const unsub of unsubs) {
        unsub();
      }
      if (typeof rt.close === "function") {
        rt.close();
      }
    };
  }, [
    client,
    order,
    fromAsset,
    toAsset,
    spotMarketId,
    spotMarketInverted,
    twoHopHubAsset,
    twoHopLeg1Market,
    twoHopLeg2Market,
  ]);

  // Animate quote / firm-order TTL loading bar locally (no REST polling)
  useEffect(() => {
    const isTerminalOrder =
      order !== null &&
      (order.status === "settled" ||
        order.status === "failed" ||
        order.status === "expired" ||
        order.status === "refunded");
    const expiryMs = isFirmReviewOrder
      ? (order?.expiresAtEpochMs ?? quote?.expiresAtEpochMs)
      : quote?.expiresAtEpochMs;
    if (!expiryMs || isTerminalOrder) return;
    const tick = () => {
      const secs = Math.max(0, Math.ceil((expiryMs - Date.now()) / 1000));
      setRemainingSec(secs);
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [isFirmReviewOrder, order, quote?.expiresAtEpochMs]);

  // Subscribe to WebSocket live swap status transitions
  useEffect(() => {
    if (
      !activeOrderId ||
      activeOrderStatus === "settled" ||
      activeOrderStatus === "failed" ||
      activeOrderStatus === "expired" ||
      activeOrderStatus === "refunded"
    ) {
      return;
    }
    const rt = client.realtime();
    const unsubscribe = rt.subscribeSwapOrder(activeOrderId, (event) => {
      setOrder((prev) => {
        if (!prev || (prev.swapId ?? prev.orderId) !== event.orderId) return prev;
        const next: SwapOrder = {
          ...prev,
          status: event.status,
          txHash: event.txHash ?? prev.txHash,
          settlementTxHash: event.settlementTxHash ?? prev.settlementTxHash,
          updatedAtEpochMs: event.updatedAtEpochMs,
        };
        onOrderRecordedRef.current?.(next);
        if (next.status === "settled" && completedRef.current !== next.orderId) {
          completedRef.current = next.orderId;
          setBalanceRefreshNonce((n) => n + 1);
          onSwapComplete?.(next);
        }
        return next;
      });
    });
    rt.connect();
    return () => {
      unsubscribe();
      rt.close();
    };
  }, [client, activeOrderId, activeOrderStatus, onSwapComplete]);

  const handleFlip = () => {
    const prevFrom = fromAsset;
    const prevTo = toAsset;
    setFromAsset(prevTo);
    setToAsset(prevFrom);
    setFlipCount((c) => c + 1);
    setOpenPicker(null);
    setSlippageOpen(false);
    setQuoteError(null);
    setPreapprovalRequiredAsset(null);
    setPreapprovalReady(false);
    setWalletError(null);
    onPairReversed?.(prevTo, prevFrom);
  };

  const handleSelectFromAsset = (nextFrom: string) => {
    setQuoteError(null);
    setPreapprovalRequiredAsset(null);
    setPreapprovalReady(false);
    setWalletError(null);
    if (nextFrom === toAsset) {
      setToAsset(fromAsset);
      onPairReversed?.(nextFrom, fromAsset);
    } else if (pairs.length > 0 && !hasSwapRoute(pairs, nextFrom, toAsset)) {
      const snappedTo = findValidCounterpartAsset(pairs, nextFrom, ["USDCx"]);
      if (snappedTo) {
        setToAsset(snappedTo);
      }
    }
    setFromAsset(nextFrom);
  };

  const handleSelectToAsset = (nextTo: string) => {
    setQuoteError(null);
    setPreapprovalRequiredAsset(null);
    setPreapprovalReady(false);
    setWalletError(null);
    if (nextTo === fromAsset) {
      setFromAsset(toAsset);
      onPairReversed?.(toAsset, nextTo);
    } else if (pairs.length > 0 && !hasSwapRoute(pairs, fromAsset, nextTo)) {
      const snappedFrom = findValidCounterpartAsset(pairs, nextTo, ["USDCx", "CC"]);
      if (snappedFrom) {
        setFromAsset(snappedFrom);
      }
    }
    setToAsset(nextTo);
  };

  const handleSelectPreset = (bps: number) => {
    setCustomMode(false);
    setCustomSlippageInput("");
    setMaxSlippageBps(bps);
    onSlippageChange?.(bps);
  };

  const handleCustomSlippageChange = (raw: string) => {
    const normalized = normalizeDecimalInput(raw);
    setCustomMode(true);
    setCustomSlippageInput(normalized);
    const parsed = parseCustomSlippagePercent(normalized);
    if (parsed !== null) {
      setMaxSlippageBps(parsed);
      onSlippageChange?.(parsed);
    }
  };

  const handleOpenWalletSheet = () => {
    setOpenPicker(null);
    setSlippageOpen(false);
    setWalletError(null);
    if (onRequestConnect) {
      onRequestConnect();
      return;
    }
    setWalletSheetOpen(true);
  };

  const handleCloseWalletSheet = () => {
    if (connectingWallet) return;
    setWalletSheetOpen(false);
    setWalletError(null);
  };

  const handleSelectWalletAdapter = async (adapter: SwapWidgetWalletAdapter) => {
    if (connectingWallet) return;
    setConnectingWallet(true);
    setConnectingAdapterName(adapter.name);
    setWalletError(null);
    try {
      const account = await adapter.connect();
      const partyId = account.partyId.trim();
      const normalizedAccount: SwapWidgetWalletAccount = { ...account, partyId };
      walletSessionEpochRef.current += 1;
      writePersistedWalletConnection(network, {
        adapterId: getWalletAdapterFamilyKey(adapter),
        adapterName: adapter.name,
        partyId,
        network,
      });
      setSelectedAdapter(adapter);
      setInternalPartyId(partyId);
      setWalletSheetOpen(false);
      onWalletConnect?.(normalizedAccount);
    } catch (err: unknown) {
      const e = err instanceof Error ? err : new Error(String(err));
      if (err instanceof SupaWalletNotFoundError) {
        setWalletError({
          message: e.message,
          installUrl: err.installUrl,
          installLabel: "Install Supanova",
        });
      } else if (err instanceof LoopWalletNotFoundError) {
        setWalletError({
          message: e.message,
          installUrl: err.installUrl,
          installLabel: "Install Loop",
        });
      } else {
        setWalletError({
          message: e.message,
          installUrl: null,
          installLabel: "",
        });
      }
      onError?.(e);
    } finally {
      setConnectingWallet(false);
      setConnectingAdapterName(null);
    }
  };

  const handleDisconnectWallet = async () => {
    walletSessionEpochRef.current += 1;
    attemptedRestoreKeyRef.current = null;
    clearPersistedWalletConnection(network);
    setWalletError(null);
    setPreapprovalRequiredAsset(null);
    setPreapprovalReady(false);
    setCompletedPreapprovals(new Set());
    try {
      await effectiveAdapter.disconnect?.();
    } catch {
      // Ignore provider disconnect errors and clear local session state
    }
    setInternalPartyId(null);
    setSelectedAdapter(null);
    setWalletBalances(null);
    setWalletSheetOpen(false);
    onWalletDisconnect?.();
  };

  const submitOrderForSigning = async (targetOrder: SwapOrder) => {
    const targetSwapId = targetOrder.swapId ?? targetOrder.orderId;
    if (
      submittingSignedRef.current ||
      (targetOrder.status !== "quoted" && targetOrder.status !== "awaiting_lock") ||
      (targetSwapId.length > 0 && submittedSwapIdsRef.current.has(targetSwapId))
    ) {
      return;
    }
    submittingSignedRef.current = true;
    setSubmittingSigned(true);
    setPreapprovalReady(false);
    setQuoteError(null);
    setPreapprovalRequiredAsset(null);
    setWalletError(null);
    let submitAttempted = false;
    try {
      let signedAllocation: SwapWidgetSignedAllocation | null = null;
      if (typeof effectiveAdapter.signAllocation === "function") {
        const alloc = targetOrder.allocationInstructions;
        const allocationReceiverPartyId =
          alloc?.receiver?.owner?.trim() ||
          alloc?.receiver?.id?.trim() ||
          targetOrder.depositAddress?.trim() ||
          undefined;
        const allocationExpiresAtEpochMs =
          alloc?.lockExpiresAtEpochMs ?? targetOrder.expiresAtEpochMs;
        onSigningPrompt?.();
        signedAllocation = await effectiveAdapter.signAllocation({
          swapId: targetSwapId,
          quoteId: targetOrder.quoteId,
          fromAsset: targetOrder.fromAsset,
          fromAmount: targetOrder.fromAmount,
          toAsset: targetOrder.toAsset,
          minReceived: targetOrder.minReceived,
          recipientAddress: recipient || activePartyId || undefined,
          ...(allocationReceiverPartyId ? { receiverPartyId: allocationReceiverPartyId } : {}),
          ...(typeof allocationExpiresAtEpochMs === "number"
            ? { expiresAtEpochMs: allocationExpiresAtEpochMs }
            : {}),
          ...(alloc?.memo ? { memo: alloc.memo } : {}),
          ...(alloc?.instrumentId ? { instrumentId: alloc.instrumentId } : {}),
          ...(typeof alloc?.decimals === "number" ? { decimals: alloc.decimals } : {}),
          ...(alloc?.amountDecimal ? { amountDecimal: alloc.amountDecimal } : {}),
          ...(alloc?.synchronizerId ? { synchronizerId: alloc.synchronizerId } : {}),
        });
      }
      const userAllocationContractIds = signedAllocation?.contractIds ?? [];
      const userAllocationExpiresAtEpochMs =
        signedAllocation?.expiresAtEpochMs ??
        targetOrder.allocationInstructions?.lockExpiresAtEpochMs ??
        targetOrder.expiresAtEpochMs;
      submitAttempted = true;
      if (targetSwapId.length > 0) {
        submittedSwapIdsRef.current.add(targetSwapId);
      }
      const submitted = await client.submitSwapOrder(targetSwapId, {
        userAllocationContractIds,
        userAllocationExpiresAtEpochMs,
        ...(targetOrder.maxSlippageBps !== undefined
          ? { maxSlippageBps: targetOrder.maxSlippageBps }
          : {}),
        ...(targetOrder.minAmountOutAtoms
          ? { minAmountOutAtoms: targetOrder.minAmountOutAtoms }
          : {}),
      });
      setOrder(submitted);
      onOrderRecordedRef.current?.(submitted);
      onOrderSubmitted?.(submitted);
      if (submitted.status === "settled" && completedRef.current !== submitted.orderId) {
        completedRef.current = submitted.orderId;
        setBalanceRefreshNonce((n) => n + 1);
        onSwapComplete?.(submitted);
      }
    } catch (err: unknown) {
      const e = err instanceof Error ? err : new Error(String(err));
      const indicatesNotAwaitingLock =
        /awaiting_lock|terminal|already\s+(settled|refunded|failed|expired|filled|locked|submitted)/i.test(
          e.message,
        );
      let recoveredToSettled = false;
      let displayErrorMessage = e.message;
      if (submitAttempted || indicatesNotAwaitingLock) {
        try {
          if (typeof client.getSwapOrder === "function") {
            const latest = await client.getSwapOrder(targetSwapId);
            if (latest && latest.status !== "awaiting_lock") {
              setOrder(latest);
              onOrderRecordedRef.current?.(latest);
              if (latest.status === "settled") {
                recoveredToSettled = true;
                setQuoteError(null);
                setWalletError(null);
                setBalanceRefreshNonce((n) => n + 1);
                if (completedRef.current !== latest.orderId) {
                  completedRef.current = latest.orderId;
                  onSwapComplete?.(latest);
                }
              } else if (
                latest.status === "refunded" ||
                latest.status === "failed" ||
                latest.status === "expired"
              ) {
                setBalanceRefreshNonce((n) => n + 1);
                const failureReason =
                  typeof latest.failureReason === "string" ? latest.failureReason.trim() : "";
                if (failureReason.length > 0) {
                  displayErrorMessage = failureReason;
                } else if (indicatesNotAwaitingLock) {
                  displayErrorMessage =
                    latest.status === "refunded"
                      ? "Swap order was refunded."
                      : latest.status === "expired"
                        ? "Swap order expired."
                        : "Swap order failed.";
                }
              }
            }
          } else if (indicatesNotAwaitingLock) {
            setOrder(null);
          }
        } catch {
          if (indicatesNotAwaitingLock) {
            setOrder(null);
          }
        }
      }
      if (!recoveredToSettled) {
        if (err instanceof SupaWalletNotFoundError) {
          setWalletError({
            message: e.message,
            installUrl: err.installUrl,
            installLabel: "Install Supanova",
          });
          onError?.(e);
        } else if (err instanceof LoopWalletNotFoundError) {
          setWalletError({
            message: e.message,
            installUrl: err.installUrl,
            installLabel: "Install Loop",
          });
          onError?.(e);
        } else {
          setQuoteError(normalizeWidgetErrorMessage(err, displayErrorMessage));
          onError?.(displayErrorMessage === e.message ? e : new Error(displayErrorMessage));
        }
      }
    } finally {
      submittingSignedRef.current = false;
      setSubmittingSigned(false);
    }
  };

  const handleSwap = async (swapOptions?: { skipAutoSign?: boolean }) => {
    if (
      !quote ||
      loadingQuote ||
      submitting ||
      submittingSigned ||
      enablingPreapproval ||
      isInsufficientBalance ||
      isExternalRecipientPreapprovalMissing
    ) {
      return;
    }

    const targetAsset = toAsset;
    const needsAutoPreapproval = Boolean(
      isWalletConnected &&
        activePartyId &&
        !isCustomRecipient &&
        quotePreapprovalRequired &&
        !isPreapprovalAlreadyCompleted,
    );

    setSubmitting(true);
    setQuoteError(null);
    setPreapprovalRequiredAsset(null);
    setPreapprovalReady(false);
    setWalletError(null);
    let createdOrder: SwapOrder | null = null;
    let didAutoPreapproval = false;
    try {
      if (needsAutoPreapproval && activePartyId) {
        // Invoke native wallet setupPreapproval synchronously inside the user gesture handler
        // (before any await) so Supanova Connect popups are never blocked by browsers.
        let nativePreapprovalPromise: Promise<unknown> | null = null;
        if (typeof effectiveAdapter.setupPreapproval === "function") {
          const preapprovalInstrument = resolvePreapprovalInstrument(
            targetAsset,
            quote.toInstrumentId,
          );
          if (preapprovalInstrument) {
            nativePreapprovalPromise = effectiveAdapter.setupPreapproval(preapprovalInstrument);
          }
        }
        setEnablingPreapproval(true);
        try {
          if (nativePreapprovalPromise) {
            await nativePreapprovalPromise;
            didAutoPreapproval = true;
          } else if (typeof effectiveAdapter.submitTransaction === "function") {
            const prepared = await client.prepareSwapPreapproval({
              partyId: activePartyId,
              asset: targetAsset,
              ...(effectiveBusinessId ? { businessId: effectiveBusinessId } : {}),
            });
            if (prepared.supported && prepared.transactionPayload) {
              await effectiveAdapter.submitTransaction(prepared.transactionPayload, {
                requestLabel: `Enable ${targetAsset} Pre-approval`,
                message: `Approve receiving ${targetAsset} directly from Edel Swaps`,
              });
              didAutoPreapproval = true;
            } else if (!prepared.alreadyPreapproved && !prepared.alreadyActive) {
              throw new Error(
                prepared.instructions?.trim() ||
                  `Pre-approval for ${targetAsset} must be enabled manually in your Canton wallet.`,
              );
            }
          }
          if (didAutoPreapproval) {
            const completedKey = `${activePartyId.trim()}:${targetAsset.trim().toUpperCase()}`;
            setCompletedPreapprovals((prev) => {
              if (prev.has(completedKey)) return prev;
              const next = new Set(prev);
              next.add(completedKey);
              return next;
            });
          }
        } finally {
          setEnablingPreapproval(false);
        }
      }

      const fetchFreshQuote = async (): Promise<SwapQuote> => {
        const refreshed = await client.getSwapQuote({
          fromAsset,
          toAsset,
          fromAmount,
          maxSlippageBps,
          businessId: effectiveBusinessId,
          integratorFeeBps,
          ...(quoteSenderPartyId ? { senderPartyId: quoteSenderPartyId } : {}),
          ...(quoteRecipientPartyId ? { recipientPartyId: quoteRecipientPartyId } : {}),
          recipientAddress: recipient || undefined,
        });
        baseQuoteRef.current = refreshed;
        const hold = resolveQuoteHoldWindow(refreshed);
        quoteExpiresAtRef.current = hold.expiresAtEpochMs;
        quoteWindowMsRef.current = hold.windowMs;
        setQuote(refreshed);
        onQuote?.(refreshed);
        return refreshed;
      };

      let firmQuote = quote;
      const serverQuoteExpiresAt = baseQuoteRef.current?.expiresAtEpochMs ?? quote.expiresAtEpochMs;
      const nowMs = Date.now();
      const needsFreshQuote =
        serverQuoteExpiresAt <= nowMs + 2_000 ||
        quote.expiresAtEpochMs <= nowMs + 2_000 ||
        (order !== null && remainingSec === 0);
      if (needsFreshQuote) {
        firmQuote = await fetchFreshQuote();
      }
      const resolvedSenderPartyId = (activePartyId || recipient || "").trim();
      const buildOrderRequest = (targetQuote: SwapQuote): CreateSwapOrderRequest => ({
        quoteId: targetQuote.quoteId,
        senderPartyId: resolvedSenderPartyId || "self",
        maxSlippageBps,
        ...(effectiveBusinessId ? { businessId: effectiveBusinessId } : {}),
        ...(isCustomRecipient &&
        normalizedCustomReceiver &&
        normalizedCustomReceiver !== resolvedSenderPartyId
          ? { receiverPartyId: normalizedCustomReceiver }
          : {}),
      });
      let created: SwapOrder;
      try {
        created = await client.createSwapOrder(buildOrderRequest(firmQuote));
      } catch (createErr: unknown) {
        if (!isQuoteExpiredError(createErr)) {
          throw createErr;
        }
        firmQuote = await fetchFreshQuote();
        created = await client.createSwapOrder(buildOrderRequest(firmQuote));
      }
      createdOrder = created;
      const expiryMs = created.expiresAtEpochMs || firmQuote.expiresAtEpochMs;
      const fallbackTtl = firmQuote.ttlSeconds || DEFAULT_WIDGET_QUOTE_TTL_SECONDS;
      const secs = Math.max(0, Math.ceil((expiryMs - Date.now()) / 1000));
      setRemainingSec(secs || fallbackTtl);
      setOrder(created);
      onOrderRecordedRef.current?.(created);
      if (created.status === "settled" && completedRef.current !== created.orderId) {
        completedRef.current = created.orderId;
        setBalanceRefreshNonce((n) => n + 1);
        onSwapComplete?.(created);
        return;
      }
    } catch (err: unknown) {
      const e = err instanceof Error ? err : new Error(String(err));
      if (isRecipientPreapprovalRequiredError(err)) {
        setPreapprovalRequiredAsset(toAsset);
        setQuoteError("Canton TransferPreapproval required");
      } else {
        setPreapprovalRequiredAsset(null);
        setQuoteError(normalizeWidgetErrorMessage(err, e.message));
      }
      onError?.(e);
    } finally {
      setSubmitting(false);
    }

    if (
      createdOrder &&
      (createdOrder.status === "quoted" || createdOrder.status === "awaiting_lock")
    ) {
      const isAlreadyExpired =
        typeof createdOrder.expiresAtEpochMs === "number" &&
        createdOrder.expiresAtEpochMs > 0 &&
        createdOrder.expiresAtEpochMs <= Date.now();
      if (didAutoPreapproval || swapOptions?.skipAutoSign) {
        // Pause after pre-approval so the user clicks once to sign the swap transfer
        // with a fresh browser user gesture, preventing popup blockers on popup #2.
        setPreapprovalReady(true);
      } else if (!isAlreadyExpired) {
        await submitOrderForSigning(createdOrder);
      }
    }
  };

  const handleEnablePreapproval = async () => {
    const supportsNativeSetup = typeof effectiveAdapter.setupPreapproval === "function";
    const supportsSubmitTx = typeof effectiveAdapter.submitTransaction === "function";
    if (
      enablingPreapproval ||
      !preapprovalRequiredAsset ||
      !activePartyId ||
      isCustomRecipient ||
      (!supportsNativeSetup && !supportsSubmitTx)
    ) {
      return;
    }
    const targetAsset = preapprovalRequiredAsset;
    setEnablingPreapproval(true);
    setWalletError(null);
    let shouldRetrySwap = false;
    try {
      let nativePreapprovalPromise: Promise<unknown> | null = null;
      if (supportsNativeSetup && effectiveAdapter.setupPreapproval) {
        const preapprovalInstrument = resolvePreapprovalInstrument(
          targetAsset,
          quote?.toInstrumentId,
        );
        if (preapprovalInstrument) {
          nativePreapprovalPromise = effectiveAdapter.setupPreapproval(preapprovalInstrument);
        }
      }
      if (nativePreapprovalPromise) {
        await nativePreapprovalPromise;
        setPreapprovalRequiredAsset(null);
        setQuoteError(null);
        shouldRetrySwap = true;
      } else if (effectiveAdapter.submitTransaction) {
        const res = await client.prepareSwapPreapproval({
          partyId: activePartyId,
          asset: targetAsset,
          ...(effectiveBusinessId ? { businessId: effectiveBusinessId } : {}),
        });
        if (res.supported && res.transactionPayload) {
          await effectiveAdapter.submitTransaction(res.transactionPayload, {
            requestLabel: `Enable ${targetAsset} Pre-approval`,
            message: `Approve receiving ${targetAsset} directly from Edel Swaps`,
          });
          setPreapprovalRequiredAsset(null);
          setQuoteError(null);
          shouldRetrySwap = true;
        } else if (res.alreadyPreapproved || res.alreadyActive) {
          setPreapprovalRequiredAsset(null);
          setQuoteError(null);
          shouldRetrySwap = true;
        } else {
          setPreapprovalRequiredAsset(null);
          setQuoteError(
            res.instructions?.trim() ||
              `Pre-approval for ${targetAsset} must be enabled manually in your Canton wallet.`,
          );
        }
      }
    } catch (err: unknown) {
      const e = err instanceof Error ? err : new Error(String(err));
      setQuoteError(e.message);
      onError?.(e);
    } finally {
      setEnablingPreapproval(false);
    }
    if (shouldRetrySwap) {
      const completedKey = `${activePartyId.trim()}:${targetAsset.trim().toUpperCase()}`;
      setCompletedPreapprovals((prev) => {
        if (prev.has(completedKey)) return prev;
        const next = new Set(prev);
        next.add(completedKey);
        return next;
      });
      await handleSwap({ skipAutoSign: true });
    }
  };

  const handleSubmitOrder = async () => {
    if (!order || submittingSigned) return;
    await submitOrderForSigning(order);
  };

  const handleResetSwap = () => {
    setOrder(null);
    setQuoteError(null);
    setPreapprovalRequiredAsset(null);
    setPreapprovalReady(false);
    setWalletError(null);
    setCopiedTx(false);
    setBalanceRefreshNonce((n) => n + 1);
  };

  const handleToggleRecipientEditor = () => {
    setRecipientEditorOpen((open) => {
      const nextOpen = !open;
      if (nextOpen) {
        setRecipientDraft(customReceiverPartyId);
        setRecipientError(null);
      } else {
        setRecipientError(null);
      }
      return nextOpen;
    });
  };

  const handleApplyRecipient = () => {
    const trimmed = recipientDraft.trim();
    if (!trimmed) {
      setCustomReceiverPartyId("");
      setRecipientError(null);
      setPreapprovalRequiredAsset(null);
      setQuoteError(null);
      setRecipientEditorOpen(false);
      return;
    }
    if (!isValidCantonPartyId(trimmed)) {
      setRecipientError("Invalid Canton Party ID. Expected hint::1220 followed by 64 hex chars.");
      return;
    }
    setCustomReceiverPartyId(trimmed);
    setRecipientError(null);
    setPreapprovalRequiredAsset(null);
    setQuoteError(null);
    setRecipientEditorOpen(false);
  };

  const handleResetRecipient = () => {
    setCustomReceiverPartyId("");
    setRecipientDraft("");
    setRecipientError(null);
    setPreapprovalRequiredAsset(null);
    setQuoteError(null);
    setRecipientEditorOpen(false);
  };

  const effectiveTtlSeconds = quote?.ttlSeconds || DEFAULT_WIDGET_QUOTE_TTL_SECONDS;
  const ttlPercent =
    quote && effectiveTtlSeconds > 0
      ? Math.max(0, Math.min(100, (remainingSec / effectiveTtlSeconds) * 100))
      : 0;

  const parsedFromAmount = Number(fromAmount);
  const hasPositiveAmount = Number.isFinite(parsedFromAmount) && parsedFromAmount > 0;
  const fromBalanceRaw = isWalletConnected ? lookupWalletBalance(walletBalances, fromAsset) : null;
  const numericFromBalance = fromBalanceRaw !== null ? Number(fromBalanceRaw) : null;
  const hasWalletBalance =
    isWalletConnected &&
    walletBalances !== null &&
    numericFromBalance !== null &&
    Number.isFinite(numericFromBalance);
  const formattedFromBalance = fromBalanceRaw !== null ? formatWalletBalance(fromBalanceRaw) : "0";
  const isInsufficientBalance =
    hasWalletBalance && hasPositiveAmount && parsedFromAmount > numericFromBalance;

  const { sendUsd: formattedFromUsd, receiveUsd: formattedToUsd } = useMemo(
    () =>
      estimateSwapUsdAmounts(
        combinedUsdPrices,
        { fromAsset, toAsset, fromAmount },
        quote && !loadingQuote ? quote : null,
        { testnet: network === "testnet" },
      ),
    [combinedUsdPrices, fromAsset, toAsset, fromAmount, quote, loadingQuote, network],
  );

  const handleMaxAmount = () => {
    if (!hasWalletBalance || numericFromBalance <= 0) return;
    const floored = floorMaxAmountForPair(
      pairsRef.current,
      fromAsset,
      toAsset,
      formattedFromBalance,
    );
    const nextAmount = Number(floored) > 0 ? floored : formattedFromBalance;
    setFromAmount(nextAmount);
    setDebouncedFromAmount(nextAmount);
    setWalletError(null);
  };

  const activeStatusStr = order ? (order.status as string) : "";
  const orderNeedsSignature =
    order !== null && (order.status === "quoted" || order.status === "awaiting_lock");
  const orderSettling =
    order !== null &&
    (activeStatusStr === "locked" ||
      activeStatusStr === "executing" ||
      activeStatusStr === "filled" ||
      activeStatusStr === "settling");
  const orderSettled = order !== null && order.status === "settled";
  const orderTerminal =
    order !== null &&
    (order.status === "settled" ||
      order.status === "failed" ||
      order.status === "expired" ||
      order.status === "refunded");
  const showFirmCountdown = order !== null && !orderTerminal;
  const firmQuoteExpired = orderNeedsSignature && remainingSec === 0;
  const showSigningProgressView = orderNeedsSignature && submittingSigned;
  const showInProgressView = showSigningProgressView || orderSettling;
  const showSettledView = orderSettled;
  const hasSignFailure = Boolean(quoteError || walletError);
  const rail = getSwapRailProgress(quote, order);
  const primaryCtaLabel = ctaLabel?.trim() || "Confirm Swap";
  const connectCtaLabel = connectWalletLabel?.trim() || connectLabel?.trim() || "Connect Wallet";
  const showConnectWalletCta = !isWalletConnected && !order;

  const orderRecipientPartyId =
    order?.receiverPartyId?.trim() ||
    effectiveRecipientPartyId ||
    order?.senderPartyId?.trim() ||
    "";
  const formattedOrderRecipient = orderRecipientPartyId
    ? formatPartyId(orderRecipientPartyId)
    : "your wallet";
  const orderReceivedAmount = order
    ? (order as SwapOrder & { filledAmountOut?: string }).filledAmountOut?.trim() || order.toAmount
    : "";
  const orderSettlementRef = order
    ? order.settlementTxHash?.trim() ||
      order.settlementTxId?.trim() ||
      order.txHash?.trim() ||
      order.swapId?.trim() ||
      order.orderId
    : "";
  const orderEtaSeconds = order?.estimatedSeconds ?? quote?.estimatedSeconds ?? 18;

  const handleCopySettlementId = () => {
    if (!orderSettlementRef) return;
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(orderSettlementRef)
        .then(() => {
          setCopiedTx(true);
          if (copyTimerRef.current !== null) clearTimeout(copyTimerRef.current);
          copyTimerRef.current = setTimeout(() => setCopiedTx(false), 1800);
        })
        .catch(() => {});
    }
  };

  let ctaText: string;
  let ctaDisabled: boolean;
  let ctaAction: () => void;

  if (showConnectWalletCta) {
    ctaText = connectingWallet ? "Connecting..." : connectCtaLabel;
    ctaDisabled = connectingWallet;
    ctaAction = handleOpenWalletSheet;
  } else if (orderTerminal) {
    ctaText = order.status === "settled" ? "Swap again" : "Try Again";
    ctaDisabled = false;
    ctaAction = handleResetSwap;
  } else if (firmQuoteExpired) {
    ctaText = submitting
      ? "Refreshing quote..."
      : preapprovalReady
        ? "Pre-approval ready · Sign Swap"
        : primaryCtaLabel;
    ctaDisabled = submitting;
    ctaAction = () => {
      void handleSwap();
    };
  } else if (orderNeedsSignature) {
    ctaText = submittingSigned
      ? "Signing..."
      : hasSignFailure
        ? "Retry Sign"
        : preapprovalReady
          ? "Pre-approval ready · Sign Swap"
          : `Sign in ${walletName}`;
    ctaDisabled = submittingSigned;
    ctaAction = handleSubmitOrder;
  } else if (orderSettling) {
    ctaText = "Settling...";
    ctaDisabled = true;
    ctaAction = () => {};
  } else {
    ctaText = !hasPositiveAmount
      ? "Enter an amount"
      : isInsufficientBalance
        ? `Insufficient ${fromAsset} balance`
        : enablingPreapproval
          ? `Enabling ${toAsset} pre-approval...`
          : submitting
            ? "Executing swap..."
            : loadingQuote
              ? "Fetching live quote..."
              : primaryCtaLabel;
    ctaDisabled =
      !hasPositiveAmount ||
      isInsufficientBalance ||
      !quote ||
      loadingQuote ||
      submitting ||
      enablingPreapproval ||
      isExternalRecipientPreapprovalMissing;
    ctaAction = () => {
      void handleSwap();
    };
  }

  let statusCaption: {
    text: string;
    badge: string;
    tone: "default" | "success" | "danger";
  } | null = null;
  if (order && !showInProgressView && !showSettledView) {
    const id = order.swapId ?? order.orderId;
    if (firmQuoteExpired) {
      statusCaption = {
        text: "Quote expired \u2014 click Swap to refresh",
        badge: "Expired",
        tone: "danger",
      };
    } else if (
      order.status === "failed" ||
      order.status === "expired" ||
      order.status === "refunded"
    ) {
      statusCaption = {
        text: `Order ${id} ${order.status}`,
        badge:
          order.status === "failed"
            ? "Failed"
            : order.status === "refunded"
              ? "Refunded"
              : "Expired",
        tone: "danger",
      };
    } else if (!hasSignFailure) {
      statusCaption = preapprovalReady
        ? {
            text: `Pre-approval enabled. Click to sign swap in ${walletName}`,
            badge: "Ready",
            tone: "success",
          }
        : {
            text: `Order ${id} ready to sign in ${walletName}`,
            badge: "Sign",
            tone: "default",
          };
    }
  }

  const canEnablePreapproval = Boolean(
    preapprovalRequiredAsset &&
      activePartyId &&
      !isCustomRecipient &&
      (typeof effectiveAdapter.setupPreapproval === "function" ||
        typeof effectiveAdapter.submitTransaction === "function"),
  );

  const errorRetryAction: { label: string; onClick: () => void } | null =
    orderNeedsSignature && !firmQuoteExpired
      ? { label: "Retry Sign", onClick: handleSubmitOrder }
      : order !== null && (firmQuoteExpired || orderTerminal)
        ? {
            label: "Try Again",
            onClick: firmQuoteExpired
              ? () => {
                  void handleSwap();
                }
              : handleResetSwap,
          }
        : null;

  const isExecutingDone = activeStatusStr === "filled" || activeStatusStr === "settling";
  const progressSteps: ReadonlyArray<{
    id: string;
    label: string;
    state: "done" | "active" | "pending";
  }> = order
    ? [
        { id: "signed", label: "Transfer signed", state: "done" },
        {
          id: "executing",
          label: "Executing on Edel Spot",
          state: isExecutingDone ? "done" : "active",
        },
        {
          id: "delivering",
          label: `Delivering ${order.toAsset} to ${formattedOrderRecipient}`,
          state: isExecutingDone ? "active" : "pending",
        },
      ]
    : [];

  return (
    <div
      className="edel-sw-root"
      data-edel-theme={theme}
      data-edel-network={network}
      data-max-slippage-bps={maxSlippageBps}
      data-wallet-connected={isWalletConnected ? "true" : "false"}
      style={style}
    >
      <style>{getIsolatedWidgetCss(theme)}</style>

      <div className="edel-sw-header">
        <span className="edel-sw-brand">
          <EdelBrandMark size={20} className="edel-sw-brand-mark" />
          <span className="edel-sw-title">Edel Swap</span>
        </span>
        <span className="edel-sw-header-right">
          {activePartyId && (
            <span
              className="edel-sw-wallet-pill"
              data-testid="wallet-connected-pill"
              title={activePartyId}
            >
              <span className="edel-sw-wallet-dot" aria-hidden="true" />
              <span>{formatPartyId(activePartyId)}</span>
              {canDisconnectWallet && (
                <button
                  type="button"
                  className="edel-sw-wallet-disconnect"
                  aria-label="Disconnect wallet"
                  data-testid="wallet-disconnect-btn"
                  onClick={handleDisconnectWallet}
                >
                  &times;
                </button>
              )}
            </span>
          )}
          {!showInProgressView && !showSettledView && (
            <button
              ref={slippageTriggerRef}
              type="button"
              className="edel-sw-slippage-trigger"
              aria-label="Slippage settings"
              aria-expanded={slippageOpen}
              data-testid="slippage-trigger"
              onClick={() => {
                setOpenPicker(null);
                setSlippageOpen((open) => !open);
              }}
            >
              <SlidersIcon />
              <span>{formatCompactSlippagePercent(maxSlippageBps)} slippage</span>
            </button>
          )}
          <span className="edel-sw-badge">{network === "mainnet" ? "Mainnet" : "Testnet"}</span>
        </span>
      </div>

      {slippageOpen && !showInProgressView && !showSettledView && (
        <SlippagePopover
          maxSlippageBps={maxSlippageBps}
          customMode={customMode}
          customSlippageInput={customSlippageInput}
          onSelectPreset={handleSelectPreset}
          onCustomChange={handleCustomSlippageChange}
          onFocusCustom={() => setCustomMode(true)}
          onClose={() => setSlippageOpen(false)}
          popoverRef={slippagePopoverRef}
        />
      )}

      {order !== null && (
        <ol className="edel-sw-rail" aria-label="Swap steps" data-testid="swap-step-rail">
          {SWAP_RAIL_STEPS.map((label, idx) => {
            const state =
              rail.complete || idx < rail.index ? "done" : idx === rail.index ? "current" : "next";
            return (
              <li
                key={label}
                className="edel-sw-rail-step"
                data-state={state}
                aria-current={state === "current" ? "step" : undefined}
              >
                <span className="edel-sw-rail-inner">
                  <span className="edel-sw-rail-marker" aria-hidden="true">
                    {state === "done" ? (
                      <svg
                        width="12"
                        height="12"
                        viewBox="0 0 24 24"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                        aria-hidden="true"
                        focusable="false"
                      >
                        <path
                          d="M5 13L9.5 17.5L19 7.5"
                          stroke="currentColor"
                          strokeWidth="3"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    ) : (
                      idx + 1
                    )}
                  </span>
                  <span className="edel-sw-rail-label">{label}</span>
                </span>
              </li>
            );
          })}
        </ol>
      )}

      {showInProgressView && order ? (
        <div
          className="edel-sw-progress-view"
          data-testid="swap-progress-view"
          data-progress-stage={showSigningProgressView ? "signing" : activeStatusStr}
        >
          <div className="edel-sw-orbital" data-testid="swap-orbital-spinner" aria-hidden="true">
            <span className="edel-sw-orbital-glow" />
            <span className="edel-sw-orbital-ring" />
            <span className="edel-sw-orbital-ring-inner" />
            <span className="edel-sw-orbital-core">
              {showSigningProgressView ? <WalletIcon size={17} /> : <EdelBrandMark size={18} />}
            </span>
          </div>

          <div className="edel-sw-progress-copy">
            <h3 className="edel-sw-progress-title" data-testid="swap-progress-title">
              {showSigningProgressView
                ? `Confirm in ${walletName}`
                : `Swapping ${order.fromAmount} ${order.fromAsset} to ${order.toAsset}`}
            </h3>
            <p className="edel-sw-progress-sub" data-testid="swap-progress-subtitle">
              {showSigningProgressView
                ? `Approve the transfer of ${order.fromAmount} ${order.fromAsset} in your wallet.`
                : "Settlement is executing on Canton Network."}
            </p>
          </div>

          <span className="edel-sw-eta-badge" data-testid="swap-progress-eta">
            <span className="edel-sw-live-dot" aria-hidden="true" />
            <span>~{orderEtaSeconds}s</span>
          </span>

          {!showSigningProgressView && progressSteps.length > 0 && (
            <ol
              className="edel-sw-checklist"
              aria-label="Swap settlement progress"
              data-testid="swap-progress-checklist"
            >
              {progressSteps.map((step) => (
                <li
                  key={step.id}
                  className="edel-sw-check-item"
                  data-step-id={step.id}
                  data-step-state={step.state}
                >
                  <span className="edel-sw-check-indicator" aria-hidden="true">
                    {step.state === "done" ? (
                      <svg
                        width="11"
                        height="11"
                        viewBox="0 0 24 24"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                        aria-hidden="true"
                        focusable="false"
                      >
                        <path
                          d="M5 13L9.5 17.5L19 7.5"
                          stroke="currentColor"
                          strokeWidth="3"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    ) : step.state === "active" ? (
                      <span className="edel-sw-check-pulse" />
                    ) : null}
                  </span>
                  <span className="edel-sw-check-label">{step.label}</span>
                </li>
              ))}
            </ol>
          )}

          <ViewReceiptButton swapId={activeOrderId} onViewReceipt={onViewReceipt} />
        </div>
      ) : showSettledView && order ? (
        <div className="edel-sw-settled-view" data-testid="swap-settled-view">
          <div
            className="edel-sw-success-badge"
            data-testid="swap-settled-checkmark"
            aria-hidden="true"
          >
            <span className="edel-sw-success-glow" />
            <svg
              className="edel-sw-success-svg"
              viewBox="0 0 64 64"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
              focusable="false"
            >
              <circle className="edel-sw-success-circle" cx="32" cy="32" r="28" />
              <path className="edel-sw-success-check" d="M20 33.5L28 41.5L44.5 24" />
            </svg>
          </div>

          <h3 className="edel-sw-settled-title" data-testid="swap-settled-title">
            Swap complete
          </h3>

          <div className="edel-sw-receipt" data-testid="swap-settled-receipt">
            <div className="edel-sw-receipt-row">
              <span>Sent</span>
              <span className="edel-sw-receipt-value" data-testid="swap-receipt-sent">
                {order.fromAmount} {order.fromAsset}
              </span>
            </div>
            <div className="edel-sw-receipt-row">
              <span>Received</span>
              <span
                className="edel-sw-receipt-value"
                data-tone="accent"
                data-testid="swap-receipt-received"
              >
                {orderReceivedAmount} {order.toAsset}
              </span>
            </div>
            {order.fees && (
              <div className="edel-sw-receipt-row">
                <span>Total fees</span>
                <span className="edel-sw-receipt-value" data-testid="swap-receipt-fees">
                  {formatTotalSwapFees(order.fees, order.toAsset)}
                </span>
              </div>
            )}
            {orderRecipientPartyId && (
              <div className="edel-sw-receipt-row">
                <span>Recipient</span>
                <span
                  className="edel-sw-receipt-value edel-sw-receipt-mono"
                  data-testid="swap-receipt-recipient"
                  title={orderRecipientPartyId}
                >
                  {formattedOrderRecipient}
                </span>
              </div>
            )}
            {orderSettlementRef && (
              <div className="edel-sw-receipt-row">
                <span>Settlement ID</span>
                <span className="edel-sw-receipt-tx">
                  <span
                    className="edel-sw-receipt-mono"
                    data-testid="swap-receipt-tx"
                    title={orderSettlementRef}
                  >
                    {formatSettlementId(orderSettlementRef)}
                  </span>
                  <button
                    type="button"
                    className="edel-sw-copy-btn"
                    data-testid="swap-receipt-copy-btn"
                    data-copied={copiedTx ? "true" : "false"}
                    aria-label="Copy settlement ID"
                    onClick={handleCopySettlementId}
                  >
                    {copiedTx ? "Copied" : "Copy"}
                  </button>
                </span>
              </div>
            )}
          </div>

          <button
            type="button"
            className="edel-sw-cta"
            data-testid="swap-primary-cta"
            onClick={handleResetSwap}
          >
            Swap again
          </button>

          <ViewReceiptButton swapId={activeOrderId} onViewReceipt={onViewReceipt} />
        </div>
      ) : (
        <>
          <div className="edel-sw-pair" ref={pairRef}>
            <div className="edel-sw-box-wrap">
              <div
                className="edel-sw-box"
                data-pay="true"
                data-invalid={isInsufficientBalance || quoteError ? "true" : undefined}
              >
                <div className="edel-sw-label">
                  <span>You send</span>
                </div>
                <div className="edel-sw-row">
                  <input
                    aria-label="From amount"
                    className="edel-sw-input"
                    data-long={fromAmount.length > 10 ? "true" : undefined}
                    data-invalid={isInsufficientBalance || quoteError ? "true" : undefined}
                    inputMode="decimal"
                    value={fromAmount}
                    onChange={(e) => {
                      setFromAmount(normalizeDecimalInput(e.target.value));
                      setWalletError(null);
                    }}
                    placeholder="0"
                  />
                  <TokenPickerButton
                    ariaLabel="From asset"
                    testId="from-asset-selector"
                    value={fromAsset}
                    open={openPicker === "from"}
                    logoUrls={logoUrls}
                    onToggle={() => {
                      setSlippageOpen(false);
                      setOpenPicker((prev) => (prev === "from" ? null : "from"));
                    }}
                  />
                </div>
                <div className="edel-sw-box-sub">
                  <span className="edel-sw-box-sub-left">
                    {formattedFromUsd && (
                      <>
                        <span className="edel-sw-usd-value" data-testid="from-amount-usd">
                          {formattedFromUsd}
                        </span>
                        <span className="edel-sw-box-sub-sep" aria-hidden="true">
                          &middot;
                        </span>
                      </>
                    )}
                    <span className="edel-sw-token-name">
                      {getTokenDisplayName(fromAsset, assetNames[fromAsset])}
                    </span>
                  </span>
                  {hasWalletBalance && (
                    <span className="edel-sw-balance-wrap" data-testid="from-asset-balance-wrap">
                      <span
                        className="edel-sw-balance"
                        data-testid="from-asset-balance"
                        data-insufficient={isInsufficientBalance ? "true" : "false"}
                      >
                        Balance: {formattedFromBalance}
                      </span>
                      {numericFromBalance > 0 && (
                        <button
                          type="button"
                          className="edel-sw-max-btn"
                          data-testid="from-amount-max-btn"
                          aria-label={`Use maximum ${fromAsset} balance`}
                          onClick={handleMaxAmount}
                        >
                          Max
                        </button>
                      )}
                    </span>
                  )}
                </div>
              </div>

              {openPicker === "from" && (
                <TokenDropdown
                  ariaLabel="Select token to send"
                  testId="from-asset-dropdown"
                  value={fromAsset}
                  options={assetSymbols}
                  assetNames={assetNames}
                  logoUrls={logoUrls}
                  onSelect={handleSelectFromAsset}
                  onClose={() => setOpenPicker(null)}
                  placement="down"
                />
              )}
            </div>

            <button
              type="button"
              className="edel-sw-flip"
              aria-label="Flip swap pair"
              data-testid="flip-pair-btn"
              data-flip-count={flipCount}
              onClick={handleFlip}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="edel-sw-flip-icon"
                style={{ transform: `rotate(${flipCount * 180}deg)` }}
                aria-hidden="true"
                focusable="false"
              >
                <path
                  d="M7 4V20M7 4L3.5 7.5M7 4L10.5 7.5M17 20V4M17 20L13.5 16.5M17 20L20.5 16.5"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>

            <div className="edel-sw-box-wrap">
              <div className="edel-sw-box">
                <div className="edel-sw-label">
                  <span>You receive</span>
                  <span className="edel-sw-label-right">
                    {isExternalRecipientPreapproved && (
                      <span
                        className="edel-sw-recipient-status"
                        data-testid="recipient-preapproval-badge"
                        data-status="active"
                      >
                        Pre-approved
                      </span>
                    )}
                    {isExternalRecipientPreapprovalMissing && (
                      <span
                        className="edel-sw-recipient-status"
                        data-testid="recipient-preapproval-badge"
                        data-status="missing"
                      >
                        Pre-approval needed
                      </span>
                    )}
                    <span
                      className="edel-sw-recipient-pill"
                      data-testid="recipient-party-pill"
                      data-custom={isCustomRecipient ? "true" : "false"}
                      title={effectiveRecipientPartyId || "Connected wallet recipient"}
                    >
                      <span className="edel-sw-recipient-text">
                        {effectiveRecipientPartyId
                          ? formatPartyId(effectiveRecipientPartyId)
                          : "Recipient"}
                      </span>
                      <button
                        type="button"
                        className="edel-sw-recipient-edit-btn"
                        aria-label="Edit recipient Party ID"
                        aria-expanded={recipientEditorOpen}
                        data-testid="edit-recipient-btn"
                        onClick={handleToggleRecipientEditor}
                      >
                        <svg
                          width="11"
                          height="11"
                          viewBox="0 0 24 24"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                          aria-hidden="true"
                          focusable="false"
                        >
                          <path
                            d="M16.862 3.487a2.25 2.25 0 1 1 3.182 3.182L8.25 18.463 4 19.5l1.037-4.25L16.862 3.487Z"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </button>
                    </span>
                  </span>
                </div>
                {recipientEditorOpen && (
                  <div
                    className="edel-sw-recipient-editor"
                    data-testid="recipient-editor"
                    data-invalid={recipientError ? "true" : "false"}
                  >
                    <input
                      type="text"
                      aria-label="Recipient Canton Party ID"
                      data-testid="recipient-party-input"
                      className="edel-sw-recipient-input"
                      placeholder="Canton Party ID (hint::1220...)"
                      value={recipientDraft}
                      onChange={(e) => {
                        setRecipientDraft(e.target.value);
                        if (recipientError) setRecipientError(null);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleApplyRecipient();
                        } else if (e.key === "Escape") {
                          e.preventDefault();
                          setRecipientEditorOpen(false);
                          setRecipientError(null);
                        }
                      }}
                    />
                    {recipientError && (
                      <div
                        className="edel-sw-recipient-error"
                        role="alert"
                        data-testid="recipient-party-error"
                      >
                        {recipientError}
                      </div>
                    )}
                    <div className="edel-sw-recipient-actions">
                      <button
                        type="button"
                        className="edel-sw-recipient-btn edel-sw-recipient-btn-reset"
                        data-testid="recipient-reset-btn"
                        onClick={handleResetRecipient}
                      >
                        Use wallet
                      </button>
                      <button
                        type="button"
                        className="edel-sw-recipient-btn edel-sw-recipient-btn-apply"
                        data-testid="recipient-apply-btn"
                        onClick={handleApplyRecipient}
                      >
                        Apply
                      </button>
                    </div>
                  </div>
                )}
                <div className="edel-sw-row">
                  <input
                    aria-label="To amount"
                    className="edel-sw-input"
                    data-empty={!quote && !loadingQuote ? "true" : undefined}
                    data-long={(quote?.toAmount?.length ?? 0) > 10 ? "true" : undefined}
                    readOnly
                    value={loadingQuote ? "..." : (quote?.toAmount ?? "0")}
                  />
                  <TokenPickerButton
                    ariaLabel="To asset"
                    testId="to-asset-selector"
                    value={toAsset}
                    open={openPicker === "to"}
                    logoUrls={logoUrls}
                    onToggle={() => {
                      setSlippageOpen(false);
                      setOpenPicker((prev) => (prev === "to" ? null : "to"));
                    }}
                  />
                </div>
                <div className="edel-sw-box-sub">
                  <span className="edel-sw-box-sub-left">
                    {formattedToUsd && (
                      <>
                        <span className="edel-sw-usd-value" data-testid="to-amount-usd">
                          {formattedToUsd}
                        </span>
                        <span className="edel-sw-box-sub-sep" aria-hidden="true">
                          &middot;
                        </span>
                      </>
                    )}
                    <span className="edel-sw-token-name">
                      {getTokenDisplayName(toAsset, assetNames[toAsset])}
                    </span>
                  </span>
                  {quote?.estimatedSeconds !== undefined && (
                    <span className="edel-sw-label-meta">~{quote.estimatedSeconds}s</span>
                  )}
                </div>
              </div>

              {openPicker === "to" && (
                <TokenDropdown
                  ariaLabel="Select token to receive"
                  testId="to-asset-dropdown"
                  value={toAsset}
                  options={assetSymbols}
                  assetNames={assetNames}
                  logoUrls={logoUrls}
                  onSelect={handleSelectToAsset}
                  onClose={() => setOpenPicker(null)}
                  placement="up"
                />
              )}
            </div>
          </div>

          <QuoteSummarySection
            quote={quote}
            loadingQuote={loadingQuote}
            quoteError={quoteError}
            detailsOpen={detailsOpen}
            onToggleDetails={() => setDetailsOpen((open) => !open)}
            countdown={{
              showFirmCountdown,
              firmQuoteExpired,
              remainingSec,
              orderTerminal,
              ttlPercent,
            }}
            isSelfPreapprovalRequired={isSelfPreapprovalRequired}
            toAsset={toAsset}
          />

          {statusCaption && (
            <div
              className="edel-sw-status-caption"
              data-testid="swap-status-caption"
              data-tone={statusCaption.tone}
              data-order-status={order?.status}
            >
              <span>{statusCaption.text}</span>
              <strong>{statusCaption.badge}</strong>
            </div>
          )}

          {isExternalRecipientPreapprovalMissing && !walletSheetOpen && (
            <div
              className="edel-sw-warning"
              role="alert"
              data-testid="external-recipient-preapproval-warning"
            >
              Recipient needs {toAsset} TransferPreapproval before receiving directly.
            </div>
          )}

          {quoteError && !walletSheetOpen && (
            <div
              className={
                canEnablePreapproval ? "edel-sw-error edel-sw-error-stacked" : "edel-sw-error"
              }
              role="alert"
              data-testid="quote-error"
              data-layout={canEnablePreapproval ? "stacked" : "inline"}
            >
              <span className="edel-sw-error-body">{quoteError}</span>
              {canEnablePreapproval ? (
                <button
                  type="button"
                  className="edel-sw-error-action edel-sw-error-action-full"
                  data-testid="enable-preapproval-action"
                  disabled={enablingPreapproval}
                  onClick={handleEnablePreapproval}
                >
                  {enablingPreapproval
                    ? `Enabling ${preapprovalRequiredAsset}...`
                    : `Enable ${preapprovalRequiredAsset} Pre-approval`}
                </button>
              ) : (
                errorRetryAction && (
                  <button
                    type="button"
                    className="edel-sw-error-action"
                    data-testid="error-retry-action"
                    onClick={errorRetryAction.onClick}
                  >
                    {errorRetryAction.label}
                  </button>
                )
              )}
            </div>
          )}

          {walletError && !walletSheetOpen && (
            <div className="edel-sw-error" role="alert" data-testid="wallet-error">
              <span className="edel-sw-error-body">
                <span>{walletError.message}</span>
                {walletError.installUrl && (
                  <>
                    {" "}
                    <a
                      href={walletError.installUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="edel-sw-error-link"
                    >
                      {walletError.installLabel}
                    </a>
                  </>
                )}
              </span>
              {errorRetryAction && !walletError.installUrl && (
                <button
                  type="button"
                  className="edel-sw-error-action"
                  data-testid="error-retry-action"
                  onClick={errorRetryAction.onClick}
                >
                  {errorRetryAction.label}
                </button>
              )}
            </div>
          )}

          <button
            type="button"
            className="edel-sw-cta"
            data-testid="swap-primary-cta"
            disabled={ctaDisabled}
            onClick={ctaAction}
          >
            {showConnectWalletCta && (
              <WalletIcon size={17} className="edel-sw-cta-icon" testId="cta-wallet-icon" />
            )}
            {ctaText}
          </button>
        </>
      )}

      {walletSheetOpen && !isWalletConnected && (
        <div className="edel-sw-wallet-backdrop" data-testid="wallet-connect-backdrop">
          <button
            type="button"
            tabIndex={-1}
            className="edel-sw-wallet-scrim"
            aria-label="Dismiss wallet picker"
            onClick={handleCloseWalletSheet}
          />
          <div
            className="edel-sw-wallet-sheet"
            role="dialog"
            aria-modal="true"
            aria-label="Connect wallet"
            data-testid="wallet-connect-sheet"
          >
            <div className="edel-sw-wallet-sheet-header">
              <span className="edel-sw-wallet-sheet-title">Connect Wallet</span>
              <button
                type="button"
                className="edel-sw-wallet-sheet-close"
                aria-label="Close wallet picker"
                data-testid="wallet-sheet-close"
                onClick={handleCloseWalletSheet}
              >
                &times;
              </button>
            </div>
            <div className="edel-sw-wallet-sheet-desc">Select a wallet to sign Canton swaps</div>
            <div className="edel-sw-wallet-list">
              {availableAdapters.map((adapter, idx) => {
                const isConnectingThis = connectingWallet && connectingAdapterName === adapter.name;
                const adapterIconSrc = resolveWalletAdapterIconSrc(adapter);
                return (
                  <button
                    key={adapter.name}
                    type="button"
                    className="edel-sw-wallet-option"
                    data-testid={`wallet-option-${idx}`}
                    data-wallet-name={adapter.name}
                    disabled={connectingWallet}
                    onClick={() => handleSelectWalletAdapter(adapter)}
                  >
                    <span className="edel-sw-wallet-option-icon" aria-hidden="true">
                      {adapterIconSrc ? (
                        <img
                          src={adapterIconSrc}
                          alt=""
                          className="edel-sw-wallet-option-img"
                          data-testid={`wallet-option-icon-${idx}`}
                        />
                      ) : (
                        <WalletIcon size={18} />
                      )}
                    </span>
                    <span className="edel-sw-wallet-option-text">
                      <strong>{adapter.name}</strong>
                      <span>{getWalletAdapterSubtitle(adapter)}</span>
                    </span>
                    <span className="edel-sw-wallet-option-aside">
                      {isConnectingThis ? (
                        "Connecting..."
                      ) : (
                        <svg
                          width="15"
                          height="15"
                          viewBox="0 0 16 16"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                          aria-hidden="true"
                          focusable="false"
                        >
                          <path
                            d="M6 4L10 8L6 12"
                            stroke="currentColor"
                            strokeWidth="1.6"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
            {walletError && (
              <div className="edel-sw-error" role="alert" data-testid="wallet-error">
                <span>{walletError.message}</span>
                {walletError.installUrl && (
                  <>
                    {" "}
                    <a
                      href={walletError.installUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="edel-sw-error-link"
                    >
                      {walletError.installLabel}
                    </a>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
