/**
 * Local delegated Ed25519 signing helpers for AllocationV2 trading and authorized
 * internal organization rebalancing. Produces canonical signing payloads byte-for-byte
 * compatible with Edel API and Settlement Verifier, and hard-blocks external withdrawal routes.
 */

export const DELEGATED_ED25519_PAYLOAD_DOMAIN = "edel.custody.allocation_v2.intent.v1" as const;

export const DELEGATED_TRADING_HEADER_NAMES = {
  keyId: "X-Edel-Key-Id",
  timestamp: "X-Edel-Timestamp",
  signature: "X-Edel-Signature",
  nonce: "X-Edel-Nonce",
} as const;

export const DELEGATED_TRADING_ACTION_KINDS = [
  "place_order",
  "cancel_order",
  "batch_place_orders",
  "batch_cancel_orders",
  "internal_rebalance",
] as const;

export type DelegatedTradingActionKind = (typeof DELEGATED_TRADING_ACTION_KINDS)[number];

export const DELEGATED_TRADING_SIGNING_ERROR_CODES = [
  "delegated_key_id_required",
  "delegated_private_key_invalid",
  "delegated_intent_invalid",
  "delegated_external_withdrawal_forbidden",
] as const;

export type DelegatedTradingSigningErrorCode =
  (typeof DELEGATED_TRADING_SIGNING_ERROR_CODES)[number];

export class DelegatedTradingSigningError extends Error {
  readonly code: DelegatedTradingSigningErrorCode;
  readonly detail?: string;

  constructor(code: DelegatedTradingSigningErrorCode, detail?: string) {
    super(detail ? `${code}: ${detail}` : code);
    this.name = "DelegatedTradingSigningError";
    this.code = code;
    this.detail = detail;
  }
}

export type DelegatedOrderSide = "buy" | "sell";
export type DelegatedOrderType = "limit" | "market";
export type DelegatedTimeInForce = "GTC" | "IOC" | "FOK" | "POST_ONLY";
export type DelegatedRebalanceDirection = "mother_to_sub" | "sub_to_mother";

export interface DelegatedPlaceOrderItem {
  readonly marketId: string;
  readonly side: DelegatedOrderSide;
  readonly orderType: DelegatedOrderType;
  readonly quantityAtoms: string;
  readonly priceAtoms?: string;
  readonly clientOrderId?: string;
  readonly timeInForce?: DelegatedTimeInForce;
  readonly reduceOnly?: boolean;
}

export interface DelegatedCancelOrderItem {
  readonly marketId: string;
  readonly orderId?: string;
  readonly clientOrderId?: string;
}

export type DelegatedTradingAction =
  | {
      readonly kind: "place_order";
      readonly order: DelegatedPlaceOrderItem;
    }
  | {
      readonly kind: "cancel_order";
      readonly cancel: DelegatedCancelOrderItem;
    }
  | {
      readonly kind: "batch_place_orders";
      readonly orders: readonly DelegatedPlaceOrderItem[];
    }
  | {
      readonly kind: "batch_cancel_orders";
      readonly cancels: readonly DelegatedCancelOrderItem[];
    }
  | {
      readonly kind: "internal_rebalance";
      readonly organizationId: string;
      readonly motherAccountId: string;
      readonly subAccountId: string;
      readonly direction: DelegatedRebalanceDirection;
      readonly asset: string;
      readonly amountAtoms: string;
      readonly transferId: string;
    };

export interface DelegatedEd25519IntentInput {
  readonly keyId: string;
  readonly timestamp: string;
  readonly accountId: string;
  readonly nonce: string;
  readonly action: DelegatedTradingAction;
}

export type DelegatedPrivateKeyInput = string | Uint8Array | CryptoKey;

export interface DelegatedTradingHeaders {
  readonly [DELEGATED_TRADING_HEADER_NAMES.keyId]: string;
  readonly [DELEGATED_TRADING_HEADER_NAMES.timestamp]: string;
  readonly [DELEGATED_TRADING_HEADER_NAMES.signature]: string;
  readonly [DELEGATED_TRADING_HEADER_NAMES.nonce]: string;
}

export interface SignedDelegatedTradingRequest {
  readonly headers: DelegatedTradingHeaders;
  readonly canonicalPayload: string;
  readonly intentDigest: string;
  readonly signature: string;
  readonly publicKeyHex: string;
}

