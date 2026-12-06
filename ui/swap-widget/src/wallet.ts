/**
 * Wallet adapter interface and built-in Canton wallet connectors (Supa Wallet and Loop)
 * for @edel-finance/swap-widget.
 */

export const SUPA_WALLET_INSTALL_URL = "https://supanova.app";
export const LOOP_WALLET_INSTALL_URL = "https://cantonloop.com";

/**
 * Bundled Supa Wallet logo SVG as an offline data URI (from app.supanova.app/favicon-dark.svg).
 */
export const SUPA_WALLET_LOGO_DATA_URI =
  "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20500%20499%22%20fill%3D%22none%22%3E%3Crect%20width%3D%22500%22%20height%3D%22499%22%20fill%3D%22%230b1210%22%2F%3E%3Cpath%20fill-rule%3D%22evenodd%22%20clip-rule%3D%22evenodd%22%20d%3D%22M505%20249.5C505%20387.294%20390.609%20499%20249.5%20499C108.391%20499%20-6%20387.294%20-6%20249.5C-6%20111.706%20108.391%200%20249.5%200C390.609%200%20505%20111.706%20505%20249.5ZM404.224%2094.4163C403.618%2093.8254%20402.689%2093.7485%20402.025%2094.2759C392.958%20101.471%20330.931%20148.954%20278.529%20144.39C247.218%20141.663%20223.447%20127.635%20218.059%20124.216C217.387%20123.789%20216.495%20123.87%20215.927%20124.423L215.089%20125.241C214.578%20125.741%20214.457%20126.504%20214.79%20127.132C219.692%20136.392%20229.09%20157.021%20232.986%20183.655C238.345%20220.29%20223.606%20239.919%20186.09%20289.638C145.818%20343.008%2098.5834%20390.62%2090.7434%20398.428C90.109%20399.062%2090.1385%20400.05%2090.7794%20400.678L92.2924%20402.163L93.8095%20403.644C94.452%20404.271%2095.4681%20404.296%2096.117%20403.675C104.113%20396.02%20152.871%20349.898%20207.524%20310.573C258.44%20273.937%20278.543%20259.541%20316.06%20264.774C343.334%20268.579%20364.456%20277.756%20373.939%20282.543C374.583%20282.868%20375.363%20282.751%20375.876%20282.251L376.71%20281.436C377.277%20280.882%20377.362%20280.011%20376.926%20279.354C373.427%20274.096%20359.063%20250.88%20356.27%20220.301C351.596%20169.129%20400.215%20108.554%20407.582%2099.7025C408.121%2099.0536%20408.047%2098.15%20407.442%2097.5584L404.224%2094.4163Z%22%20fill%3D%22%23ffffff%22%2F%3E%3C%2Fsvg%3E";

/**
 * Bundled Loop (Five North) logo PNG as an offline data URI (from cantonloop.com/android-chrome-192x192.png).
 */
