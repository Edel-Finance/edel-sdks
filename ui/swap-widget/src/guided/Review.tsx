import {
  swapOrderDeadline as deadline,
  decimalToAtoms,
  type EdelClient,
  matchesSwapQuote as matchesQuote,
  swapOrderId as orderId,
  type SwapReviewIntent as ReviewIntent,
  swapReviewRecovery as reviewRecovery,
  type SwapOrder,
  type SwapQuote,
  swapSigningWasRefused as signingWasRefused,
} from "@edel-finance/sdk";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { SwapWidgetSignedAllocation } from "../wallet.js";
import { Icon, Reference, Row, Spinner, Token } from "./Controls.js";
import { allocation, enableTransfers } from "./execution.js";
import {
  impactWarning,
  needsApproval,
  recipientReady,
  totalFees,
  type Wallet,
} from "./useQuote.js";

type Stage = "review" | "enabling" | "reprice" | "preparing" | "signing" | "submitting";
interface Props {
  client: EdelClient;
  wallet: Wallet | null;
  initial: ReviewIntent;
  affordable: boolean;
  logos: Record<string, string>;
  back: () => void;
  connect: () => void;
  remember: (order: SwapOrder) => void;
  submitted: (order: SwapOrder, uncertain: boolean) => void;
  onPrompt: () => void;
  onError?: (error: Error) => void;
  onQuote?: (quote: SwapQuote) => void;
  onOrderSubmitted?: (order: SwapOrder) => void;
}
export function Legs({
  order,
  logos,
  left = "You send",
  right = "Expected",
}: {
  order: Pick<SwapQuote, "fromAmount" | "toAmount" | "fromAsset" | "toAsset">;
  logos: Record<string, string>;
  left?: string;
  right?: string;
}) {
  return (
    <div className="legs">
      <div className="leg-cell">
        <span className="muted">{left}</span>
        <div className="leg-value">
          <Token symbol={order.fromAsset} logos={logos} size={24} />
          <b>{order.fromAmount}</b>
          {order.fromAsset}
        </div>
      </div>
      <span className="across">
        <Icon name="right" size={22} />
      </span>
      <div className="leg-cell">
        <span className="muted">{right}</span>
        <div className="leg-value">
          <Token symbol={order.toAsset} logos={logos} size={24} />
          <b>{order.toAmount}</b>
          {order.toAsset}
        </div>
      </div>
    </div>
  );
}

function EscrowRow({ partyId }: { partyId: string }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <div className="data-row">
      <dt>
        <button
          type="button"
          className="escrow-toggle"
          aria-label="Full escrow ID"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
        >
          Escrow <Icon name="down" />
        </button>
      </dt>
      <dd>
        <Reference label="escrow party" value={partyId} onCopyError={() => setExpanded(true)} />
      </dd>
      {expanded && (
        <dd className="escrow-id">
          <code dir="ltr">{partyId}</code>
        </dd>
      )}
    </div>
  );
}