export interface CreateDelegatedTradingSignerOptions {
  readonly keyId: string;
  readonly privateKey: DelegatedPrivateKeyInput;
  readonly publicKeyHex?: string;
  readonly nowEpochMs?: () => number;
  readonly randomNonce?: () => string;
}

export interface DelegatedSignRequestInput {
  readonly accountId: string;
  readonly action: DelegatedTradingAction;
  readonly route?: string;
  readonly nonce?: string;
  readonly timestampMs?: number;
}

export interface SignDelegatedTradingRequestInput
  extends CreateDelegatedTradingSignerOptions,
    DelegatedSignRequestInput {}

export interface DelegatedTradingSigner {
  readonly keyId: string;
  getPublicKeyHex(): Promise<string>;
  signRequest(input: DelegatedSignRequestInput): Promise<SignedDelegatedTradingRequest>;
  signHeaders(input: DelegatedSignRequestInput): Promise<DelegatedTradingHeaders>;
}

const ED25519_PKCS8_PREFIX = new Uint8Array([
  0x30, 0x2e, 0x02, 0x01, 0x00, 0x30, 0x05, 0x06, 0x03, 0x2b, 0x65, 0x70, 0x04, 0x22, 0x04, 0x20,
]);

const EPOCH_MS_PATTERN = /^[1-9][0-9]{12,15}$/u;
const POSITIVE_ATOM_PATTERN = /^[1-9][0-9]*$/u;
const HEX_64_PATTERN = /^[0-9a-f]{64}$/iu;
const HEX_128_PATTERN = /^[0-9a-f]{128}$/iu;
const LOWER_HEX_64_PATTERN = /^[0-9a-f]{64}$/u;
const UNSIGNED_DECIMAL_PATTERN = /^(\d+)(?:\.(\d+))?$/u;
const ONLY_ZEROS_PATTERN = /^0*$/u;
const EXTERNAL_WITHDRAWAL_PATH_PATTERN = /(?:^|\/)(?:withdrawals|withdraw)(?:\/|$)/iu;

const VALID_TIF = new Set<DelegatedTimeInForce>(["GTC", "IOC", "FOK", "POST_ONLY"]);
const INTENT_KEYS = new Set(["keyId", "timestamp", "accountId", "nonce", "action"]);
const PLACE_ORDER_KEYS = new Set([
  "marketId",
  "side",
  "orderType",
  "quantityAtoms",
  "priceAtoms",
  "clientOrderId",
  "timeInForce",
  "reduceOnly",
]);
const CANCEL_ORDER_KEYS = new Set(["marketId", "orderId", "clientOrderId"]);
const REBALANCE_KEYS = new Set([
  "kind",
  "organizationId",
  "motherAccountId",
  "subAccountId",
  "direction",
  "asset",
  "amountAtoms",
  "transferId",
]);

const textEncoder = new TextEncoder();

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return copy.buffer;
}

function bytesToHex(bytes: Uint8Array): string {
  let hex = "";
  for (const byte of bytes) {
    hex += byte.toString(16).padStart(2, "0");
  }
  return hex;
}

function hexToBytes(hex: string): Uint8Array {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i += 1) {
    bytes[i] = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return bytes;
}

