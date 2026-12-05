/**
 * Thin handwritten core for @edel-finance/sdk.
 *
 * Handles environment routing (MainNet and TestNet only), bearer authentication,
 * automatic Idempotency-Key injection on mutating requests, bounded retries,
 * typed REST helpers, and resilient WebSocket subscriptions. Generated OpenAPI 3.1
 * REST bindings and Protobuf realtime schemas are re-exported under `rest` and `proto`.
 */

import {
  type AsyncApiChannel,
  EdelRealtimeChannels,
  type RealtimeChannelSubscribeOptions,
} from "./generated/asyncapi.js";
import {
  EdelOperationsClient,
  type OpenApiOperationId,
  type OperationCallParams,
} from "./generated/operations.js";
import {
  type CreateSwapOrderRequest,
  type SubmitSwapOrderRequest,
  type SwapEarningsQuery,
  type SwapEarningsResponse,
  type SwapOrder,
  type SwapOrderStatusEvent,
  type SwapPair,
  type SwapQuote,
  type SwapQuoteRequest,
  validateMaxSlippageBps,
} from "./swap.js";

export * from "./generated/asyncapi.js";
export * from "./generated/operations.js";
export * as proto from "./generated/proto/realtime-streams_pb.js";
export * as rest from "./generated/rest/index.js";
export * from "./swap.js";

export type EdelNetwork = "mainnet" | "testnet";

export interface EdelEndpoints {
  readonly restUrl: string;
  readonly realtimeUrl: string;
}

export const NETWORK_ENDPOINTS: Record<EdelNetwork, EdelEndpoints> = {
  mainnet: {
    restUrl: "https://mainnet.edel-api.xyz",
    realtimeUrl: "wss://realtime-mainnet.edel-api.xyz/streams/v1/ws",
  },
  testnet: {
    restUrl: "https://testnet.edel-api.xyz",
    realtimeUrl: "wss://realtime-testnet.edel-api.xyz/streams/v1/ws",
  },
};

export interface EdelClientOptions {
  network?: EdelNetwork;
  baseUrl?: string;
  realtimeUrl?: string;
  apiKey?: string;
  bearerToken?: string;
  maxRetries?: number;
  retryBaseDelayMs?: number;
  fetchImpl?: typeof fetch;
  webSocketImpl?: typeof WebSocket;
}

export interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  query?: Record<string, string | number | boolean | undefined>;
  body?: unknown;
  headers?: Record<string, string>;
  idempotencyKey?: string;
  signal?: AbortSignal;
}

export class EdelApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details: unknown;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.name = "EdelApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export interface MarketSummary {
  id?: string;
  symbol: string;
  base?: string;
  quote?: string;
  active?: boolean;
  type?: string;
  [key: string]: unknown;
}

export interface TickerSummary {
  symbol: string;
  last?: number | string | null;
  bid?: number | string | null;
  ask?: number | string | null;
  baseVolume?: number | string | null;
  quoteVolume?: number | string | null;
  percentage?: number | string | null;
  timestamp?: number;
  [key: string]: unknown;
}

export interface OrderBookResponse {
  symbol: string;
  bids: Array<[number | string, number | string]>;
  asks: Array<[number | string, number | string]>;
  timestamp?: number;
  nonce?: number;
  [key: string]: unknown;
}

const MUTATING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);
const RETRYABLE_STATUSES = new Set([408, 429, 500, 502, 503, 504]);

export class EdelClient {
  readonly network: EdelNetwork;
  readonly baseUrl: string;
  readonly realtimeUrl: string;
  private readonly token?: string;
  private readonly maxRetries: number;
  private readonly retryBaseDelayMs: number;
  private readonly fetchImpl: typeof fetch;
  private readonly webSocketImpl?: typeof WebSocket;
  readonly operations: EdelOperationsClient;

  constructor(options: EdelClientOptions = {}) {
    this.network = options.network ?? "mainnet";
    const defaults = NETWORK_ENDPOINTS[this.network];
    this.baseUrl = (options.baseUrl ?? defaults.restUrl).replace(/\/$/, "");
    this.realtimeUrl = options.realtimeUrl ?? defaults.realtimeUrl;
    this.token = options.bearerToken ?? options.apiKey;
    this.maxRetries = options.maxRetries ?? 3;
    this.retryBaseDelayMs = options.retryBaseDelayMs ?? 250;
    this.fetchImpl = options.fetchImpl ?? ((input, init) => globalThis.fetch(input, init));
    this.webSocketImpl = options.webSocketImpl;
    this.operations = new EdelOperationsClient(this);
  }

