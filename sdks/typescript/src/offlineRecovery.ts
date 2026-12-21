/**
 * Standalone offline AllocationV2 recovery helper (`Allocation_Withdraw` after `settlementDeadline`).
 * Zero Edel API dependency: communicates solely with an independent Canton JSON Ledger API v2
 * participant and a CIP-0112 token registrar using only the user's exported Ed25519 key in memory.
 */

export const CIP0112_ALLOCATION_V2_INTERFACE_ID =
  "#splice-api-token-allocation-v2:Splice.Api.Token.AllocationV2:Allocation" as const;
export const CIP0112_ALLOCATION_V2_WITHDRAW_CHOICE = "Allocation_Withdraw" as const;
export const CANTON_DEFAULT_LEDGER_API_USER_ID = "participant_admin" as const;
export const CANTON_HASHING_SCHEME_VERSION_V3 = "HASHING_SCHEME_VERSION_V3" as const;
export const CANTON_SIGNATURE_FORMAT_CONCAT = "SIGNATURE_FORMAT_CONCAT" as const;
export const CANTON_SIGNING_ALGORITHM_SPEC_ED25519 = "SIGNING_ALGORITHM_SPEC_ED25519" as const;

export const OFFLINE_RECOVERY_ERROR_CODES = [
  "offline_recovery_invalid_config",
  "offline_recovery_private_key_invalid",
  "offline_recovery_url_invalid",
  "offline_recovery_participant_request_failed",
  "offline_recovery_participant_response_invalid",
  "offline_recovery_prepared_tx_unverified",
  "offline_recovery_synchronizer_ambiguous",
  "offline_recovery_allocation_not_found",
  "offline_recovery_deadline_not_elapsed",
  "offline_recovery_registrar_failed",
  "offline_recovery_released_holdings_missing",
] as const;

export type OfflineRecoveryErrorCode = (typeof OFFLINE_RECOVERY_ERROR_CODES)[number];

export class OfflineRecoveryError extends Error {
  readonly code: OfflineRecoveryErrorCode;
  readonly detail?: string;

  constructor(code: OfflineRecoveryErrorCode, detail?: string) {
    super(detail ? `${code}: ${detail}` : code);
    this.name = "OfflineRecoveryError";
    this.code = code;
    this.detail = detail;
  }
}

export type OfflineRecoveryPrivateKeyInput = string | Uint8Array | CryptoKey;

export interface OfflineInstrumentId {
  readonly admin: string;
  readonly id: string;
}

export interface OfflineDisclosedContract {
  readonly templateId: string;
  readonly contractId: string;
  readonly createdEventBlob: string;
  readonly synchronizerId?: string;
}

export interface OfflineWithdrawChoiceContext {
  readonly choiceContextData: Record<string, unknown>;
  readonly disclosedContracts: readonly OfflineDisclosedContract[];
}

export interface DiscoveredOfflineAllocation {
  readonly allocationCid: string;
  readonly templateId: string;
  readonly synchronizerId: string;
  readonly authorizer: string;
  readonly instrumentId: OfflineInstrumentId;
  readonly amount: string;
  readonly settlementDeadline: string;
  readonly committed: boolean;
  readonly withdrawable: boolean;
  readonly remainingMs: number;
}

export interface OfflineAllocationWithdrawalResult {
  readonly allocationCid: string;
  readonly updateId: string;
  readonly offset: string;
  readonly releasedHoldingCids: readonly string[];
  readonly settlementDeadline: string;
  readonly withdrawnAt: string;
}

export interface OfflineRecoverySkippedAllocation {
  readonly allocationCid: string;
  readonly reason: "not_yet_withdrawable";
  readonly settlementDeadline: string;
  readonly remainingMs: number;
}

export interface OfflineAllocationWithdrawExerciseCommand {
  readonly ExerciseCommand: {
    readonly templateId: typeof CIP0112_ALLOCATION_V2_INTERFACE_ID;
    readonly contractId: string;
    readonly choice: typeof CIP0112_ALLOCATION_V2_WITHDRAW_CHOICE;
    readonly choiceArgument: {
      readonly actors: readonly [string];
      readonly extraArgs: {
        readonly context: Record<string, unknown>;
        readonly meta: { readonly values: Record<string, string> };
      };
    };
  };
}

export interface PreparedAllocationWithdrawVerificationInput {
  readonly preparedTransaction: string;
  readonly preparedTransactionHash: string;
  readonly hashingSchemeVersion: typeof CANTON_HASHING_SCHEME_VERSION_V3;
  readonly expectedAllocationCid: string;
  readonly expectedOwnerPartyId: string;
  readonly expectedSynchronizerId: string;
}

export type PreparedAllocationWithdrawVerifier = (
  input: PreparedAllocationWithdrawVerificationInput,
) => Promise<boolean> | boolean;

