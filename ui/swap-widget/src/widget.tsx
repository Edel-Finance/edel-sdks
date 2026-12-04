import { useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";
import {
  EdelClient,
  type EdelNetwork,
  type SwapOrder,
  type SwapOrderStatus,
  type SwapPair,
  type SwapQuote,
} from "@edel-finance/sdk";
import { getIsolatedWidgetCss, type SwapWidgetTheme } from "./theme.js";

export const SWAP_STATUS_STEPS: ReadonlyArray<{ status: SwapOrderStatus; label: string }> = [
  { status: "quoted", label: "Quoted" },
  { status: "awaiting_lock", label: "Awaiting Lock" },
  { status: "locked", label: "Locked" },
  { status: "filled", label: "Filled" },
  { status: "settled", label: "Settled" },
];

export const DEFAULT_SWAP_ASSETS = ["CC", "USDCx", "ETH", "BTC"] as const;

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
  /** Callback fired when an active swap reaches the "settled" state. */
  onSwapComplete?: (order: SwapOrder) => void;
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
    recipientAddress = "",
    integratorFeeBps,
    client: providedClient,
    initialQuote = null,
    initialOrder = null,
    onSwapComplete,
    onError,
    style,
  } = props;

  const effectiveIntegratorId = integratorId ?? partnerId;
  const client = useMemo(
    () => providedClient ?? new EdelClient({ network }),
    [providedClient, network],
  );

  const [pairs, setPairs] = useState<SwapPair[]>([]);
  const [fromAsset, setFromAsset] = useState<string>(defaultFrom ?? defaultFromAsset ?? "CC");
  const [toAsset, setToAsset] = useState<string>(defaultTo ?? defaultToAsset ?? "USDCx");
  const [fromAmount, setFromAmount] = useState<string>("100");
  const [recipient, setRecipient] = useState<string>(recipientAddress);
  const [quote, setQuote] = useState<SwapQuote | null>(initialQuote);
  const [order, setOrder] = useState<SwapOrder | null>(initialOrder);
  const [loadingQuote, setLoadingQuote] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [remainingSec, setRemainingSec] = useState<number>(initialQuote?.ttlSeconds ?? 0);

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

  // Hydrate tradable swap pairs from @edel-finance/sdk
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
    return () => {
      active = false;
    };
  }, [client]);

  // Fetch live RFQ quote when pair or input amount changes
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
        integratorId: effectiveIntegratorId,
        integratorFeeBps,
        recipientAddress: recipient || undefined,
      })
      .then((q) => {
        if (cancelled) return;
        setQuote(q);
        const secs = Math.max(0, Math.ceil((q.expiresAtEpochMs - Date.now()) / 1000));
        setRemainingSec(secs || q.ttlSeconds);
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
  }, [client, fromAsset, toAsset, fromAmount, effectiveIntegratorId, integratorFeeBps, recipient, onError]);

  // Countdown quote TTL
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

  // Subscribe to WebSocket live swap status transitions
  useEffect(() => {
    if (!order || order.status === "settled" || order.status === "failed" || order.status === "expired") {
      return;
    }
    const rt = client.realtime();
    const unsubscribe = rt.subscribeSwapOrder(order.orderId, (event) => {
      setOrder((prev) => {
        if (!prev || prev.orderId !== event.orderId) return prev;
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
  }, [client, order?.orderId, order?.status, onSwapComplete]);

  const handleFlip = () => {
    setFromAsset(toAsset);
    setToAsset(fromAsset);
  };

  const handleSwap = async () => {
    if (!quote || submitting) return;
    setSubmitting(true);
    setErrorMessage(null);
    try {
      const created = await client.createSwapOrder({
        quoteId: quote.quoteId,
        recipientAddress: recipient || "self",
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

  const ttlPercent =
    quote && quote.ttlSeconds > 0
      ? Math.max(0, Math.min(100, (remainingSec / quote.ttlSeconds) * 100))
      : 0;

  return (
    <div
      className="edel-sw-root"
      data-edel-theme={theme}
      data-edel-network={network}
      style={style}
    >
      <style>{getIsolatedWidgetCss(theme)}</style>

      <div className="edel-sw-header">
        <span className="edel-sw-title">Edel Swap</span>
        <span className="edel-sw-badge">
          {network === "mainnet" ? "MainNet" : "TestNet"}
        </span>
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
          <select
            aria-label="From asset"
            className="edel-sw-select"
            value={fromAsset}
            onChange={(e) => setFromAsset(e.target.value)}
          >
            {assetSymbols.map((sym) => (
              <option key={sym} value={sym}>
                {sym}
              </option>
            ))}
          </select>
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
          <select
            aria-label="To asset"
            className="edel-sw-select"
            value={toAsset}
            onChange={(e) => setToAsset(e.target.value)}
          >
            {assetSymbols.map((sym) => (
              <option key={sym} value={sym}>
                {sym}
              </option>
            ))}
          </select>
        </div>
      </div>

      {quote && (
        <div className="edel-sw-fees" data-testid="quote-fee-breakdown">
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
            <span>
              Integrator markup ({formatBps(quote.fees.integratorFeeBps)})
            </span>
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
            <span>Order {order.orderId}</span>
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
