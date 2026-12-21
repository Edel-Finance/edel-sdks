/**
 * Browser DFNS key portability helper wrapping isolated Web Worker encrypted-share
 * `Keys:Export` and `Keys:Import` flows. Raw private key fields are rejected before any
 * API call, and DFNS entitlement errors surface cleanly as
 * `dfns_key_portability_entitlement_disabled`.
 */

export const DFNS_KEY_PORTABILITY_ERROR_CODES = [
  "dfns_key_portability_entitlement_disabled",
  "dfns_key_portability_raw_key_forbidden",
  "dfns_key_portability_response_invalid",
  "dfns_key_portability_request_failed",
  "dfns_key_portability_worker_error",
  "dfns_key_portability_worker_timeout",
  "dfns_key_portability_invalid_input",
] as const;

export type DfnsKeyPortabilityErrorCode = (typeof DFNS_KEY_PORTABILITY_ERROR_CODES)[number];

export class DfnsKeyPortabilityError extends Error {
  readonly code: DfnsKeyPortabilityErrorCode;
  readonly status?: number;
  readonly endpoint?: string;
  readonly detail?: string;

  constructor(
    code: DfnsKeyPortabilityErrorCode,
    options?: {
      readonly status?: number;
      readonly endpoint?: string;
      readonly detail?: string;
    },
  ) {
    super(options?.detail ? `${code}: ${options.detail}` : code);
    this.name = "DfnsKeyPortabilityError";
    this.code = code;
    this.status = options?.status;
    this.endpoint = options?.endpoint;
    this.detail = options?.detail;
  }
}

export function isDfnsKeyPortabilityEntitlementDisabledError(
  error: unknown,
): error is DfnsKeyPortabilityError {
  return (
    error instanceof DfnsKeyPortabilityError &&
    error.code === "dfns_key_portability_entitlement_disabled"
  );
}

export const DFNS_KEY_PORTABILITY_PROTOCOLS = [
  "CGGMP21",
  "BINCGGMP21",
  "FROST",
  "FROST_BITCOIN",
] as const;
export type DfnsKeyPortabilityProtocol = (typeof DFNS_KEY_PORTABILITY_PROTOCOLS)[number];

export const DFNS_KEY_PORTABILITY_CURVES = ["ed25519", "secp256k1", "stark"] as const;
export type DfnsKeyPortabilityCurve = (typeof DFNS_KEY_PORTABILITY_CURVES)[number];

export interface DfnsKeyPortabilitySupportedScheme {
  readonly protocol: DfnsKeyPortabilityProtocol;
  readonly curve: DfnsKeyPortabilityCurve;
}

export const DFNS_KEY_PORTABILITY_DEFAULT_SCHEMES: readonly DfnsKeyPortabilitySupportedScheme[] = [
  { protocol: "FROST", curve: "ed25519" },
];

export interface DfnsEncryptedKeyShare {
  readonly signerId: string;
  readonly encryptedKeyShare: string;
}

export interface DfnsKeyPortabilitySigner {
  readonly signerId: string;
  readonly encryptionKey: string;
}

export interface DfnsKeyPortabilitySignerCluster {
  readonly clusterId: string;
  readonly signers: readonly DfnsKeyPortabilitySigner[];
}

export interface DfnsKeyPortabilitySignersResponse {
  readonly clusters: readonly DfnsKeyPortabilitySignerCluster[];
}

export type DfnsKeyPortabilityFirstFactor =
  | {
      readonly kind: "Fido2";
      readonly credentialAssertion: {
        readonly credId: string;
        readonly clientData: string;
        readonly signature: string;
        readonly authenticatorData: string;
        readonly algorithm?: string;
        readonly userHandle?: string;
      };
    }
  | {
      readonly kind: "Key";
      readonly credentialAssertion: {
        readonly credId: string;
        readonly clientData: string;
        readonly signature: string;
      };
    };

export interface DfnsKeyPortabilityChallenge {
  readonly challenge: string;
  readonly challengeIdentifier: string;
  readonly allowCredentials: {
    readonly key: ReadonlyArray<{ readonly type: "public-key"; readonly id: string }>;
    readonly webauthn: ReadonlyArray<{ readonly type: "public-key"; readonly id: string }>;
  };
  readonly userVerification: string;
}

export interface DfnsKeyExportResponse {
  readonly publicKey: string;
  readonly protocol: DfnsKeyPortabilityProtocol;
  readonly curve: DfnsKeyPortabilityCurve;
  readonly minSigners: number;
  readonly encryptedKeyShares: readonly DfnsEncryptedKeyShare[];
}

export interface DfnsKeyImportResponse {
  readonly id: string;
  readonly scheme: string;
  readonly curve: string;
  readonly publicKey: string;
  readonly status: string;
  readonly custodial: boolean;
  readonly imported?: boolean;
  readonly name?: string;
}

