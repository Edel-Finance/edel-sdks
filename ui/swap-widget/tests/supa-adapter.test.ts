import { describe, expect, test } from "bun:test";
import type { CreateSupaWalletOptions, SupaWallet } from "@edel-finance/supanova-connect";
import {
  createSupaSdkWalletAdapter,
  normalizeSupaBalances,
  type SupaSdkSendCoinOptions,
} from "../src/adapters/supa.js";
import {
  createSupaWalletAdapter,
  DEFAULT_SUPANOVA_PROJECT_ID,
  type InjectedCantonProvider,
  normalizeSupanovaHoldings,
  resolveSupaTransferInstrument,
  resolveSupaWalletOptions,
  type SwapWidgetAllocationInstructions,
  type SwapWidgetTransactionPayload,
  signCip103Allocation,
} from "../src/wallet.js";

const SAMPLE_CC_INSTRUCTIONS: SwapWidgetAllocationInstructions = {
  swapId: "swap_cc_1",
  quoteId: "quote_cc_1",
  fromAsset: "CC",
  fromAmount: "25",
  amountDecimal: "25.000000",
  toAsset: "USDCx",
  minReceived: "10.50",
  receiverPartyId: "edel-escrow::1220abcdef",
  expiresAtEpochMs: 1_900_000_000_000,
};

const SAMPLE_USDCX_INSTRUCTIONS: SwapWidgetAllocationInstructions = {
  swapId: "swap_usdcx_1",
  quoteId: "quote_usdcx_1",
  fromAsset: "USDCx",
  fromAmount: "100",
  amountDecimal: "100.5",
  toAsset: "CC",
  minReceived: "230.0",
  receiverPartyId: "edel-escrow::1220abcdef",
  memo: "custom-swap-memo:usdcx",
  instrumentId: {
    id: "USDCx",
    admin: "usdcx-issuer::1220deadbeef",
  },
  expiresAtEpochMs: 1_900_000_100_000,
};

const SAMPLE_PREAPPROVAL_PAYLOAD: SwapWidgetTransactionPayload = {
  commands: [
    {
      CreateCommand: {
        templateId: "Splice.AmuletRules:TransferPreapprovalProposal",
        createArguments: {
          receiver: "canton::alice-123",
          provider: "canton::provider-456",
        },
      },
    },
  ],
  disclosedContracts: [
    { contractId: "00disclosed1", templateId: "Splice.AmuletRules:AmuletRules" },
  ],
  commandId: "cmd_preapproval_1",
};

