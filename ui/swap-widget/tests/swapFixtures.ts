import { expect } from "bun:test";
import type { SwapOrder, SwapQuote } from "@edel-finance/sdk";
import { Window } from "happy-dom";
import { act } from "react";
import { createRoot } from "react-dom/client";
export const ALICE_PARTY = `alice::1220${"a".repeat(64)}`;
export const BOB_PARTY = `bob::1220${"b".repeat(64)}`;
export const QQQE_ADMIN = `registry::1220${"9".repeat(64)}`;

export function setupHappyDom() {
  const win = new Window({ url: "https://swaps.edel.finance/" });
  const prevGlobals = {
    window: globalThis.window,
    document: globalThis.document,
    HTMLElement: globalThis.HTMLElement,
    HTMLInputElement: globalThis.HTMLInputElement,
    Node: globalThis.Node,
    Event: globalThis.Event,
    IS_REACT_ACT_ENVIRONMENT: (globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT,
  };

  Object.assign(globalThis, {
    window: win,
    document: win.document,
    HTMLElement: win.HTMLElement,
    HTMLInputElement: win.HTMLInputElement,
    Node: win.Node,
    Event: win.Event,
    IS_REACT_ACT_ENVIRONMENT: true,
  });

  const container = win.document.createElement("div");
  win.document.body.appendChild(container);
  const root = createRoot(container as unknown as Element);

  const cleanup = async () => {
    await act(async () => {
      root.unmount();
    });
    await win.happyDOM.close();
    Object.assign(globalThis, prevGlobals);
  };

  return { win, container, root, cleanup };
}

export function setInputValue(input: HTMLInputElement, value: string) {
  const reactPropsKey = Object.keys(input).find((k) => k.startsWith("__reactProps$"));
  expect(reactPropsKey).toBeDefined();
  const props = (
    input as unknown as Record<string, { onChange?: (e: { target: { value: string } }) => void }>
  )[reactPropsKey as string];
  input.value = value;
  props.onChange?.({ target: { value } });
}

export function makeQuote(overrides: Partial<SwapQuote> = {}): SwapQuote {
  const now = Date.now();
  return {
    quoteId: "q_auto_pre_1",
    fromAsset: "USDCx",
    toAsset: "QQQe",
    fromAmount: "100",
    toAmount: "0.20",
    rate: "0.002",
    minReceived: "0.198",
    minAmountOutAtoms: "1980000000",
    maxSlippageBps: 100,
    priceImpactBps: 4,
    estimatedSeconds: 18,
    toInstrumentId: { admin: QQQE_ADMIN, id: "QQQe" },
    fees: {
      edelRfqFeeAmount: "0.10",
      edelRfqFeeBps: 10,
      networkFeeAmount: "0.03",
      networkFeeAsset: "USDCx",
      preapprovalNetworkFeeAtoms: "150000000",
      preapprovalNetworkFeeAmount: "0.015",
      integratorFeeAmount: "0",
      integratorFeeBps: 0,
    },
    quotedAtEpochMs: now,
    expiresAtEpochMs: now + 20_000,
    ttlSeconds: 20,
    ...overrides,
  };
}

export function makeOrder(overrides: Partial<SwapOrder> = {}): SwapOrder {
  const now = Date.now();
  return {
    orderId: "swap_auto_pre_1",
    swapId: "swap_auto_pre_1",
    quoteId: "q_auto_pre_1",
    status: "awaiting_lock",
    fromAsset: "USDCx",
    toAsset: "QQQe",
    fromAmount: "100",
    toAmount: "0.20",
    minReceived: "0.198",
    minAmountOutAtoms: "1980000000",
    maxSlippageBps: 100,
    priceImpactBps: 4,
    estimatedSeconds: 18,
    fees: makeQuote().fees,
    createdAtEpochMs: now,
    updatedAtEpochMs: now,
    expiresAtEpochMs: now + 60_000,
    allocationInstructions: {
      standardVersion: "v2",
      interfaceId: "Splice.Api.Token.TransferInstructionV1:TransferFactory",
      sender: { owner: ALICE_PARTY, provider: null, id: ALICE_PARTY },
      receiver: { owner: "vault::1220edel", provider: null, id: "vault::1220edel" },
      asset: "USDCx",
      amountAtoms: "1000000000000",
      lockExpiresAtEpochMs: now + 60_000,
      memo: "edel-swap:swap_auto_pre_1",
      instrumentId: { admin: QQQE_ADMIN, id: "USDCx" },
      decimals: 10,
      amountDecimal: "100.0000000000",
      synchronizerId: "global-domain::1220sync",
    },
    ...overrides,
  };
}

export function makeRealtimeStub() {
  return {
    connect() {},
    close() {},
    subscribe: () => () => {},
    onMessage: () => () => {},
    subscribeSwapOrder: () => () => {},
  };
}