export interface DfnsPrepareKeyExportInput {
  readonly keyId: string;
  readonly encryptionKey: string;
  readonly supportedSchemes?: readonly DfnsKeyPortabilitySupportedScheme[];
  readonly challengeIdentifier?: string;
  readonly firstFactor?: DfnsKeyPortabilityFirstFactor;
}

export type DfnsPrepareKeyExportResponse =
  | { readonly phase: "challenge"; readonly challenge: DfnsKeyPortabilityChallenge }
  | { readonly phase: "completed"; readonly exportResult: DfnsKeyExportResponse };

export interface DfnsPrepareKeyImportInput {
  readonly name: string;
  readonly protocol: DfnsKeyPortabilityProtocol;
  readonly curve: DfnsKeyPortabilityCurve;
  readonly minSigners: number;
  readonly encryptedKeyShares: readonly DfnsEncryptedKeyShare[];
  readonly masterKey?: boolean;
  readonly challengeIdentifier?: string;
  readonly firstFactor?: DfnsKeyPortabilityFirstFactor;
}

export type DfnsPrepareKeyImportResponse =
  | { readonly phase: "challenge"; readonly challenge: DfnsKeyPortabilityChallenge }
  | { readonly phase: "completed"; readonly importResult: DfnsKeyImportResponse };

export type DfnsKeyPortabilityWorkerRequest =
  | {
      readonly type: "dfns_key_export_init";
      readonly requestId: string;
      readonly supportedSchemes: readonly DfnsKeyPortabilitySupportedScheme[];
    }
  | {
      readonly type: "dfns_key_export_decrypt";
      readonly requestId: string;
      readonly exportResult: DfnsKeyExportResponse;
    }
  | {
      readonly type: "dfns_key_import_encrypt";
      readonly requestId: string;
      readonly signers: readonly DfnsKeyPortabilitySigner[];
      readonly protocol: DfnsKeyPortabilityProtocol;
      readonly curve: DfnsKeyPortabilityCurve;
      readonly minSigners: number;
      readonly sourceHandleId?: string;
    };

export type DfnsKeyPortabilityWorkerResponse =
  | {
      readonly type: "dfns_key_export_init_ok";
      readonly requestId: string;
      readonly encryptionKey: string;
    }
  | {
      readonly type: "dfns_key_export_decrypt_ok";
      readonly requestId: string;
      readonly handleId: string;
      readonly publicKey: string;
      readonly protocol: DfnsKeyPortabilityProtocol;
      readonly curve: DfnsKeyPortabilityCurve;
    }
  | {
      readonly type: "dfns_key_import_encrypt_ok";
      readonly requestId: string;
      readonly encryptedKeyShares: readonly DfnsEncryptedKeyShare[];
      readonly minSigners?: number;
    }
  | {
      readonly type: "dfns_key_worker_error";
      readonly requestId: string;
      readonly code?: string;
      readonly message: string;
    };

export interface DfnsKeyPortabilityWorkerLike {
  postMessage(message: unknown): void;
  addEventListener(type: "message" | "error", listener: (event: unknown) => void): void;
  removeEventListener(type: "message" | "error", listener: (event: unknown) => void): void;
  terminate(): void;
}

export interface DfnsKeyPortabilityTransport {
  request<T = unknown>(
    path: string,
    options?: {
      method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
      body?: unknown;
      signal?: AbortSignal;
    },
  ): Promise<T>;
}

export interface CreateDfnsKeyPortabilityHelperOptions {
  readonly client: DfnsKeyPortabilityTransport;
  readonly worker: DfnsKeyPortabilityWorkerLike | (() => DfnsKeyPortabilityWorkerLike);
  readonly workerTimeoutMs?: number;
  readonly requestIdFactory?: () => string;
}

export interface DfnsBrowserKeyExportInput {
  readonly keyId: string;
  readonly supportedSchemes?: readonly DfnsKeyPortabilitySupportedScheme[];
  readonly signChallenge: (
    challenge: DfnsKeyPortabilityChallenge,
  ) => Promise<DfnsKeyPortabilityFirstFactor>;
  readonly signal?: AbortSignal;
}

export interface DfnsBrowserKeyExportResult {
  readonly keyId: string;
  readonly handleId: string;
  readonly publicKey: string;
  readonly protocol: DfnsKeyPortabilityProtocol;
  readonly curve: DfnsKeyPortabilityCurve;
  readonly minSigners: number;
  readonly encryptedShareCount: number;
}

export interface DfnsBrowserKeyImportInput {
  readonly name: string;
  readonly protocol?: DfnsKeyPortabilityProtocol;
  readonly curve?: DfnsKeyPortabilityCurve;
  readonly minSigners?: number;
  readonly clusterId?: string;
  readonly masterKey?: boolean;
  readonly sourceHandleId?: string;
  readonly signChallenge: (
    challenge: DfnsKeyPortabilityChallenge,
  ) => Promise<DfnsKeyPortabilityFirstFactor>;
  readonly signal?: AbortSignal;
}