export interface OfflineAllocationRecoveryClientOptions {
  /** User's exported Ed25519 private key held strictly in memory (never sent to any server). */
  readonly exportedPrivateKey: OfflineRecoveryPrivateKeyInput;
  /** User's Canton Party ID (`PartyHint::<fingerprint>`). */
  readonly ownerPartyId: string;
  /** Independent Canton JSON Ledger API v2 base URL (zero Edel API dependency). */
  readonly cantonLedgerApiUrl: string;
  /** Independent CIP-0112 token registrar base URL (DA Utilities or Splice Scan). */
  readonly registrarBaseUrl: string;
  readonly participantBearer?: string;
  readonly userId?: string;
  readonly synchronizerId?: string;
  readonly publicKeyFingerprint?: string;
  readonly publicKeyHex?: string;
  /** Optional custom prepared transaction verifier (defaults to built-in fail-closed verifier). */
  readonly verifyPreparedTransaction?: PreparedAllocationWithdrawVerifier;
  readonly fetchImpl?: typeof fetch;
  readonly now?: () => number;
  readonly commandIdFactory?: () => string;
  readonly submissionIdFactory?: () => string;
}

export interface OfflineAllocationRecoveryClient {
  readonly ownerPartyId: string;
  readonly publicKeyFingerprint: string;
  getPublicKeyHex(): Promise<string>;
  discoverAllocations(options?: {
    readonly signal?: AbortSignal;
    readonly instrumentId?: OfflineInstrumentId;
  }): Promise<readonly DiscoveredOfflineAllocation[]>;
  withdrawAllocation(
    allocationCid: string,
    options?: {
      readonly allocation?: DiscoveredOfflineAllocation;
      readonly meta?: Readonly<Record<string, string>>;
      readonly signal?: AbortSignal;
    },
  ): Promise<OfflineAllocationWithdrawalResult>;
  recoverAllExpired(options?: {
    readonly signal?: AbortSignal;
    readonly instrumentId?: OfflineInstrumentId;
    readonly meta?: Readonly<Record<string, string>>;
  }): Promise<{
    readonly recovered: readonly OfflineAllocationWithdrawalResult[];
    readonly skipped: readonly OfflineRecoverySkippedAllocation[];
  }>;
}

const ED25519_PKCS8_PREFIX = new Uint8Array([
  0x30, 0x2e, 0x02, 0x01, 0x00, 0x30, 0x05, 0x06, 0x03, 0x2b, 0x65, 0x70, 0x04, 0x22, 0x04, 0x20,
]);

const CANTON_PARTY_ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]*::[A-Za-z0-9][A-Za-z0-9._-]*$/u;
const HEX_64_PATTERN = /^[0-9a-f]{64}$/iu;
const HEX_128_PATTERN = /^[0-9a-f]{128}$/iu;
const LOOPBACK_HOSTS = new Set(["127.0.0.1", "localhost", "[::1]"]);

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

function decodeBase64Strict(raw: string): Uint8Array {
  const cleaned = raw.replace(/\s+/gu, "");
  if (!cleaned || cleaned.length % 4 !== 0 || !/^[A-Za-z0-9+/]+=*$/u.test(cleaned)) {
    throw new Error("invalid_base64");
  }
  const binary = atob(cleaned);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function encodeBase64(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary);
}

function decodeBase64Url(raw: string): Uint8Array {
  const normalized = raw.replace(/-/gu, "+").replace(/_/gu, "/");
  const pad = (4 - (normalized.length % 4)) % 4;
  return decodeBase64Strict(`${normalized}${"=".repeat(pad)}`);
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

function isCryptoKey(value: unknown): value is CryptoKey {
  return typeof CryptoKey !== "undefined" && value instanceof CryptoKey;
}

function parseOfflinePrivateKeyToPkcs8(input: string | Uint8Array): Uint8Array {
  if (input instanceof Uint8Array) {
    if (input.byteLength === 32) return wrapSeedAsPkcs8(input);
    if (input.byteLength === 64) return wrapSeedAsPkcs8(input.subarray(0, 32));
    if (hasPkcs8Prefix(input)) return input;
    throw new OfflineRecoveryError("offline_recovery_private_key_invalid", "unsupported_bytes");
  }
  const trimmed = input.trim();
  if (!trimmed) {
    throw new OfflineRecoveryError("offline_recovery_private_key_invalid", "empty_key");
  }
  if (
    trimmed.startsWith("-----BEGIN PRIVATE KEY-----") &&
    trimmed.endsWith("-----END PRIVATE KEY-----")
  ) {
    const body = trimmed
      .slice("-----BEGIN PRIVATE KEY-----".length, -"-----END PRIVATE KEY-----".length)
      .trim();
    try {
      const der = decodeBase64Strict(body);
      if (hasPkcs8Prefix(der)) return der;
    } catch {
      throw new OfflineRecoveryError("offline_recovery_private_key_invalid", "pem_invalid");
    }
    throw new OfflineRecoveryError("offline_recovery_private_key_invalid", "pem_not_ed25519");
  }
  if (HEX_64_PATTERN.test(trimmed)) {
    return wrapSeedAsPkcs8(hexToBytes(trimmed));
  }
  if (HEX_128_PATTERN.test(trimmed)) {
    return wrapSeedAsPkcs8(hexToBytes(trimmed.slice(0, 64)));
  }
  try {
    const der = decodeBase64Strict(trimmed);
    if (hasPkcs8Prefix(der)) return der;
  } catch {
    throw new OfflineRecoveryError("offline_recovery_private_key_invalid", "format_invalid");
  }
  throw new OfflineRecoveryError("offline_recovery_private_key_invalid", "der_not_ed25519");
}

function validateEndpointUrl(rawUrl: string, label: string): string {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new OfflineRecoveryError("offline_recovery_url_invalid", `${label}_malformed`);
  }
  if (parsed.username || parsed.password) {
    throw new OfflineRecoveryError(
      "offline_recovery_url_invalid",
      `${label}_credentials_forbidden`,
    );
  }
  const loopback = LOOPBACK_HOSTS.has(parsed.hostname);
  if (parsed.protocol !== "https:" && !(parsed.protocol === "http:" && loopback)) {
    throw new OfflineRecoveryError("offline_recovery_url_invalid", `${label}_tls_required`);
  }
  return parsed.toString().replace(/\/$/u, "");
}

