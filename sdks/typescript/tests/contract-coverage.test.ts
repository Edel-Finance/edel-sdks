import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  ASYNCAPI_CHANNELS,
  type AsyncApiChannel,
  EdelClient,
  OPENAPI_OPERATIONS,
  type OpenApiOperationId,
  type OperationCallParams,
  rest,
} from "../src/index.js";

const CONTRACTS_DIR = resolve(import.meta.dir, "../../../contracts");
const OPENAPI_SPEC = JSON.parse(
  readFileSync(resolve(CONTRACTS_DIR, "external-rest.openapi.json"), "utf8"),
) as {
  paths: Record<
    string,
    Record<string, { operationId?: string; requestBody?: unknown; parameters?: unknown[] }>
  >;
};
const ASYNCAPI_SPEC = JSON.parse(readFileSync(resolve(CONTRACTS_DIR, "asyncapi.json"), "utf8")) as {
  channels: Record<string, { address?: string; messages?: Record<string, unknown> }>;
};

const HTTP_METHODS = ["get", "post", "put", "patch", "delete"] as const;
const MUTATING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

function channelToCamel(channel: string): string {
  const parts = channel.split(/[^a-zA-Z0-9]+/).filter(Boolean);
  return parts
    .map((part, idx) =>
      idx === 0 ? part.toLowerCase() : part.charAt(0).toUpperCase() + part.slice(1).toLowerCase(),
    )
    .join("");
}

