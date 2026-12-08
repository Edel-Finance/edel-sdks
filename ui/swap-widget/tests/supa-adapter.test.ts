import { describe, expect, test } from "bun:test";
import {
  createSupaSdkWalletAdapter,
  normalizeSupaBalances,
  type SupaSdkSendCoinOptions,
} from "../src/adapters/supa.js";
import type {
  InjectedCantonProvider,
  SwapWidgetAllocationInstructions,
  SwapWidgetTransactionPayload,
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
