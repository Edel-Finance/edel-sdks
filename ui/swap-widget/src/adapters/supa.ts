import {
  type Cip103RequestArgs,
  connectCip103Provider,
  getInjectedSupaProvider,
  type InjectedCantonProvider,
  parseAllocationResultFromProvider,
  restoreCip103Provider,
  SUPA_WALLET_LOGO_DATA_URI,
  SupaWalletNotFoundError,
  type SwapWidgetAllocationInstructions,
  type SwapWidgetSignedAllocation,
  type SwapWidgetSubmitTransactionOptions,
  type SwapWidgetTransactionPayload,
  type SwapWidgetWalletAccount,
  type SwapWidgetWalletAdapter,
  signCip103Allocation,
  submitCip103Transaction,
} from "../wallet.js";

export type { Cip103RequestArgs, InjectedCantonProvider as SupaCip103Provider };

/**
 * Duck-typed subset of `@supanovaapp/sdk` auth hook state (e.g. `useAuth()` / Privy).
 * Kept dependency-free so `@edel-finance/swap-widget` has zero runtime dependencies
 * on `@supanovaapp/sdk` or `@privy-io/react-auth`.
 */
export interface SupaSdkAuthState {
  readonly ready?: boolean;
  readonly authenticated: boolean;
  login(): Promise<void> | void;
  logout?(): Promise<void> | void;
}

/**
 * Duck-typed Canton user record returned by `@supanovaapp/sdk` (`useCanton()`).
 */
export interface SupaSdkCantonUser {
  readonly partyId?: string | null;
  readonly publicKey?: string | null;
}

/**
 * Options accepted by `@supanovaapp/sdk` `useCanton().sendCantonCoin`.
 */
export interface SupaSdkSendCoinOptions {
  readonly skipModal?: boolean;
  readonly instrumentId?: string;
  readonly instrumentAdmin?: string;
}

/**
 * Duck-typed subset of `@supanovaapp/sdk` Canton hook state (`useCanton()`).
 */
export interface SupaSdkCantonState {
  readonly cantonUser?: SupaSdkCantonUser | null;
  readonly isRegistered?: boolean;
  registerCanton?(): Promise<void>;
  getBalances?(): Promise<unknown>;
  sendCantonCoin?(
    receiverPartyId: string,
    amount: string,
    memo?: string,
    options?: SupaSdkSendCoinOptions,
  ): Promise<unknown>;
  sendTransaction?(
    commands: unknown,
    disclosedContracts?: unknown,
    options?: Record<string, unknown>,
  ): Promise<unknown>;
}

/**
 * Payload passed to `signRawHash` when signing a swap allocation.
 */
export interface SupaSdkSignRawHashInput {
  readonly hash: string;
  readonly partyId?: string;
  readonly instructions: SwapWidgetAllocationInstructions;
}

/**
 * Accepted return shapes from a host `signRawHash` callback.
 */
export type SupaSdkSignRawHashResult =
  | string
  | {
      readonly signature?: string;
      readonly contractIds?: readonly string[];
      readonly expiresAtEpochMs?: number;
    };

/**
 * Bridge input connecting `@supanovaapp/sdk` hooks or a CIP-103 dApp provider
 * (`window.supa` / `window.canton`) into `EdelSwapWidget`.
 *
 * Pass either the latest hook objects (`auth`, `canton`), getter functions so
 * `connect()` can read freshly populated `cantonUser.partyId` after `login()`,
 * or omit them to auto-detect a standard CIP-103 provider.
 */
export interface SupaSdkBridgeInput {
  /** Optional display name for the widget CTA. Defaults to "Supa Wallet". */
  readonly name?: string;
  /** Optional auth hook state from `@supanovaapp/sdk` (`ready`, `authenticated`, `login`, `logout`). */
  readonly auth?: SupaSdkAuthState | (() => SupaSdkAuthState);
  /** Optional Canton hook state from `@supanovaapp/sdk` (`cantonUser: { partyId, publicKey }`). */
  readonly canton?: SupaSdkCantonState | (() => SupaSdkCantonState);
  /** Optional explicit CIP-103 provider override (defaults to `window.supa ?? window.canton`). */
  readonly provider?: InjectedCantonProvider;
  /** Optional async resolver invoked if `cantonUser.partyId` is not yet populated right after `login()`. */
  resolvePartyId?(): Promise<string | null | undefined>;
  /** Optional host balance lookup returning unlocked balances keyed by asset symbol. */
  getBalances?(): Promise<Record<string, string>>;
  /** Optional raw-hash signer from `@supanovaapp/sdk` or Privy embedded wallet. */
  signRawHash?(
    input: SupaSdkSignRawHashInput,
  ): Promise<SupaSdkSignRawHashResult | undefined> | SupaSdkSignRawHashResult | undefined;
  /** Optional full allocation signer override. */
  signAllocation?(
    instructions: SwapWidgetAllocationInstructions,
  ): Promise<SwapWidgetSignedAllocation>;
  /** Optional host DAML transaction submission callback (e.g. 1-click TransferPreapproval). */
  submitTransaction?(
    payload: SwapWidgetTransactionPayload,
    options?: SwapWidgetSubmitTransactionOptions,
  ): Promise<unknown>;
}

