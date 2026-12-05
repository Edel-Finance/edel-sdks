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
import {
  EdelBrandMark,
  getTokenDisplayName,
  isValidHttpsLogoUrl,
  TokenOnChainLogo,
} from "./logos.js";
import { getIsolatedWidgetCss, type SwapWidgetTheme } from "./theme.js";
import {
  createSupaWalletAdapter,
  formatPartyId,
  SupaWalletNotFoundError,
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
    if (order.status === "settled") return { index: 3, complete: true };
    if (order.status === "filled") return { index: 3, complete: false };
    return { index: 2, complete: false };
  }
  if (quote) return { index: 1, complete: false };
  return { index: 0, complete: false };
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
  /** Custom label for the primary swap CTA button when connected. Defaults to "Swap". */
  ctaLabel?: string;
  /** Optional custom wallet adapter (defaults to built-in Supa Wallet connector). */
  walletAdapter?: SwapWidgetWalletAdapter;
  /** Optional already-connected Canton party ID supplied by the host application. */
  connectedPartyId?: string;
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
    <div className="edel-sw-token-menu" role="listbox" aria-label={ariaLabel} data-testid={testId}>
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
    ctaLabel,
    walletAdapter,
    connectedPartyId,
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
  const [openPicker, setOpenPicker] = useState<"from" | "to" | null>(null);
  const [flipCount, setFlipCount] = useState<number>(0);
  const [detailsOpen, setDetailsOpen] = useState<boolean>(false);
  const [internalPartyId, setInternalPartyId] = useState<string | null>(null);
  const [connectingWallet, setConnectingWallet] = useState<boolean>(false);
  const [walletInstallUrl, setWalletInstallUrl] = useState<string | null>(null);

  const effectiveAdapter = useMemo(
    () => walletAdapter ?? createSupaWalletAdapter(),
    [walletAdapter],
  );
  const walletName = effectiveAdapter.name || "Supa Wallet";
  const activePartyId = connectedPartyId?.trim() || internalPartyId;
  const isWalletConnected = Boolean(activePartyId);
  const canDisconnectWallet = Boolean(
    activePartyId && (!connectedPartyId?.trim() || onWalletDisconnect),
  );

  const completedRef = useRef<string | null>(null);
  const pairRef = useRef<HTMLDivElement | null>(null);

  // Close open token dropdown on outside click or Escape
  useEffect(() => {
    if (!openPicker) return;
    const handlePointerDown = (event: PointerEvent) => {
      const container = pairRef.current;
      if (!container) return;
      const path = typeof event.composedPath === "function" ? event.composedPath() : [];
      if (path.length > 0 ? !path.includes(container) : !container.contains(event.target as Node)) {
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
    const prevFrom = fromAsset;
    const prevTo = toAsset;
    setFromAsset(prevTo);
    setToAsset(prevFrom);
    setFlipCount((c) => c + 1);
    setOpenPicker(null);
  };

  const handleSelectFromAsset = (next: string) => {
    if (next === toAsset) {
      setToAsset(fromAsset);
    }
    setFromAsset(next);
  };

  const handleSelectToAsset = (next: string) => {
    if (next === fromAsset) {
      setFromAsset(toAsset);
    }
    setToAsset(next);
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

  const handleConnectWallet = async () => {
    if (connectingWallet) return;
    setConnectingWallet(true);
    setErrorMessage(null);
    setWalletInstallUrl(null);
    try {
      const account = await effectiveAdapter.connect();
      setInternalPartyId(account.partyId);
      onWalletConnect?.(account);
    } catch (err: unknown) {
      const e = err instanceof Error ? err : new Error(String(err));
      setErrorMessage(e.message);
      if (err instanceof SupaWalletNotFoundError) {
        setWalletInstallUrl(err.installUrl);
      }
      onError?.(e);
    } finally {
      setConnectingWallet(false);
    }
  };

  const handleDisconnectWallet = async () => {
    setErrorMessage(null);
    setWalletInstallUrl(null);
    try {
      await effectiveAdapter.disconnect?.();
    } catch {
      // Ignore provider disconnect errors and clear local session state
    }
    setInternalPartyId(null);
    onWalletDisconnect?.();
  };

  const handleSwap = async () => {
    if (!quote || submitting) return;
    setSubmitting(true);
    setErrorMessage(null);
    setWalletInstallUrl(null);
    try {
      const created = await client.createSwapOrder({
        quoteId: quote.quoteId,
        recipientAddress: recipient || activePartyId || "self",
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
    setWalletInstallUrl(null);
    try {
      const targetSwapId = order.swapId ?? order.orderId;
      if (typeof effectiveAdapter.signAllocation === "function") {
        await effectiveAdapter.signAllocation({
          swapId: targetSwapId,
          quoteId: order.quoteId,
          fromAsset: order.fromAsset,
          fromAmount: order.fromAmount,
          toAsset: order.toAsset,
          minReceived: order.minReceived,
          recipientAddress: recipient || activePartyId || undefined,
        });
      }
      const submitted = await client.submitSwapOrder(targetSwapId, {
        senderAddress: activePartyId || recipient || undefined,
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
      if (err instanceof SupaWalletNotFoundError) {
        setWalletInstallUrl(err.installUrl);
      }
      onError?.(e);
    } finally {
      setSubmittingSigned(false);
    }
  };

  const handleResetSwap = () => {
    setOrder(null);
    setErrorMessage(null);
    setWalletInstallUrl(null);
  };

  const effectiveTtlSeconds = quote?.ttlSeconds || DEFAULT_WIDGET_QUOTE_TTL_SECONDS;
  const ttlPercent =
    quote && effectiveTtlSeconds > 0
      ? Math.max(0, Math.min(100, (remainingSec / effectiveTtlSeconds) * 100))
      : 0;

  const parsedFromAmount = Number(fromAmount);
  const hasPositiveAmount = Number.isFinite(parsedFromAmount) && parsedFromAmount > 0;
  const orderNeedsSignature =
    order !== null && (order.status === "quoted" || order.status === "awaiting_lock");
  const orderSettling = order !== null && (order.status === "locked" || order.status === "filled");
  const orderTerminal =
    order !== null &&
    (order.status === "settled" || order.status === "failed" || order.status === "expired");
  const rail = getSwapRailProgress(quote, order);
  const primaryCtaLabel = ctaLabel?.trim() || "Swap";

  let ctaText: string;
  let ctaDisabled: boolean;
  let ctaAction: () => void;

  if (!isWalletConnected && !order) {
    ctaText = connectingWallet ? "Connecting..." : `Connect ${walletName}`;
    ctaDisabled = connectingWallet;
    ctaAction = handleConnectWallet;
  } else if (orderTerminal) {
    ctaText = "Swap again";
    ctaDisabled = false;
    ctaAction = handleResetSwap;
  } else if (orderNeedsSignature) {
    ctaText = submittingSigned ? "Signing..." : `Sign in ${walletName}`;
    ctaDisabled = submittingSigned;
    ctaAction = handleSubmitOrder;
  } else if (orderSettling) {
    ctaText = "Settling...";
    ctaDisabled = true;
    ctaAction = () => {};
  } else {
    ctaText = !hasPositiveAmount
      ? "Enter an amount"
      : submitting
        ? "Executing swap..."
        : loadingQuote
          ? "Fetching live quote..."
          : primaryCtaLabel;
    ctaDisabled = !hasPositiveAmount || !quote || submitting || remainingSec === 0;
    ctaAction = handleSwap;
  }

  let statusCaption: {
    text: string;
    badge: string;
    tone: "default" | "success" | "danger";
  } | null = null;
  if (order) {
    const id = order.swapId ?? order.orderId;
    if (order.status === "settled") {
      statusCaption = {
        text: `Settled ${order.fromAmount} ${order.fromAsset} to ${order.toAmount} ${order.toAsset}`,
        badge: "Settled",
        tone: "success",
      };
    } else if (order.status === "failed" || order.status === "expired") {
      statusCaption = {
        text: `Order ${id} ${order.status}`,
        badge: order.status === "failed" ? "Failed" : "Expired",
        tone: "danger",
      };
    } else if (order.status === "filled") {
      statusCaption = {
        text: `Order ${id} filled, finalizing on Canton...`,
        badge: "Filled",
        tone: "default",
      };
    } else if (order.status === "locked") {
      statusCaption = {
        text: `Order ${id} locked, filling on Canton...`,
        badge: "Locked",
        tone: "default",
      };
    } else {
      statusCaption = {
        text: `Order ${id} ready to sign in ${walletName}`,
        badge: "Sign",
        tone: "default",
      };
    }
  }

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
          <span className="edel-sw-badge">{network === "mainnet" ? "Mainnet" : "Testnet"}</span>
        </span>
      </div>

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

      <div className="edel-sw-pair" ref={pairRef}>
        <div className="edel-sw-box-wrap">
          <div className="edel-sw-box" data-pay="true">
            <div className="edel-sw-label">
              <span>You send</span>
              <span className="edel-sw-label-meta">Canton Network</span>
            </div>
            <div className="edel-sw-row">
              <input
                aria-label="From amount"
                className="edel-sw-input"
                inputMode="decimal"
                value={fromAmount}
                onChange={(e) => setFromAmount(e.target.value)}
                placeholder="0"
              />
              <TokenPickerButton
                ariaLabel="From asset"
                testId="from-asset-selector"
                value={fromAsset}
                open={openPicker === "from"}
                logoUrls={logoUrls}
                onToggle={() => setOpenPicker((prev) => (prev === "from" ? null : "from"))}
              />
            </div>
            <div className="edel-sw-box-sub">
              <span>{getTokenDisplayName(fromAsset, assetNames[fromAsset])}</span>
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
            width="15"
            height="15"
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
              {quote?.estimatedSeconds !== undefined && (
                <span className="edel-sw-label-meta">~{quote.estimatedSeconds}s</span>
              )}
            </div>
            <div className="edel-sw-row">
              <input
                aria-label="To amount"
                className="edel-sw-input"
                data-empty={!quote && !loadingQuote ? "true" : undefined}
                readOnly
                value={loadingQuote ? "..." : (quote?.toAmount ?? "0")}
              />
              <TokenPickerButton
                ariaLabel="To asset"
                testId="to-asset-selector"
                value={toAsset}
                open={openPicker === "to"}
                logoUrls={logoUrls}
                onToggle={() => setOpenPicker((prev) => (prev === "to" ? null : "to"))}
              />
            </div>
            <div className="edel-sw-box-sub">
              <span>{getTokenDisplayName(toAsset, assetNames[toAsset])}</span>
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
            />
          )}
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
          className="edel-sw-quote"
          data-testid="quote-fee-breakdown"
          data-min-amount-out-atoms={quote.minAmountOutAtoms}
        >
          <button
            type="button"
            className="edel-sw-quote-toggle"
            aria-expanded={detailsOpen}
            data-testid="quote-details-toggle"
            onClick={() => setDetailsOpen((open) => !open)}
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
                  {quote.fees.networkFeeAmount} {quote.fees.networkFeeAsset}
                </span>
              </span>
              <span className="edel-sw-quote-ttl" data-testid="quote-ttl-countdown">
                {remainingSec}s
              </span>
              <svg
                width="14"
                height="14"
                viewBox="0 0 16 16"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="edel-sw-quote-chevron"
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
            </span>
            <span className="edel-sw-ttl-bar" data-testid="quote-ttl-bar">
              <span className="edel-sw-ttl-fill" style={{ width: `${ttlPercent}%` }} />
            </span>
          </button>

          {detailsOpen && (
            <div className="edel-sw-fees" data-testid="quote-details-panel">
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
            </div>
          )}
        </div>
      )}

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

      {errorMessage && (
        <div className="edel-sw-error" role="alert">
          <span>{errorMessage}</span>
          {walletInstallUrl && (
            <a
              href={walletInstallUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="edel-sw-error-link"
            >
              Install Supa Wallet
            </a>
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
        {ctaText}
      </button>
    </div>
  );
}
