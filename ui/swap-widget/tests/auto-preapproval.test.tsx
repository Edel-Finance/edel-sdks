import { describe, expect, test } from "bun:test";
import type {
  CreateSwapOrderRequest,
  EdelClient,
  PrepareSwapPreapprovalRequest,
  SwapOrder,
  SwapQuote,
  SwapQuoteRequest,
} from "@edel-finance/sdk";
import { Window } from "happy-dom";
import { act } from "react";
import { createRoot } from "react-dom/client";
import {
  EdelSwapWidget,
  resolvePreapprovalInstrument,
  type SwapWidgetPreapprovalInstrument,
  type SwapWidgetWalletAdapter,
} from "../src/index.js";

const ALICE_PARTY = `alice::1220${"a".repeat(64)}`;
const BOB_PARTY = `bob::1220${"b".repeat(64)}`;
const QQQE_ADMIN = `registry::1220${"9".repeat(64)}`;

function setupHappyDom() {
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

function setInputValue(input: HTMLInputElement, value: string) {
  const reactPropsKey = Object.keys(input).find((k) => k.startsWith("__reactProps$"));
  expect(reactPropsKey).toBeDefined();
  const props = (
    input as unknown as Record<string, { onChange?: (e: { target: { value: string } }) => void }>
  )[reactPropsKey as string];
  input.value = value;
  props.onChange?.({ target: { value } });
}

function makeQuote(overrides: Partial<SwapQuote> = {}): SwapQuote {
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

function makeOrder(overrides: Partial<SwapOrder> = {}): SwapOrder {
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

function makeRealtimeStub() {
  return {
    connect() {},
    close() {},
    subscribe: () => () => {},
    onMessage: () => () => {},
    subscribeSwapOrder: () => () => {},
  };
}

describe("automatic first-time TransferPreapproval and external recipient verification", () => {
  test("resolvePreapprovalInstrument prefers explicit instrument metadata and handles shorthands", () => {
    expect(
      resolvePreapprovalInstrument("QQQe", { admin: ` ${QQQE_ADMIN} `, id: " QQQe " }),
    ).toEqual({
      admin: QQQE_ADMIN,
      id: "QQQe",
    });
    expect(resolvePreapprovalInstrument("CC")).toBe("CC");
    expect(resolvePreapprovalInstrument("Amulet")).toBe("CC");
    expect(resolvePreapprovalInstrument("USDCx")).toBe("USDCx");
    expect(resolvePreapprovalInstrument("QQQe")).toBeNull();
    expect(resolvePreapprovalInstrument("QQQe", { admin: "", id: "QQQe" })).toBeNull();
  });

  test("self-swap missing preapproval (Supanova): shows fee note, invokes setupPreapproval synchronously on click, then completes swap", async () => {
    const { container, root, cleanup } = setupHappyDom();
    const quoteRequests: SwapQuoteRequest[] = [];
    const callOrder: string[] = [];
    const setupCalls: SwapWidgetPreapprovalInstrument[] = [];
    let resolvePreapproval!: () => void;

    const supaAdapter: SwapWidgetWalletAdapter = {
      name: "Supanova",
      async connect() {
        return { partyId: ALICE_PARTY };
      },
      setupPreapproval(instrument) {
        callOrder.push("setupPreapproval");
        setupCalls.push(instrument);
        return new Promise<unknown>((resolve) => {
          resolvePreapproval = () => resolve({ status: "ok" });
        });
      },
      async signAllocation() {
        callOrder.push("signAllocation");
        return { contractIds: ["cid_alloc_self_1"], expiresAtEpochMs: Date.now() + 300_000 };
      },
    };

    const mockClient = {
      getSwapPairs: async () => [],
      getMarkets: async () => [],
      getSwapQuote: async (req: SwapQuoteRequest) => {
        quoteRequests.push(req);
        return makeQuote({
          recipientPreapprovalStatus: "missing",
          preapprovalRequired: true,
        });
      },
      createSwapOrder: async (req: CreateSwapOrderRequest) => {
        callOrder.push(`createSwapOrder:${req.quoteId}`);
        return makeOrder();
      },
      submitSwapOrder: async () => {
        callOrder.push("submitSwapOrder");
        return makeOrder({ status: "settled", settlementTxHash: "0xself_settled_1" });
      },
      prepareSwapPreapproval: async () => {
        callOrder.push("prepareSwapPreapproval");
        throw new Error("should not call prepareSwapPreapproval when setupPreapproval succeeds");
      },
      realtime: makeRealtimeStub,
    } as unknown as EdelClient;

    try {
      await act(async () => {
        root.render(
          <EdelSwapWidget
            client={mockClient}
            walletAdapter={supaAdapter}
            connectedPartyId={ALICE_PARTY}
            defaultFrom="USDCx"
            defaultTo="QQQe"
          />,
        );
      });

      expect(quoteRequests.length).toBeGreaterThanOrEqual(1);
      expect(quoteRequests[0]).toMatchObject({
        senderPartyId: ALICE_PARTY,
        recipientPartyId: ALICE_PARTY,
      });

      // Collapsed quote summary shows one-time preapproval note
      const collapsedNotes = container.querySelectorAll(
        '[data-testid="quote-preapproval-fee-note"]',
      );
      expect(collapsedNotes.length).toBe(1);
      expect(collapsedNotes[0]?.textContent).toBe("Includes one-time QQQe pre-approval");
      expect(
        container.querySelector('[data-testid="external-recipient-preapproval-warning"]'),
      ).toBeNull();
      expect(container.querySelector('[data-testid="recipient-preapproval-badge"]')).toBeNull();

      // Expanding details moves the single fee note directly under Network fee
      const detailsToggle = container.querySelector(
        '[data-testid="quote-details-toggle"]',
      ) as HTMLButtonElement | null;
      await act(async () => {
        detailsToggle?.click();
      });
      const expandedNotes = container.querySelectorAll(
        '[data-testid="quote-preapproval-fee-note"]',
      );
      expect(expandedNotes.length).toBe(1);
      expect(expandedNotes[0]?.textContent).toBe("Includes one-time QQQe pre-approval");

      const cta = container.querySelector(
        '[data-testid="swap-primary-cta"]',
      ) as HTMLButtonElement | null;
      expect(cta?.disabled).toBe(false);

      // Click Confirm Swap and verify setupPreapproval fires synchronously inside the click handler
      act(() => {
        cta?.click();
      });
      expect(callOrder).toEqual(["setupPreapproval"]);
      expect(setupCalls).toEqual([{ admin: QQQE_ADMIN, id: "QQQe" }]);
      expect(cta?.disabled).toBe(true);
      expect(cta?.textContent).toBe("Enabling QQQe pre-approval...");

      // Resolve preapproval -> creates order and pauses on "Pre-approval ready · Sign Swap"
      // so the second popup runs from a fresh user click (never blocked by browsers)
      await act(async () => {
        resolvePreapproval();
        await Promise.resolve();
      });

      expect(callOrder).toEqual(["setupPreapproval", "createSwapOrder:q_auto_pre_1"]);
      expect(cta?.disabled).toBe(false);
      expect(cta?.textContent).toBe("Pre-approval ready · Sign Swap");
      expect(container.querySelector('[data-testid="swap-status-caption"]')?.textContent).toContain(
        "Pre-approval enabled",
      );

      // Fresh click invokes signAllocation synchronously inside the click handler -> settles
      act(() => {
        cta?.click();
      });
      expect(callOrder).toEqual([
        "setupPreapproval",
        "createSwapOrder:q_auto_pre_1",
        "signAllocation",
      ]);

      await act(async () => {
        await Promise.resolve();
      });

      expect(callOrder).toEqual([
        "setupPreapproval",
        "createSwapOrder:q_auto_pre_1",
        "signAllocation",
        "submitSwapOrder",
      ]);
      expect(container.querySelector('[data-testid="swap-settled-view"]')).not.toBeNull();
    } finally {
      await cleanup();
    }
  });

  test("self-swap missing preapproval (Supanova rejection): aborts cleanly without creating swap order", async () => {
    const { container, root, cleanup } = setupHappyDom();
    let createCalls = 0;

    const supaAdapter: SwapWidgetWalletAdapter = {
      name: "Supanova",
      async connect() {
        return { partyId: ALICE_PARTY };
      },
      setupPreapproval() {
        return Promise.reject(new Error("User rejected pre-approval"));
      },
      async signAllocation() {
        return { contractIds: ["cid_unused"], expiresAtEpochMs: Date.now() + 300_000 };
      },
    };

    const mockClient = {
      getSwapPairs: async () => [],
      getMarkets: async () => [],
      getSwapQuote: async () =>
        makeQuote({
          recipientPreapprovalStatus: "missing",
          preapprovalRequired: true,
        }),
      createSwapOrder: async () => {
        createCalls += 1;
        return makeOrder();
      },
      submitSwapOrder: async () => makeOrder({ status: "settled" }),
      realtime: makeRealtimeStub,
    } as unknown as EdelClient;

    try {
      await act(async () => {
        root.render(
          <EdelSwapWidget
            client={mockClient}
            walletAdapter={supaAdapter}
            connectedPartyId={ALICE_PARTY}
            defaultFrom="USDCx"
            defaultTo="QQQe"
          />,
        );
      });

      const cta = container.querySelector(
        '[data-testid="swap-primary-cta"]',
      ) as HTMLButtonElement | null;
      await act(async () => {
        cta?.click();
      });

      expect(createCalls).toBe(0);
      expect(container.querySelector('[data-testid="quote-error"]')?.textContent).toContain(
        "User rejected pre-approval",
      );
      expect(cta?.disabled).toBe(false);
    } finally {
      await cleanup();
    }
  });

  test("self-swap missing preapproval (Loop / submitTransaction adapter): prepares and submits preapproval before creating swap order", async () => {
    const { container, root, cleanup } = setupHappyDom();
    const callOrder: string[] = [];
    let capturedPrepare: PrepareSwapPreapprovalRequest | null = null;

    const preapprovalPayload = {
      commands: [{ CreateCommand: { templateId: "Splice.Utility:TransferPreapprovalProposal" } }],
      disclosedContracts: [{ contractId: "00disc_qqqe" }],
      actAs: [ALICE_PARTY],
      synchronizerId: "global-domain::1220sync",
    };

    const loopAdapter: SwapWidgetWalletAdapter = {
      name: "Loop",
      async connect() {
        return { partyId: ALICE_PARTY };
      },
      async submitTransaction(payload) {
        callOrder.push("submitTransaction");
        expect(payload).toEqual(preapprovalPayload);
        return { update_id: "upd_loop_pre_1" };
      },
      async signAllocation() {
        callOrder.push("signAllocation");
        return { contractIds: ["cid_alloc_loop_1"], expiresAtEpochMs: Date.now() + 300_000 };
      },
    };

    const mockClient = {
      getSwapPairs: async () => [],
      getMarkets: async () => [],
      getSwapQuote: async () =>
        makeQuote({
          recipientPreapprovalStatus: "missing",
          preapprovalRequired: true,
        }),
      prepareSwapPreapproval: async (req: PrepareSwapPreapprovalRequest) => {
        callOrder.push("prepareSwapPreapproval");
        capturedPrepare = req;
        return {
          supported: true,
          transactionPayload: preapprovalPayload,
          instructions: null,
        };
      },
      createSwapOrder: async () => {
        callOrder.push("createSwapOrder");
        return makeOrder();
      },
      submitSwapOrder: async () => {
        callOrder.push("submitSwapOrder");
        return makeOrder({ status: "settled", settlementTxHash: "0xloop_settled_1" });
      },
      realtime: makeRealtimeStub,
    } as unknown as EdelClient;

    try {
      await act(async () => {
        root.render(
          <EdelSwapWidget
            client={mockClient}
            walletAdapter={loopAdapter}
            connectedPartyId={ALICE_PARTY}
            businessId="edel-internal"
            defaultFrom="USDCx"
            defaultTo="QQQe"
          />,
        );
      });

      const cta = container.querySelector(
        '[data-testid="swap-primary-cta"]',
      ) as HTMLButtonElement | null;
      await act(async () => {
        cta?.click();
      });

      expect(capturedPrepare).toEqual({
        partyId: ALICE_PARTY,
        asset: "QQQe",
        businessId: "edel-internal",
      });
      // Pauses after pre-approval so signing runs from an explicit user click
      expect(callOrder).toEqual(["prepareSwapPreapproval", "submitTransaction", "createSwapOrder"]);
      expect(cta?.disabled).toBe(false);
      expect(cta?.textContent).toBe("Pre-approval ready · Sign Swap");

      await act(async () => {
        cta?.click();
      });

      expect(callOrder).toEqual([
        "prepareSwapPreapproval",
        "submitTransaction",
        "createSwapOrder",
        "signAllocation",
        "submitSwapOrder",
      ]);
      expect(container.querySelector('[data-testid="swap-settled-view"]')).not.toBeNull();
    } finally {
      await cleanup();
    }
  });

  test("self-swap active preapproval: hides preapproval fee note and swaps directly without calling setupPreapproval", async () => {
    const { container, root, cleanup } = setupHappyDom();
    const callOrder: string[] = [];

    const supaAdapter: SwapWidgetWalletAdapter = {
      name: "Supanova",
      async connect() {
        return { partyId: ALICE_PARTY };
      },
      setupPreapproval() {
        callOrder.push("setupPreapproval");
        return Promise.resolve({});
      },
      async signAllocation() {
        callOrder.push("signAllocation");
        return { contractIds: ["cid_alloc_active_1"], expiresAtEpochMs: Date.now() + 300_000 };
      },
    };

    const mockClient = {
      getSwapPairs: async () => [],
      getMarkets: async () => [],
      getSwapQuote: async () =>
        makeQuote({
          recipientPreapprovalStatus: "active",
          preapprovalRequired: false,
          fees: {
            edelRfqFeeAmount: "0.10",
            edelRfqFeeBps: 10,
            networkFeeAmount: "0.015",
            networkFeeAsset: "USDCx",
            preapprovalNetworkFeeAtoms: "0",
            preapprovalNetworkFeeAmount: "0",
            integratorFeeAmount: "0",
            integratorFeeBps: 0,
          },
        }),
      prepareSwapPreapproval: async () => {
        callOrder.push("prepareSwapPreapproval");
        return { supported: true, alreadyActive: true, alreadyPreapproved: true };
      },
      createSwapOrder: async () => {
        callOrder.push("createSwapOrder");
        return makeOrder();
      },
      submitSwapOrder: async () => {
        callOrder.push("submitSwapOrder");
        return makeOrder({ status: "settled", settlementTxHash: "0xactive_settled_1" });
      },
      realtime: makeRealtimeStub,
    } as unknown as EdelClient;

    try {
      await act(async () => {
        root.render(
          <EdelSwapWidget
            client={mockClient}
            walletAdapter={supaAdapter}
            connectedPartyId={ALICE_PARTY}
            defaultFrom="USDCx"
            defaultTo="QQQe"
          />,
        );
      });

      expect(container.querySelector('[data-testid="quote-preapproval-fee-note"]')).toBeNull();
      expect(container.querySelector('[data-testid="recipient-preapproval-badge"]')).toBeNull();
      expect(
        container.querySelector('[data-testid="external-recipient-preapproval-warning"]'),
      ).toBeNull();

      const cta = container.querySelector(
        '[data-testid="swap-primary-cta"]',
      ) as HTMLButtonElement | null;
      expect(cta?.disabled).toBe(false);

      await act(async () => {
        cta?.click();
      });

      expect(callOrder).toEqual(["createSwapOrder", "signAllocation", "submitSwapOrder"]);
      expect(container.querySelector('[data-testid="swap-settled-view"]')).not.toBeNull();
    } finally {
      await cleanup();
    }
  });

  test("external recipient missing preapproval: shows warning badge, disables Confirm Swap, and never invokes setupPreapproval", async () => {
    const { container, root, cleanup } = setupHappyDom();
    const quoteRequests: SwapQuoteRequest[] = [];
    let setupCalls = 0;
    let prepareCalls = 0;
    let createCalls = 0;

    const supaAdapter: SwapWidgetWalletAdapter = {
      name: "Supanova",
      async connect() {
        return { partyId: ALICE_PARTY };
      },
      setupPreapproval() {
        setupCalls += 1;
        return Promise.resolve({});
      },
      async signAllocation() {
        return { contractIds: ["cid_unused"], expiresAtEpochMs: Date.now() + 300_000 };
      },
    };

    const mockClient = {
      getSwapPairs: async () => [],
      getMarkets: async () => [],
      getSwapQuote: async (req: SwapQuoteRequest) => {
        quoteRequests.push(req);
        return makeQuote({
          recipientPreapprovalStatus: "missing",
          preapprovalRequired: true,
          fees: {
            edelRfqFeeAmount: "0.10",
            edelRfqFeeBps: 10,
            networkFeeAmount: "0.015",
            networkFeeAsset: "USDCx",
            preapprovalNetworkFeeAtoms: "0",
            preapprovalNetworkFeeAmount: "0",
            integratorFeeAmount: "0",
            integratorFeeBps: 0,
          },
        });
      },
      prepareSwapPreapproval: async () => {
        prepareCalls += 1;
        return { supported: true };
      },
      createSwapOrder: async () => {
        createCalls += 1;
        return makeOrder();
      },
      submitSwapOrder: async () => makeOrder({ status: "settled" }),
      realtime: makeRealtimeStub,
    } as unknown as EdelClient;

    try {
      await act(async () => {
        root.render(
          <EdelSwapWidget
            client={mockClient}
            walletAdapter={supaAdapter}
            connectedPartyId={ALICE_PARTY}
            receiverPartyId={BOB_PARTY}
            defaultFrom="USDCx"
            defaultTo="QQQe"
          />,
        );
      });

      expect(quoteRequests[0]).toMatchObject({
        senderPartyId: ALICE_PARTY,
        recipientPartyId: BOB_PARTY,
      });

      const badge = container.querySelector('[data-testid="recipient-preapproval-badge"]');
      expect(badge?.getAttribute("data-status")).toBe("missing");
      expect(badge?.textContent).toBe("Pre-approval needed");

      const warning = container.querySelector(
        '[data-testid="external-recipient-preapproval-warning"]',
      );
      expect(warning?.textContent).toBe(
        "Recipient needs QQQe TransferPreapproval before receiving directly.",
      );
      expect(container.querySelector('[data-testid="quote-preapproval-fee-note"]')).toBeNull();

      const cta = container.querySelector(
        '[data-testid="swap-primary-cta"]',
      ) as HTMLButtonElement | null;
      expect(cta?.disabled).toBe(true);

      await act(async () => {
        cta?.click();
      });

      expect(setupCalls).toBe(0);
      expect(prepareCalls).toBe(0);
      expect(createCalls).toBe(0);
    } finally {
      await cleanup();
    }
  });

  test("external recipient active preapproval: re-quotes on recipient edit, shows Pre-approved badge, and swaps directly", async () => {
    const { container, root, cleanup } = setupHappyDom();
    const quoteRequests: SwapQuoteRequest[] = [];
    const createdOrders: CreateSwapOrderRequest[] = [];
    let setupCalls = 0;

    const supaAdapter: SwapWidgetWalletAdapter = {
      name: "Supanova",
      async connect() {
        return { partyId: ALICE_PARTY };
      },
      setupPreapproval() {
        setupCalls += 1;
        return Promise.resolve({});
      },
      async signAllocation() {
        return { contractIds: ["cid_alloc_ext_active"], expiresAtEpochMs: Date.now() + 300_000 };
      },
    };

    const mockClient = {
      getSwapPairs: async () => [],
      getMarkets: async () => [],
      getSwapQuote: async (req: SwapQuoteRequest) => {
        quoteRequests.push(req);
        if (req.recipientPartyId === BOB_PARTY) {
          return makeQuote({
            quoteId: "q_ext_active_1",
            recipientPreapprovalStatus: "active",
            preapprovalRequired: false,
            fees: {
              edelRfqFeeAmount: "0.10",
              edelRfqFeeBps: 10,
              networkFeeAmount: "0.015",
              networkFeeAsset: "USDCx",
              preapprovalNetworkFeeAtoms: "0",
              preapprovalNetworkFeeAmount: "0",
              integratorFeeAmount: "0",
              integratorFeeBps: 0,
            },
          });
        }
        return makeQuote({
          quoteId: "q_self_missing_before_edit",
          recipientPreapprovalStatus: "missing",
          preapprovalRequired: true,
        });
      },
      createSwapOrder: async (req: CreateSwapOrderRequest) => {
        createdOrders.push(req);
        return makeOrder({
          quoteId: req.quoteId,
          receiverPartyId: req.receiverPartyId,
        });
      },
      submitSwapOrder: async () =>
        makeOrder({
          quoteId: "q_ext_active_1",
          receiverPartyId: BOB_PARTY,
          status: "settled",
          settlementTxHash: "0xext_active_settled",
        }),
      realtime: makeRealtimeStub,
    } as unknown as EdelClient;

    try {
      await act(async () => {
        root.render(
          <EdelSwapWidget
            client={mockClient}
            walletAdapter={supaAdapter}
            connectedPartyId={ALICE_PARTY}
            defaultFrom="USDCx"
            defaultTo="QQQe"
          />,
        );
      });

      // Initially self-swap with missing preapproval
      expect(quoteRequests[0]?.recipientPartyId).toBe(ALICE_PARTY);
      expect(container.querySelector('[data-testid="quote-preapproval-fee-note"]')).not.toBeNull();

      // Open recipient editor and apply external recipient Bob
      const editBtn = container.querySelector(
        '[data-testid="edit-recipient-btn"]',
      ) as HTMLButtonElement | null;
      expect(editBtn).not.toBeNull();
      await act(async () => {
        editBtn?.click();
      });

      const recipientInput = container.querySelector(
        '[data-testid="recipient-party-input"]',
      ) as HTMLInputElement | null;
      expect(recipientInput).not.toBeNull();
      await act(async () => {
        setInputValue(recipientInput as HTMLInputElement, BOB_PARTY);
      });

      const applyBtn = container.querySelector(
        '[data-testid="recipient-apply-btn"]',
      ) as HTMLButtonElement | null;
      await act(async () => {
        applyBtn?.click();
      });

      // Reactive re-quote fired with senderPartyId=Alice and recipientPartyId=Bob
      const lastQuoteReq = quoteRequests[quoteRequests.length - 1];
      expect(lastQuoteReq).toMatchObject({
        senderPartyId: ALICE_PARTY,
        recipientPartyId: BOB_PARTY,
      });

      const badge = container.querySelector('[data-testid="recipient-preapproval-badge"]');
      expect(badge?.getAttribute("data-status")).toBe("active");
      expect(badge?.textContent).toBe("Pre-approved");
      expect(
        container.querySelector('[data-testid="external-recipient-preapproval-warning"]'),
      ).toBeNull();
      expect(container.querySelector('[data-testid="quote-preapproval-fee-note"]')).toBeNull();

      const cta = container.querySelector(
        '[data-testid="swap-primary-cta"]',
      ) as HTMLButtonElement | null;
      expect(cta?.disabled).toBe(false);

      await act(async () => {
        cta?.click();
      });

      expect(setupCalls).toBe(0);
      expect(createdOrders).toHaveLength(1);
      expect(createdOrders[0]).toMatchObject({
        quoteId: "q_ext_active_1",
        senderPartyId: ALICE_PARTY,
        receiverPartyId: BOB_PARTY,
      });
      expect(container.querySelector('[data-testid="swap-settled-view"]')).not.toBeNull();
    } finally {
      await cleanup();
    }
  });
});