export const LOOP_WALLET_LOGO_DATA_URI =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMAAAADACAYAAABS3GwHAAAFP0lEQVR4Xu3dv2ucBRzH8e/96iWpaY1CUUsh4CD4W0i0Q62lg1MHRRDBtVDIXtw6lC7+A4FCZxFBdOniUGrtUE3A34ODEChVKWhsYvPz7iJPxO8Wnj7IHeZ5v1/bPUuS5z7vuxy5PNd4+tL5nZCgGgYgMgMQmgEIzQCEZgBCMwChGYDQDEBoBiA0AxCaAQjNAIRmAEIzAKEZgNAMQGgGIDQDEJoBCM0AhGYAQjMAoRmA0AxAaAYgNAMQmgEIzQCEZgBCMwChGYDQDEBoBiA0AxCaAQjNAIRmAEIzAKEZgNAMQGgGIDQDEJoBCM0AhGYAQjMAoRmA0AxAaAYgNAMQmgEIzQCEZgBCMwChGYDQDEBoBiA0AxCaAQjNAIRmAEIzAKHVKoBGoxGHumPRbbdL79T+YBDL62sx2NnJY0TNRiOmxiei1WyW/vibvV6sbG7ETo3OWa0CGO904uzMiZg9Np132l7urq7ExWtXd+9QsuIB48LpM3FkcrL0NCzcXoorizdjfXs7j+13tQrg4IFuvHfy9Tj15FOl98ude8sx9+kHsbyxnseIpsbGY/6Nd+Po4YdLf/zrP/8U79/4LO5vbeax/c4ADMAA9nvF//IZoDqfAS6dNwAwAzAA8Px9BvA1gK8BfA1Ql4dAXwNU569A/gqUYyAyAAMg7j4ZgAHkGIgMwACIu08GYAA5BiIDMADi7pMBGECOgcgADIC4+2QABpBjIDIAAyDuPhmAAeQYiAzAAIi7TwZgADkGIgMwAOLukwEYQI6ByAAMgLj7ZAAGkGMgMgADIO4+GcAIAnh88nBMTz26e+nCYRprd+KtZ1+K5x47msf28sfa/Zi/dT3+2trKY8Pyy8qfsbT8e95+EMX5euJQ+cWq/quHDnRj7vhr8cjEwTy2l+9/uxMf//B1bPSGe2W44tKLxfn6dfVeHhuWkfxT/JvPvBjnXjkZnWYrv/BQNCJajebu9S7LFP8I3ev38/YwffTdYlz+6ou8/SDOvfxqvP38TN4epnarVZy6UsV1VPs7g39O3hBtD/px+csb8cmP3+SxYRlJAMWj8tzxU9FpDTmA/6kPv12I+VufV/ruikfld16Yzdsk2/3+7rNz8WwzbAYwAgZQjQHUjAFUYwA1YwDVGEDNGEA1BlAzBlCNAdSMAVRjADVjANXULgD/EOYfwqqo3R/CfCuEb4WoonZvhRgVL49enW+GG8Gb4UbFAKozAAPIMRAZgAEQd58MwAByDEQGYADE3ScDMIAcA5EBGABx98kADCDHQGQABkDcfTIAA8gxEBmAARB3nwzAAHIMRAZgAMTdJwMwgBwDkQEYAHH3yQAMIMdAZAAGQNx9MgADyDEQGYABEHefDMAAcgxEBmAAxN0nAzCAHAORARgAcffJAAwgx0BkADUKYLzTibMzJ2L22HTplu+ursTFa1djZXMjjxEd6o7FhdNn4sjkZOmPv3B7Ka4s3oz17eF+SN4ojeQjkkal+BTK4g7tttulX7I/GMTy+truB7+RFR8oODU+Ea1ms/Q0bPZ6uw8YxaUL66JWAUhVGYDQDEBoBiA0AxCaAQjNAIRmAEIzAKEZgNAMQGgGIDQDEJoBCM0AhGYAQjMAoRmA0AxAaAYgNAMQmgEIzQCEZgBCMwChGYDQDEBoBiA0AxCaAQjNAIRmAEIzAKEZgNAMQGgGIDQDEJoBCM0AhGYAQjMAoRmA0AxAaAYgNAMQmgEIzQCEZgBCMwChGYDQDEBoBiA0AxCaAQjNAIRmAEIzAKEZgNAMQGgGIDQDEJoBCM0AhPY38hRUm5NxTOsAAAAQZGVCRzFFOTQ4MEEyMDExMzEwMDd/cjWbAAAAAElFTkSuQmCC";

export interface SwapWidgetWalletAccount {
  /** Canton Network party identifier (e.g. "canton::alice-8f3a91c4"). */
  partyId: string;
  /** Optional wallet address alias. */
  address?: string;
}

export interface SwapWidgetInstrumentId {
  readonly admin: string;
  readonly id: string;
}

export interface SwapWidgetAllocationInstructions {
  swapId: string;
  quoteId: string;
  fromAsset: string;
  fromAmount: string;
  toAsset: string;
  minReceived: string;
  recipientAddress?: string;
  /** Canton Party ID of the swap escrow or vault receiving the user's allocation transfer. */
  receiverPartyId?: string;
  /** Epoch milliseconds when the allocation lock expires. */
  expiresAtEpochMs?: number;
  /** Optional memo returned by the swap backend. */
  memo?: string;
  /** Canonical Canton CIP-56 instrument identifier for the input asset. */
  instrumentId?: SwapWidgetInstrumentId;
  /** Decimal precision of the input asset on Canton. */
  decimals?: number;
  /** Canonical decimal amount string formatted for Canton transfer signing. */
  amountDecimal?: string;
  /** Optional Canton synchronizer ID associated with the allocation. */
  synchronizerId?: string;
}

