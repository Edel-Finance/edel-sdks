import { loop as defaultLoopClient } from "@fivenorth/loop-sdk";
import {
  LOOP_WALLET_LOGO_DATA_URI,
  type SwapWidgetAllocationInstructions,
  type SwapWidgetSignedAllocation,
  type SwapWidgetSubmitTransactionOptions,
  type SwapWidgetTransactionPayload,
  type SwapWidgetWalletAccount,
  type SwapWidgetWalletAdapter,
} from "../wallet.js";

/**
 * Supported Canton network identifiers accepted by `@fivenorth/loop-sdk`.
 */
export type LoopSdkNetwork = "devnet" | "testnet" | "mainnet" | "local" | "dev" | "test" | "main";

/**
 * DAML transaction payload shape accepted by Loop SDK `provider.submitTransaction`.
 */
export interface LoopSdkTransactionPayload {
  readonly commandId?: string;
  readonly commands: unknown[];
  readonly disclosedContracts: unknown[];
  readonly packageIdSelectionPreference?: string[];
  readonly actAs?: string[];
  readonly readAs?: string[];
  readonly synchronizerId?: string;
}

/**
 * Options accepted by Loop SDK `provider.submitTransaction` / `submitAndWaitForTransaction`.
 */
export interface LoopSdkSubmitOptions {
  readonly requestTimeout?: number;
  readonly message?: string;
  readonly requestLabel?: string;
  readonly estimateTraffic?: boolean;
  readonly executionMode?: "async" | "wait";
}

/**
 * Structural subset of `@fivenorth/loop-sdk`'s `Holding` returned by `provider.getHolding()`.
 */
export interface LoopSdkHoldingLike {
  readonly instrument_id?: {
    readonly admin?: string;
    readonly id?: string;
  };
  readonly decimals?: number;
  readonly symbol?: string;
  readonly org_name?: string;
  readonly total_unlocked_coin?: string;
  readonly total_locked_coin?: string;
  readonly image?: string;
}

/**
 * Instrument specifier accepted by Loop SDK `provider.transfer`.
 */
export interface LoopSdkTransferInstrument {
  readonly instrument_admin?: string;
  readonly instrument_id: string;
}

/**
 * Options accepted by Loop SDK `provider.transfer`.
 */
export interface LoopSdkTransferOptions {
  readonly requestedAt?: string | Date;
  readonly executeBefore?: string | Date;
  readonly requestTimeout?: number;
  readonly memo?: string;
  readonly message?: string;
  readonly executionMode?: "async" | "wait";
  readonly estimateTraffic?: boolean;
}

/**
 * Structural subset of `@fivenorth/loop-sdk`'s `Provider` returned to `onAccept`.
 */
export interface LoopSdkProviderLike {
  readonly party_id: string;
  readonly public_key?: string;
  readonly email?: string;
  getHolding?(): Promise<LoopSdkHoldingLike[]>;
  submitTransaction?(
    payload: LoopSdkTransactionPayload,
    options?: LoopSdkSubmitOptions,
  ): Promise<unknown>;
  submitAndWaitForTransaction?(
    payload: LoopSdkTransactionPayload,
    options?: LoopSdkSubmitOptions,
  ): Promise<unknown>;
  transfer?(
    recipient: string,
    amount: string | number,
    instrument?: LoopSdkTransferInstrument,
    options?: LoopSdkTransferOptions,
  ): Promise<unknown>;
  signMessage?(message: string): Promise<unknown>;
}

/**
 * Configuration object accepted by `@fivenorth/loop-sdk`'s `loop.init(...)`.
 */
export interface LoopSdkInitOptions {
  readonly appName: string;
  readonly network?: LoopSdkNetwork;
  readonly walletUrl?: string;
  readonly secondaryWalletUrl?: string;
  readonly apiUrl?: string;
  readonly onAccept?: (provider: LoopSdkProviderLike) => void;
  readonly onReject?: () => void;
  readonly options?: {
    readonly openMode?: "popup" | "tab";
    readonly requestSigningMode?: "popup" | "tab";
    readonly redirectUrl?: string;
  };
}

/**
 * Structural subset of `@fivenorth/loop-sdk`'s `loop` client singleton.
 */
