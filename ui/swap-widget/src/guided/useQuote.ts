import {
  type EdelClient,
  formatSwapQuoteError,
  formatTotalSwapFees,
  type MarketSummary,
  matchesSwapQuote,
  type SwapPair,
  type SwapQuote,
  type SwapQuoteRequest,
  validateSwapAmountForPair,
} from "@edel-finance/sdk";
import { useEffect, useMemo, useRef, useState } from "react";
import type { SwapWidgetWalletAdapter } from "../wallet.js";
import { DEFAULT_SWAP_ASSETS, formatWalletBalance, resolveSwapRoute } from "../widget.js";

export interface Wallet {
  partyId: string;
  adapter: SwapWidgetWalletAdapter;
}
export function useBalances(wallet: Wallet | null, version: number) {
  const [retry, setRetry] = useState(0);
  const [data, setData] = useState<{
    wallet: Wallet;
    version: number;
    values: Record<string, string> | null;
  }>();
  useEffect(() => {
    if (!wallet?.adapter.getBalances) {
      setData(undefined);
      return;
    }
    let active = true;
    const load = async () => {
      try {
        if (!wallet.adapter.getBalances) throw Error();
        const values = await wallet.adapter.getBalances();
        if (active) setData({ wallet, version, values });
      } catch {
        if (active) setData({ wallet, version, values: null });
      }
    };
    void retry;
    void load();
    return () => {
      active = false;
    };
  }, [wallet, version, retry]);
  const values = data?.wallet === wallet && data.version === version ? data.values : undefined;
  return {
    failed: values === null,
    reload: () => {
      setData(undefined);
      setRetry((n) => n + 1);
    },
    balance: (symbol: string) => {
      if (!values) return;
      const key = Object.keys(values).find((k) => k.toLowerCase() === symbol.toLowerCase());
      return formatWalletBalance(key ? values[key] : "0");
    },
  };
}

export function useAssets(client: EdelClient) {
  const [markets, setMarkets] = useState<MarketSummary[]>([]);
  const [pairs, setPairs] = useState<SwapPair[]>([]);
  useEffect(() => {
    let active = true;
    client
      .getMarkets?.()
      .then((list) => {
        if (active) setMarkets(list);
      })
      .catch(() => {});
    client
      .getSwapPairs()
      .then((list) => {
        if (active)
          setPairs(list.filter((p) => p.active && p.fromAsset.symbol && p.toAsset.symbol));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [client]);
  const names = useMemo(
    () =>
      Object.fromEntries(
        pairs.flatMap((p) => [p.fromAsset, p.toAsset]).map((a) => [a.symbol, a.name]),
      ),
    [pairs],
  );
  return {
    pairs,
    names,
    markets,
    symbols: pairs.length ? Object.keys(names) : DEFAULT_SWAP_ASSETS,
  };
}

export function totalFees({ fees, toAsset }: Pick<SwapQuote, "fees" | "toAsset">) {
  return formatTotalSwapFees(fees, toAsset);
}
export function needsApproval(q: SwapQuote) {
  return q.preapprovalRequired || q.recipientPreapprovalStatus === "missing";
}
export function recipientReady(q: SwapQuote) {
  return !needsApproval(q) && q.recipientPreapprovalStatus === "active";
}
export function impactWarning(bps: number) {
  if (bps <= 100) return null;
  const high = bps > 500;
  return {
    high,
    text: `${high ? "High" : "Elevated"} price impact of ${(bps / 100).toFixed(2)}%. Check the amount before continuing.`,
  };
}
interface Result {
  key: string;
  quote?: SwapQuote;
  expired?: boolean;
  error?: string;
  loading: boolean;
}
export function useQuote(
  client: EdelClient,
  request: SwapQuoteRequest,
  pairs: SwapPair[],
  paused: boolean,
  initialQuote?: SwapQuote | null,
  onQuote?: (q: SwapQuote) => void,
  onError?: (e: Error) => void,
) {
  const [nonce, setNonce] = useState(0);
  const key = JSON.stringify(request);
  const [result, setResult] = useState<Result | undefined>(() =>
    initialQuote && matchesSwapQuote(initialQuote, request)
      ? { key, quote: initialQuote, loading: false }
      : undefined,
  );
  const callbacks = useRef({ onQuote, onError });
  callbacks.current = { onQuote, onError };
  const { fromAsset, toAsset, fromAmount } = request;
  const route = pairs.length ? resolveSwapRoute(pairs, fromAsset, toAsset) : null;
  const valid = Number(fromAmount) > 0 && Number.isFinite(Number(fromAmount));
  const invalid =
    valid &&
    ((fromAmount.split(".")[1]?.length ?? 0) > 10
      ? "Use at most 10 decimal places."
      : pairs.length && !route
        ? "No route for this pair. Choose another receiving asset."
        : validateSwapAmountForPair(pairs, fromAsset, route?.[1] ?? toAsset, fromAmount));
  const enabled = valid && !invalid;
  useEffect(() => {
    if (paused || !enabled) {
      setResult(undefined);
      return;
    }
    let active = true;

    const params: SwapQuoteRequest = JSON.parse(key);
    void nonce;
    setResult((old) => ({ key, quote: old?.key === key ? old.quote : undefined, loading: true }));
    const debounce = setTimeout(async () => {
      try {
        const q = await client.getSwapQuote(params);
        if (!active) return;
        if (!matchesSwapQuote(q, params) || !(q.expiresAtEpochMs > Date.now()))
          throw Error("Quote unavailable. Request a new quote.");
        setResult({ key, quote: q, loading: false });
        callbacks.current.onQuote?.(q);
      } catch (err) {
        if (!active) return;
        const reason = formatSwapQuoteError(
          err,
          pairs,
          params.fromAsset,
          params.toAsset,
          params.fromAmount,
        );
        const error = /liquidity/i.test(reason)
          ? "Not enough liquidity. Try a smaller amount."
          : /no route|unsupported pair/i.test(reason)
            ? "No route for this pair. Choose another receiving asset."
            : reason;
        setResult({ key, error, loading: false });
        callbacks.current.onError?.(new Error(error));
      }
    }, 220);
    return () => {
      active = false;
      clearTimeout(debounce);
    };
  }, [client, key, enabled, pairs, paused, nonce]);
  const active = enabled && result?.key === key ? result : undefined;
  const expiresAt = active?.quote?.expiresAtEpochMs;
  useEffect(() => {
    if (paused || !expiresAt || active?.loading) return;
    // Expiry invalidates the displayed terms. Only a user action requests a new RFQ.
    const timer = setTimeout(
      () => setResult((old) => (old?.key === key ? { ...old, expired: true } : old)),
      Math.max(0, expiresAt - Date.now()),
    );
    return () => clearTimeout(timer);
  }, [key, expiresAt, paused, active?.loading]);
  return {
    quote: active?.quote,
    expired: active?.expired,
    loading: enabled && (!active || active.loading),
    error: invalid || active?.error,
    canRetry: !!active?.error,
    retry: () => setNonce((n) => n + 1),
    route,
  };
}
