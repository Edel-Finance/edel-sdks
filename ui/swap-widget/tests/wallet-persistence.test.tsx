import { describe, expect, test } from "bun:test";
import type { EdelClient, SwapQuote } from "@edel-finance/sdk";
import type { SupaWallet } from "@edel-finance/supanova-connect";
import { Window } from "happy-dom";
import { act } from "react";
import { createRoot } from "react-dom/client";
import {
  createLoopSdkWalletAdapter,
  type LoopSdkClientLike,
  type LoopSdkInitOptions,
} from "../src/adapters/loop.js";
import {
  createLoopWalletAdapter,
  createSupaSdkWalletAdapter,
  createSupaWalletAdapter,
  EdelSwapWidget,
  getWalletPersistenceKey,
  type SwapWidgetWalletAdapter,
} from "../src/index.js";

const ALICE_PARTY = `alice::1220${"a".repeat(64)}`;
const BOB_PARTY = `bob::1220${"b".repeat(64)}`;

function setupHappyDom() {
  const win = new Window({ url: "https://swaps.edel.finance/" });
  const prevGlobals = {
    window: globalThis.window,
    document: globalThis.document,
    localStorage: globalThis.localStorage,
    HTMLElement: globalThis.HTMLElement,
    HTMLInputElement: globalThis.HTMLInputElement,
    Node: globalThis.Node,
    Event: globalThis.Event,
    IS_REACT_ACT_ENVIRONMENT: (globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT,
  };

  Object.assign(globalThis, {
    window: win,
    document: win.document,
    localStorage: win.localStorage,
    HTMLElement: win.HTMLElement,
    HTMLInputElement: win.HTMLInputElement,
    Node: win.Node,
    Event: win.Event,
    IS_REACT_ACT_ENVIRONMENT: true,
  });

  const mount = () => {
    const container = win.document.createElement("div");
    win.document.body.appendChild(container);
    const root = createRoot(container as unknown as Element);
    const unmount = async () => {
      await act(async () => {
        root.unmount();
      });
      container.remove();
    };
    return { container, root, unmount };
  };

  const cleanup = async () => {
    await win.happyDOM.close();
    Object.assign(globalThis, prevGlobals);
  };

  return { win, mount, cleanup };
}

function makeQuote(): SwapQuote {
  const now = Date.now();
  return {
    quoteId: "q_persist_1",
    fromAsset: "CC",
    toAsset: "USDCx",
    fromAmount: "100",
    toAmount: "15.25",
    rate: "0.1525",
    minReceived: "15.10",
    minAmountOutAtoms: "151000000000",
    maxSlippageBps: 100,
    priceImpactBps: 5,
    estimatedSeconds: 18,
    fees: {
      edelRfqFeeAmount: "0.015",
      edelRfqFeeBps: 10,
      networkFeeAmount: "0.01",
      networkFeeAsset: "USDCx",
      integratorFeeAmount: "0",
      integratorFeeBps: 0,
    },
    quotedAtEpochMs: now,
    expiresAtEpochMs: now + 20_000,
    ttlSeconds: 20,
  };
}

function makeMockClient(): EdelClient {
  return {
    getSwapPairs: async () => [],
    getMarkets: async () => [],
    getSwapQuote: async () => makeQuote(),
    realtime: () => ({
      connect() {},
      close() {},
      subscribe: () => () => {},
      onMessage: () => () => {},
      subscribeSwapOrder: () => () => {},
    }),
  } as unknown as EdelClient;
}

describe("wallet session persistence across reloads", () => {
  test("connecting persists adapter in localStorage and remounting silently restores connection and balances without calling connect()", async () => {
    const { win, mount, cleanup } = setupHappyDom();
    const mockClient = makeMockClient();
    const storageKey = getWalletPersistenceKey("mainnet");

    let connectCalls = 0;
    let restoreCalls = 0;
    let balanceCalls = 0;

    const adapter: SwapWidgetWalletAdapter = {
      name: "Supanova",
      async connect() {
        connectCalls += 1;
        return { partyId: ALICE_PARTY, address: "pk_alice" };
      },
      async restoreSession() {
        restoreCalls += 1;
        return { partyId: ALICE_PARTY, address: "pk_alice" };
      },
      async getBalances() {
        balanceCalls += 1;
        return { CC: "250.5", USDCx: "42.1" };
      },
    };

    try {
      // Initial mount: disconnected, no stored session
      const first = mount();
      await act(async () => {
        first.root.render(
          <EdelSwapWidget client={mockClient} network="mainnet" walletAdapter={adapter} />,
        );
      });

      expect(restoreCalls).toBe(0);
      expect(connectCalls).toBe(0);
      expect(first.container.querySelector('[data-testid="wallet-connected-pill"]')).toBeNull();

      // Open wallet sheet and click Supanova
      const cta = first.container.querySelector(
        '[data-testid="swap-primary-cta"]',
      ) as HTMLButtonElement | null;
      await act(async () => {
        cta?.click();
      });
      const supaOption = first.container.querySelector(
        '[data-wallet-name="Supanova"]',
      ) as HTMLButtonElement | null;
      await act(async () => {
        supaOption?.click();
      });

      expect(connectCalls).toBe(1);
      expect(first.container.querySelector('[data-testid="wallet-connected-pill"]')).not.toBeNull();

      const storedRaw = win.localStorage.getItem(storageKey);
      expect(storedRaw).not.toBeNull();
      expect(JSON.parse(storedRaw as string)).toEqual({
        adapterId: "supanova",
        adapterName: "Supanova",
        partyId: ALICE_PARTY,
        network: "mainnet",
      });

      await first.unmount();

      // Simulate page reload by mounting a fresh widget instance
      const connectedEvents: string[] = [];
      const second = mount();
      await act(async () => {
        second.root.render(
          <EdelSwapWidget
            client={mockClient}
            network="mainnet"
            walletAdapter={adapter}
            onWalletConnect={(acct) => connectedEvents.push(acct.partyId)}
          />,
        );
      });

      // Silent restore ran once; connect() was never called again (zero popup)
      expect(restoreCalls).toBe(1);
      expect(connectCalls).toBe(1);
      expect(connectedEvents).toEqual([ALICE_PARTY]);
      expect(
        second.container.querySelector('[data-testid="wallet-connected-pill"]'),
      ).not.toBeNull();
      expect(balanceCalls).toBeGreaterThanOrEqual(2);
      expect(
        second.container.querySelector('[data-testid="from-asset-balance"]')?.textContent,
      ).toContain("250.5");

      await second.unmount();
    } finally {
      await cleanup();
    }
  });

  test("explicit Disconnect clears localStorage so remounting stays disconnected", async () => {
    const { win, mount, cleanup } = setupHappyDom();
    const mockClient = makeMockClient();
    const storageKey = getWalletPersistenceKey("mainnet");

    let restoreCalls = 0;
    let disconnectCalls = 0;

    const adapter: SwapWidgetWalletAdapter = {
      name: "Supanova",
      async connect() {
        return { partyId: ALICE_PARTY };
      },
      async restoreSession() {
        restoreCalls += 1;
        return { partyId: ALICE_PARTY };
      },
      async disconnect() {
        disconnectCalls += 1;
      },
    };

    try {
      const first = mount();
      await act(async () => {
        first.root.render(
          <EdelSwapWidget client={mockClient} network="mainnet" walletAdapter={adapter} />,
        );
      });

      // Connect
      await act(async () => {
        (
          first.container.querySelector('[data-testid="swap-primary-cta"]') as HTMLButtonElement
        )?.click();
      });
      await act(async () => {
        (
          first.container.querySelector('[data-wallet-name="Supanova"]') as HTMLButtonElement
        )?.click();
      });
      expect(win.localStorage.getItem(storageKey)).not.toBeNull();

      // Explicit Disconnect
      const disconnectBtn = first.container.querySelector(
        '[data-testid="wallet-disconnect-btn"]',
      ) as HTMLButtonElement | null;
      expect(disconnectBtn).not.toBeNull();
      await act(async () => {
        disconnectBtn?.click();
      });

      expect(disconnectCalls).toBe(1);
      expect(win.localStorage.getItem(storageKey)).toBeNull();
      expect(first.container.querySelector('[data-testid="wallet-connected-pill"]')).toBeNull();

      await first.unmount();

      // Remount after reload: must stay disconnected and not invoke restoreSession
      const second = mount();
      await act(async () => {
        second.root.render(
          <EdelSwapWidget client={mockClient} network="mainnet" walletAdapter={adapter} />,
        );
      });

      expect(restoreCalls).toBe(0);
      expect(second.container.querySelector('[data-testid="wallet-connected-pill"]')).toBeNull();

      await second.unmount();
    } finally {
      await cleanup();
    }
  });

  test("failed silent restore clears stale localStorage quietly with zero error toast or popup", async () => {
    const { win, mount, cleanup } = setupHappyDom();
    const mockClient = makeMockClient();
    const storageKey = getWalletPersistenceKey("mainnet");
    const errors: Error[] = [];
    let connectCalls = 0;

    // Seed stale session
    win.localStorage.setItem(
      storageKey,
      JSON.stringify({
        adapterId: "supanova",
        adapterName: "Supanova",
        partyId: ALICE_PARTY,
        network: "mainnet",
      }),
    );

    const expiredAdapter: SwapWidgetWalletAdapter = {
      name: "Supanova",
      async connect() {
        connectCalls += 1;
        return { partyId: ALICE_PARTY };
      },
      async restoreSession() {
        throw new Error("Session revoked on gateway");
      },
    };

    try {
      const first = mount();
      await act(async () => {
        first.root.render(
          <EdelSwapWidget
            client={mockClient}
            network="mainnet"
            walletAdapter={expiredAdapter}
            onError={(e) => errors.push(e)}
          />,
        );
      });

      expect(connectCalls).toBe(0);
      expect(errors).toHaveLength(0);
      expect(win.localStorage.getItem(storageKey)).toBeNull();
      expect(first.container.querySelector('[data-testid="wallet-connected-pill"]')).toBeNull();
      expect(first.container.querySelector('[data-testid="wallet-error"]')).toBeNull();
      expect(first.container.querySelector('[data-testid="quote-error"]')).toBeNull();
      expect(first.container.querySelector('[data-testid="wallet-connect-sheet"]')).toBeNull();

      await first.unmount();
    } finally {
      await cleanup();
    }
  });

  test("network-scoped storage key prevents mainnet sessions from restoring on testnet", async () => {
    const { win, mount, cleanup } = setupHappyDom();
    const mockClient = makeMockClient();
    let restoreCalls = 0;

    win.localStorage.setItem(
      getWalletPersistenceKey("mainnet"),
      JSON.stringify({
        adapterId: "supanova",
        adapterName: "Supanova",
        partyId: ALICE_PARTY,
        network: "mainnet",
      }),
    );

    const adapter: SwapWidgetWalletAdapter = {
      name: "Supanova",
      async connect() {
        return { partyId: ALICE_PARTY };
      },
      async restoreSession() {
        restoreCalls += 1;
        return { partyId: ALICE_PARTY };
      },
    };

    try {
      const view = mount();
      await act(async () => {
        view.root.render(
          <EdelSwapWidget client={mockClient} network="testnet" walletAdapter={adapter} />,
        );
      });

      expect(restoreCalls).toBe(0);
      expect(view.container.querySelector('[data-testid="wallet-connected-pill"]')).toBeNull();
      // Mainnet entry remains untouched
      expect(win.localStorage.getItem(getWalletPersistenceKey("mainnet"))).not.toBeNull();

      await view.unmount();
    } finally {
      await cleanup();
    }
  });

  test("handles throwing localStorage gracefully (private browsing / restricted storage)", async () => {
    const { mount, cleanup } = setupHappyDom();
    const mockClient = makeMockClient();

    const prevDescriptor = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
    Object.defineProperty(globalThis, "localStorage", {
      configurable: true,
      get() {
        throw new Error("SecurityError: localStorage is disabled");
      },
    });

    const adapter: SwapWidgetWalletAdapter = {
      name: "Supanova",
      async connect() {
        return { partyId: ALICE_PARTY };
      },
    };

    try {
      const view = mount();
      await act(async () => {
        view.root.render(
          <EdelSwapWidget client={mockClient} network="mainnet" walletAdapter={adapter} />,
        );
      });

      await act(async () => {
        (
          view.container.querySelector('[data-testid="swap-primary-cta"]') as HTMLButtonElement
        )?.click();
      });
      await act(async () => {
        (
          view.container.querySelector('[data-wallet-name="Supanova"]') as HTMLButtonElement
        )?.click();
      });

      expect(view.container.querySelector('[data-testid="wallet-connected-pill"]')).not.toBeNull();

      await view.unmount();
    } finally {
      if (prevDescriptor) {
        Object.defineProperty(globalThis, "localStorage", prevDescriptor);
      } else {
        delete (globalThis as Record<string, unknown>).localStorage;
      }
      await cleanup();
    }
  });
});

describe("adapter-level silent restoreSession()", () => {
  test("createSupaWalletAdapter restores via ready() + hasSession + getPrimaryAccount() without calling connect()", async () => {
    let connectCalls = 0;
    let readyCalls = 0;
    let hasSession = true;

    const fakeSupaWallet = {
      get hasSession() {
        return hasSession;
      },
      async ready() {
        readyCalls += 1;
      },
      async connect() {
        connectCalls += 1;
        return { isConnected: true };
      },
      async disconnect() {
        hasSession = false;
        return null;
      },
      async getPrimaryAccount() {
        return { partyId: ALICE_PARTY, publicKey: "ed25519_alice" };
      },
    } as unknown as SupaWallet;

    const adapter = createSupaWalletAdapter({ wallet: fakeSupaWallet });
    const restored = await adapter.restoreSession?.();
    expect(readyCalls).toBe(1);
    expect(connectCalls).toBe(0);
    expect(restored).toEqual({ partyId: ALICE_PARTY, address: "ed25519_alice" });

    // When session is absent, returns null silently
    hasSession = false;
    expect(await adapter.restoreSession?.()).toBeNull();
    expect(connectCalls).toBe(0);
  });

  test("createLoopSdkWalletAdapter restores via init() + autoConnect() without calling connect()", async () => {
    let connectCalls = 0;
    let autoConnectCalls = 0;
    let initConfig: LoopSdkInitOptions | null = null;

    const fakeLoopClient: LoopSdkClientLike = {
      init(config) {
        initConfig = config;
      },
      connect() {
        connectCalls += 1;
      },
      async autoConnect() {
        autoConnectCalls += 1;
        initConfig?.onAccept?.({
          party_id: BOB_PARTY,
          public_key: "loop_pk_bob",
          async getHolding() {
            return [{ symbol: "CC", total_unlocked_coin: "12.5" }];
          },
        });
      },
    };

    const adapter = createLoopSdkWalletAdapter({
      appName: "Edel Swap",
      network: "mainnet",
      loopClient: fakeLoopClient,
    });

    const restored = await adapter.restoreSession?.();
    expect(autoConnectCalls).toBe(1);
    expect(connectCalls).toBe(0);
    expect(restored).toEqual({ partyId: BOB_PARTY, address: "loop_pk_bob" });
    // Balances work immediately because activeProvider was hydrated
    expect(await adapter.getBalances?.()).toEqual({ CC: "12.5" });
  });

  test("createSupaSdkWalletAdapter and createLoopWalletAdapter restore via CIP-103 status without calling connect()", async () => {
    const rpcCalls: string[] = [];
    const provider = {
      async connect() {
        rpcCalls.push("connect");
        return { partyId: ALICE_PARTY };
      },
      async request({ method }: { method: string }) {
        rpcCalls.push(method);
        if (method === "status") {
          return { isConnected: true };
        }
        if (method === "listAccounts") {
          return [{ partyId: ALICE_PARTY, primary: true }];
        }
        return null;
      },
    };

    const supaSdkAdapter = createSupaSdkWalletAdapter({ provider });
    expect(await supaSdkAdapter.restoreSession?.()).toEqual({
      partyId: ALICE_PARTY,
      address: undefined,
    });
    expect(rpcCalls).toEqual(["status", "listAccounts"]);

    // Injected Loop provider
    const prevWindow = globalThis.window;
    Object.assign(globalThis, { window: { loop: provider } });
    try {
      const loopAdapter = createLoopWalletAdapter();
      expect(await loopAdapter.restoreSession?.()).toEqual({
        partyId: ALICE_PARTY,
        address: undefined,
      });
      expect(rpcCalls).toEqual(["status", "listAccounts", "status", "listAccounts"]);
    } finally {
      Object.assign(globalThis, { window: prevWindow });
    }
  });
});