export interface LoopSdkClientLike {
  init(config: LoopSdkInitOptions): void;
  connect(): Promise<void> | void;
  autoConnect?(): Promise<void> | void;
  logout?(): Promise<void> | void;
}

/**
 * Options for `createLoopSdkWalletAdapter`.
 */
export interface CreateLoopSdkWalletAdapterOptions {
  /** Surface holding lookup failures so the user can retry without reconnecting. */
  readonly reportBalanceErrors?: boolean;
  /** Application name displayed inside the Loop wallet approval prompt. */
  readonly appName: string;
  /** Target Canton network ("mainnet", "testnet", "devnet", or "local"). */
  readonly network: LoopSdkNetwork;
  /** Optional display name in the widget wallet picker. Defaults to "Loop". */
  readonly name?: string;
  /** Optional subtitle in the widget wallet picker. Defaults to "Five North Canton Wallet". */
  readonly subtitle?: string;
  /** Optional custom icon (data URI, URL, or inline SVG). Defaults to the bundled Loop logo. */
  readonly icon?: string;
  /** Optional Loop SDK client override (defaults to `loop` from `@fivenorth/loop-sdk`). */
  readonly loopClient?: LoopSdkClientLike;
  /** Optional custom Loop wallet URL override. */
  readonly walletUrl?: string;
  /** Optional secondary Loop wallet URL override. */
  readonly secondaryWalletUrl?: string;
  /** Optional Loop backend API URL override. */
  readonly apiUrl?: string;
  /** Optional custom fetch implementation used for Loop provider status diagnostics. */
  readonly fetchImpl?: typeof fetch;
  /** Optional Loop UI presentation options (popup vs tab, redirect URL). */
  readonly sdkOptions?: LoopSdkInitOptions["options"];
  /**
   * Optional builder that converts swap allocation instructions into a Canton DAML
   * `TransactionPayload` for `provider.submitAndWaitForTransaction` / `provider.submitTransaction`.
   */
  buildAllocationTransaction?(
    instructions: SwapWidgetAllocationInstructions,
    provider: LoopSdkProviderLike,
  ):
    | Promise<LoopSdkTransactionPayload | null | undefined>
    | LoopSdkTransactionPayload
    | null
    | undefined;
  /** Optional full allocation signer override. */
  signAllocation?(
    instructions: SwapWidgetAllocationInstructions,
    provider: LoopSdkProviderLike,
  ): Promise<SwapWidgetSignedAllocation>;
}

function extractAllocationPayloadFromInstructions(
  instructions: SwapWidgetAllocationInstructions,
): LoopSdkTransactionPayload | null {
  const record = instructions as unknown as Record<string, unknown>;
  const candidate = record.transactionPayload ?? record.damlTransactionPayload;
  if (!candidate || typeof candidate !== "object") {
    return null;
  }
  const payload = candidate as Partial<LoopSdkTransactionPayload>;
  if (!Array.isArray(payload.commands) || !Array.isArray(payload.disclosedContracts)) {
    return null;
  }
  return payload as LoopSdkTransactionPayload;
}

function templateIdIncludesTransferInstruction(templateId: unknown): boolean {
  if (typeof templateId === "string") {
    return templateId.includes("TransferInstruction");
  }
  if (templateId && typeof templateId === "object") {
    const record = templateId as Record<string, unknown>;
    const entity = record.entityName ?? record.entity_name;
    if (typeof entity === "string" && entity.includes("TransferInstruction")) {
      return true;
    }
    const moduleName = record.moduleName ?? record.module_name;
    if (typeof moduleName === "string" && moduleName.includes("TransferInstruction")) {
      return true;
    }
  }
  return false;
}

function collectEventContainers(record: Record<string, unknown>): unknown[] {
  const candidates: unknown[] = [];
  const pushSource = (source: unknown) => {
    if (!source || typeof source !== "object") return;
    if (Array.isArray(source)) {
      candidates.push(...source);
      return;
    }
    const obj = source as Record<string, unknown>;
    if (Array.isArray(obj.events)) {
      candidates.push(...obj.events);
    }
    if (obj.eventsById && typeof obj.eventsById === "object" && !Array.isArray(obj.eventsById)) {
      candidates.push(...Object.values(obj.eventsById as Record<string, unknown>));
    }
    if (
      obj.events_by_id &&
      typeof obj.events_by_id === "object" &&
      !Array.isArray(obj.events_by_id)
    ) {
      candidates.push(...Object.values(obj.events_by_id as Record<string, unknown>));
    }
    if (obj.transaction && typeof obj.transaction === "object") {
      pushSource(obj.transaction);
    }
    if (obj.update && typeof obj.update === "object") {
      pushSource(obj.update);
    }
  };

  pushSource(record.update_data);
  if (Array.isArray(record.events)) {
    candidates.push(...record.events);
  }
  return candidates;
}