export interface DfnsBrowserKeyImportResult {
  readonly importResult: DfnsKeyImportResponse;
  readonly clusterId: string;
  readonly signerCount: number;
}

export interface DfnsKeyPortabilityHelper {
  listSigners(options?: {
    readonly signal?: AbortSignal;
  }): Promise<DfnsKeyPortabilitySignersResponse>;
  prepareExport(
    input: DfnsPrepareKeyExportInput,
    options?: { readonly signal?: AbortSignal },
  ): Promise<DfnsPrepareKeyExportResponse>;
  prepareImport(
    input: DfnsPrepareKeyImportInput,
    options?: { readonly signal?: AbortSignal },
  ): Promise<DfnsPrepareKeyImportResponse>;
  exportKey(input: DfnsBrowserKeyExportInput): Promise<DfnsBrowserKeyExportResult>;
  importKey(input: DfnsBrowserKeyImportInput): Promise<DfnsBrowserKeyImportResult>;
  terminate(): void;
}

const SIGNERS_ENDPOINT = "/v2/custody/dfns/signers";
const EXPORT_PREPARE_ENDPOINT = "/v2/custody/dfns/export/prepare";
const IMPORT_PREPARE_ENDPOINT = "/v2/custody/dfns/import/prepare";
const DEFAULT_WORKER_TIMEOUT_MS = 30_000;

const PEM_PRIVATE_KEY_PATTERN = /-----BEGIN [^-]*PRIVATE KEY-----/iu;
const ED25519_PKCS8_BASE64_PREFIX = "MC4CAQAwBQYDK2VwBCIEI";
const RAW_HEX_KEY_PATTERN = /^(?:0x)?(?:[0-9a-f]{64}|[0-9a-f]{128})$/iu;
const BASE64_OR_URL_PATTERN = /^[A-Za-z0-9+/_-]+={0,2}$/u;
const MIN_ENCRYPTED_SHARE_BYTES = 80;
const FORBIDDEN_RAW_KEY_FIELDS: ReadonlySet<string> = new Set([
  "privatekey",
  "rawprivatekey",
  "secretkey",
  "seed",
  "seedhex",
  "mnemonic",
  "plaintextkey",
  "privatekeypem",
  "privatekeyhex",
]);

const VALID_PROTOCOLS: ReadonlySet<string> = new Set(DFNS_KEY_PORTABILITY_PROTOCOLS);
const VALID_CURVES: ReadonlySet<string> = new Set(DFNS_KEY_PORTABILITY_CURVES);

function normalizeFieldName(key: string): string {
  return key.toLowerCase().replace(/[_-]/gu, "");
}

function decodeBase64Flexible(raw: string): Uint8Array | null {
  const trimmed = raw.trim();
  if (!trimmed || !BASE64_OR_URL_PATTERN.test(trimmed)) return null;
  const standard = trimmed.replace(/-/gu, "+").replace(/_/gu, "/");
  const mod = standard.length % 4;
  if (mod === 1) return null;
  const padded = mod === 0 ? standard : `${standard}${"=".repeat(4 - mod)}`;
  try {
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}

function assertEncryptedShareNotRawKey(value: unknown): void {
  if (typeof value !== "string") return;
  const trimmed = value.trim();
  if (RAW_HEX_KEY_PATTERN.test(trimmed)) {
    throw new DfnsKeyPortabilityError("dfns_key_portability_raw_key_forbidden", {
      status: 400,
      detail: "raw_key_hex_in_encrypted_share",
    });
  }
  const decoded = decodeBase64Flexible(trimmed);
  if (decoded && (decoded.byteLength === 32 || decoded.byteLength === 64)) {
    throw new DfnsKeyPortabilityError("dfns_key_portability_raw_key_forbidden", {
      status: 400,
      detail: "raw_key_bytes_in_encrypted_share",
    });
  }
}

function inspectForRawKeyMaterial(payload: unknown, visited: WeakSet<object>): void {
  if (typeof payload === "string") {
    if (PEM_PRIVATE_KEY_PATTERN.test(payload) || payload.includes(ED25519_PKCS8_BASE64_PREFIX)) {
      throw new DfnsKeyPortabilityError("dfns_key_portability_raw_key_forbidden", {
        status: 400,
        detail: "private_key_material_detected",
      });
    }
    return;
  }
  if (payload === null || typeof payload !== "object") {
    return;
  }
  if (visited.has(payload)) {
    return;
  }
  visited.add(payload);
  if (Array.isArray(payload)) {
    for (const item of payload) {
      inspectForRawKeyMaterial(item, visited);
    }
    return;
  }
  for (const [key, value] of Object.entries(payload)) {
    const normalizedKey = normalizeFieldName(key);
    if (FORBIDDEN_RAW_KEY_FIELDS.has(normalizedKey)) {
      throw new DfnsKeyPortabilityError("dfns_key_portability_raw_key_forbidden", {
        status: 400,
        detail: `forbidden_field_${key}`,
      });
    }
    if (normalizedKey === "encryptedkeyshare") {
      assertEncryptedShareNotRawKey(value);
    }
    inspectForRawKeyMaterial(value, visited);
  }
}

/**
 * Recursively rejects raw private key fields or PEM private key blocks before any API call
 * or worker message leaves local isolation.
 */
export function assertNoRawPrivateKeyMaterial(payload: unknown): void {
  inspectForRawKeyMaterial(payload, new WeakSet<object>());
}

function asRecord(value: unknown): Record<string, unknown> | undefined {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : undefined;
}

function nonEmptyString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim().length > 0 ? value.trim() : undefined;
}