function readAuth(input?: SupaSdkBridgeInput["auth"]): SupaSdkAuthState | null {
  if (!input) return null;
  return typeof input === "function" ? input() : input;
}

function readCantonState(input?: SupaSdkBridgeInput["canton"]): SupaSdkCantonState | null {
  if (!input) return null;
  return typeof input === "function" ? input() : input;
}

function readCantonUser(
  input?: SupaSdkBridgeInput["canton"],
): SupaSdkCantonUser | null | undefined {
  return readCantonState(input)?.cantonUser;
}

const SUPA_BALANCE_SCALE_DECIMALS = 18;
const SUPA_BALANCE_SCALE = 10n ** BigInt(SUPA_BALANCE_SCALE_DECIMALS);

const SUPA_SYMBOL_ALIASES: Readonly<Record<string, string>> = {
  amulet: "CC",
  "canton coin": "CC",
  cc: "CC",
  usdcx: "USDCx",
  edelx: "EDELx",
};

function normalizeSupaSymbol(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  return SUPA_SYMBOL_ALIASES[trimmed.toLowerCase()] ?? trimmed;
}

function extractEntrySymbol(entry: Record<string, unknown>): string | null {
  const instrumentObj =
    entry.instrumentId && typeof entry.instrumentId === "object"
      ? (entry.instrumentId as Record<string, unknown>)
      : entry.instrument_id && typeof entry.instrument_id === "object"
        ? (entry.instrument_id as Record<string, unknown>)
        : null;

  const candidates: unknown[] = [
    entry.symbol,
    typeof entry.instrumentId === "string" ? entry.instrumentId : instrumentObj?.id,
    typeof entry.instrument_id === "string" ? entry.instrument_id : undefined,
    entry.asset,
    entry.token,
  ];

  for (const candidate of candidates) {
    const normalized = normalizeSupaSymbol(candidate);
    if (normalized) return normalized;
  }
  return null;
}

function parseBalanceToScaledBigInt(raw: unknown): bigint | null {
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
    .slice(0, SUPA_BALANCE_SCALE_DECIMALS)
    .padEnd(SUPA_BALANCE_SCALE_DECIMALS, "0");
  try {
    return BigInt(intPart) * SUPA_BALANCE_SCALE + BigInt(fracPart);
  } catch {
    return null;
  }
}

function formatScaledBalance(value: bigint): string {
  if (value <= 0n) return "0";
  const whole = value / SUPA_BALANCE_SCALE;
  const frac = (value % SUPA_BALANCE_SCALE)
    .toString()
    .padStart(SUPA_BALANCE_SCALE_DECIMALS, "0")
    .replace(/0+$/, "");
  return frac ? `${whole.toString()}.${frac}` : whole.toString();
}

function extractEntryAmount(entry: Record<string, unknown>): bigint | null {
  const amountCandidates = [
    entry.totalUnlockedBalance,
    entry.total_unlocked_balance,
    entry.unlocked,
    entry.available,
    entry.total_unlocked_coin,
    entry.amount,
    entry.balance,
    entry.totalBalance,
    entry.total_balance,
  ];
  for (const candidate of amountCandidates) {
    const parsed = parseBalanceToScaledBigInt(candidate);
    if (parsed !== null) return parsed;
  }
  return null;
}

/**
 * Normalize raw balance output from `@supanovaapp/sdk` `useCanton().getBalances()`
 * into `{ [symbol]: decimalString }` with `"Amulet"` mapped to `"CC"`.
 */