export interface SwapWidgetSignedAllocation {
  contractIds: string[];
  expiresAtEpochMs: number;
}

export interface SwapWidgetTransactionPayload {
  readonly commands: readonly Record<string, unknown>[];
  readonly disclosedContracts: readonly unknown[];
  readonly actAs?: readonly string[];
  readonly readAs?: readonly string[];
  readonly synchronizerId?: string;
  readonly commandId?: string;
  readonly packageIdSelectionPreference?: readonly string[];
}

export interface SwapWidgetSubmitTransactionOptions {
  readonly message?: string;
  readonly requestLabel?: string;
}

export interface SwapWidgetWalletAdapter {
  /** Display name shown in the wallet picker and sign CTA (e.g. "Supa Wallet"). */
  readonly name: string;
  /** Optional subtitle shown in the Connect Wallet sheet (e.g. "Canton & Multi-Chain"). */
  readonly subtitle?: string;
  /** Optional wallet icon (data URI, HTTPS URL, or inline SVG markup) shown in the Connect Wallet sheet. */
  readonly icon?: string;
  /** Connect to the wallet and return the active Canton party ID. */
  connect(): Promise<SwapWidgetWalletAccount>;
  /** Optional disconnect hook. */
  disconnect?(): Promise<void>;
  /** Optional unlocked wallet balances keyed by normalized asset symbol (e.g. `{ CC: "57.46", USDCx: "120.5" }`). */
  getBalances?(): Promise<Record<string, string>>;
  /** Optional allocation signing hook invoked before submitting a swap order. */
  signAllocation?(
    instructions: SwapWidgetAllocationInstructions,
  ): Promise<SwapWidgetSignedAllocation>;
  /** Optional Canton DAML transaction submission hook (e.g. for 1-click TransferPreapproval). */
  submitTransaction?(
    payload: SwapWidgetTransactionPayload,
    options?: SwapWidgetSubmitTransactionOptions,
  ): Promise<unknown>;
}

export class SupaWalletNotFoundError extends Error {
  readonly installUrl = SUPA_WALLET_INSTALL_URL;

  constructor() {
    super("Supa Wallet not detected. Install Supa Wallet at https://supanova.app to sign swaps.");
    this.name = "SupaWalletNotFoundError";
  }
}

export class LoopWalletNotFoundError extends Error {
  readonly installUrl = LOOP_WALLET_INSTALL_URL;

  constructor() {
    super(
      "Loop wallet not detected. Install Loop by Five North at https://cantonloop.com to sign swaps.",
    );
    this.name = "LoopWalletNotFoundError";
  }
}

export interface Cip103RequestArgs {
  readonly method: string;
  readonly params?: Record<string, unknown> | readonly unknown[];
}

export interface InjectedCantonProvider {
  connect?: () => Promise<unknown>;
  disconnect?: () => Promise<void>;
  signAllocation?: (
    instructions: SwapWidgetAllocationInstructions,
  ) => Promise<SwapWidgetSignedAllocation>;
  submitTransaction?: (
    payload: SwapWidgetTransactionPayload,
    options?: SwapWidgetSubmitTransactionOptions,
  ) => Promise<unknown>;
  submitAndWaitForTransaction?: (
    payload: SwapWidgetTransactionPayload,
    options?: SwapWidgetSubmitTransactionOptions,
  ) => Promise<unknown>;
  request?: (args: Cip103RequestArgs) => Promise<unknown>;
}

interface WindowWithCantonProvider {
  supa?: InjectedCantonProvider;
  loop?: InjectedCantonProvider;
  fivenorth?: InjectedCantonProvider;
  canton?: InjectedCantonProvider;
}

export function getInjectedSupaProvider(): InjectedCantonProvider | null {
  if (typeof globalThis === "undefined") return null;
  const win = (globalThis as { window?: WindowWithCantonProvider }).window;
  if (!win) return null;
  return win.supa ?? win.canton ?? null;
}

function getInjectedLoopProvider(): InjectedCantonProvider | null {
  if (typeof globalThis === "undefined") return null;
  const win = (globalThis as { window?: WindowWithCantonProvider }).window;
  if (!win) return null;
  return win.loop ?? win.fivenorth ?? win.canton ?? null;
}