/**
 * Maps Edel API and transport errors into typed `DfnsKeyPortabilityError` values,
 * surfacing HTTP 402 and entitlement failures cleanly as
 * `dfns_key_portability_entitlement_disabled`.
 */
export function mapDfnsKeyPortabilityError(
  error: unknown,
  endpoint?: string,
): DfnsKeyPortabilityError {
  if (error instanceof DfnsKeyPortabilityError) {
    return error;
  }
  const errRecord = asRecord(error);
  const status = typeof errRecord?.status === "number" ? errRecord.status : undefined;
  const code = nonEmptyString(errRecord?.code);
  const details = asRecord(errRecord?.details);
  const custodyReason = nonEmptyString(details?.custodyReason);
  const detail = error instanceof Error ? error.message : String(error);

  if (
    status === 402 ||
    code === "dfns_key_portability_entitlement_disabled" ||
    custodyReason === "dfns_key_portability_entitlement_disabled"
  ) {
    return new DfnsKeyPortabilityError("dfns_key_portability_entitlement_disabled", {
      status: 402,
      endpoint,
      detail,
    });
  }
  if (
    code === "dfns_key_portability_raw_key_forbidden" ||
    custodyReason === "dfns_key_portability_raw_key_forbidden"
  ) {
    return new DfnsKeyPortabilityError("dfns_key_portability_raw_key_forbidden", {
      status: 400,
      endpoint,
      detail,
    });
  }
  return new DfnsKeyPortabilityError("dfns_key_portability_request_failed", {
    status,
    endpoint,
    detail,
  });
}

function validateSchemes(
  schemes: readonly DfnsKeyPortabilitySupportedScheme[] | undefined,
): readonly DfnsKeyPortabilitySupportedScheme[] {
  const effective = schemes ?? DFNS_KEY_PORTABILITY_DEFAULT_SCHEMES;
  if (!Array.isArray(effective) || effective.length === 0) {
    throw new DfnsKeyPortabilityError("dfns_key_portability_invalid_input", {
      detail: "supported_schemes_required",
    });
  }
  for (const scheme of effective) {
    if (!VALID_PROTOCOLS.has(scheme.protocol) || !VALID_CURVES.has(scheme.curve)) {
      throw new DfnsKeyPortabilityError("dfns_key_portability_invalid_input", {
        detail: "unsupported_scheme",
      });
    }
  }
  return effective;
}

function validateEncryptedShares(
  shares: unknown,
  errorCode: DfnsKeyPortabilityErrorCode,
  endpoint?: string,
): readonly DfnsEncryptedKeyShare[] {
  if (!Array.isArray(shares) || shares.length === 0) {
    throw new DfnsKeyPortabilityError(errorCode, { endpoint, detail: "encrypted_shares_empty" });
  }
  return shares.map((entry) => {
    const rec = asRecord(entry);
    const signerId = nonEmptyString(rec?.signerId);
    const encryptedKeyShare = nonEmptyString(rec?.encryptedKeyShare);
    if (!signerId || !encryptedKeyShare) {
      throw new DfnsKeyPortabilityError(errorCode, { endpoint, detail: "encrypted_share_invalid" });
    }
    assertEncryptedShareNotRawKey(encryptedKeyShare);
    const decoded = decodeBase64Flexible(encryptedKeyShare);
    if (!decoded || decoded.byteLength < MIN_ENCRYPTED_SHARE_BYTES) {
      throw new DfnsKeyPortabilityError(errorCode, {
        endpoint,
        detail: "encrypted_share_ciphertext_invalid",
      });
    }
    return { signerId, encryptedKeyShare };
  });
}