export function normalizeSupaBalances(raw: unknown): Record<string, string> {
  if (!raw || typeof raw !== "object") return {};

  const totals = new Map<string, bigint>();
  const addBalance = (symbol: string, amount: bigint) => {
    totals.set(symbol, (totals.get(symbol) ?? 0n) + amount);
  };

  const processArray = (entries: readonly unknown[]) => {
    for (const item of entries) {
      if (!item || typeof item !== "object" || Array.isArray(item)) continue;
      const entry = item as Record<string, unknown>;
      const symbol = extractEntrySymbol(entry);
      if (!symbol) continue;
      const amount = extractEntryAmount(entry);
      if (amount === null) continue;
      addBalance(symbol, amount);
    }
  };

  if (Array.isArray(raw)) {
    processArray(raw);
  } else {
    const record = raw as Record<string, unknown>;
    if (Array.isArray(record.tokens)) {
      processArray(record.tokens);
    } else if (Array.isArray(record.balances)) {
      processArray(record.balances);
    } else if (record.balances && typeof record.balances === "object") {
      return normalizeSupaBalances(record.balances);
    } else if (Array.isArray(record.holdings)) {
      processArray(record.holdings);
    } else if (Array.isArray(record.data)) {
      processArray(record.data);
    } else {
      for (const [key, value] of Object.entries(record)) {
        const symbol = normalizeSupaSymbol(key);
        if (!symbol) continue;
        if (value && typeof value === "object" && !Array.isArray(value)) {
          const amount = extractEntryAmount(value as Record<string, unknown>);
          if (amount !== null) addBalance(symbol, amount);
        } else {
          const amount = parseBalanceToScaledBigInt(value);
          if (amount !== null) addBalance(symbol, amount);
        }
      }
    }
  }

  const normalized: Record<string, string> = {};
  for (const [symbol, total] of totals.entries()) {
    normalized[symbol] = formatScaledBalance(total);
  }
  return normalized;
}

function buildAllocationHashPayload(instructions: SwapWidgetAllocationInstructions): string {
  return [
    "edel-swap-allocation",
    instructions.swapId,
    instructions.quoteId,
    instructions.fromAsset,
    instructions.fromAmount,
    instructions.toAsset,
    instructions.minReceived,
    instructions.recipientAddress ?? "",
  ].join(":");
}

/**
 * Create a `SwapWidgetWalletAdapter` that works in both:
 * 1. Embedded host bridge mode (`@supanovaapp/sdk` hooks or host callbacks inside `app.supanova.app`).
 * 2. Standard CIP-103 dApp provider mode (`window.supa` / `window.canton` `request(...)`).
 */