function asRecord(value: unknown): Record<string, unknown> | undefined {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : undefined;
}

function nonEmptyString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim().length > 0 ? value.trim() : undefined;
}

function stringList(value: unknown): string[] | undefined {
  if (!Array.isArray(value) || value.length === 0) return undefined;
  const out: string[] = [];
  for (const item of value) {
    const trimmed = nonEmptyString(item);
    if (!trimmed) return undefined;
    out.push(trimmed);
  }
  return out;
}

function parseInstrumentId(value: unknown): OfflineInstrumentId | undefined {
  const rec = asRecord(value);
  const admin = nonEmptyString(rec?.admin);
  const id = nonEmptyString(rec?.id);
  if (!admin || !id || !CANTON_PARTY_ID_PATTERN.test(admin)) return undefined;
  return { admin, id };
}

function parseFiniteDeadlineMs(isoTimestamp: unknown): { iso: string; ms: number } | undefined {
  const iso = nonEmptyString(isoTimestamp);
  if (!iso) return undefined;
  const ms = Date.parse(iso);
  if (!Number.isFinite(ms)) return undefined;
  return { iso, ms };
}

function parseChoiceContext(payload: unknown): OfflineWithdrawChoiceContext {
  const root = asRecord(payload);
  const choiceContextData = asRecord(root?.choiceContextData);
  const rawDisclosures = root?.disclosedContracts;
  if (!choiceContextData || !Array.isArray(rawDisclosures)) {
    throw new OfflineRecoveryError("offline_recovery_registrar_failed", "invalid_choice_context");
  }
  const disclosedContracts: OfflineDisclosedContract[] = rawDisclosures.map((entry) => {
    const rec = asRecord(entry);
    const templateId = nonEmptyString(rec?.templateId);
    const contractId = nonEmptyString(rec?.contractId);
    const createdEventBlob = nonEmptyString(rec?.createdEventBlob);
    const synchronizerId = nonEmptyString(rec?.synchronizerId);
    if (!templateId || !contractId || !createdEventBlob) {
      throw new OfflineRecoveryError("offline_recovery_registrar_failed", "invalid_disclosure");
    }
    return {
      templateId,
      contractId,
      createdEventBlob,
      ...(synchronizerId ? { synchronizerId } : {}),
    };
  });
  return { choiceContextData, disclosedContracts };
}

function extractActiveContractRows(raw: unknown): unknown[] | undefined {
  if (Array.isArray(raw)) return raw;
  const activeContracts = asRecord(raw)?.activeContracts;
  return Array.isArray(activeContracts) ? activeContracts : undefined;
}

function extractAllocationView(
  entry: unknown,
  ownerPartyId: string,
  nowMs: number,
  fallbackSynchronizerId: string,
): DiscoveredOfflineAllocation | null {
  const root = asRecord(entry);
  const contractEntry = asRecord(root?.contractEntry);
  const activeContract =
    asRecord(contractEntry?.JsActiveContract) ?? asRecord(root?.JsActiveContract) ?? root;
  const createdEvent = asRecord(activeContract?.createdEvent) ?? activeContract;
  const allocationCid = nonEmptyString(createdEvent?.contractId);
  if (!allocationCid) return null;

  const templateId = nonEmptyString(createdEvent?.templateId) ?? CIP0112_ALLOCATION_V2_INTERFACE_ID;
  const synchronizerId = nonEmptyString(activeContract?.synchronizerId) ?? fallbackSynchronizerId;

  const interfaceViews = Array.isArray(createdEvent?.interfaceViews)
    ? createdEvent.interfaceViews
    : [];
  const matchingView = interfaceViews
    .map(asRecord)
    .find(
      (view) =>
        typeof view?.interfaceId === "string" &&
        view.interfaceId.endsWith("Splice.Api.Token.AllocationV2:Allocation") &&
        asRecord(view.viewValue) !== undefined,
    );
  const viewValue = asRecord(matchingView?.viewValue) ?? asRecord(createdEvent?.createArgument);
  if (!viewValue) return null;

  const spec = asRecord(viewValue.allocationSpecification) ?? viewValue;
  const account = asRecord(spec.account);
  const authorizer = nonEmptyString(spec.authorizer) ?? nonEmptyString(account?.owner) ?? "";
  if (authorizer !== ownerPartyId) return null;

  const deadline = parseFiniteDeadlineMs(spec.settlementDeadline);
  if (!deadline) return null;

  const nextFunding = asRecord(spec.nextIterationFunding);
  const instrumentId = parseInstrumentId(spec.instrumentId ?? nextFunding?.instrumentId);
  if (!instrumentId) return null;

  const amount =
    nonEmptyString(viewValue.amount) ??
    nonEmptyString(nextFunding?.amount) ??
    nonEmptyString(nextFunding?.amountAtoms) ??
    "0";

  return {
    allocationCid,
    templateId,
    synchronizerId,
    authorizer,
    instrumentId,
    amount,
    settlementDeadline: deadline.iso,
    committed: spec.committed !== false,
    withdrawable: nowMs > deadline.ms,
    remainingMs: Math.max(0, deadline.ms - nowMs),
  };
}

