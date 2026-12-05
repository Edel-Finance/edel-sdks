import {
  DEFAULT_MAX_SLIPPAGE_BPS,
  DEFAULT_QUOTE_TTL_SECONDS,
  EdelClient,
  type EdelNetwork,
  MAX_SLIPPAGE_BPS,
  type MarketSummary,
  MIN_SLIPPAGE_BPS,
  type SwapOrder,
  type SwapOrderStatus,
  type SwapPair,
  type SwapQuote,
} from "@edel-finance/sdk";
import type { CSSProperties } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { EdelBrandMark, isValidHttpsLogoUrl, TokenLogo } from "./logos.js";
import { getIsolatedWidgetCss, type SwapWidgetTheme } from "./theme.js";

export const SWAP_STATUS_STEPS: ReadonlyArray<{ status: SwapOrderStatus; label: string }> = [
  { status: "quoted", label: "Quoted" },
  { status: "awaiting_lock", label: "Awaiting Lock" },
  { status: "locked", label: "Locked" },
  { status: "filled", label: "Filled" },
  { status: "settled", label: "Settled" },
];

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
 * Parse a user-entered custom slippage percentage string (e.g. "1.5" -> 150 bps).
 * Returns null if the input is outside 0.01%..50.00% (1..5000 bps).
 */
export function parseCustomSlippagePercent(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const pct = Number(trimmed);
  if (!Number.isFinite(pct) || pct <= 0) return null;
  const bps = Math.round(pct * 100);
  if (bps < MIN_SLIPPAGE_BPS || bps > MAX_SLIPPAGE_BPS) return null;
  return bps;
}