  callOperation<T = unknown>(
    operationId: OpenApiOperationId,
    params: OperationCallParams = {},
  ): Promise<T> {
    return this.operations.call<T>(operationId, params);
  }

  async request<T = unknown>(path: string, options: RequestOptions = {}): Promise<T> {
    const method = options.method ?? "GET";
    const normalizedPath = path.startsWith("/") ? path : `/${path}`;
    const queryString = buildQueryString(options.query);
    const url = `${this.baseUrl}${normalizedPath}${queryString}`;

    const headers: Record<string, string> = {
      Accept: "application/json",
      ...options.headers,
    };

    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`;
    }

    let serializedBody: string | undefined;
    if (options.body !== undefined) {
      headers["Content-Type"] = "application/json";
      serializedBody = JSON.stringify(options.body);
    }

    if (MUTATING_METHODS.has(method)) {
      headers["Idempotency-Key"] = options.idempotencyKey ?? generateUuidV4();
    }

    let lastError: unknown;
    for (let attempt = 0; attempt <= this.maxRetries; attempt++) {
      try {
        const fetchFn = this.fetchImpl;
        const response = await fetchFn(url, {
          method,
          headers,
          body: serializedBody,
          signal: options.signal,
        });

        const text = await response.text();
        const parsed = text ? safeJsonParse(text) : undefined;

        if (response.ok) {
          return parsed as T;
        }

        const errCode =
          typeof parsed === "object" && parsed !== null && "code" in parsed
            ? String((parsed as { code: unknown }).code)
            : `http_${response.status}`;
        const errMessage =
          typeof parsed === "object" && parsed !== null && "message" in parsed
            ? String((parsed as { message: unknown }).message)
            : response.statusText || `Request failed with status ${response.status}`;

        const apiError = new EdelApiError(response.status, errCode, errMessage, parsed);
        if (!RETRYABLE_STATUSES.has(response.status) || attempt === this.maxRetries) {
          throw apiError;
        }
        lastError = apiError;
      } catch (err) {
        if (err instanceof EdelApiError && !RETRYABLE_STATUSES.has(err.status)) {
          throw err;
        }
        if (attempt === this.maxRetries) {
          throw err;
        }
        lastError = err;
      }

      const delay = this.retryBaseDelayMs * 2 ** attempt;
      await new Promise((resolve) => setTimeout(resolve, delay));
    }

    throw lastError;
  }

  // ---- Typed Market Data REST Methods (CCXT v2) ----

  getMarkets(params?: { type?: "spot" | "perps" }): Promise<MarketSummary[]> {
    const path =
      params?.type === "spot"
        ? "/v2/spot/markets"
        : params?.type === "perps"
          ? "/v2/perps/markets"
          : "/v2/markets";
    return this.request<MarketSummary[]>(path);
  }

  getTickers(params?: {
    type?: "spot" | "perps";
    symbol?: string;
  }): Promise<Record<string, TickerSummary> | TickerSummary[]> {
    const path =
      params?.type === "spot"
        ? "/v2/spot/tickers"
        : params?.type === "perps"
          ? "/v2/perps/tickers"
          : "/v2/tickers";
    return this.request(path, {
      query: params?.symbol ? { symbol: params.symbol } : undefined,
    });
  }

  getOrderBook(
    symbol: string,
    params?: { limit?: number; type?: "spot" | "perps" },
  ): Promise<OrderBookResponse> {
    const encoded = encodeURIComponent(symbol);
    const prefix =
      params?.type === "spot"
        ? "/v2/spot/markets"
        : params?.type === "perps"
          ? "/v2/perps/markets"
          : "/v2/markets";
    return this.request<OrderBookResponse>(`${prefix}/${encoded}/book`, {
      query: params?.limit !== undefined ? { limit: params.limit } : undefined,
    });
  }

  getTrades(
    symbol: string,
    params?: { limit?: number; since?: number; type?: "spot" | "perps" },
  ): Promise<unknown[]> {
    const encoded = encodeURIComponent(symbol);
    const prefix =
      params?.type === "spot"
        ? "/v2/spot/markets"
        : params?.type === "perps"
          ? "/v2/perps/markets"
          : "/v2/markets";
    return this.request<unknown[]>(`${prefix}/${encoded}/trades`, {
      query: {
        limit: params?.limit,
        since: params?.since,
      },
    });
  }

  getCandles(
    symbol: string,
    params?: { timeframe?: string; limit?: number; since?: number; type?: "spot" | "perps" },
  ): Promise<unknown[]> {
    const encoded = encodeURIComponent(symbol);
    const prefix =
      params?.type === "spot"
        ? "/v2/spot/markets"
        : params?.type === "perps"
          ? "/v2/perps/markets"
          : "/v2/markets";
    return this.request<unknown[]>(`${prefix}/${encoded}/candles`, {
      query: {
        timeframe: params?.timeframe,
        limit: params?.limit,
        since: params?.since,
      },
    });
  }

  getFundingRates(): Promise<unknown> {
    return this.request("/v2/funding-rates");
  }

  // ---- Typed Account & Order REST Methods (CCXT v2) ----

  getAccount(accountId: string): Promise<unknown> {
    return this.request(`/v2/accounts/${encodeURIComponent(accountId)}`);
  }

  getPositions(accountId: string): Promise<unknown> {
    return this.request(`/v2/accounts/${encodeURIComponent(accountId)}/positions`);
  }

  placeOrder(body: Record<string, unknown>, idempotencyKey?: string): Promise<unknown> {
    return this.request("/v2/orders", {
      method: "POST",
      body,
      idempotencyKey,
    });
  }

  cancelOrder(orderId: string, idempotencyKey?: string): Promise<unknown> {
    return this.request(`/v2/orders/${encodeURIComponent(orderId)}/cancel`, {
      method: "POST",
      idempotencyKey,
    });
  }

  // ---- Typed Swap RFQ REST Methods ----

  getSwapPairs(): Promise<SwapPair[]> {
    return this.request<SwapPair[]>("/v2/swap/pairs");
  }

  getSwapQuote(body: SwapQuoteRequest, idempotencyKey?: string): Promise<SwapQuote> {
    const maxSlippageBps = validateMaxSlippageBps(body.maxSlippageBps ?? body.slippageBps);
    return this.request<SwapQuote>("/v2/swap/quotes", {
      method: "POST",
      body: {
        ...body,
        maxSlippageBps,
      },
      idempotencyKey,
    });
  }

  createSwapOrder(body: CreateSwapOrderRequest, idempotencyKey?: string): Promise<SwapOrder> {
    const maxSlippageBps = validateMaxSlippageBps(body.maxSlippageBps);
    return this.request<SwapOrder>("/v2/swap/orders", {
      method: "POST",
      body: {
        ...body,
        maxSlippageBps,
      },
      idempotencyKey,
    });
  }

  getSwapOrder(orderId: string): Promise<SwapOrder> {
    return this.request<SwapOrder>(`/v2/swap/orders/${encodeURIComponent(orderId)}`);
  }

  submitSwapOrder(
    swapId: string,
    body: SubmitSwapOrderRequest = {},
    idempotencyKey?: string,
  ): Promise<SwapOrder> {
    return this.request<SwapOrder>(`/v2/swaps/orders/${encodeURIComponent(swapId)}/submit`, {
      method: "POST",
      body,
      idempotencyKey,
    });
  }

  getSwapEarnings(query?: SwapEarningsQuery): Promise<SwapEarningsResponse> {
    return this.request<SwapEarningsResponse>("/v2/swaps/earnings", {
      query: query
        ? {
            integratorId: query.integratorId,
            fromEpochMs: query.fromEpochMs,
            toEpochMs: query.toEpochMs,
            asset: query.asset,
          }
        : undefined,
    });
  }

  realtime(options: Omit<EdelRealtimeOptions, "url"> = {}): EdelRealtimeClient {
    return new EdelRealtimeClient({
      webSocketImpl: this.webSocketImpl,
      ...options,
      url: this.realtimeUrl,
    });
  }
}

export interface EdelRealtimeOptions {
  url: string;
  ticket?: string;
  heartbeatIntervalMs?: number;
  reconnectDelayMs?: number;
  maxReconnectDelayMs?: number;
  webSocketImpl?: typeof WebSocket;
}

export interface RealtimeSubscription {
  channel: string;
  marketId?: string;
  accountId?: string;
  orderId?: string;
}

export class EdelRealtimeClient {
  private readonly url: string;
  private readonly ticket?: string;
  private readonly heartbeatIntervalMs: number;
  private readonly reconnectDelayMs: number;
  private readonly maxReconnectDelayMs: number;
  private readonly webSocketImpl: typeof WebSocket;
  private ws?: WebSocket;
  private heartbeatTimer?: ReturnType<typeof setInterval>;
  private reconnectTimer?: ReturnType<typeof setTimeout>;
  private reconnectAttempts = 0;
  private closed = false;
  private readonly activeSubscriptions = new Map<string, RealtimeSubscription>();
  private readonly listeners = new Set<(frame: unknown) => void>();
  private readonly openListeners = new Set<() => void>();
  private readonly closeListeners = new Set<() => void>();
  readonly channels: EdelRealtimeChannels;

  constructor(options: EdelRealtimeOptions) {
    this.url = options.url;
    this.ticket = options.ticket;
    this.heartbeatIntervalMs = options.heartbeatIntervalMs ?? 20_000;
    this.reconnectDelayMs = options.reconnectDelayMs ?? 1_500;
    this.maxReconnectDelayMs = options.maxReconnectDelayMs ?? 30_000;
    this.webSocketImpl = options.webSocketImpl ?? globalThis.WebSocket;
    this.channels = new EdelRealtimeChannels(this);
  }

  get isConnected(): boolean {
    return this.ws !== undefined && this.ws.readyState === this.webSocketImpl.OPEN;
  }

  connect(): void {
    this.closed = false;
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = undefined;
    }

    const target = this.ticket ? `${this.url}?ticket=${encodeURIComponent(this.ticket)}` : this.url;

    const ws = new this.webSocketImpl(target);
    this.ws = ws;

    ws.addEventListener("open", () => {
      this.reconnectAttempts = 0;
      this.startHeartbeat();
      for (const sub of this.activeSubscriptions.values()) {
        this.sendSubscribeFrame(sub);
      }
      for (const listener of this.openListeners) {
        listener();
      }
    });

    ws.addEventListener("message", (event) => {
      const data = (event as MessageEvent).data;
      const payload = typeof data === "string" ? safeJsonParse(data) : data;
      for (const listener of this.listeners) {
        listener(payload);
      }
    });

    ws.addEventListener("close", () => {
      this.stopHeartbeat();
      for (const listener of this.closeListeners) {
        listener();
      }
      if (!this.closed) {
        const delay = Math.min(
          this.reconnectDelayMs * 2 ** this.reconnectAttempts,
          this.maxReconnectDelayMs,
        );
        this.reconnectAttempts += 1;
        this.reconnectTimer = setTimeout(() => this.connect(), delay);
      }
    });
  }

  subscribe(sub: RealtimeSubscription): () => void {
    const key = subscriptionKey(sub);
    this.activeSubscriptions.set(key, sub);
    if (this.isConnected) {
      this.sendSubscribeFrame(sub);
    }
    return () => {
      this.unsubscribe(sub);
    };
  }

  unsubscribe(sub: RealtimeSubscription): void {
    const key = subscriptionKey(sub);
    this.activeSubscriptions.delete(key);
    if (this.isConnected && this.ws) {
      this.ws.send(
        JSON.stringify({
          type: "unsubscribe",
          version: "realtime-contract/v1",
          request_id: generateUuidV4(),
          channel: sub.channel,
          market_id: sub.marketId,
          account_id: sub.accountId,
          order_id: sub.orderId,
        }),
      );
    }
  }

  subscribeChannel(
    channel: AsyncApiChannel,
    options: RealtimeChannelSubscribeOptions = {},
  ): () => void {
    const unsubChannel = this.subscribe({
      channel,
      marketId: options.marketId,
      accountId: options.accountId,
      orderId: options.orderId,
    });
    if (!options.onMessage) {
      return unsubChannel;
    }
    const onMessage = options.onMessage;
    const unsubListener = this.onMessage((frame) => {
      if (typeof frame === "object" && frame !== null) {
        const record = frame as Record<string, unknown>;
        if (record.channel === undefined || record.channel === channel) {
          onMessage(frame);
        }
      }
    });
    return () => {
      unsubListener();
      unsubChannel();
    };
  }

  subscribeSwapOrder(orderId: string, onStatus: (event: SwapOrderStatusEvent) => void): () => void {
    const unsubChannel = this.subscribe({
      channel: "swap.order",
      orderId,
    });
    const unsubListener = this.onMessage((frame) => {
      if (typeof frame !== "object" || frame === null) return;
      const record = frame as Record<string, unknown>;
      const payload =
        typeof record.payload === "object" && record.payload !== null
          ? (record.payload as Record<string, unknown>)
          : record;
      if (payload.orderId === orderId && typeof payload.status === "string") {
        onStatus({
          orderId,
          status: payload.status as SwapOrderStatusEvent["status"],
          txHash: typeof payload.txHash === "string" ? payload.txHash : undefined,
          settlementTxHash:
            typeof payload.settlementTxHash === "string" ? payload.settlementTxHash : undefined,
          updatedAtEpochMs:
            typeof payload.updatedAtEpochMs === "number" ? payload.updatedAtEpochMs : Date.now(),
        });
      }
    });
    return () => {
      unsubListener();
      unsubChannel();
    };
  }

  onMessage(listener: (frame: unknown) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  onOpen(listener: () => void): () => void {
    this.openListeners.add(listener);
    return () => this.openListeners.delete(listener);
  }

  onClose(listener: () => void): () => void {
    this.closeListeners.add(listener);
    return () => this.closeListeners.delete(listener);
  }

  close(): void {
    this.closed = true;
    this.stopHeartbeat();
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = undefined;
    }
    this.ws?.close();
  }

  private sendSubscribeFrame(sub: RealtimeSubscription): void {
    if (!this.ws || this.ws.readyState !== this.webSocketImpl.OPEN) return;
    this.ws.send(
      JSON.stringify({
        type: "subscribe",
        version: "realtime-contract/v1",
        request_id: generateUuidV4(),
        channel: sub.channel,
        market_id: sub.marketId,
        account_id: sub.accountId,
        order_id: sub.orderId,
      }),
    );
  }

  private startHeartbeat(): void {
    this.stopHeartbeat();
    this.heartbeatTimer = setInterval(() => {
      if (this.ws?.readyState === this.webSocketImpl.OPEN) {
        this.ws.send(JSON.stringify({ type: "ping", ts: Date.now() }));
      }
    }, this.heartbeatIntervalMs);
  }

  private stopHeartbeat(): void {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = undefined;
    }
  }
}

function subscriptionKey(sub: RealtimeSubscription): string {
  return `${sub.channel}|${sub.marketId ?? ""}|${sub.accountId ?? ""}|${sub.orderId ?? ""}`;
}

function buildQueryString(query?: Record<string, string | number | boolean | undefined>): string {
  if (!query) return "";
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(query)) {
    if (v !== undefined) {
      params.set(k, String(v));
    }
  }
  const encoded = params.toString();
  return encoded ? `?${encoded}` : "";
}

function safeJsonParse(raw: string): unknown {
  try {
    return JSON.parse(raw);
  } catch {
    return raw;
  }
}

/**
 * Generate an RFC 4122 v4 UUID safely across secure HTTPS contexts,
 * non-HTTPS HTTP origins (such as LAN/Tailscale previews), and embedded WebViews
 * where `crypto.randomUUID` may be undefined.
 */
export function generateUuidV4(): string {
  const cryptoObj = globalThis.crypto;
  if (typeof cryptoObj?.randomUUID === "function") {
    return cryptoObj.randomUUID();
  }
  if (typeof cryptoObj?.getRandomValues === "function") {
    const bytes = new Uint8Array(16);
    cryptoObj.getRandomValues(bytes);
    bytes[6] = ((bytes[6] ?? 0) & 0x0f) | 0x40;
    bytes[8] = ((bytes[8] ?? 0) & 0x3f) | 0x80;
    const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`;
  }
  const ts = Date.now().toString(16).padStart(12, "0");
  const randHex = () =>
    Math.floor(Math.random() * 0x10000)
      .toString(16)
      .padStart(4, "0");
  return `${ts.slice(0, 8)}-${ts.slice(8, 12)}-4${randHex().slice(1)}-${(8 + Math.floor(Math.random() * 4)).toString(16)}${randHex().slice(1)}-${randHex()}${randHex()}${randHex()}`;
}