/**
 * Builds an owner-only post-deadline CIP-0112 `Allocation_Withdraw` command.
 * Strictly refuses early and exact-boundary withdrawals (`nowMs <= settlementDeadlineMs`).
 */
export function buildAllocationV2WithdrawCommand(input: {
  readonly allocationCid: string;
  readonly ownerPartyId: string;
  readonly settlementDeadline: string;
  readonly nowMs: number;
  readonly choiceContext: OfflineWithdrawChoiceContext;
  readonly meta?: Readonly<Record<string, string>>;
}): {
  readonly command: OfflineAllocationWithdrawExerciseCommand;
  readonly disclosedContracts: readonly OfflineDisclosedContract[];
} {
  const allocationCid = nonEmptyString(input.allocationCid);
  const ownerPartyId = nonEmptyString(input.ownerPartyId);
  if (!allocationCid || !ownerPartyId || !CANTON_PARTY_ID_PATTERN.test(ownerPartyId)) {
    throw new OfflineRecoveryError("offline_recovery_invalid_config", "withdraw_command_input");
  }
  const deadline = parseFiniteDeadlineMs(input.settlementDeadline);
  if (!deadline || !Number.isFinite(input.nowMs)) {
    throw new OfflineRecoveryError("offline_recovery_invalid_config", "withdraw_deadline_invalid");
  }
  if (input.nowMs <= deadline.ms) {
    throw new OfflineRecoveryError(
      "offline_recovery_deadline_not_elapsed",
      `remaining_ms=${deadline.ms - input.nowMs}`,
    );
  }
  return {
    command: {
      ExerciseCommand: {
        templateId: CIP0112_ALLOCATION_V2_INTERFACE_ID,
        contractId: allocationCid,
        choice: CIP0112_ALLOCATION_V2_WITHDRAW_CHOICE,
        choiceArgument: {
          actors: [ownerPartyId],
          extraArgs: {
            context: input.choiceContext.choiceContextData,
            meta: { values: { ...(input.meta ?? {}) } },
          },
        },
      },
    },
    disclosedContracts: input.choiceContext.disclosedContracts,
  };
}

function isVerifiedHoldingIdentifier(value: unknown): boolean {
  if (typeof value !== "string") return false;
  return (
    value.endsWith(":Splice.Api.Token.HoldingV2:Holding") ||
    value.endsWith(":Splice.Api.Token.HoldingV1:Holding")
  );
}

function isExactSingleParty(value: unknown, expectedPartyId: string): boolean {
  return Array.isArray(value) && value.length === 1 && value[0] === expectedPartyId;
}

function matchesAllocationInterface(value: unknown): boolean {
  if (value === undefined) return true;
  if (typeof value === "string") {
    return value.endsWith("Splice.Api.Token.AllocationV2:Allocation");
  }
  const rec = asRecord(value);
  return rec?.moduleName === "Splice.Api.Token.AllocationV2" && rec?.entityName === "Allocation";
}

/**
 * Fail-closed verifier for Canton interactive submission prepared transactions before signing.
 * Confirms the prepared transaction payload cryptographically binds to `preparedTransactionHash`
 * and executes strictly a single `Allocation_Withdraw` choice on `expectedAllocationCid` by
 * `expectedOwnerPartyId` alone. Rejects opaque, tampered, or unrelated payloads.
 */
export async function verifyPreparedAllocationWithdrawTransaction(
  input: PreparedAllocationWithdrawVerificationInput,
): Promise<boolean> {
  let preparedBytes: Uint8Array;
  try {
    preparedBytes = decodeBase64Strict(input.preparedTransaction);
  } catch {
    return false;
  }
  const recomputedHash = new Uint8Array(
    await globalThis.crypto.subtle.digest("SHA-256", toArrayBuffer(preparedBytes)),
  );
  if (encodeBase64(recomputedHash) !== input.preparedTransactionHash) {
    return false;
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(new TextDecoder().decode(preparedBytes));
  } catch {
    return false;
  }
  const root = asRecord(parsed);
  const metadata = asRecord(root?.metadata);
  const submitterInfo = asRecord(metadata?.submitterInfo);
  if (!isExactSingleParty(submitterInfo?.actAs, input.expectedOwnerPartyId)) {
    return false;
  }
  const metaSyncId = nonEmptyString(metadata?.synchronizerId);
  if (metaSyncId !== undefined && metaSyncId !== input.expectedSynchronizerId) {
    return false;
  }
  const tx = asRecord(root?.transaction);
  const roots = tx?.roots;
  const nodes = tx?.nodes;
  if (!Array.isArray(roots) || roots.length !== 1 || !Array.isArray(nodes) || nodes.length !== 1) {
    return false;
  }
  const node = asRecord(nodes[0]);
  if (!node || String(node.nodeId) !== String(roots[0])) {
    return false;
  }
  const versioned = asRecord(node.v1) ?? node;
  const exercise = asRecord(versioned.exercise);
  if (!exercise) {
    return false;
  }
  const choice = nonEmptyString(exercise.choiceId) ?? nonEmptyString(exercise.choice);
  const contractId = nonEmptyString(exercise.contractId);
  if (
    choice !== CIP0112_ALLOCATION_V2_WITHDRAW_CHOICE ||
    contractId !== input.expectedAllocationCid ||
    !isExactSingleParty(exercise.actingParties, input.expectedOwnerPartyId) ||
    !matchesAllocationInterface(exercise.interfaceId)
  ) {
    return false;
  }
  return true;
}

