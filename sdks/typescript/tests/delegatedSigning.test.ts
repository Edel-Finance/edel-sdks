import { describe, expect, test } from "bun:test";
import { createHash, createPrivateKey, createPublicKey, verify } from "node:crypto";
import {
  assertDelegatedRouteAllowed,
  buildDelegatedEd25519CanonicalPayload,
  createDelegatedTradingSigner,
  DELEGATED_ED25519_PAYLOAD_DOMAIN,
  DELEGATED_TRADING_ACTION_KINDS,
  DELEGATED_TRADING_HEADER_NAMES,
  type DelegatedTradingAction,
  DelegatedTradingSigningError,
  decimalToPositiveCanonicalAtoms,
  EdelClient,
  hashDelegatedEd25519Intent,
  isExternalWithdrawalRoute,
  signDelegatedTradingRequest,
  verifyDelegatedEd25519Signature,
} from "../src/index.js";

const ED25519_PKCS8_PREFIX = Buffer.from("302e020100300506032b657004220420", "hex");
const ED25519_SPKI_PREFIX = Buffer.from("302a300506032b6570032100", "hex");
const TEST_SEED_HEX = "11".repeat(32);
const TEST_SEED_BYTES = new Uint8Array(32).fill(0x11);
const TEST_PKCS8_DER = Buffer.concat([ED25519_PKCS8_PREFIX, Buffer.from(TEST_SEED_HEX, "hex")]);
const TEST_KEY_OBJECT = createPrivateKey({ key: TEST_PKCS8_DER, format: "der", type: "pkcs8" });
const TEST_PKCS8_PEM = TEST_KEY_OBJECT.export({ format: "pem", type: "pkcs8" }).toString();
const TEST_PUBKEY_HEX = createPublicKey(TEST_KEY_OBJECT)
  .export({ format: "der", type: "spki" })
  .subarray(-32)
  .toString("hex");
const TEST_KEY_64_HEX = `${TEST_SEED_HEX}${TEST_PUBKEY_HEX}`;

function verifyWithNodeCrypto(
  publicKeyHex: string,
  canonicalPayload: string,
  signatureHex: string,
): boolean {
  const spki = Buffer.concat([ED25519_SPKI_PREFIX, Buffer.from(publicKeyHex, "hex")]);
  const pubKey = createPublicKey({ key: spki, format: "der", type: "spki" });
  return verify(
    null,
    Buffer.from(canonicalPayload, "utf8"),
    pubKey,
    Buffer.from(signatureHex, "hex"),
  );
}

