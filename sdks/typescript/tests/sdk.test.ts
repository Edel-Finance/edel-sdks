import { describe, expect, test } from "bun:test";
import { create, fromBinary, fromJson, toBinary, toJson } from "@bufbuild/protobuf";
import {
  atomsToDecimal,
  DEFAULT_MAX_SLIPPAGE_BPS,
  DEFAULT_QUOTE_TTL_SECONDS,
  DEFAULT_SWAP_ATOM_DECIMALS,
  DEFAULT_SWAP_DECIMALS,
  DEFAULT_SWAP_INTEGRATOR_ALLOWED_ORIGINS,
  decimalToAtoms,
  EdelApiError,
  EdelClient,
  EdelRealtimeClient,
  floorAmountToLotSize,
  floorMaxAmountForPair,
  formatApproximateUsd,
  formatSwapQuoteError,
  generateUuidV4,
  NETWORK_ENDPOINTS,
  normalizeSwapIntegratorAllowedOrigins,
  proto,
  resolveSwapSettlementPartyId,
  SWAP_INTEGRATOR_WILDCARD_ORIGIN,
  type SwapOrder,
  type SwapPair,
  type SwapQuote,
  validateMaxSlippageBps,
  validateSwapAmountForPair,
} from "../src/index.js";

function mockJsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

class FakeWebSocket {
  static readonly CONNECTING = 0;
  static readonly OPEN = 1;
  static readonly CLOSING = 2;
  static readonly CLOSED = 3;
  static instances: FakeWebSocket[] = [];

  readonly url: string;
  readyState = FakeWebSocket.CONNECTING;
  sent: string[] = [];
  private listeners = new Map<string, Set<(event: unknown) => void>>();

  constructor(url: string) {
    this.url = url;
    FakeWebSocket.instances.push(this);
  }

  addEventListener(type: string, listener: (event: unknown) => void): void {
    let set = this.listeners.get(type);
    if (!set) {
      set = new Set();
      this.listeners.set(type, set);
    }
    set.add(listener);
  }

  send(data: string): void {
    this.sent.push(data);
  }

  close(): void {
    this.readyState = FakeWebSocket.CLOSED;
    this.emit("close", {});
  }

  triggerOpen(): void {
    this.readyState = FakeWebSocket.OPEN;
    this.emit("open", {});
  }

  triggerMessage(data: unknown): void {
    this.emit("message", { data: typeof data === "string" ? data : JSON.stringify(data) });
  }

  private emit(type: string, event: unknown): void {
    for (const listener of this.listeners.get(type) ?? []) {
      listener(event);
    }
  }
}

