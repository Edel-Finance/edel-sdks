import {
  type EdelClient,
  swapOrderId as orderId,
  type SwapReviewIntent as ReviewIntent,
  type SwapOrder,
  validateSwapAllocation,
} from "@edel-finance/sdk";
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
  if (!adapter.submitTransaction)
    return "Enable incoming transfers in your wallet, then check again.";
  const setup = await client.prepareSwapPreapproval({
    partyId,
    asset: quote.toAsset,
    businessId: request.businessId,
  });
  if (
    !stillConnected() ||
    setup.transactionPayload?.actAs?.some((party) => party !== partyId) ||
    (setup.partyId && setup.partyId !== partyId) ||
    (setup.asset && setup.asset !== quote.toAsset)
  )
    throw Error("Approval does not match this account and asset.");
  if (setup.alreadyActive || setup.alreadyPreapproved) return;
  if (!setup.supported || !setup.transactionPayload)
    return setup.instructions || "Enable incoming transfers in your wallet, then check again.";
  await adapter.submitTransaction(setup.transactionPayload, {
    requestLabel: `Enable ${quote.toAsset}`,
    preapproval: { asset: quote.toAsset, instrumentId: quote.toInstrumentId ?? undefined },
  });
}

// The allocation goes to the order's escrow. The payout party belongs to the order.
export function allocation(
  order: SwapOrder,
  intent: ReviewIntent,
): SwapWidgetAllocationInstructions {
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
    expiresAtEpochMs: Math.min(a?.lockExpiresAtEpochMs ?? Infinity, order.expiresAtEpochMs),
    memo: a?.memo,
    instrumentId: a?.instrumentId,
    decimals: a?.decimals,
    amountDecimal: a?.amountDecimal,
    synchronizerId: a?.synchronizerId,
  };
}