describe("Delegated Ed25519 trading signing (AllocationV2)", () => {
  test("produces exact canonical payload and SHA-256 digest compatible with backend DTO", async () => {
    const input = {
      keyId: "  ekey_trader_1  ",
      timestamp: "1760000000123",
      accountId: "  acc_trader_1  ",
      nonce: "  nonce-001  ",
      action: {
        kind: "place_order" as const,
        order: {
          reduceOnly: true,
          timeInForce: "POST_ONLY" as const,
          clientOrderId: "  cli-1  ",
          priceAtoms: "4200000000",
          quantityAtoms: "10000000000",
          orderType: "limit" as const,
          side: "buy" as const,
          marketId: "  CC-USDCx-SPOT  ",
        },
      },
    };

    const canonical = buildDelegatedEd25519CanonicalPayload(input);
    const expectedJson =
      '{"accountId":"acc_trader_1","action":{"kind":"place_order","order":{"clientOrderId":"cli-1","marketId":"CC-USDCx-SPOT","orderType":"limit","priceAtoms":"4200000000","quantityAtoms":"10000000000","reduceOnly":true,"side":"buy","timeInForce":"POST_ONLY"}},"keyId":"ekey_trader_1","nonce":"nonce-001","timestamp":"1760000000123"}';
    expect(canonical).toBe(`${DELEGATED_ED25519_PAYLOAD_DOMAIN}\n${expectedJson}`);

    const digest = await hashDelegatedEd25519Intent(input);
    const nodeDigest = `sha256:${createHash("sha256").update(canonical, "utf8").digest("hex")}`;
    expect(digest).toBe(nodeDigest);
  });

  test("signs all five delegated actions and verifies with both Web Crypto and node:crypto", async () => {
    expect(DELEGATED_TRADING_ACTION_KINDS).toEqual([
      "place_order",
      "cancel_order",
      "batch_place_orders",
      "batch_cancel_orders",
      "internal_rebalance",
    ]);

    const actions: readonly DelegatedTradingAction[] = [
      {
        kind: "place_order",
        order: {
          marketId: "CC-USDCx-SPOT",
          side: "sell",
          orderType: "market",
          quantityAtoms: "5000000000",
        },
      },
      {
        kind: "cancel_order",
        cancel: {
          marketId: "CC-USDCx-SPOT",
          orderId: "ord_123",
        },
      },
      {
        kind: "batch_place_orders",
        orders: [
          {
            marketId: "CC-USDCx-SPOT",
            side: "buy",
            orderType: "limit",
            quantityAtoms: "10000000000",
            priceAtoms: "4200000000",
            timeInForce: "GTC",
          },
          {
            marketId: "NVDAe-USDCx-SPOT",
            side: "sell",
            orderType: "market",
            quantityAtoms: "2000000000",
            reduceOnly: false,
          },
        ],
      },
      {
        kind: "batch_cancel_orders",
        cancels: [
          { marketId: "CC-USDCx-SPOT", orderId: "ord_1" },
          { marketId: "CC-USDCx-SPOT", clientOrderId: "cli_2" },
        ],
      },
      {
        kind: "internal_rebalance",
        organizationId: "org_mm_1",
        motherAccountId: "acc_mother_1",
        subAccountId: "acc_sub_1",
        direction: "mother_to_sub",
        asset: "USDCx",
        amountAtoms: "25000000000",
        transferId: "xfer_rebal_1",
      },
      {
        kind: "internal_rebalance",
        organizationId: "org_mm_1",
        motherAccountId: "acc_mother_1",
        subAccountId: "acc_sub_1",
        direction: "sub_to_mother",
        asset: "USDCx",
        amountAtoms: "10000000000",
        transferId: "xfer_rebal_2",
      },
    ];

    const signer = createDelegatedTradingSigner({
      keyId: "ekey_all_5",
      privateKey: TEST_SEED_HEX,
      nowEpochMs: () => 1_760_000_000_000,
      randomNonce: () => "nonce-auto-1",
    });

    expect(signer.keyId).toBe("ekey_all_5");
    expect(await signer.getPublicKeyHex()).toBe(TEST_PUBKEY_HEX);

    for (const [index, action] of actions.entries()) {
      const signed = await signer.signRequest({
        accountId: "acc_1",
        action,
        route: "POST /v2/orders",
        nonce: index === 0 ? undefined : `nonce-${index}`,
      });

      expect(signed.headers[DELEGATED_TRADING_HEADER_NAMES.keyId]).toBe("ekey_all_5");
      expect(signed.headers[DELEGATED_TRADING_HEADER_NAMES.timestamp]).toBe("1760000000000");
      expect(signed.headers[DELEGATED_TRADING_HEADER_NAMES.signature]).toBe(signed.signature);
      expect(signed.headers[DELEGATED_TRADING_HEADER_NAMES.nonce]).toBe(
        index === 0 ? "nonce-auto-1" : `nonce-${index}`,
      );
      expect(signed.publicKeyHex).toBe(TEST_PUBKEY_HEX);
      expect(signed.signature).toMatch(/^[0-9a-f]{128}$/);
      expect(signed.intentDigest).toMatch(/^sha256:[0-9a-f]{64}$/);
      expect(verifyWithNodeCrypto(TEST_PUBKEY_HEX, signed.canonicalPayload, signed.signature)).toBe(
        true,
      );
      expect(
        await verifyDelegatedEd25519Signature({
          publicKeyHex: TEST_PUBKEY_HEX,
          canonicalPayload: signed.canonicalPayload,
          signatureHex: signed.signature,
        }),
      ).toBe(true);
    }

    const headersOnly = await signer.signHeaders({
      accountId: "acc_1",
      action: actions[0],
      timestampMs: 1_760_000_123_456,
    });
    expect(headersOnly["X-Edel-Timestamp"]).toBe("1760000123456");

    // Verify default clock/nonce and sub-millisecond cached local signing latency.
    const defaultSigner = createDelegatedTradingSigner({
      keyId: "ekey_perf",
      privateKey: TEST_SEED_HEX,
    });
    await defaultSigner.getPublicKeyHex();
    const t0 = performance.now();
    const iterations = 50;
    for (let i = 0; i < iterations; i += 1) {
      await defaultSigner.signRequest({
        accountId: "acc_perf",
        action: actions[0],
      });
    }
    const avgMs = (performance.now() - t0) / iterations;
    expect(avgMs).toBeLessThan(1);
  });

  test("supports all Ed25519 private key formats and one-shot signDelegatedTradingRequest", async () => {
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

    const formats = [
      { privateKey: TEST_SEED_HEX },
      { privateKey: TEST_KEY_64_HEX },
      { privateKey: TEST_PKCS8_PEM },
      { privateKey: TEST_SEED_BYTES },
      { privateKey: key64Bytes },
      { privateKey: new Uint8Array(TEST_PKCS8_DER) },
      { privateKey: extractableKey },
      { privateKey: nonExtractableKey, publicKeyHex: TEST_PUBKEY_HEX.toUpperCase() },
    ];

    for (const fmt of formats) {
      const signed = await signDelegatedTradingRequest({
        keyId: "ekey_fmt",
        privateKey: fmt.privateKey,
        publicKeyHex: fmt.publicKeyHex,
        accountId: "acc_1",
        nonce: "nonce-fixed",
        timestampMs: 1_760_000_000_000,
        action: {
          kind: "cancel_order",
          cancel: { marketId: "CC-USDCx-SPOT", orderId: "ord_9" },
        },
      });
      expect(signed.publicKeyHex).toBe(TEST_PUBKEY_HEX);
      expect(verifyWithNodeCrypto(TEST_PUBKEY_HEX, signed.canonicalPayload, signed.signature)).toBe(
        true,
      );
    }
  });

  test("hard-blocks external withdrawal routes in signer helpers and EdelClient", async () => {
    const blockedRoutes = [
      "POST /v1/withdrawals",
      "POST /v2/withdrawals",
      "/v2/withdrawals",
      "v2/withdrawals?accountId=acc_1",
      "POST /v1/withdrawals/wd_1/authorize",
      "POST /v2/withdrawals/wd_1/confirm",
      "POST /v2/withdrawals/wd_1/party-transfer",
      "POST /v2/withdrawals/{withdrawalId}/confirm",
      "POST /v2/spot/withdrawals",
      "POST /v2/accounts/acc_1/withdrawals",
      "POST /v2/organizations/org_1/mother-account/withdrawals",
      "POST /v2/organizations/org_1/mother-account/withdrawals/wd_1",
      "POST /v2/organizations/org_1/revenue/withdraw",
      "POST /v2/organizations/org_1/revenue/withdraw/preview",
      "POST /v2/organizations/org_1/mother-account/%77ithdrawals",
    ];
    for (const route of blockedRoutes) {
      expect(isExternalWithdrawalRoute(route)).toBe(true);
      expect(() => assertDelegatedRouteAllowed(route)).toThrow(DelegatedTradingSigningError);
      try {
        assertDelegatedRouteAllowed(route);
      } catch (err) {
        expect((err as DelegatedTradingSigningError).code).toBe(
          "delegated_external_withdrawal_forbidden",
        );
      }
    }

    const allowedRoutes = [
      "POST /v2/order",
      "POST /v2/orders",
      "POST /v2/spot/order",
      "POST /v2/orders/ord_1/cancel",
      "POST /v2/organizations/org_1/transfers",
      "POST /v2/%E0%A4%A/orders",
      "",
    ];
    for (const route of allowedRoutes) {
      expect(isExternalWithdrawalRoute(route)).toBe(false);
      expect(() => assertDelegatedRouteAllowed(route)).not.toThrow();
    }

    const signer = createDelegatedTradingSigner({
      keyId: "ekey_block",
      privateKey: TEST_SEED_HEX,
    });
    await expect(
      signer.signRequest({
        route: "POST /v2/withdrawals",
        accountId: "acc_1",
        action: {
          kind: "cancel_order",
          cancel: { marketId: "CC-USDCx-SPOT", orderId: "ord_1" },
        },
      }),
    ).rejects.toMatchObject({ code: "delegated_external_withdrawal_forbidden" });

    let fetchCalls = 0;
    const capturedHeaders: Record<string, string>[] = [];
    const client = new EdelClient({
      delegatedSigner: signer,
      fetchImpl: (async (_input, init) => {
        fetchCalls += 1;
        capturedHeaders.push((init?.headers ?? {}) as Record<string, string>);
        return new Response(JSON.stringify({ ok: true }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }) as typeof fetch,
    });

    await client.request("/v2/order", {
      method: "POST",
      body: { symbol: "CC/USDCx", side: "buy", type: "market", amount: "1" },
      delegatedIntent: {
        accountId: "acc_1",
        nonce: "nonce-client-1",
        timestampMs: 1_760_000_000_000,
        action: {
          kind: "place_order",
          order: {
            marketId: "CC/USDCx",
            side: "buy",
            orderType: "market",
            quantityAtoms: "10000000000",
          },
        },
      },
    });
    expect(fetchCalls).toBe(1);
    expect(capturedHeaders[0]["X-Edel-Key-Id"]).toBe("ekey_block");
    expect(capturedHeaders[0]["X-Edel-Nonce"]).toBe("nonce-client-1");
    expect(capturedHeaders[0]["X-Edel-Signature"]).toMatch(/^[0-9a-f]{128}$/);

    // Hard-block delegatedIntent on withdrawal route before hitting fetch.
    await expect(
      client.request("/v2/withdrawals", {
        method: "POST",
        body: { asset: "USDCx", amount: "10" },
        delegatedIntent: {
          accountId: "acc_1",
          action: {
            kind: "cancel_order",
            cancel: { marketId: "CC/USDCx", orderId: "ord_1" },
          },
        },
      }),
    ).rejects.toMatchObject({ code: "delegated_external_withdrawal_forbidden" });

    // Hard-block manual X-Edel-Key-Id / X-Edel-Signature headers on withdrawal routes too.
    await expect(
      client.request("/v2/withdrawals/wd_1/confirm", {
        method: "POST",
        headers: { "X-Edel-Key-Id": "ekey_block" },
      }),
    ).rejects.toMatchObject({ code: "delegated_external_withdrawal_forbidden" });
    await expect(
      client.request("/v2/withdrawals/wd_1/party-transfer", {
        method: "POST",
        headers: { "x-edel-signature": "ab".repeat(64) },
      }),
    ).rejects.toMatchObject({ code: "delegated_external_withdrawal_forbidden" });
    expect(fetchCalls).toBe(1);

    // Client without delegatedSigner rejects delegatedIntent cleanly.
    const unsignedClient = new EdelClient({
      fetchImpl: (async () => new Response("{}")) as typeof fetch,
    });
    await expect(
      unsignedClient.request("/v2/order", {
        method: "POST",
        delegatedIntent: {
          accountId: "acc_1",
          action: {
            kind: "cancel_order",
            cancel: { marketId: "CC/USDCx", orderId: "ord_1" },
          },
        },
      }),
    ).rejects.toMatchObject({ code: "delegated_key_id_required" });
  });

  test("aligns internal_rebalance Idempotency-Key with transferId and regenerates fresh nonce/timestamp/signature on HTTP retry", async () => {
    let clock = 1_760_000_010_000;
    let nonceCounter = 0;
    const signer = createDelegatedTradingSigner({
      keyId: "ekey_retry",
      privateKey: TEST_SEED_HEX,
      nowEpochMs: () => {
        clock += 250;
        return clock;
      },
      randomNonce: () => `nonce-retry-${++nonceCounter}`,
    });

    const seenAttempts: Array<Record<string, string>> = [];
    const client = new EdelClient({
      delegatedSigner: signer,
      maxRetries: 2,
      retryBaseDelayMs: 0,
      fetchImpl: (async (_input, init) => {
        const headers = { ...((init?.headers ?? {}) as Record<string, string>) };
        seenAttempts.push(headers);
        if (seenAttempts.length === 1) {
          return new Response(JSON.stringify({ code: "service_unavailable" }), {
            status: 503,
            headers: { "Content-Type": "application/json" },
          });
        }
        return new Response(JSON.stringify({ ok: true }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }) as typeof fetch,
    });

    const rebalanceAction: DelegatedTradingAction = {
      kind: "internal_rebalance",
      organizationId: "org_mm_1",
      motherAccountId: "acc_mother_1",
      subAccountId: "acc_sub_1",
      direction: "mother_to_sub",
      asset: "USDCx",
      amountAtoms: "50000000000",
      transferId: "xfer_rebal_idem_42",
    };

    // Mismatched explicit idempotencyKey fails closed before network.
    await expect(
      client.request("/v2/organizations/org_mm_1/transfers", {
        method: "POST",
        idempotencyKey: "wrong_idem_key",
        delegatedIntent: {
          accountId: "acc_mother_1",
          action: rebalanceAction,
        },
      }),
    ).rejects.toMatchObject({ code: "delegated_intent_invalid" });
    expect(seenAttempts).toHaveLength(0);

    // Matching / derived Idempotency-Key succeeds across 503 retry with fresh nonce/timestamp/signature.
    await client.request("/v2/organizations/org_mm_1/transfers", {
      method: "POST",
      body: {
        fromAccount: "acc_mother_1",
        toAccount: "acc_sub_1",
        code: "USDCx",
        amount: "5",
      },
      delegatedIntent: {
        accountId: "acc_mother_1",
        nonce: "nonce-initial-pinned",
        timestampMs: 1_760_000_005_000,
        action: rebalanceAction,
      },
    });

    expect(seenAttempts).toHaveLength(2);
    const [first, second] = seenAttempts;

    // Idempotency-Key matches action.transferId on every attempt.
    expect(first["Idempotency-Key"]).toBe("xfer_rebal_idem_42");
    expect(second["Idempotency-Key"]).toBe("xfer_rebal_idem_42");

    // Retry attempt gets brand-new nonce, timestamp, and signature.
    expect(first["X-Edel-Nonce"]).toBe("nonce-initial-pinned");
    expect(second["X-Edel-Nonce"]).toBe("nonce-retry-1");
    expect(second["X-Edel-Nonce"]).not.toBe(first["X-Edel-Nonce"]);
    expect(first["X-Edel-Timestamp"]).toBe("1760000005000");
    expect(second["X-Edel-Timestamp"]).toBe("1760000010250");
    expect(second["X-Edel-Signature"]).not.toBe(first["X-Edel-Signature"]);

    // Verify both attempts match backend canonical payload reconstructed from Idempotency-Key.
    for (const headers of seenAttempts) {
      const backendCanonical = buildDelegatedEd25519CanonicalPayload({
        keyId: headers["X-Edel-Key-Id"],
        timestamp: headers["X-Edel-Timestamp"],
        accountId: "acc_mother_1",
        nonce: headers["X-Edel-Nonce"],
        action: {
          ...rebalanceAction,
          transferId: headers["Idempotency-Key"],
        },
      });
      expect(
        verifyWithNodeCrypto(TEST_PUBKEY_HEX, backendCanonical, headers["X-Edel-Signature"]),
      ).toBe(true);
    }
  });

  test("rejects invalid keys, intents, decimals, and malformed verification inputs", async () => {
    expect(new DelegatedTradingSigningError("delegated_intent_invalid").message).toBe(
      "delegated_intent_invalid",
    );

    // Invalid keyId
    expect(() => createDelegatedTradingSigner({ keyId: "   ", privateKey: TEST_SEED_HEX })).toThrow(
      DelegatedTradingSigningError,
    );
    expect(() =>
      createDelegatedTradingSigner({ keyId: "k".repeat(129), privateKey: TEST_SEED_HEX }),
    ).toThrow(DelegatedTradingSigningError);

    // Invalid private key formats
    expect(() =>
      createDelegatedTradingSigner({ keyId: "k1", privateKey: "not-hex-or-pem" }),
    ).toThrow(DelegatedTradingSigningError);
    expect(() =>
      createDelegatedTradingSigner({ keyId: "k1", privateKey: new Uint8Array(16) }),
    ).toThrow(DelegatedTradingSigningError);
    const badPrefix48 = new Uint8Array(48);
    expect(() => createDelegatedTradingSigner({ keyId: "k1", privateKey: badPrefix48 })).toThrow(
      DelegatedTradingSigningError,
    );
    expect(() =>
      createDelegatedTradingSigner({
        keyId: "k1",
        privateKey: "-----BEGIN PRIVATE KEY-----\nnot*valid*base64!\n-----END PRIVATE KEY-----",
      }),
    ).toThrow(DelegatedTradingSigningError);
    expect(() =>
      createDelegatedTradingSigner({
        keyId: "k1",
        privateKey: `-----BEGIN PRIVATE KEY-----\n${Buffer.alloc(48).toString("base64")}\n-----END PRIVATE KEY-----`,
      }),
    ).toThrow(DelegatedTradingSigningError);

    // Invalid CryptoKey inputs
    const hmacKey = await crypto.subtle.generateKey({ name: "HMAC", hash: "SHA-256" }, true, [
      "sign",
    ]);
    const badCryptoSigner = createDelegatedTradingSigner({ keyId: "k1", privateKey: hmacKey });
    await expect(badCryptoSigner.getPublicKeyHex()).rejects.toMatchObject({
      code: "delegated_private_key_invalid",
    });

    const nonExtractableKey = await crypto.subtle.importKey(
      "pkcs8",
      TEST_PKCS8_DER,
      { name: "Ed25519" },
      false,
      ["sign"],
    );
    await expect(
      createDelegatedTradingSigner({
        keyId: "k1",
        privateKey: nonExtractableKey,
      }).getPublicKeyHex(),
    ).rejects.toMatchObject({ code: "delegated_private_key_invalid" });
    await expect(
      createDelegatedTradingSigner({
        keyId: "k1",
        privateKey: nonExtractableKey,
        publicKeyHex: "not-a-pubkey",
      }).getPublicKeyHex(),
    ).rejects.toMatchObject({ code: "delegated_private_key_invalid" });

    // Decimal to positive canonical atoms
    expect(decimalToPositiveCanonicalAtoms("12.34")).toBe("123400000000");
    expect(decimalToPositiveCanonicalAtoms(5)).toBe("50000000000");
    expect(decimalToPositiveCanonicalAtoms("1.230000000000", 10)).toBe("12300000000");
    expect(() => decimalToPositiveCanonicalAtoms("1", 11)).toThrow(DelegatedTradingSigningError);
    expect(() => decimalToPositiveCanonicalAtoms("-1")).toThrow(DelegatedTradingSigningError);
    expect(() => decimalToPositiveCanonicalAtoms("0.00000000001")).toThrow(
      DelegatedTradingSigningError,
    );
    expect(() => decimalToPositiveCanonicalAtoms("0")).toThrow(DelegatedTradingSigningError);

    // Invalid canonical intent inputs (covering all validation branches)
    const baseValid = {
      keyId: "k1",
      timestamp: "1760000000000",
      accountId: "acc_1",
      nonce: "n1",
      action: {
        kind: "place_order" as const,
        order: {
          marketId: "CC-USDCx-SPOT",
          side: "buy" as const,
          orderType: "market" as const,
          quantityAtoms: "100",
        },
      },
    };

    const invalidIntents: unknown[] = [
      null,
      [],
      { ...baseValid, extra: 1 },
      { ...baseValid, keyId: 123 },
      { ...baseValid, keyId: "   " },
      { ...baseValid, keyId: "a".repeat(129) },
      { ...baseValid, timestamp: "123" },
      { ...baseValid, accountId: "" },
      { ...baseValid, nonce: "a".repeat(129) },
      { ...baseValid, action: { kind: "withdraw" } },
      {
        ...baseValid,
        action: { kind: "place_order", order: { ...baseValid.action.order, extra: 1 } },
      },
      {
        ...baseValid,
        action: { kind: "place_order", order: { ...baseValid.action.order, side: "hold" } },
      },
      {
        ...baseValid,
        action: { kind: "place_order", order: { ...baseValid.action.order, orderType: "stop" } },
      },
      {
        ...baseValid,
        action: { kind: "place_order", order: { ...baseValid.action.order, quantityAtoms: "0" } },
      },
      {
        ...baseValid,
        action: {
          kind: "place_order",
          order: { ...baseValid.action.order, orderType: "limit" },
        },
      },
      {
        ...baseValid,
        action: {
          kind: "place_order",
          order: { ...baseValid.action.order, timeInForce: "DAY" },
        },
      },
      {
        ...baseValid,
        action: {
          kind: "place_order",
          order: { ...baseValid.action.order, reduceOnly: "yes" },
        },
      },
      {
        ...baseValid,
        action: { kind: "cancel_order", cancel: { marketId: "CC-USDCx-SPOT" } },
      },
      {
        ...baseValid,
        action: { kind: "batch_place_orders", orders: [] },
      },
      {
        ...baseValid,
        action: { kind: "batch_cancel_orders", cancels: [] },
      },
      {
        ...baseValid,
        action: {
          kind: "internal_rebalance",
          organizationId: "org_1",
          motherAccountId: "acc_m",
          subAccountId: "acc_s",
          direction: "sideways",
          asset: "USDCx",
          amountAtoms: "100",
          transferId: "tx_1",
        },
      },
    ];

    for (const bad of invalidIntents) {
      expect(() =>
        buildDelegatedEd25519CanonicalPayload(
          bad as Parameters<typeof buildDelegatedEd25519CanonicalPayload>[0],
        ),
      ).toThrow(DelegatedTradingSigningError);
    }

    // Verification negative cases
    expect(
      await verifyDelegatedEd25519Signature({
        publicKeyHex: "not-hex",
        canonicalPayload: "abc",
        signatureHex: "00".repeat(64),
      }),
    ).toBe(false);
    expect(
      await verifyDelegatedEd25519Signature({
        publicKeyHex: TEST_PUBKEY_HEX,
        canonicalPayload: "abc",
        signatureHex: "00".repeat(64),
      }),
    ).toBe(false);
  });
});