function extractTransferInstructionContractIds(record: Record<string, unknown>): string[] {
  const events = collectEventContainers(record);
  const seen = new Set<string>();
  const contractIds: string[] = [];

  for (const rawEvent of events) {
    if (!rawEvent || typeof rawEvent !== "object") continue;
    const event = rawEvent as Record<string, unknown>;
    const createdCandidate = event.created ?? event.CreatedEvent ?? event.createdEvent ?? event;
    if (!createdCandidate || typeof createdCandidate !== "object") continue;
    const created = createdCandidate as Record<string, unknown>;
    const templateId = created.template_id ?? created.templateId;
    if (!templateIdIncludesTransferInstruction(templateId)) continue;
    const contractIdRaw = created.contract_id ?? created.contractId;
    if (typeof contractIdRaw !== "string") continue;
    const contractId = contractIdRaw.trim();
    if (contractId.length > 0 && !seen.has(contractId)) {
      seen.add(contractId);
      contractIds.push(contractId);
    }
  }

  return contractIds;
}

export function parseSignedAllocationResult(
  raw: unknown,
  fallbackExpiresAtEpochMs?: number,
): SwapWidgetSignedAllocation {
  const defaultExpiry =
    typeof fallbackExpiresAtEpochMs === "number" && Number.isFinite(fallbackExpiresAtEpochMs)
      ? fallbackExpiresAtEpochMs
      : Date.now() + 60_000;
  if (typeof raw === "string" && raw.trim().length > 0) {
    return {
      contractIds: [raw.trim()],
      expiresAtEpochMs: defaultExpiry,
    };
  }
  if (raw && typeof raw === "object") {
    const record = raw as Record<string, unknown>;
    const expiresAtEpochMs =
      typeof record.expiresAtEpochMs === "number" && Number.isFinite(record.expiresAtEpochMs)
        ? record.expiresAtEpochMs
        : defaultExpiry;
    if (Array.isArray(record.contractIds) && record.contractIds.length > 0) {
      return {
        contractIds: record.contractIds.map(String),
        expiresAtEpochMs,
      };
    }
    const transferInstructionIds = extractTransferInstructionContractIds(record);
    if (transferInstructionIds.length > 0) {
      return {
        contractIds: transferInstructionIds,
        expiresAtEpochMs,
      };
    }
    const idCandidate =
      typeof record.contract_id === "string"
        ? record.contract_id
        : typeof record.contractId === "string"
          ? record.contractId
          : typeof record.update_id === "string"
            ? record.update_id
            : typeof record.submission_id === "string"
              ? record.submission_id
              : typeof record.command_id === "string"
                ? record.command_id
                : "";
    if (idCandidate.trim().length > 0) {
      return {
        contractIds: [idCandidate.trim()],
        expiresAtEpochMs,
      };
    }
  }
  return {
    contractIds: [],
    expiresAtEpochMs: defaultExpiry,
  };
}

const LOOP_HOLDING_SCALE_DECIMALS = 18;
const LOOP_HOLDING_SCALE = 10n ** BigInt(LOOP_HOLDING_SCALE_DECIMALS);

const LOOP_SYMBOL_ALIASES: Readonly<Record<string, string>> = {
  amulet: "CC",
  cc: "CC",
  usdcx: "USDCx",
  edelx: "EDELx",
};

/**
 * Normalize a Loop SDK holding symbol or instrument ID to the canonical Edel swap symbol.
 */
export function normalizeLoopHoldingSymbol(holding: LoopSdkHoldingLike): string | null {
  const candidates = [holding.symbol, holding.instrument_id?.id];
  for (const raw of candidates) {
    if (typeof raw !== "string") continue;
    const trimmed = raw.trim();
    if (!trimmed) continue;
    const alias = LOOP_SYMBOL_ALIASES[trimmed.toLowerCase()];
    if (alias) return alias;
    return trimmed;
  }
  return null;
}