function tryParseConnectedAccount(raw: unknown): SwapWidgetWalletAccount | null {
  if (typeof raw === "string" && raw.trim().length > 0) {
    return { partyId: raw.trim() };
  }
  if (Array.isArray(raw)) {
    const primary = raw.find(
      (entry) =>
        entry && typeof entry === "object" && (entry as Record<string, unknown>).primary === true,
    );
    if (primary) {
      const parsed = tryParseConnectedAccount(primary);
      if (parsed) return parsed;
    }
    for (const entry of raw) {
      const parsed = tryParseConnectedAccount(entry);
      if (parsed) return parsed;
    }
    return null;
  }
  if (raw && typeof raw === "object") {
    const record = raw as Record<string, unknown>;
    const partyCandidate =
      typeof record.partyId === "string"
        ? record.partyId
        : typeof record.primaryParty === "string"
          ? record.primaryParty
          : typeof record.party_id === "string"
            ? record.party_id
            : typeof record.party === "string"
              ? record.party
              : typeof record.address === "string"
                ? record.address
                : "";
    const partyId = partyCandidate.trim();
    if (partyId.length > 0) {
      return {
        partyId,
        address: typeof record.address === "string" ? record.address.trim() : undefined,
      };
    }
    if (record.session && typeof record.session === "object") {
      const fromSession = tryParseConnectedAccount(record.session);
      if (fromSession) return fromSession;
    }
    if (record.account && typeof record.account === "object") {
      const fromAccount = tryParseConnectedAccount(record.account);
      if (fromAccount) return fromAccount;
    }
    if (Array.isArray(record.accounts)) {
      const fromAccounts = tryParseConnectedAccount(record.accounts);
      if (fromAccounts) return fromAccounts;
    }
  }
  return null;
}

function isUnsupportedRpcMethodError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return /unsupported|unknown method|not implemented|method not found|invalid method/i.test(msg);
}

/**
 * Connect to a Canton provider supporting either direct `connect()` or
 * standard CIP-103 `request({ method: "connect" | "status" | "listAccounts" })`.
 */
export async function connectCip103Provider(
  provider: InjectedCantonProvider,
  walletLabel = "Supa Wallet",
): Promise<SwapWidgetWalletAccount> {
  if (typeof provider.connect === "function") {
    const res = await provider.connect();
    const parsed = tryParseConnectedAccount(res);
    if (parsed) return parsed;
    if (typeof provider.request !== "function") {
      throw new Error(`${walletLabel} returned an invalid account response.`);
    }
  }

  if (typeof provider.request === "function") {
    let connectRes: unknown;
    try {
      connectRes = await provider.request({ method: "connect" });
    } catch (err) {
      if (!isUnsupportedRpcMethodError(err)) {
        throw err;
      }
      connectRes = await provider.request({ method: "canton_connect" });
    }
    const parsedConnect = tryParseConnectedAccount(connectRes);
    if (parsedConnect) return parsedConnect;

    // CIP-103 connect() may return { isConnected: true } without partyId; query status / listAccounts
    for (const method of ["status", "listAccounts"] as const) {
      try {
        const res = await provider.request({ method });
        const parsed = tryParseConnectedAccount(res);
        if (parsed) return parsed;
      } catch {
        // Ignore unsupported optional discovery methods
      }
    }

    throw new Error(`${walletLabel} returned an invalid account response.`);
  }

  throw new Error(`${walletLabel} provider does not expose a connect or CIP-103 request method.`);
}

function buildCip103ExecuteParams(
  payload: SwapWidgetTransactionPayload,
  options?: SwapWidgetSubmitTransactionOptions,
): Record<string, unknown> {
  return {
    commands: [...payload.commands],
    disclosedContracts: [...payload.disclosedContracts],
    ...(payload.commandId ? { commandId: payload.commandId } : {}),
    ...(payload.actAs ? { actAs: [...payload.actAs] } : {}),
    ...(payload.readAs ? { readAs: [...payload.readAs] } : {}),
    ...(payload.synchronizerId ? { synchronizerId: payload.synchronizerId } : {}),
    ...(payload.packageIdSelectionPreference
      ? { packageIdSelectionPreference: [...payload.packageIdSelectionPreference] }
      : {}),
    ...(options?.message ? { message: options.message } : {}),
    ...(options?.requestLabel ? { requestLabel: options.requestLabel } : {}),
  };
}

/**
 * Submit a Canton DAML transaction payload through a direct provider method or
 * standard CIP-103 `request({ method: "prepareExecute", params })`.
 */