/**
 * Extracts released Holding CIDs strictly from a verified `Allocation_Withdraw` exercise
 * (`exerciseResult.authorizerHoldingCids`, `senderHoldingCids`, or HoldingV2/HoldingV1 created
 * events that are explicit descendants of the `Allocation_Withdraw` exercise).
 * Unrelated created contracts owned by the user are never counted.
 */
export function extractReleasedHoldingCids(
  transaction: unknown,
  ownerPartyId: string,
  expectedAllocationCid?: string,
): string[] {
  const root = asRecord(transaction);
  const tx = asRecord(root?.transaction) ?? root;
  const events = Array.isArray(tx?.events) ? tx.events : [];
  const released = new Set<string>();
  const childEventIds = new Set<string>();
  const descendantRanges: Array<{ readonly start: number; readonly end: number }> = [];

  for (const rawEvent of events) {
    const eventRecord = asRecord(rawEvent);
    const exercised =
      asRecord(eventRecord?.ExercisedEvent) ??
      (eventRecord?.eventType === "exercised" ? eventRecord : undefined);
    if (!exercised || exercised.choice !== CIP0112_ALLOCATION_V2_WITHDRAW_CHOICE) {
      continue;
    }
    const exercisedCid = nonEmptyString(exercised.contractId);
    if (expectedAllocationCid && exercisedCid && exercisedCid !== expectedAllocationCid) {
      continue;
    }
    const result = asRecord(exercised.exerciseResult ?? exercised.result);
    const candidates =
      stringList(result?.authorizerHoldingCids) ?? stringList(result?.senderHoldingCids);
    if (candidates) {
      for (const cid of candidates) released.add(cid);
    }
    const rawChildIds = stringList(exercised.childEventIds);
    if (rawChildIds) {
      for (const id of rawChildIds) childEventIds.add(id);
    }
    if (
      typeof exercised.nodeId === "number" &&
      typeof exercised.lastDescendantNodeId === "number" &&
      exercised.lastDescendantNodeId > exercised.nodeId
    ) {
      descendantRanges.push({
        start: exercised.nodeId,
        end: exercised.lastDescendantNodeId,
      });
    }
  }

  if (released.size > 0) {
    return [...released];
  }

  if (childEventIds.size === 0 && descendantRanges.length === 0) {
    return [];
  }

  for (const rawEvent of events) {
    const eventRecord = asRecord(rawEvent);
    const created =
      asRecord(eventRecord?.CreatedEvent) ??
      (eventRecord?.eventType === "created" ? eventRecord : undefined);
    const contractId = nonEmptyString(created?.contractId);
    if (!created || !contractId) continue;

    const eventId = nonEmptyString(created.eventId);
    const nodeId = typeof created.nodeId === "number" ? created.nodeId : undefined;
    const tiedToWithdraw =
      (eventId !== undefined && childEventIds.has(eventId)) ||
      (nodeId !== undefined &&
        descendantRanges.some((range) => nodeId > range.start && nodeId <= range.end));
    if (!tiedToWithdraw) continue;

    const interfaceViews = Array.isArray(created.interfaceViews) ? created.interfaceViews : [];
    const holdingView = interfaceViews
      .map(asRecord)
      .find(
        (view) =>
          isVerifiedHoldingIdentifier(view?.interfaceId) && asRecord(view?.viewValue) !== undefined,
      );
    const isHoldingContract =
      isVerifiedHoldingIdentifier(created.templateId) || holdingView !== undefined;
    if (!isHoldingContract) continue;

    const holdingData =
      asRecord(holdingView?.viewValue) ?? asRecord(created.createArgument ?? created.payload);
    const account = asRecord(holdingData?.account);
    const owner = nonEmptyString(account?.owner) ?? nonEmptyString(holdingData?.owner);
    if (owner === ownerPartyId) {
      released.add(contractId);
    }
  }

  return [...released];
}

interface ResolvedOfflineSigner {
  readonly cryptoKey: CryptoKey;
  readonly publicKeyHex: string;
}