export interface EdelSwapWidgetProps {
  /** Integrator / partner identifier for fee attribution (SuperNova, Loop, etc.). */
  integratorId?: string;
  /** Backwards-compatible alias for integratorId. */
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
  /** Optional integrator fee markup in basis points. */
  integratorFeeBps?: number;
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

interface TokenSelectorProps {
  ariaLabel: string;
  value: string;
  options: readonly string[];
  logoUrls?: Readonly<Record<string, string>>;
  onChange: (next: string) => void;
  testId: string;
}

function TokenSelector({
  ariaLabel,
  value,
  options,
  logoUrls,
  onChange,
  testId,
}: TokenSelectorProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: PointerEvent) => {
      const container = containerRef.current;
      if (!container) return;
      const path = typeof event.composedPath === "function" ? event.composedPath() : [];
      if (path.length > 0 ? !path.includes(container) : !container.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div className="edel-sw-token-picker" ref={containerRef} data-testid={testId}>
      <button
        type="button"
        className="edel-sw-token-trigger"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        data-selected-asset={value}
        onClick={() => setOpen((prev) => !prev)}
      >
        <TokenLogo
          symbol={value}
          size={22}
          className="edel-sw-token-icon"
          logoUrl={logoUrls?.[value]}
        />
        <span className="edel-sw-token-symbol">{value}</span>
        <svg
          width="12"
          height="12"
          viewBox="0 0 12 12"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="edel-sw-token-chevron"
          aria-hidden="true"
          focusable="false"
        >
          <path
            d="M3 4.5L6 7.5L9 4.5"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {open && (
        <div className="edel-sw-token-menu" role="listbox" aria-label={ariaLabel}>
          {options.map((sym) => {
            const selected = sym === value;
            return (
              <button
                key={sym}
                type="button"
                role="option"
                aria-selected={selected}
                className="edel-sw-token-option"
                data-token-option={sym}
                onClick={() => {
                  onChange(sym);
                  setOpen(false);
                }}
              >
                <span className="edel-sw-token-option-main">
                  <TokenLogo
                    symbol={sym}
                    size={20}
                    className="edel-sw-token-icon"
                    logoUrl={logoUrls?.[sym]}
                  />
                  <span>{sym}</span>
                </span>
                {selected && (
                  <span className="edel-sw-token-check" aria-hidden="true">
                    ✓
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function EdelSwapWidget(props: EdelSwapWidgetProps) {
  const {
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
    integratorFeeBps,
    client: providedClient,
    initialQuote = null,
    initialOrder = null,
    initialLogoUrls,
    onQuote,
    onSlippageChange,
    onSwapComplete,
    onOrderSubmitted,
    onError,
    style,
  } = props;

  const effectiveIntegratorId = integratorId ?? partnerId;
  const client = useMemo(
    () => providedClient ?? new EdelClient({ network }),
    [providedClient, network],
  );

  const initialSlippage = resolveInitialSlippageBps(defaultMaxSlippageBps);
  const isInitialPreset = (SLIPPAGE_PRESETS_BPS as readonly number[]).includes(initialSlippage);

  const [pairs, setPairs] = useState<SwapPair[]>([]);
  const [logoUrls, setLogoUrls] = useState<Record<string, string>>(() => ({
    ...initialLogoUrls,
  }));
  const [fromAsset, setFromAsset] = useState<string>(defaultFrom ?? defaultFromAsset ?? "CC");
  const [toAsset, setToAsset] = useState<string>(defaultTo ?? defaultToAsset ?? "USDCx");
  const [fromAmount, setFromAmount] = useState<string>("100");
  const [recipient] = useState<string>(recipientAddress);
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
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [remainingSec, setRemainingSec] = useState<number>(
    initialQuote?.ttlSeconds ?? DEFAULT_WIDGET_QUOTE_TTL_SECONDS,
  );

  const completedRef = useRef<string | null>(null);

  const assetSymbols = useMemo(() => {
    if (pairs.length === 0) return [...DEFAULT_SWAP_ASSETS];
    const set = new Set<string>();
    for (const pair of pairs) {
      if (pair.active) {
        set.add(pair.fromAsset.symbol);
        set.add(pair.toAsset.symbol);
      }
    }
    return set.size > 0 ? Array.from(set) : [...DEFAULT_SWAP_ASSETS];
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
        .then((markets) => {
          if (!active || !Array.isArray(markets)) return;
          const next = extractMarketLogoUrls(markets);
          if (Object.keys(next).length > 0) {
            setLogoUrls((prev) => ({ ...prev, ...next }));
          }
        });
    }

    return () => {
      active = false;
    };
  }, [client]);

  // Fetch live RFQ quote when pair, amount, or maxSlippageBps changes
  useEffect(() => {
    const parsedAmount = Number(fromAmount);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0 || fromAsset === toAsset) {
      setQuote(null);
      return;
    }

    let cancelled = false;
    setLoadingQuote(true);
    setErrorMessage(null);

    client
      .getSwapQuote({
        fromAsset,
        toAsset,
        fromAmount,
        maxSlippageBps,
        integratorId: effectiveIntegratorId,
        integratorFeeBps,
        recipientAddress: recipient || undefined,
      })
      .then((q) => {
        if (cancelled) return;
        setQuote(q);
        const fallbackTtl = q.ttlSeconds || DEFAULT_WIDGET_QUOTE_TTL_SECONDS;
        const secs = Math.max(0, Math.ceil((q.expiresAtEpochMs - Date.now()) / 1000));
        setRemainingSec(secs || fallbackTtl);
        onQuote?.(q);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const e = err instanceof Error ? err : new Error(String(err));
        setErrorMessage(e.message);
        onError?.(e);
      })
      .finally(() => {
        if (!cancelled) setLoadingQuote(false);
      });

    return () => {
      cancelled = true;
    };
  }, [
    client,
    fromAsset,
    toAsset,
    fromAmount,
    maxSlippageBps,
    effectiveIntegratorId,
    integratorFeeBps,
    recipient,
    onQuote,
    onError,
  ]);

  // Countdown quote TTL (20s default window)
  useEffect(() => {
    if (!quote) return;
    const tick = () => {
      const secs = Math.max(0, Math.ceil((quote.expiresAtEpochMs - Date.now()) / 1000));
      setRemainingSec(secs);
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [quote]);

  const activeOrderId = order?.swapId ?? order?.orderId;
  const activeOrderStatus = order?.status;

  // Subscribe to WebSocket live swap status transitions
  useEffect(() => {
    if (
      !activeOrderId ||
      activeOrderStatus === "settled" ||
      activeOrderStatus === "failed" ||
      activeOrderStatus === "expired"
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
        if (next.status === "settled" && completedRef.current !== next.orderId) {
          completedRef.current = next.orderId;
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
    setFromAsset(toAsset);
    setToAsset(fromAsset);
  };

  const handleSelectPreset = (bps: number) => {
    setCustomMode(false);
    setCustomSlippageInput("");
    setMaxSlippageBps(bps);
    onSlippageChange?.(bps);
  };

  const handleCustomSlippageChange = (raw: string) => {
    setCustomMode(true);
    setCustomSlippageInput(raw);
    const parsed = parseCustomSlippagePercent(raw);
    if (parsed !== null) {
      setMaxSlippageBps(parsed);
      onSlippageChange?.(parsed);
    }
  };

  const handleSwap = async () => {
    if (!quote || submitting) return;
    setSubmitting(true);
    setErrorMessage(null);
    try {
      const created = await client.createSwapOrder({
        quoteId: quote.quoteId,
        recipientAddress: recipient || "self",
        maxSlippageBps,
        integratorId: effectiveIntegratorId,
      });
      setOrder(created);
      if (created.status === "settled" && completedRef.current !== created.orderId) {
        completedRef.current = created.orderId;
        onSwapComplete?.(created);
      }
    } catch (err: unknown) {
      const e = err instanceof Error ? err : new Error(String(err));
      setErrorMessage(e.message);
      onError?.(e);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitOrder = async () => {
    if (!order || submittingSigned) return;
    setSubmittingSigned(true);
    setErrorMessage(null);
    try {
      const targetSwapId = order.swapId ?? order.orderId;
      const submitted = await client.submitSwapOrder(targetSwapId, {
        senderAddress: recipient || undefined,
      });
      setOrder(submitted);
      onOrderSubmitted?.(submitted);
      if (submitted.status === "settled" && completedRef.current !== submitted.orderId) {
        completedRef.current = submitted.orderId;
        onSwapComplete?.(submitted);
      }
    } catch (err: unknown) {
      const e = err instanceof Error ? err : new Error(String(err));
      setErrorMessage(e.message);
      onError?.(e);
    } finally {
      setSubmittingSigned(false);
    }
  };

  const effectiveTtlSeconds = quote?.ttlSeconds || DEFAULT_WIDGET_QUOTE_TTL_SECONDS;
  const ttlPercent =
    quote && effectiveTtlSeconds > 0
      ? Math.max(0, Math.min(100, (remainingSec / effectiveTtlSeconds) * 100))
      : 0;

  const canSubmitOrder =
    order !== null && (order.status === "quoted" || order.status === "awaiting_lock");

  return (
    <div
      className="edel-sw-root"
      data-edel-theme={theme}
      data-edel-network={network}
      data-max-slippage-bps={maxSlippageBps}
      style={style}
    >
      <style>{getIsolatedWidgetCss(theme)}</style>

      <div className="edel-sw-header">
        <span className="edel-sw-brand">
          <EdelBrandMark size={22} className="edel-sw-brand-mark" />
          <span className="edel-sw-title">Edel Swap</span>
        </span>
        <span className="edel-sw-badge">{network === "mainnet" ? "MainNet" : "TestNet"}</span>
      </div>

      <div className="edel-sw-box">
        <div className="edel-sw-label">You pay</div>
        <div className="edel-sw-row">
          <input
            aria-label="From amount"
            className="edel-sw-input"
            inputMode="decimal"
            value={fromAmount}
            onChange={(e) => setFromAmount(e.target.value)}
            placeholder="0.00"
          />
          <TokenSelector
            ariaLabel="From asset"
            testId="from-asset-selector"
            value={fromAsset}
            options={assetSymbols}
            logoUrls={logoUrls}
            onChange={setFromAsset}
          />
        </div>
      </div>

      <div className="edel-sw-flip-wrap">
        <button
          type="button"
          className="edel-sw-flip"
          aria-label="Flip swap pair"
          onClick={handleFlip}
        >
          ↕
        </button>
      </div>

      <div className="edel-sw-box">
        <div className="edel-sw-label">You receive</div>
        <div className="edel-sw-row">
          <input
            aria-label="To amount"
            className="edel-sw-input"
            readOnly
            value={loadingQuote ? "..." : (quote?.toAmount ?? "0.00")}
          />
          <TokenSelector
            ariaLabel="To asset"
            testId="to-asset-selector"
            value={toAsset}
            options={assetSymbols}
            logoUrls={logoUrls}
            onChange={setToAsset}
          />
        </div>
      </div>

      <div className="edel-sw-slippage" data-testid="slippage-selector">
        <div className="edel-sw-slippage-header">
          <span>Max slippage</span>
          <strong>{formatBps(maxSlippageBps)}</strong>
        </div>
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
                onClick={() => handleSelectPreset(bps)}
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
              onFocus={() => setCustomMode(true)}
              onChange={(e) => handleCustomSlippageChange(e.target.value)}
            />
            <span className="edel-sw-custom-suffix">%</span>
          </div>
        </fieldset>
      </div>

      {quote && (
        <div
          className="edel-sw-fees"
          data-testid="quote-fee-breakdown"
          data-min-amount-out-atoms={quote.minAmountOutAtoms}
        >
          <div className="edel-sw-fee-line">
            <span>Rate</span>
            <strong>
              1 {quote.fromAsset} = {quote.rate} {quote.toAsset}
            </strong>
          </div>
          <div className="edel-sw-fee-line">
            <span>Edel RFQ fee ({formatBps(quote.fees.edelRfqFeeBps)})</span>
            <strong>
              {quote.fees.edelRfqFeeAmount} {quote.toAsset}
            </strong>
          </div>
          <div className="edel-sw-fee-line">
            <span>Network fee</span>
            <strong>
              {quote.fees.networkFeeAmount} {quote.fees.networkFeeAsset}
            </strong>
          </div>
          <div className="edel-sw-fee-line">
            <span>Integrator markup ({formatBps(quote.fees.integratorFeeBps)})</span>
            <strong>
              {quote.fees.integratorFeeAmount} {quote.toAsset}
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
            <span>Quote expires in</span>
            <strong>{remainingSec}s</strong>
          </div>
          <div className="edel-sw-ttl-bar">
            <div className="edel-sw-ttl-fill" style={{ width: `${ttlPercent}%` }} />
          </div>
        </div>
      )}

      {order && (
        <div className="edel-sw-tracker" data-testid="swap-status-tracker">
          <div className="edel-sw-fee-line">
            <span>Order {order.swapId ?? order.orderId}</span>
            <strong>{order.status}</strong>
          </div>
          <div className="edel-sw-steps">
            {SWAP_STATUS_STEPS.map((step) => (
              <div
                key={step.status}
                className="edel-sw-step"
                data-status={step.status}
                data-state={getStepState(step.status, order.status)}
              >
                {step.label}
              </div>
            ))}
          </div>
          {canSubmitOrder && (
            <button
              type="button"
              className="edel-sw-submit-btn"
              data-testid="submit-swap-order-btn"
              disabled={submittingSigned}
              onClick={handleSubmitOrder}
            >
              {submittingSigned ? "Submitting swap..." : "Submit Swap Order"}
            </button>
          )}
        </div>
      )}

      {errorMessage && (
        <div className="edel-sw-error" role="alert">
          {errorMessage}
        </div>
      )}

      <button
        type="button"
        className="edel-sw-cta"
        disabled={!quote || submitting || remainingSec === 0}
        onClick={handleSwap}
      >
        {submitting
          ? "Executing swap..."
          : loadingQuote
            ? "Fetching live quote..."
            : `Swap ${fromAsset} to ${toAsset}`}
      </button>
    </div>
  );
}