export async function submitCip103Transaction(
  provider: InjectedCantonProvider,
  payload: SwapWidgetTransactionPayload,
  options?: SwapWidgetSubmitTransactionOptions,
): Promise<unknown> {
  if (typeof provider.submitAndWaitForTransaction === "function") {
    return provider.submitAndWaitForTransaction(payload, options);
  }
  if (typeof provider.submitTransaction === "function") {
    return provider.submitTransaction(payload, options);
  }
  if (typeof provider.request === "function") {
    return provider.request({
      method: "prepareExecute",
      params: buildCip103ExecuteParams(payload, options),
    });
  }
  throw new Error("Connected Canton wallet provider does not support transaction submission.");
}

function extractEmbeddedPayload(
  instructions: SwapWidgetAllocationInstructions,
): SwapWidgetTransactionPayload | null {
  const record = instructions as unknown as Record<string, unknown>;
  const candidate = record.transactionPayload ?? record.damlTransactionPayload;
  if (!candidate || typeof candidate !== "object") return null;
  const payload = candidate as Partial<SwapWidgetTransactionPayload>;
  if (!Array.isArray(payload.commands) || !Array.isArray(payload.disclosedContracts)) {
    return null;
  }
  return payload as SwapWidgetTransactionPayload;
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

function collectTransferEventContainers(record: Record<string, unknown>): unknown[] {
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
    if (obj.result && typeof obj.result === "object") {
      pushSource(obj.result);
    }
  };

  pushSource(record.update_data);
  pushSource(record.updateData);
  pushSource(record);
  return candidates;
}