function parseUnlockedCoinToScaledBigInt(raw: unknown): bigint | null {
  if (typeof raw === "number") {
    if (!Number.isFinite(raw) || raw < 0) return null;
    raw = raw.toString();
  }
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed || !/^(?:\d+\.?\d*|\.\d+)$/.test(trimmed)) return null;
  const [intRaw = "0", fracRaw = ""] = trimmed.split(".");
  const intPart = intRaw.length > 0 ? intRaw : "0";
  const fracPart = fracRaw
    .slice(0, LOOP_HOLDING_SCALE_DECIMALS)
    .padEnd(LOOP_HOLDING_SCALE_DECIMALS, "0");
  try {
    return BigInt(intPart) * LOOP_HOLDING_SCALE + BigInt(fracPart);
  } catch {
    return null;
  }
}

function formatScaledBigIntToDecimal(value: bigint): string {
  if (value <= 0n) return "0";
  const whole = value / LOOP_HOLDING_SCALE;
  const frac = (value % LOOP_HOLDING_SCALE)
    .toString()
    .padStart(LOOP_HOLDING_SCALE_DECIMALS, "0")
    .replace(/0+$/, "");
  return frac ? `${whole.toString()}.${frac}` : whole.toString();
}

function aggregateLoopHoldings(holdings: readonly LoopSdkHoldingLike[]): Record<string, string> {
  const totals = new Map<string, bigint>();
  for (const holding of holdings) {
    if (!holding || typeof holding !== "object") continue;
    const symbol = normalizeLoopHoldingSymbol(holding);
    if (!symbol) continue;
    const unlocked = parseUnlockedCoinToScaledBigInt(holding.total_unlocked_coin);
    if (unlocked === null) continue;
    totals.set(symbol, (totals.get(symbol) ?? 0n) + unlocked);
  }
  const balances: Record<string, string> = {};
  for (const [symbol, total] of totals.entries()) {
    balances[symbol] = formatScaledBigIntToDecimal(total);
  }
  return balances;
}

async function resolveLoopTransferInstrument(
  provider: LoopSdkProviderLike,
  fromAsset: string,
): Promise<LoopSdkTransferInstrument | undefined> {
  if (typeof provider.getHolding === "function") {
    try {
      const holdings = await provider.getHolding();
      if (Array.isArray(holdings)) {
        for (const holding of holdings) {
          if (!holding || typeof holding !== "object") continue;
          if (normalizeLoopHoldingSymbol(holding) !== fromAsset) continue;
          const instrumentId =
            typeof holding.instrument_id?.id === "string" ? holding.instrument_id.id.trim() : "";
          if (!instrumentId) continue;
          const instrumentAdmin =
            typeof holding.instrument_id?.admin === "string"
              ? holding.instrument_id.admin.trim()
              : "";
          return instrumentAdmin
            ? { instrument_admin: instrumentAdmin, instrument_id: instrumentId }
            : { instrument_id: instrumentId };
        }
      }
    } catch {
      // Fall through to default instrument mapping when getHolding fails.
    }
  }
  if (fromAsset === "CC") {
    return { instrument_id: "Amulet" };
  }
  return undefined;
}

const LOOP_MIN_EXECUTE_BEFORE_WINDOW_MS = 5 * 60_000;
const LOOP_PROVIDER_STATUS_TIMEOUT_MS = 3_000;

function resolveLoopApiUrl(network: LoopSdkNetwork, customApiUrl?: string): string {
  if (typeof customApiUrl === "string" && customApiUrl.trim().length > 0) {
    return customApiUrl.trim().replace(/\/$/, "");
  }
  switch (network) {
    case "local":
      return "http://localhost:8080";
    case "devnet":
    case "dev":
      return "https://devnet.cantonloop.com";
    case "testnet":
    case "test":
      return "https://testnet.cantonloop.com";
    default:
      return "https://cantonloop.com";
  }
}