function decodeBase64(raw: string): Uint8Array {
  const cleaned = raw.replace(/\s+/gu, "");
  if (!cleaned || cleaned.length % 4 !== 0 || !/^[A-Za-z0-9+/]+=*$/u.test(cleaned)) {
    throw new DelegatedTradingSigningError("delegated_private_key_invalid", "invalid_base64");
  }
  const binary = atob(cleaned);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function decodeBase64Url(raw: string): Uint8Array {
  const normalized = raw.replace(/-/gu, "+").replace(/_/gu, "/");
  const pad = (4 - (normalized.length % 4)) % 4;
  return decodeBase64(`${normalized}${"=".repeat(pad)}`);
}

function hasPkcs8Prefix(bytes: Uint8Array): boolean {
  if (bytes.byteLength !== 48) return false;
  for (let i = 0; i < ED25519_PKCS8_PREFIX.byteLength; i += 1) {
    if (bytes[i] !== ED25519_PKCS8_PREFIX[i]) return false;
  }
  return true;
}

function wrapSeedAsPkcs8(seed: Uint8Array): Uint8Array {
  const der = new Uint8Array(ED25519_PKCS8_PREFIX.byteLength + 32);
  der.set(ED25519_PKCS8_PREFIX, 0);
  der.set(seed, ED25519_PKCS8_PREFIX.byteLength);
  return der;
}

function normalizePrivateKeyToPkcs8(input: string | Uint8Array): Uint8Array {
  if (input instanceof Uint8Array) {
    if (input.byteLength === 32) return wrapSeedAsPkcs8(input);
    if (input.byteLength === 64) return wrapSeedAsPkcs8(input.subarray(0, 32));
    if (hasPkcs8Prefix(input)) return input;
    throw new DelegatedTradingSigningError("delegated_private_key_invalid", "unsupported_bytes");
  }
  const trimmed = input.trim();
  if (
    trimmed.startsWith("-----BEGIN PRIVATE KEY-----") &&
    trimmed.endsWith("-----END PRIVATE KEY-----")
  ) {
    const body = trimmed
      .slice("-----BEGIN PRIVATE KEY-----".length, -"-----END PRIVATE KEY-----".length)
      .trim();
    const der = decodeBase64(body);
    if (!hasPkcs8Prefix(der)) {
      throw new DelegatedTradingSigningError("delegated_private_key_invalid", "unsupported_pem");
    }
    return der;
  }
  if (HEX_64_PATTERN.test(trimmed)) {
    return wrapSeedAsPkcs8(hexToBytes(trimmed));
  }
  if (HEX_128_PATTERN.test(trimmed)) {
    return wrapSeedAsPkcs8(hexToBytes(trimmed.slice(0, 64)));
  }
  throw new DelegatedTradingSigningError("delegated_private_key_invalid", "unsupported_format");
}

function isCryptoKey(value: unknown): value is CryptoKey {
  return typeof CryptoKey !== "undefined" && value instanceof CryptoKey;
}

function assertNoUnknownKeys(
  record: Record<string, unknown>,
  allowed: ReadonlySet<string>,
  label: string,
): void {
  for (const key of Object.keys(record)) {
    if (!allowed.has(key)) {
      throw new DelegatedTradingSigningError("delegated_intent_invalid", `${label}_unknown_${key}`);
    }
  }
}

function asPlainObject(value: unknown, label: string): Record<string, unknown> {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    throw new DelegatedTradingSigningError("delegated_intent_invalid", `${label}_expected_object`);
  }
  return value as Record<string, unknown>;
}

function requireTrimmedString(value: unknown, label: string, maxLength?: number): string {
  if (typeof value !== "string") {
    throw new DelegatedTradingSigningError("delegated_intent_invalid", `${label}_required`);
  }
  const trimmed = value.trim();
  if (!trimmed || (maxLength !== undefined && trimmed.length > maxLength)) {
    throw new DelegatedTradingSigningError("delegated_intent_invalid", `${label}_invalid`);
  }
  return trimmed;
}

function requirePositiveAtom(value: unknown, label: string): string {
  if (typeof value !== "string" || !POSITIVE_ATOM_PATTERN.test(value)) {
    throw new DelegatedTradingSigningError("delegated_intent_invalid", `${label}_positive_atom`);
  }
  return value;
}