describe("createSupaSdkWalletAdapter native useCanton() methods", () => {
  test("signAllocation calls canton.sendCantonCoin for CC with instrumentId Amulet and extracts TransferInstruction contract ID", async () => {
    const calls: Array<{
      receiverPartyId: string;
      amount: string;
      memo?: string;
      options?: SupaSdkSendCoinOptions;
    }> = [];

    const adapter = createSupaSdkWalletAdapter({
      canton: {
        cantonUser: { partyId: "canton::alice-123" },
        async sendCantonCoin(receiverPartyId, amount, memo, options) {
          calls.push({ receiverPartyId, amount, memo, options });
          return {
            update_id: "upd_fallback_1",
            update_data: {
              events: [
                {
                  created: {
                    template_id: "Splice.Api.Token.TransferInstructionV1:TransferInstruction",
                    contract_id: "00transfer_instr_cc_1",
                  },
                },
              ],
            },
          };
        },
      },
    });

    const signed = await adapter.signAllocation?.(SAMPLE_CC_INSTRUCTIONS);

    expect(calls).toEqual([
      {
        receiverPartyId: "edel-escrow::1220abcdef",
        amount: "25.000000",
        memo: "edel-swap:swap_cc_1",
        options: { instrumentId: "Amulet" },
      },
    ]);
    expect(signed).toEqual({
      contractIds: ["00transfer_instr_cc_1"],
      expiresAtEpochMs: 1_900_000_000_000,
    });
  });

  test("signAllocation calls canton.sendCantonCoin for USDCx with instrumentId and instrumentAdmin", async () => {
    const calls: Array<{
      receiverPartyId: string;
      amount: string;
      memo?: string;
      options?: SupaSdkSendCoinOptions;
    }> = [];

    const adapter = createSupaSdkWalletAdapter({
      canton: () => ({
        cantonUser: { partyId: "canton::alice-123" },
        async sendCantonCoin(receiverPartyId, amount, memo, options) {
          calls.push({ receiverPartyId, amount, memo, options });
          return {
            transactionId: "tx_usdcx_42",
          };
        },
      }),
    });

    const signed = await adapter.signAllocation?.(SAMPLE_USDCX_INSTRUCTIONS);

    expect(calls).toEqual([
      {
        receiverPartyId: "edel-escrow::1220abcdef",
        amount: "100.5",
        memo: "custom-swap-memo:usdcx",
        options: {
          instrumentId: "USDCx",
          instrumentAdmin: "usdcx-issuer::1220deadbeef",
        },
      },
    ]);
    expect(signed).toEqual({
      contractIds: ["tx_usdcx_42"],
      expiresAtEpochMs: 1_900_000_100_000,
    });
  });

  test("signAllocation extracts contractId, updateId, completionId, commandId, and nested result IDs from sendCantonCoin", async () => {
    const responses: Array<{ raw: unknown; expectedId: string }> = [
      { raw: { contractId: "00cid_direct" }, expectedId: "00cid_direct" },
      { raw: { update_id: "upd_snake_1" }, expectedId: "upd_snake_1" },
      { raw: { updateId: "upd_camel_2" }, expectedId: "upd_camel_2" },
      { raw: { completionId: "comp_3" }, expectedId: "comp_3" },
      { raw: { commandId: "cmd_4" }, expectedId: "cmd_4" },
      {
        raw: { result: { transaction: { update_id: "upd_nested_5" } } },
        expectedId: "upd_nested_5",
      },
      { raw: "00raw_string_id", expectedId: "00raw_string_id" },
    ];

    for (const { raw, expectedId } of responses) {
      const adapter = createSupaSdkWalletAdapter({
        canton: {
          cantonUser: { partyId: "canton::alice-123" },
          async sendCantonCoin() {
            return raw;
          },
        },
      });
      const signed = await adapter.signAllocation?.(SAMPLE_CC_INSTRUCTIONS);
      expect(signed?.contractIds).toEqual([expectedId]);
      expect(signed?.expiresAtEpochMs).toBe(1_900_000_000_000);
    }
  });

  test("submitTransaction calls canton.sendTransaction for 1-click TransferPreapproval commands", async () => {
    const submitted: Array<{
      commands: unknown;
      disclosedContracts: unknown;
      options?: Record<string, unknown>;
    }> = [];

    const adapter = createSupaSdkWalletAdapter({
      canton: () => ({
        cantonUser: { partyId: "canton::alice-123" },
        async sendTransaction(commands, disclosedContracts, options) {
          submitted.push({ commands, disclosedContracts, options });
          return { updateId: "upd_preapproval_1", status: "committed" };
        },
      }),
    });

    const result = await adapter.submitTransaction?.(SAMPLE_PREAPPROVAL_PAYLOAD, {
      requestLabel: "Enable 1-click receives",
      message: "Approve TransferPreapproval",
    });

    expect(submitted).toEqual([
      {
        commands: SAMPLE_PREAPPROVAL_PAYLOAD.commands,
        disclosedContracts: SAMPLE_PREAPPROVAL_PAYLOAD.disclosedContracts,
        options: {
          requestLabel: "Enable 1-click receives",
          message: "Approve TransferPreapproval",
        },
      },
    ]);
    expect(result).toEqual({ updateId: "upd_preapproval_1", status: "committed" });
  });

  test("getBalances normalizes array, wrapped object, and record shapes from canton.getBalances()", async () => {
    const arrayAdapter = createSupaSdkWalletAdapter({
      canton: {
        cantonUser: { partyId: "canton::alice-123" },
        async getBalances() {
          return [
            { instrumentId: "Amulet", unlocked: "12.50" },
            { symbol: "Amulet", available: "7.25" },
            { instrumentId: { id: "USDCx", admin: "usdcx-admin" }, total_unlocked_coin: "100.125" },
            { symbol: "EDELx", amount: "50" },
            { symbol: "NVDAe", balance: 3.5 },
          ];
        },
      },
    });

    expect(await arrayAdapter.getBalances?.()).toEqual({
      CC: "19.75",
      USDCx: "100.125",
      EDELx: "50",
      NVDAe: "3.5",
    });

    const wrappedAdapter = createSupaSdkWalletAdapter({
      canton: () => ({
        cantonUser: { partyId: "canton::alice-123" },
        async getBalances() {
          return {
            balances: [
              { symbol: "Amulet", unlocked: "42.0000" },
              { symbol: "usdcx", available: "250.50" },
            ],
          };
        },
      }),
    });

    expect(await wrappedAdapter.getBalances?.()).toEqual({
      CC: "42",
      USDCx: "250.5",
    });

    expect(
      normalizeSupaBalances({
        Amulet: "10.5",
        USDCx: "99.99",
        invalid: "not-a-number",
      }),
    ).toEqual({
      CC: "10.5",
      USDCx: "99.99",
    });

    expect(
      normalizeSupaBalances({
        balances: {
          amulet: { unlocked: "5.25" },
          USDCx: { balance: "12.00" },
        },
      }),
    ).toEqual({
      CC: "5.25",
      USDCx: "12",
    });

    expect(
      normalizeSupaBalances({
        partyId: "supa1::12205eb00f9",
        tokens: [
          {
            instrumentId: { admin: "DSO::1220...", id: "Amulet" },
            totalUnlockedBalance: "499.82",
            totalLockedBalance: "0",
            totalBalance: "499.82",
            unlockedUtxoCount: 2,
            lockedUtxoCount: 0,
            unlockedUtxos: [],
            lockedUtxos: [],
          },
          {
            instrumentId: { admin: "decentralized-usdcx::1220...", id: "USDCx" },
            totalUnlockedBalance: "25.50",
            totalLockedBalance: "10.00",
            totalBalance: "35.50",
            unlockedUtxoCount: 1,
            lockedUtxoCount: 1,
            unlockedUtxos: [],
            lockedUtxos: [],
          },
        ],
        fetchedAt: "2026-12-08T01:35:00.000Z",
      }),
    ).toEqual({
      CC: "499.82",
      USDCx: "25.5",
    });

    expect(normalizeSupaBalances(null)).toEqual({});
    expect(normalizeSupaBalances([])).toEqual({});
  });

  test("preserves host-bridge precedence over native canton methods and CIP-103 fallback", async () => {
    const called: string[] = [];

    const cip103Provider: InjectedCantonProvider = {
      async request(args) {
        called.push(`cip103:${args.method}`);
        return { contractId: "00cip103_cid" };
      },
    };

    // 1. Host bridge callbacks take highest priority over canton.* and CIP-103
    const bridgePriorityAdapter = createSupaSdkWalletAdapter({
      provider: cip103Provider,
      canton: {
        cantonUser: { partyId: "canton::alice-123" },
        async getBalances() {
          called.push("canton:getBalances");
          return { Amulet: "1" };
        },
        async sendCantonCoin() {
          called.push("canton:sendCantonCoin");
          return { contractId: "00canton_cid" };
        },
        async sendTransaction() {
          called.push("canton:sendTransaction");
          return { updateId: "upd_canton" };
        },
      },
      async getBalances() {
        called.push("bridge:getBalances");
        return { CC: "999" };
      },
      async signAllocation() {
        called.push("bridge:signAllocation");
        return { contractIds: ["00bridge_cid"], expiresAtEpochMs: 1_900_000_000_000 };
      },
      async submitTransaction() {
        called.push("bridge:submitTransaction");
        return { updateId: "upd_bridge" };
      },
    });

    expect(await bridgePriorityAdapter.getBalances?.()).toEqual({ CC: "999" });
    expect(await bridgePriorityAdapter.signAllocation?.(SAMPLE_CC_INSTRUCTIONS)).toEqual({
      contractIds: ["00bridge_cid"],
      expiresAtEpochMs: 1_900_000_000_000,
    });
    expect(await bridgePriorityAdapter.submitTransaction?.(SAMPLE_PREAPPROVAL_PAYLOAD)).toEqual({
      updateId: "upd_bridge",
    });
    expect(called).toEqual([
      "bridge:getBalances",
      "bridge:signAllocation",
      "bridge:submitTransaction",
    ]);

    // 2. signRawHash takes priority over canton.sendCantonCoin
    called.length = 0;
    const rawHashAdapter = createSupaSdkWalletAdapter({
      provider: cip103Provider,
      canton: {
        cantonUser: { partyId: "canton::alice-123" },
        async sendCantonCoin() {
          called.push("canton:sendCantonCoin");
          return { contractId: "00canton_cid" };
        },
      },
      async signRawHash() {
        called.push("bridge:signRawHash");
        return "sig_raw_hash_1";
      },
    });

    const rawHashSigned = await rawHashAdapter.signAllocation?.(SAMPLE_CC_INSTRUCTIONS);
    expect(rawHashSigned?.contractIds).toEqual(["sig_raw_hash_1"]);
    expect(called).toEqual(["bridge:signRawHash"]);

    // 3. CIP-103 provider is used when neither bridge overrides nor canton native methods are present
    called.length = 0;
    const cip103FallbackAdapter = createSupaSdkWalletAdapter({
      provider: cip103Provider,
      canton: {
        cantonUser: { partyId: "canton::alice-123" },
      },
    });

    expect(cip103FallbackAdapter.getBalances).toBeUndefined();
    const cip103Signed = await cip103FallbackAdapter.signAllocation?.(SAMPLE_CC_INSTRUCTIONS);
    expect(cip103Signed?.contractIds).toEqual(["00cip103_cid"]);
    await cip103FallbackAdapter.submitTransaction?.(SAMPLE_PREAPPROVAL_PAYLOAD);
    expect(called).toEqual(["cip103:canton_signAllocation", "cip103:prepareExecute"]);
  });
});