function isLoopTransferPrepareOrServerError(detail: string, err: unknown): boolean {
  const lower = detail.toLowerCase();
  if (
    lower.includes("failed to prepare transfer") ||
    /\b500\b/.test(lower) ||
    lower.includes("internal server error")
  ) {
    return true;
  }
  if (err && typeof err === "object") {
    const rec = err as Record<string, unknown>;
    if (rec.status === 500 || rec.statusCode === 500) {
      return true;
    }
  }
  return false;
}

async function checkLoopProviderOfflineMessage(
  apiUrl: string,
  fetchImpl?: typeof fetch,
): Promise<string | null> {
  const fetcher = fetchImpl ?? (typeof globalThis.fetch === "function" ? globalThis.fetch : null);
  if (!fetcher) return null;
  const controller = typeof AbortController === "function" ? new AbortController() : null;
  const timer = setTimeout(() => {
    controller?.abort();
  }, LOOP_PROVIDER_STATUS_TIMEOUT_MS);
  try {
    const response = await fetcher(`${apiUrl}/api/v1/.connect/provider/status`, {
      method: "GET",
      headers: { Accept: "application/json" },
      ...(controller ? { signal: controller.signal } : {}),
    });
    if (!response.ok) return null;
    const data = (await response.json()) as Record<string, unknown> | null;
    if (data && typeof data === "object" && data.is_network_connected === false) {
      const reason =
        typeof data.network_reason === "string" && data.network_reason.trim().length > 0
          ? data.network_reason.trim()
          : "network disconnected";
      return `Loop Ledger API is temporarily unavailable (${reason}). Please try again shortly.`;
    }
    return null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function formatLoopErrorDetail(err: unknown): string {
  if (err instanceof Error) {
    const cause = (err as Error & { cause?: unknown }).cause;
    const base = err.message?.trim() || err.name || "Loop transfer failed";
    if (cause !== undefined && cause !== null) {
      const causeText =
        cause instanceof Error
          ? cause.message
          : typeof cause === "string"
            ? cause
            : (() => {
                try {
                  return JSON.stringify(cause);
                } catch {
                  return String(cause);
                }
              })();
      if (causeText && !base.includes(causeText)) {
        return `${base} (${causeText})`;
      }
    }
    return base;
  }
  if (err && typeof err === "object") {
    const rec = err as Record<string, unknown>;
    const msg = rec.message ?? rec.error ?? rec.reason ?? rec.details;
    if (typeof msg === "string" && msg.trim().length > 0) {
      return msg.trim();
    }
    try {
      const serialized = JSON.stringify(err);
      if (serialized && serialized !== "{}") return serialized;
    } catch {
      // Fall through to String(err)
    }
  }
  return String(err);
}

/**
 * Create a `SwapWidgetWalletAdapter` backed by the official `@fivenorth/loop-sdk`
 * popup and QR wallet connection flow (`cantonloop.com`).
 *
 * Exported from the optional `@edel-finance/swap-widget/loop` subpath so integrators
 * who do not use Loop do not bundle `@fivenorth/loop-sdk`.
 */
export function createLoopSdkWalletAdapter(
  options: CreateLoopSdkWalletAdapterOptions,
): SwapWidgetWalletAdapter {
  const client: LoopSdkClientLike =
    options.loopClient ?? (defaultLoopClient as unknown as LoopSdkClientLike);
  const name = options.name?.trim() || "Loop";
  const subtitle = options.subtitle?.trim() || "Five North Canton Wallet";
  const resolvedApiUrl = resolveLoopApiUrl(options.network, options.apiUrl);

  let activeProvider: LoopSdkProviderLike | null = null;

  return {
    name,
    subtitle,
    icon: options.icon ?? LOOP_WALLET_LOGO_DATA_URI,
    sessionProvider: options.loopClient ? undefined : () => defaultLoopClient.getCip103Provider(),

    connect(): Promise<SwapWidgetWalletAccount> {
      return new Promise<SwapWidgetWalletAccount>((resolve, reject) => {
        let settled = false;

        const finishResolve = (account: SwapWidgetWalletAccount) => {
          if (settled) return;
          settled = true;
          resolve(account);
        };

        const finishReject = (err: unknown) => {
          if (settled) return;
          settled = true;
          reject(err instanceof Error ? err : new Error(String(err)));
        };

        try {
          client.init({
            appName: options.appName,
            network: options.network,
            walletUrl: options.walletUrl,
            secondaryWalletUrl: options.secondaryWalletUrl,
            apiUrl: options.apiUrl,
            options: options.sdkOptions,
            onAccept(provider) {
              const partyId =
                typeof provider?.party_id === "string" ? provider.party_id.trim() : "";
              if (!partyId) {
                activeProvider = null;
                finishReject(new Error("Loop wallet connected without an active Canton party ID."));
                return;
              }
              activeProvider = provider;
              const publicKey =
                typeof provider.public_key === "string" && provider.public_key.trim().length > 0
                  ? provider.public_key.trim()
                  : undefined;
              finishResolve({
                partyId,
                address: publicKey,
              });
            },
            onReject() {
              activeProvider = null;
              finishReject(new Error("Loop wallet connection was rejected."));
            },
          });

          Promise.resolve(client.connect()).catch((err) => {
            activeProvider = null;
            finishReject(err);
          });
        } catch (err) {
          activeProvider = null;
          finishReject(err);
        }
      });
    },

    async restoreSession(): Promise<SwapWidgetWalletAccount | null> {
      if (typeof client.autoConnect !== "function") {
        return null;
      }
      let restoredAccount: SwapWidgetWalletAccount | null = null;
      try {
        client.init({
          appName: options.appName,
          network: options.network,
          walletUrl: options.walletUrl,
          secondaryWalletUrl: options.secondaryWalletUrl,
          apiUrl: options.apiUrl,
          options: options.sdkOptions,
          onAccept(provider) {
            const partyId = typeof provider?.party_id === "string" ? provider.party_id.trim() : "";
            if (!partyId) {
              activeProvider = null;
              return;
            }
            activeProvider = provider;
            const publicKey =
              typeof provider.public_key === "string" && provider.public_key.trim().length > 0
                ? provider.public_key.trim()
                : undefined;
            restoredAccount = {
              partyId,
              address: publicKey,
            };
          },
          onReject() {
            activeProvider = null;
            restoredAccount = null;
          },
        });
        await client.autoConnect();
        return restoredAccount;
      } catch {
        activeProvider = null;
        return null;
      }
    },

    async disconnect(): Promise<void> {
      activeProvider = null;
      if (typeof client.logout === "function") {
        await client.logout();
      }
    },

    async getBalances(): Promise<Record<string, string>> {
      if (!activeProvider || typeof activeProvider.getHolding !== "function") {
        return {};
      }
      try {
        const holdings = await activeProvider.getHolding();
        if (!Array.isArray(holdings) || holdings.length === 0) {
          return {};
        }
        return aggregateLoopHoldings(holdings);
      } catch (error) {
        if (options.reportBalanceErrors) throw error;
        return {};
      }
    },

    async signAllocation(
      instructions: SwapWidgetAllocationInstructions,
    ): Promise<SwapWidgetSignedAllocation> {
      if (!activeProvider) {
        throw new Error(
          "Loop wallet is not connected. Connect Loop before signing a swap allocation.",
        );
      }

      if (typeof options.signAllocation === "function") {
        return options.signAllocation(instructions, activeProvider);
      }

      const payload =
        typeof options.buildAllocationTransaction === "function"
          ? await options.buildAllocationTransaction(instructions, activeProvider)
          : extractAllocationPayloadFromInstructions(instructions);

      if (!payload) {
        if (typeof activeProvider.transfer === "function") {
          const receiverPartyId = instructions.receiverPartyId?.trim() || "";
          if (!receiverPartyId) {
            throw new Error(
              "Loop native transfer signing requires a receiverPartyId in allocation instructions.",
            );
          }
          const explicitInstrumentAdmin = instructions.instrumentId?.admin?.trim() || "";
          const explicitInstrumentId = instructions.instrumentId?.id?.trim() || "";
          const instrumentSpec =
            explicitInstrumentAdmin && explicitInstrumentId
              ? {
                  instrument_admin: explicitInstrumentAdmin,
                  instrument_id: explicitInstrumentId,
                }
              : await resolveLoopTransferInstrument(activeProvider, instructions.fromAsset);
          const transferAmount = instructions.amountDecimal?.trim() || instructions.fromAmount;
          const nowMs = Date.now();
          const minExecuteBeforeMs = nowMs + LOOP_MIN_EXECUTE_BEFORE_WINDOW_MS;
          const rawExpiresAtMs =
            typeof instructions.expiresAtEpochMs === "number" &&
            Number.isFinite(instructions.expiresAtEpochMs)
              ? instructions.expiresAtEpochMs
              : minExecuteBeforeMs;
          const executeBeforeMs = Math.max(rawExpiresAtMs, minExecuteBeforeMs);
          const executeBefore = new Date(executeBeforeMs);
          const memo = instructions.memo?.trim() || `edel-swap:${instructions.swapId}`;
          try {
            const result = await activeProvider.transfer(
              receiverPartyId,
              transferAmount,
              instrumentSpec,
              {
                executeBefore,
                memo,
                message: `Swap ${transferAmount} ${instructions.fromAsset} to ${instructions.toAsset}`,
                executionMode: "wait",
              },
            );
            return parseSignedAllocationResult(result, instructions.expiresAtEpochMs);
          } catch (err: unknown) {
            const detail = formatLoopErrorDetail(err);
            console.warn("[EdelSwapWidget][Loop] provider.transfer failed", {
              recipient: receiverPartyId,
              amount: transferAmount,
              instrumentSpec,
              executeBefore: executeBefore.toISOString(),
            });
            if (isLoopTransferPrepareOrServerError(detail, err)) {
              const offlineMessage = await checkLoopProviderOfflineMessage(
                resolvedApiUrl,
                options.fetchImpl,
              );
              if (offlineMessage) {
                throw new Error(offlineMessage);
              }
            }
            throw new Error(detail);
          }
        }
        throw new Error(
          "Loop allocation signing requires a Canton DAML transaction payload from the swap backend or a buildAllocationTransaction callback.",
        );
      }

      const submitOptions: LoopSdkSubmitOptions = {
        requestLabel: `Swap ${instructions.fromAmount} ${instructions.fromAsset} to ${instructions.toAsset}`,
        message: `Approve allocation for Edel swap ${instructions.swapId}`,
      };

      if (typeof activeProvider.submitAndWaitForTransaction === "function") {
        const result = await activeProvider.submitAndWaitForTransaction(payload, submitOptions);
        return parseSignedAllocationResult(result, instructions.expiresAtEpochMs);
      }

      if (typeof activeProvider.submitTransaction === "function") {
        const result = await activeProvider.submitTransaction(payload, submitOptions);
        return parseSignedAllocationResult(result, instructions.expiresAtEpochMs);
      }

      throw new Error(
        "Connected Loop wallet provider does not expose a transaction submission method.",
      );
    },

    async submitTransaction(
      payload: SwapWidgetTransactionPayload,
      submitOptions?: SwapWidgetSubmitTransactionOptions,
    ): Promise<unknown> {
      if (!activeProvider) {
        throw new Error(
          "Loop wallet is not connected. Connect Loop before submitting a transaction.",
        );
      }
      const loopPayload: LoopSdkTransactionPayload = {
        commands: [...payload.commands],
        disclosedContracts: [...payload.disclosedContracts],
        ...(payload.commandId ? { commandId: payload.commandId } : {}),
        ...(payload.actAs ? { actAs: [...payload.actAs] } : {}),
        ...(payload.readAs ? { readAs: [...payload.readAs] } : {}),
        ...(payload.synchronizerId ? { synchronizerId: payload.synchronizerId } : {}),
        ...(payload.packageIdSelectionPreference
          ? { packageIdSelectionPreference: [...payload.packageIdSelectionPreference] }
          : {}),
      };
      const loopSubmitOptions: LoopSdkSubmitOptions | undefined = submitOptions
        ? {
            ...(submitOptions.message ? { message: submitOptions.message } : {}),
            ...(submitOptions.requestLabel ? { requestLabel: submitOptions.requestLabel } : {}),
          }
        : undefined;

      if (typeof activeProvider.submitAndWaitForTransaction === "function") {
        return activeProvider.submitAndWaitForTransaction(loopPayload, loopSubmitOptions);
      }
      if (typeof activeProvider.submitTransaction === "function") {
        return activeProvider.submitTransaction(loopPayload, loopSubmitOptions);
      }
      throw new Error(
        "Connected Loop wallet provider does not expose a transaction submission method.",
      );
    },
  };
}