describe("100% OpenAPI and AsyncAPI contract coverage (TypeScript SDK)", () => {
  test("covers and mock-invokes 100% of every REST operation in contracts/external-rest.openapi.json", async () => {
    const specOps: Array<{
      operationId: string;
      method: string;
      path: string;
      hasBody: boolean;
    }> = [];

    for (const [pathTemplate, pathItem] of Object.entries(OPENAPI_SPEC.paths)) {
      for (const method of HTTP_METHODS) {
        const op = pathItem[method];
        if (op?.operationId) {
          specOps.push({
            operationId: op.operationId,
            method: method.toUpperCase(),
            path: pathTemplate,
            hasBody: Boolean(op.requestBody),
          });
        }
      }
    }

    expect(specOps.length).toBeGreaterThan(0);

    const sdkOpIds = new Set(Object.keys(OPENAPI_OPERATIONS));
    const missingFromIndex = specOps.filter((op) => !sdkOpIds.has(op.operationId));
    expect(missingFromIndex).toEqual([]);

    const restExports = rest as Record<string, unknown>;
    const missingFromRestGen = specOps.filter(
      (op) => typeof restExports[op.operationId] !== "function",
    );
    expect(missingFromRestGen).toEqual([]);

    const recorded: Array<{
      method: string;
      url: string;
      headers: Record<string, string>;
      body?: string;
    }> = [];

    const mockFetch = (async (input: string | URL | Request, init?: RequestInit) => {
      const url =
        typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
      const method = (init?.method ?? "GET").toUpperCase();
      const headers = (init?.headers ?? {}) as Record<string, string>;
      const body = typeof init?.body === "string" ? init.body : undefined;
      recorded.push({ method, url, headers, body });
      return new Response(JSON.stringify({ ok: true, method, path: new URL(url).pathname }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }) as typeof fetch;

    const client = new EdelClient({
      network: "mainnet",
      bearerToken: "test_contract_token",
      fetchImpl: mockFetch,
    });

    const opsClient = client.operations as unknown as Record<
      string,
      (params?: OperationCallParams) => Promise<{ ok: boolean; method: string; path: string }>
    >;

    for (const op of specOps) {
      expect(typeof opsClient[op.operationId]).toBe("function");

      const pathParams: Record<string, string> = {};
      const expectedPath = op.path.replace(/\{([^}]+)\}/g, (_m, key: string) => {
        const value = `test_${key}`;
        pathParams[key] = value;
        return encodeURIComponent(value);
      });

      const callParams: OperationCallParams = {
        path: pathParams,
        query: { contractTest: "1" },
        ...(op.hasBody ? { body: { sample: op.operationId } } : {}),
      };

      const prevLen = recorded.length;
      const response = await opsClient[op.operationId](callParams);
      expect(recorded.length).toBe(prevLen + 1);

      const req = recorded[recorded.length - 1];
      expect(req.method).toBe(op.method);
      expect(new URL(req.url).pathname).toBe(expectedPath);
      expect(new URL(req.url).searchParams.get("contractTest")).toBe("1");
      expect(req.headers.Authorization).toBe("Bearer test_contract_token");

      if (MUTATING_METHODS.has(op.method)) {
        expect(req.headers["Idempotency-Key"]).toBeTruthy();
      }
      if (op.hasBody) {
        expect(req.body).toBe(JSON.stringify({ sample: op.operationId }));
      }

      expect(response.ok).toBe(true);
      expect(response.method).toBe(op.method);
      expect(response.path).toBe(expectedPath);
    }

    // Also verify callOperation helper works directly
    const directRes = await client.callOperation<{ ok: boolean }>(
      specOps[0].operationId as OpenApiOperationId,
    );
    expect(directRes.ok).toBe(true);
    expect(recorded.length).toBe(specOps.length + 1);
  });

  test("covers and mock-subscribes 100% of every AsyncAPI channel in contracts/asyncapi.json", () => {
    const specChannels = Object.keys(ASYNCAPI_SPEC.channels);
    expect(specChannels.length).toBeGreaterThan(0);

    const sdkChannels = new Set<string>(ASYNCAPI_CHANNELS);
    const missingChannels = specChannels.filter((ch) => !sdkChannels.has(ch));
    expect(missingChannels).toEqual([]);

    const sentFrames: Array<Record<string, unknown>> = [];
    const listeners: Record<string, Array<(ev: unknown) => void>> = {};

    class MockContractWebSocket {
      static readonly OPEN = 1;
      readyState = MockContractWebSocket.OPEN;
      constructor(readonly url: string) {}
      addEventListener(type: string, cb: (ev: unknown) => void) {
        listeners[type] ??= [];
        listeners[type].push(cb);
      }
      send(raw: string) {
        sentFrames.push(JSON.parse(raw) as Record<string, unknown>);
      }
      close() {
        this.readyState = 3;
      }
    }

    const client = new EdelClient({
      network: "testnet",
      webSocketImpl: MockContractWebSocket as unknown as typeof WebSocket,
    });
    const rt = client.realtime({ ticket: "ws_contract_ticket" });
    rt.connect();

    const channelsApi = rt.channels as unknown as Record<
      string,
      (opts?: {
        marketId?: string;
        accountId?: string;
        onMessage?: (frame: unknown) => void;
      }) => () => void
    >;

    const receivedByChannel = new Map<string, unknown[]>();
    const unsubs: Array<() => void> = [];

    for (const channel of specChannels) {
      const methodName = channelToCamel(channel);
      expect(typeof channelsApi[methodName]).toBe("function");

      const unsub = channelsApi[methodName]({
        marketId: "BTC-USD",
        accountId: "acc_test",
        onMessage: (frame) => {
          const list = receivedByChannel.get(channel) ?? [];
          list.push(frame);
          receivedByChannel.set(channel, list);
        },
      });
      unsubs.push(unsub);
    }

    // Trigger open so any queued subscriptions flush, or verify immediate sends
    for (const cb of listeners.open ?? []) {
      cb({});
    }
    for (const cb of listeners.message ?? []) {
      cb({ data: JSON.stringify({ op: "auth_ok", accountId: "acc_test" }) });
    }
    receivedByChannel.clear();

    const subscribedChannels = new Set(
      sentFrames
        .filter((f) => f.type === undefined && f.version === "realtime-subscribe/v1")
        .map((f) => String(f.channel)),
    );

    for (const channel of specChannels) {
      expect(subscribedChannels.has(channel)).toBe(true);
      const mockServerMsg = JSON.stringify({
        channel,
        payload: { ok: true, channel },
      });
      for (const cb of listeners.message ?? []) {
        cb({ data: mockServerMsg });
      }
      expect(receivedByChannel.get(channel)?.length).toBe(1);
    }

    // Also verify subscribeChannel directly
    const directUnsub = rt.subscribeChannel(specChannels[0] as AsyncApiChannel, {
      marketId: "ETH-USD",
    });
    directUnsub();

    for (const unsub of unsubs) {
      unsub();
    }
    rt.close();
  });
});