function validateSignersResponse(payload: unknown): DfnsKeyPortabilitySignersResponse {
  const root = asRecord(payload);
  if (!Array.isArray(root?.clusters)) {
    throw new DfnsKeyPortabilityError("dfns_key_portability_response_invalid", {
      endpoint: SIGNERS_ENDPOINT,
      detail: "clusters_missing",
    });
  }
  const clusters: DfnsKeyPortabilitySignerCluster[] = root.clusters.map((rawCluster) => {
    const cluster = asRecord(rawCluster);
    const clusterId = nonEmptyString(cluster?.clusterId);
    if (!clusterId || !Array.isArray(cluster?.signers) || cluster.signers.length === 0) {
      throw new DfnsKeyPortabilityError("dfns_key_portability_response_invalid", {
        endpoint: SIGNERS_ENDPOINT,
        detail: "cluster_invalid",
      });
    }
    const signers: DfnsKeyPortabilitySigner[] = cluster.signers.map((rawSigner) => {
      const signer = asRecord(rawSigner);
      const signerId = nonEmptyString(signer?.signerId);
      const encryptionKey = nonEmptyString(signer?.encryptionKey);
      if (!signerId || !encryptionKey) {
        throw new DfnsKeyPortabilityError("dfns_key_portability_response_invalid", {
          endpoint: SIGNERS_ENDPOINT,
          detail: "signer_invalid",
        });
      }
      return { signerId, encryptionKey };
    });
    return { clusterId, signers };
  });
  return { clusters };
}

function validateChallenge(payload: unknown, endpoint: string): DfnsKeyPortabilityChallenge {
  const rec = asRecord(payload);
  const challenge = nonEmptyString(rec?.challenge);
  const challengeIdentifier = nonEmptyString(rec?.challengeIdentifier);
  const userVerification = nonEmptyString(rec?.userVerification);
  const allowCredentials = asRecord(rec?.allowCredentials);
  if (
    !challenge ||
    !challengeIdentifier ||
    !userVerification ||
    !Array.isArray(allowCredentials?.key) ||
    !Array.isArray(allowCredentials?.webauthn)
  ) {
    throw new DfnsKeyPortabilityError("dfns_key_portability_response_invalid", {
      endpoint,
      detail: "challenge_invalid",
    });
  }
  return rec as unknown as DfnsKeyPortabilityChallenge;
}

function validateExportResponse(payload: unknown): DfnsPrepareKeyExportResponse {
  const rec = asRecord(payload);
  if (rec?.phase === "challenge") {
    return {
      phase: "challenge",
      challenge: validateChallenge(rec.challenge, EXPORT_PREPARE_ENDPOINT),
    };
  }
  if (rec?.phase === "completed") {
    const result = asRecord(rec.exportResult);
    const publicKey = nonEmptyString(result?.publicKey);
    const protocol = result?.protocol;
    const curve = result?.curve;
    const minSigners = result?.minSigners;
    if (
      !publicKey ||
      typeof protocol !== "string" ||
      !VALID_PROTOCOLS.has(protocol) ||
      typeof curve !== "string" ||
      !VALID_CURVES.has(curve) ||
      typeof minSigners !== "number" ||
      !Number.isInteger(minSigners) ||
      minSigners <= 0
    ) {
      throw new DfnsKeyPortabilityError("dfns_key_portability_response_invalid", {
        endpoint: EXPORT_PREPARE_ENDPOINT,
        detail: "export_result_invalid",
      });
    }
    const encryptedKeyShares = validateEncryptedShares(
      result?.encryptedKeyShares,
      "dfns_key_portability_response_invalid",
      EXPORT_PREPARE_ENDPOINT,
    );
    return {
      phase: "completed",
      exportResult: {
        publicKey,
        protocol: protocol as DfnsKeyPortabilityProtocol,
        curve: curve as DfnsKeyPortabilityCurve,
        minSigners,
        encryptedKeyShares,
      },
    };
  }
  throw new DfnsKeyPortabilityError("dfns_key_portability_response_invalid", {
    endpoint: EXPORT_PREPARE_ENDPOINT,
    detail: "phase_invalid",
  });
}

function validateImportResponse(payload: unknown): DfnsPrepareKeyImportResponse {
  const rec = asRecord(payload);
  if (rec?.phase === "challenge") {
    return {
      phase: "challenge",
      challenge: validateChallenge(rec.challenge, IMPORT_PREPARE_ENDPOINT),
    };
  }
  if (rec?.phase === "completed") {
    const result = asRecord(rec.importResult);
    const id = nonEmptyString(result?.id);
    const scheme = nonEmptyString(result?.scheme);
    const curve = nonEmptyString(result?.curve);
    const publicKey = nonEmptyString(result?.publicKey);
    const status = nonEmptyString(result?.status);
    if (
      !id ||
      !scheme ||
      !curve ||
      !publicKey ||
      !status ||
      typeof result?.custodial !== "boolean"
    ) {
      throw new DfnsKeyPortabilityError("dfns_key_portability_response_invalid", {
        endpoint: IMPORT_PREPARE_ENDPOINT,
        detail: "import_result_invalid",
      });
    }
    return {
      phase: "completed",
      importResult: result as unknown as DfnsKeyImportResponse,
    };
  }
  throw new DfnsKeyPortabilityError("dfns_key_portability_response_invalid", {
    endpoint: IMPORT_PREPARE_ENDPOINT,
    detail: "phase_invalid",
  });
}

