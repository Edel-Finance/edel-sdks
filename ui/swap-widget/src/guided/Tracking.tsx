import type { EdelClient, SwapOrder } from "@edel-finance/sdk";
import { classifySwapStatus, swapOrderId as orderId } from "@edel-finance/sdk";
import { useCallback, useEffect, useRef, useState } from "react";
import { Icon, Reference, Row, Spinner, Token } from "./Controls.js";

import { Legs } from "./Review.js";
import { useOrderStatus } from "./useOrderStatus.js";
import { totalFees } from "./useQuote.js";

type Order = Pick<
  SwapOrder,
  | "fromAsset"
  | "toAsset"
  | "fromAmount"
  | "toAmount"
  | "updatedAtEpochMs"
  | "senderPartyId"
  | "receiverPartyId"
> & { status: string; failureReason?: string | null };
export function Progress({ order }: { order: Order }) {
  const active =
    order.status === "filled" || order.status === "settling"
      ? 2
      : order.status === "locked"
        ? 1
        : 0;
  const steps = ["Lock funds on Canton", "Execute on Edel Spot", `Deliver ${order.toAsset}`];
  const [now, setNow] = useState(Date.now);
  const threshold = order.updatedAtEpochMs + 60000;
  useEffect(() => {
    if (now >= threshold) return;
    const timer = setTimeout(() => setNow(Date.now()), Math.max(0, threshold - Date.now()));
    return () => clearTimeout(timer);
  }, [threshold, now]);
  const delayed = now >= threshold;
  return (
    <>
      <div className="progress-copy" role="status">
        <h2 key={order.status}>
          {delayed
            ? "Still settling"
            : ["Awaiting funds lock", "Funds locked", "Order filled"][active]}
        </h2>
        <p>
          {
            [
              "Waiting for Canton to lock the transfer.",
              "Executing the swap on Edel Spot.",
              "Waiting for delivery to the recipient.",
            ][active]
          }
          {delayed && " This is taking longer than expected."}
        </p>
      </div>
      <ol className="steps">
        {steps.map((title, i) => (
          <li
            key={title}
            aria-current={i === active ? "step" : undefined}
            className={i === active ? "active" : i < active ? "complete" : "upcoming"}
          >
            <span className="indicator">
              {i === active ? <Spinner /> : i < active ? <Icon name="check" /> : null}
            </span>
            {title}
          </li>
        ))}
      </ol>
    </>
  );
}
export function Outcome({
  order,
  live,
  logos,
}: {
  order: Order;
  live: boolean;
  logos?: Readonly<Record<string, string>>;
}) {
  const settled = order.status === "settled";
  const refunded = order.status === "refunded";
  const expired = order.status === "expired";
  const party = refunded ? order.senderPartyId : order.receiverPartyId || order.senderPartyId;
  return (
    <div className="result-head" role="status">
      <div
        className={
          settled ? `orb approved${live ? " live-check" : ""}` : refunded ? "orb amber" : "orb red"
        }
      >
        <Icon name={settled ? "check" : refunded ? "back" : "close"} size={30} />
      </div>
      <h2>
        {settled
          ? "Swap settled"
          : refunded
            ? "Funds refunded"
            : expired
              ? "Order expired"
              : "Swap failed"}
      </h2>
      {settled || refunded ? (
        <>
          <div className="payout">
            <Token symbol={settled ? order.toAsset : order.fromAsset} logos={logos} />
            <b>{settled ? order.toAmount : order.fromAmount}</b>
            {settled ? order.toAsset : order.fromAsset}
          </div>
          <p>
            {refunded ? "Returned to sender" : "Delivered to recipient"}{" "}
            {party && <Reference label={refunded ? "sender" : "recipient"} value={party} />}
          </p>
        </>
      ) : (
        <p>
          {expired
            ? "The order expired before settlement. Start a new swap for fresh terms."
            : order.failureReason ||
              "Settlement could not be confirmed. Keep the order reference for support."}
        </p>
      )}
    </div>
  );
}
export interface Tracked {
  order: SwapOrder;
  uncertain: boolean;
}
interface Props {
  initial: Tracked;
  client: EdelClient;
  logos: Record<string, string>;
  onRecord: (o: SwapOrder) => void;
  onComplete: (o: SwapOrder) => void;
  again: () => void;
  receipt?: (id: string) => void;
}
export function Tracking({ initial, client, logos, onRecord, onComplete, again, receipt }: Props) {
  const id = orderId(initial.order);
  const load = useCallback((id: string) => client.getSwapOrder(id), [client]);
  const {
    order: latest,
    error,
    refresh,
    loading,
  } = useOrderStatus(
    client,
    id,
    initial.order,
    load,
    initial.uncertain ? "uncertain" : "submitted",
  );
  const order = latest ?? initial.order;
  const uncertain = initial.uncertain && ["quoted", "awaiting_lock"].includes(order.status);
  const pending = classifySwapStatus(order.status) === "pending";
  const recorded = useRef<SwapOrder | null>(
    initial.order.status === "settled" ? null : initial.order,
  );
  useEffect(() => {
    if (recorded.current === order) return;
    recorded.current = order;
    if (order !== initial.order) onRecord(order);
    if (order.status === "settled") onComplete(order);
  }, [order, onComplete, onRecord, initial.order]);
  const tx = order.settlementTxId || order.settlementTxHash || order.unwindTxId;
  return (
    <section className="edel-swap-flow">
      <div className="title">
        <h1 className="small">{pending ? "Swap status" : "Swap result"}</h1>
      </div>
      <div className="card">
        {uncertain ? (
          <div className="status-intro" role="status">
            <h2>Submission status unknown</h2>
            <p>Checking the original order. Don’t send the transfer again.</p>
          </div>
        ) : pending ? (
          <>
            <Legs
              order={order}
              logos={logos}
              left={
                order.status === "awaiting_lock" || order.status === "quoted" ? "Signed" : "Locked"
              }
            />
            <Progress order={order} />
          </>
        ) : (
          <Outcome order={order} live logos={logos} />
        )}
        <dl className="facts">
          {order.status === "settled" && (
            <>
              <Row label="Sent">
                {order.fromAmount} {order.fromAsset}
              </Row>
              <Row label="Total fees">{totalFees(order)}</Row>
            </>
          )}
          <Row label="Order ID">
            <Reference label="order ID" value={id} />
          </Row>
          {tx && (
            <Row label="Transaction ID">
              <Reference label="transaction ID" value={tx} />
            </Row>
          )}
        </dl>
        {error && <p className="notice">Unable to refresh this order. Check status to retry.</p>}
        {pending ? (
          <button type="button" className="secondary" disabled={loading} onClick={refresh}>
            Check status
          </button>
        ) : (
          <button type="button" className="primary" onClick={again}>
            Swap again
          </button>
        )}
        {receipt && (
          <button type="button" className="ghost" onClick={() => receipt(id)}>
            View receipt
          </button>
        )}
      </div>
    </section>
  );
}
