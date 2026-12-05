#!/usr/bin/env node

/**
 * Deterministic generator for TypeScript OpenAPI operation bindings and
 * AsyncAPI realtime channel bindings from pinned contract files.
 *
 * Reads:
 *   - contracts/external-rest.openapi.json -> sdks/typescript/src/generated/operations.ts
 *   - contracts/asyncapi.json              -> sdks/typescript/src/generated/asyncapi.ts
 */

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");
const CONTRACTS_DIR = join(ROOT, "contracts");
const TS_GEN_DIR = join(ROOT, "sdks/typescript/src/generated");

const HTTP_METHODS = ["get", "post", "put", "patch", "delete"];

function channelToCamel(channel) {
  const parts = channel.split(/[^a-zA-Z0-9]+/).filter(Boolean);
  return parts
    .map((part, idx) =>
      idx === 0 ? part.toLowerCase() : part.charAt(0).toUpperCase() + part.slice(1).toLowerCase(),
    )
    .join("");
}

function generateOperations() {
  const spec = JSON.parse(readFileSync(join(CONTRACTS_DIR, "external-rest.openapi.json"), "utf8"));
  const ops = [];

  for (const [pathTemplate, pathItem] of Object.entries(spec.paths ?? {})) {
    if (!pathItem || typeof pathItem !== "object") continue;
    for (const method of HTTP_METHODS) {
      const op = pathItem[method];
      if (!op || typeof op !== "object" || !op.operationId) continue;
      const pathParams = [...pathTemplate.matchAll(/\{([^}]+)\}/g)].map((m) => m[1]);
      ops.push({
        operationId: op.operationId,
        method: method.toUpperCase(),
        path: pathTemplate,
        pathParams,
        hasBody: Boolean(op.requestBody),
      });
    }
  }

  const lines = [
    "// Auto-generated from contracts/external-rest.openapi.json.",
    "// Do not edit by hand. Regenerate with `node scripts/generate-ts-contracts.mjs`.",
    "",
    'import type { RequestOptions } from "../index.js";',
    "",
    "export interface OpenApiOperationSpec {",
    '  readonly method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";',
    "  readonly path: string;",
    "  readonly pathParams: readonly string[];",
    "  readonly hasBody: boolean;",
    "}",
    "",
    "export interface OperationCallParams {",
    "  path?: Record<string, string | number>;",
    "  query?: Record<string, string | number | boolean | undefined>;",
    "  body?: unknown;",
    "  headers?: Record<string, string>;",
    "  idempotencyKey?: string;",
    "  signal?: AbortSignal;",
    "}",
    "",
    "export interface OperationInvoker {",
    "  request<T = unknown>(path: string, options?: RequestOptions): Promise<T>;",
    "}",
    "",
    "export const OPENAPI_OPERATIONS = {",
  ];

  for (const op of ops) {
    const paramsLiteral = op.pathParams.map((p) => JSON.stringify(p)).join(", ");
    lines.push(
      `  ${op.operationId}: { method: ${JSON.stringify(op.method)}, path: ${JSON.stringify(op.path)}, pathParams: [${paramsLiteral}], hasBody: ${op.hasBody} },`,
    );
  }

  lines.push(
    "} as const satisfies Record<string, OpenApiOperationSpec>;",
    "",
    "export type OpenApiOperationId = keyof typeof OPENAPI_OPERATIONS;",
    "",
    "export function resolveOperationPath(",
    "  template: string,",
    "  pathParams?: Record<string, string | number>,",
    "): string {",
    "  return template.replace(/\\{([^}]+)\\}/g, (_match, key: string) => {",
    "    const val = pathParams?.[key];",
    "    if (val === undefined || val === null) {",
    '      throw new Error("Missing required path parameter: " + key);',
    "    }",
    "    return encodeURIComponent(String(val));",
    "  });",
    "}",
    "",
    "export class EdelOperationsClient {",
    "  private readonly invoker: OperationInvoker;",
    "",
    "  constructor(invoker: OperationInvoker) {",
    "    this.invoker = invoker;",
    "  }",
    "",
    "  call<T = unknown>(",
    "    operationId: OpenApiOperationId,",
    "    params: OperationCallParams = {},",
    "  ): Promise<T> {",
    "    const spec = OPENAPI_OPERATIONS[operationId];",
    "    const resolvedPath = resolveOperationPath(spec.path, params.path);",
    "    return this.invoker.request<T>(resolvedPath, {",
    "      method: spec.method,",
    "      query: params.query,",
    "      body: params.body,",
    "      headers: params.headers,",
    "      idempotencyKey: params.idempotencyKey,",
    "      signal: params.signal,",
    "    });",
    "  }",
    "",
  );

  for (const op of ops) {
    lines.push(
      `  ${op.operationId}<T = unknown>(params: OperationCallParams = {}): Promise<T> {`,
      `    return this.call<T>(${JSON.stringify(op.operationId)}, params);`,
      "  }",
      "",
    );
  }

  lines.push("}", "");

  mkdirSync(TS_GEN_DIR, { recursive: true });
  writeFileSync(join(TS_GEN_DIR, "operations.ts"), lines.join("\n"), "utf8");
  return ops.length;
}

