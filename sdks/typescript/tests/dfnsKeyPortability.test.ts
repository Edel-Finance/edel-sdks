import { describe, expect, test } from "bun:test";
import {
  assertNoRawPrivateKeyMaterial,
  createDfnsKeyPortabilityHelper,
  DFNS_KEY_PORTABILITY_DEFAULT_SCHEMES,
  type DfnsKeyPortabilityChallenge,
  DfnsKeyPortabilityError,
  type DfnsKeyPortabilityFirstFactor,
  type DfnsKeyPortabilityTransport,
  type DfnsKeyPortabilityWorkerLike,
  type DfnsKeyPortabilityWorkerRequest,
  EdelApiError,
  isDfnsKeyPortabilityEntitlementDisabledError,
  mapDfnsKeyPortabilityError,
} from "../src/index.js";

function makeEncryptedShareCiphertext(fillByte: number, size = 96): string {
  return Buffer.alloc(size, fillByte).toString("base64");
}

const VALID_SHARE_1 = makeEncryptedShareCiphertext(0x51);
const VALID_SHARE_2 = makeEncryptedShareCiphertext(0x52);
const VALID_SHARE_3 = makeEncryptedShareCiphertext(0x53);

class MockPortabilityWorker implements DfnsKeyPortabilityWorkerLike {
  terminated = false;
  posted: unknown[] = [];
  private listeners: Record<"message" | "error", Set<(event: unknown) => void>> = {
    message: new Set(),
    error: new Set(),
  };

  constructor(
    private readonly handler: (
      request: DfnsKeyPortabilityWorkerRequest,
      emitMessage: (payload: unknown, rawEnvelope?: boolean) => void,
      emitError: (event: unknown) => void,
    ) => void,
  ) {}

  postMessage(message: unknown): void {
    this.posted.push(message);
    this.handler(
      message as DfnsKeyPortabilityWorkerRequest,
      (payload, rawEnvelope = true) => {
        const event = rawEnvelope ? { data: payload } : payload;
        for (const listener of [...this.listeners.message]) {
          listener(event);
        }
      },
      (event) => {
        for (const listener of [...this.listeners.error]) {
          listener(event);
        }
      },
    );
  }

  addEventListener(type: "message" | "error", listener: (event: unknown) => void): void {
    this.listeners[type].add(listener);
  }

  removeEventListener(type: "message" | "error", listener: (event: unknown) => void): void {
    this.listeners[type].delete(listener);
  }

  terminate(): void {
    this.terminated = true;
  }
}

const SAMPLE_CHALLENGE: DfnsKeyPortabilityChallenge = {
  challenge: "base64url-challenge-1",
  challengeIdentifier: "ch_123",
  allowCredentials: {
    key: [],
    webauthn: [{ type: "public-key", id: "cred_passkey_1" }],
  },
  userVerification: "required",
};

const SAMPLE_FIRST_FACTOR: DfnsKeyPortabilityFirstFactor = {
  kind: "Fido2",
  credentialAssertion: {
    credId: "cred_passkey_1",
    clientData: "client-data-b64",
    signature: "sig-b64",
    authenticatorData: "auth-data-b64",
  },
};