function normalizePlaceOrderItem(raw: unknown): DelegatedPlaceOrderItem {
  const obj = asPlainObject(raw, "order");
  assertNoUnknownKeys(obj, PLACE_ORDER_KEYS, "order");
  const marketId = requireTrimmedString(obj.marketId, "order.marketId");
  const side = obj.side;
  if (side !== "buy" && side !== "sell") {
    throw new DelegatedTradingSigningError("delegated_intent_invalid", "order.side_invalid");
  }
  const orderType = obj.orderType;
  if (orderType !== "limit" && orderType !== "market") {
    throw new DelegatedTradingSigningError("delegated_intent_invalid", "order.orderType_invalid");
  }
  const quantityAtoms = requirePositiveAtom(obj.quantityAtoms, "order.quantityAtoms");
  const priceAtoms =
    obj.priceAtoms !== undefined
      ? requirePositiveAtom(obj.priceAtoms, "order.priceAtoms")
      : undefined;
  if (orderType === "limit" && priceAtoms === undefined) {
    throw new DelegatedTradingSigningError(
      "delegated_intent_invalid",
      "limit_order_requires_price_atoms",
    );
  }
  const clientOrderId =
    obj.clientOrderId !== undefined
      ? requireTrimmedString(obj.clientOrderId, "order.clientOrderId", 128)
      : undefined;
  let timeInForce: DelegatedTimeInForce | undefined;
  if (obj.timeInForce !== undefined) {
    if (
      typeof obj.timeInForce !== "string" ||
      !VALID_TIF.has(obj.timeInForce as DelegatedTimeInForce)
    ) {
      throw new DelegatedTradingSigningError(
        "delegated_intent_invalid",
        "order.timeInForce_invalid",
      );
    }
    timeInForce = obj.timeInForce as DelegatedTimeInForce;
  }
  let reduceOnly: boolean | undefined;
  if (obj.reduceOnly !== undefined) {
    if (typeof obj.reduceOnly !== "boolean") {
      throw new DelegatedTradingSigningError(
        "delegated_intent_invalid",
        "order.reduceOnly_invalid",
      );
    }
    reduceOnly = obj.reduceOnly;
  }
  return {
    marketId,
    side,
    orderType,
    quantityAtoms,
    ...(priceAtoms !== undefined ? { priceAtoms } : {}),
    ...(clientOrderId !== undefined ? { clientOrderId } : {}),
    ...(timeInForce !== undefined ? { timeInForce } : {}),
    ...(reduceOnly !== undefined ? { reduceOnly } : {}),
  };
}

function normalizeCancelOrderItem(raw: unknown): DelegatedCancelOrderItem {
  const obj = asPlainObject(raw, "cancel");
  assertNoUnknownKeys(obj, CANCEL_ORDER_KEYS, "cancel");
  const marketId = requireTrimmedString(obj.marketId, "cancel.marketId");
  const orderId =
    obj.orderId !== undefined ? requireTrimmedString(obj.orderId, "cancel.orderId") : undefined;
  const clientOrderId =
    obj.clientOrderId !== undefined
      ? requireTrimmedString(obj.clientOrderId, "cancel.clientOrderId", 128)
      : undefined;
  if (orderId === undefined && clientOrderId === undefined) {
    throw new DelegatedTradingSigningError(
      "delegated_intent_invalid",
      "cancel_order_requires_order_id_or_client_order_id",
    );
  }
  return {
    marketId,
    ...(orderId !== undefined ? { orderId } : {}),
    ...(clientOrderId !== undefined ? { clientOrderId } : {}),
  };
}

function normalizeAction(raw: unknown): DelegatedTradingAction {
  const obj = asPlainObject(raw, "action");
  const kind = obj.kind;
  switch (kind) {
    case "place_order": {
      assertNoUnknownKeys(obj, new Set(["kind", "order"]), "place_order");
      return { kind, order: normalizePlaceOrderItem(obj.order) };
    }
    case "cancel_order": {
      assertNoUnknownKeys(obj, new Set(["kind", "cancel"]), "cancel_order");
      return { kind, cancel: normalizeCancelOrderItem(obj.cancel) };
    }
    case "batch_place_orders": {
      assertNoUnknownKeys(obj, new Set(["kind", "orders"]), "batch_place_orders");
      if (!Array.isArray(obj.orders) || obj.orders.length === 0 || obj.orders.length > 100) {
        throw new DelegatedTradingSigningError(
          "delegated_intent_invalid",
          "batch_place_orders_size",
        );
      }
      return { kind, orders: obj.orders.map(normalizePlaceOrderItem) };
    }
    case "batch_cancel_orders": {
      assertNoUnknownKeys(obj, new Set(["kind", "cancels"]), "batch_cancel_orders");
      if (!Array.isArray(obj.cancels) || obj.cancels.length === 0 || obj.cancels.length > 100) {
        throw new DelegatedTradingSigningError(
          "delegated_intent_invalid",
          "batch_cancel_orders_size",
        );
      }
      return { kind, cancels: obj.cancels.map(normalizeCancelOrderItem) };
    }
    case "internal_rebalance": {
      assertNoUnknownKeys(obj, REBALANCE_KEYS, "internal_rebalance");
      const direction = obj.direction;
      if (direction !== "mother_to_sub" && direction !== "sub_to_mother") {
        throw new DelegatedTradingSigningError(
          "delegated_intent_invalid",
          "internal_rebalance.direction_invalid",
        );
      }
      return {
        kind,
        organizationId: requireTrimmedString(
          obj.organizationId,
          "internal_rebalance.organizationId",
        ),
        motherAccountId: requireTrimmedString(
          obj.motherAccountId,
          "internal_rebalance.motherAccountId",
        ),
        subAccountId: requireTrimmedString(obj.subAccountId, "internal_rebalance.subAccountId"),
        direction,
        asset: requireTrimmedString(obj.asset, "internal_rebalance.asset"),
        amountAtoms: requirePositiveAtom(obj.amountAtoms, "internal_rebalance.amountAtoms"),
        transferId: requireTrimmedString(obj.transferId, "internal_rebalance.transferId"),
      };
    }
    default:
      throw new DelegatedTradingSigningError("delegated_intent_invalid", "action.kind_unsupported");
  }
}