function generateAsyncApi() {
  const spec = JSON.parse(readFileSync(join(CONTRACTS_DIR, "asyncapi.json"), "utf8"));
  const channels = Object.entries(spec.channels ?? {}).map(([name, def]) => ({
    name,
    address: def.address ?? name,
    methodName: channelToCamel(name),
    messages: Object.keys(def.messages ?? {}),
  }));

  const lines = [
    "// Auto-generated from contracts/asyncapi.json.",
    "// Do not edit by hand. Regenerate with `node scripts/generate-ts-contracts.mjs`.",
    "",
    "export const ASYNCAPI_CHANNELS = [",
    ...channels.map((ch) => `  ${JSON.stringify(ch.name)},`),
    "] as const;",
    "",
    "export type AsyncApiChannel = (typeof ASYNCAPI_CHANNELS)[number];",
    "",
    "export interface AsyncApiChannelSpec {",
    "  readonly address: string;",
    "  readonly messages: readonly string[];",
    "}",
    "",
    "export const ASYNCAPI_CHANNEL_SPECS: Record<AsyncApiChannel, AsyncApiChannelSpec> = {",
    ...channels.map(
      (ch) =>
        `  ${JSON.stringify(ch.name)}: { address: ${JSON.stringify(ch.address)}, messages: [${ch.messages.map((m) => JSON.stringify(m)).join(", ")}] },`,
    ),
    "};",
    "",
    "export interface RealtimeChannelSubscribeOptions {",
    "  marketId?: string;",
    "  accountId?: string;",
    "  orderId?: string;",
    "  onMessage?: (frame: unknown) => void;",
    "}",
    "",
    "export interface ChannelSubscriber {",
    "  subscribeChannel(",
    "    channel: AsyncApiChannel,",
    "    options?: RealtimeChannelSubscribeOptions,",
    "  ): () => void;",
    "}",
    "",
    "export class EdelRealtimeChannels {",
    "  private readonly subscriber: ChannelSubscriber;",
    "",
    "  constructor(subscriber: ChannelSubscriber) {",
    "    this.subscriber = subscriber;",
    "  }",
    "",
  ];

  for (const ch of channels) {
    lines.push(
      `  ${ch.methodName}(options: RealtimeChannelSubscribeOptions = {}): () => void {`,
      `    return this.subscriber.subscribeChannel(${JSON.stringify(ch.name)}, options);`,
      "  }",
      "",
    );
  }

  lines.push("}", "");

  mkdirSync(TS_GEN_DIR, { recursive: true });
  writeFileSync(join(TS_GEN_DIR, "asyncapi.ts"), lines.join("\n"), "utf8");
  return channels.length;
}

const opCount = generateOperations();
const chCount = generateAsyncApi();
console.log(
  `[ts-codegen] Generated ${opCount} OpenAPI operations and ${chCount} AsyncAPI channels.`,
);
