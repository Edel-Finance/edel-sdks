import { decimalToAtoms, type SwapOrder, type SwapQuote, type SwapQuoteRequest } from "./swap.js";

export function matchesSwapQuote(q: SwapQuote, request: SwapQuoteRequest) {
  return (
    q.fromAsset === request.fromAsset &&
    q.toAsset === request.toAsset &&
    decimalToAtoms(q.fromAmount) === decimalToAtoms(request.fromAmount) &&
    (q.maxSlippageBps === undefined || q.maxSlippageBps === request.maxSlippageBps) &&
    !!q.quoteId &&
    Number(q.toAmount) > 0 &&
    Number(q.minReceived) > 0 &&
    (!q.minAmountOutAtoms || q.minAmountOutAtoms === decimalToAtoms(q.minReceived)) &&
    BigInt(decimalToAtoms(q.toAmount)) >= BigInt(decimalToAtoms(q.minReceived))
  );
}

export interface SwapReviewIntent {
  request: SwapQuoteRequest & { senderPartyId: string; recipientPartyId: string };
  quote: SwapQuote;
}
export function swapOrderId(order: SwapOrder) {
  return order.swapId || order.orderId;
}
export function swapOrderDeadline(order: SwapOrder) {
  return Math.min(
    order.expiresAtEpochMs,
    order.allocationInstructions?.lockExpiresAtEpochMs ?? Infinity,
  );
}

// The allocation goes to the order's escrow. The payout party belongs to the order.
export function validateSwapAllocation(order: SwapOrder, intent: SwapReviewIntent) {
  const { request, quote } = intent;
  const a = order.allocationInstructions;
  const receiver =
    a?.receiver?.owner?.trim() || a?.receiver?.id?.trim() || order.depositAddress?.trim();
  const amount = decimalToAtoms(quote.fromAmount);
  if (
    !swapOrderId(order) ||
    !receiver ||
    (order.quoteId && order.quoteId !== quote.quoteId) ||
    (order.senderPartyId && order.senderPartyId !== request.senderPartyId) ||
    (order.receiverPartyId || request.senderPartyId) !== request.recipientPartyId ||
    order.fromAsset !== quote.fromAsset ||
    order.toAsset !== quote.toAsset ||
    decimalToAtoms(order.fromAmount) !== amount ||
    (a?.amountDecimal && decimalToAtoms(a.amountDecimal) !== amount) ||
    (a?.amountAtoms && a.amountAtoms !== decimalToAtoms(quote.fromAmount, a.decimals ?? 10)) ||
    (a?.sender?.owner && a.sender.owner !== request.senderPartyId) ||
    (a?.asset &&
      a.asset.toLowerCase() !== order.fromAsset.toLowerCase() &&
      !(order.fromAsset === "CC" && a.asset === "Amulet")) ||
    (order.maxSlippageBps !== undefined && order.maxSlippageBps !== request.maxSlippageBps) ||
    (order.minAmountOutAtoms && order.minAmountOutAtoms !== decimalToAtoms(order.minReceived)) ||
    !(Number(order.toAmount) > 0 && Number(order.minReceived) > 0) ||
    !(swapOrderDeadline(order) > 0) ||
    BigInt(decimalToAtoms(order.toAmount)) < BigInt(decimalToAtoms(order.minReceived))
  ) {
    throw Error("Order details don’t match this swap. Return to the form and request a new quote.");
  }
  return receiver;
}

function errorCode(error: unknown) {
  return typeof error === "object" && error && "code" in error
    ? String(error.code ?? "").toLowerCase()
    : "";
}

export function swapReviewRecovery(error: unknown) {
  const code = errorCode(error);
  const reason = error instanceof Error ? error.message : String(error);
  if (
    code === "quote_expired" ||
    code === "swap_quote_expired" ||
    /expired|stale|refresh your quote/i.test(reason)
  )
    return "refresh";
  if (code === "recipient_preapproval_required" || /pre-?approval/i.test(reason)) return "approve";
  return "retry";
}

// Only a definitive refusal or unavailable signing method is safe to retry directly.
export function swapSigningWasRefused(error: unknown) {
  const code = errorCode(error);
  if (code)
    return [
      "4001",
      "4100",
      "4200",
      "-32601",
      "user_rejected",
      "action_rejected",
      "signing_unavailable",
    ].includes(code);
  const reason = error instanceof Error ? error.message : String(error);
  return /\b((rejected|declined|cancelled|canceled) by (?:the )?user|user (rejected|declined|denied|cancelled|canceled)|signature (rejected|declined)|signing unavailable|signing is unavailable|wallet unavailable|popup blocked)\b/i.test(
    reason,
  );
}

export function classifySwapStatus(status: string): "settled" | "refunded" | "expired" | "pending" {
  const normalized = status.trim().toLowerCase();
  if (normalized === "settled") return "settled";
  if (normalized === "refunded") return "refunded";
  if (normalized === "expired" || normalized === "failed") return "expired";
  return "pending";
}
