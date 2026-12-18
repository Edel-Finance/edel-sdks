import { describe, expect, test } from "bun:test";
import {
  classifySwapStatus,
  matchesSwapQuote,
  normalizeSwapOrderFees,
  type SwapOrder,
  type SwapQuote,
  type SwapReviewIntent,
  summarizeSwapFees,
  swapOrderDeadline,
  swapOrderId,
  swapReviewRecovery,
  swapSigningWasRefused,
  validateSwapAllocation,
} from "../src/index.js";

const quote: SwapQuote = {
  fromAmount: "10",
  toAmount: "2",
  minReceived: "1.98",
  minAmountOutAtoms: "19800000000",
  quoteId: "q1",
  fromAsset: "CC",
  toAsset: "XYZ",
  rate: "0.2",
  maxSlippageBps: 100,
  priceImpactBps: 0,
  fees: normalizeSwapOrderFees({ toAsset: "XYZ" }),
  expiresAtEpochMs: 5000,
  ttlSeconds: 20,
};
const intent: SwapReviewIntent = {
  quote,
  request: {
    fromAsset: "CC",
    toAsset: "XYZ",
    fromAmount: "10.0",
    maxSlippageBps: 100,
    senderPartyId: "alice",
    recipientPartyId: "bob",
  },
};
const order: SwapOrder = {
  ...quote,
  status: "awaiting_lock",
  orderId: "legacy",
  swapId: "id",
  senderPartyId: "alice",
  receiverPartyId: "bob",
  createdAtEpochMs: 1,
  updatedAtEpochMs: 2,
  allocationInstructions: {
    standardVersion: "v2",
    interfaceId: "i",
    sender: { owner: "alice", id: "alice", provider: null },
    receiver: { owner: "escrow", id: "escrow", provider: null },
    asset: "Amulet",
    amountAtoms: "100000000000",
    amountDecimal: "10.0",
    lockExpiresAtEpochMs: 4000,
    memo: "swap",
  },
};
describe("review and settlement", () => {
  test("rejects a different pair, quantity, slippage, or invalid minimum", () => {
    expect(matchesSwapQuote(quote, intent.request)).toBe(true);
    for (const changes of [
      { quoteId: "" },
      { fromAsset: "ABC" },
      { toAsset: "ABC" },
      { fromAmount: "10.1" },
      { maxSlippageBps: 200 },
      { minAmountOutAtoms: "1" },
      { toAmount: "1" },
      { minReceived: "0" },
    ]) {
      expect(matchesSwapQuote({ ...quote, ...changes }, intent.request)).toBe(false);
    }
  });
  test("binds the escrow transfer to the verified payout, sender and amount", () => {
    expect(swapOrderDeadline(order)).toBe(4000);
    expect(swapOrderId(order)).toBe("id");
    expect(validateSwapAllocation(order, intent)).toBe("escrow");
    expect(
      validateSwapAllocation(
        {
          ...order,
          swapId: undefined,
          allocationInstructions: undefined,
          depositAddress: "deposit",
        },
        intent,
      ),
    ).toBe("deposit");
    for (const changes of [
      { orderId: "", swapId: "" },
      { quoteId: "q2" },
      { senderPartyId: "bob" },
      { receiverPartyId: "eve" },
      { fromAmount: "99" },
      { minReceived: "99" },
      { maxSlippageBps: 300 },
      { expiresAtEpochMs: 0 },
      { allocationInstructions: undefined },
    ]) {
      expect(() => validateSwapAllocation({ ...order, ...changes }, intent)).toThrow("match");
    }
    const lock = order.allocationInstructions;
    if (!lock) throw Error("Missing test allocation");
    for (const changes of [
      { amountAtoms: "123" },
      { amountDecimal: "9" },
      { asset: "wrong" },
      { sender: { ...lock.sender, owner: "mallory" } },
    ]) {
      expect(() =>
        validateSwapAllocation(
          { ...order, allocationInstructions: { ...lock, ...changes } },
          intent,
        ),
      ).toThrow("match");
    }
  });
  test("distinguishes definitive refusal, uncertain signing and recovery actions", () => {
    expect(swapReviewRecovery({ code: "swap_quote_expired" })).toBe("refresh");
    expect(swapReviewRecovery({ code: "recipient_preapproval_required" })).toBe("approve");
    expect(swapReviewRecovery(Error("unknown"))).toBe("retry");
    expect(swapSigningWasRefused({ code: 4001 })).toBe(true);
    expect(swapSigningWasRefused(Error("user rejected"))).toBe(true);
    expect(swapSigningWasRefused(Error("network cancelled"))).toBe(false);
    expect(swapSigningWasRefused({ code: "timeout" })).toBe(false);
    expect(
      ["filled", "settling", "settled", "expired", "failed", "refunded"].map(classifySwapStatus),
    ).toEqual(["pending", "pending", "settled", "expired", "expired", "refunded"]);
  });
  test("preserves different asset precisions in API, SDK and cached receipts", () => {
    const fees = normalizeSwapOrderFees({
      fromAsset: "CC",
      fromDecimals: 10,
      toAsset: "TOKEN",
      toDecimals: 8,
      feeBreakdown: {
        feeAsset: "USD",
        networkFeeAsset: "CC",
        feeDecimals: 6,
        networkFeeAtoms: "500000000",
        preapprovalNetworkFeeAtoms: "100000000",
        protocolFeeAtoms: "15000",
        integratorFeeAtoms: "5000",
        totalFeeAtoms: "900000000",
      },
    });
    expect(fees.networkFeeAmount).toBe("0.05");
    expect(fees.preapprovalNetworkFeeAmount).toBe("0.01");
    const cached = {
      feeAsset: "USD",
      networkFeeAsset: "CC",
      networkFeeAmount: "0.05",
      protocolFeeAmount: "0.015",
      integratorFeeAmount: "0.005",
    };
    for (const parsed of [fees, normalizeSwapOrderFees({ fees }), normalizeSwapOrderFees(cached)])
      expect(summarizeSwapFees(parsed).formatted).toBe("0.05 CC + 0.02 USD");
  });
});
