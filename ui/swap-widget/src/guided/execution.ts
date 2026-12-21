import {
  type EdelClient,
  swapOrderId as orderId,
  type SwapReviewIntent as ReviewIntent,
  type SwapOrder,
  swapOrderDeadline,
  validateSwapAllocation,
} from "@edel-finance/sdk";
import { submitPreapproval } from "../preapproval.js";
import { resolvePreapprovalInstrument, type SwapWidgetAllocationInstructions } from "../wallet.js";
import type { Wallet } from "./useQuote.js";

export async function enableTransfers(
  client: EdelClient,
  wallet: Wallet,
  { request, quote }: ReviewIntent,
  stillConnected: () => boolean,
) {
  const { adapter, partyId } = wallet;
  if (request.recipientPartyId !== partyId) throw Error("Only the recipient can enable transfers.");
  const instrument = resolvePreapprovalInstrument(quote.toAsset, quote.toInstrumentId);
  if (adapter.setupPreapproval && instrument) {
    await adapter.setupPreapproval(instrument);
    return;
  }
  const { instructions } = await submitPreapproval(
    client,
    adapter,
    { partyId, asset: quote.toAsset, businessId: request.businessId },
    quote.toInstrumentId,
    stillConnected,
  );
  return instructions;
}

// The allocation goes to the order's escrow. The payout party belongs to the order.
export function allocation(order: SwapOrder, intent: ReviewIntent) {
  const { request, quote } = intent;
  const a = order.allocationInstructions;
  const receiver = validateSwapAllocation(order, intent);
  return {
    senderPartyId: request.senderPartyId,
    swapId: orderId(order),
    quoteId: quote.quoteId,
    fromAsset: order.fromAsset,
    fromAmount: order.fromAmount,
    toAsset: order.toAsset,
    minReceived: order.minReceived,
    recipientAddress: request.recipientPartyId,
    receiverPartyId: receiver,
    expiresAtEpochMs: swapOrderDeadline(order),
    memo: a?.memo,
    instrumentId: a?.instrumentId,
    decimals: a?.decimals,
    amountDecimal: a?.amountDecimal,
    synchronizerId: a?.synchronizerId,
    ...((request.settlementMode ?? order.settlementMode ?? a?.settlementMode)
      ? { settlementMode: request.settlementMode ?? order.settlementMode ?? a?.settlementMode }
      : {}),
  } satisfies SwapWidgetAllocationInstructions;
}