describe("Browser DFNS key portability helper", () => {
  test("executes full isolated Web Worker Keys:Export flow without exposing raw private keys", async () => {
    const calls: Array<{ path: string; method?: string; body?: unknown }> = [];
    const transport: DfnsKeyPortabilityTransport = {
      async request<T>(path: string, options?: { method?: string; body?: unknown }): Promise<T> {
        calls.push({ path, method: options?.method, body: options?.body });
        const body = options?.body as Record<string, unknown>;
        if (!body.challengeIdentifier) {
          return { phase: "challenge", challenge: SAMPLE_CHALLENGE } as T;
        }
        return {
          phase: "completed",
          exportResult: {
            publicKey: "aa".repeat(32),
            protocol: "FROST",
            curve: "ed25519",
            minSigners: 3,
            encryptedKeyShares: [
              { signerId: "s1", encryptedKeyShare: VALID_SHARE_1 },
              { signerId: "s2", encryptedKeyShare: VALID_SHARE_2 },
              { signerId: "s3", encryptedKeyShare: VALID_SHARE_3 },
            ],
          },
        } as T;
      },
    };

    const worker = new MockPortabilityWorker((req, emit) => {
      // Emit unrelated message first to verify requestId correlation filtering.
      emit({ type: "dfns_key_export_init_ok", requestId: "other-req", encryptionKey: "ignored" });
      if (req.type === "dfns_key_export_init") {
        emit({
          type: "dfns_key_export_init_ok",
          requestId: req.requestId,
          encryptionKey: "worker-ephemeral-pub-key",
        });
      } else if (req.type === "dfns_key_export_decrypt") {
        emit(
          {
            type: "dfns_key_export_decrypt_ok",
            requestId: req.requestId,
            handleId: "worker_handle_1",
            publicKey: req.exportResult.publicKey,
            protocol: req.exportResult.protocol,
            curve: req.exportResult.curve,
          },
          false,
        );
      }
    });

    let reqCounter = 0;
    const helper = createDfnsKeyPortabilityHelper({
      client: transport,
      worker: () => worker,
      requestIdFactory: () => `req-${++reqCounter}`,
    });

    const result = await helper.exportKey({
      keyId: "dfns_key_1",
      signChallenge: async (challenge) => {
        expect(challenge.challengeIdentifier).toBe("ch_123");
        return SAMPLE_FIRST_FACTOR;
      },
    });

    expect(result).toEqual({
      keyId: "dfns_key_1",
      handleId: "worker_handle_1",
      publicKey: "aa".repeat(32),
      protocol: "FROST",
      curve: "ed25519",
      minSigners: 3,
      encryptedShareCount: 3,
    });
    expect(calls).toHaveLength(2);
    expect(calls[0]).toEqual({
      path: "/v2/custody/dfns/export/prepare",
      method: "POST",
      body: {
        keyId: "dfns_key_1",
        encryptionKey: "worker-ephemeral-pub-key",
        supportedSchemes: DFNS_KEY_PORTABILITY_DEFAULT_SCHEMES,
      },
    });
    expect(calls[1].body).toMatchObject({
      keyId: "dfns_key_1",
      encryptionKey: "worker-ephemeral-pub-key",
      challengeIdentifier: "ch_123",
      firstFactor: SAMPLE_FIRST_FACTOR,
    });

    helper.terminate();
    expect(worker.terminated).toBe(true);
    // Calling terminate twice is a safe no-op.
    helper.terminate();
  });

  test("executes full isolated Web Worker Keys:Import flow with dynamic signer cluster discovery", async () => {
    const calls: Array<{ path: string; method?: string; body?: unknown }> = [];
    const transport: DfnsKeyPortabilityTransport = {
      async request<T>(path: string, options?: { method?: string; body?: unknown }): Promise<T> {
        calls.push({ path, method: options?.method, body: options?.body });
        if (path === "/v2/custody/dfns/signers") {
          return {
            clusters: [
              {
                clusterId: "cluster_a",
                signers: [
                  { signerId: "sa1", encryptionKey: "ek_a1" },
                  { signerId: "sa2", encryptionKey: "ek_a2" },
                ],
              },
              {
                clusterId: "cluster_b",
                signers: [
                  { signerId: "sb1", encryptionKey: "ek_b1" },
                  { signerId: "sb2", encryptionKey: "ek_b2" },
                  { signerId: "sb3", encryptionKey: "ek_b3" },
                ],
              },
            ],
          } as T;
        }
        const body = options?.body as Record<string, unknown>;
        if (!body.challengeIdentifier) {
          return { phase: "challenge", challenge: SAMPLE_CHALLENGE } as T;
        }
        return {
          phase: "completed",
          importResult: {
            id: "dfns_imported_1",
            scheme: "FROST",
            curve: "ed25519",
            publicKey: "bb".repeat(32),
            status: "Active",
            custodial: false,
            imported: true,
            name: String(body.name),
          },
        } as T;
      },
    };

    const worker = new MockPortabilityWorker((req, emit) => {
      if (req.type === "dfns_key_import_encrypt") {
        emit({
          type: "dfns_key_import_encrypt_ok",
          requestId: req.requestId,
          encryptedKeyShares: req.signers.map((s, idx) => ({
            signerId: s.signerId,
            encryptedKeyShare: makeEncryptedShareCiphertext(0x60 + idx, 97).replace(/=+$/u, ""),
          })),
        });
      }
    });

    const helper = createDfnsKeyPortabilityHelper({
      client: transport,
      worker,
    });

    const imported = await helper.importKey({
      name: "My External Canton Key",
      clusterId: "cluster_b",
      masterKey: true,
      sourceHandleId: "local_handle_1",
      signChallenge: async () => SAMPLE_FIRST_FACTOR,
    });

    expect(imported.clusterId).toBe("cluster_b");
    expect(imported.signerCount).toBe(3);
    expect(imported.importResult.id).toBe("dfns_imported_1");
    expect(calls.map((c) => c.path)).toEqual([
      "/v2/custody/dfns/signers",
      "/v2/custody/dfns/import/prepare",
      "/v2/custody/dfns/import/prepare",
    ]);

    // Also test default cluster selection without clusterId or masterKey.
    const defaultImport = await helper.importKey({
      name: "Default Cluster Key",
      signChallenge: async () => SAMPLE_FIRST_FACTOR,
    });
    expect(defaultImport.clusterId).toBe("cluster_a");
    expect(defaultImport.signerCount).toBe(2);
  });

  test("rejects raw private key fields, PEM/PKCS8 blocks, and raw 32-byte/64-byte seeds inside encryptedKeyShare strictly BEFORE any API call", async () => {
    let apiCalls = 0;
    const transport: DfnsKeyPortabilityTransport = {
      async request() {
        apiCalls += 1;
        return {};
      },
    };
    const worker = new MockPortabilityWorker((req, emit) => {
      emit({
        type: "dfns_key_export_init_ok",
        requestId: req.requestId,
        encryptionKey: "ok",
        rawPrivateKey: "leaked",
      });
    });
    const helper = createDfnsKeyPortabilityHelper({ client: transport, worker });

    const pkcs8Base64 = Buffer.concat([
      Buffer.from("302e020100300506032b657004220420", "hex"),
      Buffer.alloc(32, 0x11),
    ]).toString("base64");

    const forbiddenPayloads: unknown[] = [
      { privateKey: "abc" },
      { raw_private_key: "abc" },
      { nested: [{ secretKey: "abc" }] },
      { seed: "11".repeat(32) },
      { mnemonic: "abandon abandon" },
      { plaintextKey: "abc" },
      { note: "-----BEGIN PRIVATE KEY-----\nAAAA\n-----END PRIVATE KEY-----" },
      { note: pkcs8Base64 },
      // Raw 32-byte hex seed or 64-byte Ed25519 keypair hex under encryptedKeyShare.
      { encryptedKeyShare: "11".repeat(32) },
      { encryptedKeyShare: `0x${"22".repeat(32)}` },
      { encryptedKeyShare: "33".repeat(64) },
      // Raw 32-byte and 64-byte base64 seeds under encryptedKeyShare.
      { encryptedKeyShare: Buffer.alloc(32, 0x11).toString("base64") },
      { encryptedKeyShare: Buffer.alloc(64, 0x22).toString("base64") },
    ];
    for (const payload of forbiddenPayloads) {
      expect(() => assertNoRawPrivateKeyMaterial(payload)).toThrow(DfnsKeyPortabilityError);
    }

    // Non-string encryptedKeyShare and malformed base64 lengths are handled safely by assertNoRawPrivateKeyMaterial.
    expect(() => assertNoRawPrivateKeyMaterial({ encryptedKeyShare: 123 })).not.toThrow();
    expect(() => assertNoRawPrivateKeyMaterial({ encryptedKeyShare: "abcde" })).not.toThrow();
    expect(() => assertNoRawPrivateKeyMaterial({ encryptedKeyShare: "a==b" })).not.toThrow();
    expect(() => assertNoRawPrivateKeyMaterial({ encryptedKeyShare: "a==" })).not.toThrow();

    // Circular object with no forbidden fields passes cleanly.
    const cyclic: Record<string, unknown> = { encryptionKey: "pub_1" };
    cyclic.self = cyclic;
    expect(() => assertNoRawPrivateKeyMaterial(cyclic)).not.toThrow();

    await expect(
      helper.prepareExport({
        keyId: "k1",
        encryptionKey: "enc_1",
        ...({ privateKey: "deadbeef" } as Record<string, unknown>),
      } as Parameters<typeof helper.prepareExport>[0]),
    ).rejects.toMatchObject({ code: "dfns_key_portability_raw_key_forbidden" });

    // Synthetic 32-byte hex seed submitted under encryptedKeyShare is rejected before transport.
    await expect(
      helper.prepareImport({
        name: "Raw Seed Attempt",
        protocol: "FROST",
        curve: "ed25519",
        minSigners: 1,
        encryptedKeyShares: [{ signerId: "s1", encryptedKeyShare: "aa".repeat(32) }],
      }),
    ).rejects.toMatchObject({
      code: "dfns_key_portability_raw_key_forbidden",
      detail: "raw_key_hex_in_encrypted_share",
    });

    await expect(
      helper.prepareImport({
        name: "Bad PEM",
        protocol: "FROST",
        curve: "ed25519",
        minSigners: 1,
        encryptedKeyShares: [
          {
            signerId: "s1",
            encryptedKeyShare:
              "-----BEGIN ED25519 PRIVATE KEY-----\nAAAA\n-----END PRIVATE KEY-----",
          },
        ],
      }),
    ).rejects.toMatchObject({ code: "dfns_key_portability_raw_key_forbidden" });

    // Short / invalid ciphertext envelope under encryptedKeyShare is rejected before transport.
    await expect(
      helper.prepareImport({
        name: "Too Short Share",
        protocol: "FROST",
        curve: "ed25519",
        minSigners: 1,
        encryptedKeyShares: [{ signerId: "s1", encryptedKeyShare: "too-short" }],
      }),
    ).rejects.toMatchObject({
      code: "dfns_key_portability_invalid_input",
      detail: "encrypted_share_ciphertext_invalid",
    });

    // Worker leaking rawPrivateKey is caught before any API call is made.
    await expect(
      helper.exportKey({
        keyId: "k1",
        signChallenge: async () => SAMPLE_FIRST_FACTOR,
      }),
    ).rejects.toMatchObject({ code: "dfns_key_portability_raw_key_forbidden" });

    expect(apiCalls).toBe(0);
  });

  test("surfaces dfns_key_portability_entitlement_disabled cleanly from HTTP 402 and custodyReason", async () => {
    const entitlementErr = new EdelApiError(
      402,
      "operation_not_available",
      "Entitlement disabled",
      {
        custodyReason: "dfns_key_portability_entitlement_disabled",
      },
    );
    const mapped402 = mapDfnsKeyPortabilityError(entitlementErr, "/v2/custody/dfns/signers");
    expect(isDfnsKeyPortabilityEntitlementDisabledError(mapped402)).toBe(true);
    expect(mapped402.code).toBe("dfns_key_portability_entitlement_disabled");
    expect(mapped402.status).toBe(402);
    expect(mapped402.endpoint).toBe("/v2/custody/dfns/signers");
    expect(mapDfnsKeyPortabilityError(mapped402)).toBe(mapped402);

    const mappedRaw = mapDfnsKeyPortabilityError(
      new EdelApiError(400, "invalid_request", "Raw key blocked", {
        custodyReason: "dfns_key_portability_raw_key_forbidden",
      }),
    );
    expect(mappedRaw.code).toBe("dfns_key_portability_raw_key_forbidden");
    expect(isDfnsKeyPortabilityEntitlementDisabledError(mappedRaw)).toBe(false);

    const mappedGeneric = mapDfnsKeyPortabilityError("plain string failure", "/ep");
    expect(mappedGeneric.code).toBe("dfns_key_portability_request_failed");
    expect(new DfnsKeyPortabilityError("dfns_key_portability_request_failed").message).toBe(
      "dfns_key_portability_request_failed",
    );

    const transport402: DfnsKeyPortabilityTransport = {
      async request() {
        throw entitlementErr;
      },
    };
    const helper = createDfnsKeyPortabilityHelper({
      client: transport402,
      worker: new MockPortabilityWorker(() => {}),
    });

    await expect(helper.listSigners()).rejects.toMatchObject({
      code: "dfns_key_portability_entitlement_disabled",
      status: 402,
    });
    await expect(helper.prepareExport({ keyId: "k1", encryptionKey: "ek1" })).rejects.toMatchObject(
      {
        code: "dfns_key_portability_entitlement_disabled",
      },
    );
    await expect(
      helper.prepareImport({
        name: "k1",
        protocol: "FROST",
        curve: "ed25519",
        minSigners: 1,
        encryptedKeyShares: [{ signerId: "s1", encryptedKeyShare: VALID_SHARE_1 }],
      }),
    ).rejects.toMatchObject({
      code: "dfns_key_portability_entitlement_disabled",
    });
  });

  test("handles worker failures, timeouts, aborts, invalid inputs, and invalid backend responses", async () => {
    expect(() =>
      createDfnsKeyPortabilityHelper({
        client: {
          async request() {
            return {};
          },
        },
        worker: new MockPortabilityWorker(() => {}),
        workerTimeoutMs: 0,
      }),
    ).toThrow(DfnsKeyPortabilityError);

    const makeHelper = (
      workerHandler: ConstructorParameters<typeof MockPortabilityWorker>[0],
      clientImpl: DfnsKeyPortabilityTransport["request"] = async () => ({}),
      workerTimeoutMs = 200,
    ) =>
      createDfnsKeyPortabilityHelper({
        client: { request: clientImpl },
        worker: new MockPortabilityWorker(workerHandler),
        workerTimeoutMs,
      });

    await expect(
      makeHelper((req, emit) => {
        emit({ type: "dfns_key_worker_error", requestId: req.requestId, message: "boom" });
      }).exportKey({ keyId: "k1", signChallenge: async () => SAMPLE_FIRST_FACTOR }),
    ).rejects.toMatchObject({ code: "dfns_key_portability_worker_error", detail: "boom" });

    await expect(
      makeHelper((req, emit) => {
        emit({ type: "dfns_key_worker_error", requestId: req.requestId, message: "" });
      }).exportKey({ keyId: "k1", signChallenge: async () => SAMPLE_FIRST_FACTOR }),
    ).rejects.toMatchObject({ code: "dfns_key_portability_worker_error", detail: "worker_failed" });

    await expect(
      makeHelper((_req, _emit, emitError) => {
        emitError({ message: "crashed" });
      }).exportKey({ keyId: "k1", signChallenge: async () => SAMPLE_FIRST_FACTOR }),
    ).rejects.toMatchObject({ code: "dfns_key_portability_worker_error", detail: "crashed" });

    await expect(
      makeHelper((_req, _emit, emitError) => {
        emitError({});
      }).exportKey({ keyId: "k1", signChallenge: async () => SAMPLE_FIRST_FACTOR }),
    ).rejects.toMatchObject({
      code: "dfns_key_portability_worker_error",
      detail: "worker_runtime_error",
    });

    await expect(
      makeHelper((req, emit) => {
        emit({ type: "dfns_key_import_encrypt_ok", requestId: req.requestId });
      }).exportKey({ keyId: "k1", signChallenge: async () => SAMPLE_FIRST_FACTOR }),
    ).rejects.toMatchObject({ code: "dfns_key_portability_worker_error" });

    await expect(
      makeHelper(
        () => {},
        async () => ({}),
        15,
      ).exportKey({
        keyId: "k1",
        signChallenge: async () => SAMPLE_FIRST_FACTOR,
      }),
    ).rejects.toMatchObject({ code: "dfns_key_portability_worker_timeout" });

    const preAborted = new AbortController();
    preAborted.abort();
    await expect(
      makeHelper(() => {}).exportKey({
        keyId: "k1",
        signChallenge: async () => SAMPLE_FIRST_FACTOR,
        signal: preAborted.signal,
      }),
    ).rejects.toMatchObject({ code: "dfns_key_portability_worker_error", detail: "aborted" });

    const midAbort = new AbortController();
    const pendingExport = makeHelper(
      () => {},
      async () => ({}),
      5000,
    ).exportKey({
      keyId: "k1",
      signChallenge: async () => SAMPLE_FIRST_FACTOR,
      signal: midAbort.signal,
    });
    midAbort.abort();
    await expect(pendingExport).rejects.toMatchObject({
      code: "dfns_key_portability_worker_error",
      detail: "aborted",
    });

    await expect(
      makeHelper((req, emit) => {
        emit({ type: "dfns_key_export_init_ok", requestId: req.requestId, encryptionKey: " " });
      }).exportKey({ keyId: "k1", signChallenge: async () => SAMPLE_FIRST_FACTOR }),
    ).rejects.toMatchObject({ code: "dfns_key_portability_worker_error" });

    await expect(
      makeHelper(
        (req, emit) => {
          if (req.type === "dfns_key_export_init") {
            emit({
              type: "dfns_key_export_init_ok",
              requestId: req.requestId,
              encryptionKey: "ek",
            });
          } else if (req.type === "dfns_key_export_decrypt") {
            emit({
              type: "dfns_key_export_decrypt_ok",
              requestId: req.requestId,
              handleId: "  ",
              publicKey: "aa",
              protocol: "FROST",
              curve: "ed25519",
            });
          }
        },
        async (_path, options) => {
          const body = options?.body as Record<string, unknown>;
          if (!body.challengeIdentifier) {
            return { phase: "challenge", challenge: SAMPLE_CHALLENGE } as never;
          }
          return {
            phase: "completed",
            exportResult: {
              publicKey: "aa".repeat(32),
              protocol: "FROST",
              curve: "ed25519",
              minSigners: 1,
              encryptedKeyShares: [{ signerId: "s1", encryptedKeyShare: VALID_SHARE_1 }],
            },
          } as never;
        },
      ).exportKey({ keyId: "k1", signChallenge: async () => SAMPLE_FIRST_FACTOR }),
    ).rejects.toMatchObject({ code: "dfns_key_portability_worker_error" });

    // Input validation branches
    const basicHelper = makeHelper(() => {});
    await expect(
      basicHelper.prepareExport({ keyId: " ", encryptionKey: "ek" }),
    ).rejects.toMatchObject({
      code: "dfns_key_portability_invalid_input",
    });
    await expect(
      basicHelper.prepareExport({ keyId: "k1", encryptionKey: "ek", supportedSchemes: [] }),
    ).rejects.toMatchObject({ code: "dfns_key_portability_invalid_input" });
    await expect(
      basicHelper.prepareExport({
        keyId: "k1",
        encryptionKey: "ek",
        supportedSchemes: [{ protocol: "BAD" as "FROST", curve: "ed25519" }],
      }),
    ).rejects.toMatchObject({ code: "dfns_key_portability_invalid_input" });
    await expect(
      basicHelper.prepareExport({
        keyId: "k1",
        encryptionKey: "ek",
        challengeIdentifier: "ch_1",
      }),
    ).rejects.toMatchObject({ code: "dfns_key_portability_invalid_input" });
    await expect(
      basicHelper.prepareImport({
        name: " ",
        protocol: "FROST",
        curve: "ed25519",
        minSigners: 1,
        encryptedKeyShares: [{ signerId: "s1", encryptedKeyShare: VALID_SHARE_1 }],
      }),
    ).rejects.toMatchObject({ code: "dfns_key_portability_invalid_input" });
    await expect(
      basicHelper.prepareImport({
        name: "k1",
        protocol: "FROST",
        curve: "ed25519",
        minSigners: 1,
        encryptedKeyShares: [],
      }),
    ).rejects.toMatchObject({ code: "dfns_key_portability_invalid_input" });
    await expect(
      basicHelper.prepareImport({
        name: "k1",
        protocol: "FROST",
        curve: "ed25519",
        minSigners: 1,
        encryptedKeyShares: [{ signerId: "s1", encryptedKeyShare: " " }],
      }),
    ).rejects.toMatchObject({ code: "dfns_key_portability_invalid_input" });
    await expect(
      basicHelper.exportKey({ keyId: " ", signChallenge: async () => SAMPLE_FIRST_FACTOR }),
    ).rejects.toMatchObject({ code: "dfns_key_portability_invalid_input" });
    await expect(
      basicHelper.importKey({ name: " ", signChallenge: async () => SAMPLE_FIRST_FACTOR }),
    ).rejects.toMatchObject({ code: "dfns_key_portability_invalid_input" });
    await expect(
      basicHelper.importKey({
        name: "k1",
        protocol: "BAD" as "FROST",
        signChallenge: async () => SAMPLE_FIRST_FACTOR,
      }),
    ).rejects.toMatchObject({ code: "dfns_key_portability_invalid_input" });

    // Response validation branches
    for (const badSigners of [
      null,
      { clusters: [{ clusterId: "", signers: [] }] },
      { clusters: [{ clusterId: "c1", signers: [{ signerId: "s1", encryptionKey: "" }] }] },
    ]) {
      await expect(
        makeHelper(
          () => {},
          async () => badSigners as never,
        ).listSigners(),
      ).rejects.toMatchObject({
        code: "dfns_key_portability_response_invalid",
      });
    }

    for (const badExport of [
      { phase: "unknown" },
      { phase: "challenge", challenge: { challenge: "x" } },
      {
        phase: "completed",
        exportResult: {
          publicKey: "aa",
          protocol: "BAD",
          curve: "ed25519",
          minSigners: 1,
          encryptedKeyShares: [],
        },
      },
    ]) {
      await expect(
        makeHelper(
          () => {},
          async () => badExport as never,
        ).prepareExport({
          keyId: "k1",
          encryptionKey: "ek1",
        }),
      ).rejects.toMatchObject({ code: "dfns_key_portability_response_invalid" });
    }

    for (const badImport of [
      { phase: "unknown" },
      { phase: "completed", importResult: { id: "1" } },
    ]) {
      await expect(
        makeHelper(
          () => {},
          async () => badImport as never,
        ).prepareImport({
          name: "k1",
          protocol: "FROST",
          curve: "ed25519",
          minSigners: 1,
          encryptedKeyShares: [{ signerId: "s1", encryptedKeyShare: VALID_SHARE_1 }],
        }),
      ).rejects.toMatchObject({ code: "dfns_key_portability_response_invalid" });
    }

    // Export unexpected phase responses during orchestration
    await expect(
      makeHelper(
        (req, emit) => {
          emit({ type: "dfns_key_export_init_ok", requestId: req.requestId, encryptionKey: "ek" });
        },
        async () =>
          ({
            phase: "completed",
            exportResult: {
              publicKey: "aa",
              protocol: "FROST",
              curve: "ed25519",
              minSigners: 1,
              encryptedKeyShares: [{ signerId: "s1", encryptedKeyShare: VALID_SHARE_1 }],
            },
          }) as never,
      ).exportKey({ keyId: "k1", signChallenge: async () => SAMPLE_FIRST_FACTOR }),
    ).rejects.toMatchObject({ code: "dfns_key_portability_response_invalid" });

    await expect(
      makeHelper(
        (req, emit) => {
          emit({ type: "dfns_key_export_init_ok", requestId: req.requestId, encryptionKey: "ek" });
        },
        async () => ({ phase: "challenge", challenge: SAMPLE_CHALLENGE }) as never,
      ).exportKey({ keyId: "k1", signChallenge: async () => SAMPLE_FIRST_FACTOR }),
    ).rejects.toMatchObject({ code: "dfns_key_portability_response_invalid" });

    // Import cluster/minSigners/phase errors
    await expect(
      makeHelper(
        () => {},
        async () => ({ clusters: [] }) as never,
      ).importKey({
        name: "k1",
        signChallenge: async () => SAMPLE_FIRST_FACTOR,
      }),
    ).rejects.toMatchObject({ code: "dfns_key_portability_invalid_input" });

    await expect(
      makeHelper(
        () => {},
        async () =>
          ({
            clusters: [{ clusterId: "c1", signers: [{ signerId: "s1", encryptionKey: "ek1" }] }],
          }) as never,
      ).importKey({
        name: "k1",
        minSigners: 5,
        signChallenge: async () => SAMPLE_FIRST_FACTOR,
      }),
    ).rejects.toMatchObject({ code: "dfns_key_portability_invalid_input" });

    await expect(
      makeHelper(
        (req, emit) => {
          emit({
            type: "dfns_key_import_encrypt_ok",
            requestId: req.requestId,
            encryptedKeyShares: [{ signerId: "s1", encryptedKeyShare: VALID_SHARE_1 }],
          });
        },
        async (path) => {
          if (path === "/v2/custody/dfns/signers") {
            return {
              clusters: [{ clusterId: "c1", signers: [{ signerId: "s1", encryptionKey: "ek1" }] }],
            } as never;
          }
          return {
            phase: "completed",
            importResult: {
              id: "id1",
              scheme: "FROST",
              curve: "ed25519",
              publicKey: "aa",
              status: "Active",
              custodial: false,
            },
          } as never;
        },
      ).importKey({ name: "k1", signChallenge: async () => SAMPLE_FIRST_FACTOR }),
    ).rejects.toMatchObject({ code: "dfns_key_portability_response_invalid" });

    await expect(
      makeHelper(
        (req, emit) => {
          emit({
            type: "dfns_key_import_encrypt_ok",
            requestId: req.requestId,
            encryptedKeyShares: [{ signerId: "s1", encryptedKeyShare: VALID_SHARE_1 }],
          });
        },
        async (path) => {
          if (path === "/v2/custody/dfns/signers") {
            return {
              clusters: [{ clusterId: "c1", signers: [{ signerId: "s1", encryptionKey: "ek1" }] }],
            } as never;
          }
          return { phase: "challenge", challenge: SAMPLE_CHALLENGE } as never;
        },
      ).importKey({ name: "k1", signChallenge: async () => SAMPLE_FIRST_FACTOR }),
    ).rejects.toMatchObject({ code: "dfns_key_portability_response_invalid" });
  });
});