describe("EdelClient core & typed REST methods", () => {
  test("routes MainNet and TestNet endpoints with zero DevNet presets", () => {
    expect(Object.keys(NETWORK_ENDPOINTS).sort()).toEqual(["mainnet", "testnet"]);
    const mainnet = new EdelClient();
    expect(mainnet.baseUrl).toBe("https://mainnet.edel-api.xyz");
    expect(mainnet.realtimeUrl).toBe("wss://realtime-mainnet.edel-api.xyz/streams/v1/ws");

    const testnet = new EdelClient({ network: "testnet" });
    expect(testnet.baseUrl).toBe("https://testnet.edel-api.xyz");
    expect(testnet.realtimeUrl).toBe("wss://realtime-testnet.edel-api.xyz/streams/v1/ws");
  });

  test("injects Bearer auth and Idempotency-Key on writes and preserves key across retries", async () => {
    const calls: Array<{ url: string; headers: Record<string, string>; method: string }> = [];
    let attempt = 0;

    const fakeFetch: typeof fetch = (async (input, init) => {
      attempt += 1;
      const headers = (init?.headers ?? {}) as Record<string, string>;
      calls.push({ url: String(input), headers: { ...headers }, method: init?.method ?? "GET" });
      if (attempt === 1) {
        return mockJsonResponse({ code: "rate_limited", message: "slow down" }, 429);
      }
      return mockJsonResponse({ orderId: "ord_123", status: "quoted" }, 200);
    }) as typeof fetch;

    const client = new EdelClient({
      network: "testnet",
      apiKey: "edel_test_secret",
      retryBaseDelayMs: 1,
      maxRetries: 2,
      fetchImpl: fakeFetch,
    });

    const order = await client.createSwapOrder({
      quoteId: "q_1",
      recipientAddress: "canton::alice",
    });

    expect(order.orderId).toBe("ord_123");
    expect(calls).toHaveLength(2);
    expect(calls[0].headers.Authorization).toBe("Bearer edel_test_secret");
    expect(calls[0].headers["Idempotency-Key"]).toBeTruthy();
    expect(calls[0].headers["Idempotency-Key"]).toBe(calls[1].headers["Idempotency-Key"]);
  });

  test("generates RFC 4122 v4 Idempotency-Key when crypto.randomUUID is unavailable", async () => {
    const uuidV4Pattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
    const originalCryptoDescriptor = Object.getOwnPropertyDescriptor(globalThis, "crypto");
    const realCrypto = globalThis.crypto;

    try {
      // Simulate non-HTTPS browser context where getRandomValues exists but randomUUID is undefined
      Object.defineProperty(globalThis, "crypto", {
        configurable: true,
        writable: true,
        value: {
          getRandomValues: (arr: Uint8Array) => realCrypto.getRandomValues(arr),
        },
      });

      const observedKeys: string[] = [];
      const fakeFetch: typeof fetch = (async (_input, init) => {
        const headers = (init?.headers ?? {}) as Record<string, string>;
        observedKeys.push(headers["Idempotency-Key"] ?? "");
        return mockJsonResponse({ quoteId: "q_http_1", toAmount: "41.80" }, 200);
      }) as typeof fetch;

      const client = new EdelClient({ fetchImpl: fakeFetch });
      await client.getSwapQuote({ fromAsset: "CC", toAsset: "USDCx", fromAmount: "100" });

      expect(observedKeys).toHaveLength(1);
      expect(observedKeys[0]).toMatch(uuidV4Pattern);
      expect(generateUuidV4()).toMatch(uuidV4Pattern);

      // Simulate minimal environment where globalThis.crypto is completely unavailable
      Object.defineProperty(globalThis, "crypto", {
        configurable: true,
        writable: true,
        value: undefined,
      });

      const fallbackId = generateUuidV4();
      expect(fallbackId).toMatch(uuidV4Pattern);
    } finally {
      if (originalCryptoDescriptor) {
        Object.defineProperty(globalThis, "crypto", originalCryptoDescriptor);
      } else {
        Object.defineProperty(globalThis, "crypto", {
          configurable: true,
          writable: true,
          value: realCrypto,
        });
      }
    }
  });

  test("does not retry non-retryable 400 errors and throws EdelApiError", async () => {
    let attempts = 0;
    const fakeFetch: typeof fetch = (async () => {
      attempts += 1;
      return mockJsonResponse({ code: "invalid_amount", message: "Amount below minimum" }, 400);
    }) as typeof fetch;

    const client = new EdelClient({
      retryBaseDelayMs: 1,
      maxRetries: 3,
      fetchImpl: fakeFetch,
    });

    await expect(
      client.getSwapQuote({ fromAsset: "CC", toAsset: "USDCx", fromAmount: "0" }),
    ).rejects.toBeInstanceOf(EdelApiError);
    expect(attempts).toBe(1);
  });

  test("invokes browser fetch without binding this to EdelClient (avoids Illegal invocation)", async () => {
    const originalFetch = globalThis.fetch;

    function strictBrowserFetch(
      this: unknown,
      _input: string | URL | Request,
      _init?: RequestInit,
    ): Promise<Response> {
      if (this !== undefined && this !== globalThis) {
        throw new TypeError("Failed to execute 'fetch' on 'Window': Illegal invocation");
      }
      return Promise.resolve(mockJsonResponse([{ symbol: "CC/USDCx" }]));
    }

    try {
      // Case 1: default globalThis.fetch when fetchImpl is omitted
      globalThis.fetch = strictBrowserFetch as typeof fetch;
      const defaultClient = new EdelClient({ maxRetries: 0 });
      const defaultMarkets = await defaultClient.getMarkets();
      expect(defaultMarkets[0].symbol).toBe("CC/USDCx");

      // Case 2: explicit window.fetch passed via fetchImpl
      const explicitClient = new EdelClient({
        maxRetries: 0,
        fetchImpl: strictBrowserFetch as typeof fetch,
      });
      const explicitMarkets = await explicitClient.getMarkets();
      expect(explicitMarkets[0].symbol).toBe("CC/USDCx");
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  test("typed market and swap methods hit expected v2 paths", async () => {
    const visited: string[] = [];
    const fakeFetch: typeof fetch = (async (input) => {
      const url = String(input);
      visited.push(url);
      if (url.endsWith("/v2/markets")) {
        return mockJsonResponse([{ symbol: "CC/USDCx", base: "CC", quote: "USDCx" }]);
      }
      if (url.endsWith("/v2/tickers")) {
        return mockJsonResponse({ "CC/USDCx": { symbol: "CC/USDCx", last: "0.42" } });
      }
      if (url.includes("/book")) {
        return mockJsonResponse({
          symbol: "CC/USDCx",
          bids: [["0.41", "100"]],
          asks: [["0.43", "80"]],
        });
      }
      if (url.endsWith("/v2/swaps/pairs")) {
        const pairs: SwapPair[] = [
          {
            pairId: "CC-USDCx",
            fromAsset: { symbol: "CC", name: "Canton Coin", decimals: 6, chain: "canton" },
            toAsset: { symbol: "USDCx", name: "USD Coin (Canton)", decimals: 6, chain: "canton" },
            minFromAmount: "10",
            maxFromAmount: "100000",
            active: true,
          },
        ];
        return mockJsonResponse(pairs);
      }
      if (url.endsWith("/v2/swaps/quotes")) {
        const quote: SwapQuote = {
          quoteId: "q_42",
          fromAsset: "CC",
          toAsset: "USDCx",
          fromAmount: "100",
          toAmount: "41.80",
          rate: "0.418",
          minReceived: "41.59",
          priceImpactBps: 12,
          fees: {
            edelRfqFeeAmount: "0.10",
            edelRfqFeeBps: 25,
            networkFeeAmount: "0.02",
            networkFeeAsset: "CC",
            integratorFeeAmount: "0.05",
            integratorFeeBps: 10,
          },
          expiresAtEpochMs: Date.now() + 30_000,
          ttlSeconds: 30,
        };
        return mockJsonResponse(quote);
      }
      if (url.includes("/v2/swaps/orders/ord_42")) {
        const ord: Partial<SwapOrder> = { orderId: "ord_42", status: "settled" };
        return mockJsonResponse(ord);
      }
      return mockJsonResponse({});
    }) as typeof fetch;

    const client = new EdelClient({ fetchImpl: fakeFetch });
    const markets = await client.getMarkets();
    expect(markets[0].symbol).toBe("CC/USDCx");
    const tickers = await client.getTickers();
    expect(tickers).toBeDefined();
    const book = await client.getOrderBook("CC/USDCx", { limit: 10 });
    expect(book.bids[0][0]).toBe("0.41");
    const pairs = await client.getSwapPairs();
    expect(pairs[0].pairId).toBe("CC-USDCx");
    const quote = await client.getSwapQuote({
      fromAsset: "CC",
      toAsset: "USDCx",
      fromAmount: "100",
    });
    expect(quote.quoteId).toBe("q_42");
    const ord = await client.getSwapOrder("ord_42");
    expect(ord.status).toBe("settled");

    expect(visited).toEqual([
      "https://mainnet.edel-api.xyz/v2/markets",
      "https://mainnet.edel-api.xyz/v2/tickers",
      "https://mainnet.edel-api.xyz/v2/markets/CC%2FUSDCx/book?limit=10",
      "https://mainnet.edel-api.xyz/v2/swaps/pairs",
      "https://mainnet.edel-api.xyz/v2/swaps/quotes",
      "https://mainnet.edel-api.xyz/v2/swaps/orders/ord_42",
    ]);
  });

  test("normalizes live /v2/swaps/pairs { pairs } and /v2/swaps/quotes { quote } atom payloads", async () => {
    let sentQuoteBody: Record<string, unknown> | undefined;
    const fakeFetch: typeof fetch = (async (input, init) => {
      const url = String(input);
      if (url.endsWith("/v2/swaps/pairs")) {
        return mockJsonResponse({
          pairs: [
            {
              pairId: "CC/USDCx",
              baseAsset: "CC",
              quoteAsset: "USDCx",
              active: true,
              halted: false,
              minQuantityAtoms: "10000000000",
              maxSellBaseAtoms: "36434270000000000",
              networkFeeAtoms: "15000000000",
            },
          ],
        });
      }
      if (url.endsWith("/v2/swaps/quotes")) {
        sentQuoteBody = JSON.parse(String(init?.body ?? "{}")) as Record<string, unknown>;
        return mockJsonResponse({
          quote: {
            quoteId: "quote_live_1",
            pairId: "CC/USDCx",
            fromAsset: "CC",
            toAsset: "USDCx",
            fromAmountAtoms: "1000000000000",
            toAmountAtoms: "66483375000",
            minAmountOutAtoms: "65818541200",
            maxSlippageBps: 100,
            priceImpactBps: 0,
            estimatedSeconds: 18,
            feeBreakdown: {
              feeAsset: "USDCx",
              spotTakerFeeBps: 2.5,
              rfqFeeBps: 0,
              integratorFeeBps: 10,
              spotTakerFeeAtoms: "16625000",
              rfqFeeAtoms: "0",
              networkFeeAtoms: "0",
              integratorFeeAtoms: "66500000",
              totalFeeAtoms: "83125000",
            },
            expiresAtEpochMs: 1_800_000_020_000,
            ttlMs: 20_000,
          },
        });
      }
      return mockJsonResponse({});
    }) as typeof fetch;

    const client = new EdelClient({ fetchImpl: fakeFetch });
    const pairs = await client.getSwapPairs();
    expect(pairs).toHaveLength(1);
    expect(pairs[0].fromAsset.symbol).toBe("CC");
    expect(pairs[0].fromAsset.decimals).toBe(10);
    expect(pairs[0].toAsset.symbol).toBe("USDCx");
    expect(pairs[0].toAsset.decimals).toBe(10);
    expect(pairs[0].minFromAmount).toBe("1");
    expect(pairs[0].minQuantityAtoms).toBe("10000000000");
    expect(pairs[0].networkFeeAtoms).toBe("15000000000");
    expect(pairs[0].networkFeeAsset).toBe("USDCx");

    const quote = await client.getSwapQuote({
      fromAsset: "CC",
      toAsset: "USDCx",
      fromAmount: "100",
      maxSlippageBps: 100,
      integratorId: "edel-storybook",
      integratorFeeBps: 10,
    });
    expect(sentQuoteBody).toEqual({
      fromAsset: "CC",
      toAsset: "USDCx",
      amountAtoms: "1000000000000",
      maxSlippageBps: 100,
      integratorId: "edel-storybook",
      integratorFeeBps: 10,
    });
    expect(quote.quoteId).toBe("quote_live_1");
    expect(quote.fromAmount).toBe("100");
    expect(quote.toAmount).toBe("6.6483375");
    expect(quote.minReceived).toBe("6.58185412");
    expect(quote.fees.edelRfqFeeBps).toBe(2.5);
    expect(quote.fees.edelRfqFeeAmount).toBe("0.0016625");
    expect(quote.fees.integratorFeeBps).toBe(10);
    expect(quote.fees.integratorFeeAmount).toBe("0.00665");
    expect(quote.fees.networkFeeAmount).toBe("0");
    expect(quote.fees.networkFeeAsset).toBe("USDCx");
    expect(quote.ttlSeconds).toBe(20);
  });

  test("hardened swap RFQ defaults maxSlippageBps to 100 (1.0%), validates 1..5000, and supports submit + earnings", async () => {
    expect(DEFAULT_MAX_SLIPPAGE_BPS).toBe(100);
    expect(DEFAULT_QUOTE_TTL_SECONDS).toBe(20);
    expect(validateMaxSlippageBps(undefined)).toBe(100);
    expect(validateMaxSlippageBps(1)).toBe(1);
    expect(validateMaxSlippageBps(5000)).toBe(5000);
    expect(() => validateMaxSlippageBps(0)).toThrow(RangeError);
    expect(() => validateMaxSlippageBps(5001)).toThrow(RangeError);

    const requests: Array<{
      url: string;
      method: string;
      body?: Record<string, unknown>;
      idem?: string;
    }> = [];
    const fakeFetch: typeof fetch = (async (input, init) => {
      const url = String(input);
      const method = init?.method ?? "GET";
      const headers = (init?.headers ?? {}) as Record<string, string>;
      const body = init?.body
        ? (JSON.parse(String(init.body)) as Record<string, unknown>)
        : undefined;
      requests.push({ url, method, body, idem: headers["Idempotency-Key"] });

      if (url.endsWith("/v2/swaps/quotes")) {
        const quote: SwapQuote = {
          quoteId: "q_hardened_1",
          fromAsset: "CC",
          toAsset: "USDCx",
          fromAmount: "100",
          toAmount: "41.80",
          rate: "0.418",
          minReceived: "41.38",
          minAmountOutAtoms: "41382000",
          maxSlippageBps: Number(body?.maxSlippageBps ?? 100),
          priceImpactBps: 14,
          estimatedSeconds: 8,
          fees: {
            edelRfqFeeAmount: "0.10",
            edelRfqFeeBps: 25,
            networkFeeAmount: "0.02",
            networkFeeAsset: "CC",
            integratorFeeAmount: "0.04",
            integratorFeeBps: 10,
          },
          expiresAtEpochMs: Date.now() + 20_000,
          ttlSeconds: 20,
        };
        return mockJsonResponse(quote);
      }

      if (url.endsWith("/v2/swaps/orders/swap_99/submit")) {
        return mockJsonResponse({
          orderId: "swap_99",
          swapId: "swap_99",
          status: "locked",
          txHash: "0xabc123",
        });
      }

      if (url.includes("/v2/swaps/earnings")) {
        return mockJsonResponse({
          integratorId: "supernova",
          totalFeesUsd: "1250.40",
          totalVolumeUsd: "500160.00",
          swapCount: 88,
          assets: [{ asset: "USDCx", earnedAtoms: "1250400000" }],
        });
      }

      return mockJsonResponse({});
    }) as typeof fetch;

    const client = new EdelClient({ fetchImpl: fakeFetch });

    const quote = await client.getSwapQuote({
      fromAsset: "CC",
      toAsset: "USDCx",
      fromAmount: "100",
    });
    expect(quote.maxSlippageBps).toBe(100);
    expect(quote.minAmountOutAtoms).toBe("41382000");
    expect(quote.priceImpactBps).toBe(14);
    expect(quote.estimatedSeconds).toBe(8);
    expect(quote.ttlSeconds).toBe(20);
    expect(requests[0].body?.maxSlippageBps).toBe(100);

    const submitted = await client.submitSwapOrder("swap_99", {
      userAllocationContractIds: ["cid_alloc_1"],
      userAllocationExpiresAtEpochMs: 1_760_000_000_000,
    });
    expect(submitted.swapId).toBe("swap_99");
    expect(submitted.status).toBe("locked");
    expect(requests[1].url).toBe("https://mainnet.edel-api.xyz/v2/swaps/orders/swap_99/submit");
    expect(requests[1].method).toBe("POST");
    expect(requests[1].idem).toBeTruthy();
    expect(Object.keys(requests[1].body ?? {}).sort()).toEqual([
      "userAllocationContractIds",
      "userAllocationExpiresAtEpochMs",
    ]);

    const earnings = await client.getSwapEarnings({
      integratorId: "supernova",
      asset: "USDCx",
    });
    expect(earnings.integratorId).toBe("supernova");
    expect(earnings.swapCount).toBe(88);
    expect(requests[2].url).toBe(
      "https://mainnet.edel-api.xyz/v2/swaps/earnings?integratorId=supernova&asset=USDCx",
    );
  });
});

describe("EdelRealtimeClient", () => {
  test("connects, subscribes, receives swap status updates, and auto-reconnects with resubscribe", async () => {
    FakeWebSocket.instances = [];
    const rt = new EdelRealtimeClient({
      url: "wss://realtime-testnet.edel-api.xyz/streams/v1/ws",
      ticket: "tk_abc",
      heartbeatIntervalMs: 50_000,
      reconnectDelayMs: 10,
      webSocketImpl: FakeWebSocket as unknown as typeof WebSocket,
    });

    const statuses: string[] = [];
    rt.subscribeSwapOrder("ord_99", (ev) => statuses.push(ev.status));
    rt.connect();

    expect(FakeWebSocket.instances).toHaveLength(1);
    const firstWs = FakeWebSocket.instances[0];
    expect(firstWs.url).toBe("wss://realtime-testnet.edel-api.xyz/streams/v1/ws?ticket=tk_abc");

    firstWs.triggerOpen();
    expect(firstWs.sent).toHaveLength(1);
    const subFrame = JSON.parse(firstWs.sent[0]);
    expect(subFrame.version).toBe("realtime-subscribe/v1");
    expect(subFrame.type).toBeUndefined();
    expect(typeof subFrame.requestId).toBe("string");
    expect(subFrame.channel).toBe("swap.order");
    expect(subFrame.orderId).toBe("ord_99");
    expect(subFrame.request_id).toBeUndefined();
    expect(subFrame.order_id).toBeUndefined();

    firstWs.triggerMessage({
      type: "data",
      channel: "swap.order",
      payload: { orderId: "ord_99", status: "locked", updatedAtEpochMs: 1700000000000 },
    });
    expect(statuses).toEqual(["locked"]);

    // Simulate unexpected drop -> should reconnect and resubscribe
    firstWs.close();
    await new Promise((r) => setTimeout(r, 25));
    expect(FakeWebSocket.instances).toHaveLength(2);
    const secondWs = FakeWebSocket.instances[1];
    secondWs.triggerOpen();
    expect(secondWs.sent).toHaveLength(1);
    const resubFrame = JSON.parse(secondWs.sent[0]);
    expect(resubFrame.version).toBe("realtime-subscribe/v1");
    expect(resubFrame.orderId).toBe("ord_99");

    // Verify real market.book subscribe wire payload
    const bookUnsub = rt.subscribe({ channel: "market.book", marketId: "CC-USDCx-SPOT" });
    const bookFrame = JSON.parse(secondWs.sent[1]);
    expect(bookFrame.version).toBe("realtime-subscribe/v1");
    expect(bookFrame.type).toBeUndefined();
    expect(typeof bookFrame.requestId).toBe("string");
    expect(bookFrame.channel).toBe("market.book");
    expect(bookFrame.marketId).toBe("CC-USDCx-SPOT");
    expect(bookFrame.market_id).toBeUndefined();
    expect(bookFrame.accountId).toBeUndefined();
    expect(bookFrame.orderId).toBeUndefined();
    bookUnsub();

    rt.close();
  });
});

describe("Generated Protobuf bindings (contracts/realtime-streams.proto)", () => {
  test("binary and canonical JSON round-trip for RealtimeStreamServerMessage", () => {
    const msg = create(proto.RealtimeStreamServerMessageSchema, {
      message: {
        case: "data",
        value: create(proto.RealtimeStreamDataMessageSchema, {
          version: "realtime-contract/v1",
          messageId: "msg-1",
          type: "data",
          channel: "market.book",
          sequence: 42n,
          occurredAtEpochMs: 1733350000000n,
          visibility: "public",
          marketId: "CC-USDCx",
          payload: {
            case: "marketBook",
            value: create(proto.RealtimeMarketBookPayloadSchema, {
              marketId: "CC-USDCx",
              snapshotSequence: 42n,
              bids: [
                create(proto.RealtimeMarketBookPayload_RealtimeMarketBookPayloadBidsItemSchema, {
                  priceAtoms: "420000",
                  price: "0.42",
                  sizeAtoms: "100000000",
                  size: "100.0",
                }),
              ],
              asks: [
                create(proto.RealtimeMarketBookPayload_RealtimeMarketBookPayloadAsksItemSchema, {
                  priceAtoms: "430000",
                  price: "0.43",
                  sizeAtoms: "50000000",
                  size: "50.0",
                }),
              ],
            }),
          },
        }),
      },
    });

    const bytes = toBinary(proto.RealtimeStreamServerMessageSchema, msg);
    expect(bytes.byteLength).toBeGreaterThan(20);

    const decoded = fromBinary(proto.RealtimeStreamServerMessageSchema, bytes);
    expect(decoded.message.case).toBe("data");
    if (decoded.message.case === "data") {
      expect(decoded.message.value.sequence).toBe(42n);
      expect(decoded.message.value.payload.case).toBe("marketBook");
      if (decoded.message.value.payload.case === "marketBook") {
        expect(decoded.message.value.payload.value.bids[0].price).toBe("0.42");
        expect(decoded.message.value.payload.value.asks[0].size).toBe("50.0");
      }
    }

    const json = toJson(proto.RealtimeStreamServerMessageSchema, msg);
    const fromJsonDecoded = fromJson(proto.RealtimeStreamServerMessageSchema, json);
    expect(fromJsonDecoded.message.case).toBe("data");
  });

  test("createSwapOrder and submitSwapOrder send exact strict backend REST keys and unwrap backend SwapOrder", async () => {
    const allowedCreateKeys = new Set([
      "quoteId",
      "idempotencyKey",
      "senderPartyId",
      "receiverPartyId",
      "maxSlippageBps",
      "minAmountOutAtoms",
      "integratorId",
    ]);
    const allowedSubmitKeys = new Set([
      "userAllocationContractIds",
      "userAllocationExpiresAtEpochMs",
      "maxSlippageBps",
      "minAmountOutAtoms",
    ]);
    const captured: Array<{
      url: string;
      headers: Record<string, string>;
      body: Record<string, unknown>;
    }> = [];

    const fakeFetch: typeof fetch = (async (input, init) => {
      const url = String(input);
      const headers = (init?.headers ?? {}) as Record<string, string>;
      const body = JSON.parse(String(init?.body ?? "{}")) as Record<string, unknown>;
      captured.push({ url, headers, body });

      if (url.endsWith("/v2/swaps/orders")) {
        return mockJsonResponse(
          {
            replayed: false,
            order: {
              swapId: "swap_strict_1",
              quoteId: body.quoteId,
              idempotencyKey: body.idempotencyKey,
              status: "awaiting_lock",
              pairId: "CC/USDCx",
              spotMarketId: "CC-USDCx",
              side: "sell",
              fromAsset: "CC",
              toAsset: "USDCx",
              fromAmountAtoms: "1000000000000",
              toAmountAtoms: "418000000000",
              minAmountOutAtoms: "413820000000",
              maxSlippageBps: 100,
              worstFillPriceAtoms: "4138200000",
              priceImpactBps: 12,
              estimatedSeconds: 18,
              feeBreakdown: {
                spotTakerFeeBps: 2.5,
                spotTakerFeeAtoms: "104500000",
                rfqFeeBps: 25,
                rfqFeeAtoms: "1045000000",
                networkFeeAtoms: "15000000000",
                integratorFeeBps: 10,
                integratorFeeAtoms: "418000000",
                feeAsset: "USDCx",
              },
              senderPartyId: body.senderPartyId,
              receiverPartyId: body.receiverPartyId ?? body.senderPartyId,
              integratorId: body.integratorId ?? null,
              allocationInstructions: {
                standardVersion: "v2",
                interfaceId: "splice-api-token-allocation-v1",
                sender: { owner: String(body.senderPartyId), provider: null, id: "" },
                receiver: { owner: "canton::edel-vault", provider: null, id: "" },
                asset: "CC",
                amountAtoms: "1000000000000",
                lockExpiresAtEpochMs: 1_760_000_300_000,
                memo: "swap_strict_1",
              },
              filledAmountOutAtoms: null,
              settlementTxId: null,
              unwindTxId: null,
              failureReason: null,
              createdAtEpochMs: 1_760_000_000_000,
              updatedAtEpochMs: 1_760_000_000_000,
              expiresAtEpochMs: 1_760_000_300_000,
            },
          },
          200,
        );
      }

      return mockJsonResponse(
        {
          order: {
            swapId: "swap_strict_1",
            quoteId: "q_strict_1",
            idempotencyKey: "idem_1",
            status: "settled",
            pairId: "CC/USDCx",
            spotMarketId: "CC-USDCx",
            side: "sell",
            fromAsset: "CC",
            toAsset: "USDCx",
            fromAmountAtoms: "1000000000000",
            toAmountAtoms: "418000000000",
            minAmountOutAtoms: "413820000000",
            maxSlippageBps: 100,
            worstFillPriceAtoms: "4138200000",
            priceImpactBps: 12,
            estimatedSeconds: 18,
            feeBreakdown: {
              spotTakerFeeBps: 2.5,
              spotTakerFeeAtoms: "104500000",
              rfqFeeBps: 25,
              rfqFeeAtoms: "1045000000",
              networkFeeAtoms: "15000000000",
              integratorFeeBps: 10,
              integratorFeeAtoms: "418000000",
              feeAsset: "USDCx",
            },
            senderPartyId: "canton::alice",
            receiverPartyId: "canton::bob",
            integratorId: "supernova",
            allocationInstructions: {
              standardVersion: "v2",
              interfaceId: "splice-api-token-allocation-v1",
              sender: { owner: "canton::alice", provider: null, id: "" },
              receiver: { owner: "canton::edel-vault", provider: null, id: "" },
              asset: "CC",
              amountAtoms: "1000000000000",
              lockExpiresAtEpochMs: 1_760_000_300_000,
              memo: "swap_strict_1",
            },
            filledAmountOutAtoms: "418000000000",
            settlementTxId: "tx_settle_1",
            unwindTxId: null,
            failureReason: null,
            createdAtEpochMs: 1_760_000_000_000,
            updatedAtEpochMs: 1_760_000_010_000,
            expiresAtEpochMs: 1_760_000_300_000,
          },
          settlementTxId: "tx_settle_1",
          circuitBreakerTripped: false,
        },
        200,
      );
    }) as typeof fetch;

    const client = new EdelClient({ fetchImpl: fakeFetch });
    const senderParty = `alice::1220${"a".repeat(64)}`;
    const receiverParty = `bob::1220${"b".repeat(64)}`;

    // 1) Custom receiver + deprecated fields (must be stripped) + auto idempotencyKey
    const created = await client.createSwapOrder({
      quoteId: "q_strict_1",
      senderPartyId: senderParty,
      recipientAddress: "legacy::ignored",
      receiverPartyId: receiverParty,
      refundAddress: "canton::refund",
      clientOrderId: "cli_1",
      minAmountOutAtoms: "4138200000",
      integratorId: "supernova",
    });

    expect(created.orderId).toBe("swap_strict_1");
    expect(created.swapId).toBe("swap_strict_1");
    expect(created.fromAmount).toBe("100");
    expect(created.toAmount).toBe("41.8");
    expect(created.minReceived).toBe("41.382");
    expect(created.allocationInstructions?.lockExpiresAtEpochMs).toBe(1_760_000_300_000);
    expect(created.expiresAtEpochMs).toBe(1_760_000_300_000);

    const firstBody = captured[0].body;
    for (const key of Object.keys(firstBody)) {
      expect(allowedCreateKeys.has(key)).toBe(true);
    }
    expect("recipientAddress" in firstBody).toBe(false);
    expect("refundAddress" in firstBody).toBe(false);
    expect("clientOrderId" in firstBody).toBe(false);
    expect(firstBody.senderPartyId).toBe(senderParty);
    expect(firstBody.receiverPartyId).toBe(receiverParty);
    expect(typeof firstBody.idempotencyKey).toBe("string");
    expect(String(firstBody.idempotencyKey)).toMatch(/^[A-Za-z0-9._:-]+$/);
    expect(captured[0].headers["Idempotency-Key"]).toBe(firstBody.idempotencyKey);

    // 2) Legacy recipientAddress fallback + receiverPartyId equal to senderPartyId omitted
    await client.createSwapOrder({
      quoteId: "q_strict_2",
      recipientAddress: senderParty,
      receiverPartyId: senderParty,
    });
    const secondBody = captured[1].body;
    expect(secondBody.senderPartyId).toBe(senderParty);
    expect("recipientAddress" in secondBody).toBe(false);
    expect("receiverPartyId" in secondBody).toBe(false);

    // 3) Blank receiverPartyId omitted
    await client.createSwapOrder({
      quoteId: "q_strict_3",
      senderPartyId: senderParty,
      receiverPartyId: "   ",
    });
    expect("receiverPartyId" in captured[2].body).toBe(false);

    // 4) Strict submitSwapOrder payload strips any extra runtime keys
    const submitted = await client.submitSwapOrder("swap_strict_1", {
      userAllocationContractIds: ["cid_1", "  ", "cid_2"],
      userAllocationExpiresAtEpochMs: 1_760_000_300_000,
      maxSlippageBps: 150,
      minAmountOutAtoms: "4138200000",
      ...({ senderAddress: "canton::evil", txHash: "0xold" } as Record<string, unknown>),
    } as unknown as Parameters<EdelClient["submitSwapOrder"]>[1]);

    const submitBody = captured[3].body;
    for (const key of Object.keys(submitBody)) {
      expect(allowedSubmitKeys.has(key)).toBe(true);
    }
    expect(submitBody).toEqual({
      userAllocationContractIds: ["cid_1", "cid_2"],
      userAllocationExpiresAtEpochMs: 1_760_000_300_000,
      maxSlippageBps: 150,
      minAmountOutAtoms: "4138200000",
    });
    expect(submitted.orderId).toBe("swap_strict_1");
    expect(submitted.status).toBe("settled");
    expect(submitted.settlementTxHash).toBe("tx_settle_1");
  });

  test("preserves lotSizeAtoms in normalizeSwapPair and exposes reusable USD/lot-size/min-fee helpers", async () => {
    const fakeFetch: typeof fetch = (async () =>
      mockJsonResponse({
        pairs: [
          {
            pairId: "CC/USDCx",
            baseAsset: "CC",
            quoteAsset: "USDCx",
            active: true,
            halted: false,
            minQuantityAtoms: "10000000000",
            lotSizeAtoms: "10000000000",
            maxSellBaseAtoms: "36434270000000000",
            networkFeeAtoms: "15000000000",
          },
        ],
      })) as typeof fetch;

    const client = new EdelClient({ fetchImpl: fakeFetch });
    const pairs = await client.getSwapPairs();
    expect(pairs[0].lotSizeAtoms).toBe("10000000000");
    expect(pairs[0].networkFeeAtoms).toBe("15000000000");

    // USD formatting
    expect(formatApproximateUsd(0.71)).toBe("~$0.71");
    expect(formatApproximateUsd(128.02)).toBe("~$128.02");
    expect(formatApproximateUsd(0.002)).toBe("<$0.01");
    expect(formatApproximateUsd(0)).toBeNull();

    // Lot-size flooring (10 Canton decimals default + explicit override)
    expect(floorAmountToLotSize("57.46", "10000000000")).toBe("57");
    expect(floorAmountToLotSize("57.46", "100000000", 8)).toBe("57");
    expect(floorMaxAmountForPair(pairs, "CC", "USDCx", "57.46")).toBe("57");
    expect(floorMaxAmountForPair(pairs, "USDCx", "CC", "57.46")).toBe("57.46");

    // Lot-size validation
    expect(
      validateSwapAmountForPair(pairs, "CC", "USDCx", "10.5", { fromAssetPriceInFeeAsset: 0.071 }),
    ).toBe("Amount must be a multiple of 1 CC.");

    // Minimum network-fee validation with live price
    expect(
      validateSwapAmountForPair(pairs, "CC", "USDCx", "10", { fromAssetPriceInFeeAsset: 0.071 }),
    ).toBe("Minimum swap amount must exceed the ~1.50 USDCx network fee (at least ~22 CC).");
    expect(
      validateSwapAmountForPair(pairs, "CC", "USDCx", "22", { fromAssetPriceInFeeAsset: 0.071 }),
    ).toBeNull();

    // Translating generic backend swap_invalid_amount error with and without live price
    const genericApiErr = new EdelApiError(
      400,
      "swap_invalid_amount",
      "Swap amount does not satisfy pair lot size, minimum size, or fee requirements.",
    );
    expect(formatSwapQuoteError(genericApiErr, pairs, "CC", "USDCx", "10")).toBe(
      "Minimum swap amount must exceed the ~1.50 USDCx network fee.",
    );
    expect(
      formatSwapQuoteError(genericApiErr, pairs, "CC", "USDCx", "10", {
        fromAssetPriceInFeeAsset: 0.071,
      }),
    ).toBe("Minimum swap amount must exceed the ~1.50 USDCx network fee (at least ~22 CC).");
  });

  test("businessId maps to integratorId on the wire and takes precedence over deprecated integratorId", async () => {
    const requests: Array<{ url: string; body?: Record<string, unknown> }> = [];
    const fakeFetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      const parsedBody =
        typeof init?.body === "string"
          ? (JSON.parse(init.body) as Record<string, unknown>)
          : undefined;
      requests.push({ url, body: parsedBody });

      if (url.endsWith("/v2/swaps/quotes")) {
        return mockJsonResponse({
          quoteId: "q_biz_1",
          fromAsset: "CC",
          toAsset: "USDCx",
          amountInAtoms: "10000000000",
          expectedAmountOutAtoms: "4180000000",
          minAmountOutAtoms: "4138200000",
          effectiveRate: "0.418",
          maxSlippageBps: 100,
          priceImpactBps: 5,
          quotedAtEpochMs: 1_760_000_000_000,
          expiresAtEpochMs: 1_760_000_020_000,
          feeBreakdown: {
            edelRfqFeeBps: 25,
            edelRfqFeeAtoms: "10450000",
            integratorFeeBps: 0,
            integratorFeeAtoms: "0",
            networkFeeAsset: "USDCx",
            networkFeeAtoms: "0",
          },
        });
      }
      if (url.endsWith("/v2/swaps/orders")) {
        return mockJsonResponse({
          swap: {
            swapId: "swap_biz_1",
            quoteId: "q_biz_1",
            status: "awaiting_lock",
            fromAsset: "CC",
            toAsset: "USDCx",
            amountInAtoms: "10000000000",
            expectedAmountOutAtoms: "4180000000",
            minAmountOutAtoms: "4138200000",
            maxSlippageBps: 100,
            integratorId: parsedBody?.integratorId ?? null,
            feeBreakdown: {
              edelRfqFeeBps: 25,
              edelRfqFeeAtoms: "10450000",
              integratorFeeBps: 0,
              integratorFeeAtoms: "0",
              networkFeeAsset: "USDCx",
              networkFeeAtoms: "0",
            },
            createdAtEpochMs: 1_760_000_000_000,
            updatedAtEpochMs: 1_760_000_000_000,
            expiresAtEpochMs: 1_760_000_020_000,
          },
        });
      }
      return mockJsonResponse({ integratorId: "edel-internal", swapCount: 3 });
    }) as typeof fetch;

    const client = new EdelClient({ fetchImpl: fakeFetch });

    // 1) businessId alone on getSwapQuote
    await client.getSwapQuote({
      fromAsset: "CC",
      toAsset: "USDCx",
      fromAmount: "100",
      businessId: "edel-internal",
    });
    expect(requests[0].body?.integratorId).toBe("edel-internal");
    expect("businessId" in (requests[0].body ?? {})).toBe(false);

    // 2) businessId takes precedence over integratorId on getSwapQuote
    await client.getSwapQuote({
      fromAsset: "CC",
      toAsset: "USDCx",
      fromAmount: "100",
      businessId: "edel-internal",
      integratorId: "legacy-partner",
    });
    expect(requests[1].body?.integratorId).toBe("edel-internal");
    expect("businessId" in (requests[1].body ?? {})).toBe(false);

    // 3) Legacy integratorId still works on getSwapQuote
    await client.getSwapQuote({
      fromAsset: "CC",
      toAsset: "USDCx",
      fromAmount: "100",
      integratorId: "legacy-partner",
    });
    expect(requests[2].body?.integratorId).toBe("legacy-partner");

    // 4) businessId takes precedence over integratorId on createSwapOrder
    await client.createSwapOrder({
      quoteId: "q_biz_1",
      senderPartyId: `alice::1220${"a".repeat(64)}`,
      businessId: "edel-internal",
      integratorId: "legacy-partner",
    });
    expect(requests[3].body?.integratorId).toBe("edel-internal");
    expect("businessId" in (requests[3].body ?? {})).toBe(false);

    // 5) businessId on getSwapEarnings maps to integratorId query param and takes precedence
    await client.getSwapEarnings({
      businessId: "edel-internal",
      integratorId: "legacy-partner",
      asset: "USDCx",
    });
    expect(requests[4].url).toBe(
      "https://mainnet.edel-api.xyz/v2/swaps/earnings?integratorId=edel-internal&asset=USDCx",
    );
  });

  test("unwrapSwapOrder forwards instrumentId, decimals, amountDecimal, and synchronizerId and prepareSwapPreapproval calls POST /v2/swaps/preapprovals/prepare", async () => {
    const requests: Array<{ url: string; method: string; body?: Record<string, unknown> }> = [];
    const fakeFetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      const method = init?.method ?? "GET";
      const body =
        typeof init?.body === "string"
          ? (JSON.parse(init.body) as Record<string, unknown>)
          : undefined;
      requests.push({ url, method, body });

      if (url.endsWith("/v2/swaps/orders")) {
        return mockJsonResponse({
          order: {
            swapId: "swap_inst_1",
            quoteId: "q_inst_1",
            status: "awaiting_lock",
            fromAsset: "USDCx",
            toAsset: "CC",
            fromAmountAtoms: "2500000000",
            toAmountAtoms: "15000000000",
            minAmountOutAtoms: "14850000000",
            feeBreakdown: {
              spotTakerFeeBps: 10,
              spotTakerFeeAtoms: "15000000",
              rfqFeeBps: 0,
              rfqFeeAtoms: "0",
              networkFeeAtoms: "0",
              feeAsset: "CC",
            },
            createdAtEpochMs: 1_760_000_000_000,
            updatedAtEpochMs: 1_760_000_000_000,
            expiresAtEpochMs: 1_760_000_020_000,
          },
          allocationInstructions: {
            standardVersion: "v2",
            interfaceId: "Splice.Api.Token.TransferInstructionV1:TransferFactory",
            sender: { owner: "alice::1220aaa", provider: null, id: "alice::1220aaa" },
            receiver: { owner: "vault::1220bbb", provider: null, id: "vault::1220bbb" },
            asset: "USDCx",
            amountAtoms: "2500000000",
            lockExpiresAtEpochMs: 1_760_000_300_000,
            memo: "edel-swap:swap_inst_1",
            instrumentId: {
              admin: "Circle::1220usdcxadmin",
              id: "USDCx",
            },
            decimals: 6,
            amountDecimal: "25.000000",
            synchronizerId: "global-domain::1220sync",
          },
        });
      }

      if (url.endsWith("/v2/swaps/preapprovals/prepare")) {
        return mockJsonResponse({
          supported: true,
          alreadyPreapproved: false,
          asset: "USDCx",
          partyId: "alice::1220aaa",
          transactionPayload: {
            commands: [{ CreateCommand: { templateId: "Splice.AmuletRules:TransferPreapproval" } }],
            disclosedContracts: [{ contractId: "00disc1" }],
            actAs: ["alice::1220aaa"],
            synchronizerId: "global-domain::1220sync",
          },
          instructions: null,
        });
      }

      return mockJsonResponse({});
    }) as typeof fetch;

    const client = new EdelClient({ fetchImpl: fakeFetch });

    const order = await client.createSwapOrder({
      quoteId: "q_inst_1",
      senderPartyId: "alice::1220aaa",
    });
    expect(order.allocationInstructions?.instrumentId).toEqual({
      admin: "Circle::1220usdcxadmin",
      id: "USDCx",
    });
    expect(order.allocationInstructions?.decimals).toBe(6);
    expect(order.allocationInstructions?.amountDecimal).toBe("25.000000");
    expect(order.allocationInstructions?.synchronizerId).toBe("global-domain::1220sync");

    const preapproval = await client.prepareSwapPreapproval({
      partyId: "alice::1220aaa",
      asset: "USDCx",
      businessId: "edel-internal",
    });
    expect(requests[1].url).toBe("https://mainnet.edel-api.xyz/v2/swaps/preapprovals/prepare");
    expect(requests[1].method).toBe("POST");
    expect(requests[1].body).toEqual({
      partyId: "alice::1220aaa",
      asset: "USDCx",
      integratorId: "edel-internal",
    });
    expect(preapproval.supported).toBe(true);
    expect(preapproval.transactionPayload?.commands).toHaveLength(1);
    expect(preapproval.transactionPayload?.synchronizerId).toBe("global-domain::1220sync");
  });

  test("uses 10 Canton decimals (10^10) by default for swap atom conversions and respects explicit API decimals", async () => {
    expect(DEFAULT_SWAP_ATOM_DECIMALS).toBe(10);
    expect(DEFAULT_SWAP_DECIMALS).toBe(10);
    expect(decimalToAtoms("100")).toBe("1000000000000");
    expect(atomsToDecimal("10000000000")).toBe("1");
    expect(atomsToDecimal("1000000000000")).toBe("100");

    let capturedQuoteBody: Record<string, unknown> | undefined;
    const fakeFetch: typeof fetch = (async (input, init) => {
      const url = String(input);
      if (url.endsWith("/v2/swaps/pairs")) {
        return mockJsonResponse({
          pairs: [
            {
              pairId: "EDELx/USDCx",
              baseAsset: "EDELx",
              quoteAsset: "USDCx",
              minQuantityAtoms: "10000000000",
              maxSellBaseAtoms: "100000000000000",
            },
            {
              pairId: "CUSTOM/USDCx",
              baseAsset: "CUSTOM",
              quoteAsset: "USDCx",
              baseDecimals: 6,
              quoteDecimals: 10,
              minQuantityAtoms: "1000000",
              maxSellBaseAtoms: "500000000",
            },
          ],
        });
      }
      capturedQuoteBody = JSON.parse(String(init?.body ?? "{}")) as Record<string, unknown>;
      return mockJsonResponse({
        quote: {
          quoteId: "q_10dec",
          fromAsset: "USDCx",
          toAsset: "EDELx",
          fromAmountAtoms: "1000000000000",
          toAmountAtoms: "10000000000",
          minAmountOutAtoms: "9900000000",
          maxSlippageBps: 100,
          priceImpactBps: 0,
          feeBreakdown: {
            feeAsset: "USDCx",
            spotTakerFeeAtoms: "10000000000",
            rfqFeeAtoms: "0",
            networkFeeAtoms: "10000000000",
            integratorFeeAtoms: "0",
          },
          expiresAtEpochMs: 1_800_000_020_000,
          ttlMs: 20_000,
        },
      });
    }) as typeof fetch;

    const client = new EdelClient({ fetchImpl: fakeFetch });
    const pairs = await client.getSwapPairs();
    expect(pairs[0].fromAsset.decimals).toBe(10);
    expect(pairs[0].toAsset.decimals).toBe(10);
    expect(pairs[0].minFromAmount).toBe("1");
    expect(pairs[1].fromAsset.decimals).toBe(6);
    expect(pairs[1].toAsset.decimals).toBe(10);
    expect(pairs[1].minFromAmount).toBe("1");

    const quote = await client.getSwapQuote({
      fromAsset: "USDCx",
      toAsset: "EDELx",
      fromAmount: "100",
    });
    expect(capturedQuoteBody?.amountAtoms).toBe("1000000000000");
    expect(quote.fromAmount).toBe("100");
    expect(quote.toAmount).toBe("1");
    expect(quote.minReceived).toBe("0.99");
    expect(quote.fees.edelRfqFeeAmount).toBe("1");
    expect(quote.fees.networkFeeAmount).toBe("1");
  });

  test("supports swap history auth challenge, verify, and listSwapOrders with partyId and historyToken", async () => {
    const calls: Array<{
      url: string;
      method: string;
      headers: Record<string, string>;
      body?: Record<string, unknown>;
    }> = [];

    const fakeFetch: typeof fetch = (async (input, init) => {
      const url = String(input);
      const method = init?.method ?? "GET";
      const headers = (init?.headers ?? {}) as Record<string, string>;
      const body = init?.body
        ? (JSON.parse(String(init.body)) as Record<string, unknown>)
        : undefined;
      calls.push({ url, method, headers, body });

      if (url.endsWith("/v2/swaps/history/challenge")) {
        return mockJsonResponse({
          challengeToken: "chal_tok_123",
          message: "Sign in to Edel Swap History",
          expiresAtEpochMs: 1_800_000_300_000,
        });
      }
      if (url.endsWith("/v2/swaps/history/verify")) {
        return mockJsonResponse({
          token: "hist_tok_456",
          partyId: "alice::1220abcd",
          expiresAtEpochMs: 1_800_600_000_000,
        });
      }
      return mockJsonResponse({
        orders: [
          {
            swapId: "swap_hist_1",
            quoteId: "q_hist_1",
            status: "settled",
            fromAsset: "CC",
            toAsset: "USDCx",
            fromAmountAtoms: "100000000000",
            toAmountAtoms: "42000000000",
            minAmountOutAtoms: "41500000000",
            maxSlippageBps: 100,
            priceImpactBps: 5,
            senderPartyId: "alice::1220abcd",
            receiverPartyId: "alice::1220abcd",
            feeBreakdown: {
              spotTakerFeeAtoms: "0",
              rfqFeeAtoms: "0",
              networkFeeAtoms: "0",
              integratorFeeAtoms: "0",
              feeAsset: "USDCx",
            },
            createdAtEpochMs: 1_800_000_000_000,
            updatedAtEpochMs: 1_800_000_010_000,
            expiresAtEpochMs: 1_800_000_300_000,
          },
        ],
        accruedIntegratorFeeAtoms: "500000000",
      });
    }) as typeof fetch;

    const client = new EdelClient({ fetchImpl: fakeFetch });

    const challenge = await client.createSwapHistoryChallenge({
      partyId: "  alice::1220abcd  ",
    });
    expect(challenge).toEqual({
      challengeToken: "chal_tok_123",
      message: "Sign in to Edel Swap History",
      expiresAtEpochMs: 1_800_000_300_000,
    });
    expect(calls[0].method).toBe("POST");
    expect(calls[0].url).toBe("https://mainnet.edel-api.xyz/v2/swaps/history/challenge");
    expect(calls[0].body).toEqual({ partyId: "alice::1220abcd" });

    const verified = await client.verifySwapHistoryChallenge({
      partyId: " alice::1220abcd ",
      publicKey: " pub_hex ",
      signature: " sig_hex ",
      challengeToken: " chal_tok_123 ",
    });
    expect(verified).toEqual({
      token: "hist_tok_456",
      partyId: "alice::1220abcd",
      expiresAtEpochMs: 1_800_600_000_000,
    });
    expect(calls[1].method).toBe("POST");
    expect(calls[1].url).toBe("https://mainnet.edel-api.xyz/v2/swaps/history/verify");
    expect(calls[1].body).toEqual({
      partyId: "alice::1220abcd",
      publicKey: "pub_hex",
      signature: "sig_hex",
      challengeToken: "chal_tok_123",
    });

    const listed = await client.listSwapOrders({
      partyId: " alice::1220abcd ",
      status: "settled",
      limit: 25,
      businessId: "partner-1",
      historyToken: " hist_tok_456 ",
    });
    expect(listed.accruedIntegratorFeeAtoms).toBe("500000000");
    expect(listed.orders).toHaveLength(1);
    expect(listed.orders[0].orderId).toBe("swap_hist_1");
    expect(listed.orders[0].fromAmount).toBe("10");
    expect(listed.orders[0].toAmount).toBe("4.2");
    expect(calls[2].method).toBe("GET");
    expect(calls[2].url).toBe(
      "https://mainnet.edel-api.xyz/v2/swaps/orders?integratorId=partner-1&partyId=alice%3A%3A1220abcd&status=settled&limit=25",
    );
    expect(calls[2].headers["X-Edel-Swap-History-Token"]).toBe("hist_tok_456");

    await client.listSwapOrders({ partyId: "alice::1220abcd" }, { historyToken: "opt_tok_789" });
    expect(calls[3].headers["X-Edel-Swap-History-Token"]).toBe("opt_tok_789");
  });

  test("unwrapSwapOrder prefers filledAmountOutAtoms over toAmountAtoms when present and falls back when null or absent", async () => {
    const fakeFetch = (async (input: string | URL | Request) => {
      const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
      if (url.endsWith("/v2/swaps/orders/swap_settled_fill")) {
        return mockJsonResponse({
          order: {
            swapId: "swap_settled_fill",
            quoteId: "q_1",
            status: "settled",
            fromAsset: "CC",
            toAsset: "USDCx",
            fromAmountAtoms: "1000000000000",
            toAmountAtoms: "418000000000",
            filledAmountOutAtoms: "421500000000",
            minAmountOutAtoms: "413820000000",
            feeBreakdown: {
              rfqFeeBps: 25,
              rfqFeeAtoms: "1045000000",
              networkFeeAtoms: "15000000000",
              integratorFeeBps: 0,
              integratorFeeAtoms: "0",
              feeAsset: "USDCx",
            },
            createdAtEpochMs: 1_800_000_000_000,
            updatedAtEpochMs: 1_800_000_010_000,
            expiresAtEpochMs: 1_800_000_300_000,
          },
        });
      }
      if (url.endsWith("/v2/swaps/orders/swap_null_fill")) {
        return mockJsonResponse({
          order: {
            swapId: "swap_null_fill",
            quoteId: "q_2",
            status: "awaiting_lock",
            fromAsset: "CC",
            toAsset: "USDCx",
            fromAmountAtoms: "1000000000000",
            toAmountAtoms: "418000000000",
            filledAmountOutAtoms: null,
            minAmountOutAtoms: "413820000000",
            feeBreakdown: {
              rfqFeeBps: 25,
              rfqFeeAtoms: "1045000000",
              networkFeeAtoms: "15000000000",
              integratorFeeBps: 0,
              integratorFeeAtoms: "0",
              feeAsset: "USDCx",
            },
            createdAtEpochMs: 1_800_000_000_000,
            updatedAtEpochMs: 1_800_000_000_000,
            expiresAtEpochMs: 1_800_000_300_000,
          },
        });
      }
      return mockJsonResponse({
        order: {
          swapId: "swap_absent_fill",
          quoteId: "q_3",
          status: "quoted",
          fromAsset: "CC",
          toAsset: "USDCx",
          fromAmountAtoms: "1000000000000",
          toAmountAtoms: "418000000000",
          minAmountOutAtoms: "413820000000",
          feeBreakdown: {
            rfqFeeBps: 25,
            rfqFeeAtoms: "1045000000",
            networkFeeAtoms: "15000000000",
            integratorFeeBps: 0,
            integratorFeeAtoms: "0",
            feeAsset: "USDCx",
          },
          createdAtEpochMs: 1_800_000_000_000,
          updatedAtEpochMs: 1_800_000_000_000,
          expiresAtEpochMs: 1_800_000_300_000,
        },
      });
    }) as typeof fetch;

    const client = new EdelClient({ fetchImpl: fakeFetch });

    const settledOrder = await client.getSwapOrder("swap_settled_fill");
    expect(settledOrder.toAmount).toBe("42.15");

    const nullFillOrder = await client.getSwapOrder("swap_null_fill");
    expect(nullFillOrder.toAmount).toBe("41.8");

    const absentFillOrder = await client.getSwapOrder("swap_absent_fill");
    expect(absentFillOrder.toAmount).toBe("41.8");
  });

  test("preserves 2-hop route array in normalizeSwapQuote", async () => {
    const fakeFetch: typeof fetch = (async () =>
      mockJsonResponse({
        quote: {
          quoteId: "q_2hop_1",
          fromAsset: "CC",
          toAsset: "ANTe",
          fromAmountAtoms: "1000000000000",
          toAmountAtoms: "250000000000",
          minAmountOutAtoms: "247500000000",
          priceImpactBps: 18,
          ttlMs: 20_000,
          route: ["CC", "USDCx", "ANTe"],
          feeBreakdown: {
            spotTakerFeeBps: 10,
            spotTakerFeeAtoms: "250000000",
            rfqFeeBps: 15,
            rfqFeeAtoms: "375000000",
            networkFeeAtoms: "1000000000",
            integratorFeeBps: 0,
            integratorFeeAtoms: "0",
            feeAsset: "ANTe",
          },
          expiresAtEpochMs: 1_800_000_020_000,
        },
      })) as typeof fetch;

    const client = new EdelClient({ fetchImpl: fakeFetch });
    const quote = await client.getSwapQuote({
      fromAsset: "CC",
      toAsset: "ANTe",
      fromAmount: "100",
    });

    expect(quote.quoteId).toBe("q_2hop_1");
    expect(quote.fromAsset).toBe("CC");
    expect(quote.toAsset).toBe("ANTe");
    expect(quote.route).toEqual(["CC", "USDCx", "ANTe"]);
  });

  test("forwards senderPartyId and recipientPartyId on getSwapQuote and normalizes preapproval fields and fee breakdown", async () => {
    const capturedBodies: Array<Record<string, unknown>> = [];
    const senderParty = `alice::1220${"a".repeat(64)}`;
    const externalParty = `bob::1220${"b".repeat(64)}`;

    const fakeFetch: typeof fetch = (async (input, init) => {
      const url = String(input);
      const body = init?.body
        ? (JSON.parse(String(init.body)) as Record<string, unknown>)
        : undefined;
      if (body) capturedBodies.push(body);

      if (url.endsWith("/v2/swaps/quotes")) {
        const isExternal = body?.recipientPartyId === externalParty;
        return mockJsonResponse({
          quote: {
            quoteId: isExternal ? "q_ext_missing" : "q_self_missing",
            fromAsset: "USDCx",
            toAsset: "QQQe",
            fromAmountAtoms: "1000000000000",
            toAmountAtoms: "19900000000",
            minAmountOutAtoms: "19701000000",
            maxSlippageBps: 100,
            priceImpactBps: 5,
            estimatedSeconds: 18,
            recipientPreapprovalStatus: "missing",
            preapprovalRequired: true,
            toInstrumentId: {
              admin: `registry::1220${"9".repeat(64)}`,
              id: "QQQe",
            },
            feeBreakdown: {
              feeAsset: "USDCx",
              spotTakerFeeBps: 10,
              rfqFeeBps: 0,
              integratorFeeBps: 0,
              spotTakerFeeAtoms: "1000000000",
              rfqFeeAtoms: "0",
              networkFeeAtoms: isExternal ? "150000000" : "300000000",
              preapprovalNetworkFeeAtoms: isExternal ? "0" : "150000000",
              integratorFeeAtoms: "0",
              totalFeeAtoms: isExternal ? "1150000000" : "1300000000",
            },
            expiresAtEpochMs: 1_800_000_020_000,
            ttlMs: 20_000,
          },
        });
      }

      if (url.endsWith("/v2/swaps/orders/swap_pre_1")) {
        return mockJsonResponse({
          order: {
            swapId: "swap_pre_1",
            quoteId: "q_self_missing",
            status: "settled",
            fromAsset: "USDCx",
            toAsset: "QQQe",
            fromAmountAtoms: "1000000000000",
            toAmountAtoms: "19900000000",
            filledAmountOutAtoms: "19900000000",
            minAmountOutAtoms: "19701000000",
            feeBreakdown: {
              feeAsset: "USDCx",
              spotTakerFeeBps: 10,
              spotTakerFeeAtoms: "1000000000",
              rfqFeeBps: 0,
              rfqFeeAtoms: "0",
              networkFeeAtoms: "300000000",
              preapprovalNetworkFeeAtoms: "150000000",
              integratorFeeBps: 0,
              integratorFeeAtoms: "0",
            },
            createdAtEpochMs: 1_800_000_000_000,
            updatedAtEpochMs: 1_800_000_010_000,
            expiresAtEpochMs: 1_800_000_300_000,
          },
        });
      }

      if (url.endsWith("/v2/swaps/preapprovals/prepare")) {
        return mockJsonResponse({
          supported: true,
          alreadyActive: true,
          transactionPayload: null,
          instructions: null,
        });
      }

      return mockJsonResponse({});
    }) as typeof fetch;

    const client = new EdelClient({ fetchImpl: fakeFetch });

    const selfQuote = await client.getSwapQuote({
      fromAsset: "USDCx",
      toAsset: "QQQe",
      fromAmount: "100",
      senderPartyId: `  ${senderParty}  `,
      recipientPartyId: `  ${senderParty}  `,
    });
    expect(capturedBodies[0]).toMatchObject({
      fromAsset: "USDCx",
      toAsset: "QQQe",
      senderPartyId: senderParty,
      recipientPartyId: senderParty,
    });
    expect(selfQuote.recipientPreapprovalStatus).toBe("missing");
    expect(selfQuote.preapprovalRequired).toBe(true);
    expect(selfQuote.toInstrumentId).toEqual({
      admin: `registry::1220${"9".repeat(64)}`,
      id: "QQQe",
    });
    expect(selfQuote.fees.networkFeeAmount).toBe("0.03");
    expect(selfQuote.fees.preapprovalNetworkFeeAtoms).toBe("150000000");
    expect(selfQuote.fees.preapprovalNetworkFeeAmount).toBe("0.015");

    const externalQuote = await client.getSwapQuote({
      fromAsset: "USDCx",
      toAsset: "QQQe",
      fromAmount: "100",
      senderPartyId: senderParty,
      recipientPartyId: externalParty,
    });
    expect(capturedBodies[1]).toMatchObject({
      senderPartyId: senderParty,
      recipientPartyId: externalParty,
    });
    expect(externalQuote.recipientPreapprovalStatus).toBe("missing");
    expect(externalQuote.preapprovalRequired).toBe(true);
    expect(externalQuote.fees.networkFeeAmount).toBe("0.015");
    expect(externalQuote.fees.preapprovalNetworkFeeAtoms).toBe("0");
    expect(externalQuote.fees.preapprovalNetworkFeeAmount).toBe("0");

    // Blank party IDs are omitted from wire payload
    await client.getSwapQuote({
      fromAsset: "USDCx",
      toAsset: "QQQe",
      fromAmount: "100",
      senderPartyId: "   ",
      recipientPartyId: "",
    });
    expect(capturedBodies[2].senderPartyId).toBeUndefined();
    expect(capturedBodies[2].recipientPartyId).toBeUndefined();

    const order = await client.getSwapOrder("swap_pre_1");
    expect(order.fees.networkFeeAmount).toBe("0.03");
    expect(order.fees.preapprovalNetworkFeeAtoms).toBe("150000000");
    expect(order.fees.preapprovalNetworkFeeAmount).toBe("0.015");

    const prepared = await client.prepareSwapPreapproval({
      partyId: senderParty,
      asset: "QQQe",
    });
    expect(prepared.alreadyActive).toBe(true);
    expect(prepared.alreadyPreapproved).toBe(true);
  });

  test("auto-resolves Edel RFQ settlementPartyId across resolveSwapSettlementPartyId and unwrapSwapOrder", async () => {
    expect(resolveSwapSettlementPartyId(null)).toBeUndefined();
    expect(resolveSwapSettlementPartyId(undefined)).toBeUndefined();
    expect(resolveSwapSettlementPartyId({})).toBeUndefined();
    expect(
      resolveSwapSettlementPartyId({
        settlementPartyId: "  edel::explicit-settlement  ",
        allocationInstructions: {
          standardVersion: "v2",
          interfaceId: "iface",
          sender: { owner: "alice::1", provider: null, id: "alice::1" },
          receiver: { owner: "edel::owner", provider: null, id: "edel::id" },
          asset: "CC",
          amountAtoms: "10000000000",
          lockExpiresAtEpochMs: 1_800_000_000_000,
          memo: "m",
        },
        depositAddress: "edel::deposit",
      }),
    ).toBe("edel::explicit-settlement");
    expect(
      resolveSwapSettlementPartyId({
        settlementPartyId: "   ",
        allocationInstructions: {
          standardVersion: "v2",
          interfaceId: "iface",
          sender: { owner: "alice::1", provider: null, id: "alice::1" },
          receiver: { owner: "  edel::owner  ", provider: null, id: "edel::id" },
          asset: "CC",
          amountAtoms: "10000000000",
          lockExpiresAtEpochMs: 1_800_000_000_000,
          memo: "m",
        },
      }),
    ).toBe("edel::owner");
    expect(
      resolveSwapSettlementPartyId({
        allocationInstructions: {
          standardVersion: "v2",
          interfaceId: "iface",
          sender: { owner: "alice::1", provider: null, id: "alice::1" },
          receiver: { owner: null, provider: null, id: "  edel::id  " },
          asset: "CC",
          amountAtoms: "10000000000",
          lockExpiresAtEpochMs: 1_800_000_000_000,
          memo: "m",
        },
      }),
    ).toBe("edel::id");
    expect(resolveSwapSettlementPartyId({ depositAddress: "  edel::deposit  " })).toBe(
      "edel::deposit",
    );

    const fakeFetch: typeof fetch = (async (input) => {
      const url = String(input);
      if (url.endsWith("/v2/swaps/orders/raw_envelope")) {
        return mockJsonResponse({
          order: {
            swapId: "raw_envelope",
            quoteId: "q_1",
            status: "awaiting_lock",
            fromAsset: "CC",
            toAsset: "USDCx",
            fromAmountAtoms: "100000000000",
            toAmountAtoms: "42000000000",
            allocationInstructions: {
              standardVersion: "v2",
              interfaceId: "splice-api-token-allocation-v1",
              sender: { owner: "alice::1220aaa", provider: null, id: "" },
              receiver: {
                owner: "edel-rfq::1220mainnet",
                provider: null,
                id: "edel-rfq::fallback",
              },
              asset: "CC",
              amountAtoms: "100000000000",
              lockExpiresAtEpochMs: 1_800_000_300_000,
              memo: "raw_envelope",
            },
            feeBreakdown: {
              spotTakerFeeAtoms: "0",
              rfqFeeAtoms: "0",
              networkFeeAtoms: "0",
              integratorFeeAtoms: "0",
              feeAsset: "USDCx",
            },
            createdAtEpochMs: 1_800_000_000_000,
            updatedAtEpochMs: 1_800_000_000_000,
            expiresAtEpochMs: 1_800_000_300_000,
          },
        });
      }
      if (url.endsWith("/v2/swaps/orders/normalized_mock")) {
        return mockJsonResponse({
          orderId: "normalized_mock",
          quoteId: "q_2",
          status: "awaiting_lock",
          fromAsset: "CC",
          toAsset: "USDCx",
          fromAmount: "10",
          toAmount: "4.2",
          minReceived: "4.15",
          allocationInstructions: {
            standardVersion: "v2",
            interfaceId: "splice-api-token-allocation-v1",
            sender: { owner: "alice::1220aaa", provider: null, id: "" },
            receiver: { owner: null, provider: null, id: "edel-rfq::1220testnet" },
            asset: "CC",
            amountAtoms: "100000000000",
            lockExpiresAtEpochMs: 1_800_000_300_000,
            memo: "normalized_mock",
          },
          fees: {
            edelRfqFeeAmount: "0",
            edelRfqFeeBps: 0,
            networkFeeAmount: "0",
            networkFeeAsset: "USDCx",
            integratorFeeAmount: "0",
            integratorFeeBps: 0,
          },
          createdAtEpochMs: 1_800_000_000_000,
          updatedAtEpochMs: 1_800_000_000_000,
          expiresAtEpochMs: 1_800_000_300_000,
        });
      }
      return mockJsonResponse({
        order: {
          swapId: "explicit_deposit",
          quoteId: "q_3",
          status: "awaiting_lock",
          fromAsset: "CC",
          toAsset: "USDCx",
          fromAmountAtoms: "100000000000",
          toAmountAtoms: "42000000000",
          depositAddress: "edel-deposit::1220custom",
          allocationInstructions: {
            standardVersion: "v2",
            interfaceId: "splice-api-token-allocation-v1",
            sender: { owner: "alice::1220aaa", provider: null, id: "" },
            receiver: { owner: "edel-rfq::1220primary", provider: null, id: "" },
            asset: "CC",
            amountAtoms: "100000000000",
            lockExpiresAtEpochMs: 1_800_000_300_000,
            memo: "explicit_deposit",
          },
          feeBreakdown: {
            spotTakerFeeAtoms: "0",
            rfqFeeAtoms: "0",
            networkFeeAtoms: "0",
            integratorFeeAtoms: "0",
            feeAsset: "USDCx",
          },
          createdAtEpochMs: 1_800_000_000_000,
          updatedAtEpochMs: 1_800_000_000_000,
          expiresAtEpochMs: 1_800_000_300_000,
        },
      });
    }) as typeof fetch;

    const client = new EdelClient({ fetchImpl: fakeFetch });

    const rawOrder = await client.getSwapOrder("raw_envelope");
    expect(rawOrder.settlementPartyId).toBe("edel-rfq::1220mainnet");
    expect(rawOrder.depositAddress).toBe("edel-rfq::1220mainnet");

    const normalizedOrder = await client.getSwapOrder("normalized_mock");
    expect(normalizedOrder.settlementPartyId).toBe("edel-rfq::1220testnet");
    expect(normalizedOrder.depositAddress).toBe("edel-rfq::1220testnet");

    const explicitDepositOrder = await client.getSwapOrder("explicit_deposit");
    expect(explicitDepositOrder.settlementPartyId).toBe("edel-rfq::1220primary");
    expect(explicitDepositOrder.depositAddress).toBe("edel-deposit::1220custom");
  });

  test("normalizes partner Swaps allowedOrigins to wildcard '*' by default and supports organization Swaps settings CRUD", async () => {
    expect(SWAP_INTEGRATOR_WILDCARD_ORIGIN).toBe("*");
    expect(DEFAULT_SWAP_INTEGRATOR_ALLOWED_ORIGINS).toEqual(["*"]);
    expect(normalizeSwapIntegratorAllowedOrigins()).toEqual(["*"]);
    expect(normalizeSwapIntegratorAllowedOrigins(undefined)).toEqual(["*"]);
    expect(normalizeSwapIntegratorAllowedOrigins([])).toEqual(["*"]);
    expect(normalizeSwapIntegratorAllowedOrigins(["  ", ""])).toEqual(["*"]);
    expect(normalizeSwapIntegratorAllowedOrigins(["*"])).toEqual(["*"]);
    expect(normalizeSwapIntegratorAllowedOrigins(["https://partner.example", " * "])).toEqual([
      "*",
    ]);
    expect(
      normalizeSwapIntegratorAllowedOrigins([
        " https://app.partner.example ",
        "https://swap.partner.example",
        "https://app.partner.example",
        "   ",
      ]),
    ).toEqual(["https://app.partner.example", "https://swap.partner.example"]);

    const calls: Array<{
      url: string;
      method: string;
      headers: Record<string, string>;
      body?: Record<string, unknown>;
    }> = [];

    const fakeFetch: typeof fetch = (async (input, init) => {
      const url = String(input);
      const method = init?.method ?? "GET";
      const headers = (init?.headers ?? {}) as Record<string, string>;
      const body = init?.body
        ? (JSON.parse(String(init.body)) as Record<string, unknown>)
        : undefined;
      calls.push({ url, method, headers, body });

      if (method === "GET") {
        return mockJsonResponse({
          organizationId: "org/lattice-1",
          integratorId: "lattice",
          integratorFeeBps: 25,
          beneficiaryPartyId: "lattice::1220treasury",
          allowedOrigins: ["*"],
          configured: true,
        });
      }
      return mockJsonResponse({
        organizationId: "org/lattice-1",
        integratorId: body?.integratorId ?? "lattice",
        integratorFeeBps: body?.integratorFeeBps,
        beneficiaryPartyId: body?.beneficiaryPartyId ?? null,
        allowedOrigins: body?.allowedOrigins ?? ["*"],
        configured: true,
      });
    }) as typeof fetch;

    const client = new EdelClient({ apiKey: "org_secret", fetchImpl: fakeFetch });

    const current = await client.getOrganizationSwapsSettings("org/lattice-1");
    expect(current.integratorFeeBps).toBe(25);
    expect(current.beneficiaryPartyId).toBe("lattice::1220treasury");
    expect(current.allowedOrigins).toEqual(["*"]);
    expect(calls[0].method).toBe("GET");
    expect(calls[0].url).toBe(
      "https://mainnet.edel-api.xyz/v2/organizations/org%2Flattice-1/swaps/settings",
    );

    // 1) Omitting allowedOrigins automatically sends ["*"]
    const omittedOrigins = await client.updateOrganizationSwapsSettings(
      "org/lattice-1",
      {
        integratorFeeBps: 30,
        beneficiaryPartyId: "  lattice::1220treasury  ",
      },
      "idem_swaps_settings_1",
    );
    expect(omittedOrigins.allowedOrigins).toEqual(["*"]);
    expect(calls[1].method).toBe("PUT");
    expect(calls[1].url).toBe(
      "https://mainnet.edel-api.xyz/v2/organizations/org%2Flattice-1/swaps/settings",
    );
    expect(calls[1].headers["Idempotency-Key"]).toBe("idem_swaps_settings_1");
    expect(calls[1].body).toEqual({
      integratorFeeBps: 30,
      beneficiaryPartyId: "lattice::1220treasury",
      allowedOrigins: ["*"],
    });

    // 2) Empty allowedOrigins [] automatically sends ["*"] and null beneficiaryPartyId is preserved
    await client.updateOrganizationSwapsSettings("org/lattice-1", {
      integratorFeeBps: 0,
      beneficiaryPartyId: null,
      allowedOrigins: [],
    });
    expect(calls[2].body).toEqual({
      integratorFeeBps: 0,
      beneficiaryPartyId: null,
      allowedOrigins: ["*"],
    });

    // 3) Explicit origin list is trimmed, deduplicated, and preserved alongside optional integratorId
    const explicit = await client.updateOrganizationSwapsSettings("org/lattice-1", {
      integratorFeeBps: 15,
      beneficiaryPartyId: "lattice::1220payout",
      allowedOrigins: [
        " https://app.lattice.xyz ",
        "https://app.lattice.xyz",
        "http://localhost:3000",
      ],
      integratorId: " lattice-bot ",
    });
    expect(explicit.allowedOrigins).toEqual(["https://app.lattice.xyz", "http://localhost:3000"]);
    expect(calls[3].body).toEqual({
      integratorFeeBps: 15,
      beneficiaryPartyId: "lattice::1220payout",
      allowedOrigins: ["https://app.lattice.xyz", "http://localhost:3000"],
      integratorId: "lattice-bot",
    });
  });
});
