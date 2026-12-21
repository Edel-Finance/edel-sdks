import type { SwapOrder } from "@edel-finance/sdk";
import {
  decimalToAtoms,
  EdelClient,
  type EdelNetwork,
  floorMaxAmountForPair,
  type SwapReviewIntent as ReviewIntent,
  type SwapQuote,
  type SwapQuoteRequest,
  summarizeSwapFees,
} from "@edel-finance/sdk";
import { useId, useMemo, useRef, useState } from "react";
import { formatPartyId } from "../wallet.js";
import {
  type EdelSwapWidgetProps,
  extractMarketLogoUrls,
  formatBps,
  normalizeDecimalInput,
  resolveInitialSlippageBps,
} from "../widget.js";
import { Amount, Icon, Row, Spinner, Token } from "./Controls.js";
import { Review } from "./Review.js";
import { AssetPicker, Recipient, Slippage } from "./Settings.js";
import { type Tracked, Tracking } from "./Tracking.js";
import {
  impactWarning,
  recipientReady,
  totalFees,
  useAssets,
  useBalances,
  useQuote,
  type Wallet,
} from "./useQuote.js";
import type { Sounds } from "./useSounds.js";
import { useUsdEstimates } from "./useUsdEstimates.js";

interface Props {
  options: EdelSwapWidgetProps;
  active: boolean;
  sounds: Sounds;
  onRecord: (order: SwapOrder) => void;
  onComplete: (order: SwapOrder) => void;
  receipt?: (id: string) => void;
  network: EdelNetwork;
  businessId?: string;
  defaultFromAsset: string;
  defaultToAsset: string;
  client?: EdelClient;
  wallet: Wallet | null;
  logos: Record<string, string>;
  version: number;
  connect: () => void;
  connectLabel: string;
}
function QuoteFacts({ quote: q, loading }: { quote?: SwapQuote; loading: boolean }) {
  const [expanded, setExpanded] = useState(false);
  const fees = q?.fees;
  const { feeAsset, networkFeeAsset } = q
    ? summarizeSwapFees(q.fees, q.toAsset)
    : { feeAsset: "", networkFeeAsset: "" };
  const pending = loading ? <span className="shimmer" style={{ width: 80 }} /> : "—";
  return (
    <div className="quote">
      <button
        type="button"
        className="rate"
        disabled={!q}
        aria-expanded={!!q && expanded}
        onClick={() => setExpanded(!expanded)}
      >
        <span>
          {q ? (
            <Amount value={`1 ${q.fromAsset} = ${q.rate} ${q.toAsset}`} />
          ) : loading ? (
            "Getting quote…"
          ) : (
            "Exchange rate"
          )}
        </span>
        <span className="accent">
          {loading && q ? "Refreshing…" : "Quote details"} <Icon name="down" />
        </span>
      </button>
      <div className="breakout" aria-hidden={!q || !expanded}>
        <div>
          {q && fees && (
            <dl>
              <Row label="Price impact">{formatBps(q.priceImpactBps)}</Row>
              <Row label="Network fee">
                {fees.networkFeeAmount} {networkFeeAsset}
              </Row>
              {Number(fees.preapprovalNetworkFeeAmount) > 0 && (
                <Row label="Included approval fee">
                  {fees.preapprovalNetworkFeeAmount} {networkFeeAsset}
                </Row>
              )}
              <Row label="Edel RFQ fee">
                {fees.edelRfqFeeAmount} {feeAsset}
              </Row>
              {Number(fees.integratorFeeAmount) > 0 && (
                <Row label="Integrator fee">
                  {fees.integratorFeeAmount} {feeAsset}
                </Row>
              )}
            </dl>
          )}
        </div>
      </div>
      <dl className="totals">
        <Row label="Total fees">{q ? <Amount value={totalFees(q)} /> : pending}</Row>
        <Row label="Minimum received" emphasis>
          {q ? <Amount value={`${q.minReceived} ${q.toAsset}`} /> : pending}
        </Row>
      </dl>
    </div>
  );
}
type Panel = "from" | "to" | "slippage" | "recipient";
function animateReverse(container: HTMLDivElement | null) {
  if (!container || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
  const wells = container.querySelectorAll<HTMLElement>(".well");
  const distance = wells[1].offsetTop - wells[0].offsetTop;
  const timing = { duration: 420, easing: "cubic-bezier(.16,1,.3,1)" };
  wells.forEach((el, i) => {
    el.animate?.(
      [
        { transform: `translateY(${i ? -distance : distance}px)` },
        { opacity: 0.72, offset: 0.5 },
        { transform: "none" },
      ],
      timing,
    );
  });
  container
    .querySelector(".flip svg")
    ?.animate?.([{ transform: "rotate(-180deg)" }, { transform: "none" }], timing);
}
export function SwapFlow({
  options,
  client: provided,
  network,
  businessId,
  defaultFromAsset,
  defaultToAsset,
  wallet,
  logos: initialLogos,
  version,
  connect,
  connectLabel,
  onRecord,
  onComplete,
  receipt,
  sounds,
  active,
}: Props) {
  const client = useMemo(() => provided ?? new EdelClient({ network }), [provided, network]);
  const [from, setFrom] = useState(defaultFromAsset);
  const [to, setTo] = useState(defaultToAsset);
  const [input, setInput] = useState(options.initialQuote?.fromAmount ?? "");
  const [bps, setBps] = useState(() =>
    resolveInitialSlippageBps(
      options.defaultMaxSlippageBps ?? options.initialQuote?.maxSlippageBps,
    ),
  );
  const [recipient, setRecipient] = useState(
    options.receiverPartyId?.trim() || options.recipientAddress?.trim() || "",
  );
  const [panel, setPanel] = useState<Panel | null>(null);
  const pairRef = useRef<HTMLDivElement>(null);
  const [review, setReview] = useState<ReviewIntent>();
  const [tracking, setTracking] = useState<Tracked | undefined>(() =>
    options.initialOrder ? { order: options.initialOrder, uncertain: false } : undefined,
  );
  const { pairs, symbols, names, markets } = useAssets(client);
  const logos = useMemo(
    () => ({ ...extractMarketLogoUrls(markets), ...initialLogos }),
    [markets, initialLogos],
  );
  const sendUsdId = useId();
  const receiveUsdId = useId();
  const funds = useBalances(wallet, version);
  const balance = funds.balance(from);
  const missingBalance = !!wallet?.adapter.getBalances && balance === undefined;
  const custom = recipient && recipient !== wallet?.partyId;
  const request: SwapQuoteRequest = {
    businessId,
    integratorFeeBps: options.integratorFeeBps,
    ...(options.settlementMode ? { settlementMode: options.settlementMode } : {}),
    fromAsset: from,
    toAsset: to,
    fromAmount: (input.startsWith(".") ? `0${input}` : input).replace(/\.$/, ""),
    maxSlippageBps: bps,
    senderPartyId: wallet?.partyId,
    recipientPartyId: recipient || wallet?.partyId,
  };
  const paused = !!review || !!tracking || !active;
  const {
    quote: q,
    loading,
    error,
    expired,
    canRetry,
    retry,
    route,
  } = useQuote(
    client,
    request,
    pairs,
    paused,
    options.initialQuote,
    options.onQuote,
    options.onError,
  );
  const { sendUsd, receiveUsd } = useUsdEstimates(
    client,
    network,
    options.spotPricesUrl,
    request,
    q,
    paused,
    markets,
  );
  const insufficient =
    balance !== undefined &&
    !error &&
    Number(input) > 0 &&
    BigInt(decimalToAtoms(request.fromAmount)) > BigInt(decimalToAtoms(balance));
  const blocked = !!q && !!custom && !recipientReady(q);
  const warning = q && impactWarning(q.priceImpactBps);
  const max = balance ? floorMaxAmountForPair(pairs, from, route?.[1] ?? to, balance) : "0";
  const message = expired
    ? "This quote has expired."
    : error ||
      (blocked
        ? "The recipient needs verified incoming transfer approval for " +
          to +
          ". Ask them to enable it or choose another recipient."
        : insufficient
          ? Number(balance) === 0
            ? `No ${from} available in this wallet.`
            : `Insufficient ${from} balance. Available ${balance} ${from}.`
          : missingBalance && funds.failed
            ? "Balance unavailable."
            : warning?.text);
  const label = !wallet
    ? connectLabel
    : expired
      ? "Refresh quote"
      : !Number(input)
        ? "Enter an amount"
        : insufficient
          ? "Insufficient balance"
          : blocked
            ? "Check recipient"
            : error
              ? "Check amount"
              : loading
                ? "Getting quote…"
                : missingBalance
                  ? "Check balance"
                  : warning?.high
                    ? "Review price impact"
                    : (options.ctaLabel ?? "Review swap");
  function reverse(playCue = true) {
    setFrom(to);
    setTo(from);
    setInput(q?.toAmount ?? input);
    animateReverse(pairRef.current);
    options.onPairReversed?.(to, from);
    if (playCue) sounds.play(from === defaultFromAsset ? "reverse" : "reverse-back");
  }
  function pick(asset: string) {
    if (asset === (panel === "from" ? to : from)) {
      reverse(false);
      return;
    }
    if (panel === "from") setFrom(asset);
    else setTo(asset);
  }
  const close = () => setPanel(null);
  const assetButton = (asset: string, side: "from" | "to") => (
    <button
      type="button"
      className="token"
      aria-label={`Choose ${side === "from" ? "send" : "receive"} token, ${asset}`}
      onClick={() => setPanel(side)}
    >
      <Token symbol={asset} logos={logos} />
      {asset}
      <Icon name="down" />
    </button>
  );
  if (tracking)
    return (
      <Tracking
        initial={tracking}
        client={client}
        logos={logos}
        onRecord={onRecord}
        onComplete={onComplete}
        receipt={receipt}
        again={() => {
          setInput("");
          setReview(undefined);
          setTracking(undefined);
          setRecipient("");
          funds.reload();
        }}
      />
    );
  if (review)
    return (
      <Review
        client={client}
        wallet={wallet}
        initial={review}
        affordable={!missingBalance && !insufficient}
        logos={logos}
        connect={connect}
        back={() => setReview(undefined)}
        onPrompt={() => {
          sounds.play("sign");
          options.onSigningPrompt?.();
        }}
        onError={options.onError}
        onQuote={options.onQuote}
        onOrderSubmitted={options.onOrderSubmitted}
        remember={(order) =>
          onRecord({
            ...order,
            senderPartyId: review.request.senderPartyId,
            receiverPartyId: review.request.recipientPartyId,
          })
        }
        submitted={(order, uncertain) => {
          const recorded = {
            ...order,
            senderPartyId: review.request.senderPartyId,
            receiverPartyId: review.request.recipientPartyId,
          };
          onRecord(recorded);
          setTracking({ order: recorded, uncertain });
        }}
      />
    );
  function startReview() {
    if (!wallet) {
      connect();
      return;
    }
    if (!q || loading) return;
    if (q.expiresAtEpochMs <= Date.now()) {
      retry();
      return;
    }
    if (blocked || missingBalance || insufficient) return;
    setReview({
      quote: q,
      request: {
        ...request,
        senderPartyId: wallet.partyId,
        recipientPartyId: recipient || wallet.partyId,
      },
    });
  }
  return (
    <section className="edel-swap-flow" aria-label="Swap">
      <div className="title">
        <h1 className="small">Swap</h1>
        <button className="pill settings" type="button" onClick={() => setPanel("slippage")}>
          <Icon name="settings" />
          {bps / 100}% slippage
        </button>
      </div>
      <div className="card form-card">
        <div className="pair" ref={pairRef}>
          <div className={insufficient || error ? "well invalid" : "well"}>
            <div className="leg">You send</div>
            <div className="between amountline">
              <input
                aria-label="You send"
                aria-describedby={sendUsdId}
                aria-invalid={!!error || insufficient}
                inputMode="decimal"
                maxLength={40}
                placeholder="0"
                className="amount"
                value={input}
                onChange={(e) => {
                  const value = normalizeDecimalInput(e.target.value);
                  if (/^\d*\.?\d*$/.test(value)) setInput(value);
                }}
              />
              {assetButton(from, "from")}
            </div>
            <div className="between tiny">
              <span className="usd-estimate" id={sendUsdId} title={sendUsd}>
                {sendUsd}
              </span>
              {wallet?.adapter.getBalances && (
                <div className="balance">
                  {balance !== undefined ? (
                    <>
                      <span title={`${balance} ${from}`}>
                        Balance {balance} {from}
                      </span>
                      <button
                        type="button"
                        className="text-link"
                        disabled={!Number(max)}
                        onClick={() => setInput(max)}
                      >
                        Max
                      </button>
                    </>
                  ) : funds.failed ? (
                    <button className="text-link" type="button" onClick={funds.reload}>
                      Retry balance
                    </button>
                  ) : (
                    <span>Loading balance…</span>
                  )}
                </div>
              )}
            </div>
          </div>
          <button
            className="flip"
            type="button"
            onClick={() => reverse()}
            aria-label="Reverse pair"
          >
            <Icon name="swap" size={20} />
          </button>
          <div className="well">
            <div className="between leg">
              You receive
              <button type="button" className="recipient" onClick={() => setPanel("recipient")}>
                <span>{custom ? formatPartyId(recipient) : "Recipient"}</span>
                <Icon name="down" />
              </button>
            </div>
            <div className="between amountline">
              <output aria-label="You receive" aria-describedby={receiveUsdId} className="amount">
                {!q && loading ? (
                  <span className="shimmer" style={{ width: 100 }} />
                ) : (
                  <Amount value={q?.toAmount ?? "—"} />
                )}
              </output>
              {assetButton(to, "to")}
            </div>
            <div className="between tiny">
              <span className="usd-estimate" id={receiveUsdId} title={receiveUsd}>
                {receiveUsd}
              </span>
              {!!q?.estimatedSeconds && (
                <span className="line eta">
                  <Icon name="clock" />≈ {q.estimatedSeconds}s to settle
                </span>
              )}
            </div>
          </div>
        </div>
        {message && (
          <div
            className={warning?.text === message && !warning.high ? "notice" : "notice error"}
            role="alert"
          >
            {message}
            {expired && !wallet && (
              <button type="button" className="text-link" onClick={retry}>
                Refresh quote
              </button>
            )}
            {canRetry && (
              <button type="button" className="text-link" onClick={retry}>
                Retry
              </button>
            )}
          </div>
        )}
        <QuoteFacts quote={q} loading={loading} />
        <button
          type="button"
          className="primary"
          disabled={
            !!wallet && (!q || loading || (!expired && (missingBalance || insufficient || blocked)))
          }
          onClick={startReview}
        >
          {loading && wallet && <Spinner />}
          {label}
        </button>
      </div>
      {(panel === "from" || panel === "to") && (
        <AssetPicker
          sending={panel === "from"}
          names={names}
          symbols={symbols}
          selected={panel === "from" ? from : to}
          logos={logos}
          balance={funds.balance}
          onSelect={pick}
          close={close}
        />
      )}
      {panel === "recipient" && (
        <Recipient recipient={recipient} close={close} apply={setRecipient} />
      )}
      {panel === "slippage" && (
        <Slippage
          sounds={options.frameless || options.sounds === false ? undefined : sounds}
          bps={bps}
          close={close}
          apply={(value) => {
            setBps(value);
            options.onSlippageChange?.(value);
          }}
        />
      )}
    </section>
  );
}