function extractTransferInstructionContractIds(record: Record<string, unknown>): string[] {
  const events = collectTransferEventContainers(record);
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

function extractScalarAllocationId(record: Record<string, unknown>): string {
  const fields = [
    "contractId",
    "contract_id",
    "updateId",
    "update_id",
    "transactionId",
    "transaction_id",
    "completionId",
    "completion_id",
    "submissionId",
    "submission_id",
    "commandId",
    "command_id",
  ] as const;

  for (const field of fields) {
    const value = record[field];
    if (typeof value === "string" && value.trim().length > 0) {
      return value.trim();
    }
  }

  for (const nestedKey of ["result", "transaction", "update", "completion", "data"] as const) {
    const nested = record[nestedKey];
    if (nested && typeof nested === "object" && !Array.isArray(nested)) {
      const nestedId = extractScalarAllocationId(nested as Record<string, unknown>);
      if (nestedId) return nestedId;
    }
  }

  return "";
}

export function parseAllocationResultFromProvider(
  res: unknown,
  fallbackExpiresAtEpochMs?: number,
): SwapWidgetSignedAllocation {
  const defaultExpiry =
    typeof fallbackExpiresAtEpochMs === "number" && Number.isFinite(fallbackExpiresAtEpochMs)
      ? fallbackExpiresAtEpochMs
      : Date.now() + 60_000;
  if (typeof res === "string" && res.trim().length > 0) {
    return { contractIds: [res.trim()], expiresAtEpochMs: defaultExpiry };
  }
  if (res && typeof res === "object") {
    const record = res as Record<string, unknown>;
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
    const idCandidate = extractScalarAllocationId(record);
    if (idCandidate.length > 0) {
      return {
        contractIds: [idCandidate],
        expiresAtEpochMs,
      };
    }
  }
  return {
    contractIds: [],
    expiresAtEpochMs: defaultExpiry,
  };
}

/**
 * Sign a swap allocation via direct `signAllocation()`, embedded DAML payload
 * via CIP-103 `prepareExecute`, or `canton_signAllocation` RPC.
 */
export async function signCip103Allocation(
  provider: InjectedCantonProvider,
  instructions: SwapWidgetAllocationInstructions,
): Promise<SwapWidgetSignedAllocation> {
  if (typeof provider.signAllocation === "function") {
    return provider.signAllocation(instructions);
  }
  const embeddedPayload = extractEmbeddedPayload(instructions);
  if (embeddedPayload) {
    const res = await submitCip103Transaction(provider, embeddedPayload, {
      requestLabel: `Swap ${instructions.fromAmount} ${instructions.fromAsset} to ${instructions.toAsset}`,
      message: `Approve allocation for Edel swap ${instructions.swapId}`,
    });
    return parseAllocationResultFromProvider(res, instructions.expiresAtEpochMs);
  }
  if (typeof provider.request === "function") {
    const res = await provider.request({
      method: "canton_signAllocation",
      params: [instructions],
    });
    return parseAllocationResultFromProvider(res, instructions.expiresAtEpochMs);
  }
  return {
    contractIds: [],
    expiresAtEpochMs: instructions.expiresAtEpochMs ?? Date.now() + 60_000,
  };
}

/**
 * Built-in Supa Wallet connector that detects `window.supa` or `window.canton`
 * (supporting both direct host methods and standard CIP-103 dApp RPC).
 * Throws `SupaWalletNotFoundError` (with `installUrl: "https://supanova.app"`)
 * when no injected provider is present.
 */
export function createSupaWalletAdapter(): SwapWidgetWalletAdapter {
  return {
    name: "Supa Wallet",
    subtitle: "Canton & Multi-Chain",
    icon: SUPA_WALLET_LOGO_DATA_URI,
    async connect(): Promise<SwapWidgetWalletAccount> {
      const provider = getInjectedSupaProvider();
      if (!provider) {
        throw new SupaWalletNotFoundError();
      }
      if (typeof provider.connect !== "function" && typeof provider.request !== "function") {
        throw new SupaWalletNotFoundError();
      }
      return connectCip103Provider(provider, "Supa Wallet");
    },
    async disconnect(): Promise<void> {
      const provider = getInjectedSupaProvider();
      if (!provider) return;
      if (typeof provider.disconnect === "function") {
        await provider.disconnect();
      } else if (typeof provider.request === "function") {
        try {
          await provider.request({ method: "disconnect" });
        } catch {
          // Ignore unsupported disconnect RPC
        }
      }
    },
    async signAllocation(
      instructions: SwapWidgetAllocationInstructions,
    ): Promise<SwapWidgetSignedAllocation> {
      const provider = getInjectedSupaProvider();
      if (!provider) {
        throw new SupaWalletNotFoundError();
      }
      return signCip103Allocation(provider, instructions);
    },
    async submitTransaction(
      payload: SwapWidgetTransactionPayload,
      options?: SwapWidgetSubmitTransactionOptions,
    ): Promise<unknown> {
      const provider = getInjectedSupaProvider();
      if (!provider) {
        throw new SupaWalletNotFoundError();
      }
      return submitCip103Transaction(provider, payload, options);
    },
  };
}

/**
 * Built-in Loop (Five North Canton Wallet) connector that detects `window.loop`,
 * `window.fivenorth`, or `window.canton`.
 * Throws `LoopWalletNotFoundError` (with `installUrl: "https://cantonloop.com"`)
 * when no injected provider is present.
 */
export function createLoopWalletAdapter(): SwapWidgetWalletAdapter {
  return {
    name: "Loop",
    subtitle: "Five North Canton Wallet",
    icon: LOOP_WALLET_LOGO_DATA_URI,
    async connect(): Promise<SwapWidgetWalletAccount> {
      const provider = getInjectedLoopProvider();
      if (!provider) {
        throw new LoopWalletNotFoundError();
      }
      if (typeof provider.connect !== "function" && typeof provider.request !== "function") {
        throw new LoopWalletNotFoundError();
      }
      return connectCip103Provider(provider, "Loop");
    },
    async disconnect(): Promise<void> {
      const provider = getInjectedLoopProvider();
      if (provider && typeof provider.disconnect === "function") {
        await provider.disconnect();
      }
    },
    async signAllocation(
      instructions: SwapWidgetAllocationInstructions,
    ): Promise<SwapWidgetSignedAllocation> {
      const provider = getInjectedLoopProvider();
      if (!provider) {
        throw new LoopWalletNotFoundError();
      }
      return signCip103Allocation(provider, instructions);
    },
    async submitTransaction(
      payload: SwapWidgetTransactionPayload,
      options?: SwapWidgetSubmitTransactionOptions,
    ): Promise<unknown> {
      const provider = getInjectedLoopProvider();
      if (!provider) {
        throw new LoopWalletNotFoundError();
      }
      return submitCip103Transaction(provider, payload, options);
    },
  };
}

/**
 * Truncate a Canton party ID for compact header pill display.
 */
export function formatPartyId(partyId: string): string {
  const trimmed = partyId.trim();
  if (trimmed.length <= 16) return trimmed;
  return `${trimmed.slice(0, 8)}...${trimmed.slice(-6)}`;
}