async function resolveOfflineSigner(
  input: OfflineRecoveryPrivateKeyInput,
  explicitPublicKeyHex?: string,
): Promise<ResolvedOfflineSigner> {
  if (isCryptoKey(input)) {
    if (input.type !== "private" || input.algorithm.name !== "Ed25519") {
      throw new OfflineRecoveryError("offline_recovery_private_key_invalid", "not_ed25519_key");
    }
    if (explicitPublicKeyHex !== undefined) {
      const normalized = explicitPublicKeyHex.trim().toLowerCase();
      if (!HEX_64_PATTERN.test(normalized)) {
        throw new OfflineRecoveryError("offline_recovery_private_key_invalid", "invalid_pubkey");
      }
      return { cryptoKey: input, publicKeyHex: normalized };
    }
    if (!input.extractable) {
      throw new OfflineRecoveryError(
        "offline_recovery_private_key_invalid",
        "pubkey_required_for_non_extractable_key",
      );
    }
    const jwk = await globalThis.crypto.subtle.exportKey("jwk", input);
    return {
      cryptoKey: input,
      publicKeyHex: bytesToHex(decodeBase64Url(jwk.x as string)),
    };
  }
  const pkcs8 = parseOfflinePrivateKeyToPkcs8(input);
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
 * Creates a standalone offline AllocationV2 recovery client with zero Edel API dependency.
 * Discovers expired allocations from a Canton participant, fetches withdraw choice context
 * directly from the token registrar, and submits `Allocation_Withdraw` signed solely by the
 * user's exported Ed25519 key in memory.
 */
export function createOfflineAllocationRecoveryClient(
  options: OfflineAllocationRecoveryClientOptions,
): OfflineAllocationRecoveryClient {
  const parsedOwnerPartyId = nonEmptyString(options.ownerPartyId);
  if (!parsedOwnerPartyId || !CANTON_PARTY_ID_PATTERN.test(parsedOwnerPartyId)) {
    throw new OfflineRecoveryError("offline_recovery_invalid_config", "owner_party_id");
  }
  const ownerPartyId: string = parsedOwnerPartyId;
  const participantUrl = validateEndpointUrl(options.cantonLedgerApiUrl, "participant");
  const registrarBaseUrl = validateEndpointUrl(options.registrarBaseUrl, "registrar");
  if (!isCryptoKey(options.exportedPrivateKey)) {
    parseOfflinePrivateKeyToPkcs8(options.exportedPrivateKey);
  }

  const publicKeyFingerprint =
    nonEmptyString(options.publicKeyFingerprint) ??
    ownerPartyId.slice(ownerPartyId.indexOf("::") + 2);
  const userId = nonEmptyString(options.userId) ?? CANTON_DEFAULT_LEDGER_API_USER_ID;
  const httpFetch = options.fetchImpl ?? ((input, init) => globalThis.fetch(input, init));
  const now = options.now ?? (() => Date.now());
  const verifyPreparedTransaction =
    options.verifyPreparedTransaction ?? verifyPreparedAllocationWithdrawTransaction;
  const submissionIdFactory = options.submissionIdFactory ?? (() => globalThis.crypto.randomUUID());
  const commandIdFactory =
    options.commandIdFactory ?? (() => `offline-withdraw-${globalThis.crypto.randomUUID()}`);

  let signerPromise: Promise<ResolvedOfflineSigner> | undefined;
  const loadSigner = (): Promise<ResolvedOfflineSigner> => {
    if (!signerPromise) {
      signerPromise = resolveOfflineSigner(options.exportedPrivateKey, options.publicKeyHex);
    }
    return signerPromise;
  };

  async function participantJson(
    path: string,
    init: { method: "GET" | "POST"; body?: Record<string, unknown>; signal?: AbortSignal },
  ): Promise<unknown> {
    const headers: Record<string, string> = { accept: "application/json" };
    const bearer = nonEmptyString(options.participantBearer);
    if (bearer) {
      headers.authorization = `Bearer ${bearer}`;
    }
    if (init.body !== undefined) {
      headers["content-type"] = "application/json";
    }
    const response = await httpFetch(`${participantUrl}${path}`, {
      method: init.method,
      headers,
      ...(init.body !== undefined ? { body: JSON.stringify(init.body) } : {}),
      redirect: "error",
      ...(init.signal ? { signal: init.signal } : {}),
    });
    if (!response.ok) {
      throw new OfflineRecoveryError(
        "offline_recovery_participant_request_failed",
        `http_${response.status}`,
      );
    }
    try {
      return await response.json();
    } catch {
      throw new OfflineRecoveryError("offline_recovery_participant_response_invalid", "json");
    }
  }

  async function fetchRegistrarWithdrawContext(
    allocationCid: string,
    meta?: Readonly<Record<string, string>>,
    signal?: AbortSignal,
  ): Promise<OfflineWithdrawChoiceContext> {
    const url = `${registrarBaseUrl}/registry/allocations/v2/${encodeURIComponent(allocationCid)}/choice-contexts/withdraw`;
    let response: Response;
    try {
      response = await httpFetch(url, {
        method: "POST",
        headers: { accept: "application/json", "content-type": "application/json" },
        body: JSON.stringify({ meta: meta ?? {}, excludeDebugFields: true }),
        redirect: "error",
        ...(signal ? { signal } : {}),
      });
    } catch {
      throw new OfflineRecoveryError("offline_recovery_registrar_failed", "network");
    }
    if (!response.ok) {
      throw new OfflineRecoveryError(
        "offline_recovery_registrar_failed",
        `http_${response.status}`,
      );
    }
    let payload: unknown;
    try {
      payload = await response.json();
    } catch {
      throw new OfflineRecoveryError("offline_recovery_registrar_failed", "invalid_json");
    }
    return parseChoiceContext(payload);
  }

  async function resolveSynchronizerId(signal?: AbortSignal): Promise<string> {
    const explicit = nonEmptyString(options.synchronizerId);
    if (explicit) return explicit;
    const raw = await participantJson("/v2/state/connected-synchronizers", {
      method: "GET",
      signal,
    });
    const list = asRecord(raw)?.connectedSynchronizers;
    if (!Array.isArray(list) || list.length === 0) {
      throw new OfflineRecoveryError(
        "offline_recovery_participant_response_invalid",
        "connected_synchronizers",
      );
    }
    if (list.length !== 1) {
      throw new OfflineRecoveryError(
        "offline_recovery_synchronizer_ambiguous",
        `count=${list.length}`,
      );
    }
    const syncId = nonEmptyString(asRecord(list[0])?.synchronizerId);
    if (!syncId) {
      throw new OfflineRecoveryError(
        "offline_recovery_participant_response_invalid",
        "connected_synchronizers",
      );
    }
    return syncId;
  }

  async function discoverAllocations(query?: {
    readonly signal?: AbortSignal;
    readonly instrumentId?: OfflineInstrumentId;
  }): Promise<readonly DiscoveredOfflineAllocation[]> {
    const endRaw = await participantJson("/v2/state/ledger-end", {
      method: "GET",
      signal: query?.signal,
    });
    const rawOffset = asRecord(endRaw)?.offset;
    const offsetNum =
      typeof rawOffset === "number" && Number.isInteger(rawOffset) && rawOffset >= 0
        ? rawOffset
        : typeof rawOffset === "string" && /^\d+$/u.test(rawOffset)
          ? Number(rawOffset)
          : undefined;
    if (offsetNum === undefined) {
      throw new OfflineRecoveryError("offline_recovery_participant_response_invalid", "ledger_end");
    }
    const synchronizerId = await resolveSynchronizerId(query?.signal);
    const activeRaw = await participantJson("/v2/state/active-contracts", {
      method: "POST",
      signal: query?.signal,
      body: {
        activeAtOffset: offsetNum,
        filter: {
          filtersByParty: {
            [ownerPartyId]: {
              cumulative: [
                {
                  identifierFilter: {
                    InterfaceFilter: {
                      value: {
                        interfaceId: CIP0112_ALLOCATION_V2_INTERFACE_ID,
                        includeInterfaceView: true,
                        includeCreatedEventBlob: false,
                      },
                    },
                  },
                },
              ],
            },
          },
        },
      },
    });
    const rows = extractActiveContractRows(activeRaw);
    if (!rows) {
      throw new OfflineRecoveryError(
        "offline_recovery_participant_response_invalid",
        "active_contracts",
      );
    }
    const nowMs = now();
    const discovered: DiscoveredOfflineAllocation[] = [];
    for (const row of rows) {
      const parsed = extractAllocationView(row, ownerPartyId, nowMs, synchronizerId);
      if (!parsed) continue;
      if (
        query?.instrumentId &&
        (parsed.instrumentId.admin !== query.instrumentId.admin ||
          parsed.instrumentId.id !== query.instrumentId.id)
      ) {
        continue;
      }
      discovered.push(parsed);
    }
    return discovered;
  }

  async function withdrawAllocation(
    allocationCid: string,
    withdrawOptions?: {
      readonly allocation?: DiscoveredOfflineAllocation;
      readonly meta?: Readonly<Record<string, string>>;
      readonly signal?: AbortSignal;
    },
  ): Promise<OfflineAllocationWithdrawalResult> {
    const target =
      withdrawOptions?.allocation ??
      (await discoverAllocations({ signal: withdrawOptions?.signal })).find(
        (item) => item.allocationCid === allocationCid,
      );
    if (!target || target.allocationCid !== allocationCid) {
      throw new OfflineRecoveryError("offline_recovery_allocation_not_found", allocationCid);
    }

    const nowMs = now();
    const deadline = parseFiniteDeadlineMs(target.settlementDeadline);
    if (!deadline || nowMs <= deadline.ms) {
      throw new OfflineRecoveryError(
        "offline_recovery_deadline_not_elapsed",
        deadline ? `remaining_ms=${deadline.ms - nowMs}` : "invalid_deadline",
      );
    }

    const choiceContext = await fetchRegistrarWithdrawContext(
      target.allocationCid,
      withdrawOptions?.meta,
      withdrawOptions?.signal,
    );

    const { command, disclosedContracts } = buildAllocationV2WithdrawCommand({
      allocationCid: target.allocationCid,
      ownerPartyId,
      settlementDeadline: target.settlementDeadline,
      nowMs,
      choiceContext,
      meta: withdrawOptions?.meta,
    });

    const preparedRaw = await participantJson("/v2/interactive-submission/prepare", {
      method: "POST",
      signal: withdrawOptions?.signal,
      body: {
        userId,
        commandId: commandIdFactory(),
        commands: [command],
        ...(disclosedContracts.length > 0 ? { disclosedContracts } : {}),
        actAs: [ownerPartyId],
        synchronizerId: target.synchronizerId,
        packageIdSelectionPreference: [],
        hashingSchemeVersion: CANTON_HASHING_SCHEME_VERSION_V3,
      },
    });
    const preparedRec = asRecord(preparedRaw);
    const preparedTransaction = nonEmptyString(preparedRec?.preparedTransaction);
    const preparedTransactionHash = nonEmptyString(preparedRec?.preparedTransactionHash);
    const hashingSchemeVersion = preparedRec?.hashingSchemeVersion;
    if (
      !preparedTransaction ||
      !preparedTransactionHash ||
      hashingSchemeVersion !== CANTON_HASHING_SCHEME_VERSION_V3
    ) {
      throw new OfflineRecoveryError(
        "offline_recovery_participant_response_invalid",
        "prepare_submission",
      );
    }

    let hashBytes: Uint8Array;
    try {
      hashBytes = decodeBase64Strict(preparedTransactionHash);
    } catch {
      throw new OfflineRecoveryError(
        "offline_recovery_participant_response_invalid",
        "prepared_hash_invalid",
      );
    }
    if (hashBytes.byteLength !== 32) {
      throw new OfflineRecoveryError(
        "offline_recovery_participant_response_invalid",
        "prepared_hash_length",
      );
    }

    let preparedVerified = false;
    try {
      preparedVerified = await verifyPreparedTransaction({
        preparedTransaction,
        preparedTransactionHash,
        hashingSchemeVersion,
        expectedAllocationCid: target.allocationCid,
        expectedOwnerPartyId: ownerPartyId,
        expectedSynchronizerId: target.synchronizerId,
      });
    } catch {
      preparedVerified = false;
    }
    if (!preparedVerified) {
      throw new OfflineRecoveryError(
        "offline_recovery_prepared_tx_unverified",
        target.allocationCid,
      );
    }

    const signer = await loadSigner();
    const signatureBuffer = await globalThis.crypto.subtle.sign(
      "Ed25519",
      signer.cryptoKey,
      toArrayBuffer(hashBytes),
    );
    const signatureBase64 = encodeBase64(new Uint8Array(signatureBuffer));

    const executeRaw = await participantJson(
      "/v2/interactive-submission/executeAndWaitForTransaction",
      {
        method: "POST",
        signal: withdrawOptions?.signal,
        body: {
          preparedTransaction,
          partySignatures: {
            signatures: [
              {
                party: ownerPartyId,
                signatures: [
                  {
                    format: CANTON_SIGNATURE_FORMAT_CONCAT,
                    signature: signatureBase64,
                    signedBy: publicKeyFingerprint,
                    signingAlgorithmSpec: CANTON_SIGNING_ALGORITHM_SPEC_ED25519,
                  },
                ],
              },
            ],
          },
          submissionId: submissionIdFactory(),
          userId,
          hashingSchemeVersion,
          deduplicationPeriod: {
            DeduplicationDuration: { value: { seconds: 600, nanos: 0 } },
          },
        },
      },
    );

    const tx = asRecord(asRecord(executeRaw)?.transaction) ?? asRecord(executeRaw);
    const updateId = nonEmptyString(tx?.updateId);
    const rawExecOffset = tx?.offset;
    const offset =
      typeof rawExecOffset === "number" ? String(rawExecOffset) : nonEmptyString(rawExecOffset);
    if (!updateId || !offset) {
      throw new OfflineRecoveryError(
        "offline_recovery_participant_response_invalid",
        "execute_transaction",
      );
    }

    const releasedHoldingCids = extractReleasedHoldingCids(
      executeRaw,
      ownerPartyId,
      target.allocationCid,
    );
    if (releasedHoldingCids.length === 0) {
      throw new OfflineRecoveryError(
        "offline_recovery_released_holdings_missing",
        target.allocationCid,
      );
    }

    return {
      allocationCid: target.allocationCid,
      updateId,
      offset,
      releasedHoldingCids,
      settlementDeadline: target.settlementDeadline,
      withdrawnAt: new Date(nowMs).toISOString(),
    };
  }

  return {
    ownerPartyId,
    publicKeyFingerprint,
    async getPublicKeyHex(): Promise<string> {
      const signer = await loadSigner();
      return signer.publicKeyHex;
    },
    discoverAllocations,
    withdrawAllocation,
    async recoverAllExpired(recoverOptions) {
      const active = await discoverAllocations(recoverOptions);
      const recovered: OfflineAllocationWithdrawalResult[] = [];
      const skipped: OfflineRecoverySkippedAllocation[] = [];
      for (const allocation of active) {
        if (!allocation.withdrawable) {
          skipped.push({
            allocationCid: allocation.allocationCid,
            reason: "not_yet_withdrawable",
            settlementDeadline: allocation.settlementDeadline,
            remainingMs: allocation.remainingMs,
          });
          continue;
        }
        recovered.push(
          await withdrawAllocation(allocation.allocationCid, {
            allocation,
            meta: recoverOptions?.meta,
            signal: recoverOptions?.signal,
          }),
        );
      }
      return { recovered, skipped };
    },
  };
}

/**
 * One-shot offline withdrawal helper for a single expired AllocationV2 contract.
 * Zero Edel API dependency.
 */
export function withdrawExpiredAllocationOffline(
  input: OfflineAllocationRecoveryClientOptions & {
    readonly allocationCid: string;
    readonly allocation?: DiscoveredOfflineAllocation;
    readonly meta?: Readonly<Record<string, string>>;
    readonly signal?: AbortSignal;
  },
): Promise<OfflineAllocationWithdrawalResult> {
  const client = createOfflineAllocationRecoveryClient(input);
  return client.withdrawAllocation(input.allocationCid, {
    allocation: input.allocation,
    meta: input.meta,
    signal: input.signal,
  });
}
