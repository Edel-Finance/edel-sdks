import { describe, expect, test } from "bun:test";
import {
  createLoopSdkWalletAdapter,
  type LoopSdkClientLike,
  type LoopSdkInitOptions,
  type LoopSdkProviderLike,
  type LoopSdkTransactionPayload,
} from "../src/adapters/loop.js";
import { LOOP_WALLET_INSTALL_URL, LoopWalletNotFoundError } from "../src/wallet.js";

const SAMPLE_INSTRUCTIONS = {
  swapId: "swap_loop_1",
  quoteId: "q_loop_1",
  fromAsset: "CC",
  fromAmount: "100",
  toAsset: "USDCx",
  minReceived: "41.38",
  recipientAddress: "canton::alice-8f3a91c4",
};

const SAMPLE_TX_PAYLOAD: LoopSdkTransactionPayload = {
  commandId: "cmd_alloc_1",
  commands: [{ CreateCommand: { templateId: "Edel:Swap:Allocation" } }],
  disclosedContracts: [],
};

describe("createLoopSdkWalletAdapter (@fivenorth/loop-sdk)", () => {
  test("initializes Loop SDK, invokes connect(), and resolves partyId and public key on accept", async () => {
    let capturedInit: LoopSdkInitOptions | null = null;
    let connectCalls = 0;

    const mockProvider: LoopSdkProviderLike = {
      party_id: "canton::loop-omar-1220abcd",
      public_key: "pub_loop_9988",
    };

    const mockLoopClient: LoopSdkClientLike = {
      init(config) {
        capturedInit = config;
      },
      async connect() {
        connectCalls += 1;
        capturedInit?.onAccept?.(mockProvider);
      },
      logout() {},
    };

    const adapter = createLoopSdkWalletAdapter({
      appName: "Edel Swap Playground",
      network: "mainnet",
      loopClient: mockLoopClient,
    });

    expect(adapter.name).toBe("Loop");
    expect(adapter.subtitle).toBe("Five North Canton Wallet");

    const account = await adapter.connect();
    expect(connectCalls).toBe(1);
    expect(capturedInit).not.toBeNull();
    expect(capturedInit?.appName).toBe("Edel Swap Playground");
    expect(capturedInit?.network).toBe("mainnet");
    expect(account).toEqual({
      partyId: "canton::loop-omar-1220abcd",
      address: "pub_loop_9988",
    });
  });

  test("rejects cleanly when user rejects the Loop connection prompt", async () => {
    let capturedInit: LoopSdkInitOptions | null = null;

    const mockLoopClient: LoopSdkClientLike = {
      init(config) {
        capturedInit = config;
      },
      async connect() {
        capturedInit?.onReject?.();
      },
    };

    const adapter = createLoopSdkWalletAdapter({
      appName: "Edel Swap Playground",
      network: "testnet",
      loopClient: mockLoopClient,
    });

    await expect(adapter.connect()).rejects.toThrow("Loop wallet connection was rejected.");
  });

  test("rejects cleanly when loop.connect() throws", async () => {
    const mockLoopClient: LoopSdkClientLike = {
      init() {},
      async connect() {
        throw new Error("Network unreachable");
      },
    };

    const adapter = createLoopSdkWalletAdapter({
      appName: "Edel Swap Playground",
      network: "testnet",
      loopClient: mockLoopClient,
    });

    await expect(adapter.connect()).rejects.toThrow("Network unreachable");
  });

  test("rejects when Loop provider returns an empty party_id", async () => {
    let capturedInit: LoopSdkInitOptions | null = null;

    const mockLoopClient: LoopSdkClientLike = {
      init(config) {
        capturedInit = config;
      },
      async connect() {
        capturedInit?.onAccept?.({ party_id: "   " });
      },
    };

    const adapter = createLoopSdkWalletAdapter({
      appName: "Edel Swap Playground",
      network: "mainnet",
      loopClient: mockLoopClient,
    });

    await expect(adapter.connect()).rejects.toThrow(
      "Loop wallet connected without an active Canton party ID.",
    );
  });

  test("disconnect() invokes loop.logout() and clears active provider", async () => {
    let capturedInit: LoopSdkInitOptions | null = null;
    let logoutCalls = 0;

    const mockLoopClient: LoopSdkClientLike = {
      init(config) {
        capturedInit = config;
      },
      async connect() {
        capturedInit?.onAccept?.({ party_id: "canton::loop-disconnect-1" });
      },
      logout() {
        logoutCalls += 1;
      },
    };

    const adapter = createLoopSdkWalletAdapter({
      appName: "Edel Swap Playground",
      network: "mainnet",
      loopClient: mockLoopClient,
    });

    await adapter.connect();
    await adapter.disconnect?.();
    expect(logoutCalls).toBe(1);

    await expect(adapter.signAllocation?.(SAMPLE_INSTRUCTIONS)).rejects.toThrow(
      "Loop wallet is not connected.",
    );
  });

  test("signAllocation submits DAML payload via Loop provider and throws actionable error when payload is absent", async () => {
    let capturedInit: LoopSdkInitOptions | null = null;
    let submittedPayload: LoopSdkTransactionPayload | null = null;

    const mockProvider: LoopSdkProviderLike = {
      party_id: "canton::loop-signer-1",
      async submitAndWaitForTransaction(payload) {
        submittedPayload = payload;
        return {
          command_id: "cmd_alloc_1",
          update_id: "upd_canton_tx_99",
          status: "succeeded",
        };
      },
    };

    const mockLoopClient: LoopSdkClientLike = {
      init(config) {
        capturedInit = config;
      },
      async connect() {
        capturedInit?.onAccept?.(mockProvider);
      },
    };

    // Without a DAML transaction payload, throws clear actionable error
    const adapterWithoutPayload = createLoopSdkWalletAdapter({
      appName: "Edel Swap Playground",
      network: "mainnet",
      loopClient: mockLoopClient,
    });
    await adapterWithoutPayload.connect();
    await expect(adapterWithoutPayload.signAllocation?.(SAMPLE_INSTRUCTIONS)).rejects.toThrow(
      "Canton DAML transaction payload",
    );

    // With buildAllocationTransaction, submits to Loop provider and extracts update_id
    const adapterWithPayload = createLoopSdkWalletAdapter({
      appName: "Edel Swap Playground",
      network: "mainnet",
      loopClient: mockLoopClient,
      buildAllocationTransaction: () => SAMPLE_TX_PAYLOAD,
    });
    await adapterWithPayload.connect();
    const signed = await adapterWithPayload.signAllocation?.(SAMPLE_INSTRUCTIONS);
    expect(submittedPayload).toEqual(SAMPLE_TX_PAYLOAD);
    expect(signed?.contractIds).toEqual(["upd_canton_tx_99"]);
    expect(typeof signed?.expiresAtEpochMs).toBe("number");
  });

  test("getBalances() aggregates unlocked holdings by normalized symbol and never throws on empty holdings", async () => {
    let capturedInit: LoopSdkInitOptions | null = null;
    let holdingsResponse: Array<Record<string, unknown>> = [
      {
        instrument_id: { admin: "DSO::1220abc", id: "Amulet" },
        decimals: 10,
        symbol: "Amulet",
        org_name: "Canton Network",
        total_unlocked_coin: "30.1200000000",
        total_locked_coin: "50.0000000000",
        image: "",
      },
      {
        instrument_id: { admin: "DSO::1220abc", id: "Amulet" },
        decimals: 10,
        symbol: "CC",
        org_name: "Canton Network",
        total_unlocked_coin: "27.34",
        total_locked_coin: "0",
        image: "",
      },
      {
        instrument_id: { admin: "Circle::1220def", id: "USDCx" },
        decimals: 6,
        symbol: "",
        org_name: "Circle",
        total_unlocked_coin: "125.500000",
        total_locked_coin: "10",
        image: "",
      },
      {
        instrument_id: { admin: "Edel::1220ghi", id: "ANTe" },
        decimals: 6,
        symbol: "ANTe",
        org_name: "Edel",
        total_unlocked_coin: "4.25",
        total_locked_coin: "0",
        image: "",
      },
    ];

    const mockProvider: LoopSdkProviderLike = {
      party_id: "canton::loop-balances-1",
      async getHolding() {
        return holdingsResponse;
      },
    };

    const mockLoopClient: LoopSdkClientLike = {
      init(config) {
        capturedInit = config;
      },
      async connect() {
        capturedInit?.onAccept?.(mockProvider);
      },
    };

    const adapter = createLoopSdkWalletAdapter({
      appName: "Edel Swap Playground",
      network: "mainnet",
      loopClient: mockLoopClient,
    });

    // Before connect, returns empty object without throwing
    expect(await adapter.getBalances?.()).toEqual({});

    await adapter.connect();
    expect(await adapter.getBalances?.()).toEqual({
      CC: "57.46",
      USDCx: "125.5",
      ANTe: "4.25",
    });

    // Empty holdings returns {} without throwing
    holdingsResponse = [];
    expect(await adapter.getBalances?.()).toEqual({});
  });

  test("LOOP_WALLET_INSTALL_URL points to https://cantonloop.com", () => {
    expect(LOOP_WALLET_INSTALL_URL).toBe("https://cantonloop.com");
    const err = new LoopWalletNotFoundError();
    expect(err.installUrl).toBe("https://cantonloop.com");
    expect(err.message).toContain("https://cantonloop.com");
  });
});
