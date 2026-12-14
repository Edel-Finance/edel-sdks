import { describe, expect, test } from "bun:test";
import {
  createLoopSdkWalletAdapter,
  type LoopSdkClientLike,
  type LoopSdkInitOptions,
  type LoopSdkProviderLike,
  type LoopSdkTransactionPayload,
  type LoopSdkTransferInstrument,
  type LoopSdkTransferOptions,
  parseSignedAllocationResult,
} from "../src/adapters/loop.js";
import { createSupaSdkWalletAdapter } from "../src/adapters/supa.js";
import {
  LOOP_WALLET_INSTALL_URL,
  LOOP_WALLET_LOGO_DATA_URI,
  LoopWalletNotFoundError,
} from "../src/wallet.js";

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

  test("signAllocation falls back to native provider.transfer() with getHolding() instrument resolution", async () => {
    let capturedInit: LoopSdkInitOptions | null = null;
    const transferCalls: Array<{
      recipient: string;
      amount: string | number;
      instrument?: LoopSdkTransferInstrument;
      options?: LoopSdkTransferOptions;
    }> = [];

    const mockProvider: LoopSdkProviderLike = {
      party_id: "canton::loop-native-1",
      async getHolding() {
        return [
          {
            instrument_id: { admin: "DSO::1220amulet", id: "Amulet" },
            symbol: "Amulet",
            total_unlocked_coin: "250.0",
          },
          {
            instrument_id: { admin: "Circle::1220usdcx", id: "USDCx" },
            symbol: "USDCx",
            total_unlocked_coin: "500.0",
          },
        ];
      },
      async transfer(recipient, amount, instrument, options) {
        transferCalls.push({ recipient, amount, instrument, options });
        return {
          command_id: "cmd_transfer_1",
          update_id: "upd_transfer_fallback_1",
          update_data: {
            events: [
              {
                created: {
                  contract_id: "00other_holding_cid",
                  template_id: "#splice-amulet:Splice.Amulet:Amulet",
                },
              },
              {
                created: {
                  contract_id: "00transfer_instr_cid_1",
                  template_id:
                    "#splice-api-token-transfer-instruction-v1:Splice.Api.Token.TransferInstructionV1:TransferInstruction",
                },
              },
            ],
          },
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

    const adapter = createLoopSdkWalletAdapter({
      appName: "Edel Swap Playground",
      network: "mainnet",
      loopClient: mockLoopClient,
    });
    await adapter.connect();

    const expiresAtEpochMs = Date.now() + 10 * 60_000;
    const signedCc = await adapter.signAllocation?.({
      ...SAMPLE_INSTRUCTIONS,
      receiverPartyId: "canton::edel-vault",
      expiresAtEpochMs,
    });

    expect(transferCalls).toHaveLength(1);
    expect(transferCalls[0].recipient).toBe("canton::edel-vault");
    expect(transferCalls[0].amount).toBe("100");
    expect(transferCalls[0].instrument).toEqual({
      instrument_admin: "DSO::1220amulet",
      instrument_id: "Amulet",
    });
    expect(transferCalls[0].options?.executeBefore).toEqual(new Date(expiresAtEpochMs));
    expect(transferCalls[0].options?.memo).toBe("edel-swap:swap_loop_1");
    expect(transferCalls[0].options?.message).toBe("Swap 100 CC to USDCx");
    expect(transferCalls[0].options?.executionMode).toBe("wait");
    expect(signedCc).toEqual({
      contractIds: ["00transfer_instr_cid_1"],
      expiresAtEpochMs,
    });

    // USDCx resolves instrument_admin + instrument_id from holdings
    await adapter.signAllocation?.({
      ...SAMPLE_INSTRUCTIONS,
      swapId: "swap_loop_2",
      fromAsset: "USDCx",
      fromAmount: "42.5",
      toAsset: "CC",
      receiverPartyId: "canton::edel-vault",
      expiresAtEpochMs,
      memo: "custom-swap-memo",
    });

    expect(transferCalls).toHaveLength(2);
    expect(transferCalls[1].instrument).toEqual({
      instrument_admin: "Circle::1220usdcx",
      instrument_id: "USDCx",
    });
    expect(transferCalls[1].options?.memo).toBe("custom-swap-memo");
    expect(transferCalls[1].options?.message).toBe("Swap 42.5 USDCx to CC");
  });

  test("signAllocation native transfer defaults CC to Amulet when holdings have no match", async () => {
    let capturedInit: LoopSdkInitOptions | null = null;
    let capturedInstrument: LoopSdkTransferInstrument | undefined;

    const mockProvider: LoopSdkProviderLike = {
      party_id: "canton::loop-native-cc-default",
      async getHolding() {
        return [];
      },
      async transfer(_recipient, _amount, instrument) {
        capturedInstrument = instrument;
        return { update_id: "upd_cc_default_1" };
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
    await adapter.connect();

    const expiresAtEpochMs = 1_760_000_500_000;
    const signed = await adapter.signAllocation?.({
      ...SAMPLE_INSTRUCTIONS,
      receiverPartyId: "canton::edel-vault",
      expiresAtEpochMs,
    });

    expect(capturedInstrument).toEqual({ instrument_id: "Amulet" });
    expect(signed).toEqual({
      contractIds: ["upd_cc_default_1"],
      expiresAtEpochMs,
    });
  });

  test("parseSignedAllocationResult prefers TransferInstruction contract IDs over update_id and preserves fallback expiry", () => {
    const fallbackExpiry = 1_760_000_999_000;

    // Snake-case created event inside update_data.events
    const fromSnakeCase = parseSignedAllocationResult(
      {
        update_id: "upd_ignored_1",
        update_data: {
          events: [
            {
              created: {
                contract_id: "00cid_transfer_snake",
                template_id: "Splice.Api.Token.TransferInstructionV1:TransferInstruction",
              },
            },
          ],
        },
      },
      fallbackExpiry,
    );
    expect(fromSnakeCase).toEqual({
      contractIds: ["00cid_transfer_snake"],
      expiresAtEpochMs: fallbackExpiry,
    });

    // CamelCase CreatedEvent inside update_data.events
    const fromCreatedEvent = parseSignedAllocationResult(
      {
        update_id: "upd_ignored_2",
        update_data: {
          events: [
            {
              CreatedEvent: {
                contractId: "00cid_transfer_camel",
                templateId: "Splice.Api.Token.TransferInstructionV1:TransferInstruction",
              },
            },
          ],
        },
      },
      fallbackExpiry,
    );
    expect(fromCreatedEvent).toEqual({
      contractIds: ["00cid_transfer_camel"],
      expiresAtEpochMs: fallbackExpiry,
    });

    // Falls back to update_id when no TransferInstruction event is present
    const fromUpdateId = parseSignedAllocationResult(
      {
        update_id: "upd_fallback_3",
        submission_id: "sub_ignored_3",
        update_data: {
          events: [
            {
              created: {
                contract_id: "00cid_non_transfer",
                template_id: "Splice.Amulet:Amulet",
              },
            },
          ],
        },
      },
      fallbackExpiry,
    );
    expect(fromUpdateId).toEqual({
      contractIds: ["upd_fallback_3"],
      expiresAtEpochMs: fallbackExpiry,
    });
  });

  test("clamps past or near-term expiresAtEpochMs to at least 5 minutes in the future and exposes default Loop icon", async () => {
    let capturedInit: LoopSdkInitOptions | null = null;
    const capturedExecuteBefore: Array<Date | string | undefined> = [];

    const mockProvider: LoopSdkProviderLike = {
      party_id: "canton::loop-clamp-1",
      async getHolding() {
        return [];
      },
      async transfer(_recipient, _amount, _instrument, options) {
        capturedExecuteBefore.push(options?.executeBefore);
        return { update_id: "upd_clamped_1" };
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
    expect(adapter.icon).toBe(LOOP_WALLET_LOGO_DATA_URI);

    await adapter.connect();

    const beforeCall = Date.now();
    await adapter.signAllocation?.({
      ...SAMPLE_INSTRUCTIONS,
      receiverPartyId: "canton::edel-vault",
      expiresAtEpochMs: beforeCall - 10_000,
    });
    await adapter.signAllocation?.({
      ...SAMPLE_INSTRUCTIONS,
      receiverPartyId: "canton::edel-vault",
      expiresAtEpochMs: beforeCall + 20_000,
    });

    expect(capturedExecuteBefore).toHaveLength(2);
    for (const val of capturedExecuteBefore) {
      expect(val).toBeInstanceOf(Date);
      const ms = (val as Date).getTime();
      expect(ms).toBeGreaterThanOrEqual(beforeCall + 5 * 60_000 - 100);
    }
  });

  test("preserves full error detail and logs non-secret transfer params via console.warn when provider.transfer throws", async () => {
    let capturedInit: LoopSdkInitOptions | null = null;
    const warnCalls: unknown[][] = [];
    const origWarn = console.warn;
    console.warn = (...args: unknown[]) => {
      warnCalls.push(args);
    };

    try {
      const mockProvider: LoopSdkProviderLike = {
        party_id: "canton::loop-err-1",
        async getHolding() {
          return [
            {
              instrument_id: { admin: "DSO::1220amulet", id: "Amulet" },
              symbol: "Amulet",
              total_unlocked_coin: "100",
            },
          ];
        },
        async transfer() {
          throw new Error("Insufficient Canton traffic balance for transfer");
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
      await adapter.connect();

      await expect(
        adapter.signAllocation?.({
          ...SAMPLE_INSTRUCTIONS,
          receiverPartyId: "canton::edel-vault",
          expiresAtEpochMs: Date.now() + 10 * 60_000,
        }),
      ).rejects.toThrow("Insufficient Canton traffic balance for transfer");

      expect(warnCalls).toHaveLength(1);
      const loggedMeta = warnCalls[0][1] as Record<string, unknown>;
      expect(loggedMeta.recipient).toBe("canton::edel-vault");
      expect(loggedMeta.amount).toBe("100");
      expect(loggedMeta.instrumentSpec).toEqual({
        instrument_admin: "DSO::1220amulet",
        instrument_id: "Amulet",
      });
      expect(typeof loggedMeta.executeBefore).toBe("string");
    } finally {
      console.warn = origWarn;
    }
  });

  test("prefers instructions.instrumentId and amountDecimal directly over getHolding in signAllocation", async () => {
    let capturedInit: LoopSdkInitOptions | null = null;
    let getHoldingCalls = 0;
    let capturedAmount: string | number | null = null;
    let capturedInstrument: LoopSdkTransferInstrument | undefined;

    const mockProvider: LoopSdkProviderLike = {
      party_id: "canton::loop-inst-1",
      async getHolding() {
        getHoldingCalls += 1;
        return [
          {
            instrument_id: { admin: "WrongAdmin::1220xxx", id: "WrongId" },
            symbol: "USDCx",
            total_unlocked_coin: "50",
          },
        ];
      },
      async transfer(_recipient, amount, instrument) {
        capturedAmount = amount;
        capturedInstrument = instrument;
        return { update_id: "upd_inst_direct_1" };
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
      appName: "Edel Swap",
      network: "mainnet",
      loopClient: mockLoopClient,
    });
    await adapter.connect();

    const signed = await adapter.signAllocation?.({
      ...SAMPLE_INSTRUCTIONS,
      fromAsset: "USDCx",
      fromAmount: "25",
      amountDecimal: "25.000000",
      decimals: 6,
      receiverPartyId: "canton::edel-vault",
      instrumentId: {
        admin: "Circle::1220canonical",
        id: "USDCx",
      },
      synchronizerId: "global-domain::1220sync",
      expiresAtEpochMs: Date.now() + 10 * 60_000,
    });

    expect(getHoldingCalls).toBe(0);
    expect(capturedAmount).toBe("25.000000");
    expect(capturedInstrument).toEqual({
      instrument_admin: "Circle::1220canonical",
      instrument_id: "USDCx",
    });
    expect(signed?.contractIds).toEqual(["upd_inst_direct_1"]);
  });

  test("submitTransaction delegates to submitAndWaitForTransaction or submitTransaction on Loop provider", async () => {
    let capturedInit: LoopSdkInitOptions | null = null;
    let waitPayload: LoopSdkTransactionPayload | null = null;
    let waitOptions: unknown = null;

    const mockProviderWait: LoopSdkProviderLike = {
      party_id: "canton::loop-preapproval-1",
      async submitAndWaitForTransaction(payload, opts) {
        waitPayload = payload;
        waitOptions = opts;
        return { update_id: "upd_preapproval_1" };
      },
    };

    const mockLoopClient: LoopSdkClientLike = {
      init(config) {
        capturedInit = config;
      },
      async connect() {
        capturedInit?.onAccept?.(mockProviderWait);
      },
    };

    const adapter = createLoopSdkWalletAdapter({
      appName: "Edel Swap",
      network: "mainnet",
      loopClient: mockLoopClient,
    });

    await expect(
      adapter.submitTransaction?.({
        commands: [{ CreateCommand: { templateId: "Splice:TransferPreapproval" } }],
        disclosedContracts: [],
      }),
    ).rejects.toThrow("Loop wallet is not connected.");

    await adapter.connect();
    const res = await adapter.submitTransaction?.(
      {
        commands: [{ CreateCommand: { templateId: "Splice:TransferPreapproval" } }],
        disclosedContracts: [{ contractId: "00disc" }],
        actAs: ["canton::loop-preapproval-1"],
        synchronizerId: "global-domain::1220sync",
      },
      {
        requestLabel: "Enable USDCx Pre-approval",
        message: "Approve receiving USDCx directly from Edel Swaps",
      },
    );

    expect(res).toEqual({ update_id: "upd_preapproval_1" });
    expect(waitPayload?.commands).toHaveLength(1);
    expect(waitPayload?.synchronizerId).toBe("global-domain::1220sync");
    expect(waitOptions).toEqual({
      requestLabel: "Enable USDCx Pre-approval",
      message: "Approve receiving USDCx directly from Edel Swaps",
    });
  });

  test("checks Loop provider/status on 500 or prepare transfer failure and throws clear offline message", async () => {
    let capturedInit: LoopSdkInitOptions | null = null;
    const statusUrls: string[] = [];
    const origWarn = console.warn;
    console.warn = () => {};

    try {
      const mockProvider: LoopSdkProviderLike = {
        party_id: "canton::loop-offline-1",
        async transfer() {
          throw new Error("HTTP 500: failed to prepare transfer");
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

      const offlineFetch = (async (input: RequestInfo | URL) => {
        statusUrls.push(String(input));
        return new Response(
          JSON.stringify({
            is_network_connected: false,
            network_reason: "Canton participant sync stalled",
          }),
          { status: 200, headers: { "content-type": "application/json" } },
        );
      }) as typeof fetch;

      const adapter = createLoopSdkWalletAdapter({
        appName: "Edel Swap",
        network: "mainnet",
        loopClient: mockLoopClient,
        fetchImpl: offlineFetch,
      });
      await adapter.connect();

      await expect(
        adapter.signAllocation?.({
          ...SAMPLE_INSTRUCTIONS,
          receiverPartyId: "canton::edel-vault",
          instrumentId: { admin: "DSO::1220amulet", id: "Amulet" },
        }),
      ).rejects.toThrow(
        "Loop Ledger API is temporarily unavailable (Canton participant sync stalled). Please try again shortly.",
      );

      expect(statusUrls).toEqual(["https://cantonloop.com/api/v1/.connect/provider/status"]);

      // When provider/status reports connected, rethrows original detail
      const onlineFetch = (async () =>
        new Response(JSON.stringify({ is_network_connected: true }), {
          status: 200,
          headers: { "content-type": "application/json" },
        })) as typeof fetch;

      const onlineAdapter = createLoopSdkWalletAdapter({
        appName: "Edel Swap",
        network: "testnet",
        loopClient: mockLoopClient,
        fetchImpl: onlineFetch,
      });
      await onlineAdapter.connect();

      await expect(
        onlineAdapter.signAllocation?.({
          ...SAMPLE_INSTRUCTIONS,
          receiverPartyId: "canton::edel-vault",
          instrumentId: { admin: "DSO::1220amulet", id: "Amulet" },
        }),
      ).rejects.toThrow("HTTP 500: failed to prepare transfer");
    } finally {
      console.warn = origWarn;
    }
  });
});

describe("Supa Wallet CIP-103 & host-bridge adapter", () => {
  test("createSupaSdkWalletAdapter supports CIP-103 request(connect -> status) and prepareExecute submitTransaction", async () => {
    const rpcCalls: Array<{ method: string; params?: unknown }> = [];
    const cip103Provider = {
      async request(args: {
        method: string;
        params?: Record<string, unknown> | readonly unknown[];
      }) {
        rpcCalls.push(args);
        if (args.method === "connect") {
          return { isConnected: true };
        }
        if (args.method === "status") {
          return {
            connection: { isConnected: true },
            primaryParty: "supa::1220cip103party",
          };
        }
        if (args.method === "prepareExecute") {
          return { updateId: "upd_cip103_preapproval_1" };
        }
        return {};
      },
    };

    const adapter = createSupaSdkWalletAdapter({ provider: cip103Provider });
    const account = await adapter.connect();
    expect(account).toEqual({ partyId: "supa::1220cip103party", address: undefined });

    const submitRes = await adapter.submitTransaction?.(
      {
        commands: [{ CreateCommand: { templateId: "Splice:TransferPreapproval" } }],
        disclosedContracts: [],
        actAs: ["supa::1220cip103party"],
        synchronizerId: "global-domain::1220sync",
      },
      {
        requestLabel: "Enable USDCx Pre-approval",
        message: "Approve receiving USDCx directly from Edel Swaps",
      },
    );

    expect(submitRes).toEqual({ updateId: "upd_cip103_preapproval_1" });
    expect(rpcCalls.map((c) => c.method)).toEqual(["connect", "status", "prepareExecute"]);
    expect(rpcCalls[2].params).toEqual({
      commands: [{ CreateCommand: { templateId: "Splice:TransferPreapproval" } }],
      disclosedContracts: [],
      actAs: ["supa::1220cip103party"],
      synchronizerId: "global-domain::1220sync",
      requestLabel: "Enable USDCx Pre-approval",
      message: "Approve receiving USDCx directly from Edel Swaps",
    });
  });

  test("createSupaSdkWalletAdapter supports embedded host bridge submitTransaction", async () => {
    let submittedByBridge = false;
    const adapter = createSupaSdkWalletAdapter({
      auth: { ready: true, authenticated: true, login() {} },
      canton: { cantonUser: { partyId: "supa::1220bridgeparty" } },
      async submitTransaction(payload) {
        submittedByBridge = payload.commands.length === 1;
        return { updateId: "upd_bridge_1" };
      },
    });

    const account = await adapter.connect();
    expect(account.partyId).toBe("supa::1220bridgeparty");
    const res = await adapter.submitTransaction?.({
      commands: [{ CreateCommand: { templateId: "Splice:TransferPreapproval" } }],
      disclosedContracts: [],
    });
    expect(submittedByBridge).toBe(true);
    expect(res).toEqual({ updateId: "upd_bridge_1" });
  });

  test("createSupaSdkWalletAdapter connects and executes prepareExecute via window.canton CIP-103", async () => {
    const prevWindow = (globalThis as { window?: unknown }).window;
    const calls: string[] = [];
    (globalThis as { window?: unknown }).window = {
      canton: {
        async request(args: { method: string; params?: unknown }) {
          calls.push(args.method);
          if (args.method === "connect") return { isConnected: true };
          if (args.method === "status") return {};
          if (args.method === "listAccounts") {
            return [{ partyId: "supa::1220windowcanton", primary: true }];
          }
          if (args.method === "prepareExecute") {
            return { commandId: "cmd_canton_exec_1" };
          }
          return {};
        },
      },
    };

    try {
      const adapter = createSupaSdkWalletAdapter();
      const account = await adapter.connect();
      expect(account.partyId).toBe("supa::1220windowcanton");
      const res = await adapter.submitTransaction?.({
        commands: [{ CreateCommand: { templateId: "Splice:TransferPreapproval" } }],
        disclosedContracts: [],
      });
      expect(res).toEqual({ commandId: "cmd_canton_exec_1" });
      expect(calls).toEqual(["connect", "status", "listAccounts", "prepareExecute"]);
    } finally {
      (globalThis as { window?: unknown }).window = prevWindow;
    }
  });

  test("createLoopSdkWalletAdapter native transfer prefers settlementPartyId over receiverPartyId alias", async () => {
    let capturedInit: LoopSdkInitOptions | null = null;
    const transferRecipients: string[] = [];

    const mockProvider: LoopSdkProviderLike = {
      party_id: "canton::loop-settlement-1",
      async getHolding() {
        return [];
      },
      async transfer(recipient) {
        transferRecipients.push(recipient);
        return { update_id: "upd_loop_settle_1" };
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
      appName: "Edel Swap",
      network: "mainnet",
      loopClient: mockLoopClient,
    });
    await adapter.connect();

    await adapter.signAllocation?.({
      ...SAMPLE_INSTRUCTIONS,
      settlementPartyId: "edel-rfq::1220loop-primary",
      expiresAtEpochMs: Date.now() + 10 * 60_000,
    });
    await adapter.signAllocation?.({
      ...SAMPLE_INSTRUCTIONS,
      settlementPartyId: "edel-rfq::1220loop-preferred",
      receiverPartyId: "edel-rfq::1220loop-legacy",
      expiresAtEpochMs: Date.now() + 10 * 60_000,
    });

    expect(transferRecipients).toEqual([
      "edel-rfq::1220loop-primary",
      "edel-rfq::1220loop-preferred",
    ]);

    await expect(
      adapter.signAllocation?.({
        ...SAMPLE_INSTRUCTIONS,
        settlementPartyId: undefined,
        receiverPartyId: undefined,
      }),
    ).rejects.toThrow("settlementPartyId");
  });
});