function difference(a: SwapOrder | SwapQuote, b: SwapOrder | SwapQuote) {
  return (
    decimalToAtoms(a.toAmount) !== decimalToAtoms(b.toAmount) ||
    decimalToAtoms(a.minReceived) !== decimalToAtoms(b.minReceived) ||
    totalFees(a) !== totalFees(b) ||
    (b.priceImpactBps !== undefined && a.priceImpactBps !== b.priceImpactBps)
  );
}
function message(error: unknown) {
  return error instanceof Error ? error.message : "The wallet request failed. Please try again.";
}
export function Review({
  client,
  wallet,
  initial,
  affordable,
  logos,
  back,
  connect,
  remember,
  submitted,
  onPrompt,
  onError,
  onOrderSubmitted,
  onQuote,
}: Props) {
  const [intent, setIntent] = useState(initial);
  const { quote, request } = intent;
  const [previous, setPrevious] = useState<SwapQuote>();
  const [prepared, setPrepared] = useState<{
    order: SwapOrder;
    instructions: ReturnType<typeof allocation>;
  }>();
  const firm = prepared?.order;
  const [stage, setStage] = useState<Stage>("review");
  const [error, setError] = useState("");
  const [manual, setManual] = useState("");
  const [approved, setApproved] = useState(false);
  const [now, setNow] = useState(Date.now);
  const [forceRefresh, setForceRefresh] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const inFlight = useRef(false);
  const currentWallet = useRef(wallet);
  const [interrupted, setInterrupted] = useState(false);
  useLayoutEffect(() => {
    currentWallet.current = wallet;
    if (!wallet || wallet.partyId !== request.senderPartyId) {
      setInterrupted(true);
      setForceRefresh(true);
    }
    return () => {
      currentWallet.current = null;
    };
  }, [wallet, request.senderPartyId]);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(timer);
  }, []);
  const terms = firm ?? quote;
  const original = firm ? quote : previous;
  const changed = original && difference(original, terms) && !accepted;
  const seconds = Math.ceil(((firm ? deadline(firm) : quote.expiresAtEpochMs) - now) / 1000);
  const expired = forceRefresh || !(seconds > 0);
  const approval = needsApproval(quote);
  const external = request.senderPartyId !== request.recipientPartyId;
  const blocked = external && !recipientReady(quote);
  const signing = stage === "signing" || stage === "submitting";
  const busy = stage !== "review";
  const wrongSender = wallet?.partyId !== request.senderPartyId;
  const warning = impactWarning(terms.priceImpactBps ?? quote.priceImpactBps);
  const canAfford = affordable && !wrongSender;

  async function refresh() {
    setStage("reprice");
    const next = await client.getSwapQuote(request);
    if (!matchesQuote(next, request) || !(next.expiresAtEpochMs > Date.now()))
      throw Error("No valid quote. Please try again.");
    if (currentWallet.current !== wallet) return;
    onQuote?.(next);
    setPrevious(firm ? { ...quote, ...firm } : quote);
    setPrepared(undefined);
    setAccepted(false);
    setIntent({ request, quote: next });
    setInterrupted(false);
    setApproved(false);
    setForceRefresh(false);
    if (approval) {
      setApproved(recipientReady(next));
      if (!recipientReady(next)) {
        setIntent({ request, quote: { ...next, preapprovalRequired: true } });
        setManual("Approval hasn’t been verified yet. Check incoming transfers in your wallet.");
      }
    }
  }
  async function prepare() {
    setStage("preparing");
    const order = await client.createSwapOrder({
      senderPartyId: request.senderPartyId,
      receiverPartyId: external ? request.recipientPartyId : undefined,
      quoteId: quote.quoteId,
      businessId: request.businessId,
      ...(request.settlementMode ? { settlementMode: request.settlementMode } : {}),
      maxSlippageBps: request.maxSlippageBps,
      minAmountOutAtoms: quote.minAmountOutAtoms,
      idempotencyKey: `swap-${quote.quoteId}`,
    });
    if (currentWallet.current !== wallet) return;
    if (!orderId(order)) throw Error("No order reference returned. Refresh your quote.");
    if (!["quoted", "awaiting_lock"].includes(order.status)) {
      if (orderId(order)) submitted(order, false);
      return;
    }
    const instructions = allocation(order, intent);
    setAccepted(false);
    setPrepared({ order, instructions });
  }
  async function sign(active: Wallet, { order, instructions }: NonNullable<typeof prepared>) {
    if (
      approval ||
      (external && !recipientReady(quote)) ||
      currentWallet.current !== active ||
      active.partyId !== request.senderPartyId
    )
      throw Error("Incoming transfers must be approved first.");
    if (!active.adapter.signAllocation) throw Error("This wallet cannot sign swap transfers.");
    if (deadline(order) <= Date.now()) {
      setForceRefresh(true);
      return;
    }
    remember(order);
    setStage("signing");
    onPrompt();
    let signed: SwapWidgetSignedAllocation;
    try {
      signed = await active.adapter.signAllocation(instructions);
    } catch (err) {
      if (signingWasRefused(err)) throw err;
      submitted(order, true);
      return;
    }
    // A wallet transfer may already be committed. Never repeat it on a submit timeout.
    setStage("submitting");
    let response: SwapOrder;
    try {
      if (!signed.contractIds.some((id) => id.trim()) || !Number.isFinite(signed.expiresAtEpochMs))
        throw Error();
      response = await client.submitSwapOrder(orderId(order), {
        userAllocationContractIds: signed.contractIds,
        userAllocationExpiresAtEpochMs: signed.expiresAtEpochMs,
        maxSlippageBps: request.maxSlippageBps,
        minAmountOutAtoms: order.minAmountOutAtoms ?? decimalToAtoms(order.minReceived),
        ...((request.settlementMode ?? order.settlementMode)
          ? { settlementMode: request.settlementMode ?? order.settlementMode }
          : {}),
      });
      if (orderId(response) !== orderId(order)) throw Error();
    } catch {
      submitted(order, true);
      return;
    }
    submitted(response, false);
    onOrderSubmitted?.(response);
  }
  const nextAction = expired
    ? "refresh"
    : changed
      ? "accept"
      : approval
        ? manual
          ? "check"
          : "approve"
        : firm
          ? "sign"
          : "prepare";
  const actions = {
    refresh: "Refresh quote",
    accept: "Accept updated terms",
    check: "Check approval",
    approve: "Enable incoming transfers",
    sign: "Sign swap",
    prepare: "Prepare swap",
  };
  async function act() {
    if (inFlight.current || busy) return;
    if (!wallet) {
      connect();
      return;
    }
    if (wrongSender || !canAfford || blocked) return;
    setError("");
    inFlight.current = true;
    try {
      if (
        nextAction === "refresh" ||
        (firm ? deadline(firm) : quote.expiresAtEpochMs) <= Date.now()
      ) {
        await refresh();
        return;
      }
      if (nextAction === "accept") {
        setAccepted(true);
        return;
      }
      if (nextAction === "approve" || nextAction === "check") {
        if (nextAction === "approve") {
          setStage("enabling");
          const instructions = await enableTransfers(
            client,
            wallet,
            intent,
            () => currentWallet.current === wallet,
          );
          if (currentWallet.current !== wallet) return;
          if (instructions) {
            setManual(instructions);
            return;
          }
        }
        await refresh();
        return;
      }
      if (nextAction === "prepare") await prepare();
      else if (prepared) await sign(wallet, prepared);
    } catch (err) {
      const reason = message(err);
      const recovery = reviewRecovery(err);
      if (recovery === "refresh") setForceRefresh(true);
      if (recovery === "approve" && !firm && !approval) {
        setIntent({ request, quote: { ...quote, preapprovalRequired: true } });
      }
      setError(reason);
      onError?.(new Error(reason));
    } finally {
      setStage("review");
      inFlight.current = false;
      setNow(Date.now());
    }
  }
  const labels = {
    enabling: "Enabling transfers…",
    reprice: "Refreshing quote…",
    preparing: "Preparing firm quote…",
    signing: "Waiting for signature…",
    submitting: "Submitting order…",
    review: "",
  };
  const label = busy
    ? labels[stage]
    : !wallet
      ? "Reconnect wallet"
      : wrongSender
        ? "Wrong account"
        : !canAfford
          ? "Check balance"
          : blocked
            ? "Check recipient"
            : actions[nextAction];
  return (
    <section className="edel-swap-flow" aria-label="Review and sign">
      <div className="title">
        <div className="line">
          {!busy && (
            <button className="icon-button" type="button" aria-label="Back to swap" onClick={back}>
              <Icon name="back" size={22} />
            </button>
          )}
          <h1 className="small">{signing ? "Sign swap" : "Review swap"}</h1>
        </div>
        {!busy && !wrongSender && (
          <span className="timer">{expired ? "Expired" : `${seconds}s left`}</span>
        )}
      </div>
      <div className="card">
        {signing && (
          <div className="status-intro" role="status">
            <h2>
              {stage === "signing"
                ? `Confirm in ${wallet?.adapter.name ?? "your wallet"}`
                : "Submitting swap"}
            </h2>
            <p>
              {stage === "signing"
                ? `Approve the transfer of ${terms.fromAmount} ${terms.fromAsset}.`
                : "Your wallet confirmed the transfer."}
            </p>
          </div>
        )}
        <Legs order={terms} logos={logos} />
        <dl className="facts">
          {firm && (
            <Row label="Order ID">
              <Reference label="order ID" value={orderId(firm)} />
            </Row>
          )}
          <Row label="Sender">
            <Reference label="sender" value={request.senderPartyId} />
          </Row>
          {prepared && <EscrowRow partyId={prepared.instructions.receiverPartyId} />}
          <Row label="Recipient">
            <Reference label="recipient" value={request.recipientPartyId} full={external} />
          </Row>
          <Row label="Slippage">{(request.maxSlippageBps ?? 100) / 100}%</Row>
          <Row label="Total fees">{totalFees(terms)}</Row>
          <Row label="Minimum received" emphasis>
            {terms.minReceived} {terms.toAsset}
          </Row>
        </dl>
        {warning && <p className="notice">{warning.text}</p>}
        {changed && (
          <p className="notice">
            Terms changed. Previously {original.toAmount} {terms.toAsset} with a minimum of{" "}
            {original.minReceived} and fees of {totalFees(original)}. Now {terms.toAmount}{" "}
            {terms.toAsset}. Review the updated terms.
          </p>
        )}
        {approval && !blocked && (
          <p className="notice info">
            {manual ||
              "Enable incoming " +
                quote.toAsset +
                " transfers first. You’ll sign the swap separately."}
          </p>
        )}
        {approved && (
          <p className="notice success">
            Incoming transfers enabled. Review your quote before signing.
          </p>
        )}
        {blocked && (
          <p className="notice">
            Ask the recipient to enable incoming transfers or choose another recipient.
          </p>
        )}
        {!signing && (wrongSender || interrupted) && (
          <p className="notice">
            Connection interrupted. Reconnect the sender shown above and review a fresh quote.
          </p>
        )}
        {!wrongSender && !canAfford && !busy && (
          <p className="notice">Return to the form to check the available balance.</p>
        )}
        {error && (
          <p className="notice error" role="alert">
            {error}
          </p>
        )}
        <button
          className="primary"
          type="button"
          disabled={busy || (!!wallet && (!canAfford || blocked))}
          onClick={act}
        >
          {busy && <Spinner />}
          {label}
        </button>
      </div>
    </section>
  );
}
