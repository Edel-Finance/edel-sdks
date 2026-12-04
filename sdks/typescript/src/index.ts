/**
 * Thin handwritten core for @edel-finance/sdk.
 *
 * Handles environment routing (MainNet and TestNet only), bearer authentication,
 * automatic Idempotency-Key injection on mutating requests, bounded retries,
 * and resilient WebSocket subscriptions. Endpoint types and realtime schemas
 * are generated from contracts/ into src/generated/.
 */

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
}

export interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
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

  constructor(options: EdelClientOptions = {}) {
    this.network = options.network ?? "mainnet";
    const defaults = NETWORK_ENDPOINTS[this.network];
    this.baseUrl = (options.baseUrl ?? defaults.restUrl).replace(/\/$/, "");
    this.realtimeUrl = options.realtimeUrl ?? defaults.realtimeUrl;
    this.token = options.bearerToken ?? options.apiKey;
    this.maxRetries = options.maxRetries ?? 3;
    this.retryBaseDelayMs = options.retryBaseDelayMs ?? 250;
    this.fetchImpl = options.fetchImpl ?? globalThis.fetch;
  }

  async request<T = unknown>(path: string, options: RequestOptions = {}): Promise<T> {
    const method = options.method ?? "GET";
    const url = `${this.baseUrl}${path.startsWith("/") ? path : `/${path}`}`;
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
      headers["Idempotency-Key"] = options.idempotencyKey ?? crypto.randomUUID();
    }

    let lastError: unknown;
    for (let attempt = 0; attempt <= this.maxRetries; attempt++) {
      try {
        const response = await this.fetchImpl(url, {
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

  realtime(options: Omit<EdelRealtimeOptions, "url"> = {}): EdelRealtimeClient {
    return new EdelRealtimeClient({ ...options, url: this.realtimeUrl });
  }
}

export interface EdelRealtimeOptions {
  url: string;
  ticket?: string;
  heartbeatIntervalMs?: number;
  reconnectDelayMs?: number;
}

export interface RealtimeSubscription {
  channel: string;
  marketId?: string;
  accountId?: string;
}

export class EdelRealtimeClient {
  private readonly url: string;
  private readonly ticket?: string;
  private readonly heartbeatIntervalMs: number;
  private readonly reconnectDelayMs: number;
  private ws?: WebSocket;
  private heartbeatTimer?: ReturnType<typeof setInterval>;
  private closed = false;
  private readonly listeners = new Set<(frame: unknown) => void>();

  constructor(options: EdelRealtimeOptions) {
    this.url = options.url;
    this.ticket = options.ticket;
    this.heartbeatIntervalMs = options.heartbeatIntervalMs ?? 20_000;
    this.reconnectDelayMs = options.reconnectDelayMs ?? 1_500;
  }

  connect(): void {
    this.closed = false;
    const target = this.ticket
      ? `${this.url}?ticket=${encodeURIComponent(this.ticket)}`
      : this.url;
    this.ws = new WebSocket(target);
    this.ws.addEventListener("open", () => {
      this.startHeartbeat();
    });
    this.ws.addEventListener("message", (event) => {
      const payload = typeof event.data === "string" ? safeJsonParse(event.data) : event.data;
      for (const listener of this.listeners) {
        listener(payload);
      }
    });
    this.ws.addEventListener("close", () => {
      this.stopHeartbeat();
      if (!this.closed) {
        setTimeout(() => this.connect(), this.reconnectDelayMs);
      }
    });
  }

  subscribe(sub: RealtimeSubscription): void {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      throw new Error("Realtime WebSocket is not connected");
    }
    this.ws.send(
      JSON.stringify({
        type: "subscribe",
        version: "realtime-contract/v1",
        request_id: crypto.randomUUID(),
        channel: sub.channel,
        market_id: sub.marketId,
        account_id: sub.accountId,
      }),
    );
  }

  onMessage(listener: (frame: unknown) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  close(): void {
    this.closed = true;
    this.stopHeartbeat();
    this.ws?.close();
  }

  private startHeartbeat(): void {
    this.stopHeartbeat();
    this.heartbeatTimer = setInterval(() => {
      if (this.ws?.readyState === WebSocket.OPEN) {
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

function safeJsonParse(raw: string): unknown {
  try {
    return JSON.parse(raw);
  } catch {
    return raw;
  }
}
