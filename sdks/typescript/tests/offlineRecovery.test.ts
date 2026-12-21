import { describe, expect, test } from "bun:test";
import { createPrivateKey, createPublicKey, verify } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  buildAllocationV2WithdrawCommand,
  CANTON_HASHING_SCHEME_VERSION_V3,
  CANTON_SIGNATURE_FORMAT_CONCAT,
  CANTON_SIGNING_ALGORITHM_SPEC_ED25519,
  CIP0112_ALLOCATION_V2_INTERFACE_ID,
  CIP0112_ALLOCATION_V2_WITHDRAW_CHOICE,
  createOfflineAllocationRecoveryClient,
  type DiscoveredOfflineAllocation,
  extractReleasedHoldingCids,
  OfflineRecoveryError,
  withdrawExpiredAllocationOffline,
} from "../src/offlineRecovery.js";

const ED25519_PKCS8_PREFIX = Buffer.from("302e020100300506032b657004220420", "hex");
const ED25519_SPKI_PREFIX = Buffer.from("302a300506032b6570032100", "hex");
const TEST_SEED_HEX = "22".repeat(32);
const TEST_SEED_BYTES = new Uint8Array(32).fill(0x22);
const TEST_PKCS8_DER = Buffer.concat([ED25519_PKCS8_PREFIX, Buffer.from(TEST_SEED_HEX, "hex")]);
const TEST_PKCS8_BASE64 = TEST_PKCS8_DER.toString("base64");
const TEST_KEY_OBJECT = createPrivateKey({ key: TEST_PKCS8_DER, format: "der", type: "pkcs8" });
const TEST_PKCS8_PEM = TEST_KEY_OBJECT.export({ format: "pem", type: "pkcs8" }).toString();
const TEST_PUBKEY_HEX = createPublicKey(TEST_KEY_OBJECT)
  .export({ format: "der", type: "spki" })
  .subarray(-32)
  .toString("hex");
const TEST_KEY_64_HEX = `${TEST_SEED_HEX}${TEST_PUBKEY_HEX}`;

const OWNER_PARTY = `Alice::1220${"ab".repeat(32)}`;
const ADMIN_PARTY = `RegistrarAdmin::1220${"cd".repeat(32)}`;
const OTHER_PARTY = `Bob::1220${"ef".repeat(32)}`;
const PARTICIPANT_URL = "https://participant.independent.example";
const REGISTRAR_URL = "https://registrar.independent.example";
const DEADLINE_ISO = "2026-12-20T12:00:00.000Z";
const DEADLINE_MS = Date.parse(DEADLINE_ISO);
const PREPARED_HASH_BYTES = new Uint8Array(32).fill(0x44);
const PREPARED_HASH_B64 = Buffer.from(PREPARED_HASH_BYTES).toString("base64");

