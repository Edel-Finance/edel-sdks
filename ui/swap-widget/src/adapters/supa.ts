import {
  SUPA_WALLET_LOGO_DATA_URI,
  type SwapWidgetAllocationInstructions,
  type SwapWidgetSignedAllocation,
  type SwapWidgetWalletAccount,
  type SwapWidgetWalletAdapter,
} from "../wallet.js";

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
 * Bridge input connecting `@supanovaapp/sdk` hooks into `EdelSwapWidget`.
 *
 * Pass either the latest hook objects (`auth`, `canton`) or getter functions
 * so `connect()` can read freshly populated `cantonUser.partyId` after `login()`.
 */
export interface SupaSdkBridgeInput {
  /** Optional display name for the widget CTA. Defaults to "Supa Wallet". */
  readonly name?: string;
  /** Auth hook state from `@supanovaapp/sdk` (`ready`, `authenticated`, `login`, `logout`). */
  readonly auth: SupaSdkAuthState | (() => SupaSdkAuthState);
  /** Canton hook state from `@supanovaapp/sdk` (`cantonUser: { partyId, publicKey }`). */
  readonly canton: SupaSdkCantonState | (() => SupaSdkCantonState);
  /** Optional async resolver invoked if `cantonUser.partyId` is not yet populated right after `login()`. */
  resolvePartyId?(): Promise<string | null | undefined>;
  /** Optional raw-hash signer from `@supanovaapp/sdk` or Privy embedded wallet. */
  signRawHash?(
    input: SupaSdkSignRawHashInput,
  ): Promise<SupaSdkSignRawHashResult | undefined> | SupaSdkSignRawHashResult | undefined;
  /** Optional full allocation signer override. */
  signAllocation?(
    instructions: SwapWidgetAllocationInstructions,
  ): Promise<SwapWidgetSignedAllocation>;
}

function readAuth(input: SupaSdkBridgeInput["auth"]): SupaSdkAuthState {
  return typeof input === "function" ? input() : input;
}

function readCantonUser(input: SupaSdkBridgeInput["canton"]): SupaSdkCantonUser | null | undefined {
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
 * Create a `SwapWidgetWalletAdapter` bridged to `@supanovaapp/sdk` hooks without
 * adding `@supanovaapp/sdk` or `@privy-io/react-auth` as runtime dependencies.
 */
export function createSupaSdkWalletAdapter(bridge: SupaSdkBridgeInput): SwapWidgetWalletAdapter {
  const name = bridge.name?.trim() || "Supa Wallet";

  return {
    name,
    subtitle: "Canton & Multi-Chain",
    icon: SUPA_WALLET_LOGO_DATA_URI,
    async connect(): Promise<SwapWidgetWalletAccount> {
      const auth = readAuth(bridge.auth);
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
    },

    async disconnect(): Promise<void> {
      const auth = readAuth(bridge.auth);
      if (typeof auth.logout === "function") {
        await auth.logout();
      }
    },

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
            expiresAtEpochMs: Date.now() + 60_000,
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
              : Date.now() + 60_000;
          return {
            contractIds,
            expiresAtEpochMs,
          };
        }
      }

      return {
        contractIds: [],
        expiresAtEpochMs: Date.now() + 60_000,
      };
    },
  };
}