describe("createSupaWalletAdapter (@edel-finance/supanova-connect)", () => {
  test("defaults projectId to prj_5f2e83c0254e60d89a3456f4b342b005, maps mainnet to canton:mainnet, and disables discovery", () => {
    expect(DEFAULT_SUPANOVA_PROJECT_ID).toBe("prj_5f2e83c0254e60d89a3456f4b342b005");

    const adapter = createSupaWalletAdapter();
    expect(adapter.name).toBe("Supanova");
    expect(adapter.subtitle).toBe("Canton Wallet");
    expect(adapter.supanovaOptions).toEqual({
      network: "canton:mainnet",
      projectId: "prj_5f2e83c0254e60d89a3456f4b342b005",
      discovery: false,
    });
    expect(adapter.wallet.network).toBe("canton:mainnet");
    expect(adapter.wallet.rpcUrl).toContain("prj_5f2e83c0254e60d89a3456f4b342b005");
  });

  test("overrides projectId when supanovaProjectId / projectId is provided and trims whitespace", () => {
    const captured: CreateSupaWalletOptions[] = [];
    const customAdapter = createSupaWalletAdapter({
      projectId: "  custom_proj  ",
      gatewayUrl: "https://gateway.custom.test",
      createWallet(opts) {
        captured.push(opts);
        return {
          network: opts.network ?? "canton:mainnet",
          rpcUrl: `${opts.gatewayUrl}/rpc?projectId=${opts.projectId}`,
        } as unknown as SupaWallet;
      },
    });

    expect(captured).toEqual([
      {
        network: "canton:mainnet",
        projectId: "custom_proj",
        gatewayUrl: "https://gateway.custom.test",
        discovery: false,
      },
    ]);
    expect(customAdapter.supanovaOptions.projectId).toBe("custom_proj");
    expect(customAdapter.supanovaOptions.gatewayUrl).toBe("https://gateway.custom.test");

    // Blank projectId falls back to DEFAULT_SUPANOVA_PROJECT_ID
    const fallbackOpts = resolveSupaWalletOptions({ projectId: "   " });
    expect(fallbackOpts.projectId).toBe("prj_5f2e83c0254e60d89a3456f4b342b005");
  });

  test("maps mainnet to canton:mainnet and testnet to canton:devnet", () => {
    const mainnetAdapter = createSupaWalletAdapter({ network: "mainnet" });
    expect(mainnetAdapter.supanovaOptions.network).toBe("canton:mainnet");
    expect(mainnetAdapter.wallet.network).toBe("canton:mainnet");

    const testnetAdapter = createSupaWalletAdapter({
      network: "testnet",
      projectId: "custom_proj",
    });
    expect(testnetAdapter.supanovaOptions).toEqual({
      network: "canton:devnet",
      projectId: "custom_proj",
      discovery: false,
    });
    expect(testnetAdapter.wallet.network).toBe("canton:devnet");
    expect(testnetAdapter.wallet.rpcUrl).toContain("custom_proj");
  });

  test("delegates connect, disconnect, getBalances, signAllocation, submitTransaction, and signMessage to SupaWallet", async () => {
    const transferCalls: unknown[] = [];
    const prepareCalls: unknown[] = [];
    let disconnected = false;

    const fakeWallet = {
      network: "canton:mainnet",
      rpcUrl: "https://gateway.supanova.app/rpc?projectId=prj_5f2e83c0254e60d89a3456f4b342b005",
      async connect() {
        return { isConnected: true };
      },
      async getPrimaryAccount() {
        return {
          partyId: "supa::1220primaryparty",
          publicKey: "pub_ed25519_abc",
        };
      },
      async disconnect() {
        disconnected = true;
        return null;
      },
      async getHoldings() {
        return {
          holdings: [
            {
              instrument: {
                symbol: "Amulet",
                name: "Canton Coin",
                decimals: 10,
                instrumentId: { admin: "DSO::1220abc", id: "Amulet" },
              },
              unlocked: "42.500000",
              locked: "0",
            },
            {
              instrument: {
                symbol: "USDCx",
                name: "USDCx",
                decimals: 6,
                instrumentId: { admin: "usdcx::1220def", id: "USDCx" },
              },
              unlocked: "150.00",
              locked: "10",
            },
          ],
        };
      },
      async transfer(params: unknown) {
        transferCalls.push(params);
        return {
          commandId: "cmd_fallback_1",
          tx: { payload: { updateId: "upd_transfer_99" } },
        };
      },
      async prepareExecuteAndWait(params: unknown) {
        prepareCalls.push(params);
        return {
          tx: { payload: { updateId: "upd_preapproval_77", status: "committed" } },
        };
      },
      async signMessage(message: string) {
        return { signature: `sig:${message}` };
      },
      async getIncomingTransfers() {
        return [];
      },
      async respondToTransfer() {
        return { commandId: "cmd_resp_1", tx: { payload: { updateId: "upd_resp_1" } } };
      },
      async getPreapprovals() {
        return [];
      },
      async setupPreapproval() {
        return { preapproval: { provider: "prov::1220", expiresAt: null } };
      },
    } as unknown as SupaWallet;

    const adapter = createSupaWalletAdapter({ wallet: fakeWallet });

    const account = await adapter.connect();
    expect(account).toEqual({
      partyId: "supa::1220primaryparty",
      address: "pub_ed25519_abc",
    });

    const balances = await adapter.getBalances?.();
    expect(balances).toEqual({
      CC: "42.5",
      USDCx: "150",
    });

    const signed = await adapter.signAllocation?.(SAMPLE_USDCX_INSTRUCTIONS);
    expect(transferCalls).toEqual([
      {
        to: "edel-escrow::1220abcdef",
        amount: "100.5",
        instrument: { admin: "usdcx-issuer::1220deadbeef", id: "USDCx" },
        memo: "custom-swap-memo:usdcx",
      },
    ]);
    expect(signed).toEqual({
      contractIds: ["upd_transfer_99"],
      expiresAtEpochMs: 1_900_000_100_000,
    });

    const txResult = await adapter.submitTransaction?.(SAMPLE_PREAPPROVAL_PAYLOAD);
    expect(prepareCalls).toHaveLength(1);
    expect(txResult).toEqual({ updateId: "upd_preapproval_77", status: "committed" });

    const proof = await adapter.signMessage("hello-edel");
    expect(proof).toEqual({
      signature: "sig:hello-edel",
      publicKey: "pub_ed25519_abc",
    });

    await adapter.disconnect?.();
    expect(disconnected).toBe(true);
  });

  test("resolveSupaTransferInstrument and normalizeSupanovaHoldings handle edge cases", () => {
    expect(resolveSupaTransferInstrument(SAMPLE_CC_INSTRUCTIONS)).toBe("CC");
    expect(
      resolveSupaTransferInstrument({
        ...SAMPLE_CC_INSTRUCTIONS,
        fromAsset: "USDCx",
      }),
    ).toBe("USDCx");
    expect(() =>
      resolveSupaTransferInstrument({
        ...SAMPLE_CC_INSTRUCTIONS,
        fromAsset: "NVDAe",
      }),
    ).toThrow(/explicit instrumentId/);

    expect(
      normalizeSupanovaHoldings({
        holdings: [],
      } as unknown as Parameters<typeof normalizeSupanovaHoldings>[0]),
    ).toEqual({});
  });

  test("adapters and signCip103Allocation prefer settlementPartyId over receiverPartyId alias", async () => {
    const supaTransferTargets: string[] = [];
    const fakeWallet = {
      network: "canton:mainnet",
      rpcUrl: "https://gateway.supanova.app/rpc?projectId=prj_5f2e83c0254e60d89a3456f4b342b005",
      async transfer(params: { to: string }) {
        supaTransferTargets.push(params.to);
        return {
          commandId: "cmd_settle_1",
          tx: { payload: { updateId: "upd_settle_1" } },
        };
      },
    } as unknown as SupaWallet;

    const supaWalletAdapter = createSupaWalletAdapter({ wallet: fakeWallet });

    // settlementPartyId alone works without receiverPartyId
    await supaWalletAdapter.signAllocation?.({
      ...SAMPLE_CC_INSTRUCTIONS,
      settlementPartyId: "edel-rfq::1220primary",
      receiverPartyId: undefined,
    });
    // settlementPartyId takes precedence over legacy receiverPartyId
    await supaWalletAdapter.signAllocation?.({
      ...SAMPLE_CC_INSTRUCTIONS,
      settlementPartyId: "edel-rfq::1220preferred",
      receiverPartyId: "edel-rfq::1220legacy",
    });
    expect(supaTransferTargets).toEqual(["edel-rfq::1220primary", "edel-rfq::1220preferred"]);

    await expect(
      supaWalletAdapter.signAllocation?.({
        ...SAMPLE_CC_INSTRUCTIONS,
        settlementPartyId: undefined,
        receiverPartyId: undefined,
      }),
    ).rejects.toThrow("Missing settlement party ID for swap transfer.");

    // createSupaSdkWalletAdapter (canton.sendCantonCoin) also prefers settlementPartyId
    const sdkTargets: string[] = [];
    const supaSdkAdapter = createSupaSdkWalletAdapter({
      canton: {
        cantonUser: { partyId: "canton::alice-123" },
        async sendCantonCoin(receiverPartyId) {
          sdkTargets.push(receiverPartyId);
          return { contractId: "00sdk_settle_cid" };
        },
      },
    });
    await supaSdkAdapter.signAllocation?.({
      ...SAMPLE_CC_INSTRUCTIONS,
      settlementPartyId: "edel-rfq::1220sdk-primary",
      receiverPartyId: "edel-rfq::1220sdk-legacy",
    });
    expect(sdkTargets).toEqual(["edel-rfq::1220sdk-primary"]);

    // signCip103Allocation normalizes both settlementPartyId and receiverPartyId
    const seenCip103: SwapWidgetAllocationInstructions[] = [];
    const cip103Provider: InjectedCantonProvider = {
      async request(args) {
        const firstParam = Array.isArray(args.params)
          ? (args.params[0] as SwapWidgetAllocationInstructions)
          : undefined;
        if (firstParam) seenCip103.push(firstParam);
        return { contractId: "00cip103_settle_cid" };
      },
    };
    await signCip103Allocation(cip103Provider, {
      ...SAMPLE_CC_INSTRUCTIONS,
      settlementPartyId: "  edel-rfq::1220cip103  ",
      receiverPartyId: undefined,
    });
    expect(seenCip103[0]?.settlementPartyId).toBe("edel-rfq::1220cip103");
    expect(seenCip103[0]?.receiverPartyId).toBe("edel-rfq::1220cip103");
  });
});