function assertChallengePair(
  challengeIdentifier: string | undefined,
  firstFactor: DfnsKeyPortabilityFirstFactor | undefined,
): void {
  const hasChallenge = challengeIdentifier !== undefined;
  const hasFactor = firstFactor !== undefined;
  if (hasChallenge !== hasFactor) {
    throw new DfnsKeyPortabilityError("dfns_key_portability_invalid_input", {
      detail: "challenge_and_first_factor_must_be_paired",
    });
  }
}

/**
 * Creates a browser DFNS key portability helper orchestrating isolated Web Worker
 * encrypted-share `Keys:Export` and `Keys:Import` flows against Edel Custody V2 endpoints.
 */
export function createDfnsKeyPortabilityHelper(
  options: CreateDfnsKeyPortabilityHelperOptions,
): DfnsKeyPortabilityHelper {
  const workerTimeoutMs = options.workerTimeoutMs ?? DEFAULT_WORKER_TIMEOUT_MS;
  if (!Number.isSafeInteger(workerTimeoutMs) || workerTimeoutMs <= 0) {
    throw new DfnsKeyPortabilityError("dfns_key_portability_invalid_input", {
      detail: "worker_timeout_invalid",
    });
  }
  const requestIdFactory = options.requestIdFactory ?? (() => globalThis.crypto.randomUUID());
  let activeWorker: DfnsKeyPortabilityWorkerLike | undefined;

  function resolveWorker(): DfnsKeyPortabilityWorkerLike {
    if (!activeWorker) {
      activeWorker = typeof options.worker === "function" ? options.worker() : options.worker;
    }
    return activeWorker;
  }

  function callWorker<TResponse extends DfnsKeyPortabilityWorkerResponse>(
    request: DfnsKeyPortabilityWorkerRequest,
    expectedType: TResponse["type"],
    signal?: AbortSignal,
  ): Promise<TResponse> {
    if (signal?.aborted) {
      return Promise.reject(
        new DfnsKeyPortabilityError("dfns_key_portability_worker_error", {
          detail: "aborted",
        }),
      );
    }
    const worker = resolveWorker();
    return new Promise<TResponse>((resolve, reject) => {
      const cleanup = () => {
        clearTimeout(timer);
        worker.removeEventListener("message", onMessage);
        worker.removeEventListener("error", onError);
        signal?.removeEventListener("abort", onAbort);
      };

      const onAbort = () => {
        cleanup();
        reject(
          new DfnsKeyPortabilityError("dfns_key_portability_worker_error", {
            detail: "aborted",
          }),
        );
      };

      const onError = (event: unknown) => {
        cleanup();
        const errRecord = asRecord(event);
        const msg = nonEmptyString(errRecord?.message) ?? "worker_runtime_error";
        reject(new DfnsKeyPortabilityError("dfns_key_portability_worker_error", { detail: msg }));
      };

      const onMessage = (event: unknown) => {
        const envelope = asRecord(event);
        const data = asRecord(envelope && "data" in envelope ? envelope.data : event);
        if (!data || data.requestId !== request.requestId) {
          return;
        }
        cleanup();
        try {
          assertNoRawPrivateKeyMaterial(data);
        } catch (rawKeyErr) {
          reject(rawKeyErr);
          return;
        }
        if (data.type === "dfns_key_worker_error") {
          reject(
            new DfnsKeyPortabilityError("dfns_key_portability_worker_error", {
              detail: nonEmptyString(data.message) ?? "worker_failed",
            }),
          );
          return;
        }
        if (data.type !== expectedType) {
          reject(
            new DfnsKeyPortabilityError("dfns_key_portability_worker_error", {
              detail: `unexpected_response_${String(data.type)}`,
            }),
          );
          return;
        }
        resolve(data as unknown as TResponse);
      };

      const timer = setTimeout(() => {
        cleanup();
        reject(
          new DfnsKeyPortabilityError("dfns_key_portability_worker_timeout", {
            detail: `timeout_${workerTimeoutMs}ms`,
          }),
        );
      }, workerTimeoutMs);

      worker.addEventListener("message", onMessage);
      worker.addEventListener("error", onError);
      signal?.addEventListener("abort", onAbort, { once: true });
      worker.postMessage(request);
    });
  }

  async function listSigners(callOptions?: {
    readonly signal?: AbortSignal;
  }): Promise<DfnsKeyPortabilitySignersResponse> {
    try {
      const raw = await options.client.request<unknown>(SIGNERS_ENDPOINT, {
        method: "GET",
        signal: callOptions?.signal,
      });
      return validateSignersResponse(raw);
    } catch (error) {
      throw mapDfnsKeyPortabilityError(error, SIGNERS_ENDPOINT);
    }
  }

  async function prepareExport(
    input: DfnsPrepareKeyExportInput,
    callOptions?: { readonly signal?: AbortSignal },
  ): Promise<DfnsPrepareKeyExportResponse> {
    assertNoRawPrivateKeyMaterial(input);
    const keyId = nonEmptyString(input.keyId);
    const encryptionKey = nonEmptyString(input.encryptionKey);
    if (!keyId || !encryptionKey) {
      throw new DfnsKeyPortabilityError("dfns_key_portability_invalid_input", {
        endpoint: EXPORT_PREPARE_ENDPOINT,
        detail: "key_id_and_encryption_key_required",
      });
    }
    const supportedSchemes = validateSchemes(input.supportedSchemes);
    assertChallengePair(input.challengeIdentifier, input.firstFactor);

    const body: Record<string, unknown> = {
      keyId,
      encryptionKey,
      supportedSchemes,
      ...(input.challengeIdentifier !== undefined
        ? {
            challengeIdentifier: input.challengeIdentifier.trim(),
            firstFactor: input.firstFactor,
          }
        : {}),
    };
    try {
      const raw = await options.client.request<unknown>(EXPORT_PREPARE_ENDPOINT, {
        method: "POST",
        body,
        signal: callOptions?.signal,
      });
      return validateExportResponse(raw);
    } catch (error) {
      throw mapDfnsKeyPortabilityError(error, EXPORT_PREPARE_ENDPOINT);
    }
  }

  async function prepareImport(
    input: DfnsPrepareKeyImportInput,
    callOptions?: { readonly signal?: AbortSignal },
  ): Promise<DfnsPrepareKeyImportResponse> {
    assertNoRawPrivateKeyMaterial(input);
    const name = nonEmptyString(input.name);
    if (
      !name ||
      !VALID_PROTOCOLS.has(input.protocol) ||
      !VALID_CURVES.has(input.curve) ||
      !Number.isInteger(input.minSigners) ||
      input.minSigners <= 0
    ) {
      throw new DfnsKeyPortabilityError("dfns_key_portability_invalid_input", {
        endpoint: IMPORT_PREPARE_ENDPOINT,
        detail: "import_params_invalid",
      });
    }
    const encryptedKeyShares = validateEncryptedShares(
      input.encryptedKeyShares,
      "dfns_key_portability_invalid_input",
      IMPORT_PREPARE_ENDPOINT,
    );
    assertChallengePair(input.challengeIdentifier, input.firstFactor);

    const body: Record<string, unknown> = {
      name,
      protocol: input.protocol,
      curve: input.curve,
      minSigners: input.minSigners,
      encryptedKeyShares,
      ...(input.masterKey !== undefined ? { masterKey: input.masterKey } : {}),
      ...(input.challengeIdentifier !== undefined
        ? {
            challengeIdentifier: input.challengeIdentifier.trim(),
            firstFactor: input.firstFactor,
          }
        : {}),
    };
    try {
      const raw = await options.client.request<unknown>(IMPORT_PREPARE_ENDPOINT, {
        method: "POST",
        body,
        signal: callOptions?.signal,
      });
      return validateImportResponse(raw);
    } catch (error) {
      throw mapDfnsKeyPortabilityError(error, IMPORT_PREPARE_ENDPOINT);
    }
  }

  return {
    listSigners,
    prepareExport,
    prepareImport,

    async exportKey(input: DfnsBrowserKeyExportInput): Promise<DfnsBrowserKeyExportResult> {
      assertNoRawPrivateKeyMaterial(input);
      const keyId = nonEmptyString(input.keyId);
      if (!keyId) {
        throw new DfnsKeyPortabilityError("dfns_key_portability_invalid_input", {
          detail: "key_id_required",
        });
      }
      const supportedSchemes = validateSchemes(input.supportedSchemes);

      const initWorkerRes = await callWorker<
        Extract<DfnsKeyPortabilityWorkerResponse, { type: "dfns_key_export_init_ok" }>
      >(
        {
          type: "dfns_key_export_init",
          requestId: requestIdFactory(),
          supportedSchemes,
        },
        "dfns_key_export_init_ok",
        input.signal,
      );
      const encryptionKey = nonEmptyString(initWorkerRes.encryptionKey);
      if (!encryptionKey) {
        throw new DfnsKeyPortabilityError("dfns_key_portability_worker_error", {
          detail: "worker_encryption_key_missing",
        });
      }

      const initRes = await prepareExport(
        { keyId, encryptionKey, supportedSchemes },
        { signal: input.signal },
      );
      if (initRes.phase !== "challenge") {
        throw new DfnsKeyPortabilityError("dfns_key_portability_response_invalid", {
          endpoint: EXPORT_PREPARE_ENDPOINT,
          detail: "expected_challenge_phase",
        });
      }

      const firstFactor = await input.signChallenge(initRes.challenge);
      const completeRes = await prepareExport(
        {
          keyId,
          encryptionKey,
          supportedSchemes,
          challengeIdentifier: initRes.challenge.challengeIdentifier,
          firstFactor,
        },
        { signal: input.signal },
      );
      if (completeRes.phase !== "completed") {
        throw new DfnsKeyPortabilityError("dfns_key_portability_response_invalid", {
          endpoint: EXPORT_PREPARE_ENDPOINT,
          detail: "expected_completed_phase",
        });
      }

      const decryptRes = await callWorker<
        Extract<DfnsKeyPortabilityWorkerResponse, { type: "dfns_key_export_decrypt_ok" }>
      >(
        {
          type: "dfns_key_export_decrypt",
          requestId: requestIdFactory(),
          exportResult: completeRes.exportResult,
        },
        "dfns_key_export_decrypt_ok",
        input.signal,
      );
      const handleId = nonEmptyString(decryptRes.handleId);
      if (!handleId) {
        throw new DfnsKeyPortabilityError("dfns_key_portability_worker_error", {
          detail: "worker_handle_id_missing",
        });
      }

      return {
        keyId,
        handleId,
        publicKey: completeRes.exportResult.publicKey,
        protocol: completeRes.exportResult.protocol,
        curve: completeRes.exportResult.curve,
        minSigners: completeRes.exportResult.minSigners,
        encryptedShareCount: completeRes.exportResult.encryptedKeyShares.length,
      };
    },

    async importKey(input: DfnsBrowserKeyImportInput): Promise<DfnsBrowserKeyImportResult> {
      assertNoRawPrivateKeyMaterial(input);
      const name = nonEmptyString(input.name);
      if (!name) {
        throw new DfnsKeyPortabilityError("dfns_key_portability_invalid_input", {
          detail: "key_name_required",
        });
      }
      const protocol: DfnsKeyPortabilityProtocol = input.protocol ?? "FROST";
      const curve: DfnsKeyPortabilityCurve = input.curve ?? "ed25519";
      if (!VALID_PROTOCOLS.has(protocol) || !VALID_CURVES.has(curve)) {
        throw new DfnsKeyPortabilityError("dfns_key_portability_invalid_input", {
          detail: "unsupported_scheme",
        });
      }

      const signersResponse = await listSigners({ signal: input.signal });
      const selectedCluster = input.clusterId
        ? signersResponse.clusters.find((cluster) => cluster.clusterId === input.clusterId)
        : signersResponse.clusters[0];
      if (!selectedCluster) {
        throw new DfnsKeyPortabilityError("dfns_key_portability_invalid_input", {
          endpoint: SIGNERS_ENDPOINT,
          detail: "signer_cluster_unavailable",
        });
      }

      const minSigners = input.minSigners ?? Math.min(selectedCluster.signers.length, 3);
      if (
        !Number.isInteger(minSigners) ||
        minSigners <= 0 ||
        minSigners > selectedCluster.signers.length
      ) {
        throw new DfnsKeyPortabilityError("dfns_key_portability_invalid_input", {
          detail: "min_signers_out_of_bounds",
        });
      }

      const encryptRes = await callWorker<
        Extract<DfnsKeyPortabilityWorkerResponse, { type: "dfns_key_import_encrypt_ok" }>
      >(
        {
          type: "dfns_key_import_encrypt",
          requestId: requestIdFactory(),
          signers: selectedCluster.signers,
          protocol,
          curve,
          minSigners,
          ...(input.sourceHandleId !== undefined ? { sourceHandleId: input.sourceHandleId } : {}),
        },
        "dfns_key_import_encrypt_ok",
        input.signal,
      );
      const encryptedKeyShares = validateEncryptedShares(
        encryptRes.encryptedKeyShares,
        "dfns_key_portability_worker_error",
      );
      const resolvedMinSigners = encryptRes.minSigners ?? minSigners;

      const initRes = await prepareImport(
        {
          name,
          protocol,
          curve,
          minSigners: resolvedMinSigners,
          encryptedKeyShares,
          masterKey: input.masterKey,
        },
        { signal: input.signal },
      );
      if (initRes.phase !== "challenge") {
        throw new DfnsKeyPortabilityError("dfns_key_portability_response_invalid", {
          endpoint: IMPORT_PREPARE_ENDPOINT,
          detail: "expected_challenge_phase",
        });
      }

      const firstFactor = await input.signChallenge(initRes.challenge);
      const completeRes = await prepareImport(
        {
          name,
          protocol,
          curve,
          minSigners: resolvedMinSigners,
          encryptedKeyShares,
          masterKey: input.masterKey,
          challengeIdentifier: initRes.challenge.challengeIdentifier,
          firstFactor,
        },
        { signal: input.signal },
      );
      if (completeRes.phase !== "completed") {
        throw new DfnsKeyPortabilityError("dfns_key_portability_response_invalid", {
          endpoint: IMPORT_PREPARE_ENDPOINT,
          detail: "expected_completed_phase",
        });
      }

      return {
        importResult: completeRes.importResult,
        clusterId: selectedCluster.clusterId,
        signerCount: selectedCluster.signers.length,
      };
    },

    terminate(): void {
      if (activeWorker) {
        activeWorker.terminate();
        activeWorker = undefined;
      }
    },
  };
}
