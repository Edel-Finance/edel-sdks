/**
 * Thin handwritten core for @edel-finance/sdk.
 *
 * Handles environment routing (MainNet and TestNet only), bearer authentication,
 * automatic Idempotency-Key injection on mutating requests, bounded retries,
 * typed REST helpers, and resilient WebSocket subscriptions. Generated OpenAPI 3.1
 * REST bindings and Protobuf realtime schemas are re-exported under `rest` and `proto`.
 */

import {
  assertDelegatedRouteAllowed,
  type DelegatedTradingAction,
  type DelegatedTradingSigner,
  DelegatedTradingSigningError,
  isExternalWithdrawalRoute,
} from "./delegatedSigning.js";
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
  allocationUpdate,
  campaignUpdate,
  type PreIpoAllocation,
  type PreIpoAllocations,
  type PreIpoCampaign,
  type PreIpoCampaigns,
  type PreIpoCampaignUpdate,
  type PreIpoDepositReceipt,
  type PreIpoDepositRequest,
  type ReferralAccruals,
  type ReferralSummary,
  requireAccountId,
  requireCampaignId,
  validateDeposit,
} from "./pre-ipo.js";
import {
  atomsToDecimal,
  type CreateSwapHistoryChallengeRequest,
  type CreateSwapHistoryChallengeResponse,
  type CreateSwapOrderRequest,
  DEFAULT_QUOTE_TTL_SECONDS,
  DEFAULT_SWAP_ATOM_DECIMALS,
  decimalToAtoms,
  type ListSwapOrdersOptions,
  type ListSwapOrdersQuery,
  type ListSwapOrdersResponse,
  normalizeSwapSettlementMode,
  type PrepareSwapPreapprovalRequest,
  type PrepareSwapPreapprovalResponse,
  resolveSwapBusinessId,
  type SubmitSwapOrderRequest,
  type SwapEarningsQuery,
  type SwapEarningsResponse,
  type SwapFeeBreakdown,
  type SwapInstrumentId,
  type SwapOrder,
  type SwapOrderStatus,
  type SwapOrderStatusEvent,
  type SwapPair,
  type SwapQuote,
  type SwapQuoteRequest,
  type SwapRecipientPreapprovalStatus,
  type SwapV2AllocationInstruction,
  type VerifySwapHistoryChallengeRequest,
  type VerifySwapHistoryChallengeResponse,
  validateMaxSlippageBps,
  validateSwapSettlementMode,
} from "./swap.js";

export * from "./cantonTransfer.js";
export * from "./delegatedSigning.js";
export * from "./dfnsKeyPortability.js";
export * from "./generated/asyncapi.js";
export * from "./generated/operations.js";
export * as proto from "./generated/proto/realtime-streams_pb.js";
export * as rest from "./generated/rest/index.js";
export * from "./offlineRecovery.js";
export type * from "./pre-ipo.js";
export * from "./swap.js";
export * from "./swapReview.js";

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
  delegatedSigner?: DelegatedTradingSigner;
  maxRetries?: number;
  retryBaseDelayMs?: number;
  fetchImpl?: typeof fetch;
  webSocketImpl?: typeof WebSocket;
}

export interface RequestDelegatedIntent {
  readonly accountId: string;
  readonly action: DelegatedTradingAction;
  readonly nonce?: string;
  readonly timestampMs?: number;
}

export interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  query?: Record<string, string | number | boolean | undefined>;
  body?: unknown;
  headers?: Record<string, string>;
  idempotencyKey?: string;
  delegatedIntent?: RequestDelegatedIntent;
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
  private readonly delegatedSigner?: DelegatedTradingSigner;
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
    this.delegatedSigner = options.delegatedSigner;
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

    const baseHeaders: Record<string, string> = {
      Accept: "application/json",
      ...options.headers,
    };

    const routeDescriptor = `${method} ${normalizedPath}`;
    const hasExplicitDelegatedHeader = Object.keys(baseHeaders).some((key) => {
      const lower = key.toLowerCase();
      return lower === "x-edel-key-id" || lower === "x-edel-signature";
    });
    if (hasExplicitDelegatedHeader && isExternalWithdrawalRoute(routeDescriptor)) {
      assertDelegatedRouteAllowed(routeDescriptor);
    }

    const delegatedIntent = options.delegatedIntent;
    let effectiveIdempotencyKey = options.idempotencyKey;
    if (delegatedIntent) {
      assertDelegatedRouteAllowed(routeDescriptor);
      if (!this.delegatedSigner) {
        throw new DelegatedTradingSigningError(
          "delegated_key_id_required",
          "EdelClient requires delegatedSigner to sign delegated requests.",
        );
      }
      if (delegatedIntent.action.kind === "internal_rebalance") {
        const transferId = delegatedIntent.action.transferId.trim();
        if (
          effectiveIdempotencyKey !== undefined &&
          effectiveIdempotencyKey.trim() !== transferId
        ) {
          throw new DelegatedTradingSigningError(
            "delegated_intent_invalid",
            "internal_rebalance_transfer_id_must_match_idempotency_key",
          );
        }
        effectiveIdempotencyKey = transferId;
      }
    }

    if (this.token) {
      baseHeaders.Authorization = `Bearer ${this.token}`;
    }

    let serializedBody: string | undefined;
    if (options.body !== undefined) {
      baseHeaders["Content-Type"] = "application/json";
      serializedBody = JSON.stringify(options.body);
    }

    if (MUTATING_METHODS.has(method)) {
      baseHeaders["Idempotency-Key"] = effectiveIdempotencyKey ?? generateUuidV4();
    }

    let lastError: unknown;
    for (let attempt = 0; attempt <= this.maxRetries; attempt++) {
      const headers: Record<string, string> = { ...baseHeaders };
      if (delegatedIntent && this.delegatedSigner) {
        const signed = await this.delegatedSigner.signRequest({
          route: routeDescriptor,
          accountId: delegatedIntent.accountId,
          action: delegatedIntent.action,
          nonce: attempt === 0 ? delegatedIntent.nonce : undefined,
          timestampMs: attempt === 0 ? delegatedIntent.timestampMs : undefined,
        });
        Object.assign(headers, signed.headers);
      }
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

  listPreIpoCampaigns(): Promise<PreIpoCampaigns> {
    return this.operations.listPreIpoCampaigns();
  }

  getPreIpoCampaign(preIpoCampaignId: string): Promise<PreIpoCampaign> {
    requireCampaignId(preIpoCampaignId);
    return this.operations.getPreIpoCampaign({ path: { preIpoCampaignId } });
  }

  /** Reuse one persisted key and identical inputs until this deposit has a known outcome. */
  depositPreIpoCampaign(
    preIpoCampaignId: string,
    body: PreIpoDepositRequest,
    idempotencyKey: string,
  ): Promise<PreIpoDepositReceipt> {
    requireCampaignId(preIpoCampaignId);
    validateDeposit(body.amountAtoms, idempotencyKey);
    if (body.accountId !== undefined) requireAccountId(body.accountId);
    return this.operations.depositPreIpoCampaign({
      path: { preIpoCampaignId },
      body,
      idempotencyKey,
    });
  }

  getPreIpoAllocations(accountId?: string): Promise<PreIpoAllocations> {
    if (accountId !== undefined) requireAccountId(accountId);
    return this.operations.getPreIpoAllocations({ query: { accountId } });
  }

  getReferralSummary(accountId?: string): Promise<ReferralSummary> {
    if (accountId !== undefined) requireAccountId(accountId);
    return this.operations.getReferralSummary({ query: { accountId } });
  }

  getReferralAccruals(accountId?: string): Promise<ReferralAccruals> {
    if (accountId !== undefined) requireAccountId(accountId);
    return this.operations.getReferralAccruals({ query: { accountId } });
  }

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

  async getSpotTickers(
    urlOverride?: string,
    options?: { signal?: AbortSignal },
  ): Promise<Record<string, TickerSummary> | TickerSummary[]> {
    const targetUrl = resolveSpotTickersUrl(this.baseUrl, urlOverride);
    try {
      const fetchFn = this.fetchImpl;
      const response = await fetchFn(targetUrl, {
        method: "GET",
        headers: { Accept: "application/json" },
        credentials: "omit",
        signal: options?.signal,
      });
      if (!response.ok) {
        return {};
      }
      const text = await response.text();
      if (!text) return {};
      const parsed = safeJsonParse(text);
      if (Array.isArray(parsed)) {
        return parsed as TickerSummary[];
      }
      if (parsed && typeof parsed === "object") {
        const record = parsed as Record<string, unknown>;
        if (Array.isArray(record.tickers)) {
          return record.tickers as TickerSummary[];
        }
        if (record.tickers && typeof record.tickers === "object") {
          return record.tickers as Record<string, TickerSummary>;
        }
        return record as Record<string, TickerSummary>;
      }
      return {};
    } catch {
      return {};
    }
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

  async getSwapPairs(): Promise<SwapPair[]> {
    const raw = await this.request<unknown>("/v2/swaps/pairs");
    const items = Array.isArray(raw)
      ? raw
      : raw && typeof raw === "object" && Array.isArray((raw as { pairs?: unknown }).pairs)
        ? (raw as { pairs: unknown[] }).pairs
        : [];
    return items.map((entry) => normalizeSwapPair(entry));
  }

  async getSwapQuote(body: SwapQuoteRequest, idempotencyKey?: string): Promise<SwapQuote> {
    const maxSlippageBps = validateMaxSlippageBps(body.maxSlippageBps ?? body.slippageBps);
    const amountAtoms = body.amountAtoms ?? decimalToAtoms(body.fromAmount);
    const payload: Record<string, unknown> = {
      fromAsset: body.fromAsset,
      toAsset: body.toAsset,
      amountAtoms,
      maxSlippageBps,
    };
    const resolvedIntegratorId = resolveSwapBusinessId(body);
    if (resolvedIntegratorId) {
      payload.integratorId = resolvedIntegratorId;
    }
    if (body.integratorFeeBps !== undefined) {
      payload.integratorFeeBps = body.integratorFeeBps;
    }
    if (body.settlementMode !== undefined) {
      validateSwapSettlementMode(body.settlementMode);
    }
    const resolvedSenderPartyId =
      typeof body.senderPartyId === "string" && body.senderPartyId.trim().length > 0
        ? body.senderPartyId.trim()
        : undefined;
    if (resolvedSenderPartyId) {
      payload.senderPartyId = resolvedSenderPartyId;
    }
    const resolvedRecipientPartyId =
      typeof body.recipientPartyId === "string" && body.recipientPartyId.trim().length > 0
        ? body.recipientPartyId.trim()
        : undefined;
    if (resolvedRecipientPartyId) {
      payload.recipientPartyId = resolvedRecipientPartyId;
    }
    const raw = await this.request<unknown>("/v2/swaps/quotes", {
      method: "POST",
      body: payload,
      idempotencyKey,
    });
    return normalizeSwapQuote(raw);
  }

  async createSwapOrder(body: CreateSwapOrderRequest, idempotencyKey?: string): Promise<SwapOrder> {
    const maxSlippageBps = validateMaxSlippageBps(body.maxSlippageBps);
    const effectiveIdempotencyKey =
      (typeof idempotencyKey === "string" && idempotencyKey.trim().length > 0
        ? idempotencyKey.trim()
        : typeof body.idempotencyKey === "string" && body.idempotencyKey.trim().length > 0
          ? body.idempotencyKey.trim()
          : "") || `idem_${generateUuidV4()}`;
    const senderPartyId = (body.senderPartyId ?? body.recipientAddress ?? "").trim();
    const payload: Record<string, unknown> = {
      quoteId: body.quoteId,
      idempotencyKey: effectiveIdempotencyKey,
      senderPartyId,
      maxSlippageBps,
    };
    const trimmedReceiver =
      typeof body.receiverPartyId === "string" ? body.receiverPartyId.trim() : "";
    if (trimmedReceiver.length > 0 && trimmedReceiver !== senderPartyId) {
      payload.receiverPartyId = trimmedReceiver;
    }
    if (typeof body.minAmountOutAtoms === "string" && body.minAmountOutAtoms.trim().length > 0) {
      payload.minAmountOutAtoms = body.minAmountOutAtoms.trim();
    }
    const resolvedIntegratorId = resolveSwapBusinessId(body);
    if (resolvedIntegratorId) {
      payload.integratorId = resolvedIntegratorId;
    }
    if (body.settlementMode !== undefined) {
      validateSwapSettlementMode(body.settlementMode);
    }
    const raw = await this.request<unknown>("/v2/swaps/orders", {
      method: "POST",
      body: payload,
      idempotencyKey: effectiveIdempotencyKey,
    });
    return unwrapSwapOrder(raw);
  }

  async getSwapOrder(orderId: string): Promise<SwapOrder> {
    const raw = await this.request<unknown>(`/v2/swaps/orders/${encodeURIComponent(orderId)}`);
    return unwrapSwapOrder(raw);
  }

  async listSwapOrders(
    query?: ListSwapOrdersQuery,
    options?: ListSwapOrdersOptions,
  ): Promise<ListSwapOrdersResponse> {
    const resolvedIntegratorId = resolveSwapBusinessId(query);
    const resolvedPartyId =
      typeof query?.partyId === "string" && query.partyId.trim().length > 0
        ? query.partyId.trim()
        : undefined;
    const rawHistoryToken = options?.historyToken ?? query?.historyToken;
    const resolvedHistoryToken =
      typeof rawHistoryToken === "string" && rawHistoryToken.trim().length > 0
        ? rawHistoryToken.trim()
        : undefined;

    const raw = await this.request<{ orders?: unknown[]; accruedIntegratorFeeAtoms?: unknown }>(
      "/v2/swaps/orders",
      {
        query: query
          ? {
              integratorId: resolvedIntegratorId,
              partyId: resolvedPartyId,
              status: query.status,
              limit: query.limit,
            }
          : undefined,
        headers: resolvedHistoryToken
          ? { "X-Edel-Swap-History-Token": resolvedHistoryToken }
          : undefined,
      },
    );
    const orders = Array.isArray(raw?.orders)
      ? raw.orders.map((entry) => unwrapSwapOrder(entry))
      : [];
    return {
      orders,
      accruedIntegratorFeeAtoms:
        typeof raw?.accruedIntegratorFeeAtoms === "string" ? raw.accruedIntegratorFeeAtoms : "0",
    };
  }

  createSwapHistoryChallenge(
    params: CreateSwapHistoryChallengeRequest,
    idempotencyKey?: string,
  ): Promise<CreateSwapHistoryChallengeResponse> {
    return this.request<CreateSwapHistoryChallengeResponse>("/v2/swaps/history/challenge", {
      method: "POST",
      body: {
        partyId: params.partyId.trim(),
      },
      idempotencyKey,
    });
  }

  verifySwapHistoryChallenge(
    params: VerifySwapHistoryChallengeRequest,
    idempotencyKey?: string,
  ): Promise<VerifySwapHistoryChallengeResponse> {
    return this.request<VerifySwapHistoryChallengeResponse>("/v2/swaps/history/verify", {
      method: "POST",
      body: {
        partyId: params.partyId.trim(),
        publicKey: params.publicKey.trim(),
        signature: params.signature.trim(),
        challengeToken: params.challengeToken.trim(),
      },
      idempotencyKey,
    });
  }

  async submitSwapOrder(
    swapId: string,
    body: SubmitSwapOrderRequest,
    idempotencyKey?: string,
  ): Promise<SwapOrder> {
    const contractIds = Array.isArray(body.userAllocationContractIds)
      ? body.userAllocationContractIds
          .map((id) => (typeof id === "string" ? id.trim() : ""))
          .filter((id) => id.length > 0)
      : [];
    const payload: Record<string, unknown> = {
      userAllocationContractIds: contractIds,
      userAllocationExpiresAtEpochMs: Math.trunc(body.userAllocationExpiresAtEpochMs),
    };
    if (body.maxSlippageBps !== undefined) {
      payload.maxSlippageBps = validateMaxSlippageBps(body.maxSlippageBps);
    }
    if (typeof body.minAmountOutAtoms === "string" && body.minAmountOutAtoms.trim().length > 0) {
      payload.minAmountOutAtoms = body.minAmountOutAtoms.trim();
    }
    if (body.settlementMode !== undefined) {
      validateSwapSettlementMode(body.settlementMode);
    }
    const raw = await this.request<unknown>(
      `/v2/swaps/orders/${encodeURIComponent(swapId)}/submit`,
      {
        method: "POST",
        body: payload,
        idempotencyKey,
      },
    );
    return unwrapSwapOrder(raw);
  }

  async prepareSwapPreapproval(
    body: PrepareSwapPreapprovalRequest,
    idempotencyKey?: string,
  ): Promise<PrepareSwapPreapprovalResponse> {
    const payload: Record<string, unknown> = {
      partyId: body.partyId.trim(),
      asset: body.asset.trim(),
    };
    const resolvedIntegratorId = resolveSwapBusinessId(body);
    if (resolvedIntegratorId) {
      payload.integratorId = resolvedIntegratorId;
    }
    const raw = await this.request<PrepareSwapPreapprovalResponse>(
      "/v2/swaps/preapprovals/prepare",
      {
        method: "POST",
        body: payload,
        idempotencyKey,
      },
    );
    if (
      raw &&
      typeof raw === "object" &&
      raw.alreadyPreapproved === undefined &&
      raw.alreadyActive !== undefined
    ) {
      return {
        ...raw,
        alreadyPreapproved: raw.alreadyActive,
      };
    }
    return raw;
  }

  async getSwapEarnings(query?: SwapEarningsQuery): Promise<SwapEarningsResponse> {
    const resolvedIntegratorId = resolveSwapBusinessId(query);
    const raw = await this.request<SwapEarningsResponse>("/v2/swaps/earnings", {
      query: query
        ? {
            integratorId: resolvedIntegratorId,
            fromEpochMs: query.fromEpochMs,
            toEpochMs: query.toEpochMs,
            asset: query.asset,
          }
        : undefined,
    });
    if (
      raw &&
      typeof raw === "object" &&
      raw.businessId === undefined &&
      typeof raw.integratorId === "string"
    ) {
      return {
        ...raw,
        businessId: raw.integratorId,
      };
    }
    return raw;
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
  fromSequence?: number;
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
  private authenticatedAccount?: string;
  private readonly activeSubscriptions = new Map<
    string,
    RealtimeSubscription & { references: number }
  >();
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
    this.authenticatedAccount = undefined;

    ws.addEventListener("open", () => {
      if (ws !== this.ws) return;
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
      if (ws !== this.ws || this.closed) return;
      const data = (event as MessageEvent).data;
      const payload = typeof data === "string" ? safeJsonParse(data) : data;
      this.trackAuthentication(payload);
      for (const listener of this.listeners) {
        listener(payload);
      }
    });

    ws.addEventListener("close", () => {
      if (ws !== this.ws) return;
      this.authenticatedAccount = undefined;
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
    if (
      sub.fromSequence !== undefined &&
      (!Number.isSafeInteger(sub.fromSequence) || sub.fromSequence < 1)
    ) {
      throw new TypeError("fromSequence must be a positive safe integer");
    }
    const key = subscriptionKey(sub);
    const active = this.activeSubscriptions.get(key) ?? { ...sub, references: 0 };
    if (sub.fromSequence !== undefined && sub.fromSequence !== active.fromSequence) {
      throw new Error("Unsubscribe before changing the replay cursor");
    }
    if (active.references++ === 0) {
      this.activeSubscriptions.set(key, active);
      if (this.isConnected) this.sendSubscribeFrame(active);
    }
    let released = false;
    return () => {
      if (released || this.activeSubscriptions.get(key) !== active) return;
      released = true;
      if (--active.references === 0) this.unsubscribe(active);
    };
  }

  unsubscribe(sub: RealtimeSubscription): void {
    const key = subscriptionKey(sub);
    this.activeSubscriptions.delete(key);
    // The Pre-IPO transport supports subscribe and socket close only. Drop local delivery
    // and future resubscription without sending an unsupported wire command.
    if (sub.channel === "pre_ipo.campaign" || sub.channel === "pre_ipo.allocation") return;
    if (this.isConnected && this.ws && this.canSubscribe(sub)) {
      const payload: Record<string, unknown> = {
        type: "unsubscribe",
        version: "realtime-subscribe/v1",
        requestId: generateUuidV4(),
        channel: sub.channel,
      };
      if (sub.marketId !== undefined) payload.marketId = sub.marketId;
      if (sub.accountId !== undefined) payload.accountId = sub.accountId;
      if (sub.orderId !== undefined) payload.orderId = sub.orderId;
      this.ws.send(JSON.stringify(payload));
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

  /** Send a freshly minted ticket on an open socket. Obtain a new ticket on reconnect. */
  authenticate(ticket: string): void {
    if (!this.isConnected || !this.ws) throw new Error("Realtime WebSocket is not connected");
    if (!ticket.trim()) throw new TypeError("A realtime ticket is required");
    this.ws.send(JSON.stringify({ op: "auth", ticket }));
  }

  subscribePreIpoCampaign(
    preIpoCampaignId: string,
    onUpdate: (event: PreIpoCampaignUpdate, sequence: number) => void,
    fromSequence?: number,
  ): () => void {
    requireCampaignId(preIpoCampaignId);
    return this.subscribePreIpo(
      { channel: "pre_ipo.campaign", marketId: preIpoCampaignId, fromSequence },
      (frame) => campaignUpdate(frame, preIpoCampaignId),
      onUpdate,
    );
  }

  /** Queued until auth_ok binds this socket to the requested account. */
  subscribePreIpoAllocation(
    accountId: string,
    onUpdate: (event: PreIpoAllocation, sequence: number) => void,
    fromSequence?: number,
  ): () => void {
    requireAccountId(accountId);
    return this.subscribePreIpo(
      { channel: "pre_ipo.allocation", accountId, fromSequence },
      (frame) =>
        this.authenticatedAccount === accountId ? allocationUpdate(frame, accountId) : undefined,
      onUpdate,
    );
  }

  private subscribePreIpo<T>(
    sub: RealtimeSubscription,
    parse: (frame: unknown) => { payload: T; sequence: number } | undefined,
    onUpdate: (event: T, sequence: number) => void,
  ): () => void {
    const release = this.subscribe(sub);
    const key = subscriptionKey(sub);
    const stop = this.onMessage((frame) => {
      const event = parse(frame);
      const active = this.activeSubscriptions.get(key);
      if (!event || !active) return;
      onUpdate(event.payload, event.sequence);
      // Reconnect at the next expected frame. Never advance over an observed gap.
      if (active.fromSequence === undefined || active.fromSequence === event.sequence) {
        active.fromSequence = event.sequence + 1;
      }
    });
    return () => {
      stop();
      release();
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

  private trackAuthentication(frame: unknown): void {
    if (!frame || typeof frame !== "object") return;
    const { op, accountId } = frame as Record<string, unknown>;
    if (op === "private_subscriptions_dropped") this.authenticatedAccount = undefined;
    if (op !== "auth_ok" || typeof accountId !== "string" || !accountId) return;
    if (this.authenticatedAccount === accountId) return;
    this.authenticatedAccount = accountId;
    for (const sub of this.activeSubscriptions.values()) {
      if (sub.channel === "pre_ipo.allocation") this.sendSubscribeFrame(sub);
    }
  }

  private canSubscribe(sub: RealtimeSubscription): boolean {
    return (
      sub.channel !== "pre_ipo.allocation" ||
      (!!sub.accountId && sub.accountId === this.authenticatedAccount)
    );
  }

  private sendSubscribeFrame(sub: RealtimeSubscription): void {
    if (!this.ws || this.ws.readyState !== this.webSocketImpl.OPEN) return;
    if (!this.canSubscribe(sub)) return;
    const payload: Record<string, unknown> = {
      version: "realtime-subscribe/v1",
      requestId: generateUuidV4(),
      channel: sub.channel,
    };
    if (sub.marketId !== undefined) payload.marketId = sub.marketId;
    if (sub.accountId !== undefined) payload.accountId = sub.accountId;
    if (sub.orderId !== undefined) payload.orderId = sub.orderId;
    if (sub.fromSequence !== undefined) payload.fromSequence = sub.fromSequence;
    this.ws.send(JSON.stringify(payload));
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

const RELATIVE_URL_SENTINEL_ORIGIN = "https://edel.invalid";

export function resolveSpotTickersUrl(baseUrl: string, urlOverride?: string): string {
  const trimmed = typeof urlOverride === "string" ? urlOverride.trim() : "";
  if (!trimmed) {
    return `${baseUrl}/v2/spot/tickers`;
  }
  if (trimmed.startsWith("/")) {
    if (trimmed.startsWith("//") || trimmed.startsWith("/\\") || trimmed.includes("\\")) {
      throw new RangeError(`Invalid relative spot tickers URL override: ${urlOverride}`);
    }
    let relativeParsed: URL;
    try {
      relativeParsed = new URL(trimmed, RELATIVE_URL_SENTINEL_ORIGIN);
    } catch {
      throw new RangeError(`Invalid spot tickers URL override: ${urlOverride}`);
    }
    if (
      relativeParsed.origin !== RELATIVE_URL_SENTINEL_ORIGIN ||
      relativeParsed.username ||
      relativeParsed.password
    ) {
      throw new RangeError(`Invalid relative spot tickers URL override: ${urlOverride}`);
    }
    return `${relativeParsed.pathname}${relativeParsed.search}`;
  }
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new RangeError(`Invalid spot tickers URL override: ${urlOverride}`);
  }
  if (parsed.username || parsed.password) {
    throw new RangeError("Spot tickers URL override must not include credentials.");
  }
  const isLocalHttp =
    parsed.protocol === "http:" &&
    (parsed.hostname === "localhost" ||
      parsed.hostname === "127.0.0.1" ||
      parsed.hostname === "[::1]");
  if (parsed.protocol !== "https:" && !isLocalHttp) {
    throw new RangeError(
      `Unsupported spot tickers URL protocol "${parsed.protocol}"; expected https or local http.`,
    );
  }
  return parsed.toString();
}

function safeJsonParse(raw: string): unknown {
  try {
    return JSON.parse(raw);
  } catch {
    return raw;
  }
}

function resolveSwapDecimals(value: unknown, fallback = DEFAULT_SWAP_ATOM_DECIMALS): number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0 ? value : fallback;
}

function normalizeSwapPair(raw: unknown): SwapPair {
  const entry = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  if (
    entry.fromAsset &&
    typeof entry.fromAsset === "object" &&
    entry.toAsset &&
    typeof entry.toAsset === "object"
  ) {
    return entry as unknown as SwapPair;
  }
  const baseSymbol = typeof entry.baseAsset === "string" ? entry.baseAsset : "";
  const quoteSymbol = typeof entry.quoteAsset === "string" ? entry.quoteAsset : "";
  const baseDecimals = resolveSwapDecimals(entry.baseDecimals);
  const quoteDecimals = resolveSwapDecimals(entry.quoteDecimals);
  const minAtoms = typeof entry.minQuantityAtoms === "string" ? entry.minQuantityAtoms : "0";
  const maxAtoms = typeof entry.maxSellBaseAtoms === "string" ? entry.maxSellBaseAtoms : "0";
  const lotSizeAtoms =
    typeof entry.lotSizeAtoms === "string" && /^\d+$/.test(entry.lotSizeAtoms)
      ? entry.lotSizeAtoms
      : undefined;
  const networkFeeAtoms =
    typeof entry.networkFeeAtoms === "string" ? entry.networkFeeAtoms : undefined;
  const networkFeeAsset =
    typeof entry.networkFeeAsset === "string" && entry.networkFeeAsset.trim().length > 0
      ? entry.networkFeeAsset.trim()
      : quoteSymbol || undefined;
  return {
    pairId:
      typeof entry.pairId === "string" && entry.pairId.length > 0
        ? entry.pairId
        : `${baseSymbol}/${quoteSymbol}`,
    fromAsset: {
      symbol: baseSymbol,
      name: baseSymbol,
      decimals: baseDecimals,
      chain: "canton",
    },
    toAsset: {
      symbol: quoteSymbol,
      name: quoteSymbol,
      decimals: quoteDecimals,
      chain: "canton",
    },
    minFromAmount: atomsToDecimal(minAtoms, baseDecimals),
    maxFromAmount: atomsToDecimal(maxAtoms, baseDecimals),
    minQuantityAtoms:
      typeof entry.minQuantityAtoms === "string" ? entry.minQuantityAtoms : undefined,
    lotSizeAtoms,
    networkFeeAtoms,
    networkFeeAsset,
    active: entry.active !== false && entry.halted !== true,
  };
}

function normalizeSwapQuote(raw: unknown): SwapQuote {
  const unwrapped =
    raw &&
    typeof raw === "object" &&
    "quote" in raw &&
    (raw as { quote?: unknown }).quote &&
    typeof (raw as { quote?: unknown }).quote === "object"
      ? ((raw as { quote: Record<string, unknown> }).quote as Record<string, unknown>)
      : ((raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>);

  // Already normalized SwapQuote shape (e.g. unit tests / mocks)
  if (
    typeof unwrapped.toAmount === "string" &&
    typeof unwrapped.rate === "string" &&
    unwrapped.fees &&
    typeof unwrapped.fees === "object"
  ) {
    return unwrapped as unknown as SwapQuote;
  }

  const fromAsset = typeof unwrapped.fromAsset === "string" ? unwrapped.fromAsset : "";
  const toAsset = typeof unwrapped.toAsset === "string" ? unwrapped.toAsset : "";
  const fromDecimals = resolveSwapDecimals(unwrapped.fromDecimals);
  const toDecimals = resolveSwapDecimals(unwrapped.toDecimals);
  const fromAmount =
    typeof unwrapped.fromAmount === "string"
      ? unwrapped.fromAmount
      : typeof unwrapped.fromAmountAtoms === "string"
        ? atomsToDecimal(unwrapped.fromAmountAtoms, fromDecimals)
        : "0";
  const toAmount =
    typeof unwrapped.toAmount === "string"
      ? unwrapped.toAmount
      : typeof unwrapped.toAmountAtoms === "string"
        ? atomsToDecimal(unwrapped.toAmountAtoms, toDecimals)
        : "0";
  const minAmountOutAtoms =
    typeof unwrapped.minAmountOutAtoms === "string" ? unwrapped.minAmountOutAtoms : undefined;
  const minReceived =
    typeof unwrapped.minReceived === "string"
      ? unwrapped.minReceived
      : minAmountOutAtoms
        ? atomsToDecimal(minAmountOutAtoms, toDecimals)
        : toAmount;

  const fromNum = Number(fromAmount);
  const toNum = Number(toAmount);
  const computedRate =
    fromNum > 0 && Number.isFinite(toNum / fromNum)
      ? Number((toNum / fromNum).toPrecision(6)).toString()
      : "0";

  const fees = normalizeSwapFeeBreakdown(unwrapped.feeBreakdown, {
    fromAsset,
    fromDecimals,
    toAsset,
    toDecimals,
    quoteFeeDecimals: unwrapped.feeDecimals,
  });

  const ttlMs = typeof unwrapped.ttlMs === "number" ? unwrapped.ttlMs : undefined;
  const ttlSeconds =
    typeof unwrapped.ttlSeconds === "number"
      ? unwrapped.ttlSeconds
      : ttlMs
        ? Math.max(1, Math.round(ttlMs / 1000))
        : DEFAULT_QUOTE_TTL_SECONDS;

  const route =
    Array.isArray(unwrapped.route) &&
    unwrapped.route.every(
      (item): item is string => typeof item === "string" && item.trim().length > 0,
    )
      ? unwrapped.route.map((item) => item.trim())
      : undefined;

  const recipientPreapprovalStatus: SwapRecipientPreapprovalStatus | undefined =
    unwrapped.recipientPreapprovalStatus === "active" ||
    unwrapped.recipientPreapprovalStatus === "missing" ||
    unwrapped.recipientPreapprovalStatus === "unknown"
      ? unwrapped.recipientPreapprovalStatus
      : undefined;
  const preapprovalRequired =
    typeof unwrapped.preapprovalRequired === "boolean" ? unwrapped.preapprovalRequired : undefined;
  const toInstrumentId = normalizeInstrumentId(
    unwrapped.toInstrumentId ?? unwrapped.to_instrument_id,
  );
  const settlementMode = normalizeSwapSettlementMode(unwrapped.settlementMode);
  const integratorId =
    typeof unwrapped.integratorId === "string" || unwrapped.integratorId === null
      ? unwrapped.integratorId
      : undefined;
  const businessId =
    typeof unwrapped.businessId === "string" || unwrapped.businessId === null
      ? unwrapped.businessId
      : integratorId;

  return {
    quoteId: typeof unwrapped.quoteId === "string" ? unwrapped.quoteId : "",
    fromAsset,
    toAsset,
    fromAmount,
    toAmount,
    rate: typeof unwrapped.rate === "string" ? unwrapped.rate : computedRate,
    minReceived,
    minAmountOutAtoms,
    maxSlippageBps:
      typeof unwrapped.maxSlippageBps === "number" ? unwrapped.maxSlippageBps : undefined,
    priceImpactBps: typeof unwrapped.priceImpactBps === "number" ? unwrapped.priceImpactBps : 0,
    estimatedSeconds:
      typeof unwrapped.estimatedSeconds === "number" ? unwrapped.estimatedSeconds : undefined,
    ...(route && route.length > 0 ? { route } : {}),
    ...(recipientPreapprovalStatus !== undefined ? { recipientPreapprovalStatus } : {}),
    ...(preapprovalRequired !== undefined ? { preapprovalRequired } : {}),
    ...(toInstrumentId ? { toInstrumentId } : {}),
    ...(businessId !== undefined ? { businessId } : {}),
    ...(integratorId !== undefined ? { integratorId } : {}),
    ...(settlementMode !== undefined ? { settlementMode } : {}),
    fees,
    quotedAtEpochMs:
      typeof unwrapped.quotedAtEpochMs === "number" ? unwrapped.quotedAtEpochMs : undefined,
    expiresAtEpochMs:
      typeof unwrapped.expiresAtEpochMs === "number"
        ? unwrapped.expiresAtEpochMs
        : Date.now() + ttlSeconds * 1000,
    ttlSeconds,
  };
}

interface FeeAssetDecimalContext {
  fromAsset: string;
  fromDecimals: number;
  toAsset: string;
  toDecimals: number;
}

function inferFeeAssetDecimals(
  feeAsset: string | undefined,
  context: FeeAssetDecimalContext,
): number {
  if (!feeAsset) return context.toDecimals;
  const feeUpper = feeAsset.toUpperCase();
  if (feeUpper === context.fromAsset.trim().toUpperCase()) return context.fromDecimals;
  if (feeUpper === context.toAsset.trim().toUpperCase()) return context.toDecimals;
  return DEFAULT_SWAP_ATOM_DECIMALS;
}

function normalizeSwapFeeBreakdown(
  raw: unknown,
  options: FeeAssetDecimalContext & {
    quoteFeeDecimals?: unknown;
  },
): SwapFeeBreakdown {
  const fb = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const explicitFeeAsset =
    typeof fb.feeAsset === "string" && fb.feeAsset.trim().length > 0
      ? fb.feeAsset.trim()
      : undefined;
  const explicitNetworkFeeAsset =
    typeof fb.networkFeeAsset === "string" && fb.networkFeeAsset.trim().length > 0
      ? fb.networkFeeAsset.trim()
      : undefined;
  const feeAsset = explicitFeeAsset ?? explicitNetworkFeeAsset ?? options.toAsset;
  const networkFeeAsset = explicitNetworkFeeAsset ?? explicitFeeAsset ?? options.toAsset;
  const inferredFeeDecimals = inferFeeAssetDecimals(
    explicitFeeAsset ?? explicitNetworkFeeAsset,
    options,
  );
  const feeDecimals = resolveSwapDecimals(
    fb.feeDecimals ?? options.quoteFeeDecimals,
    inferredFeeDecimals,
  );
  const networkDecimals = resolveSwapDecimals(
    fb.networkFeeDecimals,
    networkFeeAsset.toUpperCase() === feeAsset.toUpperCase()
      ? feeDecimals
      : inferFeeAssetDecimals(networkFeeAsset, options),
  );
  const spotTakerAtoms =
    typeof fb.spotTakerFeeAtoms === "string" && /^\d+$/.test(fb.spotTakerFeeAtoms)
      ? BigInt(fb.spotTakerFeeAtoms)
      : 0n;
  const rfqAtoms =
    typeof fb.rfqFeeAtoms === "string" && /^\d+$/.test(fb.rfqFeeAtoms)
      ? BigInt(fb.rfqFeeAtoms)
      : 0n;
  const legacyRfqAtoms = fb.protocolFeeAtoms ?? fb.edelRfqFeeAtoms;
  const edelRfqFeeAmount = atomsToDecimal(
    fb.spotTakerFeeAtoms === undefined &&
      fb.rfqFeeAtoms === undefined &&
      typeof legacyRfqAtoms === "string" &&
      /^\d+$/.test(legacyRfqAtoms)
      ? legacyRfqAtoms
      : (spotTakerAtoms + rfqAtoms).toString(),
    feeDecimals,
  );
  const edelRfqFeeBps =
    (typeof fb.spotTakerFeeBps === "number" ? fb.spotTakerFeeBps : 0) +
    (typeof fb.rfqFeeBps === "number" ? fb.rfqFeeBps : 0);
  const networkFeeAmount =
    typeof fb.networkFeeAtoms === "string"
      ? atomsToDecimal(fb.networkFeeAtoms, networkDecimals)
      : "0";
  const preapprovalNetworkFeeAtoms =
    typeof fb.preapprovalNetworkFeeAtoms === "string" && /^\d+$/.test(fb.preapprovalNetworkFeeAtoms)
      ? fb.preapprovalNetworkFeeAtoms
      : undefined;
  const preapprovalNetworkFeeAmount =
    preapprovalNetworkFeeAtoms !== undefined
      ? atomsToDecimal(preapprovalNetworkFeeAtoms, networkDecimals)
      : undefined;
  const integratorFeeAmount =
    typeof fb.integratorFeeAtoms === "string"
      ? atomsToDecimal(fb.integratorFeeAtoms, feeDecimals)
      : "0";
  const integratorFeeBps = typeof fb.integratorFeeBps === "number" ? fb.integratorFeeBps : 0;

  return {
    feeAsset,
    edelRfqFeeAmount,
    edelRfqFeeBps,
    networkFeeAmount,
    networkFeeAsset,
    ...(preapprovalNetworkFeeAtoms !== undefined
      ? { preapprovalNetworkFeeAtoms, preapprovalNetworkFeeAmount }
      : {}),
    integratorFeeAmount,
    integratorFeeBps,
  };
}

/** Read an API breakdown, a normalized SDK order, or a cached receipt without trusting a scalar mixed-currency total. */
export function normalizeSwapOrderFees(
  input: Record<string, unknown> | SwapOrder,
): SwapFeeBreakdown {
  const order = input as Record<string, unknown>;
  const fromAsset = typeof order.fromAsset === "string" ? order.fromAsset : "";
  const toAsset = typeof order.toAsset === "string" ? order.toAsset : "";
  if (order.feeBreakdown && typeof order.feeBreakdown === "object")
    return normalizeSwapFeeBreakdown(order.feeBreakdown, {
      fromAsset,
      toAsset,
      fromDecimals: resolveSwapDecimals(order.fromDecimals),
      toDecimals: resolveSwapDecimals(order.toDecimals),
      quoteFeeDecimals: order.feeDecimals,
    });
  const fees =
    order.fees && typeof order.fees === "object" ? (order.fees as Record<string, unknown>) : order;
  const value = (key: string) => (typeof fees[key] === "string" ? fees[key].trim() : "");
  const feeAsset = value("feeAsset") || value("networkFeeAsset") || toAsset;
  return {
    feeAsset,
    networkFeeAsset: value("networkFeeAsset") || feeAsset,
    networkFeeAmount: value("networkFeeAmount") || "0",
    preapprovalNetworkFeeAmount: value("preapprovalNetworkFeeAmount") || undefined,
    edelRfqFeeAmount: value("edelRfqFeeAmount") || value("protocolFeeAmount") || "0",
    edelRfqFeeBps: typeof fees.edelRfqFeeBps === "number" ? fees.edelRfqFeeBps : 0,
    integratorFeeAmount: value("integratorFeeAmount") || "0",
    integratorFeeBps: typeof fees.integratorFeeBps === "number" ? fees.integratorFeeBps : 0,
  };
}

function normalizeInstrumentId(raw: unknown): SwapInstrumentId | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const record = raw as Record<string, unknown>;
  const adminRaw =
    typeof record.admin === "string"
      ? record.admin
      : typeof record.instrument_admin === "string"
        ? record.instrument_admin
        : "";
  const idRaw =
    typeof record.id === "string"
      ? record.id
      : typeof record.instrument_id === "string"
        ? record.instrument_id
        : "";
  const admin = adminRaw.trim();
  const id = idRaw.trim();
  if (!admin || !id) return undefined;
  return { admin, id };
}

function normalizeAllocationInstructions(raw: unknown): SwapV2AllocationInstruction | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const record = raw as Record<string, unknown>;
  const base = raw as SwapV2AllocationInstruction;
  const instrumentId = normalizeInstrumentId(record.instrumentId ?? record.instrument_id);
  const decimals =
    typeof record.decimals === "number" && Number.isFinite(record.decimals)
      ? record.decimals
      : undefined;
  const amountDecimal =
    typeof record.amountDecimal === "string" && record.amountDecimal.trim().length > 0
      ? record.amountDecimal.trim()
      : undefined;
  const synchronizerId =
    typeof record.synchronizerId === "string" && record.synchronizerId.trim().length > 0
      ? record.synchronizerId.trim()
      : undefined;
  const settlementMode = normalizeSwapSettlementMode(record.settlementMode);

  return {
    ...base,
    ...(instrumentId ? { instrumentId } : {}),
    ...(decimals !== undefined ? { decimals } : {}),
    ...(amountDecimal ? { amountDecimal } : {}),
    ...(synchronizerId ? { synchronizerId } : {}),
    ...(settlementMode !== undefined ? { settlementMode } : {}),
  };
}

function unwrapSwapOrder(raw: unknown): SwapOrder {
  const envelope = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const hasOrderEnvelope =
    "order" in envelope && envelope.order && typeof envelope.order === "object";
  const unwrapped = (hasOrderEnvelope ? envelope.order : envelope) as Record<string, unknown>;
  const topLevelSettlementTxId =
    typeof envelope.settlementTxId === "string" ? envelope.settlementTxId : undefined;
  const topLevelAllocationInstructions = normalizeAllocationInstructions(
    envelope.allocationInstructions,
  );

  const orderId =
    typeof unwrapped.orderId === "string" && unwrapped.orderId.length > 0
      ? unwrapped.orderId
      : typeof unwrapped.swapId === "string"
        ? unwrapped.swapId
        : "";
  const swapId =
    typeof unwrapped.swapId === "string" && unwrapped.swapId.length > 0
      ? unwrapped.swapId
      : orderId || undefined;

  const allocationInstructions =
    normalizeAllocationInstructions(unwrapped.allocationInstructions) ??
    topLevelAllocationInstructions;
  const settlementMode =
    normalizeSwapSettlementMode(unwrapped.settlementMode) ??
    normalizeSwapSettlementMode(envelope.settlementMode) ??
    allocationInstructions?.settlementMode;
  const unwrappedIntegratorId =
    typeof unwrapped.integratorId === "string" || unwrapped.integratorId === null
      ? unwrapped.integratorId
      : undefined;
  const unwrappedBusinessId =
    typeof unwrapped.businessId === "string" || unwrapped.businessId === null
      ? unwrapped.businessId
      : unwrappedIntegratorId;

  // Already normalized SwapOrder shape (e.g. unit tests / mocks)
  if (
    typeof unwrapped.fromAmount === "string" &&
    typeof unwrapped.toAmount === "string" &&
    unwrapped.fees &&
    typeof unwrapped.fees === "object"
  ) {
    return {
      ...(unwrapped as unknown as SwapOrder),
      orderId,
      swapId,
      ...(unwrappedBusinessId !== undefined ? { businessId: unwrappedBusinessId } : {}),
      ...(settlementMode !== undefined ? { settlementMode } : {}),
      ...(allocationInstructions ? { allocationInstructions } : {}),
    };
  }

  const fromAsset = typeof unwrapped.fromAsset === "string" ? unwrapped.fromAsset : "";
  const toAsset = typeof unwrapped.toAsset === "string" ? unwrapped.toAsset : "";
  const fromDecimals = resolveSwapDecimals(
    unwrapped.fromDecimals ?? allocationInstructions?.decimals,
  );
  const toDecimals = resolveSwapDecimals(unwrapped.toDecimals);
  const fromAmount =
    typeof unwrapped.fromAmount === "string"
      ? unwrapped.fromAmount
      : typeof unwrapped.fromAmountAtoms === "string"
        ? atomsToDecimal(unwrapped.fromAmountAtoms, fromDecimals)
        : "0";
  const filledAmountOutAtoms =
    typeof unwrapped.filledAmountOutAtoms === "string" &&
    unwrapped.filledAmountOutAtoms.trim().length > 0
      ? unwrapped.filledAmountOutAtoms.trim()
      : undefined;
  const toAmount =
    typeof unwrapped.toAmount === "string"
      ? unwrapped.toAmount
      : filledAmountOutAtoms
        ? atomsToDecimal(filledAmountOutAtoms, toDecimals)
        : typeof unwrapped.toAmountAtoms === "string"
          ? atomsToDecimal(unwrapped.toAmountAtoms, toDecimals)
          : "0";
  const minAmountOutAtoms =
    typeof unwrapped.minAmountOutAtoms === "string" ? unwrapped.minAmountOutAtoms : undefined;
  const minReceived =
    typeof unwrapped.minReceived === "string"
      ? unwrapped.minReceived
      : minAmountOutAtoms
        ? atomsToDecimal(minAmountOutAtoms, toDecimals)
        : toAmount;

  const settlementTxId =
    typeof unwrapped.settlementTxId === "string"
      ? unwrapped.settlementTxId
      : (topLevelSettlementTxId ?? null);
  const settlementTxHash =
    typeof unwrapped.settlementTxHash === "string"
      ? unwrapped.settlementTxHash
      : typeof settlementTxId === "string"
        ? settlementTxId
        : undefined;

  const now = Date.now();
  return {
    orderId,
    swapId,
    quoteId: typeof unwrapped.quoteId === "string" ? unwrapped.quoteId : "",
    idempotencyKey:
      typeof unwrapped.idempotencyKey === "string" ? unwrapped.idempotencyKey : undefined,
    status: (typeof unwrapped.status === "string" ? unwrapped.status : "quoted") as SwapOrderStatus,
    fromAsset,
    toAsset,
    fromAmount,
    toAmount,
    minReceived,
    minAmountOutAtoms,
    maxSlippageBps:
      typeof unwrapped.maxSlippageBps === "number" ? unwrapped.maxSlippageBps : undefined,
    priceImpactBps:
      typeof unwrapped.priceImpactBps === "number" ? unwrapped.priceImpactBps : undefined,
    estimatedSeconds:
      typeof unwrapped.estimatedSeconds === "number" ? unwrapped.estimatedSeconds : undefined,
    senderPartyId:
      typeof unwrapped.senderPartyId === "string" ? unwrapped.senderPartyId : undefined,
    receiverPartyId:
      typeof unwrapped.receiverPartyId === "string" ? unwrapped.receiverPartyId : undefined,
    ...(unwrappedBusinessId !== undefined ? { businessId: unwrappedBusinessId } : {}),
    integratorId: unwrappedIntegratorId,
    ...(settlementMode !== undefined ? { settlementMode } : {}),
    allocationInstructions,
    depositAddress:
      typeof unwrapped.depositAddress === "string" ? unwrapped.depositAddress : undefined,
    txHash: typeof unwrapped.txHash === "string" ? unwrapped.txHash : undefined,
    settlementTxHash,
    settlementTxId,
    unwindTxId:
      typeof unwrapped.unwindTxId === "string" || unwrapped.unwindTxId === null
        ? unwrapped.unwindTxId
        : undefined,
    failureReason:
      typeof unwrapped.failureReason === "string" || unwrapped.failureReason === null
        ? unwrapped.failureReason
        : undefined,
    fees:
      unwrapped.fees && typeof unwrapped.fees === "object"
        ? (unwrapped.fees as SwapFeeBreakdown)
        : normalizeSwapFeeBreakdown(unwrapped.feeBreakdown, {
            fromAsset,
            fromDecimals,
            toAsset,
            toDecimals,
            quoteFeeDecimals: unwrapped.feeDecimals,
          }),
    createdAtEpochMs:
      typeof unwrapped.createdAtEpochMs === "number" ? unwrapped.createdAtEpochMs : now,
    updatedAtEpochMs:
      typeof unwrapped.updatedAtEpochMs === "number" ? unwrapped.updatedAtEpochMs : now,
    expiresAtEpochMs:
      typeof unwrapped.expiresAtEpochMs === "number"
        ? unwrapped.expiresAtEpochMs
        : (allocationInstructions?.lockExpiresAtEpochMs ?? now),
  };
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