function jsonRes(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("Standalone offline AllocationV2 recovery (zero Edel API dependency)", () => {
  test("has zero imports from Edel API SDK modules", () => {
    const source = readFileSync(resolve(import.meta.dir, "../src/offlineRecovery.ts"), "utf8");
    expect(source).not.toMatch(/^\s*import\s+/mu);
    expect(source).not.toContain("edel-api.xyz");
    expect(source).not.toContain("EdelClient");
  });

  test("refuses early and exact-boundary withdrawal (nowMs <= settlementDeadlineMs) before any network call", async () => {
    let networkCalls = 0;
    const allocation: DiscoveredOfflineAllocation = {
      allocationCid: "alloc_early_1",
      templateId: CIP0112_ALLOCATION_V2_INTERFACE_ID,
      synchronizerId: "sync::main",
      authorizer: OWNER_PARTY,
      instrumentId: { admin: ADMIN_PARTY, id: "USDCx" },
      amount: "100.0",
      settlementDeadline: DEADLINE_ISO,
      committed: true,
      withdrawable: false,
      remainingMs: 1000,
    };

    // Pure command builder rejects early and exact boundary.
    for (const badNowMs of [DEADLINE_MS - 1, DEADLINE_MS]) {
      expect(() =>
        buildAllocationV2WithdrawCommand({
          allocationCid: "alloc_early_1",
          ownerPartyId: OWNER_PARTY,
          settlementDeadline: DEADLINE_ISO,
          nowMs: badNowMs,
          choiceContext: { choiceContextData: {}, disclosedContracts: [] },
        }),
      ).toThrow(OfflineRecoveryError);
    }

    // Client refuses both early and exact-boundary with zero network requests.
    for (const nowMs of [DEADLINE_MS - 5000, DEADLINE_MS]) {
      const client = createOfflineAllocationRecoveryClient({
        exportedPrivateKey: TEST_SEED_HEX,
        ownerPartyId: OWNER_PARTY,
        cantonLedgerApiUrl: PARTICIPANT_URL,
        registrarBaseUrl: REGISTRAR_URL,
        now: () => nowMs,
        fetchImpl: (async () => {
          networkCalls += 1;
          return jsonRes({});
        }) as typeof fetch,
      });
      await expect(
        client.withdrawAllocation("alloc_early_1", { allocation }),
      ).rejects.toMatchObject({ code: "offline_recovery_deadline_not_elapsed" });
    }
    expect(networkCalls).toBe(0);
  });

  test("discovers expired allocations, fetches registrar choice context, signs solely with user key, and returns released holdings", async () => {
    const requests: Array<{
      url: string;
      method: string;
      headers: Record<string, string>;
      body?: unknown;
    }> = [];

    const fakeFetch = (async (input: string | URL | Request, init?: RequestInit) => {
      const url = String(input);
      const method = init?.method ?? "GET";
      const headers = (init?.headers ?? {}) as Record<string, string>;
      const body = init?.body ? JSON.parse(String(init.body)) : undefined;
      requests.push({ url, method, headers, body });

      if (url === `${PARTICIPANT_URL}/v2/state/ledger-end`) {
        return jsonRes({ offset: "420" });
      }
      if (url === `${PARTICIPANT_URL}/v2/state/connected-synchronizers`) {
        return jsonRes({ connectedSynchronizers: [{ synchronizerId: "sync::canton-1" }] });
      }
      if (url === `${PARTICIPANT_URL}/v2/state/active-contracts`) {
        return jsonRes({
          activeContracts: [
            // Valid expired allocation via interfaceViews
            {
              contractEntry: {
                JsActiveContract: {
                  synchronizerId: "sync::canton-1",
                  createdEvent: {
                    contractId: "alloc_expired_1",
                    templateId: "pkg:Allocation",
                    interfaceViews: [
                      {
                        interfaceId: CIP0112_ALLOCATION_V2_INTERFACE_ID,
                        viewValue: {
                          amount: "250.5",
                          allocationSpecification: {
                            authorizer: OWNER_PARTY,
                            settlementDeadline: DEADLINE_ISO,
                            instrumentId: { admin: ADMIN_PARTY, id: "USDCx" },
                            committed: true,
                          },
                        },
                      },
                    ],
                  },
                },
              },
            },
            // Valid unexpired allocation via createArgument + nextIterationFunding fallback
            {
              JsActiveContract: {
                createdEvent: {
                  contractId: "alloc_future_1",
                  createArgument: {
                    account: { owner: OWNER_PARTY },
                    settlementDeadline: "2026-12-21T12:00:00.000Z",
                    nextIterationFunding: {
                      instrumentId: { admin: ADMIN_PARTY, id: "CC" },
                      amountAtoms: "50000000000",
                    },
                  },
                },
              },
            },
            // Another owner's allocation (must be ignored)
            {
              createdEvent: {
                contractId: "alloc_other_party",
                createArgument: {
                  authorizer: OTHER_PARTY,
                  settlementDeadline: DEADLINE_ISO,
                  instrumentId: { admin: ADMIN_PARTY, id: "USDCx" },
                },
              },
            },
            // Missing fields entries (must be ignored)
            {},
            { contractId: "alloc_no_view" },
            { contractId: "alloc_no_owner", createArgument: { settlementDeadline: DEADLINE_ISO } },
            { contractId: "alloc_missing_deadline", createArgument: { authorizer: OWNER_PARTY } },
            {
              contractId: "alloc_bad_deadline",
              createArgument: { authorizer: OWNER_PARTY, settlementDeadline: "not-a-date" },
            },
            {
              contractId: "alloc_bad_inst",
              createArgument: { authorizer: OWNER_PARTY, settlementDeadline: DEADLINE_ISO },
            },
          ],
        });
      }
      if (
        url === `${REGISTRAR_URL}/registry/allocations/v2/alloc_expired_1/choice-contexts/withdraw`
      ) {
        return jsonRes({
          choiceContextData: { values: { registrarNonce: "r1" } },
          disclosedContracts: [
            {
              templateId: "pkg:Registry",
              contractId: "disc_1",
              createdEventBlob: "blob_1",
              synchronizerId: "sync::canton-1",
            },
            {
              templateId: "pkg:Registry",
              contractId: "disc_2",
              createdEventBlob: "blob_2",
            },
          ],
        });
      }
      if (url === `${PARTICIPANT_URL}/v2/interactive-submission/prepare`) {
        return jsonRes({
          preparedTransaction: "prepared-tx-blob",
          preparedTransactionHash: PREPARED_HASH_B64,
          hashingSchemeVersion: CANTON_HASHING_SCHEME_VERSION_V3,
        });
      }
      if (url === `${PARTICIPANT_URL}/v2/interactive-submission/executeAndWaitForTransaction`) {
        return jsonRes({
          transaction: {
            updateId: "upd_offline_1",
            offset: 421,
            events: [
              {
                ExercisedEvent: {
                  choice: CIP0112_ALLOCATION_V2_WITHDRAW_CHOICE,
                  exerciseResult: {
                    senderHoldingCids: ["holding_released_1", "holding_released_2"],
                  },
                },
              },
            ],
          },
        });
      }
      return jsonRes({}, 404);
    }) as typeof fetch;

    const client = createOfflineAllocationRecoveryClient({
      exportedPrivateKey: TEST_PKCS8_PEM,
      ownerPartyId: OWNER_PARTY,
      cantonLedgerApiUrl: `${PARTICIPANT_URL}/`,
      registrarBaseUrl: `${REGISTRAR_URL}/`,
      participantBearer: "participant-token-1",
      now: () => DEADLINE_MS + 1,
      fetchImpl: fakeFetch,
      commandIdFactory: () => "cmd-offline-1",
      submissionIdFactory: () => "sub-offline-1",
    });

    expect(client.ownerPartyId).toBe(OWNER_PARTY);
    expect(client.publicKeyFingerprint).toBe(`1220${"ab".repeat(32)}`);
    expect(await client.getPublicKeyHex()).toBe(TEST_PUBKEY_HEX);

    // Filter by instrumentId works cleanly.
    const filtered = await client.discoverAllocations({
      instrumentId: { admin: ADMIN_PARTY, id: "USDCx" },
    });
    expect(filtered).toHaveLength(1);
    expect(filtered[0].allocationCid).toBe("alloc_expired_1");

    const { recovered, skipped } = await client.recoverAllExpired({
      meta: { reason: "post_deadline_self_recovery" },
    });

    expect(skipped).toEqual([
      {
        allocationCid: "alloc_future_1",
        reason: "not_yet_withdrawable",
        settlementDeadline: "2026-12-21T12:00:00.000Z",
        remainingMs: 86_399_999,
      },
    ]);
    expect(recovered).toEqual([
      {
        allocationCid: "alloc_expired_1",
        updateId: "upd_offline_1",
        offset: "421",
        releasedHoldingCids: ["holding_released_1", "holding_released_2"],
        settlementDeadline: DEADLINE_ISO,
        withdrawnAt: new Date(DEADLINE_MS + 1).toISOString(),
      },
    ]);

    // Direct withdrawAllocation without pre-discovered allocation discovers and withdraws cleanly.
    const discoveredWithdraw = await client.withdrawAllocation("alloc_expired_1", {
      signal: new AbortController().signal,
    });
    expect(discoveredWithdraw.releasedHoldingCids).toEqual([
      "holding_released_1",
      "holding_released_2",
    ]);

    // Default globalThis.fetch and Date.now fallbacks work without explicit overrides.
    const prevGlobalFetch = globalThis.fetch;
    globalThis.fetch = fakeFetch;
    try {
      const defaultClient = createOfflineAllocationRecoveryClient({
        exportedPrivateKey: TEST_SEED_HEX,
        ownerPartyId: OWNER_PARTY,
        cantonLedgerApiUrl: PARTICIPANT_URL,
        registrarBaseUrl: REGISTRAR_URL,
      });
      const discoveredWithDefaults = await defaultClient.discoverAllocations();
      expect(discoveredWithDefaults.length).toBe(2);
    } finally {
      globalThis.fetch = prevGlobalFetch;
    }

    // Verify zero Edel API hosts were contacted.
    for (const req of requests) {
      expect(req.url).not.toContain("edel");
    }

    // Verify prepare command and Ed25519 signature sent to executeAndWaitForTransaction.
    const prepareReq = requests.find((r) => r.url.endsWith("/v2/interactive-submission/prepare"));
    expect(prepareReq?.headers.authorization).toBe("Bearer participant-token-1");
    expect(prepareReq?.body).toMatchObject({
      actAs: [OWNER_PARTY],
      commandId: "cmd-offline-1",
      hashingSchemeVersion: CANTON_HASHING_SCHEME_VERSION_V3,
    });

    const execReq = requests.find((r) =>
      r.url.endsWith("/v2/interactive-submission/executeAndWaitForTransaction"),
    );
    const execBody = execReq?.body as {
      partySignatures: {
        signatures: Array<{
          party: string;
          signatures: Array<{
            format: string;
            signature: string;
            signedBy: string;
            signingAlgorithmSpec: string;
          }>;
        }>;
      };
    };
    expect(execBody.partySignatures.signatures).toHaveLength(1);
    const partySig = execBody.partySignatures.signatures[0];
    expect(partySig.party).toBe(OWNER_PARTY);
    expect(partySig.signatures[0].format).toBe(CANTON_SIGNATURE_FORMAT_CONCAT);
    expect(partySig.signatures[0].signingAlgorithmSpec).toBe(CANTON_SIGNING_ALGORITHM_SPEC_ED25519);
    const spki = Buffer.concat([ED25519_SPKI_PREFIX, Buffer.from(TEST_PUBKEY_HEX, "hex")]);
    const pubKey = createPublicKey({ key: spki, format: "der", type: "spki" });
    expect(
      verify(
        null,
        Buffer.from(PREPARED_HASH_BYTES),
        pubKey,
        Buffer.from(partySig.signatures[0].signature, "base64"),
      ),
    ).toBe(true);
  });

  test("supports all private key formats, one-shot withdrawExpiredAllocationOffline, and holding extraction fallbacks", async () => {
    // Holding CID extraction variants
    expect(
      extractReleasedHoldingCids(
        {
          events: [
            {
              eventType: "exercised",
              choice: CIP0112_ALLOCATION_V2_WITHDRAW_CHOICE,
              result: { releasedHoldingCids: ["h_rel_1"] },
            },
          ],
        },
        OWNER_PARTY,
      ),
    ).toEqual(["h_rel_1"]);

    expect(
      extractReleasedHoldingCids(
        {
          events: [
            {
              ExercisedEvent: {
                choice: CIP0112_ALLOCATION_V2_WITHDRAW_CHOICE,
                exerciseResult: { holdingCids: ["h_cid_1"] },
              },
            },
          ],
        },
        OWNER_PARTY,
      ),
    ).toEqual(["h_cid_1"]);

    expect(
      extractReleasedHoldingCids(
        {
          events: [
            {
              ExercisedEvent: {
                choice: CIP0112_ALLOCATION_V2_WITHDRAW_CHOICE,
                exerciseResult: { senderHoldingCids: ["  "] },
              },
            },
            { CreatedEvent: { contractId: "" } },
            {
              CreatedEvent: {
                contractId: "h_created_acct",
                createArgument: { account: { owner: OWNER_PARTY } },
              },
            },
            {
              eventType: "created",
              contractId: "h_created_owner",
              payload: { owner: OWNER_PARTY },
            },
            {
              CreatedEvent: {
                contractId: "h_other",
                createArgument: { owner: OTHER_PARTY },
              },
            },
          ],
        },
        OWNER_PARTY,
      ),
    ).toEqual(["h_created_acct", "h_created_owner"]);

    expect(extractReleasedHoldingCids(null, OWNER_PARTY)).toEqual([]);

    // One-shot helper with loopback HTTP + all key formats
    const extractableKey = await crypto.subtle.importKey(
      "pkcs8",
      TEST_PKCS8_DER,
      { name: "Ed25519" },
      true,
      ["sign"],
    );
    const nonExtractableKey = await crypto.subtle.importKey(
      "pkcs8",
      TEST_PKCS8_DER,
      { name: "Ed25519" },
      false,
      ["sign"],
    );
    const key64Bytes = new Uint8Array(64);
    key64Bytes.set(TEST_SEED_BYTES, 0);
    key64Bytes.set(Buffer.from(TEST_PUBKEY_HEX, "hex"), 32);

    const allocation: DiscoveredOfflineAllocation = {
      allocationCid: "alloc_one_shot",
      templateId: CIP0112_ALLOCATION_V2_INTERFACE_ID,
      synchronizerId: "sync::local",
      authorizer: OWNER_PARTY,
      instrumentId: { admin: ADMIN_PARTY, id: "USDCx" },
      amount: "10",
      settlementDeadline: DEADLINE_ISO,
      committed: true,
      withdrawable: true,
      remainingMs: 0,
    };

    const oneShotFetch = (async (input: string | URL | Request) => {
      const url = String(input);
      if (url.includes("/choice-contexts/withdraw")) {
        return jsonRes({ choiceContextData: {}, disclosedContracts: [] });
      }
      if (url.endsWith("/v2/interactive-submission/prepare")) {
        return jsonRes({
          preparedTransaction: "ptx",
          preparedTransactionHash: PREPARED_HASH_B64,
          hashingSchemeVersion: CANTON_HASHING_SCHEME_VERSION_V3,
        });
      }
      return jsonRes({
        updateId: "upd_1",
        offset: "10",
        events: [
          {
            CreatedEvent: {
              contractId: "h_one_shot_1",
              createArgument: { owner: OWNER_PARTY },
            },
          },
        ],
      });
    }) as typeof fetch;

    for (const keyVariant of [
      { exportedPrivateKey: TEST_SEED_HEX },
      { exportedPrivateKey: TEST_KEY_64_HEX },
      { exportedPrivateKey: TEST_PKCS8_BASE64 },
      { exportedPrivateKey: TEST_SEED_BYTES },
      { exportedPrivateKey: key64Bytes },
      { exportedPrivateKey: new Uint8Array(TEST_PKCS8_DER) },
      { exportedPrivateKey: extractableKey },
      { exportedPrivateKey: nonExtractableKey, publicKeyHex: TEST_PUBKEY_HEX },
    ]) {
      const res = await withdrawExpiredAllocationOffline({
        ...keyVariant,
        ownerPartyId: OWNER_PARTY,
        cantonLedgerApiUrl: "http://127.0.0.1:7575",
        registrarBaseUrl: "http://localhost:8080",
        allocationCid: "alloc_one_shot",
        allocation,
        now: () => DEADLINE_MS + 100,
        fetchImpl: oneShotFetch,
      });
      expect(res.releasedHoldingCids).toEqual(["h_one_shot_1"]);
    }
  });

  test("fails closed on invalid configs, keys, URLs, synchronizers, participant responses, registrar errors, and missing holdings", async () => {
    expect(new OfflineRecoveryError("offline_recovery_invalid_config").message).toBe(
      "offline_recovery_invalid_config",
    );

    // Invalid owner party ID and command builder inputs
    expect(() =>
      createOfflineAllocationRecoveryClient({
        exportedPrivateKey: TEST_SEED_HEX,
        ownerPartyId: "invalid-party",
        cantonLedgerApiUrl: PARTICIPANT_URL,
        registrarBaseUrl: REGISTRAR_URL,
      }),
    ).toThrow(OfflineRecoveryError);

    expect(() =>
      buildAllocationV2WithdrawCommand({
        allocationCid: " ",
        ownerPartyId: OWNER_PARTY,
        settlementDeadline: DEADLINE_ISO,
        nowMs: DEADLINE_MS + 1,
        choiceContext: { choiceContextData: {}, disclosedContracts: [] },
      }),
    ).toThrow(OfflineRecoveryError);

    expect(() =>
      buildAllocationV2WithdrawCommand({
        allocationCid: "a1",
        ownerPartyId: OWNER_PARTY,
        settlementDeadline: "not-a-date",
        nowMs: DEADLINE_MS + 1,
        choiceContext: { choiceContextData: {}, disclosedContracts: [] },
      }),
    ).toThrow(OfflineRecoveryError);

    // Invalid URLs
    for (const badUrl of [
      "not a url",
      "https://user:pass@participant.example",
      "http://participant.example",
    ]) {
      expect(() =>
        createOfflineAllocationRecoveryClient({
          exportedPrivateKey: TEST_SEED_HEX,
          ownerPartyId: OWNER_PARTY,
          cantonLedgerApiUrl: badUrl,
          registrarBaseUrl: REGISTRAR_URL,
        }),
      ).toThrow(OfflineRecoveryError);
    }

    // Invalid private keys
    for (const badKey of [
      "",
      "not-valid-key",
      new Uint8Array(12),
      new Uint8Array(48),
      "-----BEGIN PRIVATE KEY-----\nnot!base64\n-----END PRIVATE KEY-----",
      `-----BEGIN PRIVATE KEY-----\n${Buffer.alloc(48, 0x01).toString("base64")}\n-----END PRIVATE KEY-----`,
      Buffer.alloc(48, 0x01).toString("base64"),
    ]) {
      expect(() =>
        createOfflineAllocationRecoveryClient({
          exportedPrivateKey: badKey,
          ownerPartyId: OWNER_PARTY,
          cantonLedgerApiUrl: PARTICIPANT_URL,
          registrarBaseUrl: REGISTRAR_URL,
        }),
      ).toThrow(OfflineRecoveryError);
    }

    // Invalid CryptoKeys
    const hmacKey = await crypto.subtle.generateKey({ name: "HMAC", hash: "SHA-256" }, true, [
      "sign",
    ]);
    await expect(
      createOfflineAllocationRecoveryClient({
        exportedPrivateKey: hmacKey,
        ownerPartyId: OWNER_PARTY,
        cantonLedgerApiUrl: PARTICIPANT_URL,
        registrarBaseUrl: REGISTRAR_URL,
      }).getPublicKeyHex(),
    ).rejects.toMatchObject({ code: "offline_recovery_private_key_invalid" });

    const nonExtractableKey = await crypto.subtle.importKey(
      "pkcs8",
      TEST_PKCS8_DER,
      { name: "Ed25519" },
      false,
      ["sign"],
    );
    await expect(
      createOfflineAllocationRecoveryClient({
        exportedPrivateKey: nonExtractableKey,
        ownerPartyId: OWNER_PARTY,
        cantonLedgerApiUrl: PARTICIPANT_URL,
        registrarBaseUrl: REGISTRAR_URL,
      }).getPublicKeyHex(),
    ).rejects.toMatchObject({ code: "offline_recovery_private_key_invalid" });
    await expect(
      createOfflineAllocationRecoveryClient({
        exportedPrivateKey: nonExtractableKey,
        publicKeyHex: "bad",
        ownerPartyId: OWNER_PARTY,
        cantonLedgerApiUrl: PARTICIPANT_URL,
        registrarBaseUrl: REGISTRAR_URL,
      }).getPublicKeyHex(),
    ).rejects.toMatchObject({ code: "offline_recovery_private_key_invalid" });

    const makeClient = (
      fetchImpl: typeof fetch,
      extra: Partial<Parameters<typeof createOfflineAllocationRecoveryClient>[0]> = {},
    ) =>
      createOfflineAllocationRecoveryClient({
        exportedPrivateKey: TEST_SEED_HEX,
        ownerPartyId: OWNER_PARTY,
        cantonLedgerApiUrl: PARTICIPANT_URL,
        registrarBaseUrl: REGISTRAR_URL,
        now: () => DEADLINE_MS + 10,
        fetchImpl,
        ...extra,
      });

    // Participant HTTP failure & bad JSON
    await expect(
      makeClient(
        (async () => new Response("err", { status: 500 })) as typeof fetch,
      ).discoverAllocations(),
    ).rejects.toMatchObject({ code: "offline_recovery_participant_request_failed" });
    await expect(
      makeClient(
        (async () => new Response("not-json", { status: 200 })) as typeof fetch,
      ).discoverAllocations(),
    ).rejects.toMatchObject({ code: "offline_recovery_participant_response_invalid" });
    await expect(
      makeClient((async () => jsonRes({ offset: -1 })) as typeof fetch).discoverAllocations(),
    ).rejects.toMatchObject({ code: "offline_recovery_participant_response_invalid" });

    // Connected synchronizer edge cases
    await expect(
      makeClient((async (input) => {
        if (String(input).endsWith("/ledger-end")) return jsonRes({ offset: 1 });
        return jsonRes({ connectedSynchronizers: [] });
      }) as typeof fetch).discoverAllocations(),
    ).rejects.toMatchObject({ code: "offline_recovery_participant_response_invalid" });

    await expect(
      makeClient((async (input) => {
        if (String(input).endsWith("/ledger-end")) return jsonRes({ offset: 1 });
        return jsonRes({
          connectedSynchronizers: [{ synchronizerId: "s1" }, { synchronizerId: "s2" }],
        });
      }) as typeof fetch).discoverAllocations(),
    ).rejects.toMatchObject({ code: "offline_recovery_synchronizer_ambiguous" });

    await expect(
      makeClient((async (input) => {
        if (String(input).endsWith("/ledger-end")) return jsonRes({ offset: 1 });
        return jsonRes({ connectedSynchronizers: [{ synchronizerId: " " }] });
      }) as typeof fetch).discoverAllocations(),
    ).rejects.toMatchObject({ code: "offline_recovery_participant_response_invalid" });

    // Active contracts invalid shape + array shape with explicit synchronizerId
    await expect(
      makeClient(
        (async (input) => {
          if (String(input).endsWith("/ledger-end")) return jsonRes({ offset: 1 });
          return jsonRes({ unexpected: true });
        }) as typeof fetch,
        { synchronizerId: "sync::explicit" },
      ).discoverAllocations(),
    ).rejects.toMatchObject({ code: "offline_recovery_participant_response_invalid" });

    const arrayDiscovered = await makeClient(
      (async (input) => {
        if (String(input).endsWith("/ledger-end")) return jsonRes({ offset: 1 });
        return jsonRes([
          {
            createdEvent: {
              contractId: "alloc_arr_1",
              createArgument: {
                authorizer: OWNER_PARTY,
                settlementDeadline: DEADLINE_ISO,
                instrumentId: { admin: ADMIN_PARTY, id: "USDCx" },
                nextIterationFunding: { amount: "42" },
              },
            },
          },
          {
            createdEvent: {
              contractId: "alloc_arr_zero",
              createArgument: {
                authorizer: OWNER_PARTY,
                settlementDeadline: DEADLINE_ISO,
                instrumentId: { admin: ADMIN_PARTY, id: "USDCx" },
              },
            },
          },
        ]);
      }) as typeof fetch,
      { synchronizerId: "sync::explicit" },
    ).discoverAllocations({ signal: new AbortController().signal });
    expect(arrayDiscovered.map((a) => [a.allocationCid, a.amount])).toEqual([
      ["alloc_arr_1", "42"],
      ["alloc_arr_zero", "0"],
    ]);

    // Allocation not found & invalid deadline
    await expect(
      makeClient(
        (async (input) => {
          if (String(input).endsWith("/ledger-end")) return jsonRes({ offset: 1 });
          return jsonRes([]);
        }) as typeof fetch,
        { synchronizerId: "sync::explicit" },
      ).withdrawAllocation("missing_cid"),
    ).rejects.toMatchObject({ code: "offline_recovery_allocation_not_found" });

    const validAlloc: DiscoveredOfflineAllocation = {
      allocationCid: "alloc_x",
      templateId: CIP0112_ALLOCATION_V2_INTERFACE_ID,
      synchronizerId: "sync::1",
      authorizer: OWNER_PARTY,
      instrumentId: { admin: ADMIN_PARTY, id: "USDCx" },
      amount: "10",
      settlementDeadline: DEADLINE_ISO,
      committed: true,
      withdrawable: true,
      remainingMs: 0,
    };

    await expect(
      makeClient((async () => jsonRes({})) as typeof fetch).withdrawAllocation("alloc_x", {
        allocation: { ...validAlloc, settlementDeadline: "invalid-date" },
      }),
    ).rejects.toMatchObject({ code: "offline_recovery_deadline_not_elapsed" });

    // Registrar error variants: network, non-2xx, invalid json, invalid choice context, invalid disclosure
    await expect(
      makeClient((async () => {
        throw new Error("offline");
      }) as typeof fetch).withdrawAllocation("alloc_x", {
        allocation: validAlloc,
        signal: new AbortController().signal,
      }),
    ).rejects.toMatchObject({ code: "offline_recovery_registrar_failed", detail: "network" });

    await expect(
      makeClient(
        (async () => new Response("err", { status: 503 })) as typeof fetch,
      ).withdrawAllocation("alloc_x", { allocation: validAlloc }),
    ).rejects.toMatchObject({ code: "offline_recovery_registrar_failed", detail: "http_503" });

    await expect(
      makeClient(
        (async () => new Response("bad-json", { status: 200 })) as typeof fetch,
      ).withdrawAllocation("alloc_x", { allocation: validAlloc }),
    ).rejects.toMatchObject({ code: "offline_recovery_registrar_failed", detail: "invalid_json" });

    await expect(
      makeClient((async () => jsonRes({ bad: true })) as typeof fetch).withdrawAllocation(
        "alloc_x",
        {
          allocation: validAlloc,
        },
      ),
    ).rejects.toMatchObject({
      code: "offline_recovery_registrar_failed",
      detail: "invalid_choice_context",
    });

    await expect(
      makeClient((async () =>
        jsonRes({
          choiceContextData: {},
          disclosedContracts: [{ templateId: "", contractId: "c1", createdEventBlob: "b1" }],
        })) as typeof fetch).withdrawAllocation("alloc_x", { allocation: validAlloc }),
    ).rejects.toMatchObject({
      code: "offline_recovery_registrar_failed",
      detail: "invalid_disclosure",
    });

    // Prepare / hash / execute / released holdings error variants
    const withRegistrarOk = (
      prepareResponse: unknown,
      executeResponse: unknown = { updateId: "u1", offset: "1", events: [] },
    ) =>
      makeClient((async (input) => {
        const url = String(input);
        if (url.includes("/choice-contexts/withdraw")) {
          return jsonRes({ choiceContextData: {}, disclosedContracts: [] });
        }
        if (url.endsWith("/prepare")) {
          return jsonRes(prepareResponse);
        }
        return jsonRes(executeResponse);
      }) as typeof fetch);

    await expect(
      withRegistrarOk({ preparedTransaction: "", preparedTransactionHash: "x" }).withdrawAllocation(
        "alloc_x",
        { allocation: validAlloc },
      ),
    ).rejects.toMatchObject({ code: "offline_recovery_participant_response_invalid" });

    await expect(
      withRegistrarOk({
        preparedTransaction: "ptx",
        preparedTransactionHash: "not!base64",
        hashingSchemeVersion: CANTON_HASHING_SCHEME_VERSION_V3,
      }).withdrawAllocation("alloc_x", { allocation: validAlloc }),
    ).rejects.toMatchObject({ code: "offline_recovery_participant_response_invalid" });

    await expect(
      withRegistrarOk({
        preparedTransaction: "ptx",
        preparedTransactionHash: Buffer.from([1, 2, 3]).toString("base64"),
        hashingSchemeVersion: CANTON_HASHING_SCHEME_VERSION_V3,
      }).withdrawAllocation("alloc_x", { allocation: validAlloc }),
    ).rejects.toMatchObject({ code: "offline_recovery_participant_response_invalid" });

    await expect(
      withRegistrarOk(
        {
          preparedTransaction: "ptx",
          preparedTransactionHash: PREPARED_HASH_B64,
          hashingSchemeVersion: CANTON_HASHING_SCHEME_VERSION_V3,
        },
        { updateId: "", offset: "" },
      ).withdrawAllocation("alloc_x", { allocation: validAlloc }),
    ).rejects.toMatchObject({ code: "offline_recovery_participant_response_invalid" });

    await expect(
      withRegistrarOk(
        {
          preparedTransaction: "ptx",
          preparedTransactionHash: PREPARED_HASH_B64,
          hashingSchemeVersion: CANTON_HASHING_SCHEME_VERSION_V3,
        },
        { updateId: "u1", offset: "1", events: [] },
      ).withdrawAllocation("alloc_x", { allocation: validAlloc }),
    ).rejects.toMatchObject({ code: "offline_recovery_released_holdings_missing" });
  });
});