export function createSupaSdkWalletAdapter(
  bridge: SupaSdkBridgeInput = {},
): SwapWidgetWalletAdapter {
  const name = bridge.name?.trim() || "Supa Wallet";
  const resolveProvider = (): InjectedCantonProvider | null =>
    bridge.provider ?? getInjectedSupaProvider();
  const hasBalancesSupport =
    typeof bridge.getBalances === "function" ||
    typeof bridge.canton === "function" ||
    typeof bridge.canton?.getBalances === "function";

  return {
    name,
    subtitle: "Canton Wallet",
    icon: SUPA_WALLET_LOGO_DATA_URI,
    async connect(): Promise<SwapWidgetWalletAccount> {
      const auth = readAuth(bridge.auth);
      if (auth) {
        if (auth.ready === false) {
          throw new Error("Supa SDK is still initializing. Please try again in a moment.");
        }

        if (!auth.authenticated) {
          await auth.login();
        }

        const cantonUser = readCantonUser(bridge.canton);
        let partyId = typeof cantonUser?.partyId === "string" ? cantonUser.partyId.trim() : "";

        if (!partyId && typeof bridge.resolvePartyId === "function") {
          const resolved = await bridge.resolvePartyId();
          partyId = typeof resolved === "string" ? resolved.trim() : "";
        }

        if (!partyId) {
          throw new Error("Supa SDK connected without an active Canton party ID.");
        }

        const publicKey =
          typeof cantonUser?.publicKey === "string" && cantonUser.publicKey.trim().length > 0
            ? cantonUser.publicKey.trim()
            : undefined;

        return {
          partyId,
          address: publicKey,
        };
      }

      const provider = resolveProvider();
      if (!provider) {
        throw new SupaWalletNotFoundError();
      }
      return connectCip103Provider(provider, name);
    },

    async restoreSession(): Promise<SwapWidgetWalletAccount | null> {
      try {
        const auth = readAuth(bridge.auth);
        if (auth) {
          if (auth.ready === false || !auth.authenticated) {
            return null;
          }
          const cantonUser = readCantonUser(bridge.canton);
          let partyId = typeof cantonUser?.partyId === "string" ? cantonUser.partyId.trim() : "";
          if (!partyId && typeof bridge.resolvePartyId === "function") {
            const resolved = await bridge.resolvePartyId();
            partyId = typeof resolved === "string" ? resolved.trim() : "";
          }
          if (!partyId) {
            return null;
          }
          const publicKey =
            typeof cantonUser?.publicKey === "string" && cantonUser.publicKey.trim().length > 0
              ? cantonUser.publicKey.trim()
              : undefined;
          return {
            partyId,
            address: publicKey,
          };
        }

        const provider = resolveProvider();
        if (!provider) return null;
        return restoreCip103Provider(provider);
      } catch {
        return null;
      }
    },

    async disconnect(): Promise<void> {
      const auth = readAuth(bridge.auth);
      if (auth && typeof auth.logout === "function") {
        await auth.logout();
        return;
      }
      const provider = resolveProvider();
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

    ...(hasBalancesSupport
      ? {
          async getBalances(): Promise<Record<string, string>> {
            if (typeof bridge.getBalances === "function") {
              return bridge.getBalances();
            }
            const canton = readCantonState(bridge.canton);
            if (typeof canton?.getBalances === "function") {
              const raw = await canton.getBalances();
              return normalizeSupaBalances(raw);
            }
            return {};
          },
        }
      : {}),

    async signAllocation(
      instructions: SwapWidgetAllocationInstructions,
    ): Promise<SwapWidgetSignedAllocation> {
      if (typeof bridge.signAllocation === "function") {
        return bridge.signAllocation(instructions);
      }

      if (typeof bridge.signRawHash === "function") {
        const cantonUser = readCantonUser(bridge.canton);
        const partyId =
          typeof cantonUser?.partyId === "string" && cantonUser.partyId.trim().length > 0
            ? cantonUser.partyId.trim()
            : undefined;

        const signed = await bridge.signRawHash({
          hash: buildAllocationHashPayload(instructions),
          partyId,
          instructions,
        });

        if (typeof signed === "string" && signed.trim().length > 0) {
          return {
            contractIds: [signed.trim()],
            expiresAtEpochMs: instructions.expiresAtEpochMs ?? Date.now() + 60_000,
          };
        }

        if (signed && typeof signed === "object") {
          const contractIds = Array.isArray(signed.contractIds)
            ? signed.contractIds.map(String)
            : typeof signed.signature === "string" && signed.signature.trim().length > 0
              ? [signed.signature.trim()]
              : [];
          const expiresAtEpochMs =
            typeof signed.expiresAtEpochMs === "number"
              ? signed.expiresAtEpochMs
              : (instructions.expiresAtEpochMs ?? Date.now() + 60_000);
          return {
            contractIds,
            expiresAtEpochMs,
          };
        }
      }

      const canton = readCantonState(bridge.canton);
      if (typeof canton?.sendCantonCoin === "function") {
        const receiverPartyId =
          instructions.settlementPartyId?.trim() || instructions.receiverPartyId?.trim() || "";
        const amount = instructions.amountDecimal?.trim() || instructions.fromAmount;
        const memo = instructions.memo?.trim() || `edel-swap:${instructions.swapId}`;
        const instrumentId =
          instructions.instrumentId?.id?.trim() ||
          (instructions.fromAsset === "CC" ? "Amulet" : instructions.fromAsset);
        const instrumentAdmin = instructions.instrumentId?.admin?.trim() || "";
        const sendOptions: SupaSdkSendCoinOptions = {
          instrumentId,
          ...(instrumentAdmin ? { instrumentAdmin } : {}),
        };
        const res = await canton.sendCantonCoin(receiverPartyId, amount, memo, sendOptions);
        return parseAllocationResultFromProvider(res, instructions.expiresAtEpochMs);
      }

      const provider = resolveProvider();
      if (provider) {
        return signCip103Allocation(provider, instructions);
      }

      return {
        contractIds: [],
        expiresAtEpochMs: instructions.expiresAtEpochMs ?? Date.now() + 60_000,
      };
    },

    async submitTransaction(
      payload: SwapWidgetTransactionPayload,
      options?: SwapWidgetSubmitTransactionOptions,
    ): Promise<unknown> {
      if (typeof bridge.submitTransaction === "function") {
        return bridge.submitTransaction(payload, options);
      }
      const canton = readCantonState(bridge.canton);
      if (typeof canton?.sendTransaction === "function") {
        return canton.sendTransaction(
          payload.commands,
          payload.disclosedContracts,
          options ? { ...options } : undefined,
        );
      }
      const provider = resolveProvider();
      if (provider) {
        return submitCip103Transaction(provider, payload, options);
      }
      throw new Error(
        `${name} does not support transaction submission in the current environment.`,
      );
    },
  };
}
