import {
  type Cip103RequestArgs,
  connectCip103Provider,
  getInjectedSupaProvider,
  type InjectedCantonProvider,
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
 * Duck-typed subset of `@supanovaapp/sdk` Canton hook state (`useCanton()`).
 */
export interface SupaSdkCantonState {
  readonly cantonUser?: SupaSdkCantonUser | null;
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

function readCantonUser(
  input?: SupaSdkBridgeInput["canton"],
): SupaSdkCantonUser | null | undefined {
  if (!input) return null;
  const state = typeof input === "function" ? input() : input;
  return state?.cantonUser;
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

  return {
    name,
    subtitle: "Canton & Multi-Chain",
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

    ...(typeof bridge.getBalances === "function"
      ? {
          async getBalances(): Promise<Record<string, string>> {
            return bridge.getBalances ? bridge.getBalances() : {};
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
