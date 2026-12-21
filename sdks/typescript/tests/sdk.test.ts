import { describe, expect, test } from "bun:test";
import { create, fromBinary, fromJson, toBinary, toJson } from "@bufbuild/protobuf";
import sample from "../../fixtures/pre-ipo.json" with { type: "json" };
import {
  atomsToDecimal,
  DEFAULT_MAX_SLIPPAGE_BPS,
  DEFAULT_QUOTE_TTL_SECONDS,
  DEFAULT_SWAP_ATOM_DECIMALS,
  DEFAULT_SWAP_DECIMALS,
  decimalToAtoms,
  EdelApiError,
  EdelClient,
  EdelRealtimeClient,
  estimateSwapUsdAmounts,
  extractSpotUsdPrices,
  floorAmountToLotSize,
  floorMaxAmountForPair,
  formatApproximateUsd,
  formatSwapQuoteError,
  formatTotalSwapFees,
  generateUuidV4,
  NETWORK_ENDPOINTS,
  normalizeSwapSettlementMode,
  proto,
  resolveSwapBusinessId,
  SWAP_SETTLEMENT_MODES,
  type SwapOrder,
  type SwapPair,
  type SwapQuote,
  summarizeSwapFees,
  validateMaxSlippageBps,
  validateSwapAmountForPair,
  validateSwapSettlementMode,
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

describe("Pre-IPO campaigns and referrals", () => {
  const { preIpoCampaignId: id } = sample.campaign;
  const { amountAtoms } = sample.receipt;
  const base = "/v2/pre-ipo/campaigns";
  const key = "persisted-deposit-key";

  for (const persona of ["app", "trader", "organization"]) {
    test(`${persona} uses exact atoms, stable retries and scoped referral reads`, async () => {
      const accountId = persona === "organization" ? "sub/investor+1" : undefined;
      const responses = [
        mockJsonResponse([sample.campaign]),
        mockJsonResponse(sample.campaign),
        mockJsonResponse({ code: "pre_ipo_unavailable" }, 503),
        mockJsonResponse(sample.receipt, 201),
        mockJsonResponse([sample.allocation]),
        mockJsonResponse(sample.summary),
        mockJsonResponse(sample.accruals),
      ];
      const requests: Request[] = [];
      const client = new EdelClient({
        network: "testnet",
        ...(persona === "app" ? { bearerToken: persona } : { apiKey: persona }),
        retryBaseDelayMs: 0,
        maxRetries: 1,
        fetchImpl: (async (input, init) => {
          requests.push(new Request(input, init));
          return responses.shift();
        }) as typeof fetch,
      });
      expect(await client.listPreIpoCampaigns()).toEqual([sample.campaign]);
      expect(await client.getPreIpoCampaign(id)).toEqual(sample.campaign);
      expect(await client.depositPreIpoCampaign(id, { amountAtoms, accountId }, key)).toEqual(
        sample.receipt,
      );
      expect(await client.getPreIpoAllocations(accountId)).toEqual([sample.allocation]);
      expect(await client.getReferralSummary(accountId)).toEqual(sample.summary);
      expect(await client.getReferralAccruals(accountId)).toEqual(sample.accruals);
      const detail = `${base}/${id}`;
      expect(requests.map((req) => new URL(req.url).pathname)).toEqual([
        base,
        detail,
        `${detail}/deposits`,
        `${detail}/deposits`,
        "/v2/pre-ipo/allocations",
        "/v2/referrals/summary",
        "/v2/referrals/accruals",
      ]);
      for (const [index, req] of requests.entries()) {
        expect(req.headers.get("Authorization")).toBe(`Bearer ${persona}`);
        expect(new URL(req.url).searchParams.get("accountId")).toBe(
          index >= 4 ? (accountId ?? null) : null,
        );
        if (index === 2 || index === 3) {
          expect(req.method).toBe("POST");
          expect(req.headers.get("Idempotency-Key")).toBe(key);
          expect(await req.json()).toStrictEqual(
            accountId ? { amountAtoms, accountId } : { amountAtoms },
          );
        } else {
          expect(req.method).toBe("GET");
        }
      }
    });
  }

  test("keeps a pending receipt and a definitive refusal distinct", async () => {
    let attempts = 0;
    const client = new EdelClient({
      fetchImpl: (async () => {
        if (++attempts === 1)
          return mockJsonResponse({ ...sample.receipt, status: "pending" }, 201);
        return mockJsonResponse({ code: "pre_ipo_idempotency_conflict", message: "Conflict" }, 409);
      }) as typeof fetch,
    });
    expect((await client.depositPreIpoCampaign(id, { amountAtoms }, key)).status).toBe("pending");
    await expect(client.depositPreIpoCampaign(id, { amountAtoms: "1" }, key)).rejects.toMatchObject(
      {
        status: 409,
        code: "pre_ipo_idempotency_conflict",
      },
    );
    expect(attempts).toBe(2);
  });

  test("invalid inputs never reach the network", () => {
    let attempts = 0;
    const client = new EdelClient({
      fetchImpl: (async () => {
        attempts++;
        return mockJsonResponse({});
      }) as typeof fetch,
    });
    for (const invalid of [
      "0",
      "00",
      "-1",
      "1.1",
      "10e2",
      "1".repeat(39),
      1 as unknown as string,
    ]) {
      expect(() => client.depositPreIpoCampaign(id, { amountAtoms: invalid }, key)).toThrow(
        "amountAtoms",
      );
    }
    for (const invalid of ["", " ", "line\nbreak", "α", "a".repeat(129)]) {
      expect(() => client.depositPreIpoCampaign(id, { amountAtoms }, invalid)).toThrow(
        "idempotencyKey",
      );
      expect(() =>
        client.depositPreIpoCampaign(id, { amountAtoms, accountId: invalid }, key),
      ).toThrow("accountId");
      expect(() => client.getPreIpoAllocations(invalid)).toThrow("accountId");
      expect(() => client.getReferralAccruals(invalid)).toThrow("accountId");
      expect(() => client.getReferralSummary(invalid)).toThrow("accountId");
    }
    expect(() => client.getPreIpoCampaign("..")).toThrow("preIpoCampaignId");
    expect(attempts).toBe(0);
  });

  test("only delivers matching WS data and waits for each account binding", () => {
    const realtime = new EdelRealtimeClient({
      url: "wss://example.test/streams/v1/ws",
      webSocketImpl: FakeWebSocket as unknown as typeof WebSocket,
    });
    const campaigns: unknown[] = [];
    const allocations: unknown[] = [];
    const stopPublic = realtime.subscribePreIpoCampaign(id, (event, sequence) =>
      campaigns.push([sequence, event]),
    );
    const stopPrivate = realtime.subscribePreIpoAllocation(
      "mine",
      (event, sequence) => allocations.push([sequence, event]),
      41,
    );
    for (const cursor of [-1, 0, 0.1, Number.MAX_SAFE_INTEGER + 1]) {
      expect(() => realtime.subscribePreIpoCampaign(id, () => {}, cursor)).toThrow("fromSequence");
    }
    expect(() => realtime.subscribePreIpoAllocation("mine", () => {}, 23)).toThrow("cursor");
    expect(() => realtime.authenticate("ticket")).toThrow("connected");
    expect(() => realtime.subscribePreIpoCampaign("*", () => {})).toThrow("preIpoCampaignId");
    realtime.connect();
    const socket = FakeWebSocket.instances.at(-1) as FakeWebSocket;
    socket.triggerOpen();
    expect(socket.sent).toHaveLength(1);
    expect(JSON.parse(socket.sent[0])).toMatchObject({
      version: "realtime-subscribe/v1",
      channel: "pre_ipo.campaign",
      marketId: id,
    });
    expect(() => realtime.authenticate(" ")).toThrow("ticket");
    realtime.authenticate("fresh");
    expect(JSON.parse(socket.sent[1])).toEqual({ op: "auth", ticket: "fresh" });
    const data = { version: "realtime-stream/v1", type: "data", sequence: 41 };
    const campaign = {
      ...data,
      channel: "pre_ipo.campaign",
      marketId: id,
      visibility: "public",
      payload: sample.campaignUpdate,
    };
    const allocation = {
      ...data,
      channel: "pre_ipo.allocation",
      accountId: "mine",
      visibility: "private",
      payload: sample.allocation,
    };
    const ready = { op: "auth_ok", accountId: "mine" };
    socket.triggerMessage({ op: "auth_ok", accountId: "other" });
    socket.triggerMessage(allocation);
    expect(socket.sent).toHaveLength(2);
    socket.triggerMessage(ready);
    socket.triggerMessage(ready);
    expect(socket.sent).toHaveLength(3);
    expect(JSON.parse(socket.sent[2])).toMatchObject({
      version: "realtime-subscribe/v1",
      channel: "pre_ipo.allocation",
      accountId: "mine",
      fromSequence: 41,
    });
    for (const frame of [
      null,
      "ping",
      { ...campaign, sequence: 0 },
      { ...campaign, sequence: "41" },
      { ...campaign, payload: { ...sample.campaignUpdate, status: "draft" } },
      { ...campaign, marketId: "other" },
      { ...campaign, payload: null },
      { ...campaign, payload: { ...sample.campaignUpdate, participantCount: -1 } },
      {
        ...campaign,
        payload: { ...sample.campaignUpdate, preIpoCampaignId: id.replace("1111", "2222") },
      },
      { ...allocation, accountId: "other" },
      { ...allocation, visibility: "public" },
      { ...allocation, type: "subscribed" },
      { ...allocation, payload: { ...sample.allocation, status: "bogus" } },
      { ...allocation, payload: { ...sample.allocation, purchaseFeeAtoms: 0 } },
    ])
      socket.triggerMessage(frame);
    const observed: number[] = [];
    const releaseSecond = realtime.subscribePreIpoCampaign(id, (_, seq) => observed.push(seq));
    socket.triggerMessage(campaign);
    releaseSecond();
    releaseSecond();
    expect(observed).toEqual([41]);
    expect(socket.sent).toHaveLength(3);
    socket.triggerMessage(allocation);
    socket.triggerMessage({ op: "private_subscriptions_dropped" });
    socket.triggerMessage(allocation);
    expect(campaigns).toEqual([[41, sample.campaignUpdate]]);
    expect(allocations).toEqual([[41, sample.allocation]]);
    socket.triggerMessage({ ...campaign, sequence: 44 });
    expect(observed).toEqual([41]);
    socket.triggerMessage(ready);
    expect(socket.sent).toHaveLength(4);
    socket.close();
    realtime.connect();
    const next = FakeWebSocket.instances.at(-1) as FakeWebSocket;
    next.triggerOpen();
    socket.triggerMessage(ready);
    expect(next.sent).toHaveLength(1);
    next.triggerMessage(ready);
    expect(next.sent).toHaveLength(2);
    expect(next.sent.map((raw) => JSON.parse(raw).fromSequence)).toEqual([42, 42]);
    stopPublic();
    stopPrivate();
    expect(next.sent).toHaveLength(2);
    next.triggerMessage(campaign);
    next.triggerMessage(allocation);
    expect(allocations).toHaveLength(1);
    expect(campaigns).toHaveLength(2);
    realtime.close();
  });
});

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
  test("Pre-IPO oneof fields 48 and 49 round-trip exact amounts and preserve finality", () => {
    const schema = proto.RealtimeStreamDataMessageSchema;
    for (const [field, payload, tag] of [
      ["preIpoCampaign", { ...sample.campaignUpdate, participantCount: "2" }, 0x82],
      ["preIpoAllocation", sample.allocation, 0x8a],
    ] as const) {
      const frame = fromJson(schema, { [field]: payload });
      const wire = toBinary(schema, frame);
      expect([...wire.slice(0, 2)]).toEqual([tag, 0x03]);
      const decoded = fromBinary(schema, wire);
      expect(decoded.payload.case).toBe(field);
      expect(toJson(schema, decoded)).toEqual({ [field]: payload });
    }
  });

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

  test("normalizes quote and order feeBreakdown using feeAsset symbol and decimals instead of toAsset", async () => {
    const responses: Record<string, unknown> = {
      "USDCx->NVDAe": {
        quote: {
          quoteId: "q_buy_nvda_diff_dec",
          fromAsset: "USDCx",
          toAsset: "NVDAe",
          fromDecimals: 10,
          toDecimals: 6,
          fromAmountAtoms: "10000000000000",
          toAmountAtoms: "7867000",
          minAmountOutAtoms: "7788330",
          maxSlippageBps: 100,
          priceImpactBps: 171,
          estimatedSeconds: 18,
          feeBreakdown: {
            feeAsset: "USDCx",
            spotTakerFeeBps: 2.5,
            rfqFeeBps: 22.5,
            integratorFeeBps: 10,
            spotTakerFeeAtoms: "2500000000",
            rfqFeeAtoms: "22500000000",
            networkFeeAtoms: "150000000",
            integratorFeeAtoms: "10000000000",
            totalFeeAtoms: "35150000000",
          },
          expiresAtEpochMs: 1_800_000_020_000,
          ttlMs: 20_000,
        },
      },
      "CC->EDELx": {
        quote: {
          quoteId: "q_2hop_diff_dec",
          fromAsset: "CC",
          toAsset: "EDELx",
          fromDecimals: 8,
          toDecimals: 6,
          fromAmountAtoms: "1000000000",
          toAmountAtoms: "88520000",
          minAmountOutAtoms: "87634800",
          maxSlippageBps: 100,
          priceImpactBps: 0,
          estimatedSeconds: 18,
          route: ["CC", "USDCx", "EDELx"],
          feeBreakdown: {
            feeAsset: "USDCx",
            spotTakerFeeBps: 5,
            rfqFeeBps: 22.5,
            integratorFeeBps: 0,
            spotTakerFeeAtoms: "3384231",
            rfqFeeAtoms: "15229038",
            networkFeeAtoms: "150000000",
            integratorFeeAtoms: "0",
            totalFeeAtoms: "168613269",
          },
          expiresAtEpochMs: 1_800_000_020_000,
          ttlMs: 20_000,
        },
      },
      "USDCx->CUSTOM": {
        quote: {
          quoteId: "q_explicit_fee_dec",
          fromAsset: "USDCx",
          toAsset: "CUSTOM",
          fromDecimals: 10,
          toDecimals: 10,
          fromAmountAtoms: "1000000000000",
          toAmountAtoms: "50000000000",
          minAmountOutAtoms: "49500000000",
          maxSlippageBps: 100,
          priceImpactBps: 0,
          feeBreakdown: {
            feeAsset: "FEE6",
            feeDecimals: 6,
            spotTakerFeeBps: 2.5,
            rfqFeeBps: 22.5,
            integratorFeeBps: 10,
            spotTakerFeeAtoms: "250000",
            rfqFeeAtoms: "2250000",
            networkFeeAtoms: "15000",
            integratorFeeAtoms: "1000000",
          },
          expiresAtEpochMs: 1_800_000_020_000,
          ttlMs: 20_000,
        },
      },
      "CC->NOFEEASSET": {
        quote: {
          quoteId: "q_missing_fee_asset",
          fromAsset: "CC",
          toAsset: "NOFEEASSET",
          fromDecimals: 10,
          toDecimals: 8,
          fromAmountAtoms: "100000000000",
          toAmountAtoms: "500000000",
          minAmountOutAtoms: "495000000",
          maxSlippageBps: 100,
          priceImpactBps: 0,
          feeBreakdown: {
            spotTakerFeeBps: 25,
            rfqFeeBps: 0,
            integratorFeeBps: 10,
            spotTakerFeeAtoms: "1250000",
            rfqFeeAtoms: "0",
            networkFeeAtoms: "500000",
            integratorFeeAtoms: "500000",
          },
          expiresAtEpochMs: 1_800_000_020_000,
          ttlMs: 20_000,
        },
      },
    };

    const fakeFetch: typeof fetch = (async (input, init) => {
      const url = String(input);
      if (url.endsWith("/v2/swaps/quotes")) {
        const body = JSON.parse(String(init?.body ?? "{}")) as {
          fromAsset: string;
          toAsset: string;
        };
        return mockJsonResponse(responses[`${body.fromAsset}->${body.toAsset}`] ?? {});
      }
      if (url.includes("/v2/swaps/orders/swap_fee_unit_1")) {
        return mockJsonResponse({
          order: {
            swapId: "swap_fee_unit_1",
            quoteId: "q_buy_nvda_diff_dec",
            status: "settled",
            fromAsset: "USDCx",
            toAsset: "NVDAe",
            fromDecimals: 10,
            toDecimals: 6,
            fromAmountAtoms: "10000000000000",
            toAmountAtoms: "7867000",
            minAmountOutAtoms: "7788330",
            maxSlippageBps: 100,
            feeBreakdown: {
              feeAsset: "USDCx",
              spotTakerFeeBps: 2.5,
              rfqFeeBps: 22.5,
              integratorFeeBps: 10,
              spotTakerFeeAtoms: "2500000000",
              rfqFeeAtoms: "22500000000",
              networkFeeAtoms: "150000000",
              integratorFeeAtoms: "10000000000",
            },
            createdAtEpochMs: 1_800_000_000_000,
            updatedAtEpochMs: 1_800_000_005_000,
            expiresAtEpochMs: 1_800_000_020_000,
          },
        });
      }
      return mockJsonResponse({});
    }) as typeof fetch;

    const client = new EdelClient({ fetchImpl: fakeFetch });

    // Buy USDCx (10 dec) -> NVDAe (6 dec): fees use USDCx 10 decimals, not toAsset 6 decimals
    const buyQuote = await client.getSwapQuote({
      fromAsset: "USDCx",
      toAsset: "NVDAe",
      fromAmount: "1000",
    });
    expect(buyQuote.fees.feeAsset).toBe("USDCx");
    expect(buyQuote.fees.networkFeeAsset).toBe("USDCx");
    expect(buyQuote.fees.edelRfqFeeAmount).toBe("2.5");
    expect(buyQuote.fees.networkFeeAmount).toBe("0.015");
    expect(buyQuote.fees.integratorFeeAmount).toBe("1");

    // 2-hop CC (8 dec) -> EDELx (6 dec) via USDCx: fees use USDCx 10 decimals, not toAsset 6 decimals
    const twoHopQuote = await client.getSwapQuote({
      fromAsset: "CC",
      toAsset: "EDELx",
      fromAmount: "10",
    });
    expect(twoHopQuote.fees.feeAsset).toBe("USDCx");
    expect(twoHopQuote.fees.networkFeeAsset).toBe("USDCx");
    expect(twoHopQuote.fees.edelRfqFeeAmount).toBe("0.0018613269");
    expect(twoHopQuote.fees.networkFeeAmount).toBe("0.015");
    expect(twoHopQuote.fees.integratorFeeAmount).toBe("0");

    // Explicit feeDecimals overrides inferred asset decimals
    const explicitDecQuote = await client.getSwapQuote({
      fromAsset: "USDCx",
      toAsset: "CUSTOM",
      fromAmount: "100",
    });
    expect(explicitDecQuote.fees.feeAsset).toBe("FEE6");
    expect(explicitDecQuote.fees.edelRfqFeeAmount).toBe("2.5");
    expect(explicitDecQuote.fees.networkFeeAmount).toBe("0.015");
    expect(explicitDecQuote.fees.integratorFeeAmount).toBe("1");

    // Missing feeAsset falls back cleanly to toAsset and toDecimals
    const fallbackQuote = await client.getSwapQuote({
      fromAsset: "CC",
      toAsset: "NOFEEASSET",
      fromAmount: "10",
    });
    expect(fallbackQuote.fees.feeAsset).toBe("NOFEEASSET");
    expect(fallbackQuote.fees.networkFeeAsset).toBe("NOFEEASSET");
    expect(fallbackQuote.fees.edelRfqFeeAmount).toBe("0.0125");
    expect(fallbackQuote.fees.networkFeeAmount).toBe("0.005");
    expect(fallbackQuote.fees.integratorFeeAmount).toBe("0.005");

    // Order unwrapping applies the same feeAsset and feeDecimals rules
    const order = await client.getSwapOrder("swap_fee_unit_1");
    expect(order.fees.feeAsset).toBe("USDCx");
    expect(order.fees.networkFeeAsset).toBe("USDCx");
    expect(order.fees.edelRfqFeeAmount).toBe("2.5");
    expect(order.fees.networkFeeAmount).toBe("0.015");
    expect(order.fees.integratorFeeAmount).toBe("1");
  });

  test("summarizeSwapFees and formatTotalSwapFees sum same-currency atoms exactly and never sum mixed currencies", () => {
    // Same currency exact atom summation (including 0.1 + 0.2 without IEEE-754 drift)
    const sameCurrency = summarizeSwapFees({
      feeAsset: "USDCx",
      edelRfqFeeAmount: "0.01",
      edelRfqFeeBps: 25,
      networkFeeAmount: "0.015",
      networkFeeAsset: "USDCx",
      integratorFeeAmount: "0",
      integratorFeeBps: 0,
    });
    expect(sameCurrency.feeAsset).toBe("USDCx");
    expect(sameCurrency.networkFeeAsset).toBe("USDCx");
    expect(sameCurrency.hasMultipleAssets).toBe(false);
    expect(sameCurrency.totals).toEqual([
      { asset: "USDCx", amount: "0.025", atoms: "250000000", decimals: 10 },
    ]);
    expect(sameCurrency.formatted).toBe("0.025 USDCx");
    expect(
      formatTotalSwapFees({
        feeAsset: "USDCx",
        edelRfqFeeAmount: "0.1",
        edelRfqFeeBps: 10,
        networkFeeAmount: "0.2",
        networkFeeAsset: "usdcx",
        integratorFeeAmount: "0.000000000005",
        integratorFeeBps: 0,
      }),
    ).toBe("0.300000000005 USDCx");

    // Mixed currencies are grouped separately, never summed together
    const mixed = summarizeSwapFees({
      feeAsset: "USDCx",
      edelRfqFeeAmount: "0.015",
      edelRfqFeeBps: 25,
      networkFeeAmount: "0.05",
      networkFeeAsset: "CC",
      integratorFeeAmount: "0.005",
      integratorFeeBps: 10,
    });
    expect(mixed.hasMultipleAssets).toBe(true);
    expect(mixed.totals).toEqual([
      { asset: "CC", amount: "0.05", atoms: "500000000", decimals: 10 },
      { asset: "USDCx", amount: "0.02", atoms: "200000000", decimals: 10 },
    ]);
    expect(mixed.formatted).toBe("0.05 CC + 0.02 USDCx");

    // Zero network fee in another currency is omitted when non-zero feeAsset exists
    expect(
      formatTotalSwapFees({
        feeAsset: "USDCx",
        edelRfqFeeAmount: "0.02",
        edelRfqFeeBps: 25,
        networkFeeAmount: "0",
        networkFeeAsset: "CC",
        integratorFeeAmount: "0",
        integratorFeeBps: 0,
      }),
    ).toBe("0.02 USDCx");

    // All-zero fees fall back cleanly to feeAsset or fallbackAsset
    const allZero = summarizeSwapFees(
      {
        edelRfqFeeAmount: "0",
        edelRfqFeeBps: 0,
        networkFeeAmount: "0",
        networkFeeAsset: "",
        integratorFeeAmount: "0",
        integratorFeeBps: 0,
      },
      "USDCx",
    );
    expect(allZero.hasMultipleAssets).toBe(false);
    expect(allZero.formatted).toBe("0 USDCx");

    // preapprovalNetworkFeeAmount is already included inside networkFeeAmount (never double-counted)
    expect(
      formatTotalSwapFees({
        feeAsset: "USDCx",
        edelRfqFeeAmount: "0.1",
        edelRfqFeeBps: 10,
        networkFeeAmount: "0.03",
        networkFeeAsset: "USDCx",
        preapprovalNetworkFeeAmount: "0.015",
        integratorFeeAmount: "0",
        integratorFeeBps: 0,
      }),
    ).toBe("0.13 USDCx");

    // When only preapprovalNetworkFeeAmount is populated (networkFeeAmount = 0), preserve it under networkFeeAsset
    expect(
      formatTotalSwapFees({
        feeAsset: "USDCx",
        edelRfqFeeAmount: "0.02",
        edelRfqFeeBps: 10,
        networkFeeAmount: "0",
        networkFeeAsset: "CC",
        preapprovalNetworkFeeAmount: "0.015",
        integratorFeeAmount: "0",
        integratorFeeBps: 0,
      }),
    ).toBe("0.015 CC + 0.02 USDCx");
  });

  test("extractSpotUsdPrices and estimateSwapUsdAmounts compute USD estimates with quote.rate fallback", () => {
    // Array and record ticker shapes, bid/ask mid preference, ignores perps (:USDCx), handles testnet USD.e
    const mainnetPrices = extractSpotUsdPrices([
      { symbol: "CC/USDCx", bid: "0.0700", ask: "0.0706", last: "0.0680" },
      { symbol: "NVDAe/USDCx", last: "140.50" },
      { symbol: "EDELx/USD.e", last: "2.00" },
      { symbol: "BTC/USDCx:USDCx", last: "95000" },
      { symbol: "__proto__/USDCx", last: "1.00" },
      { symbol: "constructor/USDCx", last: "1.00" },
    ]);
    expect(mainnetPrices.CC).toBeCloseTo(0.0703, 6);
    expect(mainnetPrices.NVDAE).toBe(140.5);
    expect(mainnetPrices.EDELX).toBeUndefined();
    expect(mainnetPrices.BTC).toBeUndefined();
    expect(Object.hasOwn(mainnetPrices, "__PROTO__")).toBe(false);
    expect(Object.hasOwn(mainnetPrices, "CONSTRUCTOR")).toBe(false);

    const testnetPrices = extractSpotUsdPrices(
      {
        "EDELx/USD.e": { symbol: "EDELx/USD.e", bid: "1.9", ask: "2.1" },
        "CC/USDCx": { symbol: "CC/USDCx", last: "0.08" },
      },
      { testnet: true },
    );
    expect(testnetPrices.EDELX).toBeCloseTo(2.0, 6);
    expect(testnetPrices.CC).toBe(0.08);
    expect(extractSpotUsdPrices(null)).toEqual({});

    // Direct prices for both sides
    const direct = estimateSwapUsdAmounts(
      mainnetPrices,
      { fromAsset: "CC", toAsset: "USDCx", fromAmount: "100" },
      { fromAsset: "CC", toAsset: "USDCx", toAmount: "6.98", rate: "0.0698" },
    );
    expect(direct).toEqual({ sendUsd: "≈ $7.03", receiveUsd: "≈ $6.98" });

    // Cross-derivation via quote.rate when send asset lacks direct ticker
    const derivedFrom = estimateSwapUsdAmounts(
      {},
      { fromAsset: "CC", toAsset: "USDCx", fromAmount: "100" },
      { fromAsset: "CC", toAsset: "USDCx", toAmount: "6.98", rate: "0.0698" },
    );
    expect(derivedFrom).toEqual({ sendUsd: "≈ $6.98", receiveUsd: "≈ $6.98" });

    // Cross-derivation via quote.rate when receive asset lacks direct ticker (2-hop CC -> UNLISTED)
    const derivedTo = estimateSwapUsdAmounts(
      { CC: 0.07 },
      { fromAsset: "CC", toAsset: "UNLISTED", fromAmount: "100" },
      { fromAsset: "CC", toAsset: "UNLISTED", toAmount: "0.05", rate: "0.0005" },
    );
    expect(derivedTo).toEqual({ sendUsd: "≈ $7.00", receiveUsd: "≈ $7.00" });

    // Empty or zero input shows ≈ $0.00; positive input with no quote shows sendUsd and null receiveUsd
    expect(
      estimateSwapUsdAmounts(mainnetPrices, { fromAsset: "CC", toAsset: "USDCx", fromAmount: "" }),
    ).toEqual({ sendUsd: "≈ $0.00", receiveUsd: "≈ $0.00" });
    expect(
      estimateSwapUsdAmounts(
        { CC: 0.071 },
        { fromAsset: "CC", toAsset: "USDCx", fromAmount: "10" },
        null,
      ),
    ).toEqual({ sendUsd: "≈ $0.71", receiveUsd: null });

    // Sub-cent values and TestNet USD.e peg
    expect(
      estimateSwapUsdAmounts({}, { fromAsset: "USD.e", toAsset: "CC", fromAmount: "0.002" }, null, {
        testnet: true,
      }),
    ).toEqual({ sendUsd: "<$0.01", receiveUsd: null });
  });

  test("EdelClient.getSpotTickers fetches /v2/spot/tickers or urlOverride with credentials: omit and handles errors gracefully", async () => {
    const calls: Array<{ url: string; credentials?: RequestCredentials }> = [];
    let mode: "array" | "record" | "wrapped" | "error" | "throw" = "array";

    const fakeFetch: typeof fetch = (async (input, init) => {
      calls.push({ url: String(input), credentials: init?.credentials });
      if (mode === "throw") {
        throw new Error("network down");
      }
      if (mode === "error") {
        return mockJsonResponse({ error: "unavailable" }, 503);
      }
      if (mode === "record") {
        return mockJsonResponse({
          "CC/USDCx": { symbol: "CC/USDCx", last: "0.071" },
        });
      }
      if (mode === "wrapped") {
        return mockJsonResponse({
          tickers: [{ symbol: "NVDAe/USDCx", last: "140" }],
        });
      }
      return mockJsonResponse([{ symbol: "CC/USDCx", bid: "0.07", ask: "0.071" }]);
    }) as typeof fetch;

    const client = new EdelClient({ fetchImpl: fakeFetch });

    const arr = await client.getSpotTickers();
    expect(Array.isArray(arr)).toBe(true);
    expect(calls[0]).toEqual({
      url: "https://mainnet.edel-api.xyz/v2/spot/tickers",
      credentials: "omit",
    });

    mode = "record";
    const rec = await client.getSpotTickers("/api/spot-prices/mainnet");
    expect(rec).toEqual({ "CC/USDCx": { symbol: "CC/USDCx", last: "0.071" } });
    expect(calls[1]).toEqual({
      url: "/api/spot-prices/mainnet",
      credentials: "omit",
    });

    mode = "wrapped";
    const wrapped = await client.getSpotTickers(
      "https://swaps.edel.finance/api/spot-prices/mainnet",
    );
    expect(wrapped).toEqual([{ symbol: "NVDAe/USDCx", last: "140" }]);
    expect(calls[2]).toEqual({
      url: "https://swaps.edel.finance/api/spot-prices/mainnet",
      credentials: "omit",
    });

    mode = "error";
    expect(await client.getSpotTickers()).toEqual({});

    mode = "throw";
    expect(await client.getSpotTickers()).toEqual({});

    await expect(client.getSpotTickers("javascript:alert(1)")).rejects.toBeInstanceOf(RangeError);
    await expect(client.getSpotTickers("//evil.example/tickers")).rejects.toBeInstanceOf(
      RangeError,
    );
    await expect(client.getSpotTickers("/\\evil.example/tickers")).rejects.toBeInstanceOf(
      RangeError,
    );
    await expect(client.getSpotTickers("http://evil.example/tickers")).rejects.toBeInstanceOf(
      RangeError,
    );
    await expect(
      client.getSpotTickers("https://user:pass@evil.example/tickers"),
    ).rejects.toBeInstanceOf(RangeError);

    mode = "array";
    const ipv6Local = await client.getSpotTickers("http://[::1]:4000/v2/spot/tickers");
    expect(Array.isArray(ipv6Local)).toBe(true);
  });

  test("supports optional V2 atomic DvP settlementMode aligned to backend enum without sending unknown keys in strict REST bodies", async () => {
    expect(SWAP_SETTLEMENT_MODES).toEqual(["allocation_v2_dvp", "transfer_instruction_adapter"]);
    expect(validateSwapSettlementMode("allocation_v2_dvp")).toBe("allocation_v2_dvp");
    expect(validateSwapSettlementMode("transfer_instruction_adapter")).toBe(
      "transfer_instruction_adapter",
    );
    expect(() => validateSwapSettlementMode("legacy_mode")).toThrow(RangeError);
    expect(normalizeSwapSettlementMode("atomic_v2_dvp")).toBe("allocation_v2_dvp");
    expect(normalizeSwapSettlementMode("allocation_v2_dvp")).toBe("allocation_v2_dvp");
    expect(normalizeSwapSettlementMode("transfer_instruction")).toBe(
      "transfer_instruction_adapter",
    );
    expect(normalizeSwapSettlementMode("transfer_instruction_adapter")).toBe(
      "transfer_instruction_adapter",
    );
    expect(normalizeSwapSettlementMode("unknown")).toBeUndefined();
    expect(resolveSwapBusinessId({ businessId: " biz_primary ", integratorId: "legacy" })).toBe(
      "biz_primary",
    );
    expect(resolveSwapBusinessId({ integratorId: " legacy_id " })).toBe("legacy_id");
    expect(resolveSwapBusinessId({})).toBeUndefined();

    const captured: Array<{ url: string; body?: Record<string, unknown> }> = [];
    const client = new EdelClient({
      fetchImpl: (async (input: string | URL | Request, init?: RequestInit) => {
        const url = String(input);
        const body = init?.body
          ? (JSON.parse(String(init.body)) as Record<string, unknown>)
          : undefined;
        captured.push({ url, body });
        if (url.endsWith("/v2/swaps/quotes")) {
          return mockJsonResponse({
            quote: {
              quoteId: "q_v2_dvp",
              fromAsset: "CC",
              toAsset: "USDCx",
              fromAmountAtoms: "100000000000",
              toAmountAtoms: "41800000000",
              minAmountOutAtoms: "41382000000",
              maxSlippageBps: 100,
              priceImpactBps: 5,
              integratorId: body?.integratorId ?? null,
              settlementMode: "allocation_v2_dvp",
              feeBreakdown: {
                feeAsset: "USDCx",
                networkFeeAsset: "USDCx",
                spotTakerFeeBps: 2.5,
                spotTakerFeeAtoms: "100000000",
                networkFeeAtoms: "0",
                integratorFeeBps: 0,
                integratorFeeAtoms: "0",
              },
              expiresAtEpochMs: Date.now() + 20_000,
              ttlMs: 20_000,
            },
          });
        }
        if (url.endsWith("/v2/swaps/orders")) {
          return mockJsonResponse({
            order: {
              swapId: "swap_v2_dvp",
              quoteId: "q_v2_dvp",
              status: "awaiting_lock",
              fromAsset: "CC",
              toAsset: "USDCx",
              fromAmountAtoms: "100000000000",
              toAmountAtoms: "41800000000",
              minAmountOutAtoms: "41382000000",
              maxSlippageBps: 100,
              integratorId: body?.integratorId ?? null,
              settlementMode: "allocation_v2_dvp",
              allocationInstructions: {
                standardVersion: "v2",
                interfaceId:
                  "#splice-api-token-allocation-v2:Splice.Api.Token.AllocationV2:Allocation",
                sender: { owner: "Alice::1220aa", provider: null, id: "" },
                receiver: { owner: "RfqSettlement::1220bb", provider: null, id: "" },
                asset: "CC",
                amountAtoms: "100000000000",
                lockExpiresAtEpochMs: Date.now() + 300_000,
                memo: "swap_v2_dvp",
                settlementMode: "allocation_v2_dvp",
              },
              feeBreakdown: {
                feeAsset: "USDCx",
                networkFeeAsset: "USDCx",
                spotTakerFeeBps: 2.5,
                spotTakerFeeAtoms: "100000000",
                networkFeeAtoms: "0",
                integratorFeeBps: 0,
                integratorFeeAtoms: "0",
              },
              createdAtEpochMs: Date.now(),
              updatedAtEpochMs: Date.now(),
              expiresAtEpochMs: Date.now() + 300_000,
            },
          });
        }
        if (url.endsWith("/v2/swaps/orders/swap_v2_dvp/submit")) {
          return mockJsonResponse({
            orderId: "swap_v2_dvp",
            swapId: "swap_v2_dvp",
            quoteId: "q_v2_dvp",
            status: "settled",
            fromAsset: "CC",
            toAsset: "USDCx",
            fromAmount: "10",
            toAmount: "4.18",
            minReceived: "4.1382",
            integratorId: "biz_partner",
            settlementMode: "allocation_v2_dvp",
            fees: {
              edelRfqFeeAmount: "0.01",
              edelRfqFeeBps: 2.5,
              networkFeeAmount: "0",
              networkFeeAsset: "USDCx",
              integratorFeeAmount: "0",
              integratorFeeBps: 0,
            },
            createdAtEpochMs: Date.now(),
            updatedAtEpochMs: Date.now(),
            expiresAtEpochMs: Date.now() + 300_000,
          });
        }
        return mockJsonResponse({
          integratorId: "biz_partner",
          swapCount: 4,
        });
      }) as typeof fetch,
    });

    const quote = await client.getSwapQuote({
      fromAsset: "CC",
      toAsset: "USDCx",
      fromAmount: "10",
      businessId: "biz_partner",
      settlementMode: "allocation_v2_dvp",
    });
    expect(captured[0].body?.integratorId).toBe("biz_partner");
    expect("settlementMode" in (captured[0].body ?? {})).toBe(false);
    expect(quote.businessId).toBe("biz_partner");
    expect(quote.integratorId).toBe("biz_partner");
    expect(quote.settlementMode).toBe("allocation_v2_dvp");

    const order = await client.createSwapOrder({
      quoteId: "q_v2_dvp",
      senderPartyId: "Alice::1220aa",
      businessId: "biz_partner",
      settlementMode: "allocation_v2_dvp",
    });
    expect(captured[1].body?.integratorId).toBe("biz_partner");
    expect("settlementMode" in (captured[1].body ?? {})).toBe(false);
    expect(order.businessId).toBe("biz_partner");
    expect(order.settlementMode).toBe("allocation_v2_dvp");
    expect(order.allocationInstructions?.settlementMode).toBe("allocation_v2_dvp");

    const submitted = await client.submitSwapOrder("swap_v2_dvp", {
      userAllocationContractIds: ["cid_v2_1"],
      userAllocationExpiresAtEpochMs: Date.now() + 300_000,
      settlementMode: "allocation_v2_dvp",
    });
    expect("settlementMode" in (captured[2].body ?? {})).toBe(false);
    expect(submitted.businessId).toBe("biz_partner");
    expect(submitted.settlementMode).toBe("allocation_v2_dvp");

    const earnings = await client.getSwapEarnings({ businessId: "biz_partner" });
    expect(earnings.businessId).toBe("biz_partner");
    expect(earnings.integratorId).toBe("biz_partner");

    await expect(
      client.getSwapQuote({
        fromAsset: "CC",
        toAsset: "USDCx",
        fromAmount: "10",
        settlementMode: "bad_mode" as "allocation_v2_dvp",
      }),
    ).rejects.toBeInstanceOf(RangeError);
  });
});
