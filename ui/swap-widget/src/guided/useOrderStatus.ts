import { classifySwapStatus, type EdelClient } from "@edel-finance/sdk";
import { useCallback, useEffect, useRef, useState } from "react";

export interface OrderSnapshot {
  swapId?: string;
  orderId?: string;
  updatedAtEpochMs: number;
  status: string;
  senderPartyId?: string;
  receiverPartyId?: string;
  settlementTxHash?: string;
  txHash?: string;
}

// Mount once per order and network. A reconnect takes a fresh snapshot to cover missed events.
export function useOrderStatus<T extends OrderSnapshot>(
  client: EdelClient,
  id: string,
  initial: T | null,
  load: (id: string, signal: AbortSignal) => Promise<T>,
  mode: "receipt" | "submitted" | "uncertain",
) {
  const [order, setOrder] = useState(initial);
  const latest = useRef(initial);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(mode === "receipt");
  const [retry, setRetry] = useState(0);
  const terminal = !!order && classifySwapStatus(order.status) !== "pending";
  const accept = useCallback((next: T) => {
    const last = latest.current;
    if (
      last &&
      (next.updatedAtEpochMs < last.updatedAtEpochMs ||
        (classifySwapStatus(last.status) !== "pending" && next.status !== last.status))
    )
      return;
    latest.current = {
      ...next,
      senderPartyId: next.senderPartyId || last?.senderPartyId,
      receiverPartyId: next.receiverPartyId || last?.receiverPartyId,
    };
    setOrder(latest.current);
    setError(null);
  }, []);
  useEffect(() => {
    if (mode === "submitted" && !retry) return;
    const controller = new AbortController();
    const { signal } = controller;
    const snapshot = async () => {
      try {
        const fetched = await load(id, signal);
        if (signal.aborted) return;
        if ((fetched.swapId || fetched.orderId) !== id)
          throw Error("The response did not match this order.");
        accept(fetched);
      } catch (err) {
        if (
          !signal.aborted &&
          (!latest.current || classifySwapStatus(latest.current.status) === "pending")
        )
          setError(err instanceof Error ? err.message : "Order unavailable");
      } finally {
        if (!signal.aborted) setLoading(false);
      }
    };
    void snapshot();
    return () => controller.abort();
  }, [accept, id, load, mode, retry]);
  useEffect(() => {
    if (terminal || !client.realtime) return;
    const rt = client.realtime();
    let opened = false;
    const offOpen = rt.onOpen(() => {
      if (opened || mode === "submitted") setRetry((n) => n + 1);
      opened = true;
    });
    const unsubscribe = rt.subscribeSwapOrder(id, (event) => {
      const last = latest.current;
      if (event.orderId !== id || !last) return;
      accept({
        ...last,
        status: event.status,
        updatedAtEpochMs: event.updatedAtEpochMs,
        txHash: event.txHash ?? last.txHash,
        settlementTxHash: event.settlementTxHash ?? last.settlementTxHash,
      });
    });
    rt.connect();
    return () => {
      unsubscribe();
      offOpen();
      rt.close();
    };
  }, [accept, client, id, terminal, mode]);
  return {
    order,
    error,
    loading,
    refresh: () => {
      setLoading(true);
      setRetry((n) => n + 1);
    },
  };
}