function canonicalizeJsonValue(value: unknown): string {
  if (Array.isArray(value)) {
    return `[${value.map(canonicalizeJsonValue).join(",")}]`;
  }
  if (value !== null && typeof value === "object") {
    const record = value as Record<string, unknown>;
    const keys = Object.keys(record)
      .filter((key) => record[key] !== undefined)
      .sort((left, right) => Number(left > right) - Number(left < right));
    return `{${keys
      .map((key) => `${JSON.stringify(key)}:${canonicalizeJsonValue(record[key])}`)
      .join(",")}}`;
  }
  return JSON.stringify(value);
}

/**
 * Returns true when a route or request path targets any external withdrawal endpoint,
 * including trader, spot, organization mother-account, and revenue withdrawals.
 * Delegated Ed25519 keys are strictly barred from signing external withdrawals.
 */
export function isExternalWithdrawalRoute(routeOrPath: string): boolean {
  const trimmed = routeOrPath.trim();
  const withoutMethod = trimmed.replace(/^[A-Za-z]+\s+/u, "");
  const withoutQuery = withoutMethod.split(/[?#]/u)[0];
  let decoded = withoutQuery;
  try {
    decoded = decodeURIComponent(withoutQuery);
  } catch {
    decoded = withoutQuery;
  }
  const normalized = decoded.startsWith("/") ? decoded : `/${decoded}`;
  return EXTERNAL_WITHDRAWAL_PATH_PATTERN.test(normalized);
}

/**
 * Hard-blocks delegated Ed25519 signing for external withdrawal routes before any signature
 * or network call can be generated.
 */
export function assertDelegatedRouteAllowed(routeOrPath: string): void {
  if (isExternalWithdrawalRoute(routeOrPath)) {
    throw new DelegatedTradingSigningError(
      "delegated_external_withdrawal_forbidden",
      `External withdrawal route "${routeOrPath}" requires owner Passkey authorization and cannot be signed with a delegated trading key.`,
    );
  }
}

/**
 * Converts a positive decimal amount or price string into canonical 10-decimal integer atoms
 * without floating-point precision loss, matching backend `canonicalDecimalToPositiveAtoms`.
 */
export function decimalToPositiveCanonicalAtoms(value: string | number, scale = 10): string {
  if (!Number.isInteger(scale) || scale < 0 || scale > 10) {
    throw new DelegatedTradingSigningError("delegated_intent_invalid", "decimal_scale_invalid");
  }
  const text = typeof value === "number" ? String(value) : value.trim();
  const match = UNSIGNED_DECIMAL_PATTERN.exec(text);
  if (!match) {
    throw new DelegatedTradingSigningError("delegated_intent_invalid", "decimal_malformed");
  }
  const whole = match[1];
  const fraction = match[2] ?? "";
  if (!ONLY_ZEROS_PATTERN.test(fraction.slice(scale))) {
    throw new DelegatedTradingSigningError("delegated_intent_invalid", "decimal_too_many_places");
  }
  const atoms = BigInt(`${whole}${fraction.slice(0, scale).padEnd(scale, "0")}`);
  if (atoms <= 0n) {
    throw new DelegatedTradingSigningError("delegated_intent_invalid", "decimal_must_be_positive");
  }
  return atoms.toString();
}

/**
 * Deterministic domain-separated canonical payload for delegated Ed25519 trading intents.
 * Matches backend `buildDelegatedEd25519CanonicalPayload` byte-for-byte.
 */
export function buildDelegatedEd25519CanonicalPayload(input: DelegatedEd25519IntentInput): string {
  const obj = asPlainObject(input, "intent");
  assertNoUnknownKeys(obj, INTENT_KEYS, "intent");
  const keyId = requireTrimmedString(obj.keyId, "keyId", 128);
  if (typeof obj.timestamp !== "string" || !EPOCH_MS_PATTERN.test(obj.timestamp)) {
    throw new DelegatedTradingSigningError("delegated_intent_invalid", "timestamp_epoch_ms");
  }
  const accountId = requireTrimmedString(obj.accountId, "accountId");
  const nonce = requireTrimmedString(obj.nonce, "nonce", 128);
  const action = normalizeAction(obj.action);
  const normalized: DelegatedEd25519IntentInput = {
    keyId,
    timestamp: obj.timestamp,
    accountId,
    nonce,
    action,
  };
  return `${DELEGATED_ED25519_PAYLOAD_DOMAIN}\n${canonicalizeJsonValue(normalized)}`;
}

/** SHA-256 digest (`sha256:<64 lowercase hex>`) over the canonical delegated Ed25519 payload. */
export async function hashDelegatedEd25519Intent(
  input: DelegatedEd25519IntentInput,
): Promise<string> {
  const canonicalPayload = buildDelegatedEd25519CanonicalPayload(input);
  const digest = await globalThis.crypto.subtle.digest(
    "SHA-256",
    toArrayBuffer(textEncoder.encode(canonicalPayload)),
  );
  return `sha256:${bytesToHex(new Uint8Array(digest))}`;
}

/** Verifies a 128-char hex Ed25519 signature against a canonical payload and 64-char hex pubkey. */
export async function verifyDelegatedEd25519Signature(input: {
  readonly publicKeyHex: string;
  readonly canonicalPayload: string;
  readonly signatureHex: string;
}): Promise<boolean> {
  if (!LOWER_HEX_64_PATTERN.test(input.publicKeyHex) || !HEX_128_PATTERN.test(input.signatureHex)) {
    return false;
  }
  const publicKey = await globalThis.crypto.subtle.importKey(
    "raw",
    toArrayBuffer(hexToBytes(input.publicKeyHex)),
    { name: "Ed25519" },
    false,
    ["verify"],
  );
  return globalThis.crypto.subtle.verify(
    "Ed25519",
    publicKey,
    toArrayBuffer(hexToBytes(input.signatureHex)),
    toArrayBuffer(textEncoder.encode(input.canonicalPayload)),
  );
}

interface ResolvedSigningMaterial {
  readonly cryptoKey: CryptoKey;
  readonly publicKeyHex: string;
}

async function resolveSigningMaterial(
  input: DelegatedPrivateKeyInput,
  explicitPublicKeyHex?: string,
): Promise<ResolvedSigningMaterial> {
  if (isCryptoKey(input)) {
    if (input.type !== "private" || input.algorithm.name !== "Ed25519") {
      throw new DelegatedTradingSigningError("delegated_private_key_invalid", "not_ed25519_key");
    }
    if (explicitPublicKeyHex !== undefined) {
      const normalized = explicitPublicKeyHex.trim().toLowerCase();
      if (!LOWER_HEX_64_PATTERN.test(normalized)) {
        throw new DelegatedTradingSigningError(
          "delegated_private_key_invalid",
          "invalid_public_key_hex",
        );
      }
      return { cryptoKey: input, publicKeyHex: normalized };
    }
    if (!input.extractable) {
      throw new DelegatedTradingSigningError(
        "delegated_private_key_invalid",
        "public_key_hex_required_for_non_extractable_key",
      );
    }
    const jwk = await globalThis.crypto.subtle.exportKey("jwk", input);
    return {
      cryptoKey: input,
      publicKeyHex: bytesToHex(decodeBase64Url(jwk.x as string)),
    };
  }

  const pkcs8 = normalizePrivateKeyToPkcs8(input);
  const cryptoKey = await globalThis.crypto.subtle.importKey(
    "pkcs8",
    toArrayBuffer(pkcs8),
    { name: "Ed25519" },
    true,
    ["sign"],
  );
  const jwk = await globalThis.crypto.subtle.exportKey("jwk", cryptoKey);
  return {
    cryptoKey,
    publicKeyHex: bytesToHex(decodeBase64Url(jwk.x as string)),
  };
}

/**
 * Creates a reusable local Ed25519 delegated trading signer. Key material is imported once
 * and cached in memory so each signed request completes locally in sub-millisecond time
 * without Passkey prompts, while hard-blocking external withdrawal routes.
 */
export function createDelegatedTradingSigner(
  options: CreateDelegatedTradingSignerOptions,
): DelegatedTradingSigner {
  const keyId = options.keyId.trim();
  if (!keyId || keyId.length > 128) {
    throw new DelegatedTradingSigningError("delegated_key_id_required", "keyId must be 1..128");
  }
  if (!isCryptoKey(options.privateKey)) {
    normalizePrivateKeyToPkcs8(options.privateKey);
  }
  const nowEpochMs = options.nowEpochMs ?? (() => Date.now());
  const randomNonce = options.randomNonce ?? (() => globalThis.crypto.randomUUID());

  let cachedMaterialPromise: Promise<ResolvedSigningMaterial> | undefined;
  const loadMaterial = (): Promise<ResolvedSigningMaterial> => {
    if (!cachedMaterialPromise) {
      cachedMaterialPromise = resolveSigningMaterial(options.privateKey, options.publicKeyHex);
    }
    return cachedMaterialPromise;
  };

  async function signRequest(
    input: DelegatedSignRequestInput,
  ): Promise<SignedDelegatedTradingRequest> {
    if (input.route !== undefined) {
      assertDelegatedRouteAllowed(input.route);
    }
    const timestamp = String(Math.trunc(input.timestampMs ?? nowEpochMs()));
    const nonce = (input.nonce?.trim() || randomNonce()).trim();
    const intent: DelegatedEd25519IntentInput = {
      keyId,
      timestamp,
      accountId: input.accountId,
      nonce,
      action: input.action,
    };
    const canonicalPayload = buildDelegatedEd25519CanonicalPayload(intent);
    const payloadBytes = toArrayBuffer(textEncoder.encode(canonicalPayload));
    const material = await loadMaterial();
    const [sigBuffer, digestBuffer] = await Promise.all([
      globalThis.crypto.subtle.sign("Ed25519", material.cryptoKey, payloadBytes),
      globalThis.crypto.subtle.digest("SHA-256", payloadBytes),
    ]);
    const signature = bytesToHex(new Uint8Array(sigBuffer));
    const intentDigest = `sha256:${bytesToHex(new Uint8Array(digestBuffer))}`;
    return {
      headers: {
        [DELEGATED_TRADING_HEADER_NAMES.keyId]: keyId,
        [DELEGATED_TRADING_HEADER_NAMES.timestamp]: timestamp,
        [DELEGATED_TRADING_HEADER_NAMES.signature]: signature,
        [DELEGATED_TRADING_HEADER_NAMES.nonce]: nonce,
      },
      canonicalPayload,
      intentDigest,
      signature,
      publicKeyHex: material.publicKeyHex,
    };
  }

  return {
    keyId,
    async getPublicKeyHex(): Promise<string> {
      const material = await loadMaterial();
      return material.publicKeyHex;
    },
    signRequest,
    async signHeaders(input: DelegatedSignRequestInput): Promise<DelegatedTradingHeaders> {
      const signed = await signRequest(input);
      return signed.headers;
    },
  };
}

/**
 * One-shot helper that signs a delegated Ed25519 trading or internal rebalance request locally
 * and produces canonical `X-Edel-Key-Id`, `X-Edel-Timestamp`, `X-Edel-Signature`, and
 * `X-Edel-Nonce` headers while hard-blocking external withdrawal routes.
 */
export function signDelegatedTradingRequest(
  input: SignDelegatedTradingRequestInput,
): Promise<SignedDelegatedTradingRequest> {
  const signer = createDelegatedTradingSigner({
    keyId: input.keyId,
    privateKey: input.privateKey,
    publicKeyHex: input.publicKeyHex,
    nowEpochMs: input.nowEpochMs,
    randomNonce: input.randomNonce,
  });
  return signer.signRequest({
    accountId: input.accountId,
    action: input.action,
    route: input.route,
    nonce: input.nonce,
    timestampMs: input.timestampMs,
  });
}
